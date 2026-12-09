# zh-explainer-video

这是一个 agent skill，可以在 **Claude Code** 和 **OpenAI Codex CLI** 里用。它把一篇文章、论文、技术博客或一次 AI 产品发布做成完整的中文讲解或评测视频，交付成片 MP4、三种比例的封面、SRT 字幕、配音稿、来源清单和各平台发布文案。

流程：调研和实测 → 写稿（不带 AI 腔，可选让 Codex + Gemini 重写）→ 豆包 TTS 配音 → ChatGPT 插画 → Remotion 动画 → 配乐、音效、混音 → 截图 QA → 渲染交付。

## 目录结构

```
skills/zh-explainer-video/
├── SKILL.md                       # 总流程
├── references/
│   ├── research.md                # 调研和实测
│   ├── script-writing.md          # 写稿结构、去 AI 腔规则、TTS 读法
│   ├── codex-copywriting.md       # 用 Codex + Gemini 重写文案：BRIEF、运行、检查、换稿代价
│   ├── opening-hook.md            # 开场（配合 video-opening skill）
│   ├── chatgpt-images.md          # ChatGPT 出图和下载
│   ├── remotion-guide.md          # 画面实现
│   └── publishing.md              # 发布文案
├── scripts/
│   ├── tts.py / tts_doubao.py     # 豆包配音
│   ├── codex_script.sh            # Codex（默认 gemini-4-neon，high）按 BRIEF 写稿
│   ├── script_lint.py             # AI 腔、字幕长度检查，新旧稿逐句对比
│   ├── bgm.py / music.py / mix.py # 配乐、音效、混音（-14 LUFS）
│   ├── contact_sheet.py           # 截图总览 QA
│   ├── deliverables.py            # SRT、script.md
│   ├── patch.py                   # 精确替换代码
│   ├── env.example                # 豆包 TTS 凭据模板
│   ├── env.gemini.example         # 写稿网关凭据模板
│   └── install.sh
└── assets/
    ├── remotion-template/         # Remotion 项目模板
    ├── examples/                  # 整片示例、产品开场示例、Codex 写稿示例
    └── music/                     # 放你自己的 bg.wav（不随仓库分发）
```

## 安装

```bash
./skills/zh-explainer-video/scripts/install.sh            # Claude Code 和 Codex 都装
./skills/zh-explainer-video/scripts/install.sh --claude   # 只装 Claude Code
```

## 需要自己准备

- 豆包 TTS 凭据：把 `scripts/env.example` 复制到项目里的 `.env.tts`，执行 `chmod 600`。
- 可选，用 Codex 写稿：把 `scripts/env.gemini.example` 复制到 `.env.gemini`，填上网关地址和 key。
- 背景音乐：放到 `assets/music/bg.wav` 或 `~/Movies/bg.wav`。
- Chrome 登录好 ChatGPT 和 X；装好 Node、ffmpeg 和 Codex CLI（可选）。

凭据只放在项目里的 env 文件中，不要写进 skill 或提交到 git。
