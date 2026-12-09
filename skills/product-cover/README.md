# product-cover

这是一个 agent skill，用来给产品教程、新手入门、功能评测类视频做**像官方出品**的封面。同一份源码可以在 **Claude Code** 和 **OpenAI Codex CLI** 里使用。

做法：用产品自己的 logo 和配色，在你已登录的 Chrome 里用 ChatGPT 的「创建图像」，在同一个对话里出齐 3:4、16:9、4:3 三种比例。画面只有 logo、三行标题和一团品牌色光晕，不放插画和截图。然后用脚本逐个检查：识别比例、导出 PNG 和 JPG、生成手机缩略图，并检查各平台的自动裁切会不会切到字。

![示例：Codex 新手入门封面](examples/codex/cover_gpt_16x9.jpg)

这套规则是一期 Codex 教程视频的封面改了三版后定下来的：

| 版本 | 做法 | 反馈 |
|---|---|---|
| v1 | 机器人插画 | AI 味太重，要像官方出品 |
| v2 | 图标 + 标题 + App 截图 | 不要配图，太丑 |
| v3 | 只有图标 + 三行字 + 品牌色光晕 | 通过 |

## 目录结构

```
skills/product-cover/
├── SKILL.md                     # 硬规则、标题写法、流程、各平台用哪张
├── README.md
├── references/
│   ├── prompts.md               # 3:4 / 16:9 / 4:3 / 修错字 提示词模板，以及被否掉的方向
│   └── chatgpt-chrome.md        # 在 Chrome 里操作 ChatGPT：上传参考图、等待、一次下载
├── scripts/
│   ├── bundle_download.js       # 在 ChatGPT 页面把最后 N 张图打成一个 JSON 下载
│   ├── finalize.py              # 解包、按比例命名、导出 PNG 和 JPG、生成缩略图、做裁切检查
│   ├── get_app_icon.sh          # 从 macOS .app 导出 1024px 图标
│   └── install.sh
└── examples/codex/              # 定稿的三张封面
```

## 依赖

- Claude in Chrome（Codex 可用任意能操作浏览器的工具），以及已登录 ChatGPT 的 Chrome
- Python 3 + Pillow
- macOS（用 `get_app_icon.sh` 时需要）

## 安装

```bash
./skills/product-cover/scripts/install.sh            # Claude Code + Codex
./skills/product-cover/scripts/install.sh --claude   # 只装 Claude Code
```

## 单独使用脚本

```bash
python3 -I scripts/finalize.py ~/Downloads/cover_bundle.json ./deliver --name cover
# → deliver/cover_3x4|16x9|4x3.{png,jpg}  deliver/_check/{overview,thumbs,crop_*}.jpg
```

可以搭配 [`publish-video`](../publish-video) 把封面传到各平台。
