"""Offline tests through the publish CLI; fake sau never logs in or uploads."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SKILL = Path(__file__).resolve().parents[1]


class DisclosureTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.manifest = self.root / "publish.json"
        (self.root / "fake.mp4").touch()
        (self.root / "article.md").write_text("这是一篇测试文章", encoding="utf-8")
        sau = self.root / ".venv/bin/sau"
        sau.parent.mkdir(parents=True)
        sau.write_text(
            f"#!{sys.executable}\n"
            "import json, os, sys\n"
            "print(json.dumps({'argv': sys.argv[1:], "
            "'ai': os.environ['SAU_AI_CONTENT'], "
            "'bili_override': os.getenv('SAU_BILI_STATEMENT_ID')}))\n"
        )
        sau.chmod(0o755)
        (self.root / "utils").mkdir()
        (self.root / "utils/publish_gate.py").touch()
        self.env = {**os.environ, "SAU_HOME": str(self.root), "SAU_BILI_STATEMENT_ID": "42"}
        self.data = {"title": "测试稿件", "video": "fake.mp4", "article": "article.md",
                     "tags": ["测试"], "ai_generated": False}

    def run_cli(self, mode, platforms):
        self.manifest.write_text(json.dumps({**self.data, "platforms": platforms}), encoding="utf-8")
        args = [sys.executable, str(SKILL / "scripts/publish.py"), mode, str(self.manifest)]
        if mode != "plan":
            args += ["--out", str(self.root / mode)]
        if mode == "publish":
            args += ["--yes"]
        return subprocess.run(args, env=self.env, capture_output=True, text=True)

    def test_mixed_values_in_plan_and_prepare(self):
        platforms = {"youtube": {"ai_generated": True}, "douyin": {},
                     "bilibili": {"tid": 1}}
        for root in (False, True):
            with self.subTest(root=root):
                self.data["ai_generated"] = root
                platforms["youtube"]["ai_generated"] = not root
                platforms["douyin"]["ai_generated"] = root
                for mode in ("plan", "prepare"):
                    result = self.run_cli(mode, platforms)
                    self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
                    if mode == "plan":
                        report = json.loads(result.stdout.split("===PLAN===")[1])
                        self.assertEqual({p: v["ai_generated"] for p, v in report["platforms"].items()},
                                         {"youtube": not root, "douyin": root, "bilibili": root})
                    else:
                        logs = {p: json.loads((self.root / mode / f"{p}.log").read_text()) for p in platforms}
                        self.assertEqual(logs["youtube"]["ai"], "0" if root else "1")
                        self.assertEqual(logs["douyin"]["ai"], "1" if root else "0")
                        self.assertEqual(logs["bilibili"]["ai"], "1" if root else "0")
                        args = logs["douyin"]["argv"]
                        self.assertEqual(args[args.index("--declaration") + 1],
                                         "内容由AI生成" if root else "无需添加自主声明")
                        self.assertIsNone(logs["bilibili"]["bili_override"])

    def test_non_boolean_platform_override_stops_before_uploader(self):
        for invalid in ("false", None, 0):
            with self.subTest(invalid=invalid):
                for mode in ("plan", "prepare"):
                    result = self.run_cli(mode, {"youtube": {"ai_generated": invalid}})
                    self.assertNotEqual(result.returncode, 0, result.stdout + result.stderr)
                    self.assertIn("AI 声明", result.stdout)
                    self.assertFalse((self.root / mode / "result.json").exists())

    def test_publish_is_disabled_and_never_calls_uploader(self):
        result = self.run_cli("publish", {"youtube": {}, "douyin": {}})
        self.assertNotEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("由用户自己", result.stderr)
        self.assertFalse((self.root / "publish").exists())

    def test_tencent_refuses_stale_patch_then_passes_effective_value(self):
        platforms = {"tencent": {"ai_generated": False, "short_title": "本地测试短标题"}}
        self.data["ai_generated"] = True
        stale = self.run_cli("prepare", platforms)
        self.assertNotEqual(stale.returncode, 0, stale.stdout + stale.stderr)
        self.assertIn("缺少 AI 声明更新", stale.stderr)
        self.assertFalse((self.root / "prepare").exists())
        tencent = self.root / "uploader/tencent_uploader/main.py"
        tencent.parent.mkdir(parents=True)
        tencent.write_text("# publish-video: per-platform AI disclosure\n")
        current = self.run_cli("prepare", platforms)
        self.assertEqual(current.returncode, 0, current.stdout + current.stderr)
        self.assertEqual(json.loads((self.root / "prepare/tencent.log").read_text())["ai"], "0")

    def test_article_warning_uses_platform_value(self):
        for root in (False, True):
            with self.subTest(root=root):
                self.data["ai_generated"] = root
                result = self.run_cli("plan", {"wechat": {"ai_generated": not root}})
                self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
                self.assertEqual("正文末尾没有写明 AI 生成/辅助说明" in result.stdout, not root)


if __name__ == "__main__":
    unittest.main()
