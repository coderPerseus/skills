# Remotion 画面：架构、组件、示例、坑、QA

## 目录
1. 项目初始化
2. 时间轴驱动的架构
3. 模板里现成的组件
4. 示例库（直接抄）
5. 视觉规范（用户反馈沉淀）
6. 在插画上叠加动画
7. three.js / canvas
8. 常见坑
9. 预览、QA、渲染

---

## 1. 项目初始化

```bash
cp -R <skill>/assets/remotion-template/. <project>/remotion/
cd <project>/remotion && npm install --no-audit --no-fund   # ~1GB；同机已有同版本项目时可 ln -s 它的 node_modules
mkdir -p public/img public/article
cp ../audio/timeline.json src/timeline.json                 # 每次重新配音后都要再拷一次
npx remotion compositions src/index.ts                       # 能列出 Main/Cover/Cover43/Cover34 即编译通过
```

版本锁定在 remotion 4.0.540 + React 18.3.1 + @react-three/fiber 8.17.10 + three 0.169.0（fiber 9 需要 React 19，别升）。

## 2. 时间轴驱动的架构

- `timeline.json`（`tts.py` 产出）里每句有 `scene / sub / start / end`。**画面的一切时间都从配音来**，改稿重配音后画面自动对齐，不用手调帧数。
- `Main.tsx`：每个 scene 一个 `<Sequence>`，场景之间 12 帧交叉淡化 + 轻微缩放；底部统一字幕；`SCENES[scene]` 找不到时显示占位，方便先出整片再逐个补场景。
- `SceneCtx` 提供本场景每句话的起始帧 `lines[]`：
  - `useAt(i, delay, dur)`：第 i 句开始（+delay 帧）时从 0 弹到 1 的 spring，用于"说到哪儿出现哪儿"。
  - `useSince(i)`：距第 i 句开始的帧数，用于连续动画（计数、走路、扫描线）。
- `<Cuts plan={[[行号, <镜头/>], [行号, <镜头/>, 帧偏移]]}/>`：场景内按句切镜头，10 帧交叉淡化；镜头内部的 `useAt(i)` 仍然用**场景的行号**（上下文已自动平移）。第三个参数可让切换发生在某句中间（例：动画演完再切到原文图）。
- **例外：`Rel`**。录屏组件 `Shot`/`Callout`（screen-tutorial 示例）是按"本镜头第 0 句"写的，所以第 n 句才切进来的镜头要包 `<Rel n={n}>`。漏了这一层，高亮会提前出现、序列会冻结。详见 `references/screen-tutorial.md` 第 3 节。

## 3. 模板里现成的组件（`theme.tsx` / `parts.tsx`）

| 组件 | 用途 |
|---|---|
| `Paper` | 米白纸张背景 + 慢速漂移的暖光 + 点阵；`night` 参数可压暗 |
| `Pic` | 图片/GIF，带圆角阴影和 Ken Burns 缓推（`zoom`、`origin`），`radius={0} shadow={false}` 即全屏铺满 |
| `Heading` | 衬线大标题 + 赤陶色小 kicker + 副标题，自带入场 |
| `Card` | 纸色/深色卡片，传 `e`（0→1）做入场 |
| `Question` | **提问镜头**：机器人 + "?" 徽章 + 大问句 + 思考省略号；`sub/subAt` 副问句，`options={['A','B']}` 二选一竞猜，`dark` 夜间版 |
| `Foot` | 右上角一行很淡的数据出处，**只给数据图表用** |
| `Count` | 数字滚动（`dec` 小数位） |
| `Center` / `Row` | 居中/横排布局 |
| `Bot` | 精致版小机器人（大圆头、渐变、光泽面罩、发光眼、耳朵、身体手脚、投影），`sleep` / `look` / `bob` |
| `FileIcon` / `FolderIcon` / `Sticky` / `Bubble` | 文件（可带 ✓ ? ✕ 标记）、文件夹、便签、对话气泡 |
| `C` / `SANS` / `SERIF` / `MONO` | 配色（bg 米白、ink 深炭、clay 赤陶、olive、sky、red…）与字体（Inter/Noto Sans SC、Source Serif 4/Noto Serif SC、Source Code Pro） |

