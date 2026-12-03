#!/usr/bin/env python3
"""Final level for the audio, so the voice never clips (user note 2026-12-03: "la voce è molto alta e clippa").

  python3 scripts/master_audio.py in.wav out.wav [LUFS] [TRUE_PEAK]     defaults -20 LUFS, -2 dBTP

Gain to the target loudness, a gentle compressor (2:1 above -12 dBFS) to calm the loudest syllables, then a limiter 1 dB under the
true-peak ceiling, so the AAC/MP4 encoding has room and nothing distorts. Repeated until the loudness lands on target.
-20 LUFS: the voice was -18.9 LUFS with peaks at -0.5 dBFS and the user found it too loud + clipping.
"""
import json, re, subprocess, sys

SR = 48000


def measure(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    s = r[r.rindex("Summary:"):]
    I = float(re.search(r"I:\s+(-?[\d.]+|-inf)", s).group(1))
    P = float(re.search(r"True peak:\s+Peak:\s+(-?[\d.]+|-inf)", s).group(1))
    return I, P


def _latency_ok():
    h = subprocess.run(["ffmpeg", "-hide_banner", "-h", "filter=alimiter"], capture_output=True, text=True).stdout
    return "latency" in h


def _run(src, dst, gain, tp):
    lim = 10 ** ((tp - 1.0) / 20)
    chain = (f"volume={gain:.2f}dB,"
             "acompressor=threshold=0.25:ratio=2:attack=10:release=150:knee=4:makeup=1,"
             f"alimiter=limit={lim:.4f}:attack=2:release=60:level=false" + (":latency=true" if _latency_ok() else ""))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", chain, "-ar", str(SR), "-c:a", "pcm_s24le", dst], check=True)


def master(src, dst, target=-20.0, tp=-2.0):
    I0, P0 = measure(src)
    g = target - I0
    _run(src, dst, g, tp)
    for _ in range(2):
        I1, _ = measure(dst)
        if abs(target - I1) < 0.3:
            break
        g += target - I1
        _run(src, dst, g, tp)
    I2, P2 = measure(dst)
    if P2 > tp:  # safety: pull everything down if a peak still pokes over
        tmp = dst + ".tmp.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", dst, "-af", f"volume={tp - P2 - 0.1:.2f}dB", "-c:a", "pcm_s24le", tmp], check=True)
        subprocess.run(["mv", tmp, dst], check=True)
        I2, P2 = measure(dst)
    return (I0, P0), (I2, P2)


if __name__ == "__main__":
    a = sys.argv[1:]
    target = float(a[2]) if len(a) > 2 else -20.0
    tp = float(a[3]) if len(a) > 3 else -2.0
    (I0, P0), (I2, P2) = master(a[0], a[1], target, tp)
    print(f"before: {I0:.1f} LUFS, true peak {P0:.1f} dBTP  ->  after: {I2:.1f} LUFS, true peak {P2:.1f} dBTP")
