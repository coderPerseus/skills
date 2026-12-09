"""从 timeline.json 生成字幕 SRT 和带时间码的配音稿（含可贴到简介的章节时间戳）。

用法: python deliverables.py <project_root> --name <文件名前缀> --title "视频标题" [--voice "配音说明"]
章节名取 script.json 里每个场景的 "title" 字段（没有就用 scene id）。
输出 <root>/deliver/<name>_zh.srt 和 <root>/deliver/script.md
"""
import argparse, json, os
ap = argparse.ArgumentParser()
ap.add_argument('root'); ap.add_argument('--name', default='video'); ap.add_argument('--title', default='配音稿'); ap.add_argument('--voice', default='')
a = ap.parse_args(); R = a.root
TL = json.load(open(f'{R}/audio/timeline.json'))
names = {s['scene']: s.get('title', s['scene']) for s in json.load(open(f'{R}/script/script.json'))}
os.makedirs(f'{R}/deliver', exist_ok=True)
def ts(t):
    ms = int(round(t * 1000)); return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"
srt = []
for i, l in enumerate(TL):
    end = l['end'] + 0.15
    if i + 1 < len(TL): end = min(end, TL[i + 1]['start'] - 0.02)
    srt.append(f"{i+1}\n{ts(l['start'])} --> {ts(end)}\n{l['sub']}\n")
open(f'{R}/deliver/{a.name}_zh.srt', 'w').write('\n'.join(srt))
def mmss(t): return f"{int(t//60)}:{int(t%60):02d}"
o = [f'# {a.title}', '']
if a.voice: o.append(f'- 配音：{a.voice}')
o += [f'- 时长约 {mmss(TL[-1]["end"] + 3)}；字幕 {len(TL)} 条', '']
cur = None
for l in TL:
    if l['scene'] != cur:
        cur = l['scene']; o += ['', f"## {names.get(cur, cur)}  `{mmss(l['start'])}`", '']
    o.append(f"- `{mmss(l['start'])}` {l['sub']}")
o += ['', '## 章节时间戳（可直接贴到简介）', '']
seen = []
for l in TL:
    if l['scene'] not in seen:
        seen.append(l['scene']); o.append(f"{mmss(0 if len(seen) == 1 else l['start'])} {names.get(l['scene'], l['scene'])}")
open(f'{R}/deliver/script.md', 'w').write('\n'.join(o) + '\n')
print('srt', len(TL), 'cues; longest line', max(len(l['sub']) for l in TL), 'chars')