`Tag` 已是空组件（来源小药丸被用户否决），保留只为兼容旧代码，新代码别用。

## 4. 示例库（直接抄）

`assets/examples/agent-memory/` 是一支完整成片（Anthropic《The components of agent memory》解读，7:43）的全部场景代码，按需 grep 拿来改：

`assets/examples/product-hook-tailscale/` 是 Tailscale 介绍片（4:58）的代码。重点看 `scenes.tsx` 的 `Hook*` 开场组件和 `net.tsx` 的设备、连线、logo 砸入动效。

| 想做的画面 | 去哪找 |
|---|---|
| 全屏插画 + 左侧大标题 | scenesA `ForgetShot`、scenesD `QuoteShot` |
| GIF 放画框里 + 底图压暗 | scenesA `DreamHook` |
| 有/无对比柱状图 + ×2 | scenesA `Double`；分组柱状图高亮某组 scenesB `BarChart` |
| 章节路线图 | scenesA `Roadmap` |
| SVG 大脑 + 白天/夜晚粒子回放 | scenesA `BrainAnim` |
| 分层结构逐层堆叠 + 流动箭头 | scenesA `LayerStack` |
| 学习闭环圆环 + 右侧切换卡片 | scenesB `Loop` |
| 面积比例 treemap 对比 | scenesB `Treemap` |
| 大数字计数卡（+6 / −9 / 0） | scenesB `StepTicker` |
| 负值横向条形图 + 印章 | scenesB `OnlyFailures` |
| 点阵比例（9/10） | scenesB `ReadRate` |
| 便签 + 红色"深信不疑"贴纸 | scenesC `NoteWrong` |
| **在 AI 地图上走路线 / 掉落 / 穿洞** | scenesC `MapBg` `Walker` `RawRun` `FixedRun` |
| three.js 知识图谱从 103 页长到 222 页 | scenesC `Graph3D` |
| 对数轴折线图逐段画出 | scenesC `LineChart` |
| 原文截图裁切放大 | scenesC `Fig8`、scenesA `ArticleCard` |
| 多人写一张表 → 冲突闪烁 → 计数 | scenesD `SharedTable` |
| 文件逐行打字 + 截断线 | scenesD `MemoryMd` |
| 链接修复（虚线红 → 实线绿） | scenesD `Gaps` |
| 评论区引导 / 片尾关注按钮 | scenesD `CommentAsk` `EndCard` |

实操教程 / 录屏类：`assets/examples/screen-tutorial-codex/`（`Shot` 镜头推拉 + 高亮 + 序列播放、`Callout`、`Rel`、价格卡、避坑清单、片尾点赞收藏），录制工具在它的 `tools/` 目录。

## 5. 视觉规范（用户反馈沉淀）

- **画面要干净**：不加来源小药丸、不加左上角章节标签、不加右上角品牌水印。来源写进 sources.md 和简介；数据图表才用 `Foot` 一行淡字。
- **每个提问句配 `Question` 镜头**（或在当前画面里放大问句），揭晓时切到答案画面。开头用 `Roadmap` 交代路线。
- **精致优先**：场景类画面用 ChatGPT 插画，不要用几何色块拼"地图""游戏画面"；自画元素（机器人、图标）要有渐变、描边、高光、投影。
- 字号：大标题衬线 84–150px，正文 32–48px，最小 20px（仅 Foot）。1920×1080 下手机也要能读。
- 每个镜头都要有运动：入场 spring、Ken Burns、计数、逐项出现；静止超过 3 秒的画面要加微动（呼吸、漂浮、闪烁）。
- 字幕区（底部 ~120px）不放重要元素；标题从 top ≥ 120 开始。

## 6. 在插画上叠加动画

