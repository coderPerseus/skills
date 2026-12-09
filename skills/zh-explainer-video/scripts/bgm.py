"""用户指定的固定背景音乐 → 循环拼接到片长，生成 <root>/audio/music.wav（替代 music.py 的合成配乐）。

用法: python bgm.py <project_root> [--src ~/Movies/bg.wav] [--tail 6]
- 默认素材：~/Movies/bg.wav；不在时用 skill 自带的 assets/music/bg.wav（同一首）。
- 曲子结尾有自然淡出，所以首尾用 4 秒交叉淡化循环；片尾 4 秒淡出；响度统一到 -16.3 LUFS。
- 混音时配 `mix.py . --music-vol 0.12`（用户要求背景声音小一点，比原来的 0.22 低约 5 dB）。
"""
import argparse, json, math, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('root')
ap.add_argument('--src', default=os.path.expanduser('~/Movies/bg.wav')); ap.add_argument('--tail', type=float, default=6.0)
a = ap.parse_args()
src = a.src if os.path.exists(a.src) else os.path.join(HERE, '..', 'assets', 'music', 'bg.wav')
if not os.path.exists(src):
    raise SystemExit(f'找不到背景音乐：{a.src} 和 assets/music/bg.wav 都不存在。放一首到 assets/music/bg.wav，或用 --src 指定，或改用 music.py 合成配乐。')
L = json.load(open(f'{a.root}/audio/timeline.json'))[-1]['end'] + a.tail
d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]).decode())
n = max(1, math.ceil((L - 4) / (d - 4)))
cmd = ['ffmpeg', '-v', 'error', '-y'] + sum([['-i', src] for _ in range(n)], [])
chain, last = [], '[0]'
for k in range(1, n):
    chain.append(f'{last}[{k}]acrossfade=d=4:c1=tri:c2=tri[x{k}]'); last = f'[x{k}]'
chain.append(f'{last}atrim=0:{L:.3f},afade=t=out:st={L-4:.3f}:d=4,loudnorm=I=-16.3:TP=-2:LRA=11,aresample=48000[o]')
subprocess.run(cmd + ['-filter_complex', ';'.join(chain), '-map', '[o]', '-ac', '2', '-c:a', 'pcm_s16le', f'{a.root}/audio/music.wav'], check=True)
print('bgm', round(L, 1), 's from', src, f'({n} loops)')
