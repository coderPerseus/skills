# image-compress

这是一个 agent skill，用来批量压缩图片并按序号改名。同一份源码可以在 **Claude Code** 和 **OpenAI Codex CLI** 里使用。

在对话里贴几张图，说「压缩这些图，改名 pstack-1 到 pstack-7」，agent 会：

1. 看图里的页码和封面，按阅读顺序编号（贴图顺序常常是反的）；
2. 压成 WebP（默认质量 75，保持原尺寸），改名后放进新文件夹，原图不动；
3. 解码一张、裁一块有小字的地方，确认没压糊；
4. 给出每张图压缩前后的大小，并说明用了什么顺序。

一组 7 张 1086×1448 的图文卡片，从 1.8 MB 压到 820 KB；PNG 原图通常能小 90% 左右。

## 直接用脚本

```bash
python3 skills/image-compress/scripts/compress.py ~/Desktop/shots -o ~/Downloads/pstack --name pstack
python3 skills/image-compress/scripts/compress.py a.png b.png -o out --name post --format jpg -q 80 --max-width 1440
python3 skills/image-compress/scripts/compress.py shots/ -o out --name p --order reverse --dry-run
```

参数和选格式的建议见 [SKILL.md](./SKILL.md)。

只用 Python 标准库；压缩交给本机已有的工具，有哪个用哪个：

| 输出 | 首选 | 兜底 |
|---|---|---|
| WebP | `cwebp`（`brew install webp`） | `ffmpeg` |
| JPG | `cjpeg`（mozjpeg 最好，libjpeg-turbo 也行；配合 ffmpeg 解码） | `ffmpeg` → macOS 自带 `sips` |
| PNG | `pngquant`（`brew install pngquant`） | 原样复制 |

## 目录结构

```
skills/image-compress/
├── SKILL.md              # 流程、参数、选格式、检查方法
├── README.md
└── scripts/
    ├── compress.py       # 压缩 + 改名
    └── install.sh
```

## 安装

```bash
./skills/image-compress/scripts/install.sh            # Claude Code 和 Codex 都装
./skills/image-compress/scripts/install.sh --claude   # 只装 Claude Code
```

装好后，在对话里说「压缩这些图」「图片太大了」，或者直接输入 `/image-compress`，就会用上这个 skill。
