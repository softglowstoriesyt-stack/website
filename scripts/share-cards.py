#!/usr/bin/env python3
"""Build share cards from episode stills. No extra image library beyond Pillow."""
import json
import urllib.request
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
EPISODES = ROOT / "src/data/episodes.json"
OUT = ROOT / "public/images/cards"
FONT_DIR = ROOT / "public/fonts"
FONT_FILE = FONT_DIR / "LibreCaslonText-Regular.ttf"
SKY = (11, 18, 32)
INK = (244, 236, 223)
GOLD = (228, 184, 106)
LOCAL = {
    "yLX3ItEvvVo": ROOT / "public/images/n27-rye.jpg",
    "98k2zBYgIws": ROOT / "public/images/n26-durham.jpg",
    "EBYLDaHQ_m8": ROOT / "public/images/n22-plymouth.jpg",
    "M4EjGAAjTLs": ROOT / "public/images/n14-scarborough.jpg",
}


def font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    if FONT_FILE.exists():
        return ImageFont.truetype(str(FONT_FILE), size)
    return ImageFont.load_default()


def ensure_font() -> None:
    if FONT_FILE.exists():
        return
    url = "https://github.com/impallari/Libre-Caslon-Text/raw/master/fonts/ttf/LibreCaslonText-Regular.ttf"
    try:
        urllib.request.urlretrieve(url, FONT_FILE)
    except Exception as error:
        print("font download skipped", error)


def cover(image: Image.Image, width: int, height: int) -> Image.Image:
    scale = max(width / image.width, height / image.height)
    resized = image.resize((int(image.width * scale), int(image.height * scale)), Image.Resampling.LANCZOS)
    left = max(0, (resized.width - width) // 2)
    # Painted titles sit at the top of the stills. Keep the lower part of the picture.
    top = max(0, int((resized.height - height) * 0.72))
    return resized.crop((left, top, left + width, top + height))


def load_still(episode: dict) -> Image.Image | None:
    local = LOCAL.get(episode["youtubeId"])
    if local and local.exists():
        return Image.open(local).convert("RGB")
    url = f"https://i.ytimg.com/vi/{episode['youtubeId']}/hqdefault.jpg"
    try:
        with urllib.request.urlopen(url, timeout=25) as response:
            return Image.open(BytesIO(response.read())).convert("RGB")
    except Exception as error:
        print("still", episode["slug"], error)
        return None


def wrap(draw: ImageDraw.ImageDraw, text: str, face: ImageFont.ImageFont, width: int, limit: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        trial = word if not current else f"{current} {word}"
        if draw.textlength(trial, font=face) <= width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
        if len(lines) == limit:
            break
    if current and len(lines) < limit:
        lines.append(current)
    return lines


def fade_left(canvas: Image.Image, x: int, width: int) -> None:
    shade = Image.new("RGB", (width, canvas.height), SKY)
    mask = Image.new("L", (width, canvas.height))
    pixels = mask.load()
    for column in range(width):
        alpha = int(255 * (1 - column / width))
        for row in range(canvas.height):
            pixels[column, row] = alpha
    canvas.paste(shade, (x, 0), mask)


def draw_og(still: Image.Image | None, title: str) -> Image.Image:
    canvas = Image.new("RGB", (1200, 630), SKY)
    if still:
        scale = min(700 / still.width, 630 / still.height)
        fitted = still.resize((int(still.width * scale), int(still.height * scale)), Image.Resampling.LANCZOS)
        plate = Image.new("RGB", (700, 630), SKY)
        plate.paste(fitted, (700 - fitted.width, (630 - fitted.height) // 2))
        canvas.paste(plate, (500, 0))
        fade_left(canvas, 500, 180)
    draw = ImageDraw.Draw(canvas)
    small = font(28)
    face = font(54)
    draw.text((64, 150), "Tonight I listened to…", font=small, fill=GOLD)
    y = 210
    for line in wrap(draw, title, face, 430, 5):
        draw.text((64, y), line, font=face, fill=INK)
        y += 64
    draw.text((64, 540), "Soft Glow Stories", font=small, fill=INK)
    return canvas


def draw_story(still: Image.Image | None, title: str) -> Image.Image:
    canvas = Image.new("RGB", (1080, 1920), SKY)
    picture_bottom = 980
    if still:
        fitted = still.resize((1080, int(still.height * 1080 / still.width)), Image.Resampling.LANCZOS)
        canvas.paste(fitted, (0, 0))
        picture_bottom = fitted.height
        shade = Image.new("RGB", (1080, 180), SKY)
        mask = Image.new("L", (1080, 180))
        pixels = mask.load()
        for row in range(180):
            alpha = int(255 * (row / 180))
            for column in range(1080):
                pixels[column, row] = alpha
        canvas.paste(shade, (0, max(0, picture_bottom - 180)), mask)
    draw = ImageDraw.Draw(canvas)
    small = font(36)
    face = font(68)
    y = min(1920 - 420, picture_bottom + 48)
    draw.text((72, y), "Tonight I listened to…", font=small, fill=GOLD)
    y += 78
    for line in wrap(draw, title, face, 936, 5):
        draw.text((72, y), line, font=face, fill=INK)
        y += 82
    draw.text((72, 1760), "Soft Glow Stories", font=small, fill=INK)
    return canvas


def main() -> None:
    ensure_font()
    OUT.mkdir(parents=True, exist_ok=True)
    episodes = json.loads(EPISODES.read_text())
    made = 0
    for episode in episodes:
        og = OUT / f"{episode['slug']}-og.jpg"
        story = OUT / f"{episode['slug']}-story.jpg"
        if og.exists() and story.exists() and og.stat().st_size > 8000 and story.stat().st_size > 8000:
            continue
        still = load_still(episode)
        draw_og(still, episode["title"]).save(og, "JPEG", quality=76, optimize=True, progressive=True)
        draw_story(still, episode["title"]).save(story, "JPEG", quality=74, optimize=True, progressive=True)
        made += 1
    print(f"share cards ready, {made} new")


if __name__ == "__main__":
    main()
