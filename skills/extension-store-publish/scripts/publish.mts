#!/usr/bin/env node
/**
 * Submit the newest GitHub Release of a browser extension to the Chrome Web Store
 * (API v2, service account) and Microsoft Edge Add-ons (API v1.1, API key).
 *
 *   node publish.mts init      [--profile NAME]            write a config template
 *   node publish.mts check     [--profile NAME]            read-only report per store
 *   node publish.mts run       [--profile NAME] [--dry-run] [--force] [--store chrome|edge] [--notify]
 *   node publish.mts install-schedule   [--profile NAME] [--interval 30]   macOS launchd job
 *   node publish.mts uninstall-schedule [--profile NAME]
 *
 * Config, credentials and state live in ~/.config/extension-store-publish/<profile>/
 * (override with EXTENSION_STORE_PUBLISH_HOME). Requires Node >= 22.18 (built-in
 * TypeScript type stripping) and no npm packages.
 */
import { createSign } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// ---------- arguments & paths ----------

const args = process.argv.slice(2);
const command = args[0] ?? "check";
const flag = (name: string) => args.includes(`--${name}`);
const option = (name: string) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : undefined;
};

const PROFILE = option("profile") ?? "default";
if (!/^[A-Za-z0-9_-]+$/u.test(PROFILE)) throw new Error(`Invalid profile name: ${PROFILE}`);
const HOME =
  process.env.EXTENSION_STORE_PUBLISH_HOME ??
  join(homedir(), ".config", "extension-store-publish", PROFILE);
const CONFIG_FILE = join(HOME, "config.env");
const STATE_FILE = join(HOME, "state.json");
const LOCK_FILE = join(HOME, "run.lock");
const LAUNCH_AGENT_LABEL = `com.extension-store-publish.${PROFILE}`;
const LAUNCH_AGENT_FILE = join(homedir(), "Library", "LaunchAgents", `${LAUNCH_AGENT_LABEL}.plist`);
const POLL_INTERVAL_MS = 10_000;
const POLL_ATTEMPTS = 60;

type StoreId = "chrome" | "edge";
type Config = Record<string, string | undefined>;

type Release = {
  tag: string;
  version: string;
  notes: string;
  assets: Array<{ name: string; url: string }>;
};

type StoreState = {
  submittedTag?: string;
  submittedVersion?: string;
  submittedAt?: string;
  lastResult?: unknown;
  lastNotice?: string;
  edgePublishOperation?: string;
  blockedTag?: string;
  blockedAt?: string;
};

type State = Partial<Record<StoreId, StoreState>>;

type StoreReport = {
  store: StoreId;
  latestRelease: string | null;
  published: string | null;
  pending: string | null;
  action: "submitted" | "would-submit" | "skipped" | "failed";
  reason: string;
  detail?: unknown;
};

type RunOptions = { run: boolean; dryRun: boolean; force: boolean };

/** A store whose credentials or IDs are missing: reported as skipped, never as a failure. */
class NotConfiguredError extends Error {}

// ---------- helpers ----------

const log = (message: string) => console.error(`[${new Date().toISOString()}] ${message}`);
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Numeric dotted-version compare: 1.0.10 > 1.0.9. */
const compareVersions = (left: string, right: string) => {
  const a = left.split(".").map(Number);
  const b = right.split(".").map(Number);
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const diff = (a[index] ?? 0) - (b[index] ?? 0);
    if (diff) return Math.sign(diff);
  }
  return 0;
};

const CONFIG_KEYS = [
  "EXTENSION_NAME",
  "GITHUB_REPO",
  "GITHUB_TOKEN",
  "RELEASE_TAG_PREFIX",
  "CHROME_ITEM_ID",
  "CHROME_PUBLISHER_ID",
  "CHROME_SERVICE_ACCOUNT_FILE",
  "CHROME_ASSET_PATTERN",
  "EDGE_PRODUCT_ID",
  "EDGE_CLIENT_ID",
  "EDGE_API_KEY",
  "EDGE_CRX_ID",
  "EDGE_ASSET_PATTERN",
  "EDGE_CERT_NOTES",
] as const;
type ConfigKey = (typeof CONFIG_KEYS)[number];

