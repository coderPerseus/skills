# 去 AI 腔：让 Codex + Gemini 重写文案

2026-12 做 BoxLite 那期时，用户看完自己写的稿说"当前的文案真的很 AI"，要求换一个模型来写。做法是：先写一份交代清楚背景的 BRIEF，再让 Codex CLI 用 gemini-4-neon（推理强度 high）重写，最后用 lint 检查并逐句对比。

那次的结果：
- "不是…而是"、"你猜"、"说白了"、"评论区"全部降到 0 次。
- 多了作者自己的反应和真实发生的小插曲。
- 数字也更精确。

完整样例在 `assets/examples/codex-script-boxlite/`，包括 BRIEF.md、script_codex.json 和 NOTES.md。

## 什么时候用

- 用户说文案"很 AI""像讲解腔""太套路"，或者明确要求用 Gemini/Codex 写稿。
- 自己写完初稿后，`script_lint.py` 报出一堆 AI 腔。
- 默认流程仍然是自己写稿。这一步是可选的替换环节，不要每次都跑。

## 1. 准备凭据（只做一次）

- 把 `scripts/env.gemini.example` 复制到 `<project>/.env.gemini`，然后执行 `chmod 600`，填上 `GW_BASE_URL`（OpenAI 兼容、支持 /v1/responses 的网关地址）和 `GW_API_KEY`。key 由用户给，或者用户在网关的 /keys 页面创建。
- **不要**把 key 打印出来，也不要写进 skill、代码或 URL。
- 网关名称不能出现在视频画面、字幕、配音和发布文案里。文案里提到模型时，统一说"大模型"或"GPT"。
- 网关的 `/v1/models` 里还有 gemini-4-hydrogen、gemini-4-carbon、gemini-4-argon、gemini-3.5-flash 等模型，可以用 `CODEX_MODEL` 换。默认是 gemini-4-neon。

## 2. 写 BRIEF（决定成败的一步）

写到 `<project>/script/codex/BRIEF.md`。Codex 看不到对话上下文，所以背景必须全部写进去。按下面 5 节写，参考样例 BRIEF：

1. **这支视频是什么**：主题、平台、时长、配音是谁的声音（克隆音色就要求"像本人在说话"）、观众是谁、他们关心什么、作者是什么身份。
2. **为什么要重写**：把旧稿的具体毛病逐条列出来，比如对仗句、排比金句、每节都"你猜"、讲解腔、总结腔、抽象词多、句子长度太整齐。再写清想要的感觉："程序员朋友跟同行讲我这周折腾了个东西"，要有自己的反应、可以吐槽、句子长短不一、数字直接给。
3. **硬约束**：
   - 只能用事实清单里的内容。
   - 开场按 video-opening 的六拍写，并点名借势对象只能是哪几家。
   - 场景 id 和顺序固定，每个场景的句数相对旧稿浮动不超过 ±2，因为动画是按句子编号逐句出现的。
   - 每句字幕不超过 24 个汉字，格式为 `[字幕, 配音或null]`，配音文本里的读法规则照常适用。
   - 禁止出现的内容：网关名、"代码在简介里"、"评论区聊聊"、"点赞投币 / 点个关注"。结尾只说"感谢观看，下期见"。
   - 要讲哪些局限。
   - 总句数和语速（约 4.5 字/秒）。
4. **事实清单**：把 research/ 和实测记录里能用的事实、数字全部抄进来，写明测试日期和测试条件。真实的小插曲（踩坑、断网、模型拒绝执行）单独列出来，注明"可以用，别夸大"。**这是唯一的事实来源**，清单里没有的数字，模型一律不能写。
5. **交付**：`script/codex/script_codex.json` 要和 `script/script.json` 格式相同。`NOTES.md` 写清每个场景怎么处理、哪些句子需要新画面，并附自查清单。最后要求"不要修改项目里的其他文件"。

## 3. 运行（后台，约 10–15 分钟）

```bash
bash <skill>/scripts/codex_script.sh <project>          # 可选第二个参数指定 BRIEF 路径
CODEX_MODEL=gemini-4-carbon CODEX_EFFORT=high bash <skill>/scripts/codex_script.sh <project>
```

- 用 Bash 的 `run_in_background` 跑。前台的 600 秒超时不够，那次就是超时后才转到后台。
- 等待的时候可以并行做别的，比如画面 QA。
- 日志在 `script/codex/run.log`，结束时会列出 `script/codex/` 目录。

## 4. 检查与对比

```bash
python <skill>/scripts/script_lint.py script/codex/script_codex.json \
  --base script/script.json --compare script/codex/compare.md --ban <网关名>,<其他禁用词>
```

- 有 ERROR 时返回码为 1，包括：超过 24 个汉字、"你猜"、"不是…而是"超过 1 次（跨两句也算）、导流或互动用语、禁用词。
- WARN 级别：显示宽度可能导致折行（中英混排的长句），以及单次出现的金句尾巴。
- 对旧稿也跑一遍，可以拿两边的数字给用户对比。
- **lint 之外还要人工核对**：
  - 每个数字都能在 BRIEF 的事实清单里找到。
  - 开场第 1 句是"你是不是……"这种讲处境的写法，而不是"敢不敢"这类反问。那次 Codex 就把第 1 句改成了反问。
  - 反转那一拍有没有落到点上。那次的"靠叮嘱真靠不住"就比较弱。
  - 中英混排的长句在画面里会不会折成两行。
- 把 `compare.md` 用 SendUserFile 发给用户。说清楚哪里比旧稿好、哪里不如旧稿，以及换稿要付出什么，再让用户决定。

## 5. 换稿的代价

用户决定采用新稿后，后面这些都要重新走一遍：

- 用克隆音色重新合成全部配音。逐句缓存的 key 包含文本，改过的句子都要重新合成。
- 每个场景的动画索引要重新对齐，包括 `useAt` 和 `<Cuts>` 的句号。
- NOTES 里标出的新画面要补做。
- `holds.json` 和 `sfx_plan.json` 要更新。
- 重新混音、出静帧 QA、渲染。

跟用户说明时，按"大约半天"来估工作量。也可以只采用开场或个别场景，这样代价会小很多。
