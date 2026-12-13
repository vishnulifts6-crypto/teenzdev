"""Build TEENZDEV logo assets from the supplied brand image.

Reads the uploaded lockup, keys out the dark background, and writes transparent
PNG files used by the website (header, footer, admin, favicons).

Usage: python scripts/logo.py <source-image>
"""

import sys
from pathlib import Path

from PIL import Image, ImageFilter

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "assets" / "images"
BG = (11, 12, 16)  # site background #0B0C10


def keyed(img):
    """Return an RGBA copy with the dark backdrop removed."""
    img = img.convert("RGB")
    w, h = img.size
    px = img.load()
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dst = out.load()
    # The art is light on a dark backdrop, so keep only the bright pixels.
    # A soft ramp keeps the anti-aliased edges clean and drops the glow.
    low, high = 45, 120
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            level = max(r, g, b)
            if level <= low:
                continue
            a = 255 if level >= high else int((level - low) * 255 / (high - low))
            dst[x, y] = (r, g, b, a)
    return out


def bands(img, min_height=8):
    """Split the image into vertical bands that contain solid ink."""
    w, h = img.size
    alpha = img.getchannel("A").point(lambda v: 255 if v > 170 else 0)
    counts = []
    for y in range(h):
        counts.append(alpha.crop((0, y, w, y + 1)).histogram()[255])
    result, start = [], None
    for y, count in enumerate(counts + [0]):
        has = count > 2
        if has and start is None:
            start = y
        elif not has and start is not None:
            if y - start >= min_height:
                result.append((start, y))
            start = None
    return result


def trim(img):
    box = img.getbbox()
    return img.crop(box) if box else img


def save(img, name, width=None):
    if width and img.width > width:
        ratio = width / img.width
        img = img.resize((width, max(1, round(img.height * ratio))), Image.LANCZOS)
    path = OUT / name
    img.save(path, optimize=True)
    print("%s: %dx%d" % (path.name, img.width, img.height))


def darken(img):
    """Return a dark-ink copy for the light (day) theme.

    Only the neutral light lettering becomes dark. The purple accent and the
    transparent background stay as they are.
    """
    out = img.copy()
    px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            if max(r, g, b) - min(r, g, b) < 42 and max(r, g, b) > 80:
                px[x, y] = (20, 20, 26, a)
    return out


def stack(parts, gap):
    width = max(p.width for p in parts)
    height = sum(p.height for p in parts) + gap * (len(parts) - 1)
    canvas = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    y = 0
    for part in parts:
        canvas.alpha_composite(part, ((width - part.width) // 2, y))
        y += part.height + gap
    return canvas


def main():
    art = keyed(Image.open(SRC))
    width, height = art.size
    print("source:", width, "x", height)

    # The lockup is mark, then the TEENZDEV wordmark (plus TM), then the tagline.
    # Regions are proportional and include a margin so no letter is cut off.
    mark_region = art.crop((int(width * 0.32), int(height * 0.24), int(width * 0.66), int(height * 0.50)))
    word_region = art.crop((int(width * 0.23), int(height * 0.505), int(width * 0.80), int(height * 0.62)))
    mark = trim(mark_region)
    word = trim(word_region)
    if not mark.width or not word.width:
        raise SystemExit("Could not find the logo inside the image.")
    print("mark:", mark.size, "wordmark:", word.size)
    full = stack([mark, word], gap=round(mark.height * 0.16))

    save(mark, "teenzdev-mark.png", 400)
    save(word, "teenzdev-wordmark.png", 900)
    save(full, "teenzdev-logo.png", 800)
    save(darken(full), "teenzdev-logo-dark.png", 800)

    # Horizontal lockup for the site header.
    h = round(mark.height * 0.78)
    mark_small = mark.resize((round(mark.width * h / mark.height), h), Image.LANCZOS)
    word_h = round(word.height * 0.62)
    word_small = word.resize((round(word.width * word_h / word.height), word_h), Image.LANCZOS)
    gap = round(h * 0.34)
    total_w = mark_small.width + gap + word_small.width
    horiz = Image.new("RGBA", (total_w, h), (0, 0, 0, 0))
    horiz.alpha_composite(mark_small, (0, 0))
    horiz.alpha_composite(word_small, (mark_small.width + gap, (h - word_small.height) // 2))
    save(horiz, "teenzdev-logo-horizontal.png", 640)
    save(darken(horiz), "teenzdev-logo-horizontal-dark.png", 640)

    # Icons: pad the mark on the brand background so it stays readable.
    for size, name in ((64, "favicon.png"), (192, "icon-192.png"), (512, "icon-512.png")):
        icon = Image.new("RGB", (size, size), BG)
        pad = round(size * 0.16)
        inner = size - pad * 2
        ratio = min(inner / mark.width, inner / mark.height)
        small = mark.resize((max(1, round(mark.width * ratio)), max(1, round(mark.height * ratio))), Image.LANCZOS)
        icon.paste(small, ((size - small.width) // 2, (size - small.height) // 2), small)
        icon.save(OUT / name, optimize=True)
        print("%s: %dx%d" % (name, size, size))

    Image.open(OUT / "icon-512.png").save(
        OUT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)]
    )
    print("favicon.ico written")


if __name__ == "__main__":
    main()
