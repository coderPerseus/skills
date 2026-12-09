---
name: zh-explainer-video
description: 把一篇文章、论文、技术博客或一次 AI 产品发布，做成可以直接发 B站/YouTube/小红书/抖音 的完整中文讲解、评测或实操教程（真实录屏）视频，一条龙交付成片 MP4、封面（16:9 / 4:3 / 3:4）、SRT 字幕、配音稿、来源清单和各平台发布文案。流程包括：用用户的 Chrome 调研原文、X 和亲自实测，写口语化、不带 AI 腔的讲解稿（可选让 Codex + Gemini 重写文案），用豆包 TTS 配音，用 ChatGPT 生成风格统一的插画、GIF 和封面，用 Remotion + SVG + three.js 做动画，合成原创配乐和音效并混音，做截图 QA，最后渲染。只要用户想"把这篇文章/这个发布做成视频""做个讲解视频/评测视频""出一期视频"，或者给了一个链接说要做成视频、配音、封面，或者说视频文案"很 AI"、想用 Gemini/Codex 重写视频脚本，或者要做"XX 新手入门/教程"、对已交付的视频改稿重出时使用，即使没提到 Remotion 或 TTS。
---

# 中文讲解 / 评测视频，从链接到成片

适用三类视频：讲解类（文章、论文）、评测类（AI 产品发布）、实操教程类（真实录屏，看 `references/screen-tutorial.md`）。`assets/examples/` 里各有一支成片的完整代码。

用户对成片的四条底线，优先于任何技巧：

1. **画面要干净**：不要来源小标签、章节角标、品牌水印。来源写进 sources.md 和视频简介，只有数据图表在右上角留一行淡色出处。
2. **不能让人犯困**：每节用一个具体问题引入，再揭晓答案，不要平铺直叙；但"你猜""不是…而是"各自全片最多 1 次，避免 AI 腔（细则见 `references/script-writing.md`）。
3. **画面要精致**：场景类画面用 ChatGPT 插画，自己画的元素要有质感，不要粗糙的几何拼图。
4. **不编造**：区分原文说法、社区观点和我自己的实测或理解；所有数字都要有出处；访问被挡住时如实告诉用户卡在哪里。

下文 `<skill>` 指本 skill 目录（SKILL.md 所在目录），`<project>` 指视频项目目录。依赖：Python 3（numpy、scipy）、FFmpeg、Node.js（Remotion）、Claude in Chrome（已登录 ChatGPT 和 X）、豆包 TTS 凭据。

## 交付物与目录

```
<project>/                       # 例如 ~/video/<slug>/
  .env.tts                       # 豆包凭据（chmod 600，不提交、不外传）
  .env.gemini                    # 可选：Codex 写稿用的网关 key（chmod 600）
  research/   article_notes.md  x_posts.md  tests.md
  script/     script.json  codex/{BRIEF.md,script_codex.json,NOTES.md,compare.md}
  assets/     article/ x/ tests/ chatgpt/
  audio/      lines/ voice.wav timeline.json music.wav sfx_*.wav sfx_plan.json final_mix.wav
  remotion/   (从 assets/remotion-template 复制)
  deliver/    <name>.mp4  cover.png/.jpg  cover_4x3.*  cover_3x4.*  <name>_zh.srt  script.md  sources.md  publish_copy.md
```

## 流程

用 TodoList 跟踪下面这些步骤。耗时的步骤（ChatGPT 出图、渲染）放到后台跑，等待时并行做下一步。

### 0. 开工前确认

- **凭据**：配音要用豆包 TTS 的 `VOLC_TTS_ACCESS_TOKEN / APP_ID / RESOURCE_ID / VOICE`。用户给了就写进 `<project>/.env.tts`（模板在 `scripts/env.example`），不要写进 skill 或代码。
- **浏览器登录态**：用户的 Chrome 需要已登录 ChatGPT 和 X。没登录就请用户自己登录。
- **默认值**：用户没提要求时，16:9、1920×1080、30fps；讲解类 5–8 分钟，评测类 3–5 分钟；字幕烧进画面，同时另出 SRT。

### 1. 调研 → 看 `references/research.md`

- 用 Chrome 读原文全文，逐张看图表，把所有数字和出处记进 `research/article_notes.md`。
- 评测类还要：去 X 找有代表性的帖子；在产品里亲自实测，选贴近生活的题目或热梗，并记录耗时和测试条件。

### 2. 写稿 → 看 `references/script-writing.md`

