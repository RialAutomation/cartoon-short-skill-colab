#!/usr/bin/env python3
"""Ep. 2 voice track: the user's narrator recording as delivered + the series' twist pauses (same as Ep. 1) + the
friend's voice message with a phone sound.   python3 scripts/build_voice.py   -> audio/voice/voice.wav, lines.json

Ep. 1 signature (audio/voice/lines.json there): 1.46 s of silence between "Totale da pagare: zero." and
"Tranne una cosa." (0.79 s long; here 0.80 s), then a pause for the phone, then the other voice.
"""
import json, subprocess
import numpy as np

SR = 48000
RAW = json.load(open("audio/voice/raw_lines.json"))  # phrase times in the raw narrator file (scripts/align_full.py)


def load(path, af=None):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-map", "0:a:0", "-vn"] + (["-af", af] if af else []) + \
          ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, check=True, capture_output=True).stdout, np.float32).copy()


def cut(x, a, b):
    y = x[int(a * SR): int(b * SR)].copy()
    f = int(0.01 * SR)
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y


def sil(s):
    return np.zeros(int(s * SR), np.float32)


def rms_speech(x):
    w = SR // 20; n = len(x) // w
    e = np.sqrt(np.mean(x[: n * w].reshape(n, w) ** 2, axis=1) + 1e-12)
    return np.sqrt(np.mean(e[e > e.max() * 10 ** (-30 / 20)] ** 2))


nar = load("audio/voice/narratore_originale.mp3")
# phone voice message: band-limited like a phone speaker, a little compressed
friend = load("audio/voice/amico_originale.mp3",
              "highpass=f=320,lowpass=f=3400,acompressor=threshold=0.2:ratio=3:attack=5:release=80,equalizer=f=1800:t=q:w=1:g=3,alimiter=limit=0.3:level=false")
friend *= rms_speech(nar) * 10 ** (-2 / 20) / rms_speech(friend)  # 2 dB under the narrator
friend *= min(1.0, 10 ** (-3 / 20) / np.abs(friend).max())  # never above -3 dB peak (it clipped at 0 dB)
fr_start = np.where(np.abs(friend) > 0.02)[0][0] / SR
fr_end = np.where(np.abs(friend) > 0.02)[0][-1] / SR
friend = cut(friend, max(fr_start - 0.03, 0), min(fr_end + 0.12, len(friend) / SR))

T = {l["t"]: l for l in RAW}
tot, tranne, last = T["Totale da pagare: zero."], T["Tranne una cosa."], T["Quanto tempo è che non lo senti?"]
parts, lines, t = [], [], 0.0


def add(x):
    global t
    parts.append(x); t += len(x) / SR


# 1) everything up to the end of "Totale da pagare: zero." exactly as recorded
add(cut(nar, 0, tot["b"] + 0.06))
shift = 0.0
for l in RAW:
    if l["b"] <= tot["b"] + 0.01:
        lines.append({"a": l["a"], "b": l["b"], "t": l["t"]})
# 2) the series pause, then "Tranne una cosa."
add(sil(1.46 - 0.06 - 0.05))
a = t + 0.05; add(cut(nar, tranne["a"] - 0.05, tranne["b"] + 0.08))
lines.append({"a": round(a, 3), "b": round(a + tranne["b"] - tranne["a"], 3), "t": tranne["t"]})
# 3) phone: pick it up, scroll to the bottom, blue dot, play -> the friend's 7-second voice message
add(sil(2.6))
a = t + 0.03; add(friend)
lines.append({"a": round(a, 3), "b": round(t - 0.12, 3), "t": "Ehi. Mi manchi, scemo.", "who": "amico (vocale, effetto telefono)"})
# 4) the closing question, then a short tail for the record-wave + cut to black
add(sil(0.8))
a = t + 0.05; add(cut(nar, last["a"] - 0.05, last["b"] + 0.1))
lines.append({"a": round(a, 3), "b": round(a + last["b"] - last["a"], 3), "t": last["t"]})
add(sil(0.45))

v = np.concatenate(parts)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le",
                "audio/voice/voice.wav"], input=v.astype(np.float32).tobytes(), check=True)
json.dump(lines, open("audio/voice/lines.json", "w"), ensure_ascii=False, indent=1)
print(f"voice.wav {len(v) / SR:.2f} s, {len(lines)} lines")
for l in lines[-4:]:
    print(l)
