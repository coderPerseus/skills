#!/usr/bin/env bash
# 安装 / 更新 social-auto-upload 并打上本 skill 的补丁（只填不发闸门 + 各平台 AI 声明）。
# 用法: bash apply_patch.sh [SAU_HOME]
set -euo pipefail
SKILL_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SAU_HOME="${1:-${SAU_HOME:-$HOME/code/social-auto-upload}}"
PATCH="$SKILL_DIR/patches/social-auto-upload.patch"
DISCLOSURE_PATCH="$SKILL_DIR/patches/ai-disclosure.patch"

if [ ! -d "$SAU_HOME/.git" ]; then
  git clone https://github.com/dreammis/social-auto-upload.git "$SAU_HOME"
fi
cd "$SAU_HOME"

if [ -f utils/publish_gate.py ] && git apply --reverse --check "$DISCLOSURE_PATCH" 2>/dev/null; then
    echo "补丁及 AI 声明更新已应用，跳过。"
elif [ -f utils/publish_gate.py ] && git apply --reverse --check "$PATCH" 2>/dev/null; then
  echo "补丁已应用，跳过。"
else
  if ! git apply --check "$PATCH" 2>/dev/null; then
    echo "补丁与当前 social-auto-upload 版本冲突。" >&2
    echo "补丁基于 commit $(cat "$SKILL_DIR/patches/BASE_COMMIT")，可以 git checkout 该 commit 后重试，" >&2
    echo "或让 Agent 对照 patches/social-auto-upload.patch 手工移植到新版本。" >&2
    exit 1
  fi
  git apply "$PATCH"
  echo "补丁已应用。"
fi

if ! git apply --reverse --check "$DISCLOSURE_PATCH" 2>/dev/null; then
    git apply --check "$DISCLOSURE_PATCH"
    git apply "$DISCLOSURE_PATCH"
    echo "已应用各平台 AI 声明更新。"
fi

if [ ! -x .venv/bin/sau ]; then
  uv venv --python 3.12
  uv pip install -e .
fi
[ -f conf.py ] || cp conf.example.py conf.py
# patchright 需要自带的 Chromium（npmmirror 镜像常 404，默认源可用）
ls "$HOME/Library/Caches/ms-playwright" 2>/dev/null | grep -q '^chromium-' || .venv/bin/patchright install chromium
echo "就绪: $SAU_HOME/.venv/bin/sau"
