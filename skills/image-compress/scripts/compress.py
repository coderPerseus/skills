#!/usr/bin/env python3
"""Batch-compress images and (optionally) rename them to <name>-1, <name>-2, ...

Standard library only. Encoders, best first:
  webp: cwebp  > ffmpeg (libwebp)
  jpg : cjpeg (mozjpeg or libjpeg-turbo) > ffmpeg > sips (macOS)
  png : pngquant > (none: the original is kept)

Examples:
  compress.py ~/Desktop/shots -o ~/Downloads/pstack --name pstack
  compress.py 7.webp 6.webp 5.webp -o out --name pstack          # order = as given
  compress.py imgs/ -o out --name post --order reverse --format jpg -q 80
  compress.py imgs/ -o out --max-width 1080 --dry-run

Prints one line per file plus a total, and never writes an output that is larger
than its input in the same format (it copies the original instead).
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

IMAGE_EXTS = {".webp", ".png", ".jpg", ".jpeg", ".gif", ".bmp", ".tif", ".tiff", ".heic", ".avif"}


def natural_key(p: Path):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", p.name)]


def collect(inputs: list[str]) -> list[Path]:
    files: list[Path] = []
    for raw in inputs:
        p = Path(raw).expanduser()
        if p.is_dir():
            files.extend(sorted((c for c in p.iterdir() if c.suffix.lower() in IMAGE_EXTS and c.is_file()), key=natural_key))
        elif p.is_file():
            files.append(p)
        else:
            sys.exit(f"not found: {raw}")
    if not files:
        sys.exit("no images found")
    return files


def have(tool: str) -> bool:
    return shutil.which(tool) is not None


def run(cmd: list[str]) -> None:
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"{cmd[0]} failed: {r.stderr.strip() or r.stdout.strip()}")


def image_size(p: Path) -> tuple[int, int] | None:
    if have("ffprobe"):
        r = subprocess.run(
            ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(p)],
            stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True,
        )
        m = re.match(r"(\d+),(\d+)", r.stdout.strip())
        if m:
            return int(m.group(1)), int(m.group(2))
    if have("sips"):
        r = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(p)], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
        w = re.search(r"pixelWidth: (\d+)", r.stdout)
        h = re.search(r"pixelHeight: (\d+)", r.stdout)
        if w and h:
            return int(w.group(1)), int(h.group(1))
    return None


def has_alpha(p: Path) -> bool:
    if not have("ffprobe"):
        return False
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=pix_fmt", "-of", "csv=p=0", str(p)],
                       stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
    fmt = r.stdout.strip()
    return fmt.startswith(("rgba", "bgra", "argb", "abgr", "ya", "yuva", "pal8")) or fmt.endswith("a")


def scale_filter(max_width: int | None, flatten: bool = False) -> list[str]:
    # Only shrink, never enlarge; keep an even height for encoders that want it.
    # flatten: lay transparent pixels on white (JPEG has no alpha; otherwise they turn black or garbage).
    chain = [f"scale='min(iw,{max_width})':-2"] if max_width else []
    if flatten:
        chain.append("split[fg][bg];[bg]drawbox=c=white:t=fill[bg];[bg][fg]overlay=format=auto")
    return ["-filter_complex" if flatten else "-vf", ",".join(chain)] if chain else []


def to_webp(src: Path, dst: Path, q: int, max_width: int | None, lossless: bool) -> str:
    if have("cwebp") and src.suffix.lower() in {".webp", ".png", ".jpg", ".jpeg", ".tif", ".tiff"}:
        cmd = ["cwebp", "-quiet", "-metadata", "none", "-m", "6"]
        cmd += ["-lossless", "-z", "9"] if lossless else ["-q", str(q), "-af", "-sharp_yuv"]
        if max_width:
            size = image_size(src)
            if size and size[0] > max_width:
                cmd += ["-resize", str(max_width), "0"]
        run(cmd + [str(src), "-o", str(dst)])
        return "cwebp"
    if have("ffmpeg"):
        opts = ["-lossless", "1"] if lossless else ["-quality", str(q), "-compression_level", "6"]
        run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), *scale_filter(max_width), "-c:v", "libwebp", *opts, "-map_metadata", "-1", str(dst)])
        return "ffmpeg"
    raise RuntimeError("no WebP encoder: install cwebp (brew install webp) or ffmpeg")


def to_jpg(src: Path, dst: Path, q: int, max_width: int | None) -> str:
    flat = has_alpha(src)
    note = "; transparency flattened onto white" if flat else ""
    if have("cjpeg") and have("ffmpeg"):
        # ffmpeg decodes anything (and flattens alpha) to PPM; cjpeg (libjpeg-turbo or mozjpeg) encodes it.
        with tempfile.TemporaryDirectory() as tmp:
            ppm = Path(tmp) / "in.ppm"
            run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), *scale_filter(max_width, flat), "-pix_fmt", "rgb24", str(ppm)])
            run(["cjpeg", "-quality", str(q), "-optimize", "-progressive", "-outfile", str(dst), str(ppm)])
        return "cjpeg" + note
    if have("ffmpeg"):
        qv = max(2, min(31, round(2 + (100 - q) * 29 / 100)))
        run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), *scale_filter(max_width, flat), "-pix_fmt", "yuvj420p", "-q:v", str(qv), "-map_metadata", "-1", str(dst)])
        return "ffmpeg" + note
    if have("sips"):
        cmd = ["sips", "-s", "format", "jpeg", "-s", "formatOptions", str(q)]
        if max_width:
            size = image_size(src)
            if size and size[0] > max_width:
                cmd += ["--resampleWidth", str(max_width)]
        run(cmd + [str(src), "--out", str(dst)])
        return "sips" + note
    raise RuntimeError("no JPEG encoder: install ffmpeg (brew install ffmpeg)")


def to_png(src: Path, dst: Path, q: int, max_width: int | None) -> str:
    work = src
    with tempfile.TemporaryDirectory() as tmp:
        if max_width or src.suffix.lower() != ".png":
            if not have("ffmpeg"):
                raise RuntimeError("resizing or converting to PNG needs ffmpeg")
            work = Path(tmp) / "in.png"
            run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), *scale_filter(max_width), str(work)])
        if have("pngquant"):
            lo = max(0, q - 15)
            r = subprocess.run(["pngquant", "--force", "--skip-if-larger", "--strip", "--quality", f"{lo}-{q}", "--output", str(dst), str(work)],
                               stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
            if r.returncode == 0:
                return "pngquant"
            # 98 = result larger, 99 = quality floor not reachable: fall through to a plain copy
            if r.returncode not in (98, 99):
                raise RuntimeError(f"pngquant failed: {r.stderr.strip()}")
        shutil.copyfile(work, dst)
        did = "ffmpeg resize/convert only" if work != src else "copy"
        return f"{did} (no pngquant for lossy PNG: brew install pngquant)"


def human(n: int) -> str:
    if n < 1024:
        return f"{n} B"
    return f"{n / 1024:.0f} KB" if n < 1024 * 1024 else f"{n / 1024 / 1024:.2f} MB"


def change(before: int, after: int) -> str:
    if not before:
        return "n/a"
    pct = (after / before - 1) * 100
    return f"{pct:+.0f}%"


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("inputs", nargs="+", help="image files and/or folders (folders are read in natural name order)")
    ap.add_argument("-o", "--out", required=True, help="output folder (created if missing)")
    ap.add_argument("--name", help="rename to <name>-<n>.<ext>; omit to keep each file's own name")
    ap.add_argument("--start", type=int, default=1, help="first number when renaming (default 1)")
    ap.add_argument("--pad", type=int, default=0, help="zero-pad numbers to this width, e.g. 2 -> 01")
    ap.add_argument("--order", choices=["given", "reverse"], default="given",
                    help="given: the order of the arguments (folders in natural name order); reverse: the opposite")
    ap.add_argument("--format", choices=["webp", "jpg", "png", "keep"], default="webp", help="output format (default webp)")
    ap.add_argument("-q", "--quality", type=int, default=75, help="0-100 (default 75; text-heavy graphics: 75-82)")
    ap.add_argument("--max-width", type=int, help="shrink wider images to this width (never enlarges)")
    ap.add_argument("--lossless", action="store_true", help="lossless WebP (screenshots, flat UI)")
    ap.add_argument("--dry-run", action="store_true", help="print the plan, write nothing")
    args = ap.parse_args()

    files = collect(args.inputs)
    if args.order == "reverse":
        files.reverse()

    out = Path(args.out).expanduser()
    plan: list[tuple[Path, Path, str]] = []
    for i, src in enumerate(files):
        fmt = args.format
        if fmt == "keep":
            fmt = {".jpeg": "jpg"}.get(src.suffix.lower(), src.suffix.lower().lstrip("."))
            if fmt not in {"webp", "jpg", "png"}:
                fmt = "webp"
        stem = f"{args.name}-{str(args.start + i).zfill(args.pad)}" if args.name else src.stem
        plan.append((src, out / f"{stem}.{fmt}", fmt))

    dsts = [d for _, d, _ in plan]
    if len(set(dsts)) != len(dsts):
        sys.exit("two inputs would write the same output name; pass --name to number them")

    if args.dry_run:
        for src, dst, _ in plan:
            print(f"{src}  ->  {dst}")
        return

    out.mkdir(parents=True, exist_ok=True)
    total_in = total_out = 0
    for src, dst, fmt in plan:
        if dst.resolve() == src.resolve():
            sys.exit(f"output would overwrite its input: {src}; choose another --out")
        before = src.stat().st_size
        if fmt == "webp":
            how = to_webp(src, dst, args.quality, args.max_width, args.lossless)
        elif fmt == "jpg":
            how = to_jpg(src, dst, args.quality, args.max_width)
        else:
            how = to_png(src, dst, args.quality, args.max_width)
        after = dst.stat().st_size
        same_fmt = src.suffix.lower().lstrip(".").replace("jpeg", "jpg") == fmt
        if same_fmt and after >= before and not args.max_width:
            shutil.copyfile(src, dst)
            after, how = before, "kept original (re-encoding was not smaller)"
        total_in += before
        total_out += after
        print(f"{src.name}  ->  {dst.name}   {human(before)} -> {human(after)}  ({change(before, after)})  [{how}]")

    print(f"TOTAL  {len(plan)} files   {human(total_in)} -> {human(total_out)}  ({change(total_in, total_out)})   in {out}")


if __name__ == "__main__":
    main()
