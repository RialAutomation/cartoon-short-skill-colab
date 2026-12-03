# contact sheet: python3 scripts/sheet.py out/film/a_f_ out.jpg 9,87,... [cols]
import sys, json
from PIL import Image, ImageDraw, ImageFont
pre, out, frames = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(",")]
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 6
lines = json.load(open("audio/voice/lines.json"))
L = lines["lines"] if isinstance(lines, dict) else lines
def line_at(t):
    for l in L:
        if l["a"] - 0.05 <= t <= l["b"] + 0.25: return l["t"][:34]
    return "(pausa)"
ims = [Image.open(f"{pre}{f}.jpg") for f in frames]
w, h = 300, int(300 * ims[0].height / ims[0].width); pad = 44
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * (w + 8) + 8, rows * (h + pad + 8) + 8), "#202024")
d = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15); small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
except Exception: font = small = ImageFont.load_default()
for i, (f, im) in enumerate(zip(frames, ims)):
    x, y = 8 + (i % cols) * (w + 8), 8 + (i // cols) * (h + pad + 8)
    sheet.paste(im.resize((w, h)), (x, y + pad)); t = f / 30
    d.text((x + 2, y + 2), f"{t:05.2f}s  f{f}", fill="#ffd27a", font=font); d.text((x + 2, y + 22), line_at(t), fill="#e8e8e8", font=small)
sheet.save(out, quality=88); print(out, sheet.size)
