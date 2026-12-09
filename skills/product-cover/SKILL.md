---
name: product-cover
description: 给产品使用教程、新手入门、功能评测类视频做"像官方出品"的封面：用产品自己的 logo、配色和视觉元素，在用户已登录的 Chrome 里用 ChatGPT 图像生成（GPT Image）一次出齐 3:4、16:9、4:3 三种比例，逐字核对中文，自动转 JPG、检查各平台裁切安全区。用户说"做个封面""视频封面""教程封面""用 gpt image 做封面""封面 AI 味太重""封面要像官方的"，或者发布视频前需要封面时使用。
---

# product-cover：像官方出品的产品教程封面

画面只用产品自己的 logo、配色和三行字，让人觉得是官方出品。插画显得"AI 味太重"，App 截图缩到封面里看不清、还显得乱，这两条路都被用户否过。定稿样例见 `examples/codex/`。

下文 `<skill>` 指本 skill 目录（SKILL.md 所在目录），`references/`、`examples/` 也在其中。依赖：Claude in Chrome（Chrome 里已登录 ChatGPT）、Python 3 + Pillow；`get_app_icon.sh` 只在 macOS 上可用。

## 硬规则

- **画面只有两样东西**：产品的真实 logo，加三行标题。背景是纯白或极浅灰，加一团取自 logo 主色的柔和光晕。
- **不要**：卡通人物、机器人、插画、App 截图、窗口、贴纸、emoji、火花、代码符号装饰、渐变大色块、描边或阴影字。
- **logo 必须是真的**：上传官方图标作为参考图，提示词里写"严格保持原样，不要改形状和颜色"。不要让模型凭记忆画 logo。
- **文字写死**：每一行都用「」括起来，并写明颜色和字号层级。提示词里要写"除了这三行字，不要任何其他文字"和"中文无错别字"。生成后**逐字核对**。
- **三种比例在同一个对话里生成**：先出 3:4 并定稿，再让它"保持完全一样的背景、光晕、字体和图标"生成 16:9 和 4:3。这样三张图风格一致。
- 用户先确认三行字，再开始生成。

## 三行标题的写法

| 行 | 作用 | 例子 | 样式 |
|---|---|---|---|
| 1 | 时效 / 形式 | {年} 年 {月} 月最新版 · 全程实操 | 中灰小字 |
| 2 | 产品名 + 主题 | Codex 新手入门 | 黑色超大字 |
| 3 | 结果承诺 | 从零做出第一个应用 | 黑色大字 |

第二行不超过 10 个字。第三行要写观众能得到的结果，而不是章节名。

## 流程

### 1. 准备品牌素材

- 拿到官方 logo 的高清 PNG，越大越好，至少 512px。来源按优先级：
  - 本机装了这个 App：`<skill>/scripts/get_app_icon.sh /Applications/<App>.app out.png`，从 .icns 导出 1024px。
  - 官网的 press kit 或 brand 页面。
  - 官网的 `apple-touch-icon`。
  - 项目里现成的 logo 素材，比如视频工程的 `public/logos/`。
- 记下品牌主色。光晕颜色就取 logo 的主色。

### 2. 在 ChatGPT 里生成（细节见 [references/chatgpt-chrome.md](references/chatgpt-chrome.md)）

1. 用 Claude in Chrome 在**用户已登录的 Chrome** 里新开标签页，打开 chatgpt.com，新建对话。
2. 用 `file_upload` 把 logo 传进隐藏的「添加照片」input。
3. 在输入框的工具菜单里选「创建图像」，然后发送 3:4 提示词。提示词模板见 [references/prompts.md](references/prompts.md)，**整段写成一行**。
4. 等待约 40–90 秒。判断是否生成完：`[data-testid=stop-button]` 消失，并且 `main img` 里出现新的大图。
5. 截图看效果，不满意就在同一对话里改。满意后，依次发送 16:9 和 4:3 的提示词。
6. 用 `<skill>/scripts/bundle_download.js` 把最后 3 张图打成一个 JSON，只触发一次下载。Chrome 对一个标签页只放行一次自动下载。

### 3. 解包、转格式、检查

```bash
python3 -I <skill>/scripts/finalize.py ~/Downloads/cover_bundle.json <输出目录> --name cover
rm ~/Downloads/cover_bundle.json
```

- 脚本按宽高比自动识别三张图，输出 `cover_3x4 / cover_16x9 / cover_4x3` 的 PNG 和 JPG（JPG 质量 92）。
- 同时生成 `_check/overview.jpg`（三图并排）和 `_check/thumbs.jpg`（缩到 300px 宽，模拟手机信息流）。
- 还会做**裁切安全检查**：有的平台只收一张图、自动裁成另一种比例（比如 B站 用一张图同时出 4:3 和 16:9）。脚本找出画面内容区，判断居中裁切会不会切到字，并输出裁切预览。
- 裁切检查的结果有三种：`OK` 表示安全；`TIGHT` 表示字没被切，但余量不到 4%，logo 白底这类浅色边缘可能被切；`CUT` 表示会切到内容。出现 `TIGHT` 或 `CUT` 时，打开 `_check/crop_*.jpg` 看一眼。
- **用 Read 打开 overview 和 thumbs，逐字核对三行字**。有错别字时让 ChatGPT"只修改错字，其他保持不变"，然后重新下载。

### 4. 交给发布

| 比例 | 尺寸 | 用在哪 |
|---|---|---|
| 3:4 | 1086×1448 | 抖音竖封面、小红书、视频号个人主页卡片 |
| 4:3 | 1448×1086 | 抖音横封面、B站 首页推荐、视频号分享卡片 |
| 16:9 | 1672×941 | YouTube 缩略图、B站 个人空间 |

- B站 的封面框会把上传的图同时用于 4:3 和 16:9，建议传 4:3 那张。脚本的裁切检查会告诉你 16:9 居中裁切是否安全。
- 平台要求更高分辨率时，可以用 `sips -Z` 或 ffmpeg 放大。不要让 ChatGPT 重新生成，重新生成会改动字形。
- 发布流程见 `publish-video` skill。

## 自查清单

- [ ] logo 和官方一致，没有被改形状或改色
- [ ] 画面里没有截图、插画、人物、装饰
- [ ] 三行字逐字正确，三种比例的文字完全一致
- [ ] 300px 缩略图里第二行仍然清楚可读
- [ ] 裁切预览里没有字被切掉
- [ ] 删除了 Downloads 里的 bundle 文件，关闭了自己开的 ChatGPT 标签页
