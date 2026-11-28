"""Generate RoTranslator PNG icons with Pillow: white "RO" on the translation-block green."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

GREEN = (29, 158, 117)
TEXT = (225, 245, 238)
OUT = Path(__file__).resolve().parent.parent / "icons"
FONT_CANDIDATES = ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf", "/Library/Fonts/Arial Bold.ttf"]


def load_font(size):
    for path in FONT_CANDIDATES:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default(size)


def make(size, maskable=False):
    image = Image.new("RGB", (size, size), GREEN)
    draw = ImageDraw.Draw(image)
    safe = 0.6 if maskable else 0.8
    font = load_font(int(size * safe * 0.55))
    box = draw.textbbox((0, 0), "RO", font=font)
    w, h = box[2] - box[0], box[3] - box[1]
    draw.text(((size - w) / 2 - box[0], (size - h) / 2 - box[1]), "RO", font=font, fill=TEXT)
    return image


def main():
    OUT.mkdir(exist_ok=True)
    make(180).save(OUT / "apple-touch-icon.png")
    make(192).save(OUT / "icon-192.png")
    make(512).save(OUT / "icon-512.png")
    make(512, maskable=True).save(OUT / "icon-maskable-512.png")
    print(f"icons written to {OUT}")


if __name__ == "__main__":
    main()
