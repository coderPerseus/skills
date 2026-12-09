#!/usr/bin/env python3
"""检查 script.json 的"AI 腔"和字幕长度，可选和旧稿逐句对比。

用法：
  python script_lint.py <script.json> [--base 旧稿.json] [--compare 输出.md] [--ban 词1,词2] [--cps 4.5]

检查项：
  - AI 腔：不是…而是 / 你猜 / 说白了 / 简单来说 / 对你有什么用 / 金句尾巴等，逐句列出位置
  - 互动和导流：评论区 / 简介 / 点赞 / 投币 / 点个关注 / 一键三连
  - 字幕：汉字超过 24 个报错；连英文一起折算显示宽度超过 26 只提醒（可能折行）
  - 句数、预估时长（配音字数 ÷ cps）、各场景句数和旧稿的差
退出码：有错误返回 1。
"""
import argparse, json, re, sys

AI = {
    "不是…而是": r"不是[^。？！]{0,24}而是|缺的[，,]?\s*不是|^而是",
    "你猜": r"你猜|猜猜|先猜",
    "说白了/简单来说": r"说白了|简单来说|换句话说|本质上",
    "对你有什么用": r"对你有什么用|对你来说意味着",
    "金句尾巴": r"这才(是|像)|真正的|才是王道|值得一提|不得不说",
    "排比编号": r"^第[一二三]：|^第[一二三]，",
}
CTA = r"评论区|简介|点赞|投币|点个关注|一键三连|三连|关注我"

def cjk(s): return sum(1 for c in s if '一' <= c <= '鿿')
def width(s): return sum(1 if ord(c) > 0x2e7f else 0.55 for c in s)

def load(p):
    d = json.load(open(p))
    return [(x["scene"], x["lines"]) for x in d]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script"); ap.add_argument("--base"); ap.add_argument("--compare")
    ap.add_argument("--ban", default=""); ap.add_argument("--cps", type=float, default=4.5)
    a = ap.parse_args()
    sc = load(a.script); errs = 0; hits = {}
    ban = [b for b in a.ban.split(",") if b]
    total = chars = 0
    for sid, lines in sc:
        for i, (sub, tts) in enumerate(lines, 1):
            total += 1; spoken = tts or sub; chars += len(re.sub(r"\s", "", spoken))
            where = f"{sid}#{i}"
            for k, pat in AI.items():
                if re.search(pat, sub): hits.setdefault(k, []).append(f"{where} {sub}")
            if re.search(CTA, sub): print(f"ERROR 导流/互动 {where}: {sub}"); errs += 1
            for b in ban:
                if b in sub or b in spoken: print(f"ERROR 禁用词「{b}」 {where}: {sub}"); errs += 1
            if cjk(sub) > 24: print(f"ERROR 字幕 {cjk(sub)} 个汉字 {where}: {sub}"); errs += 1
            elif width(sub) > 26: print(f"WARN  显示宽度 {width(sub):.0f}（可能折行） {where}: {sub}")
    for k, v in hits.items():
        lvl = "ERROR" if k in ("你猜",) or len(v) > 1 else "WARN "
        if lvl == "ERROR": errs += 1
        print(f"{lvl} AI 腔「{k}」×{len(v)}"); [print("      " + x) for x in v]
    print(f"\n{total} 句，配音约 {chars} 字，预估 {chars / a.cps / 60:.1f} 分钟（{a.cps} 字/秒，不含停顿）")
    if a.base:
        base = dict(load(a.base))
        print("场景句数：" + "  ".join(f"{s} {len(base.get(s, []))}→{len(l)}" for s, l in sc))
        if a.compare:
            out = [f"# 文案对比：{a.base} vs {a.script}\n"]
            for s, l in sc:
                ol = [x[0] for x in base.get(s, [])]; nl = [x[0] for x in l]
                out.append(f"\n## {s}（{len(ol)} → {len(nl)} 句）\n\n| 旧稿 | 新稿 |\n|---|---|")
                for i in range(max(len(ol), len(nl))):
                    o = ol[i] if i < len(ol) else ""; n = nl[i] if i < len(nl) else ""
                    out.append(f"| {o.replace('|', '/')} | {n.replace('|', '/')} |")
            open(a.compare, "w").write("\n".join(out) + "\n"); print(f"对比表 → {a.compare}")
    sys.exit(1 if errs else 0)

if __name__ == "__main__":
    main()
