"""视觉 QA：每句配音截一帧（默认在该句 85% 处，动画基本展开），每 12 张拼成一张 4x3 的总览图。

用法: python contact_sheet.py <video.mp4> <timeline.json> <out_dir> [--at 0.85] [--scene dream1]
然后用 Read 工具逐张看 out_dir/sheet*.jpg。看的时候重点找：文字重叠/被字幕挡住、元素出界、
动画在该出现时还没出现、空白画面、标签和标题打架、数字/字幕与配音不一致。
"""
import argparse, json, os, subprocess
ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('timeline'); ap.add_argument('out'); ap.add_argument('--at', type=float, default=0.85); ap.add_argument('--scene')
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
TL = json.load(open(a.timeline))
if a.scene: TL = [l for l in TL if l['scene'] == a.scene]
for i, l in enumerate(TL):
    t = l['start'] + a.at * (l['end'] - l['start'])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', a.video, '-frames:v', '1', '-vf', 'scale=480:270', f'{a.out}/f{i:03d}.png'], check=True)
n = 0
for k in range(0, len(TL), 12):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-start_number', str(k), '-i', f'{a.out}/f%03d.png', '-frames:v', '1', '-vf', 'tile=4x3', f'{a.out}/sheet{k//12:02d}.jpg'], check=True); n += 1
print(f'{n} sheets in {a.out} (frame index = line index, left→right, top→bottom)')
