"""音效轨 + 混音：人声 + 背景音乐（人声侧链压缩自动闪避）+ 音效 → loudnorm -14 LUFS。

用法: python mix.py <project_root> [--sfx sfx_plan.json] [--music-vol 0.12]
sfx_plan.json（可选，放在 <root>/audio/）：
  {"cuts": {"scene": [行号, ...]}, "ding": [["scene", 行号], ...]}
  cuts = 画面切换的行（放 click；问句行放 pop），ding = 揭晓结果的行。
  at = [["whoosh|pop|click|ding", 秒, 音量], ...]：按绝对时间放音效（开场 logo 砸入这类卡点）。
  场景切换处自动加 whoosh。没有 plan 时：每个场景第一行 whoosh，每个问句 pop。
输出 <root>/audio/sfx_track.wav 和 <root>/audio/final_mix.wav。
"""
import argparse, json, os, subprocess, wave
import numpy as np
ap = argparse.ArgumentParser()
ap.add_argument('root'); ap.add_argument('--sfx'); ap.add_argument('--music-vol', type=float, default=0.12); ap.add_argument('--tail', type=float, default=3.0)
a = ap.parse_args(); ROOT = a.root; SR = 48000
TL = json.load(open(f'{ROOT}/audio/timeline.json'))
plan_path = a.sfx or f'{ROOT}/audio/sfx_plan.json'
plan = json.load(open(plan_path)) if os.path.exists(plan_path) else {"cuts": {}, "ding": []}
cuts = plan.get('cuts', {}); ding = {tuple(x) for x in plan.get('ding', [])}
scenes = []; [scenes.append(l['scene']) for l in TL if l['scene'] not in scenes]
total = TL[-1]['end'] + a.tail
def load(n):
    w = wave.open(f'{ROOT}/audio/sfx_{n}.wav'); return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32767
S = {n: load(n) for n in ['whoosh', 'pop', 'click', 'ding']}
trk = np.zeros(int((total + 2) * SR))
def put(n, t, g):
    i = max(0, int(t * SR)); x = S[n] * g; trk[i:i + len(x)] += x[:len(trk) - i]
for si, s in enumerate(scenes):
    lines = [l for l in TL if l['scene'] == s]
    if si > 0: put('whoosh', lines[0]['start'] - 0.55, 0.35)
    for li, l in enumerate(lines):
        q = l['sub'].rstrip().endswith(('？', '?'))
        if (s, li) in ding: put('ding', l['start'] + 0.1, 0.2)
        elif q: put('pop', l['start'] - 0.1, 0.28)
        elif li in cuts.get(s, []) and li > 0: put('click', l['start'] - 0.18, 0.18)
put('ding', TL[-1]['start'] - 0.3, 0.2)
for n, t, g in plan.get('at', []): put(n, t, g)
trk = np.clip(trk, -1, 1)
w = wave.open(f'{ROOT}/audio/sfx_track.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((trk * 32767).astype(np.int16).tobytes()); w.close()
fc = ("[0:a]aformat=channel_layouts=stereo[v];[v]asplit=2[vo][sc];"
      f"[1:a]volume={a.music_vol}[m];[m][sc]sidechaincompress=threshold=0.02:ratio=6:attack=40:release=450:makeup=1[md];"
      "[2:a]aformat=channel_layouts=stereo,volume=0.9[fx];"
      f"[vo][md][fx]amix=inputs=3:normalize=0:duration=longest,atrim=0:{total:.3f},loudnorm=I=-14:TP=-1.5:LRA=11[out]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{ROOT}/audio/voice.wav', '-i', f'{ROOT}/audio/music.wav', '-i', f'{ROOT}/audio/sfx_track.wav',
                '-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', f'{ROOT}/audio/final_mix.wav'], check=True)
print('mixed', round(total, 2))
