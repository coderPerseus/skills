"""合成原创背景音乐 + 4 个音效（whoosh / pop / click / ding），无版权问题。

用法: python music.py <project_root> [--bpm 108] [--mood upbeat|calm]
读取 <root>/audio/timeline.json 决定长度；输出 <root>/audio/music.wav 和 sfx_*.wav。
讲解类视频默认用 upbeat：慢节奏 lo-fi 会让观众犯困（用户明确反馈过）。
"""
import argparse, json, wave
import numpy as np
from scipy.signal import lfilter, butter, sosfilt

ap = argparse.ArgumentParser()
ap.add_argument('root'); ap.add_argument('--bpm', type=float, default=108); ap.add_argument('--mood', default='upbeat')
a = ap.parse_args()
ROOT = a.root
SR = 48000; beat = 60 / a.bpm; bar = beat * 4
total = json.load(open(f'{ROOT}/audio/timeline.json'))[-1]['end'] + 6
N = int(total * SR)
rng = np.random.default_rng(7)
def note(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, at, d, s, r):
    e = np.zeros(n); A = int(at * SR); D = int(d * SR); R = int(r * SR)
    e[:A] = np.linspace(0, 1, A) if A else 1
    e[A:A + D] = np.linspace(1, s, len(e[A:A + D])); e[A + D:] = s
    if R: e[-R:] *= np.linspace(1, 0, R)
    return e
L = np.zeros(N); R_ = np.zeros(N)
def add(sig, start, pan=0.0, g=1.0):
    i = int(start * SR); j = min(N, i + len(sig))
    if i >= N: return
    s = sig[:j - i].copy() * g; k = min(len(s), int(0.004 * SR)); s[:k] *= np.linspace(0, 1, k)
    L[i:j] += s * (1 - pan); R_[i:j] += s * (1 + pan)
if a.mood == 'calm':
    prog = [[53, 57, 60, 64, 67], [52, 55, 59, 62, 64], [50, 53, 57, 60, 64], [48, 52, 55, 59, 62]]; bass = [41, 40, 38, 36]; drum = 0.5
else:  # I–V–vi–IV, bright
    prog = [[48, 52, 55, 59, 62], [43, 50, 55, 59, 62], [45, 52, 55, 60, 64], [41, 48, 53, 57, 64]]; bass = [36, 31, 33, 29]; drum = 1.0
for b in range(int(total / bar) + 1):
    ch = prog[b % 4]; st = b * bar
    n = int(bar * SR); tt = np.arange(n) / SR
    pad = sum(np.sin(2 * np.pi * note(m + 12) * tt + 0.3 * np.sin(2 * np.pi * 0.3 * tt)) * 0.5 + 0.25 * np.sin(2 * np.pi * note(m + 12) * 1.003 * tt) for m in ch)
    add(pad * env(n, 0.6, 0.4, 0.8, 0.6) * 0.07, st)
    for k in (0, 2.5):
        n2 = int(beat * 1.4 * SR); t2 = np.arange(n2) / SR
        bs = np.sin(2 * np.pi * note(bass[b % 4]) * t2) + 0.3 * np.sin(2 * np.pi * note(bass[b % 4]) * 2 * t2)
        add(bs * env(n2, 0.01, 0.2, 0.5, 0.3) * 0.12, st + k * beat)
    arp = [ch[1], ch[3], ch[4], ch[2]]
    for k in range(8):
        m = arp[k % 4] + 24; n3 = int(0.35 * SR); t3 = np.arange(n3) / SR
        pl = (np.sin(2 * np.pi * note(m) * t3) + 0.4 * np.sin(2 * np.pi * note(m) * 2 * t3)) * np.exp(-t3 * 9)
        add(pl * 0.05, st + k * beat / 2, pan=0.35 * (1 if k % 2 else -1))
    for k in range(4):
        n4 = int(0.25 * SR); t4 = np.arange(n4) / SR
        if k in (0, 2):
            add(np.sin(2 * np.pi * (50 + 90 * np.exp(-t4 * 30)) * t4) * np.exp(-t4 * 12) * 0.22 * drum, st + k * beat)
        if k in (1, 3):
            sn = rng.normal(size=n4) * np.exp(-t4 * 22) * 0.5 + np.sin(2 * np.pi * 190 * t4) * np.exp(-t4 * 30) * 0.4
            add(sn * 0.05 * drum, st + k * beat)
        for h in (0, 0.5):
            n5 = int(0.06 * SR); hh = np.diff(rng.normal(size=n5 + 1)) * np.exp(-np.arange(n5) / SR * 70)
            add(hh * 0.008 * drum, st + (k + h) * beat, pan=0.2)
L = lfilter([0.35], [1, -0.65], L); R_ = lfilter([0.35], [1, -0.65], R_)
fade = np.ones(N); fade[:SR] = np.linspace(0, 1, SR); fade[-4 * SR:] = np.linspace(1, 0, 4 * SR)
st = np.stack([L * fade, R_ * fade], 1); st /= np.abs(st).max() + 1e-9; st *= 0.8
w = wave.open(f'{ROOT}/audio/music.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.8
    w = wave.open(f'{ROOT}/audio/sfx_{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
n = int(0.55 * SR); tt = np.arange(n) / SR; noise = rng.normal(size=n); o = np.zeros(n)
for i, fc in enumerate(np.linspace(400, 4000, 12)):
    sos = butter(2, [fc * 0.7, fc * 1.3], btype='band', fs=SR, output='sos')
    o += sosfilt(sos, noise) * np.exp(-((tt - 0.04 * i - 0.05) / 0.08) ** 2)
save('whoosh', o * np.hanning(n))
n = int(0.18 * SR); tt = np.arange(n) / SR; save('pop', np.sin(2 * np.pi * (500 + 700 * tt / 0.18) * tt) * np.exp(-tt * 25))
n = int(0.05 * SR); tt = np.arange(n) / SR; save('click', np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 120) + rng.normal(size=n) * np.exp(-tt * 200) * 0.3)
n = int(1.2 * SR); tt = np.arange(n) / SR; save('ding', (np.sin(2 * np.pi * 1318 * tt) + 0.5 * np.sin(2 * np.pi * 1975 * tt) + 0.3 * np.sin(2 * np.pi * 2637 * tt)) * np.exp(-tt * 4))
print('music', round(total, 1), 's @', a.bpm, 'bpm', a.mood)