/** KEY=VALUE per line, parsed without a shell so values may contain `&`, `$`, etc. */
const readConfig = (): Config => {
  const config: Config = {};
  if (existsSync(CONFIG_FILE)) {
    for (const line of readFileSync(CONFIG_FILE, "utf8").split("\n")) {
      const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/u.exec(line);
      if (!match || line.trimStart().startsWith("#")) continue;
      config[match[1]!] = match[2]!.replace(/^(['"])(.*)\1$/u, "$2") || undefined;
    }
  }
  // Environment variables win over the file, which helps one-off debugging.
  for (const key of CONFIG_KEYS) if (process.env[key]) config[key] = process.env[key];
  return config;
};

const setting = (config: Config, key: ConfigKey) => config[key];
const required = (config: Config, key: ConfigKey, hint: string) => {
  const value = config[key];
  if (!value) throw new NotConfiguredError(`${key} is not set (${hint})`);
  return value;
};

const readState = (): State => {
  try {
    return JSON.parse(readFileSync(STATE_FILE, "utf8")) as State;
  } catch {
    return {};
  }
};

const updateStoreState = (store: StoreId, patch: StoreState) => {
  const state = readState();
  state[store] = { ...state[store], ...patch };
  mkdirSync(HOME, { recursive: true, mode: 0o700 });
  writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`, { mode: 0o600 });
};

const requestJson = async (url: string, init: RequestInit = {}, timeoutMs = 120_000) => {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  const text = await response.text();
  let body: unknown = text;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    // Keep non-JSON bodies as text for error messages.
  }
  return { response, body };
};

/** fetch only says "fetch failed"; the real reason is in `cause`. */
const errorMessage = (error: unknown): string => {
  if (!(error instanceof Error)) return String(error);
  const cause = (error as { cause?: unknown }).cause;
  return cause ? `${error.message} (${errorMessage(cause)})` : error.message;
};

/** Retry network-level failures only; any HTTP response goes back to the caller. */
const withNetworkRetry = async <T,>(label: string, attempt: () => Promise<T>, attempts = 3) => {
  for (let index = 1; ; index += 1) {
    try {
      return await attempt();
    } catch (error) {
      if (index >= attempts) throw error;
      log(`${label}: network error, retrying in ${index * 15}s: ${errorMessage(error)}`);
      await sleep(index * 15_000);
    }
  }
};

const describe = (value: unknown) => JSON.stringify(value)?.slice(0, 600) ?? String(value);

// ---------- GitHub Releases ----------

const githubToken = (config: Config) => {
  const token = setting(config, "GITHUB_TOKEN");
  if (token) return token;
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
  } catch {
    return undefined; // Public repositories work without a token.
  }
};

const githubHeaders = (config: Config, accept: string): Record<string, string> => {
  const token = githubToken(config);
  return { accept, ...(token ? { authorization: `Bearer ${token}` } : {}) };
};

const latestRelease = async (config: Config): Promise<Release> => {
  const repo = required(config, "GITHUB_REPO", "owner/name of the repository that publishes releases");
  const prefix = setting(config, "RELEASE_TAG_PREFIX") ?? "v";
  const { response, body } = await requestJson(
    `https://api.github.com/repos/${repo}/releases?per_page=20`,
    { headers: githubHeaders(config, "application/vnd.github+json") },
  );
  if (!response.ok || !Array.isArray(body)) {
    throw new Error(`Could not list GitHub releases: HTTP ${response.status} ${describe(body)}`);
  }
  const release = (body as Array<Record<string, unknown>>).find(
    (item) =>
      !item.draft &&
      !item.prerelease &&
      typeof item.tag_name === "string" &&
      item.tag_name.startsWith(prefix),
  );
  if (!release) throw new Error(`No published release with a tag starting with "${prefix}" in ${repo}`);
  const tag = release.tag_name as string;
  return {
    tag,
    version: tag.slice(prefix.length),
    notes: typeof release.body === "string" ? release.body : "",
    assets: ((release.assets as Array<Record<string, unknown>>) ?? []).map((asset) => ({
      name: String(asset.name),
      url: String(asset.url),
    })),
  };
};

const downloadAsset = async (config: Config, release: Release, pattern: RegExp) => {
  const asset = release.assets.find((item) => pattern.test(item.name));
  if (!asset) throw new Error(`${release.tag} has no asset matching ${pattern}`);
  // GitHub redirects to object storage; fetch drops Authorization on cross-origin redirects.
  const response = await fetch(asset.url, {
    headers: githubHeaders(config, "application/octet-stream"),
    signal: AbortSignal.timeout(300_000),
  });
  if (!response.ok) throw new Error(`Downloading ${asset.name} failed: HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  log(`Downloaded ${asset.name} (${Math.round(bytes.length / 1024)} KiB)`);
  return { name: asset.name, bytes };
};

const assetPattern = (config: Config, key: ConfigKey, fallback: string) =>
  new RegExp(setting(config, key) ?? fallback, "iu");

// ---------- Chrome Web Store (API v2) ----------

const CHROME_API = "https://chromewebstore.googleapis.com";
const CHROME_SCOPE = "https://www.googleapis.com/auth/chromewebstore";
const CHROME_PENDING_STATES = new Set(["PENDING_REVIEW", "STAGED"]);
const CHROME_SUBMITTED_STATES = new Set(["PENDING_REVIEW", "STAGED", "PUBLISHED"]);

const base64url = (value: string | Buffer) => Buffer.from(value).toString("base64url");

/** Service-account JSON key -> signed JWT -> access token, without gcloud. */
const chromeAccessToken = async (config: Config) => {
  const file = setting(config, "CHROME_SERVICE_ACCOUNT_FILE") ?? join(HOME, "chrome-service-account.json");
  if (!existsSync(file)) throw new NotConfiguredError(`Chrome service account key not found: ${file}`);
  const key = JSON.parse(readFileSync(file, "utf8")) as {
    client_email?: string;
    private_key?: string;
    token_uri?: string;
  };
  if (!key.client_email || !key.private_key) throw new Error(`${file} is not a service account JSON key`);
  const tokenUri = key.token_uri ?? "https://oauth2.googleapis.com/token";
  const now = Math.floor(Date.now() / 1_000);
  const unsigned = `${base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${base64url(
    JSON.stringify({ iss: key.client_email, scope: CHROME_SCOPE, aud: tokenUri, iat: now, exp: now + 3_600 }),
  )}`;
  const signature = createSign("RSA-SHA256").update(unsigned).sign(key.private_key);
  const { response, body } = await requestJson(tokenUri, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${base64url(signature)}`,
    }),
  });
  const token = (body as { access_token?: string } | null)?.access_token;
  if (!response.ok || !token) throw new Error(`Chrome service account token exchange failed: ${describe(body)}`);
  return token;
};

