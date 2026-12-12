"""Draws public/og-image.jpg, the picture shown when someone shares the site
(a link preview), 1200 x 630 pixels.

The picture is the Rift Crew and Professor Moon at the Rift Gate
(scripts/og-source/rift-crew-at-the-gate-full.jpg, the full frame of the
homepage picture), with the Crew Badge and the site's name in the top left.

Run from the repo folder:  python3 scripts/make-og-image.py . public/og-image.jpg
Needs Python with Pillow and the Inter Display font installed (the paths in F).
"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REPO = sys.argv[1]
OUT = sys.argv[2]
W, H = 1200, 630
F = '/usr/share/fonts/opentype/inter/InterDisplay-%s.otf'
INK = (30, 41, 59)
VIOLET = (124, 58, 237)

# The art: crop the 16:9 frame to 1200:630 (trimming the ceiling and the
# floor evenly), then scale it up to fit.
art = Image.open(f'{REPO}/scripts/og-source/rift-crew-at-the-gate-full.jpg').convert('RGB')
crop_h = round(art.width * H / W)
top = (art.height - crop_h) // 2
art = art.crop((0, top, art.width, top + crop_h)).resize((W, H), Image.LANCZOS)
img = art.convert('RGBA')

# The name plate: a white card with a soft shadow, the Crew Badge and the name.
name_font = ImageFont.truetype(F % 'ExtraBold', 40)
tag_font = ImageFont.truetype(F % 'SemiBold', 22)
badge = Image.open(f'{REPO}/public/images/brand/crew-badge.png').convert('RGBA')
bh = 88
badge = badge.resize((round(badge.width * bh / badge.height), bh), Image.LANCZOS)

measure = ImageDraw.Draw(img)
name = 'Learning Adventures'
tag = 'Free learning games for kids'
text_w = max(measure.textlength(name, font=name_font), measure.textlength(tag, font=tag_font))
px, py, pad = 28, 26, 16
pw = int(pad + badge.width + 14 + text_w + pad + 8)
ph = bh + pad * 2

shadow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
ImageDraw.Draw(shadow).rounded_rectangle(
    (px + 4, py + 8, px + pw + 4, py + ph + 8), radius=26, fill=(20, 16, 40, 110))
img = Image.alpha_composite(img, shadow.filter(ImageFilter.GaussianBlur(10)))
d = ImageDraw.Draw(img)
d.rounded_rectangle((px, py, px + pw, py + ph), radius=26, fill=(255, 255, 255, 240),
                    outline=INK + (255,), width=3)
img.paste(badge, (px + pad, py + pad), badge)
tx = px + pad + badge.width + 14
d.text((tx, py + ph / 2 - 4), name, font=name_font, fill=INK, anchor='ls')
d.text((tx, py + ph / 2 + 30), tag, font=tag_font, fill=VIOLET, anchor='ls')

img.convert("RGB").save(OUT, quality=86, optimize=True, progressive=True)
print(img.size)
