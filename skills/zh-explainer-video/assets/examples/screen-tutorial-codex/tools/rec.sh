#!/bin/bash
# 按窗口截图序列"录屏"（比录视频清晰、可逐帧挑选、能单独裁剪）。
# usage: rec.sh <window_id> <out_dir> [interval]    停止：touch <out_dir>/STOP
# window_id 用 winid.swift 查：swift tools/winid.swift ChatGPT
R=$2; mkdir -p "$R"; i=0; iv=${3:-0.33}
while [ ! -f "$R/STOP" ]; do
  t=$(python3 -c 'import time;print(f"{time.time():.3f}")')
  screencapture -l "$1" -o -x -t jpg "$R/$(printf %05d $i).jpg" 2>/dev/null && echo "$i $t" >> "$R/times.txt"
  i=$((i+1)); sleep $iv
done
