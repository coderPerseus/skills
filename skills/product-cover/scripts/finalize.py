#!/usr/bin/env python3
"""Unpack ChatGPT cover images, name them by aspect ratio, export PNG + JPG, and check crops.

Usage:
  python3 -I finalize.py <bundle.json | image dir> <out dir> [--name cover] [--quality 92]

Outputs in <out dir>:
  <name>_3x4.png/.jpg, <name>_16x9.png/.jpg, <name>_4x3.png/.jpg   (whichever ratios were found)
  _check/overview.jpg     all covers side by side at the same height
  _check/thumbs.jpg       each cover at 300px wide (phone feed size), to judge legibility
  _check/crop_*.jpg       centered crops other platforms may make (e.g. 16:9 cut from the 4:3)
Requires Pillow.
"""
import argparse
import base64
import io
import json
import sys
from pathlib import Path

from PIL import Image

RATIOS = {"3x4": 3 / 4, "4x3": 4 / 3, "16x9": 16 / 9, "1x1": 1.0, "9x16": 9 / 16}
# Crops a platform may cut from one uploaded image: (source ratio, target ratio, where).
CROPS = [
    ("4x3", "16x9", "B站 个人空间（上传 4:3 时）"),
    ("16x9", "4x3", "B站 首页推荐（上传 16:9 时）"),
    ("3x4", "4x3", "平台只收竖图、自动裁横图时"),
]
IMG_EXT = {".png", ".jpg", ".jpeg", ".webp"}


def load_images(src: Path):
    """Yield (name, PIL.Image) from a bundle JSON or a directory."""
    if src.is_dir():
        for p in sorted(src.iterdir()):
            if p.suffix.lower() in IMG_EXT:
                yield p.name, Image.open(p).convert("RGB")
        return
    data = json.loads(src.read_text())
    if not isinstance(data, dict):
        sys.exit("bundle must be a JSON object of {filename: base64}")
    for name, b64 in data.items():
        if not isinstance(b64, str):
            continue
        yield str(name), Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGB")


def ratio_key(img):
    r = img.width / img.height
    key = min(RATIOS, key=lambda k: abs(RATIOS[k] - r))
    return key if abs(RATIOS[key] - r) / RATIOS[key] < 0.04 else None


def content_box(img):
    """Bounding box of 'ink': dark text or saturated logo pixels on a light background."""
    small = img.copy()
    small.thumbnail((600, 600))
    sx, sy = img.width / small.width, img.height / small.height
    hsv = small.convert("HSV")
    lum = small.convert("L")
    mask = Image.new("L", small.size, 0)
    mp, hp, lp = mask.load(), hsv.load(), lum.load()
    for y in range(small.height):
        for x in range(small.width):
            if lp[x, y] < 200 or hp[x, y][1] > 90:
                mp[x, y] = 255
    bb = mask.getbbox()
    if not bb:
        return None
    return (int(bb[0] * sx), int(bb[1] * sy), int(bb[2] * sx), int(bb[3] * sy))


def centered_crop(w, h, target):
    if w / h > target:
        cw = round(h * target)
        x0 = (w - cw) // 2
        return (x0, 0, x0 + cw, h)
    ch = round(w / target)
    y0 = (h - ch) // 2
    return (0, y0, w, y0 + ch)


def fits(box, crop, margin):
    return (box[0] >= crop[0] + margin and box[1] >= crop[1] + margin
            and box[2] <= crop[2] - margin and box[3] <= crop[3] - margin)


def strip(images, height):
    scaled = [im.resize((round(im.width * height / im.height), height)) for im in images]
    out = Image.new("RGB", (sum(i.width for i in scaled) + 20 * (len(scaled) - 1), height), "white")
    x = 0
    for im in scaled:
        out.paste(im, (x, 0))
        x += im.width + 20
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src", type=Path)
    ap.add_argument("out", type=Path)
    ap.add_argument("--name", default="cover")
    ap.add_argument("--quality", type=int, default=92)
    a = ap.parse_args()
    if not a.src.exists():
        sys.exit(f"not found: {a.src}")

    found = {}
    for name, img in load_images(a.src):
        key = ratio_key(img)
        if not key:
            print(f"skip {name}: {img.width}x{img.height} is not a known ratio")
            continue
        if key in found:
            print(f"note: several {key} images; keeping the later one ({name})")
        found[key] = img
    if not found:
        sys.exit("no cover images found")

    a.out.mkdir(parents=True, exist_ok=True)
    chk = a.out / "_check"
    chk.mkdir(exist_ok=True)
    order = [k for k in ("3x4", "16x9", "4x3", "1x1", "9x16") if k in found]
    for k in order:
        img = found[k]
        img.save(a.out / f"{a.name}_{k}.png")
        img.save(a.out / f"{a.name}_{k}.jpg", quality=a.quality, optimize=True)
        print(f"{a.name}_{k}: {img.width}x{img.height}")

    strip([found[k] for k in order], 900).save(chk / "overview.jpg", quality=85)
    thumbs = [found[k].resize((300, round(300 * found[k].height / found[k].width))) for k in order]
    strip(thumbs, max(t.height for t in thumbs)).save(chk / "thumbs.jpg", quality=85)

    for src_k, dst_k, where in CROPS:
        if src_k not in found:
            continue
        img = found[src_k]
        box = content_box(img)
        crop = centered_crop(img.width, img.height, RATIOS[dst_k])
        img.crop(crop).save(chk / f"crop_{src_k}_to_{dst_k}.jpg", quality=85)
        if box is None:
            verdict = "no content detected"
        elif fits(box, crop, margin=round(min(img.size) * 0.04)):
            verdict = "OK: content fits the centered crop"
        elif fits(box, crop, margin=round(min(img.size) * 0.01)):
            verdict = "TIGHT: text fits but with <4% spare; light edges (e.g. a white icon tile) may be cut, look at the preview"
        else:
            verdict = f"CUT: content box {box} exceeds crop {crop}"
        print(f"crop {src_k} -> {dst_k} ({where}): {verdict}")

    print(f"check images in {chk}: read overview.jpg and thumbs.jpg, verify every character")


if __name__ == "__main__":
    main()
