"""Build the 1200x630 social share card from the real logo."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "assets" / "images"

W, H = 1200, 630
BG = (11, 12, 16)
ACCENT = (155, 131, 255)

canvas = Image.new("RGB", (W, H), BG)

# Soft accent glow in the middle.
glow = Image.new("L", (W, H), 0)
draw = ImageDraw.Draw(glow)
draw.ellipse((W // 2 - 420, -180, W // 2 + 420, 520), fill=46)
glow = glow.filter(ImageFilter.GaussianBlur(120))
accent_layer = Image.new("RGB", (W, H), ACCENT)
canvas = Image.composite(accent_layer, canvas, glow)

logo = Image.open(IMAGES / "teenzdev-logo-horizontal.png").convert("RGBA")
target_w = 620
logo = logo.resize((target_w, round(logo.height * target_w / logo.width)), Image.LANCZOS)
canvas.paste(logo, ((W - logo.width) // 2, (H - logo.height) // 2), logo)

# Thin accent rule under the lockup.
draw = ImageDraw.Draw(canvas)
rule_w = 90
draw.rectangle(
    ((W - rule_w) // 2, (H + logo.height) // 2 + 34, (W + rule_w) // 2, (H + logo.height) // 2 + 36),
    fill=ACCENT,
)

canvas.save(IMAGES / "og-cover.png", optimize=True)
print("og-cover.png", canvas.size)
