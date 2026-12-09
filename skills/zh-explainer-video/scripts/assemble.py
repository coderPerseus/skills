"""tts.py 之后必须跑这一步（改稿重配音后也一样）：按更舒展的节奏重拼 voice.wav + timeline.json。
不跑的话片子会比上一版短一截，录屏/演示段的停顿全没了。

Re-assemble voice.wav + timeline.json from the per-line wavs that tts.py produced, with roomier pacing.

usage: python tools/assemble.py <project_root> [--gap-line 0.45] [--gap-scene 1.5] [--gap-question 1.5]
Per-line extra holds come from <root>/script/holds.json ({"scene:idx": seconds}).
"""
import argparse, json, os, subprocess
ap = argparse.ArgumentParser()
ap.add_argument('root')
ap.add_argument('--gap-line', type=float, default=0.45)
ap.add_argument('--gap-scene', type=float, default=1.5)
ap.add_argument('--gap-question', type=float, default=1.5, help='extra think time after a question')
ap.add_argument('--fast', default='hook', help='comma-separated scenes with tight pacing (cold open)')
ap.add_argument('--gap-fast', type=float, default=0.12)
a = ap.parse_args()
R = os.path.abspath(a.root)
script = json.load(open(f'{R}/script/script.json'))
hp = f'{R}/script/holds.json'
holds = {k: v for k, v in json.load(open(hp)).items() if not k.startswith('_')} if os.path.exists(hp) else {}
out = f'{R}/audio/lines'
def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).decode())
def gapfile(g):
    p = f'{out}/gap_{int(round(g * 1000))}.wav'
    if not os.path.exists(p):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', f'{g:.3f}', p], check=True)
    return p
t = 0.0; tl = []; prev_scene = None; carry = 0.0
with open(f'{R}/audio/concat.txt', 'w') as cc:
    for si, s in enumerate(script):
        for li, (sub, tts) in enumerate(s['lines']):
            wav = f'{out}/{si:02d}_{li:02d}.wav'
            fast = s['scene'] in a.fast.split(',')
            gap = 0.0 if prev_scene is None else ((a.gap_fast if fast else a.gap_line) if prev_scene == s['scene'] else a.gap_scene)
            gap += carry
            if gap > 0:
                cc.write(f"file '{gapfile(gap)}'\n"); t += gap
            d = dur(wav); cc.write(f"file '{wav}'\n")
            tl.append(dict(scene=s['scene'], sub=sub, tts=tts or sub, id=f'{si:02d}_{li:02d}', start=round(t, 3), end=round(t + d, 3)))
            t += d; prev_scene = s['scene']
            carry = holds.get(f"{s['scene']}:{li}", 0.0) + (a.gap_question if sub.rstrip().endswith(('？', '?')) and not fast else 0.0)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{R}/audio/concat.txt', '-ar', '48000', '-ac', '1', f'{R}/audio/voice.wav'], check=True)
json.dump(tl, open(f'{R}/audio/timeline.json', 'w'), ensure_ascii=False, indent=1)
print('lines', len(tl), 'total', round(t, 2))
