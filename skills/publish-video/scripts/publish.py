#!/usr/bin/env python3
"""多平台发布编排。

默认方式（Agent 操作用户已登录的 Chrome）只需要：
  python3 publish.py plan    <manifest.json> [--platforms ...]  # 预检 + 输出每个平台要填的最终字段（JSON）

无人值守方式（social-auto-upload 独立浏览器，需在 sau 里单独扫码登录）：
  python3 publish.py check   [--platforms ...]                 # 检查各平台登录态
  python3 publish.py login   --platforms douyin                # 打开扫码登录（需要用户扫码）
  python3 publish.py prepare <manifest.json> [--hold]          # 只填不发：填完截图，不点发布
  python3 publish.py publish <manifest.json> --yes             # 真正发布（必须带 --yes）

环境变量 SAU_HOME 指向 social-auto-upload 仓库（默认 ~/code/social-auto-upload），
SAU_ACCOUNT 为本地账号别名（默认 main）。
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SAU_HOME = Path(os.environ.get("SAU_HOME", "~/code/social-auto-upload")).expanduser()
SAU = SAU_HOME / ".venv" / "bin" / "sau"
ACCOUNT = os.environ.get("SAU_ACCOUNT", "main")
ALL = ["douyin", "xiaohongshu", "bilibili", "youtube", "tencent", "wechat"]
# 这些平台的登录/发表环节要人扫码或交互，必须用可见浏览器
NEEDS_HEADED = {"tencent", "wechat"}


def die(msg: str, code: int = 1):
    print(f"✗ {msg}", file=sys.stderr)
    sys.exit(code)


def ensure_sau():
    if not SAU.exists():
        die(f"找不到 sau：{SAU}。先运行 scripts/apply_patch.sh 装好 social-auto-upload 并打补丁。")
    if not (SAU_HOME / "utils" / "publish_gate.py").exists():
        die("social-auto-upload 还没打本 skill 的补丁（缺 utils/publish_gate.py），先运行 scripts/apply_patch.sh")


def platforms_arg(value: str, manifest: dict | None = None) -> list[str]:
    if value:
        ps = [p.strip() for p in value.split(",") if p.strip()]
    elif manifest is not None:
        ps = list((manifest.get("platforms") or {}).keys())
    else:
        ps = ALL
    bad = [p for p in ps if p not in ALL]
    if bad:
        die(f"未知平台: {bad}，可选 {ALL}")
    return ps


def merged(manifest: dict, platform: str) -> dict:
    base = {k: v for k, v in manifest.items() if k != "platforms"}
    return {**base, **((manifest.get("platforms") or {}).get(platform) or {})}


def abspath(v, base: Path) -> str | None:
    if not v:
        return None
    p = Path(v).expanduser()
    return str(p if p.is_absolute() else (base / p).resolve())


def build_args(platform: str, item: dict, base: Path, prepare: bool) -> list[str]:
    ai = item["ai_generated"]
    tags = ",".join(item.get("tags") or [])
    sched = item.get("schedule")
    a: list[str] = ["--account", ACCOUNT]

    def add(flag, value):
        if value not in (None, "", []):
            a.extend([flag, str(value)])

    if platform == "wechat":
        a = ["upload-article", *a]
        add("--title", item.get("title"))
        add("--content-file", abspath(item.get("article"), base))
        add("--digest", item.get("digest"))
        add("--author", item.get("author"))
        add("--cover", abspath(item.get("cover"), base))
        add("--originality", item.get("originality", "none"))
        if item.get("no_broadcast"):
            a.append("--no-broadcast")
        if prepare:
            a.append("--prepare-only")
        return a

    a = ["upload-video", *a]
    add("--file", abspath(item.get("video"), base))
    add("--title", item.get("title"))
    add("--desc", item.get("desc"))
    add("--tags", tags)
    add("--schedule", sched)
    if platform == "douyin":
        add("--thumbnail-portrait", abspath(item.get("cover_portrait"), base))
        add("--thumbnail-landscape", abspath(item.get("cover_landscape"), base))
        add("--declaration", "内容由AI生成" if ai else "无需添加自主声明")
        add("--collection", item.get("collection"))
    elif platform == "xiaohongshu":
        add("--thumbnail", abspath(item.get("cover_portrait") or item.get("cover"), base))
    elif platform == "bilibili":
        add("--tid", item.get("tid"))
        add("--thumbnail", abspath(item.get("cover_landscape") or item.get("cover"), base))
    elif platform == "youtube":
        add("--thumbnail", abspath(item.get("cover_landscape") or item.get("cover"), base))
        add("--playlist", item.get("playlist"))
        add("--visibility", item.get("visibility", "public"))
    elif platform == "tencent":
        add("--thumbnail-portrait", abspath(item.get("cover_portrait"), base))
        add("--thumbnail-landscape", abspath(item.get("cover_landscape"), base))
        add("--short-title", item.get("short_title"))
        add("--collection", item.get("collection"))
        if item.get("draft"):
            a.append("--draft")
    return a


def run_sau(platform: str, args: list[str], env: dict, log_path: Path) -> int:
    cmd = [str(SAU), platform, *args]
    shown = " ".join(cmd)
    print(f"\n▶ {platform}: {shown}", flush=True)
    with log_path.open("w", encoding="utf-8") as log:
        proc = subprocess.Popen(cmd, cwd=SAU_HOME, env=env, stdout=subprocess.PIPE,
                                stderr=subprocess.STDOUT, text=True)
        for line in proc.stdout:  # 实时转发，方便 Agent 看到扫码/验证码提示
            sys.stdout.write(line)
            log.write(line)
        return proc.wait()


def preflight(manifest_path: Path, ps: list[str]) -> bool:
    r = subprocess.run([sys.executable, str(HERE / "preflight.py"), str(manifest_path),
                        "--platforms", ",".join(ps)])
    return r.returncode == 0


def cmd_plan(ns):
    manifest_path = Path(ns.manifest).expanduser().resolve()
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    ps = platforms_arg(ns.platforms, manifest)
    ok = preflight(manifest_path, ps)
    plan = {"preflight_ok": ok, "ai_generated": manifest.get("ai_generated"), "platforms": {}}
    for p in ps:
        item = merged(manifest, p)
        for k in ("video", "cover", "cover_portrait", "cover_landscape", "article"):
            if item.get(k):
                item[k] = abspath(item[k], manifest_path.parent)
        item.pop("platforms", None)
        plan["platforms"][p] = item
    print("\n===PLAN===")
    print(json.dumps(plan, ensure_ascii=False, indent=2))
    return 0 if ok else 1


def cmd_check(ns):
    ensure_sau()
    result = {}
    for p in platforms_arg(ns.platforms):
        r = subprocess.run([str(SAU), p, "check", "--account", ACCOUNT], cwd=SAU_HOME,
                           capture_output=True, text=True)
        out = (r.stdout + r.stderr).strip().splitlines()
        result[p] = "ok" if r.returncode == 0 else "需要登录"
        print(f"{'✅' if r.returncode == 0 else '❌'} {p}: {out[-1] if out else ''}")
    return 0 if all(v == "ok" for v in result.values()) else 1


def cmd_login(ns):
    ensure_sau()
    ps = platforms_arg(ns.platforms)
    for p in ps:
        if p == "bilibili":
            print("bilibili 登录需要交互式终端：请在终端运行\n"
                  f"  cd {SAU_HOME} && .venv/bin/sau bilibili login --account {ACCOUNT}\n"
                  "选「扫码登录」，用 B 站 App 扫码。")
            continue
        extra = [] if p == "wechat" else ["--headed"]
        print(f"\n▶ {p}: 打开登录窗口，请扫码…", flush=True)
        subprocess.run([str(SAU), p, "login", "--account", ACCOUNT, *extra], cwd=SAU_HOME)
    return 0


def cmd_go(ns, prepare: bool):
    ensure_sau()
    manifest_path = Path(ns.manifest).expanduser().resolve()
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    ps = platforms_arg(ns.platforms, manifest)
    if not prepare and not ns.yes:
        die("真正发布必须带 --yes（先用 prepare 看截图，用户确认后再 publish）")
    if not preflight(manifest_path, ps):
        die("预检有 error，已停止。改好清单后重试。")
    if "tencent" in ps:
        tencent = SAU_HOME / "uploader/tencent_uploader/main.py"
        if not tencent.is_file() or "# publish-video: per-platform AI disclosure" not in tencent.read_text(encoding="utf-8"):
            die("视频号上传器缺少 AI 声明更新。请先运行 scripts/apply_patch.sh。")

    stamp = dt.datetime.now().strftime("%Y%m%d-%H%M%S")
    out = Path(ns.out).expanduser() if ns.out else manifest_path.parent / "publish-runs" / f"{stamp}-{'prepare' if prepare else 'publish'}"
    out.mkdir(parents=True, exist_ok=True)

    env = os.environ.copy()
    env["SAU_STRICT_DECLARATION"] = "1"
    env["PYTHONUNBUFFERED"] = "1"
    if prepare:
        env["SAU_STOP_BEFORE_PUBLISH"] = str(out / "screenshots")
        if ns.hold:
            env["SAU_HOLD_FOR_HUMAN"] = "1"

    results = {}
    for p in ps:
        item = merged(manifest, p)
        args = build_args(p, item, manifest_path.parent, prepare)
        # bilibili 走 biliup 接口，没有浏览器；其余平台在需要人看/人扫码时开可见窗口
        if p != "bilibili" and (ns.hold or ns.headed or (p in NEEDS_HEADED and not prepare)):
            args.append("--headed")
        platform_env = {**env, "SAU_AI_CONTENT": "1" if item["ai_generated"] else "0"}
        # 清单为准：不让外部 SAU 环境变量覆盖 B 站创作声明。
        platform_env.pop("SAU_BILI_STATEMENT_ID", None)
        code = run_sau(p, args, platform_env, out / f"{p}.log")
        results[p] = {"exit_code": code, "log": str(out / f"{p}.log")}
        shot = out / "screenshots" / f"{p}.png"
        if shot.exists():
            results[p]["screenshot"] = str(shot)
        print(f"{'✅' if code == 0 else '❌'} {p} 结束（exit {code}）", flush=True)

    summary = {"mode": "prepare" if prepare else "publish", "manifest": str(manifest_path),
               "time": stamp, "results": results}
    (out / "result.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n结果: {out / 'result.json'}")
    return 0 if all(r["exit_code"] == 0 for r in results.values()) else 1


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    pl = sub.add_parser("plan"); pl.add_argument("manifest"); pl.add_argument("--platforms", default="")
    c = sub.add_parser("check"); c.add_argument("--platforms", default="")
    l = sub.add_parser("login"); l.add_argument("--platforms", required=True)
    for name in ("prepare", "publish"):
        s = sub.add_parser(name)
        s.add_argument("manifest")
        s.add_argument("--platforms", default="")
        s.add_argument("--out", default="")
        s.add_argument("--headed", action="store_true", help="显示浏览器窗口")
        if name == "prepare":
            s.add_argument("--hold", action="store_true", help="填完后保持窗口，等人自己点发布")
        else:
            s.add_argument("--yes", action="store_true", help="确认真正发布")
    ns = ap.parse_args()
    if ns.cmd == "plan":
        return cmd_plan(ns)
    if ns.cmd == "check":
        return cmd_check(ns)
    if ns.cmd == "login":
        return cmd_login(ns)
    if ns.cmd == "prepare":
        ns.yes = False
        return cmd_go(ns, prepare=True)
    ns.hold = False
    return cmd_go(ns, prepare=False)


if __name__ == "__main__":
    sys.exit(main())
