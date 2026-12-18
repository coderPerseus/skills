#!/bin/sh
set -eu
key="$HOME/.config/rex-review/midway.key"
if [ ! -s "$key" ]; then
  echo "Missing Midway API key" >&2
  exit 1
fi
MIDWAY_API_KEY=$(cat "$key")
export MIDWAY_API_KEY
exec codex exec --ignore-user-config --ephemeral --sandbox read-only --color never \
  -c 'model_provider="midway"' \
  -c 'model_providers.midway={name="Midway",base_url="https://mediocre-new-api.midway.run/v1",env_key="MIDWAY_API_KEY",wire_api="responses"}' \
  -c 'shell_environment_policy.exclude=["MIDWAY_API_KEY"]' "$@"
