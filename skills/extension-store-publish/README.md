# extension-store-publish

Portable agent skill: submit a browser extension's newest **GitHub Release** to the **Chrome Web Store** and **Microsoft Edge Add-ons**, and keep watching for new releases on a schedule. Works in **Claude Code** and **OpenAI Codex CLI** from one source tree.

## What the skill covers

- **Release source**: newest non-draft, non-prerelease GitHub Release whose tag starts with a configurable prefix (`v`, `extension-v`, …); store zips picked by regex
- **Chrome Web Store**: API v2 with a service account (JWT signed locally — no gcloud, no expiring OAuth refresh token); review state from `fetchStatus`
- **Edge Add-ons**: API v1.1 with an API key; async upload/publish operations polled to completion; "already in certification" handled as a retry-later skip
- **One review at a time**: never submits while a version is pending, never re-submits a version the store already has
- **Scheduling**: macOS launchd job (`install-schedule`), one notification per distinct outcome
- **Profiles**: one config directory per extension under `~/.config/extension-store-publish/<profile>/`; credentials never leave it

## Requirements

- Node.js 22.18+ (runs the TypeScript script directly; no npm packages)
- Chrome: a Google Cloud service account added to your Chrome Web Store publisher
- Edge: Partner Center Publish API credentials
- `gh` CLI or a `GITHUB_TOKEN` for private repositories

## Layout

```
skills/extension-store-publish/
├── SKILL.md            # agent contract
├── README.md           # this file
├── agents/openai.yaml  # Codex display metadata
└── scripts/
    ├── publish.mts     # check / run / init / install-schedule
    └── install.sh      # links the skill into Claude Code / Codex
```

## Install

```bash
./skills/extension-store-publish/scripts/install.sh
node ~/.claude/skills/extension-store-publish/scripts/publish.mts init --profile my-extension
```

Fill in `~/.config/extension-store-publish/my-extension/config.env`, add the Chrome service account key, then ask: "check the store status of my extension", "submit the latest release to Chrome and Edge", "set up automatic store publishing".