- 按"开场 → 背景或类比 → 主体每节（提问 → 例子或实测 → 数字揭晓 → 一句话结论）→ 局限 → 我的看法 → 结尾"来写。
- **产品/工具类的开场用 `video-opening` skill 的六拍公式写**。这个 skill 里的整支成片代码在 `assets/examples/product-hook-tailscale/`。
- 产出 `script/script.json`：每句写成 `[字幕, TTS 文本或 null]`；数字、版本号、文件名在 TTS 文本里写成中文读法；问句以全角"？"结尾。
- 写完自查：每个数字都能在 article_notes 里找到出处，每一节都有问题引入。
- **去 AI 腔**：写完运行 `python <skill>/scripts/script_lint.py script/script.json`，检查"你猜""不是…而是"、总结腔、导流语和超长字幕。
- **用户说文案"很 AI"，或者指定用 Gemini/Codex 写**：按 `references/codex-copywriting.md` 操作：
  1. 写 `script/codex/BRIEF.md`，写清背景、毛病、硬约束和事实清单。
  2. 在后台运行 `scripts/codex_script.sh <project>`，默认用 gemini-4-neon，推理强度 high，凭据放在 `.env.gemini`。
  3. 用 lint 和 `--compare` 做逐句对比，把对比结果交给用户决定是否换稿。

### 3. 配音

```bash
cd <project> && source .env.tts
python <skill>/scripts/tts.py .   # 用户的克隆音色（.env.tts 里配置），默认语速 0（+15 用户嫌快）
```

- 输出逐句音频、`voice.wav` 和 `timeline.json`。只改一句时，重跑也只会重新合成那一句。
- 开场要更快时，在 `script.json` 的开场 scene 里写 `"rate": 20` 和 `"style"`，只作用于这个 scene。
- **配音后必须接着跑** `python <skill>/scripts/assemble.py .`，按更舒展的节奏重拼时间轴：句间、场景间、问句后都会留停顿，`script/holds.json` 可以给单句加停顿。跑完再执行 `cp audio/timeline.json remotion/src/timeline.json`。漏了这一步，片子会短一截，录屏段像被快进。
- 删掉一句后，后面的句号会整体前移，`lines/` 里的缓存按"场景序号_句序号"命名，可能对不上。最稳妥的做法：先删掉该场景里受影响句号的缓存，再重跑 tts。
- 我听不到声音，交付时要提醒用户抽查英文名和数字的读法。
- 想快速判断语气起伏，可以测一下音高的标准差；但真正起作用的是稿子本身写得有没有问答节奏。

### 4. 配图：ChatGPT → 看 `references/chatgpt-images.md`

- 在同一个对话里依次生成 6–8 张同风格、同角色、不带文字的插画，以及 1 个 GIF。
- 用"整包打成 JSON、一次下载"的办法把图存到本地；下载额度用完就新开标签页再下。
- 解包后先拼一张缩略总览图，确认每张对应哪个场景。
- **出图要等很久**：每发一条提示词，就去写代码或稿子，不要干等。

### 5. 画面：Remotion → 看 `references/remotion-guide.md`

- 复制 `assets/remotion-template/`，执行 `npm install`，把 `timeline.json` 拷进 `src/`。
- 在 `scenes.tsx` 里按 scene 写组件，用 `useAt(i)` 让画面跟着配音逐句出现，用 `<Cuts>` 在句子之间切镜头，问句用 `Question` 镜头。
- **先找示例**：`assets/examples/agent-memory/` 里有一整支成片的全部场景（插画开场、提问卡、柱状图和折线图、treemap、在 AI 地图上走路线、three.js 图谱、片尾），能改就别重写。
- 改代码优先用 `scripts/patch.py` 做精确替换：没匹配上会直接报错，不会悄悄失败。
- **实操教程或录屏类**：按 `references/screen-tutorial.md` 处理录制、导出、`Shot`/`Callout`/`Rel`、相机限位、隐私检查。完整示例在 `assets/examples/screen-tutorial-codex/`，录制工具在它的 `tools/` 目录。

### 6. 配乐、音效、混音

```bash
python <skill>/scripts/music.py .   # 生成 sfx_*.wav 四个音效（也会写一版合成配乐 music.wav）
python <skill>/scripts/bgm.py .     # 用用户的背景音乐覆盖 music.wav：先找 ~/Movies/bg.wav，再找 <skill>/assets/music/bg.wav（不随仓库分发）
python <skill>/scripts/mix.py .     # 背景音乐音量默认 0.12（用户要求小一点）
```

- 混音规则：人声为主，背景音乐靠侧链压缩自动让路，最后响度统一到 -14 LUFS。
- 音效：场景切换用 whoosh，问句用 pop，揭晓结果用 ding。`audio/sfx_plan.json` 可以指定切镜头和"叮"的位置；开场 logo 砸入这类卡点用 `"at": [["pop", 秒, 0.3], ...]`。

