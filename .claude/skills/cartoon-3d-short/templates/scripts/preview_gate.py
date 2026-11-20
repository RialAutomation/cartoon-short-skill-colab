# PREVIEW GATE (user rule 2026-11-07): run on every rendered preview BEFORE it is sent to the user.
# Makes the evidence the self-review and the independent reviewer work from:
#   <out>/gate.txt              numbers + automatic FAILs (black/blank/white frames, loop seam, shimmer, length)
#   <out>/sheets/sheet_NN.png   contact sheets, one frame every 0.5 s, timestamp on each frame
#   <out>/shimmer/shimmer_NN.png  the worst shimmer moments with flickering pixels painted magenta
#   <out>/loop_seam.png         last frame next to frame 0 (must be identical)
# Usage: python scripts/preview_gate.py <video.mp4> <outdir> [voice.wav]
# Exit code 1 if any automatic check FAILs. Passing the gate is NOT approval: every sheet still has to be looked at
# (by you and by the independent reviewer) against QC_CHECKLIST.md.
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

vid, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else None
os.makedirs(f"{out}/sheets", exist_ok=True); os.makedirs(f"{out}/shimmer", exist_ok=True)
R, FAIL = [], []
run = lambda *a: subprocess.run(a, capture_output=True, text=True).stdout

dur = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vid))
R.append(f"duration {dur:.3f} s")
if voice:
    vd = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", voice))
    R.append(f"voice {vd:.3f} s")
    if abs(vd - dur) > 0.05: FAIL.append(f"video length {dur:.3f} s != voice {vd:.3f} s")

vw, vh = map(int, run("ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                      "-of", "csv=p=0", vid).strip().split(",")[:2])
W, H = (180, 320) if vh >= vw else (320, 180)   # vertical Short or wide 16:9
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo",
                      "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
n = len(F); fps = n / dur
G = F.astype(np.float32) @ np.array([0.2126, 0.7152, 0.0722], np.float32)
mean = G.mean((1, 2)); sd = G.std((1, 2))

# 1. black / white / blank frames
for i in range(n):
    if mean[i] < 12: FAIL.append(f"near-black frame {i} ({i/fps:.2f} s)")
    elif mean[i] > 240: FAIL.append(f"near-white frame {i} ({i/fps:.2f} s)")
    elif sd[i] < 4: FAIL.append(f"blank / flat frame {i} ({i/fps:.2f} s)")
# 2. brightness pops (flash) between neighbouring frames
for i in range(1, n):
    if abs(mean[i] - mean[i - 1]) > 35: FAIL.append(f"brightness jump {i-1}->{i} ({i/fps:.2f} s)")

# 3. loop seam: last frame must equal frame 0, and the motion must carry across the cut
seam = np.abs(G[-1] - G[0]).mean()
v_end = np.abs(G[-1] - G[-2]).mean(); v_start = np.abs(G[1] - G[0]).mean()
# the cut last->first should look like one more ordinary frame of motion (same size step as its neighbours)
lim = 1.6 * max(v_end, v_start) + 3
R.append(f"loop seam: |last - first| = {seam:.2f} levels vs normal frame step {v_end:.2f}/{v_start:.2f} (limit {lim:.1f})")
if seam > lim: FAIL.append(f"loop seam: the jump from the last frame to frame 0 ({seam:.1f}) is bigger than normal motion")
R.append(f"motion at the end {v_end:.2f}, at the start {v_start:.2f} (should be similar; ~0 at either end = an ease or a freeze)")
if min(v_end, v_start) < 0.3: FAIL.append("camera/motion stops at the start or end of the loop (ease-in/out or frozen frame)")
Image.fromarray(np.concatenate([F[-1], np.full((H, 6, 3), 255, np.uint8), F[0]], 1)).resize((W * 4 + 12, H * 2)).save(f"{out}/loop_seam.png")

# 4. shimmer / flicker: pixels that jump up then straight back (or down then back) within 3 frames
a = G[1:-1] - G[:-2]; b = G[2:] - G[1:-1]; c = np.abs(G[2:] - G[:-2])
M = (np.abs(a) > 20) & (np.abs(b) > 20) & (np.sign(a) != np.sign(b)) & (c < 8)
pf = M.mean((1, 2)) * 100
per_s = [pf[int(s * fps):int((s + 1) * fps)].mean() for s in range(int(dur))]
R.append("shimmer % per second: " + " ".join(f"{s}s:{v:.1f}" for s, v in enumerate(per_s)))
R.append(f"shimmer mean {pf.mean():.2f} % (our approved finals measure about 2.0-2.4 %; above 2.5 % or any second above 5 % "
         "= look at the magenta sheets and fix the shimmering surfaces)")
if pf.mean() > 2.5: FAIL.append(f"shimmer mean {pf.mean():.2f} % > 2.5 %")
worst = np.argsort(pf)[::-1]
picked = []
for i in worst:
    if all(abs(i - p) > fps for p in picked): picked.append(i)
    if len(picked) == 8: break
for k, i in enumerate(sorted(picked)):
    im = F[i + 1].copy(); im[M[i]] = [255, 0, 255]
    Image.fromarray(np.concatenate([F[i + 1], im], 1)).resize((W * 4, H * 2)).save(f"{out}/shimmer/shimmer_{k:02d}_{(i+1)/fps:05.2f}s.png")

# 5. contact sheets: one frame every 0.5 s, 6 x 4 per sheet, timestamp burned in (reviewer only)
step = max(1, int(round(fps / 2))); idx = list(range(0, n, step)) + [n - 1]
cw, ch = (240, 427) if vh >= vw else (427, 240)
cols, rows = (6, 4) if vh >= vw else (4, 6)
for s in range(0, len(idx), 24):
    sheet = Image.new("RGB", (cw * cols, ch * rows), "black")
    for j, i in enumerate(idx[s:s + 24]):
        fr = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{i/fps:.3f}", "-i", vid, "-frames:v", "1", "-vf",
                             f"scale={cw}:{ch}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        if len(fr) != cw * ch * 3: continue
        im = Image.frombytes("RGB", (cw, ch), fr); d = ImageDraw.Draw(im)
        d.rectangle([0, 0, 70, 18], fill="black"); d.text((4, 3), f"{i/fps:.1f}s", fill="yellow")
        sheet.paste(im, ((j % cols) * cw, (j // cols) * ch))
    sheet.save(f"{out}/sheets/sheet_{s//24:02d}.png")

txt = "\n".join(R) + "\n\n" + ("AUTOMATIC FAILS:\n- " + "\n- ".join(FAIL[:60]) if FAIL else "AUTOMATIC CHECKS: all pass") + \
      "\n\nNext: look at EVERY sheet in sheets/ and every image in shimmer/ against QC_CHECKLIST.md, then run the independent reviewer.\n"
open(f"{out}/gate.txt", "w").write(txt); print(txt)
sys.exit(1 if FAIL else 0)
