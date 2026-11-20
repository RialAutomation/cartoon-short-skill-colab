# usage: python3 scripts/compare.py <new.jpg> <out.jpg> [ref.png ...]  -> old | new | refs side by side, labelled
import sys
from PIL import Image, ImageDraw, ImageFont
new, out, refs = sys.argv[1], sys.argv[2], sys.argv[3:] or ["refs/detail_3.png"]
H = 1280
def fit(p):
    im = Image.open(p).convert("RGB"); return im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
panels = [("YOUR OLD FRAME", fit("refs/old_frame.png")), ("NEW (this round)", fit(new))] + [("REFERENCE", fit(r)) for r in refs]
W = sum(p.width for _, p in panels) + 20 * (len(panels) - 1)
sheet = Image.new("RGB", (W, H + 70), "#111")
d = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
except Exception: font = ImageFont.load_default()
x = 0
for name, im in panels:
    sheet.paste(im, (x, 70)); d.text((x + 16, 14), name, fill="#fff", font=font); x += im.width + 20
sheet.save(out, quality=88)
