#!/usr/bin/env python3
"""3 Shorts thumbnails (1080x1920) from full-size film frames + big text (user request 2026-12-03).

  COMP=Film SHOT=f node scripts/stills.mjs <dir>/r_ 180,930,1896 0.75     (renders the frames, 1080x1920)
  python3 scripts/make_thumbs.py <dir>                                     -> publish/miniatura_1..3.jpg
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = sys.argv[1]
FONT = os.path.join(ROOT, "fonts/Inter-ExtraBold.otf")
WHITE, YELLOW, PINK = (255, 255, 255), (255, 216, 77), (255, 179, 199)

# (frame, [(text, size, colour)], top y of the text block). Keep text out of the bottom ~20 %: the Shorts shelf puts the title there.
THUMBS = [
    (180, [("LO SCONTRINO", 150, WHITE), ("DI TUA MADRE", 150, YELLOW)], 1180),
    (930, [("TOTALE", 120, WHITE), ("DA PAGARE:", 120, WHITE), ("0,00 €", 210, YELLOW)], 1060),
    (1896, [("“HAI PRESO", 128, PINK), ("LA GIACCA?”", 128, PINK), ("×6.213", 200, YELLOW)], 150),
]


def text_block(img, lines, y):
    W = img.width
    # soft dark band behind the text so it reads on any background
    band = Image.new("L", img.size, 0)
    h = sum(int(s * 1.08) for _, s, _ in lines) + 80
    ImageDraw.Draw(band).rectangle([0, y - 50, W, y - 50 + h + 40], fill=150)
    band = band.filter(ImageFilter.GaussianBlur(60))
    img.paste(Image.new("RGB", img.size, (0, 0, 0)), (0, 0), band)
    d = ImageDraw.Draw(img)
    for t, s, c in lines:
        f = ImageFont.truetype(FONT, s)
        while d.textlength(t, font=f) > W - 90:  # always fits, with a margin
            s -= 4
            f = ImageFont.truetype(FONT, s)
        x = (W - d.textlength(t, font=f)) / 2
        d.text((x + 6, y + 10), t, font=f, fill=(0, 0, 0))  # drop shadow
        d.text((x, y), t, font=f, fill=c, stroke_width=max(6, s // 14), stroke_fill=(0, 0, 0))
        y += int(s * 1.08)


os.makedirs(os.path.join(ROOT, "publish"), exist_ok=True)
for i, (fr, lines, y) in enumerate(THUMBS, 1):
    img = Image.open(os.path.join(SRC, f"r_f_{fr}.jpg")).convert("RGB").resize((1080, 1920), Image.LANCZOS)
    text_block(img, lines, y)
    out = os.path.join(ROOT, "publish", f"miniatura_{i}.jpg")
    img.save(out, quality=93)
    print(out)
