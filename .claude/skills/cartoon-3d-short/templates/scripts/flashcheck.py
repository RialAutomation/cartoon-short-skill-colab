# usage: python3 scripts/flashcheck.py <video.mp4>
# Frame-by-frame brightness check: flags blank frames (near-white / near-black / flat single colour) and sudden
# brightness jumps that are not explained by a camera cut. Exit 1 if anything fails.
import subprocess, sys, numpy as np
p = sys.argv[1]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vf", "scale=90:160", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
a = np.frombuffer(raw, np.uint8).reshape(-1, 160, 90, 3).astype(np.float32)
Y = (a @ np.array([0.2126, 0.7152, 0.0722])); m = Y.mean((1, 2)); sd = Y.std((1, 2))
bad = []
for i in range(len(m)):
    if m[i] > 225 or m[i] < 12 or sd[i] < 4: bad.append(f"frame {i} ({i/30:.2f}s): blank/flat (mean {m[i]:.0f}, sd {sd[i]:.1f})")
    if i and abs(m[i] - m[i - 1]) > 40: bad.append(f"frame {i} ({i/30:.2f}s): brightness jump {m[i-1]:.0f} -> {m[i]:.0f}")
    if 1 < i and (m[i] - m[i - 1]) * (m[i - 1] - m[i - 2]) < 0 and min(abs(m[i] - m[i - 1]), abs(m[i - 1] - m[i - 2])) > 20:
        bad.append(f"frame {i} ({i/30:.2f}s): flicker {m[i-2]:.0f} -> {m[i-1]:.0f} -> {m[i]:.0f}")
print(f"{len(m)} frames, mean luma {m.mean():.0f} (min {m.min():.0f} max {m.max():.0f}), largest frame-to-frame change {np.abs(np.diff(m)).max():.0f}")
print("\n".join(bad) if bad else "PASS: no blank frames, flashes or flicker")
sys.exit(1 if bad else 0)
