# tweetapi

Portable agent skill: query public **X/Twitter** data — users, tweets, replies, search, lists, communities, spaces and trends — through the [TweetAPI](https://tweetapi.com) REST API with plain `curl`. A lightweight alternative to running the TweetAPI MCP server. Works in **Claude Code** and **OpenAI Codex CLI** from one source tree.

## What the skill covers

- **Setup & auth**: reads the key from `TWEETAPI_API_KEY`, sends it as `X-API-Key`, and never prints or writes it anywhere
- **Call pattern**: `curl -G` + `--data-urlencode`, `jq` trimming, cursor pagination (only fetch extra pages when needed — every call costs 1 unit)
- **Endpoint map**: users, tweets, search (with X advanced operators), lists, communities, spaces, trends and account usage
- **Common workflow**: resolve a handle to a numeric `userId` via `/user/by-username` before calling user endpoints
- **Error handling**: 401 / 429 `RATE_LIMITED` (honor `Retry-After`) / 429 `QUOTA_EXHAUSTED` (don't retry) / 503
- **Read-only by default**: write endpoints only on explicit, per-action user confirmation

## Requirements

- `curl` (and optionally `jq`)
- A TweetAPI key from https://tweetapi.com/dashboard → API Keys, exported as `TWEETAPI_API_KEY`

## Layout

```
skills/tweetapi/
├── SKILL.md          # agent contract
├── README.md         # this file
└── scripts/
    └── install.sh
```

## Install

```bash
./skills/tweetapi/scripts/install.sh
```

Then ask for it: "查一下 @elonmusk 最近的推文", "search X for posts about Claude Code since last week".
