"""从录好的截图序列里挑帧，导出到 remotion/public/f/<镜头名>/000.jpg…，并写 src/frames.json（每个镜头的帧数）。
usage: python export_frames.py <project_root> <rec_dir>
SETS 按实际录制改：镜头名 -> (起始帧, 结束帧, 步长)。单张静帧写 (i, i, 1)。
隐私：含个人项目名/用户名/邮箱的帧不要导出；导出后再逐张看一遍。
"""
import os, sys, subprocess, json
R, A = sys.argv[1], sys.argv[2]; P = f'{R}/remotion/public/f'
SETS = {  # codex-guide 的实际值，供参考
 'create': (50, 50, 1), 'trust': (103, 103, 1), 'perm': (121, 121, 1), 'models': (150, 150, 1),
 'prompt': (158, 191, 1), 'work': (192, 450, 4), 'approve1': (458, 458, 1), 'browser': (570, 620, 2),
 'diff': (715, 790, 3), 'plan': (792, 865, 3), 'review': (1564, 1700, 6),
}
counts = {}
for name, (a, b, s) in SETS.items():
    d = f'{P}/{name}'; os.makedirs(d, exist_ok=True); k = 0
    for i in range(a, b + 1, s):
        src = f'{A}/{i:05d}.jpg'
        if not os.path.exists(src): continue
        subprocess.run(['sips', '-s', 'formatOptions', '80', src, '--out', f'{d}/{k:03d}.jpg'], capture_output=True); k += 1
    counts[name] = k
json.dump(counts, open(f'{R}/remotion/src/frames.json', 'w'), indent=0); print(counts)
