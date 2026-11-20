# usage: python3 scripts/stats.py <image|video> ...  -> the Style target 4 colour numbers (captions band excluded)
import sys, subprocess, numpy as np
from PIL import Image
def frames(p):
    if p.endswith((".mp4", ".mov")):
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", p, "-vf", "fps=3,scale=268:464", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        return np.frombuffer(raw, np.uint8).reshape(-1, 464, 268, 3).astype(np.float32) / 255
    return (np.asarray(Image.open(p).convert("RGB").resize((268, 464)), np.float32) / 255)[None]
print("target      luma p5 0.10 p50 0.34 p95 0.79 | sat p50 0.53 | deep<0.1  5.7% | warm lit 0.25 shadow 0.11")
for p in sys.argv[1:]:
    a = frames(p); px = np.concatenate([a[:, :270], a[:, 360:]], 1).reshape(-1, 3)
    Y = px @ np.array([.2126, .7152, .0722]); mx = px.max(1); mn = px.min(1); sat = (mx - mn) / np.maximum(mx, 1e-6)
    lit = Y > np.percentile(Y, 70); sh = Y < np.percentile(Y, 30)
    print(f"{p[-28:]:28s} luma p5 {np.percentile(Y,5):.2f} p50 {np.percentile(Y,50):.2f} p95 {np.percentile(Y,95):.2f} | sat p50 {np.percentile(sat,50):.2f} | deep<0.1 {100*(Y<0.1).mean():4.1f}% | warm lit {(px[lit,0]-px[lit,2]).mean():.2f} shadow {(px[sh,0]-px[sh,2]).mean():.2f}")
