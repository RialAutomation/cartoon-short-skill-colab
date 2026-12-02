# contact sheet: python3 scripts/sheet.py out.jpg cols width img1 img2 ...  (labels each tile with its time from the frame number)
import sys, re
from PIL import Image, ImageDraw, ImageFont
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); files = sys.argv[4:]
ims = [Image.open(f) for f in files]; h = int(w * ims[0].height / ims[0].width)
rows = (len(ims) + cols - 1) // cols; S = Image.new("RGB", (cols * w, rows * h), "black"); d = ImageDraw.Draw(S)
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", max(14, w // 14))
except Exception: font = ImageFont.load_default()
for i, (f, im) in enumerate(zip(files, ims)):
    x, y = (i % cols) * w, (i // cols) * h; S.paste(im.resize((w, h)), (x, y))
    m = re.search(r"_(\d{4})", f); lab = f"{int(m.group(1))/30:.1f}s" if m else f.split('/')[-1]
    d.rectangle([x, y, x + w // 3.2, y + w // 11], fill=(0, 0, 0)); d.text((x + 6, y + 3), lab, fill=(255, 255, 0), font=font)
S.save(out, quality=88)
