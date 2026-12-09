---
name: tweetapi
description: Queries public X/Twitter data (users, tweets, search, lists, communities, trends) through the TweetAPI REST API with curl. Use when the user asks to look up tweets, profiles or followers, or to search X ("查一下 @xxx 最近的推文", "搜一下 X 上关于 xxx 的讨论").
---

# TweetAPI (REST, read-only)

Lightweight alternative to the TweetAPI MCP server: call the REST API directly with curl (`jq` optional).

## Setup
- API key must be in env var `TWEETAPI_API_KEY` (create at https://tweetapi.com/dashboard → API Keys; the full key is shown only once).
- Never print, echo, or write the key into files or chat.
- Base URL: `https://api.tweetapi.com/tw-v2`
- Auth header: `X-API-Key: $TWEETAPI_API_KEY`

## How to call
```bash
curl -sS --fail-with-body -G "https://api.tweetapi.com/tw-v2/<path>" \
  -H "X-API-Key: ${TWEETAPI_API_KEY:?Set TWEETAPI_API_KEY first}" \
  --data-urlencode "param=value"
```
Pipe to `jq` to trim output (e.g. `| jq '.data'`). Most results are in `.data`; paginated endpoints return a cursor — pass it back as `cursor=` for the next page. Only fetch extra pages when needed: every call costs 1 unit (including empty results and pagination).

## Common workflow
Most user endpoints need a numeric `userId`, not a handle. First resolve it:
`/user/by-username?username=<handle>` → take the id from `.data`, then call the other endpoint.

## Endpoints (GET; * = required)
**Users**
- `/user/by-username` [username*] · `/user/by-usernames` [usernames*]
- `/user/by-id` [userId*] · `/user/by-ids` [userIds*]
- `/user/about-account` [username*]
- `/user/tweets`, `/user/replies`, `/user/reposts`, `/user/photos`, `/user/videos`, `/user/articles` [userId*, cursor]
- `/user/tweets-and-replies`, `/user/posts`, `/user/highlights` [userId*, cursor, sortBy]
- `/user/followers`, `/user/following`, `/user/verified-followers`, `/user/subscriptions`, `/user/affiliates`, `/user/lists` [userId*, cursor]
- `/user/followers-ids`, `/user/following-ids` [userId*, count, cursor]
- `/user/friendship` [subjectId*, targetId*]

**Tweets**
- `/tweet/details` [tweetId*, cursor, sortBy: Relevance|Recency|Likes] — tweet + replies thread
- `/tweet/details-by-ids` [ids*]
- `/tweet/retweets`, `/tweet/quotes`, `/tweet/hidden-replies` [tweetId*, cursor]

**Search**
- `/search` [query*, type*: Top|Latest|People|Photos|Videos, cursor] — supports X advanced search operators (from:, since:, min_faves:, lang:, etc.)

**Lists / Communities / Spaces**
- `/list/details` [listId*] · `/list/tweets`, `/list/members`, `/list/followers` [listId*, cursor] · `/list/search` [query*, cursor]
- `/community/details` [communityId*] · `/community/tweets` [communityId*, cursor, sortBy] · `/community/media`, `/community/members` [communityId*, cursor] · `/community/search` [query*, cursor]
- `/space/by-id` [spaceId*]

**Trends / Account**
- `/trends` [country, woeid] · `/trends/locations`
- `/account/usage` — remaining units (free, only counts against rate limit)

For anything not listed, consult the OpenAPI spec: https://tweetapi.com/openapi-v2.json

## Errors
- 401: key unset or wrong (masked preview used instead of full key).
- 429 `RATE_LIMITED`: wait `Retry-After` seconds, then retry. Free plan = 2 req/s — don't fire requests in parallel bursts.
- 429 `QUOTA_EXHAUSTED` / `SUBSCRIPTION_INACTIVE`: do not retry; tell the user to check Billing.
- 503: honor `Retry-After`, bounded retries only.

## Scope
Read-only. Do not call write endpoints (post, like, retweet, DM, follow, profile changes) unless the user explicitly asks and confirms each action — those also require X account authorization fields.
