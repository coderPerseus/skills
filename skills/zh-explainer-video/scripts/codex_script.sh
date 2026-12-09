#!/usr/bin/env bash
# 让 Codex CLI 用 Gemini（默认 gemini-4-neon，推理 high）按 BRIEF 重写视频文案。
# 用法：codex_script.sh <project> [brief，默认 script/codex/BRIEF.md]
# 可选环境变量：CODEX_MODEL（默认 gemini-4-neon）CODEX_EFFORT（默认 high）GW_ENV（默认 <project>/.env.gemini）
# 一次大约 10–15 分钟，请放后台跑（Bash run_in_background），别用前台 600 秒超时硬等。
# 产出：script/codex/script_codex.json、script/codex/NOTES.md、script/codex/run.log
set -euo pipefail
proj=$(cd "${1:?usage: codex_script.sh <project> [brief]}" && pwd)
brief=${2:-script/codex/BRIEF.md}
model=${CODEX_MODEL:-gemini-4-neon}
effort=${CODEX_EFFORT:-high}
envf=${GW_ENV:-$proj/.env.gemini}
[ -f "$envf" ] || { echo "缺少 $envf：复制 $(dirname "$0")/env.gemini.example 并填 GW_API_KEY" >&2; exit 1; }
[ -f "$proj/$brief" ] || { echo "缺少 $proj/$brief：先按 references/codex-copywriting.md 写 BRIEF" >&2; exit 1; }
set -a; . "$envf"; set +a
: "${GW_BASE_URL:?GW_BASE_URL 未设置}" "${GW_API_KEY:?GW_API_KEY 未设置}"
command -v codex >/dev/null || { echo "未安装 codex CLI（npm i -g @openai/codex）" >&2; exit 1; }
mkdir -p "$proj/script/codex"
cd "$proj"
prompt="请先完整阅读 $brief，再参考 script/script.json 的结构（不要学它的语气），然后按 BRIEF 的要求写出 script/codex/script_codex.json 和 script/codex/NOTES.md。只写这两个文件，不要改项目里任何其他文件。写完用 python3 -c 'import json;json.load(open(\"script/codex/script_codex.json\"))' 校验 JSON。"
echo "codex: model=$model effort=$effort brief=$brief → script/codex/run.log"
codex exec --skip-git-repo-check -C "$proj" --sandbox workspace-write -m "$model" \
  -c model_provider=gw \
  -c "model_providers.gw={name=\"gw\",base_url=\"$GW_BASE_URL\",env_key=\"GW_API_KEY\",wire_api=\"responses\"}" \
  -c model_reasoning_effort="$effort" \
  "$prompt" < /dev/null > script/codex/run.log 2>&1
rc=$?
ls -la script/codex
exit $rc
