---
name: extension-store-publish
description: "Submit a browser extension's newest GitHub Release to the Chrome Web Store and Microsoft Edge Add-ons, and watch for new releases on a schedule. Use when the user asks to publish, upload or submit an extension to the Chrome or Edge store, check store review status, set up or fix automatic store publishing, add store credentials, or asks why a release has not reached a store."
---

# Extension store publish

A GitHub Release carries the store zips (for example `my-ext-chrome-1.2.3.zip` and `my-ext-edge-1.2.3.zip`). `scripts/publish.mts` takes the newest non-draft, non-prerelease release whose tag starts with `RELEASE_TAG_PREFIX`, and submits it to each store that has nothing in review and an older live version.

| Store | API | Auth | "In review" signal |
| --- | --- | --- | --- |
| Chrome Web Store | v2 (`chromewebstore.googleapis.com`) | Service account JSON key | `fetchStatus` → `submittedItemRevisionStatus.state` is `PENDING_REVIEW` or `STAGED` |
| Edge Add-ons | v1.1 (`api.addons.microsoftedge.microsoft.com`) | API key + client ID | No status API: the last version this script submitted is newer than the public store version |

## Commands

Run from this skill's directory with Node 22.18 or newer (no npm install). Every command takes `--profile NAME` (default `default`); use one profile per extension.

```bash
node scripts/publish.mts init --profile NAME                # create ~/.config/extension-store-publish/NAME/config.env
node scripts/publish.mts check --profile NAME               # read-only report per store
node scripts/publish.mts run --profile NAME --dry-run       # decide, no store writes
node scripts/publish.mts run --profile NAME                 # upload + submit for review
node scripts/publish.mts run --profile NAME --store edge    # one store only
node scripts/publish.mts install-schedule --profile NAME    # macOS launchd job every 30 min (--interval N), with notifications
node scripts/publish.mts uninstall-schedule --profile NAME
```

`check` and `run` print JSON with one report per store: `latestRelease`, `published`, `pending`, and `action` (`submitted`, `would-submit`, `skipped`, `failed`) plus a `reason`. A store without credentials is `skipped` with a "not configured" reason. `run` exits 1 when a store failed. `--force` ignores the "in review" gate; use it only when the user says nothing is actually under review.

## Rules

- `run` without `--dry-run` publishes to public stores. Unless the user asked for a submission in this conversation, run `check`, show what would be submitted, and get a yes first.
- `install-schedule` runs once immediately, so it can submit right away. Treat installing it as a submission and get a yes. An installed schedule is the user's standing approval for that profile; do not install it for other profiles or shorten its interval without asking.
- Never print, paste or commit credentials. They live only in the profile directory (mode 700, files 600). Read config values with the script, not by printing `config.env`.
- A store reviews one submission at a time. A newer release waits until the pending one is approved or rejected; the schedule picks it up afterwards.
- A Chrome `REJECTED` state, or an Edge version that never goes live, needs a human decision. Report it instead of retrying.

## Profile directory `~/.config/extension-store-publish/<profile>/`

| File | Content |
| --- | --- |
| `config.env` | `KEY=VALUE`, read without a shell. Keys are listed in the template `init` writes |
| `chrome-service-account.json` | Google service account JSON key (path overridable with `CHROME_SERVICE_ACCOUNT_FILE`) |
| `state.json` | Last submitted tag and version per store, written by `run`; Edge's "in review" check depends on it |
| `publish.log` | Output of the launchd job |

`GITHUB_TOKEN` is optional: the script falls back to `gh auth token`, and public repositories need no token. Environment variables with the same names override `config.env`; `EXTENSION_STORE_PUBLISH_HOME` overrides the whole directory.

## One-time setup per extension

The user creates credentials on their own accounts; guide them and fill in `config.env` afterwards.

1. `init --profile NAME`, then set `EXTENSION_NAME`, `GITHUB_REPO`, `RELEASE_TAG_PREFIX`, and the asset regexes if the zip names do not contain `chrome` / `edge`.
2. **Chrome:** Google Cloud Console → enable **Chrome Web Store API** → IAM → Service accounts → create one (no roles) → Keys → add a JSON key → save it as `chrome-service-account.json` in the profile directory (`chmod 600`). In the Chrome Web Store Developer Dashboard, open **Settings** for the publisher and add the service account email under service accounts (one per publisher). Copy the publisher ID (it is also the GUID in the dashboard URL `devconsole/<publisher-id>/...`) into `CHROME_PUBLISHER_ID`, and the extension ID into `CHROME_ITEM_ID`.
3. **Edge:** Partner Center → Microsoft Edge → **Publish API** → create credentials → `EDGE_CLIENT_ID` and `EDGE_API_KEY`. `EDGE_PRODUCT_ID` is the product GUID in Partner Center; `EDGE_CRX_ID` is the public 32-character store ID from the Edge Add-ons listing URL.
4. `check` must show a `published` version for each configured store and no `failed` action before `run` or `install-schedule`.

Both stores need the first version to be created by hand in their dashboards; the APIs only update existing items.

## Troubleshooting

- `token exchange failed … account not found` or `invalid_grant`: the key file is wrong or the key was deleted.
- Chrome `fetchStatus` 403: the service account is not added in the Developer Dashboard, or `CHROME_PUBLISHER_ID` belongs to another publisher.
- Chrome upload timing out: large packages on slow uplinks are slow; uploads allow 10 minutes and retry network errors three times.
- Edge 401: the API key expired; create a new one in Partner Center.
- Edge `InProgressSubmission`: another submission (possibly a manual one) is in certification; `state.json` records `blockedTag` and the next run retries.
- Schedule not running: `launchctl print gui/$(id -u)/com.extension-store-publish.<profile>` and `publish.log`. The job runs this skill's script with the Node binary that installed it; reinstall after moving the skill or upgrading Node.
