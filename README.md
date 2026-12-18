# coderPerseus / skills

Agent skills that work in both **Claude Code** and **OpenAI Codex CLI** from one source tree, following the [Agent Skills spec](https://agentskills.io/specification). Layout inspired by [antfu/skills](https://github.com/antfu/skills).

## Skills

| Skill | What it does | Needs |
|---|---|---|
| [`bug-hunt`](./skills/bug-hunt) | Five-phase, evidence-driven root-cause debugging: repro, layer table, prefixed logs, multi-layer cause chain, surgical fix, bug report in `docs/`. | — |
| [`extension-store-publish`](./skills/extension-store-publish) | Submit a browser extension's newest GitHub Release to the Chrome Web Store and Edge Add-ons, skip while a version is in review, watch for releases with launchd. | Node 22.18+, store API credentials |
| [`image-compress`](./skills/image-compress) | 批量压缩图片并按序号改名（`pstack-1`…）：默认 WebP、保持原尺寸、中文小字不糊，也能出 JPG / PNG、限宽。 | cwebp / cjpeg / pngquant / ffmpeg / sips（任一） |
| [`mygo-intro-animation`](./skills/mygo-intro-animation) | First-run intro for myGo macOS apps: the name hand-written over a breathing aurora, letters morphing into the logo, the logo flying into the main window. | Go, myGo |
| [`pdf-to-epub`](./skills/pdf-to-epub) | Convert a text-layer PDF book to a reflowable EPUB: strip running headers and watermarks, rebuild paragraphs, split chapters. | Python, pymupdf, ebooklib |
| [`polish-spoken-video`](./skills/polish-spoken-video) | 精修口播 / 录屏视频：去卡顿、重说和空白，保留演示，加柔和灰底字幕，直接交付成片。 | ffmpeg (libass), MLX Whisper |
| [`product-cover`](./skills/product-cover) | 产品教程 / 评测视频的"官方感"封面：产品 logo + 三行字 + 品牌色光晕，ChatGPT 一次出齐 3:4、16:9、4:3，并检查平台裁切。 | Claude in Chrome, Pillow |
| [`publish-video`](./skills/publish-video) | 成片发布到抖音、小红书、B站、YouTube、视频号和公众号：本地合规预检，在已登录的 Chrome 里逐平台填表、勾选 AI 声明，最终发布由用户自己点。 | Python 3.10+, ffprobe, Claude in Chrome |
| [`rex-review`](./skills/rex-review) | 用 Rex Lua 并行审查单个或多个 GitHub PR，默认 Claude Code / OMP / Codex 三路独立初审 + Codex 独立复核，输出中文汇总报告。 | gh, Git, Python 3, Rex, Claude / OMP / Codex CLI |
| [`seo-geo-playbook`](./skills/seo-geo-playbook) | Technical SEO + GEO for multi-locale Next.js sites: SSR `hreflang`, AI-crawler `robots.txt`, `/llms.txt`, JSON-LD, IndexNow, two-tier verification gate. | — |
| [`surger`](./skills/surger) | Terminal-first Surge for Mac assistant: network diagnosis, node checks, safe profile edits, reloads, DNS and TUN troubleshooting. | Surge for Mac |
| [`tweetapi`](./skills/tweetapi) | Query public X/Twitter data (users, tweets, search, lists, communities, trends) through the TweetAPI REST API with `curl`. | `TWEETAPI_API_KEY` |
| [`video-opening`](./skills/video-opening) | 产品 / 工具视频开场六拍公式：痛点连问 → 反转 → 揭晓 → 借势 → 门槛 → 承诺，出台词、分镜、配音节奏和卡点音效，附 Remotion 代码。 | — |
| [`zh-explainer-video`](./skills/zh-explainer-video) | 文章、论文或 AI 产品发布做成中文讲解 / 评测 / 实操教程视频：调研实测、写稿、豆包配音、ChatGPT 插画、Remotion 动画、混音、QA，交付成片、封面、字幕和发布文案。 | Python, FFmpeg, Node, Claude in Chrome, 豆包 TTS |

The video skills chain together: `zh-explainer-video` writes product openings with `video-opening`, makes product covers with `product-cover`, and hands the finished video to `publish-video`.

## Install

```bash
git clone https://github.com/coderPerseus/skills ~/code/personal/skills
~/code/personal/skills/scripts/install.sh
```

The installer symlinks every `skills/*/` into `~/.claude/skills/<name>` and `~/.agents/skills/<name>`, so `git pull` updates take effect immediately. Re-running is safe.

| Flag | Effect |
|---|---|
| `--claude` | Claude Code only |
| `--codex` | Codex CLI only |
| `--only NAME` | One skill only |
| `--project DIR` | Also install into `DIR/.claude/skills` and `DIR/.agents/skills` |

## Layout

```
skills/<name>/
├── SKILL.md        # required: frontmatter + instructions, loaded when the skill triggers
├── references/     # detail loaded on demand, linked from SKILL.md (one level deep)
├── scripts/        # code the agent runs
├── assets/         # templates and files used in the output
└── agents/         # optional Codex UI metadata (openai.yaml)
```

Some skills add their own folders (`templates/`, `rules/`, `examples/`, `evals/`, `tests/`). Code meant to be read rather than run is stored as `*.ts.txt` / `*.go.txt` so tools do not compile it.

## Authoring rules

1. **Frontmatter is `name` and `description` only** — the subset both tools read.
   - `name`: lowercase letters, digits and single hyphens, ≤ 64 chars, equal to the folder name.
   - `description`: ≤ 1024 chars, plain text, says what the skill does **and when to use it** ("Use when …" / "…时使用"), with the phrases users actually say. It is the only thing the agent sees before the skill triggers, so "When to use" sections in the body are wasted.
2. **Keep `SKILL.md` short** (well under 500 lines): the workflow and the hard rules. Move detail into `references/` and link it with a relative path, one level deep.
3. **One source of truth.** A rule or number lives in one place (the SKILL.md, a reference, or a script's config) and the rest link to it. When skills share a procedure, one skill owns it and the others point to that skill by name.
4. **Rules, not stories.** Write the rule and, if useful, a one-line reason. Leave out project histories and dates unless they mark when a fact was verified.
5. **Paths.** Write paths relative to the skill folder. Commands run from another directory use `<skill>/scripts/…`, with `<skill>` defined once near the top. No `${CLAUDE_SKILL_DIR}`, no `` !`command` `` blocks.
6. **Validate** before committing:

   ```bash
   python3 scripts/validate.py
   ```

## License

MIT.
