#!/usr/bin/env python3
"""Make web-sized copies of a photo for the city pages.

    python3 scripts/prepare-photos.py <source image> <name>

Writes public/assets/photos/<name>-800.webp, -1280.webp and -1600.webp. The originals
stay outside the repository. /assets/* is cached for a year, so a changed photo gets a
new name instead of being overwritten.
"""
import sys
from pathlib import Path
from PIL import Image

WIDTHS = (800, 1280, 1600)
OUT = Path(__file__).resolve().parent.parent / "public" / "assets" / "photos"


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    src, name = Path(sys.argv[1]), sys.argv[2]
    OUT.mkdir(parents=True, exist_ok=True)
    img = Image.open(src).convert("RGB")
    for w in WIDTHS:
        h = round(img.height * w / img.width)
        out = OUT / f"{name}-{w}.webp"
        img.resize((w, h), Image.LANCZOS).save(out, "WEBP", quality=68, method=6)
        print(f"{out.name}  {w}x{h}  {out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
