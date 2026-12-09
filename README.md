# luckySnail / skills

A curated collection of portable agent skills, designed to work in both **Claude Code** and **OpenAI Codex CLI** from a single source — no per-tool forks.

Inspired by [antfu/skills](https://github.com/antfu/skills): each skill lives in its own folder under `skills/`, with a `SKILL.md` entry point plus any references / templates / scripts it needs.

## Skills

| Skill | Description |
|---|---|
| [`bug-hunt`](./skills/bug-hunt) | Five-phase, evidence-driven root-cause debugging methodology. Enforces multi-layered cause chains, structured log discipline, and a bug-report artifact. |
| [`pdf-to-epub`](./skills/pdf-to-epub) | Convert a PDF book to a reflowable EPUB: strip running headers/footers/watermarks, rebuild paragraphs, split chapters from bookmarks or running headers. |
| [`mygo-intro-animation`](./skills/mygo-intro-animation) | First-run / install intro for myGo macOS apps: the product name hand-written over a breathing aurora, letters morphing into the logo, the logo flying into the main window as it fades in. |
| [`surger`](./skills/surger) | Terminal-first Surge for Mac assistant for network diagnosis, proxy/node checks, safe profile edits, reloads, DNS fixes, and enhanced-mode/TUN troubleshooting. |
| [`seo-geo-playbook`](./skills/seo-geo-playbook) | Full-stack Technical SEO & Generative Engine Optimization (GEO) playbook: multi-locale SSR/hreflang, AI crawler `robots.txt`, `/llms.txt`, Schema.org JSON-LD, IndexNow, high-information-gain pages, and a two-tier Googlebot verification gate. |
| [`tweetapi`](./skills/tweetapi) | Query public X/Twitter data (users, tweets, search, lists, communities, trends) via the TweetAPI REST API with plain `curl` — a lightweight alternative to the TweetAPI MCP server. |
| [`extension-store-publish`](./skills/extension-store-publish) | Submit a browser extension's newest GitHub Release to the Chrome Web Store (API v2, service account) and Edge Add-ons, skip while a version is in review, and watch for new releases with a macOS launchd schedule. |
| [`video-opening`](./skills/video-opening) | 产品/工具视频开场钩子六拍公式：痛点连问 → 反转 → 揭晓 → 借势 → 门槛 → 承诺。产出台词、分镜、配音节奏和卡点音效，附 Remotion 实现。 |
| [`zh-explainer-video`](./skills/zh-explainer-video) | 文章、论文或 AI 产品发布做成中文讲解/评测视频：调研实测、去 AI 腔写稿（可选 Codex + Gemini 重写）、豆包配音、ChatGPT 插画、Remotion 动画、混音、截图 QA，交付成片、封面、字幕和发布文案。 |
| [`publish-video`](./skills/publish-video) | 成片发布到抖音、小红书、B站、YouTube、视频号和微信公众号：本地合规预检（字数、规格、极限词、导流、外链、AI 声明），在已登录的 Chrome 里逐平台填表并勾选 AI 声明，停在发布按钮前，最终发布永远由用户自己点。 |
| [`product-cover`](./skills/product-cover) | 产品教程/评测视频的"官方感"封面：用产品自己的 logo 和配色，在已登录的 Chrome 里用 ChatGPT 图像生成一次出齐 3:4、16:9、4:3，不放插画和截图；脚本按比例命名、导出 PNG/JPG、生成手机缩略图并检查各平台裁切会不会切到字。 |
| [`image-compress`](./skills/image-compress) | 批量压缩图片并按序号改名（`pstack-1`…）：默认转 WebP、保持原尺寸、中文小字不糊，也能出 JPG / PNG、限宽；先看页码定阅读顺序，压完裁一块小字检查。只用 Python 标准库，调用本机 cwebp / cjpeg / pngquant / ffmpeg / sips。 |

More skills will land here over time. Each one is independently installable.

## Layout

```
skills-luckySnail/
├── README.md                    # this file — index of all skills
├── scripts/
│   └── install.sh               # repo-wide installer (links every skill)
└── skills/
    └── bug-hunt/
        ├── SKILL.md             # entry, used by both Claude Code and Codex
        ├── README.md            # per-skill docs
        ├── references/          # deep-dive playbooks, case studies
        ├── templates/           # copy-paste artifacts (bug report, log snippets)
        ├── scripts/             # per-skill installer
        └── examples/
```

Each `skills/<name>/` is a self-contained skill directory. You can symlink it into your tool's skills folder directly, or use the helpers below.

## Install

### All skills at once

```bash
git clone https://github.com/luckySnail/skills ~/code/personal/skills-luckySnail
~/code/personal/skills-luckySnail/scripts/install.sh
```

The installer symlinks every `skills/*/` into both `~/.claude/skills/<name>` and `~/.agents/skills/<name>`. Re-running is safe — symlinks pick up edits after `git pull`.

Flags:

- `--claude` — Claude Code only
- `--codex` — Codex CLI only
- `--project DIR` — also install project-level into `DIR/.claude/skills` and `DIR/.agents/skills`
- `--only NAME` — install just one skill (e.g. `--only bug-hunt`)

### One skill only

Every skill also ships its own installer:

```bash
./skills/bug-hunt/scripts/install.sh
```

Or symlink by hand — see the per-skill README for details.

## Authoring a new skill

1. Create `skills/<your-skill>/SKILL.md` with frontmatter:
   ```
   ---
   name: <your-skill>
   description: <when this skill should auto-invoke — be specific>
   ---
   ```
2. Keep the body to the cross-tool subset of SKILL.md syntax:
   - Plain Markdown only.
   - Reference subfiles by relative path (`references/foo.md`).
   - No `${CLAUDE_SKILL_DIR}` substitution, no dynamic `` !`command` `` blocks, no tool-specific frontmatter fields.
3. Add a row to the **Skills** table above.
4. (Optional) Add a `scripts/install.sh` for single-skill installs.

This means a single source directory works in both Claude Code and Codex without forks.

## License

MIT.