### 7. 预览 QA，不能省

- 先渲染半分辨率预览，再用 `scripts/contact_sheet.py` 每句截一帧，拼成总览图逐张看。
- 修完问题后，只对改过的地方渲染几张静帧确认，不用整片重渲。
- 重点检查：文字重叠或被字幕挡住、动画时间对不上、动画初始值露出来（比如 0%）、画面空白、数字和配音不一致、有没有又加回小标签。

### 8. 终版与封面

- 渲染 1080p 静音视频，再和 `final_mix.wav` 合成 MP4。
- 用 ffprobe 检查时长和分辨率，用 ebur128 检查响度。
- 封面按视频类型选做法：
  - **产品教程、评测类**：用 `product-cover` skill（产品自己的 logo 和配色，像官方出品，不放插画和截图）。
  - **讲解类**：改 Remotion 模板 `Cover.tsx` 顶部的四行文字，渲染 16:9、4:3、3:4 三种比例，PNG 和 JPG 都交付。
  - 只有用户明确要求时才直接用 ChatGPT 出带字封面：按 `references/chatgpt-images.md`「封面」一节写提示词，**生成后逐字核对**。
- 封面要缩小到约 300px 宽检查一遍，确认在手机上也能看清。

### 9. 文档与交付

```bash
python <skill>/scripts/deliverables.py . --name <name> --title "<标题>" --voice "豆包声音复刻 2.0（seed-icl-2.0），作者本人克隆音色，语速 0"
```

- 这一步生成 SRT 字幕和 `script.md`（带每句时间码和章节时间戳）。
- 手写 `deliver/sources.md`，包括：
  - 原文链接和读取日期
  - 数据出处对照表（画面内容对应原文哪一段或哪张图）
  - 画面素材说明：AI 插画、原文截图、示意动画、我自己的说法分别是哪些
  - 声音来源
- 用户需要发布文案时，按 `references/publishing.md` 写 `publish_copy.md`。
- 最后关掉自己开的浏览器标签页，删掉 Downloads 里临时下载的 bundle 文件。
- **发文件给用户**：发给用户的单个文件超过 30 MB 时手机端收不到（8 分钟的 1080p 成片约 55 MB）。汇报里说明"成片只能在桌面端打开"，封面单独发；用户要在手机上看，就另压一版低码率预览，比如 `-crf 30 -vf scale=1280:-1`。

## 交付后改稿

用户看完成片提修改，比如换一句口播、换推荐、删结尾，按下面的顺序做：

1. **先停掉正在跑的渲染和混音**：执行 `pkill -f "remotion render"; pkill -f mix.py`，改完再整片重渲。全片渲染期间不要同时渲染静帧。
2. **全片排查受影响的地方**：一个观点改了，用关键词在 `script/script.json`、`remotion/src/scenes.tsx`、`deliver/*.md` 里都搜一遍，把所有受影响的地方列出来，再一起改。
   - 例：权限推荐从 Ask for approval 改成 Full access，牵动了这些地方：
     - 设置段的口播和高亮；
     - 实操里"这就是 Ask for approval 在起作用"那句；
     - 避坑第一条；
     - 总结的答案；
     - 发布文案和 sources.md。
3. **尽量保持每个场景的句数不变**，用替换句子代替增删，这样 `Cuts`、`Rel`、`holds.json`、`sfx_plan.json` 里的句号都不用动。确实要删句时，逐一检查这些句号。
4. **按顺序重跑**：`tts.py`（只会重合成改过的句子）→ `assemble.py` → 复制 timeline → 渲染改动处的静帧确认 → `bgm.py` + `mix.py` 与整片渲染并行跑 → ffmpeg 合成 → 从成片里按改过的句子截帧拼图检查 → `deliverables.py` 重出 SRT 和 script.md。
5. **最后同步**：发布文案的章节时间戳和片长，以 script.md 新生成的章节为准。

## 给用户的最终汇报

先写结论：成片路径、时长、分辨率。然后简短列出：

- 交付文件清单
- 这版改了什么
- 需要用户自己检查的地方：配音读法、AI 插画用到的身份或品牌是否合适、凭据保存在哪个文件
- 为了实测改过的用户设置，比如权限模式、升级过的版本，逐条列出；安全设置请用户自己改回去
- 可选的下一步：比如剪一版 2 分 20 秒以内的短版、出发布文案、补其他比例的封面

用户读起来要轻松，不要堆术语。
