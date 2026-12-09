#!/usr/bin/env python3
"""发布前本地合规预检。只读，不联网，不登录。

用法:
  python3 preflight.py <manifest.json> [--platforms douyin,bilibili] [--json]

退出码: 0 = 无 error（可能有 warn），1 = 有 error，2 = 清单本身无法读取。
只用标准库 + 本机 ffprobe。
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

SKILL_DIR = Path(__file__).resolve().parent.parent
RULES = json.loads((SKILL_DIR / "rules" / "platforms.json").read_text(encoding="utf-8"))
TEXT_RULES = json.loads((SKILL_DIR / "rules" / "text_rules.json").read_text(encoding="utf-8"))
VIDEO_PLATFORMS = [k for k, v in RULES.items() if not k.startswith("_") and v.get("kind") == "video"]


class Report:
    def __init__(self) -> None:
        self.items: list[dict] = []

    def add(self, severity: str, platform: str, check: str, message: str) -> None:
        self.items.append({"severity": severity, "platform": platform, "check": check, "message": message})

    def error(self, p, c, m):
        self.add("error", p, c, m)

    def warn(self, p, c, m):
        self.add("warn", p, c, m)

    def ok(self, p, c, m):
        self.add("ok", p, c, m)

    @property
    def has_error(self) -> bool:
        return any(i["severity"] == "error" for i in self.items)


def text_len(s: str) -> int:
    """平台计数口径：中英文字符都按 1 计（抖音/小红书/B站界面均如此）。"""
    return len(s or "")


def merged(manifest: dict, platform: str) -> dict:
    base = {k: v for k, v in manifest.items() if k != "platforms"}
    over = (manifest.get("platforms") or {}).get(platform) or {}
    return {**base, **over}


def resolve(path_str: str | None, base: Path) -> Path | None:
    if not path_str:
        return None
    p = Path(path_str).expanduser()
    return p if p.is_absolute() else (base / p).resolve()


def ffprobe(path: Path) -> dict | None:
    if not shutil.which("ffprobe"):
        return None
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries",
         "format=duration,size:stream=codec_type,codec_name,width,height",
         "-of", "json", str(path)],
        capture_output=True, text=True,
    )
    if out.returncode != 0:
        return None
    return json.loads(out.stdout)


def ratio_of(w: int, h: int) -> float:
    return w / h if h else 0.0


def parse_ratio(r: str) -> float:
    a, b = r.split(":")
    return float(a) / float(b)


def check_video(rep: Report, platform: str, rule: dict, video: Path, probe_cache: dict) -> None:
    if not video or not video.exists():
        rep.error(platform, "video", f"视频文件不存在: {video}")
        return
    if video not in probe_cache:
        probe_cache[video] = ffprobe(video)
    info = probe_cache[video]
    if info is None:
        rep.warn(platform, "video", "ffprobe 不可用或无法解析视频，跳过规格检查")
        return
    streams = info.get("streams", [])
    v = next((s for s in streams if s.get("codec_type") == "video"), None)
    a = next((s for s in streams if s.get("codec_type") == "audio"), None)
    fmt = info.get("format", {})
    vr = rule.get("video", {})
    size_gb = int(fmt.get("size", 0)) / 1024 ** 3
    minutes = float(fmt.get("duration", 0)) / 60
    if v is None:
        rep.error(platform, "video", "文件里没有视频流")
        return
    if v.get("codec_name") not in {"h264", "hevc"}:
        rep.warn(platform, "video", f"视频编码为 {v.get('codec_name')}，建议 H.264")
    if a is None:
        rep.warn(platform, "video", "没有音轨")
    if vr.get("max_size_gb") and size_gb > vr["max_size_gb"]:
        rep.error(platform, "video", f"文件 {size_gb:.1f}GB 超过上限 {vr['max_size_gb']}GB")
    if vr.get("max_minutes") and minutes > vr["max_minutes"]:
        rep.error(platform, "video", f"时长 {minutes:.1f} 分钟超过上限 {vr['max_minutes']} 分钟")
    w, h = int(v.get("width", 0)), int(v.get("height", 0))
    if min(w, h) < 720:
        rep.warn(platform, "video", f"分辨率 {w}x{h} 低于 720p，可能被判低质")
    prefer = vr.get("prefer_aspect")
    if prefer:
        want = parse_ratio(prefer)
        got = ratio_of(w, h)
        if (want > 1) != (got > 1):
            rep.warn(platform, "video", f"画面 {w}x{h} 与该平台主流比例 {prefer} 方向不一致（横竖屏）")
    rep.ok(platform, "video", f"{w}x{h} {v.get('codec_name')} {minutes:.1f}min {size_gb*1024:.0f}MB")


def check_cover(rep: Report, platform: str, rule: dict, item: dict, base: Path, probe_cache: dict) -> None:
    cover_rule = rule.get("cover") or {}
    mapping = {"portrait": "cover_portrait", "landscape": "cover_landscape"}
    for orient, want in cover_rule.items():
        if orient not in mapping:
            continue
        p = resolve(item.get(mapping[orient]) or item.get("cover"), base)
        if not p:
            rep.warn(platform, "cover", f"未提供{('竖' if orient == 'portrait' else '横')}封面（建议 {want}），平台会自动截帧")
            continue
        if not p.exists():
            rep.error(platform, "cover", f"封面文件不存在: {p}")
            continue
        if p not in probe_cache:
            probe_cache[p] = ffprobe(p)
        info = probe_cache[p]
        if not info:
            continue
        s = (info.get("streams") or [{}])[0]
        w, h = int(s.get("width", 0)), int(s.get("height", 0))
        if abs(ratio_of(w, h) - parse_ratio(want)) > 0.03:
            rep.warn(platform, "cover", f"封面 {p.name} 为 {w}x{h}，建议 {want}")
        if cover_rule.get("max_mb") and p.stat().st_size > cover_rule["max_mb"] * 1024 ** 2:
            rep.error(platform, "cover", f"封面 {p.name} 超过 {cover_rule['max_mb']}MB")


def check_text(rep: Report, platform: str, rule: dict, item: dict, extra_text: str = "") -> None:
    title = item.get("title") or ""
    desc = item.get("desc") or ""
    tags = item.get("tags") or []

    if not title.strip():
        rep.error(platform, "title", "标题为空")
    for field, value in (("title", title), ("desc", desc), ("digest", item.get("digest") or ""),
                         ("author", item.get("author") or ""), ("short_title", item.get("short_title") or "")):
        lim = rule.get(field)
        if not lim or not value:
            continue
        n = text_len(value)
        if lim.get("max") and n > lim["max"]:
            rep.error(platform, field, f"{field} {n} 字，超过上限 {lim['max']}")
        if lim.get("min") and n < lim["min"]:
            rep.error(platform, field, f"{field} {n} 字，少于下限 {lim['min']}")

    tag_rule = rule.get("tags") or {}
    sev = tag_rule.get("severity", "error")
    if tag_rule.get("max") and len(tags) > tag_rule["max"]:
        rep.add(sev, platform, "tags", f"标签 {len(tags)} 个，超过 {tag_rule['max']} 个")
    if tag_rule.get("min") and len(tags) < tag_rule["min"]:
        rep.error(platform, "tags", f"至少需要 {tag_rule['min']} 个标签")
    if tag_rule.get("each_max"):
        for t in tags:
            if text_len(t) > tag_rule["each_max"]:
                rep.error(platform, "tags", f"标签「{t}」超过 {tag_rule['each_max']} 字")
    if tag_rule.get("total_chars_max") and sum(len(t) for t in tags) + max(len(tags) - 1, 0) > tag_rule["total_chars_max"]:
        rep.error(platform, "tags", f"标签总长度超过 {tag_rule['total_chars_max']} 字符")

    for ch in rule.get("forbidden_chars", []):
        if ch in title or ch in desc:
            rep.error(platform, "chars", f"标题或简介含平台禁用字符「{ch}」")

    for req in rule.get("requires", []):
        if item.get(req) in (None, ""):
            rep.error(platform, req, f"缺少必填项 {req}（见 SKILL.md）")

    blob = "\n".join([title, desc, " ".join(tags), extra_text])

    hits = [w for w in TEXT_RULES["absolute_words"]["words"] if w.lower() in blob.lower()]
    if hits:
        rep.warn(platform, "广告法极限词", f"出现 {', '.join(sorted(set(hits)))}；营销语境需改写，客观陈述可确认放行")

    for pat in TEXT_RULES["lead_generation"]["patterns"]:
        m = re.search(pat, blob)
        if m:
            rep.error(platform, "站外导流", f"疑似导流信息「{m.group(0)}」")

    link = re.search(TEXT_RULES["links"]["pattern"], blob)
    if link and not rule.get("links_allowed", True):
        rep.error(platform, "外链", f"该平台正文不支持外链: {link.group(0)}")

    mention_sev = rule.get("other_platform_mentions", "ok")
    if mention_sev != "ok":
        own = {"douyin": ["抖音"], "xiaohongshu": ["小红书"], "bilibili": ["B站", "哔哩哔哩", "bilibili"],
               "youtube": ["YouTube", "油管"], "tencent": ["视频号"], "wechat": ["公众号"]}.get(platform, [])
        found = [w for w in TEXT_RULES["other_platforms"]["words"] if w not in own and w.lower() in blob.lower()]
        if found:
            rep.add(mention_sev, platform, "提及其他平台", f"出现 {', '.join(found)}，可能被判引流")

    mf = [w for w in TEXT_RULES["medical_finance"]["words"] if w in blob]
    if mf:
        rep.warn(platform, "强监管用语", f"出现 {', '.join(mf)}")


def run(manifest_path: Path, platforms: list[str] | None) -> Report:
    rep = Report()
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    base = manifest_path.parent
    probe_cache: dict = {}

    if not isinstance(manifest.get("ai_generated"), bool):
        rep.error("all", "AI 声明", "清单必须显式写 \"ai_generated\": true/false（含 TTS 配音、AI 画面/字幕即为 true）")

    targets = platforms or list((manifest.get("platforms") or {}).keys())
    if not targets:
        rep.error("all", "platforms", "清单 platforms 为空")
    for p in targets:
        rule = RULES.get(p)
        if not rule:
            rep.error(p, "platform", f"未知平台 {p}，可选: {', '.join(k for k in RULES if not k.startswith('_'))}")
            continue
        item = merged(manifest, p)
        ai = item.get("ai_generated")
        if not isinstance(ai, bool):
            rep.error(p, "AI 声明", "平台最终的 ai_generated 必须是 JSON 布尔值 true/false")
        else:
            rep.ok(p, "AI 声明", f"ai_generated={json.dumps(ai)}")
        if rule["kind"] == "video":
            check_video(rep, p, rule, resolve(item.get("video"), base), probe_cache)
            check_cover(rep, p, rule, item, base, probe_cache)
            check_text(rep, p, rule, item)
        else:
            article = resolve(item.get("article"), base)
            body = ""
            if not article or not article.exists():
                rep.error(p, "article", f"公众号需要 article（Markdown/HTML 文件），当前: {article}")
            else:
                body = article.read_text(encoding="utf-8", errors="ignore")
                if ai is True and not re.search(r"AI|人工智能", body[-600:]):
                    rep.warn(p, "AI 声明", "正文末尾没有写明 AI 生成/辅助说明")
            check_text(rep, p, rule, item, extra_text=body)
    return rep


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("manifest")
    ap.add_argument("--platforms", default="")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    try:
        rep = run(Path(args.manifest).expanduser().resolve(),
                  [p.strip() for p in args.platforms.split(",") if p.strip()] or None)
    except (OSError, json.JSONDecodeError) as exc:
        print(f"无法读取清单: {exc}", file=sys.stderr)
        return 2
    if args.json:
        print(json.dumps({"ok": not rep.has_error, "items": rep.items}, ensure_ascii=False, indent=2))
    else:
        icon = {"error": "❌", "warn": "⚠️ ", "ok": "✅"}
        for i in rep.items:
            print(f"{icon[i['severity']]} [{i['platform']}] {i['check']}: {i['message']}")
        errors = sum(i["severity"] == "error" for i in rep.items)
        warns = sum(i["severity"] == "warn" for i in rep.items)
        print(f"\n预检结果: {errors} 个 error, {warns} 个 warn —— {'不可发布' if errors else '可以进入下一步'}")
    return 1 if rep.has_error else 0


if __name__ == "__main__":
    sys.exit(main())
