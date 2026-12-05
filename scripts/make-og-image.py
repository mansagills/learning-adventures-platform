"""Draws public/og-image.png, the picture shown when someone shares the site
(a link preview), 1200 x 630 pixels.

Run from the repo folder:  python3 scripts/make-og-image.py . public/og-image.png
Needs Python with Pillow and the Inter Display font installed (the paths in F).
To change which games appear, edit `slugs` below.
"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REPO = sys.argv[1]
OUT = sys.argv[2]
W, H = 1200, 630
F = '/usr/share/fonts/opentype/inter/InterDisplay-%s.otf'
INK = (30, 41, 59)
VIOLET = (124, 58, 237)
BORDER = (30, 41, 59)

img = Image.new('RGB', (W, H), (255, 251, 242))
d = ImageDraw.Draw(img)
for y in range(12, H, 24):
    for x in range(12, W, 24):
        d.ellipse((x - 1.3, y - 1.3, x + 1.3, y + 1.3), fill=(232, 224, 208))

glow = Image.new('L', (W, H), 0)
ImageDraw.Draw(glow).ellipse((-260, -200, 520, 560), fill=170)
glow = glow.filter(ImageFilter.GaussianBlur(110))
img = Image.composite(Image.new('RGB', (W, H), (233, 222, 252)), img, glow)
d = ImageDraw.Draw(img)

# Badge
badge_font = ImageFont.truetype(F % 'Bold', 26)
text = 'Grades K–5 and up · Free to play'
tw = d.textlength(text, font=badge_font)
bx, by, bh = 64, 120, 54
bw = int(tw + 48)
d.rounded_rectangle((bx + 6, by + 6, bx + bw + 6, by + bh + 6), radius=27, fill=BORDER)
d.rounded_rectangle((bx, by, bx + bw, by + bh), radius=27, fill='white', outline=BORDER, width=3)
d.text((bx + 24, by + bh / 2), text, font=badge_font, fill=INK, anchor='lm')

# Title
title_font = ImageFont.truetype(F % 'ExtraBold', 86)
d.text((60, 210), 'Learning', font=title_font, fill=INK)
d.text((60, 308), 'Adventures', font=title_font, fill=VIOLET)

sub_font = ImageFont.truetype(F % 'SemiBold', 29)
d.text((64, 452), 'Free math, science and history games', font=sub_font, fill=(51, 65, 85))
d.text((64, 494), 'for kids. No sign-up needed.', font=sub_font, fill=(51, 65, 85))

url_font = ImageFont.truetype(F % 'Bold', 24)
d.text((64, 566), 'learningadventures.org', font=url_font, fill=VIOLET)

# Game pictures: a 2 x 2 grid, tilted a little
slugs = ['solar-system-explorer', 'fossil-dig-adventure', 'math-race-rally', 'seeds-of-genius']
cw, ch, gap, pad = 236, 148, 22, 20
gw, gh = cw * 2 + gap + pad * 2, ch * 2 + gap + pad * 2
grid = Image.new('RGBA', (gw, gh), (0, 0, 0, 0))
gd = ImageDraw.Draw(grid)
for i, slug in enumerate(slugs):
    x = pad + (i % 2) * (cw + gap)
    y = pad + (i // 2) * (ch + gap)
    pic = Image.open(f'{REPO}/public/games/thumbnails/{slug}.jpg').convert('RGB').resize((cw, ch), Image.LANCZOS)
    gd.rounded_rectangle((x + 7, y + 7, x + cw + 7, y + ch + 7), radius=18, fill=BORDER + (255,))
    mask = Image.new('L', (cw, ch), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, cw - 1, ch - 1), radius=16, fill=255)
    grid.paste(pic, (x, y), mask)
    gd.rounded_rectangle((x, y, x + cw, y + ch), radius=16, outline=BORDER + (255,), width=4)
grid = grid.rotate(4, resample=Image.BICUBIC, expand=True)
img.paste(grid, (W - grid.width - 30, (H - grid.height) // 2), grid)

img.save(OUT, optimize=True)
print(img.size)
