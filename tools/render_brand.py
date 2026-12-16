"""Deterministic Pillow renderer for the CatMat brand images.

Writes the eight files Home Assistant serves from ``custom_components/catmat/brand/``:

    icon.png 256x256   icon@2x.png 512x512   logo.png 864x256   logo@2x.png 1728x512
    dark_icon.png, dark_icon@2x.png, dark_logo.png, dark_logo@2x.png  (same sizes)

The mark is a cat paw print resting on a warm, glowing heating pad. ``dark_*`` variants use a light plate
and deeper colours so they stay legible on a dark Home Assistant header. Pillow only, 4x supersampling, no
randomness: re-running gives byte-identical PNGs.

Usage: python3 tools/render_brand.py
"""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

BRAND_DIR = Path(__file__).resolve().parent.parent / "custom_components" / "catmat" / "brand"
SS = 4  # supersampling factor
FONTS = (
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
)

LIGHT = {"plate": ((58, 28, 18), (122, 46, 18)), "paw": (255, 190, 92), "pad": ((255, 138, 40), (214, 74, 22)), "glow": (255, 150, 60), "text": (255, 232, 205)}
DARK = {"plate": ((255, 244, 230), (255, 226, 196)), "paw": (176, 62, 20), "pad": ((236, 120, 40), (190, 62, 20)), "glow": (255, 160, 80), "text": (92, 36, 14)}


def font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path in FONTS:
        if Path(path).is_file():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default(size=size)


def ellipse_points(cx: float, cy: float, rx: float, ry: float, angle: float, n: int = 72) -> list[tuple[float, float]]:
    cos, sin = math.cos(math.radians(angle)), math.sin(math.radians(angle))
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        x, y = rx * math.cos(t), ry * math.sin(t)
        pts.append((cx + x * cos - y * sin, cy + x * sin + y * cos))
    return pts


def vertical_gradient(size: tuple[int, int], top: tuple[int, int, int], bottom: tuple[int, int, int]) -> Image.Image:
    w, h = size
    img = Image.new("RGB", size)
    draw = ImageDraw.Draw(img)
    for y in range(h):
        f = y / max(h - 1, 1)
        draw.line([(0, y), (w, y)], fill=tuple(round(a + (b - a) * f) for a, b in zip(top, bottom)))
    return img


def render_icon(palette: dict, px: int) -> Image.Image:
    """The square mark at `px` pixels."""
    size = px * SS
    k = size / 256

    def s(v: float) -> float:
        return v * k

    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    plate_mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(plate_mask).rounded_rectangle((0, 0, size - 1, size - 1), radius=s(56), fill=255)
    plate = vertical_gradient((size, size), *palette["plate"])
    canvas.paste(plate, (0, 0), plate_mask)

    # warm glow rising from the pad
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse((s(40), s(120), s(216), s(250)), fill=(*palette["glow"], 130))
    glow = glow.filter(ImageFilter.GaussianBlur(s(22)))
    canvas = Image.alpha_composite(canvas, Image.composite(glow, Image.new("RGBA", (size, size), (0, 0, 0, 0)), plate_mask))

    # the heating pad: a rounded slab with a lighter top edge
    pad = vertical_gradient((size, size), *palette["pad"])
    pad_mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(pad_mask).rounded_rectangle((s(40), s(176), s(216), s(212)), radius=s(14), fill=255)
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    layer.paste(pad, (0, 0), pad_mask)
    ImageDraw.Draw(layer).rounded_rectangle((s(46), s(179), s(210), s(184)), radius=s(3), fill=(255, 220, 170, 150))
    canvas = Image.alpha_composite(canvas, layer)

    # the paw: main pad plus four toes, resting on the slab
    paw = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(paw)
    colour = (*palette["paw"], 255)
    d.polygon([(s(x), s(y)) for x, y in ellipse_points(128, 136, 40, 30, 0)], fill=colour)
    d.polygon([(s(x), s(y)) for x, y in ellipse_points(128, 150, 30, 22, 0)], fill=colour)
    for cx, cy, rx, ry, ang in ((80, 102, 13, 19, -28), (108, 72, 13, 20, -8), (148, 72, 13, 20, 8), (176, 102, 13, 19, 28)):
        d.polygon([(s(x), s(y)) for x, y in ellipse_points(cx, cy, rx, ry, ang)], fill=colour)
    canvas = Image.alpha_composite(canvas, paw)
    return canvas.resize((px, px), Image.LANCZOS)


def render_logo(palette: dict, height: int) -> Image.Image:
    """Mark on the left, wordmark on the right; 864x256 at 1x."""
    scale = height / 256
    width = round(864 * scale)
    canvas = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    canvas.paste(render_icon(palette, height), (0, 0))
    text_font = font(round(118 * scale))
    draw = ImageDraw.Draw(canvas)
    left, top, right, bottom = draw.textbbox((0, 0), "CatMat", font=text_font)
    draw.text((round(290 * scale) - left, (height - (bottom - top)) // 2 - top), "CatMat", font=text_font, fill=(*palette["text"], 255))
    return canvas


def main() -> None:
    BRAND_DIR.mkdir(parents=True, exist_ok=True)
    for prefix, palette in (("", LIGHT), ("dark_", DARK)):
        for suffix, factor in (("", 1), ("@2x", 2)):
            render_icon(palette, 256 * factor).save(BRAND_DIR / f"{prefix}icon{suffix}.png", optimize=True)
            render_logo(palette, 256 * factor).save(BRAND_DIR / f"{prefix}logo{suffix}.png", optimize=True)
    print(f"wrote {len(list(BRAND_DIR.glob('*.png')))} images to {BRAND_DIR}")


if __name__ == "__main__":
    main()
