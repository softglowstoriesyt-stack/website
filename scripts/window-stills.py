#!/usr/bin/env python3
"""Small copies of the night stills for the tiny shop window in the homepage street scene.

The window (img.cine-still) is at most ~215 CSS px wide, so a 400 px copy stays sharp on
retina screens while weighing a fraction of the 1280 px still. Output: public/images/stills/window/.
Generated on every build (prebuild), like the share cards.
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public/images/stills"
OUT = SRC / "window"
WIDTH = 400


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    count = 0
    for src in sorted(SRC.glob("*.webp")):
        with Image.open(src) as im:
            im = im.convert("RGB")
            if im.width > WIDTH:
                height = round(im.height * WIDTH / im.width)
                im = im.resize((WIDTH, height), Image.LANCZOS)
            im.save(OUT / src.name, "WEBP", quality=74, method=6)
        count += 1
    print(f"window stills ready, {count}")


if __name__ == "__main__":
    main()
