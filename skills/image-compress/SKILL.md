---
name: image-compress
description: 批量压缩图片并按序号改名（如 pstack-1 … pstack-7），默认转 WebP、保持原尺寸、文字不糊，也能出 JPG / PNG、限制最大宽度。用户说"压缩图片""压缩这些图""图片太大""批量改名""压一下再发小红书/公众号/博客"，或者在对话里贴了几张图让你压缩、改名、减小体积时使用。Compress and batch-rename images (webp/jpg/png) with cwebp, cjpeg, pngquant, ffmpeg or sips.
---

# image-compress：批量压缩图片并按序号改名

一条命令把一批图片压小、按 `<名字>-<序号>` 改名、放进一个新文件夹，原图不动。脚本只用 Python 标准库，压缩交给本机的 `cwebp` / `cjpeg` / `pngquant` / `ffmpeg` / `sips`，有哪个用哪个。

## 流程

1. **找到图片。** 用户在对话里贴的图片，会存成临时文件（通常是 `…/images/1.webp`、`2.webp`…，按贴的顺序编号）。用户给的是文件夹或路径就直接用。
2. **定顺序——先看图再编号。** 贴图的顺序常常和阅读顺序不一样（比如倒着选的：第一张是 6/6，最后一张是封面）。看一眼图里的页码（`1/6`、`2/6`）、封面、标题编号（01、02…），按**阅读顺序**编号：封面是 1，然后依次往后。没有页码、看不出顺序时，按用户贴的顺序。
   - 用 `--order reverse` 把顺序反过来，或者直接按想要的顺序把文件一个个列出来（参数顺序就是编号顺序）。
   - 先用 `--dry-run` 看一下"哪个文件 → 哪个名字"。
3. **定输出位置。** 用户说了就用用户的；没说就放 `~/Downloads/<名字>/`。不要写进当前代码仓库，也不要覆盖原图。
4. **压缩。**
   ```bash
   python3 <本 skill 目录>/scripts/compress.py <文件或文件夹…> -o ~/Downloads/pstack --name pstack
   ```
5. **检查。** 解码一张输出图，裁一块有小字的地方看看（`dwebp x.webp -o /tmp/x.png`，或 `ffmpeg -i x.webp x.png`，再用 `sips -c 高 宽 --cropOffset y x`），确认中文小字边缘清楚、没有色块。糊了就把 `-q` 调高 5–10 再压一次。
6. **汇报。** 给一张表：新文件名、对应哪张图（封面 / 1/6…）、压缩前后大小；再说总共小了多少、尺寸和格式、输出在哪个文件夹；**明确说用的是什么顺序**，如果和用户贴的顺序不同，告诉用户怎么反过来。

## 参数速查

| 参数 | 作用 | 默认 |
|---|---|---|
| `-o DIR` | 输出文件夹（没有就建） | 必填 |
| `--name NAME` | 改名成 `NAME-1`、`NAME-2`…；不给就保留原名 | 保留原名 |
| `--start N` / `--pad W` | 起始序号 / 补零位数（`--pad 2` → `01`） | 1 / 不补 |
| `--order given\|reverse` | 按参数顺序（文件夹按自然名排序）/ 反过来 | given |
| `--format webp\|jpg\|png\|keep` | 输出格式；keep 保留原格式 | webp |
| `-q N` | 质量 0–100 | 75 |
| `--max-width W` | 比 W 宽的缩到 W，不放大 | 不缩 |
| `--lossless` | 无损 WebP（截图、纯色 UI） | 关 |
| `--dry-run` | 只打印计划，不写文件 | 关 |

## 选格式和质量

- **默认 WebP、q 75**：文字多的图文卡片、海报，体积通常降到原来的 35%–55%，中文小字仍然清楚。原图本来就是 WebP 也能再压一半左右。
- **文字特别小、线条特别细**：q 80–85。**照片**：q 70 就够。
- **平台不收 WebP，或者用户要 JPG**：`--format jpg -q 80`。有 `cjpeg` 时用它（mozjpeg 最好，Homebrew 的 libjpeg-turbo 也行），同质量下比 ffmpeg 小一截。透明背景转 JPG 会铺成白底（输出里标着 `transparency flattened onto white`），提醒用户。
- **必须是 PNG**（要透明、要原格式）：`--format png`，靠 `pngquant` 减色；没装就原样复制，并提示 `brew install pngquant`。
- **截图、UI 图**：色块大、颜色少的图，`--lossless` 有时和有损一样小，而且完全不糊；两种都试一下，取小的。
- **发小红书、公众号**：宽度 1080–1440 就够。原图更宽时加 `--max-width 1440`，体积会再降很多。
- 同格式重新压缩反而变大时，脚本会直接复制原图（显示 `kept original`），不用管。

## 缺工具时

```bash
brew install webp       # cwebp / dwebp（WebP 首选）
brew install jpeg-turbo # cjpeg（JPG 首选，需要 ffmpeg 解码；mozjpeg 是 keg-only，装了也不在 PATH 上）
brew install pngquant   # PNG 减色
brew install ffmpeg     # 兜底，什么格式都能读
```

macOS 自带 `sips`，没有 ffmpeg 时也能出 JPG。

## 不要做的事

- 不要覆盖、删除原图；输出永远写到新文件夹。
- 不要默认缩小尺寸——用户没说就保持原尺寸。
- 不要看都不看就按贴图顺序编号；先看页码，再说明用了什么顺序。