type ChromeRevision = { state?: string; distributionChannels?: Array<{ crxVersion?: string }> };
type ChromeStatus = {
  publishedItemRevisionStatus?: ChromeRevision;
  submittedItemRevisionStatus?: ChromeRevision;
  lastAsyncUploadState?: string;
};

const chromeItemPath = (config: Config) => {
  const publisher = required(config, "CHROME_PUBLISHER_ID", "Developer Dashboard → Publisher → Settings");
  const item = required(config, "CHROME_ITEM_ID", "the 32-character extension ID");
  return `publishers/${publisher}/items/${item}`;
};

const chromeFetchStatus = async (config: Config, token: string) => {
  const { response, body } = await requestJson(`${CHROME_API}/v2/${chromeItemPath(config)}:fetchStatus`, {
    headers: { authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(`Chrome fetchStatus failed: HTTP ${response.status} ${describe(body)}`);
  return body as ChromeStatus;
};

const chromeStore = async (config: Config, release: Release, options: RunOptions): Promise<StoreReport> => {
  chromeItemPath(config);
  const token = await chromeAccessToken(config);
  const status = await chromeFetchStatus(config, token);
  const published = status.publishedItemRevisionStatus?.distributionChannels?.[0]?.crxVersion ?? null;
  const submitted = status.submittedItemRevisionStatus;
  const pending =
    submitted?.state && CHROME_PENDING_STATES.has(submitted.state)
      ? (submitted.distributionChannels?.[0]?.crxVersion ?? "?")
      : null;
  const report = { store: "chrome" as const, latestRelease: release.tag, published, pending };

  if (pending && !options.force) {
    return { ...report, action: "skipped", reason: `${pending} is in review (${submitted?.state})` };
  }
  if (published && compareVersions(release.version, published) <= 0) {
    return { ...report, action: "skipped", reason: `store already has ${published}` };
  }
  if (!options.run || options.dryRun) {
    return { ...report, action: "would-submit", reason: `would upload and submit ${release.version}` };
  }

  const zip = await downloadAsset(config, release, assetPattern(config, "CHROME_ASSET_PATTERN", "chrome.*\\.zip$"));
  const upload = await withNetworkRetry("Chrome upload", () =>
    requestJson(
      `${CHROME_API}/upload/v2/${chromeItemPath(config)}:upload`,
      {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/zip" },
        body: zip.bytes,
      },
      // A few-MB package can take well over a minute on slow uplinks.
      600_000,
    ),
  );
  let uploadState = (upload.body as { uploadState?: string } | null)?.uploadState;
  log(`Chrome upload: HTTP ${upload.response.status} ${describe(upload.body)}`);
  for (let attempt = 0; uploadState === "IN_PROGRESS" && attempt < POLL_ATTEMPTS; attempt += 1) {
    await sleep(POLL_INTERVAL_MS);
    uploadState = (await chromeFetchStatus(config, token)).lastAsyncUploadState;
  }
  if (!upload.response.ok || uploadState !== "SUCCEEDED") {
    return { ...report, action: "failed", reason: `upload failed (${uploadState ?? "no state"})`, detail: upload.body };
  }

  const publish = await requestJson(`${CHROME_API}/v2/${chromeItemPath(config)}:publish`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: "{}",
  });
  const state = (publish.body as { state?: string } | null)?.state;
  log(`Chrome publish: HTTP ${publish.response.status} ${describe(publish.body)}`);
  if (!publish.response.ok || !state || !CHROME_SUBMITTED_STATES.has(state)) {
    return {
      ...report,
      action: "failed",
      reason: `submit for review failed (${state ?? publish.response.status})`,
      detail: publish.body,
    };
  }
  updateStoreState("chrome", {
    submittedTag: release.tag,
    submittedVersion: release.version,
    submittedAt: new Date().toISOString(),
    lastResult: publish.body,
  });
  return { ...report, action: "submitted", reason: `${release.version} submitted (${state})` };
};

// ---------- Microsoft Edge Add-ons (API v1.1) ----------

const edgeHeaders = (config: Config) => ({
  authorization: `ApiKey ${required(config, "EDGE_API_KEY", "Partner Center → Publish API")}`,
  "x-clientid": required(config, "EDGE_CLIENT_ID", "Partner Center → Publish API"),
});

const edgeApi = (config: Config) =>
  `https://api.addons.microsoftedge.microsoft.com/v1/products/${required(
    config,
    "EDGE_PRODUCT_ID",
    "Partner Center product ID (GUID)",
  )}`;

/** Edge has no review-status API: compare our last submission with the public store version. */
const edgePublicVersion = async (config: Config) => {
  const crxId = setting(config, "EDGE_CRX_ID");
  if (!crxId) return null;
  const { response, body } = await withNetworkRetry("Edge store version", () =>
    requestJson(`https://microsoftedge.microsoft.com/addons/getproductdetailsbycrxid/${crxId}`),
  );
  const version = (body as { version?: string } | null)?.version;
  return response.ok && version ? version : null;
};

/** Upload and publish are async: read the operation ID from Location, poll until not InProgress. */
const edgeOperation = async (config: Config, start: () => Promise<Response>, statusUrl: (id: string) => string) => {
  const started = await start();
  const operationId = started.headers.get("location")?.trim();
  if (!started.ok || !operationId) {
    throw new Error(`Edge returned no operation ID: HTTP ${started.status} ${await started.text()}`);
  }
  let result: Record<string, unknown> = {};
  for (let attempt = 0; attempt < POLL_ATTEMPTS; attempt += 1) {
    const { body } = await withNetworkRetry("Edge operation status", () =>
      requestJson(statusUrl(operationId), { headers: edgeHeaders(config) }),
    );
    result = (body as Record<string, unknown>) ?? {};
    if (result.status !== "InProgress") break;
    await sleep(POLL_INTERVAL_MS);
  }
  return { operationId, result };
};

const edgeStore = async (config: Config, release: Release, options: RunOptions): Promise<StoreReport> => {
  const api = edgeApi(config);
  const headers = edgeHeaders(config);
  const saved = readState().edge ?? {};
  const published = await edgePublicVersion(config);
  const pending =
    saved.submittedVersion && (!published || compareVersions(saved.submittedVersion, published) > 0)
      ? saved.submittedVersion
      : null;
  const report = { store: "edge" as const, latestRelease: release.tag, published, pending };

  if (pending && !options.force) {
    return {
      ...report,
      action: "skipped",
      reason: `${pending} was submitted but the store still shows ${published ?? "an unknown version"}; treating it as in review`,
    };
  }
  if (published && compareVersions(release.version, published) <= 0) {
    return { ...report, action: "skipped", reason: `store already has ${published}` };
  }
  if (!options.run || options.dryRun) {
    return { ...report, action: "would-submit", reason: `would upload and submit ${release.version}` };
  }

  const zip = await downloadAsset(config, release, assetPattern(config, "EDGE_ASSET_PATTERN", "edge.*\\.zip$"));
  const upload = await edgeOperation(
    config,
    () =>
      withNetworkRetry("Edge upload", () =>
        fetch(`${api}/submissions/draft/package`, {
          method: "POST",
          headers: { ...headers, "content-type": "application/zip" },
          body: zip.bytes,
          signal: AbortSignal.timeout(600_000),
        }),
      ),
    (id) => `${api}/submissions/draft/package/operations/${id}`,
  );
  log(`Edge upload: ${describe(upload.result)}`);
  if (upload.result.status !== "Succeeded") {
    return { ...report, action: "failed", reason: "upload failed", detail: upload.result };
  }

  const notes = [setting(config, "EDGE_CERT_NOTES"), release.notes.slice(0, 1_900)].filter(Boolean).join("\n\n");
  const publish = await edgeOperation(
    config,
    // A duplicate submit after a lost response comes back as InProgressSubmission, handled below.
    () =>
      withNetworkRetry("Edge submit", () =>
        fetch(`${api}/submissions`, {
          method: "POST",
          headers: { ...headers, "content-type": "application/json" },
          body: JSON.stringify({ notes }),
          signal: AbortSignal.timeout(120_000),
        }),
      ),
    (id) => `${api}/submissions/operations/${id}`,
  );
  log(`Edge publish: ${describe(publish.result)}`);
  if (publish.result.status === "Succeeded") {
    updateStoreState("edge", {
      submittedTag: release.tag,
      submittedVersion: release.version,
      submittedAt: new Date().toISOString(),
      edgePublishOperation: publish.operationId,
      lastResult: publish.result,
    });
    return { ...report, action: "submitted", reason: `${release.version} submitted for certification` };
  }
  if (publish.result.errorCode === "InProgressSubmission") {
    updateStoreState("edge", { blockedTag: release.tag, blockedAt: new Date().toISOString() });
    return {
      ...report,
      action: "skipped",
      reason: "another submission is already in certification; will retry later",
      detail: publish.result,
    };
  }
  return { ...report, action: "failed", reason: "submit for certification failed", detail: publish.result };
};

// ---------- init & schedule ----------

const CONFIG_TEMPLATE = `# extension-store-publish profile: ${PROFILE}
# KEY=VALUE, read without a shell. Keep this file private (mode 600).

EXTENSION_NAME=
# owner/name of the repository whose GitHub Releases carry the store zips
GITHUB_REPO=
# Release tags look like <prefix><version>, e.g. v1.2.3 or extension-v1.2.3
RELEASE_TAG_PREFIX=v
# Optional for private repos when the gh CLI is not logged in
GITHUB_TOKEN=

# Chrome Web Store — service account key goes in chrome-service-account.json next to this file
CHROME_ITEM_ID=
CHROME_PUBLISHER_ID=
# Regex for the release asset to upload (case-insensitive)
CHROME_ASSET_PATTERN=chrome.*\\.zip$

# Microsoft Edge Add-ons — Partner Center → Publish API
EDGE_PRODUCT_ID=
EDGE_CLIENT_ID=
EDGE_API_KEY=
# Public 32-character Edge store ID; enables the "still in review" check
EDGE_CRX_ID=
EDGE_ASSET_PATTERN=edge.*\\.zip$
# Optional notes for Edge certification testers
EDGE_CERT_NOTES=
`;

const init = () => {
  mkdirSync(HOME, { recursive: true, mode: 0o700 });
  chmodSync(HOME, 0o700);
  if (existsSync(CONFIG_FILE)) {
    log(`${CONFIG_FILE} already exists; leaving it unchanged`);
    return;
  }
  writeFileSync(CONFIG_FILE, CONFIG_TEMPLATE, { mode: 0o600 });
  log(`Wrote ${CONFIG_FILE}. Fill it in, put the Chrome key at ${join(HOME, "chrome-service-account.json")}, then run check.`);
};

const xmlEscape = (value: string) => value.replace(/&/gu, "&amp;").replace(/</gu, "&lt;").replace(/>/gu, "&gt;");

const launchDomain = () => `gui/${process.getuid?.() ?? 501}`;

const installSchedule = (intervalMinutes: number) => {
  if (process.platform !== "darwin") throw new Error("install-schedule uses launchd and only supports macOS; use cron or a CI job elsewhere");
  if (!Number.isInteger(intervalMinutes) || intervalMinutes < 5) throw new Error("--interval must be an integer of at least 5 minutes");
  mkdirSync(HOME, { recursive: true, mode: 0o700 });
  const script = fileURLToPath(import.meta.url);
  const programArguments = [process.execPath, script, "run", "--notify", "--profile", PROFILE];
  const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${LAUNCH_AGENT_LABEL}</string>
  <key>ProgramArguments</key>
  <array>${programArguments.map((arg) => `<string>${xmlEscape(arg)}</string>`).join("")}</array>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key><string>${xmlEscape(`${dirname(process.execPath)}:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin`)}</string>
    <key>EXTENSION_STORE_PUBLISH_HOME</key><string>${xmlEscape(HOME)}</string>
  </dict>
  <key>StartInterval</key><integer>${intervalMinutes * 60}</integer>
  <key>RunAtLoad</key><true/>
  <key>StandardOutPath</key><string>${xmlEscape(join(HOME, "publish.log"))}</string>
  <key>StandardErrorPath</key><string>${xmlEscape(join(HOME, "publish.log"))}</string>
</dict>
</plist>
`;
  mkdirSync(dirname(LAUNCH_AGENT_FILE), { recursive: true });
  writeFileSync(LAUNCH_AGENT_FILE, plist);
  try {
    execFileSync("launchctl", ["bootout", launchDomain(), LAUNCH_AGENT_FILE], { stdio: "ignore" });
  } catch {
    // Not loaded before.
  }
  execFileSync("launchctl", ["bootstrap", launchDomain(), LAUNCH_AGENT_FILE]);
  log(`Installed ${LAUNCH_AGENT_FILE}: runs every ${intervalMinutes} min, log at ${join(HOME, "publish.log")}`);
};

const uninstallSchedule = () => {
  try {
    execFileSync("launchctl", ["bootout", launchDomain(), LAUNCH_AGENT_FILE], { stdio: "ignore" });
  } catch {
    // Not loaded.
  }
  rmSync(LAUNCH_AGENT_FILE, { force: true });
  log(`Removed ${LAUNCH_AGENT_LABEL}`);
};

// ---------- main ----------

const notify = (title: string, message: string) => {
  if (process.platform !== "darwin") return;
  try {
    execFileSync("osascript", [
      "-e",
      "on run argv\ndisplay notification (item 2 of argv) with title (item 1 of argv)\nend run",
      title,
      message,
    ]);
  } catch {
    // A failed notification never changes the outcome.
  }
};

/** One `run` at a time per profile; a lock older than 30 minutes is a leftover from a crash. */
const acquireLock = () => {
  mkdirSync(HOME, { recursive: true, mode: 0o700 });
  if (existsSync(LOCK_FILE) && Date.now() - statSync(LOCK_FILE).mtimeMs < 30 * 60_000) return false;
  writeFileSync(LOCK_FILE, String(process.pid));
  return true;
};

const STORE_NAMES: Record<StoreId, string> = { chrome: "Chrome Web Store", edge: "Edge Add-ons" };

const main = async () => {
  if (command === "init") return init();
  if (command === "install-schedule") return installSchedule(Number(option("interval") ?? 30));
  if (command === "uninstall-schedule") return uninstallSchedule();
  if (command !== "check" && command !== "run") {
    console.error(
      "usage: publish.mts init | check | run [--dry-run] [--force] [--store chrome|edge] [--notify] | install-schedule [--interval N] | uninstall-schedule   (all accept --profile NAME)",
    );
    process.exitCode = 2;
    return;
  }

  const run = command === "run";
  if (run && !acquireLock()) {
    log("Another run is still in progress; skipping");
    return;
  }
  try {
    if (existsSync(HOME)) chmodSync(HOME, 0o700);
    const config = readConfig();
    const release = await latestRelease(config);
    const only = option("store");
    const stores = (["chrome", "edge"] as const).filter((store) => !only || store === only);
    const options: RunOptions = { run, dryRun: flag("dry-run"), force: flag("force") };
    const reports: StoreReport[] = [];
    for (const store of stores) {
      try {
        reports.push(store === "chrome" ? await chromeStore(config, release, options) : await edgeStore(config, release, options));
      } catch (error) {
        reports.push({
          store,
          latestRelease: release.tag,
          published: null,
          pending: null,
          action: error instanceof NotConfiguredError ? "skipped" : "failed",
          reason: `${error instanceof NotConfiguredError ? "not configured: " : ""}${errorMessage(error)}`,
        });
      }
    }
    console.log(JSON.stringify({ profile: PROFILE, checkedAt: new Date().toISOString(), reports }, null, 2));
    const title = setting(config, "EXTENSION_NAME") ?? PROFILE;
    for (const report of reports) {
      if (report.action !== "skipped") log(`${report.store}: ${report.action} — ${report.reason}`);
      // Scheduled runs repeat every few minutes: notify once per distinct outcome.
      const notice = `${report.action}:${report.reason}`;
      const notable = report.action === "submitted" || report.action === "failed";
      if (flag("notify") && notable && readState()[report.store]?.lastNotice !== notice) {
        notify(`${title} · ${STORE_NAMES[report.store]}`, report.reason);
        updateStoreState(report.store, { lastNotice: notice });
      } else if (!notable && readState()[report.store]?.lastNotice) {
        updateStoreState(report.store, { lastNotice: undefined });
      }
    }
    if (reports.some((report) => report.action === "failed")) process.exitCode = 1;
  } finally {
    if (run) rmSync(LOCK_FILE, { force: true });
  }
};

await main().catch((error: unknown) => {
  log(`${error instanceof NotConfiguredError ? "not configured: " : ""}${errorMessage(error)}`);
  process.exitCode = 1;
});
