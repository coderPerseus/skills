"""逐句豆包配音 → 去首尾静音 → 拼接 voice.wav + timeline.json。

用法: python tts.py <project_root> [--rate 0] [--style "语气指令"]
读取 <root>/script/script.json：[{"scene": "...", "lines": [[字幕, TTS文本或null], ...]}, ...]
scene 里可以写 "rate" / "style" 覆盖全局值，比如开场 {"scene": "hook", "rate": 20, "style": "语速快、干脆"}。
输出 <root>/audio/lines/*.mp3|wav, <root>/audio/voice.wav, <root>/audio/timeline.json
凭据从环境变量 VOLC_TTS_ACCESS_TOKEN / VOLC_TTS_APP_ID / VOLC_TTS_RESOURCE_ID / VOLC_TTS_VOICE 读取。
已生成且文本/语速/语气没变的句子会跳过，只改一句时只重新合成那一句。
"""
import argparse, json, os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tts_doubao import synth

ap = argparse.ArgumentParser()
ap.add_argument('root')
ap.add_argument('--rate', type=int, default=0, help='speech_rate, -50..100；用户偏好 0，+15 已嫌快')
ap.add_argument('--style', default='你是一个很会讲故事的科技UP主，语气轻快、有感染力，像在和朋友聊天；提问时带着好奇和悬念，讲到结果时干脆有力')
ap.add_argument('--gap-line', type=float, default=0.2)
ap.add_argument('--gap-scene', type=float, default=0.6)
ap.add_argument('--gap-question', type=float, default=0.45, help='问句后额外停顿，给观众思考')
a = ap.parse_args()
ROOT = os.path.abspath(a.root)
def extra(style):
    return {'additions': json.dumps({'context_texts': [style]}, ensure_ascii=False)} if style else None
out = f'{ROOT}/audio/lines'; os.makedirs(out, exist_ok=True)
script = json.load(open(f'{ROOT}/script/script.json'))
items = []
for si, s in enumerate(script):
    for li, (sub, tts) in enumerate(s['lines']):
        items.append(dict(scene=s['scene'], sub=sub, tts=tts or sub, id=f'{si:02d}_{li:02d}',
                          rate=s.get('rate', a.rate), style=s.get('style', a.style)))

def gen(it):
    p = f"{out}/{it['id']}.mp3"; meta = p + '.txt'
    key = f"{it['rate']}|{it['style']}|{it['tts']}"
    if os.path.exists(p) and os.path.exists(meta) and open(meta).read() == key:
        return
    for k in range(5):
        try:
            synth(it['tts'], p, it['rate'], extra=extra(it['style'])); open(meta, 'w').write(key); return
        except Exception as e:
            print('retry', it['id'], str(e)[:200]); time.sleep(2 + 2 * k)
    raise SystemExit(f"failed {it['id']}")

with ThreadPoolExecutor(4) as ex:
    list(ex.map(gen, items))

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).decode())

t = 0.0; prev = None; prev_q = False; tl = []
concat = open(f'{ROOT}/audio/concat.txt', 'w')
for it in items:
    src = f"{out}/{it['id']}.mp3"; dst = f"{out}/{it['id']}.wav"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af',
                    'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse',
                    '-ar', '48000', '-ac', '1', dst], check=True)
    gap = 0 if prev is None else (a.gap_line if prev == it['scene'] else a.gap_scene)
    if prev_q and gap > 0: gap += a.gap_question
    if gap > 0:
        g = f"{out}/gap_{int(gap*1000)}.wav"
        if not os.path.exists(g):
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', str(gap), g], check=True)
        concat.write(f"file '{g}'\n"); t += gap
    d = dur(dst); concat.write(f"file '{dst}'\n")
    tl.append(dict(**it, start=round(t, 3), end=round(t + d, 3))); t += d; prev = it['scene']
    prev_q = it['sub'].rstrip().endswith(('？', '?'))
concat.close()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{ROOT}/audio/concat.txt',
                '-ar', '48000', '-ac', '1', f'{ROOT}/audio/voice.wav'], check=True)
json.dump(tl, open(f'{ROOT}/audio/timeline.json', 'w'), ensure_ascii=False, indent=1)
print('lines', len(tl), 'total', round(t, 2))
