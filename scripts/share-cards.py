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


def fetch_image(url: str) -> Image.Image | None:
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(request, timeout=25) as response:
            image = Image.open(BytesIO(response.read())).convert("RGB")
    except Exception:
        return None
    if image.width < 640:
        return None
    return image


# Local plates that replace the YouTube thumbnail (for example a dry-interior fix, R085).
# Keyed by slug; checked before YouTube so a rebuild never brings the old thumbnail back.
LOCAL_SLUG = {
    "plymouth-cabin": ROOT / "scripts/assets/plymouth-cabin-dry.jpg",
    "short-plymouth": ROOT / "scripts/assets/plymouth-cabin-dry.jpg",
    "chester-rows-tavern": ROOT / "scripts/assets/chester-rows-tavern-dry.jpg",
    "durham-bakehouse": ROOT / "scripts/assets/durham-bakehouse-dry.jpg",
    "short-durham-christmas": ROOT / "scripts/assets/durham-bakehouse-dry.jpg",
    "haworth-snowed-in": ROOT / "scripts/assets/haworth-snowed-in-dry.jpg",
    "short-haworth-snow": ROOT / "scripts/assets/haworth-snowed-in-dry.jpg",
    "stromness-ferry-cottage": ROOT / "scripts/assets/stromness-ferry-cottage-B-mmfix.jpg",
}


def load_still(episode: dict) -> Image.Image | None:
    local_slug = LOCAL_SLUG.get(episode["slug"])
    if local_slug and local_slug.exists():
        return Image.open(local_slug).convert("RGB")
    video_id = episode["youtubeId"]
    for name in ("maxresdefault", "sddefault", "hqdefault"):
        image = fetch_image(f"https://i.ytimg.com/vi/{video_id}/{name}.jpg")
        if image:
            return image
    local = LOCAL.get(video_id)
    if local and local.exists():
        return Image.open(local).convert("RGB")
    print("still", episode["slug"], "missing")
    return None


def fit_width(image: Image.Image, width: int) -> Image.Image:
    scale = width / image.width
    return image.resize((width, max(1, int(image.height * scale))), Image.Resampling.LANCZOS)


def keep_top(image: Image.Image, width: int, height: int) -> Image.Image:
    """Scale to the full width and keep the top, so a title painted there is not cropped away."""
    fitted = fit_width(image, width)
    if fitted.height <= height:
        plate = Image.new("RGB", (width, height), SKY)
        plate.paste(fitted, (0, 0))
        return plate
    return fitted.crop((0, 0, width, height))


def text_free(image: Image.Image) -> Image.Image:
    """Drop the upper band, where YouTube titles are painted, and keep the room."""
    top = int(image.height * 0.52)
    cropped = image.crop((0, top, image.width, image.height))
    return fit_width(cropped, 1280)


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
    """The share card is the full maxres frame. The painted YouTube title stays in view."""
    del title
    if still:
        return keep_top(still, 1200, 630)
    return Image.new("RGB", (1200, 630), SKY)


def draw_pin(still: Image.Image | None, title: str, summary: str = "") -> Image.Image:
    canvas = Image.new("RGB", (1000, 1500), SKY)
    picture_bottom = 80
    if still:
        fitted = fit_width(still, 1000)
        if fitted.height > 860:
            fitted = fitted.crop((0, 0, 1000, 860))
        canvas.paste(fitted, (0, 0))
        picture_bottom = fitted.height
    draw = ImageDraw.Draw(canvas)
    small = font(32)
    face = font(52)
    y = picture_bottom + 48
    draw.text((64, y), "Tonight I listened to…", font=small, fill=GOLD)
    y += 70
    for line in wrap(draw, title, face, 872, 5):
        draw.text((64, y), line, font=face, fill=INK)
        y += 62
    if summary:
        y += 18
        for line in wrap(draw, summary, small, 872, 5):
            draw.text((64, y), line, font=small, fill=INK)
            y += 42
    draw.text((64, 1400), "Soft Glow Stories", font=small, fill=INK)
    return canvas


def draw_story(still: Image.Image | None, title: str) -> Image.Image:
    canvas = Image.new("RGB", (1080, 1920), SKY)
    picture_bottom = 80
    if still:
        fitted = fit_width(still, 1080)
        if fitted.height > 1200:
            fitted = fitted.crop((0, 0, 1080, 1200))
        canvas.paste(fitted, (0, 0))
        picture_bottom = fitted.height
    draw = ImageDraw.Draw(canvas)
    small = font(36)
    face = font(64)
    y = min(1920 - 420, picture_bottom + 56)
    draw.text((72, y), "Tonight I listened to…", font=small, fill=GOLD)
    y += 78
    for line in wrap(draw, title, face, 936, 6):
        draw.text((72, y), line, font=face, fill=INK)
        y += 78
    draw.text((72, 1760), "Soft Glow Stories", font=small, fill=INK)
    return canvas


def save_jpeg(image: Image.Image, path: Path, quality: int) -> None:
    current = quality
    while True:
        image.save(path, "JPEG", quality=current, optimize=True, progressive=True)
        if path.stat().st_size <= 200 * 1024 or current <= 42:
            return
        current -= 6


def save_webp(image: Image.Image, path: Path) -> None:
    quality = 72
    while True:
        image.save(path, "WEBP", quality=quality, method=6)
        if path.stat().st_size <= 200 * 1024 or quality <= 42:
            return
        quality -= 8


def main() -> None:
    from concurrent.futures import ThreadPoolExecutor

    ensure_font()
    OUT.mkdir(parents=True, exist_ok=True)
    stills = ROOT / "public/images/stills"
    stills.mkdir(parents=True, exist_ok=True)
    episodes = json.loads(EPISODES.read_text())

    def build(episode: dict) -> str:
        still = load_still(episode)
        slug = episode["slug"]
        save_jpeg(draw_og(still, episode["title"]), OUT / f"{slug}-og.jpg", 74)
        save_jpeg(draw_pin(still, episode["title"], episode.get("summary") or ""), OUT / f"{slug}-pin.jpg", 74)
        save_jpeg(draw_story(still, episode["title"]), OUT / f"{slug}-story.jpg", 70)
        # keepStill: the hero still was chosen by hand (for example a source night's plate); leave it alone.
        if still and not episode.get("keepStill"):
            plate = text_free(still)
            webp = stills / f"{slug}.webp"
            save_webp(plate, webp)
            jpg = stills / f"{slug}.jpg"
            if jpg.exists():
                jpg.unlink()
            episode["still"] = f"/images/stills/{slug}.webp"
        return slug

    with ThreadPoolExecutor(max_workers=8) as pool:
        done = list(pool.map(build, episodes))
    EPISODES.write_text(json.dumps(episodes, indent=2, ensure_ascii=False) + "\n")
    print(f"share cards ready, {len(done)}")


if __name__ == "__main__":
    main()