1. ChatGPT 生成干净底图（无文字），存为 `public/img/xxx.png`。
2. 生成一张带坐标网格的图来定位关键点：
   ```python
   from PIL import Image, ImageDraw
   im=Image.open('public/img/xxx.png').resize((1920,1080)).convert('RGB'); d=ImageDraw.Draw(im)
   for x in range(0,1920,80): d.line([(x,0),(x,1080)],fill=(255,255,255)); d.text((x+3,3),str(x),fill=(0,0,0))
   for y in range(0,1080,80): d.line([(0,y),(1920,y)],fill=(255,255,255)); d.text((3,y+3),str(y),fill=(0,0,0))
   im.save('grid.png')
   ```
   用 Read 看图，记下路、门、洞口、悬崖边等坐标（1920×1080 坐标系）。
3. 底图全屏 `Pic`，在其上用 `Label`（白色圆角药丸）标地名，用关键帧 `along(kfs, frame)` 让 `Bot` 沿路走；关键帧时间用 `L[i]-L[base]`（句子起点）表达，**并检查每段终点时间 > 起点时间**（曾出现区间为负导致动画在开头就画完）。
4. "看不见的路径"（洞穴内部）用逐点出现的白色虚点表示，角色淡出变成一个发光点。

## 7. three.js / canvas

- `@remotion/three` 的 `<ThreeCanvas width height camera>`；内部用 `useCurrentFrame()` 驱动旋转/生长，不要用 `useFrame`（渲染不确定）。
- 大量连线用一个 `BufferGeometry` + `lineSegments` + `setDrawRange` 控制显示数量；节点用小球 mesh。随机数用确定性函数 `rnd(i)=frac(sin(i*127.1+311.7)*43758.5453)`，保证每帧一致。

## 8. 常见坑

- **Hook 顺序**：hook 不能放在条件分支里（`{cond ? <div style={{opacity: useAt(..)}}/> : null}` 会崩）；map 里调用 hook 只在数组长度固定时可以。
- 子镜头里 `Tag`/`Chip` 别再用（会回到"乱"）。
- 字符串替换改代码时用 `scripts/patch.py`：旧串匹配不是正好 1 处就报错退出，避免静默失败。
- 中文标签和问号用全角；JSX 属性里要换行用 `note={"a\nb"}` + `whiteSpace: 'pre-line'`。
- `rm` 带变量路径会被安全检查拦截；临时目录直接用新目录，不需要清空。
- 截图镜头矩形太高或太窄会露黑边，相机要做 clamp，参考 screen-tutorial 示例的 `kit.tsx` 里的 `Shot`。
- 循环 import（theme ↔ parts）可以工作，前提是两边都只在渲染时使用对方的导出。

## 9. 预览、QA、渲染

```bash
# 半分辨率预览（7 分钟片 ~3–5 分钟）
npx remotion render src/index.ts Main out/preview.mp4 --scale=0.5 --muted --concurrency=8 --log=error
# 每句一帧 → 4x3 总览图，逐张 Read
python <skill>/scripts/contact_sheet.py out/preview.mp4 ../audio/timeline.json <scratch>/qa
# 改完只验证改动处：渲染几张 still
npx remotion still src/index.ts Main <scratch>/s.png --frame=<帧号> --scale=0.5
# 终版
npx remotion render src/index.ts Main out/video_noaudio.mp4 --muted --concurrency=8 --crf=18 --log=error
ffmpeg -y -i out/video_noaudio.mp4 -i ../audio/final_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart ../deliver/<name>.mp4
# 封面
npx remotion still src/index.ts Cover ../deliver/cover.png --frame=0   # 另有 Cover43 / Cover34
```

QA 看什么：文字与标题/字幕重叠、元素出界、该出现时没出现（或提前出现）、0% 之类的未动画初值露出来、空白镜头、数字与配音不一致、问句后是否有对应的提问画面。帧号 = `round(秒 × 30)`，从 timeline 里的句子起点算。终版渲染 7–8 分钟片在 M 系列 Mac 上约 10–15 分钟，用 `run_in_background` 跑，期间做封面和文档。
