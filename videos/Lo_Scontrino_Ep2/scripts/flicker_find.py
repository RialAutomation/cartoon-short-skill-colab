#!/usr/bin/env python3
"""Find flicker in a rendered video: pixels that jump up then back down (or down then up) by > TH levels over 3 frames.
  python3 scripts/flicker_find.py out/flick_test.mp4 [out_dir]   -> per-second report + magenta maps of the worst frames"""
import subprocess, sys, os, json
import numpy as np
src = sys.argv[1]; od = sys.argv[2] if len(sys.argv) > 2 else "out/flicker"; os.makedirs(od, exist_ok=True)
w, h = [int(v) for v in subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip().strip(",").split(",")[:2]]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.int16); n = len(F); TH = 25
rows = []
for i in range(1, n - 1):
    a, b, c = F[i - 1], F[i], F[i + 1]; d1, d2 = b - a, c - b
    m = ((d1 > TH) & (d2 < -TH)) | ((d1 < -TH) & (d2 > TH))
    rows.append((i, float(m.mean()), float(np.abs(b.mean() - a.mean()))))
rows.sort(key=lambda r: -r[1])
print(f"{n} frames {w}x{h}")
print("worst frames (flicker % of pixels, mean-brightness jump):")
for i, f, j in rows[:25]: print(f"  frame {i:5d}  t={i / 30:6.2f}s  flicker {f * 100:5.2f}%  jump {j:5.1f}")
per = {}
for i, f, j in rows: s = int(i / 30); per[s] = max(per.get(s, 0), f)
print("per second (max flicker %):", " ".join(f"{s}:{per[s] * 100:.1f}" for s in sorted(per)))
for i, f, _ in rows[:8]:
    a, b, c = F[i - 1], F[i], F[i + 1]; d1, d2 = b - a, c - b; m = ((d1 > TH) & (d2 < -TH)) | ((d1 < -TH) & (d2 > TH))
    img = np.stack([F[i]] * 3, -1).astype(np.uint8); img[m] = [255, 0, 255]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-i", "-", f"{od}/f{i:05d}.png"], input=img.tobytes())
json.dump(rows, open(f"{od}/rows.json", "w"))
