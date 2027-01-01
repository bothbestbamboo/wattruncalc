#!/usr/bin/env python3
"""
High-resolution 16:9 center-crop & resize helper (1024x576, Lanczos, 4:4:4 JPEG/WebP/PNG, stripped EXIF).
Uses preinstalled Python Pillow with zero external downloads required.
"""
import argparse
import json
import os
import sys
from PIL import Image, ImageOps


def main():
    parser = argparse.ArgumentParser(description="Resize and center-crop blog image to 1024x576")
    parser.add_argument("--input", required=True, help="Source image path")
    parser.add_argument("--output", required=True, help="Target image path")
    parser.add_argument("--width", type=int, default=1024, help="Target width (default: 1024)")
    parser.add_argument("--height", type=int, default=576, help="Target height (default: 576)")
    parser.add_argument("--quality", type=int, default=92, help="JPEG/WebP quality (default: 92)")
    args = parser.parse_args()

    if not os.path.isfile(args.input):
        sys.stderr.write(f"Input image does not exist: {args.input}\n")
        sys.exit(1)

    src_size = os.path.getsize(args.input)
    if src_size < 10000:
        sys.stderr.write(f"Input image too small ({src_size} bytes): {args.input}\n")
        sys.exit(1)

    with Image.open(args.input) as im:
        orig_w, orig_h = im.size
        if orig_w < 360 or orig_h < 200:
            sys.stderr.write(f"Input image dimensions too small ({orig_w}x{orig_h})\n")
            sys.exit(1)

        im = ImageOps.exif_transpose(im)
        if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
            rgba = im.convert("RGBA")
            bg = Image.new("RGB", rgba.size, (255, 255, 255))
            bg.paste(rgba, mask=rgba.split()[3])
            rgb = bg
        else:
            rgb = im.convert("RGB")

        fitted = ImageOps.fit(
            rgb,
            (args.width, args.height),
            method=Image.Resampling.LANCZOS,
            centering=(0.5, 0.5),
        )

        out_dir = os.path.dirname(os.path.abspath(args.output))
        os.makedirs(out_dir, exist_ok=True)
        ext = os.path.splitext(args.output)[1].lower()
        tmp_path = f"{args.output}.tmp"

        if ext == ".png":
            fitted.save(tmp_path, format="PNG", optimize=True)
        elif ext == ".webp":
            fitted.save(tmp_path, format="WEBP", quality=args.quality, method=6)
        else:
            fitted.save(
                tmp_path,
                format="JPEG",
                quality=args.quality,
                subsampling=0,
                optimize=True,
            )

        os.replace(tmp_path, args.output)
        out_size = os.path.getsize(args.output)

    print(
        json.dumps(
            {
                "ok": True,
                "input": args.input,
                "output": args.output,
                "origSize": [orig_w, orig_h],
                "targetSize": [args.width, args.height],
                "bytes": out_size,
            }
        )
    )


if __name__ == "__main__":
    main()
