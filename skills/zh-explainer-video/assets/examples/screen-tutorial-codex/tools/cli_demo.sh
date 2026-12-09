#!/bin/zsh
# 终端演示：假提示符 + 逐字"打字"，再用 drive.py 按 plan.json 自动操作 TUI（等某段文字出现、发按键）。
# 在一个干净的终端窗口里运行，同时用 rec.sh 截这个窗口。
cd "$1"   # 演示项目目录
P=$'\e[1;32m➜\e[0m \e[1;36mdemo\e[0m '
t(){ printf '%s' "$P"; sleep 0.8; for ((i=1;i<=${#1};i++)); do printf '%s' "${1[i]}"; sleep 0.05; done; sleep 0.4; echo; }
clear; sleep 2
t 'codex "这个项目是做什么的？用三句话告诉我"'
python3 "$(dirname $0)/drive.py" "$(dirname $0)/plan_b.json" -- codex --sandbox read-only --ask-for-approval on-request "这个项目是做什么的？用三句话告诉我"
sleep 2
