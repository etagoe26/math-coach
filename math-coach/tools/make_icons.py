"""Draw the app icons (needs Pillow). Usage: python tools/make_icons.py icons/"""
import sys
from PIL import Image, ImageDraw, ImageFont

out = sys.argv[1].rstrip("/")
FONT = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"


def icon(size, maskable=False, radius_frac=0.22):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if maskable:
        d.rectangle([0, 0, size, size], fill="#2f6db5")
    else:
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * radius_frac), fill="#2f6db5")
    pad = size * (0.2 if maskable else 0.12)
    cell = (size - 2 * pad) / 2
    f = ImageFont.truetype(FONT, int(cell * 0.78))
    colors = ["#ffffff", "#ffd400", "#ffd400", "#ffffff"]
    for i, sym in enumerate(["+", "−", "×", "÷"]):
        cx = pad + (i % 2 + 0.5) * cell
        cy = pad + (i // 2 + 0.5) * cell
        d.text((cx, cy), sym, font=f, fill=colors[i], anchor="mm")
    return img


icon(192).save(f"{out}/icon-192.png")
icon(512).save(f"{out}/icon-512.png")
icon(512, maskable=True).save(f"{out}/icon-maskable-512.png")
icon(180, radius_frac=0).save(f"{out}/apple-touch-icon.png")
print("icons written to", out)
