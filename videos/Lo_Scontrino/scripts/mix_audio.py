#!/usr/bin/env python3
"""Mix voice + sound effects + background music for "Lo scontrino - Ep. 1".

  python3 scripts/mix_audio.py                     (run from videos/Lo_Scontrino)

Reads
  audio/voice/voice.wav           the finished voice (66.25 s, phone effect already on Mamma's line)
  audio/sfx_cues.json             when each effect plays (t), how long at most (max), hit or bed
  audio/sfx/<id>.mp3|wav|ogg|m4a  one real recorded sound per cue id (Mixkit / Pixabay, commercial OK)
  audio/sfx/LICENSES.csv          id,file,source_url,license   (one row per downloaded file)
  audio/music/music.mp3|wav|...   soft piano, no vocals
  out/Lo_Scontrino_video.mp4      the silent render (from render_runpod.sh)

Levels (user rule 2026-12-03: effects at -12 dB)
  hit effects   peak -12 dB under the voice peak    (SFX_DB=-12 to change)
  bed effects   another 12 dB lower (room tone, birds, clock, fridge ...)
  music         about 18 dB under the voice, 4 dB lower again while the voice speaks
  whole mix     then lifted together to -14 LUFS, true peak -1 dB (the balance above does not change)

Writes
  out/mix.wav, out/Lo_Scontrino_Ep1_1440x2560_mix.mp4 and out/mix_report.txt
"""
import csv, glob, json, os, subprocess, sys
import numpy as np

SR = 48000
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
os.chdir(ROOT)
SFX_DIR = os.environ.get("SFX_DIR", "audio/sfx")
MUSIC = os.environ.get("MUSIC", "")
VIDEO = os.environ.get("VIDEO", "out/Lo_Scontrino_video.mp4")
OUT = os.environ.get("OUT", "out/Lo_Scontrino_Ep1_1440x2560_mix.mp4")
SFX_DB = float(os.environ.get("SFX_DB", "-12"))
BED_DB = SFX_DB - 12
MUSIC_UNDER = float(os.environ.get("MUSIC_UNDER", "18"))  # dB under the voice (RMS while speaking)
DUCK_DB = float(os.environ.get("DUCK_DB", "4"))
EXTS = (".mp3", ".wav", ".ogg", ".m4a", ".flac", ".aac")
report = []


def log(s):
    print(s)
    report.append(s)


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def db(x):
    return 20 * np.log10(max(float(x), 1e-9))


def find(folder, stem):
    for e in EXTS:
        p = os.path.join(folder, stem + e)
        if os.path.exists(p):
            return p
    return None


def fade(x, fin, fout):
    n = len(x)
    a, b = min(int(fin * SR), n), min(int(fout * SR), n)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[n - b:] *= np.linspace(1, 0, b)[:, None]
    return x


def rms_env(mono, win):
    n = len(mono) // win
    return np.sqrt(np.mean(mono[: n * win].reshape(n, win) ** 2, axis=1) + 1e-12)


voice = load("audio/voice/voice.wav")
N = len(voice)
vpeak = np.abs(voice).max()
vmono = voice.mean(axis=1)
win = SR // 20  # 50 ms
venv = rms_env(vmono, win)
speaking = venv > venv.max() * 10 ** (-30 / 20)
vrms = np.sqrt(np.mean(venv[speaking] ** 2))
log(f"voice: {N / SR:.2f} s, peak {db(vpeak):.1f} dBFS, speech RMS {db(vrms):.1f} dBFS")

mix = voice.copy()
cues = json.load(open("audio/sfx_cues.json"))["cues"]
missing, used = [], []
for c in cues:
    p = find(SFX_DIR, c["id"])
    if not p:
        missing.append(c["id"])
        continue
    x = load(p)
    if c["kind"] == "hit":  # cut silence at the start so the hit lands on its second
        loud = np.where(np.abs(x).max(axis=1) > 10 ** (-40 / 20) * max(np.abs(x).max(), 1e-9))[0]
        if len(loud): x = x[max(loud[0] - int(0.005 * SR), 0):]
    x = x[: int(c["max"] * SR)]
    if c["kind"] == "bed" and len(x) < int(c["max"] * SR) and len(x) > SR // 2:  # loop short beds
        x = np.tile(x, (int(c["max"] * SR) // len(x) + 1, 1))[: int(c["max"] * SR)]
    x = fade(x, 0.005 if c["kind"] == "hit" else 0.4, 0.12 if c["kind"] == "hit" else 0.6)
    pk = np.abs(x).max()
    if pk < 1e-6:
        log(f"  {c['id']}: file is silent, skipped ({p})")
        missing.append(c["id"])
        continue
    target = vpeak * 10 ** ((SFX_DB if c["kind"] == "hit" else BED_DB) / 20)
    x *= target / pk
    s = int(c["t"] * SR)
    e = min(s + len(x), N)
    mix[s:e] += x[: e - s]
    used.append(c["id"])
    log(f"  {c['t']:6.2f}s  {c['id']:<14} {c['kind']:<4} {(SFX_DB if c['kind'] == 'hit' else BED_DB):+.0f} dB vs voice  <- {os.path.basename(p)}")

music = MUSIC or next((p for p in (find("audio/music", "music"),) if p), None)
if music and os.path.exists(music):
    m = load(music)
    if len(m) < N:
        log(f"  music is {len(m) / SR:.1f} s, looping it with a 2 s crossfade")
        xf = 2 * SR
        while len(m) < N + xf:
            r = np.linspace(0, 1, xf)[:, None]
            m = np.concatenate([m[:-xf], m[-xf:] * (1 - r) + m[:xf] * r, m[xf:]])
    m = m[:N]
    mrms = np.sqrt(np.mean(rms_env(m.mean(axis=1), win) ** 2))
    m *= (vrms * 10 ** (-MUSIC_UNDER / 20)) / max(mrms, 1e-9)
    # duck under the voice: 80 ms down, 400 ms back up
    g = np.where(speaking, 10 ** (-DUCK_DB / 20), 1.0)
    sm = np.empty_like(g); cur = 1.0
    for i, v in enumerate(g):
        k = 0.47 if v < cur else 0.12
        cur += (v - cur) * k
        sm[i] = cur
    gain = np.interp(np.arange(N), np.arange(len(sm)) * win + win / 2, sm)
    m *= gain[:, None]
    m = fade(m, 1.5, 2.5)
    mix += m
    log(f"music: {music}, {MUSIC_UNDER:.0f} dB under the voice, ducked {DUCK_DB:.0f} dB while speaking")
else:
    log("music: NOT FOUND (put it in audio/music/music.mp3)")

os.makedirs("out", exist_ok=True)
tmp = "out/mix_pre.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", tmp],
               input=mix.astype(np.float32).tobytes(), check=True)
# two-pass loudnorm to -14 LUFS / -1 dBTP, linear so the balance stays the same
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1:LRA=20:print_format=json", "-f", "null", "-"],
                   capture_output=True, text=True).stderr
j = json.loads(r[r.rindex("{"): r.rindex("}") + 1])
af = (f"loudnorm=I=-14:TP=-1:LRA=20:linear=true:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
      f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", af, "-ar", str(SR), "-c:a", "pcm_s24le", "out/mix.wav"], check=True)
os.remove(tmp)
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", "out/mix.wav", "-af", "ebur128=peak=true", "-f", "null", "-"],
                   capture_output=True, text=True).stderr
summ = r[r.rindex("Summary:"):]
I = [l for l in summ.splitlines() if l.strip().startswith("I:")][0].split()[1]
P = [l for l in summ.splitlines() if l.strip().startswith("Peak:")][0].split()[1]
log(f"final mix: {I} LUFS, true peak {P} dBFS  (target -14 LUFS, peak <= -1)")

if os.path.exists(VIDEO):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", VIDEO, "-i", "out/mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "256k", "-ar", str(SR), "-shortest", "-movflags", "+faststart", OUT], check=True)
    log(f"video with sound: {OUT}")
else:
    log(f"no video at {VIDEO}: only out/mix.wav was written")

lic = {}
if os.path.exists(os.path.join(SFX_DIR, "LICENSES.csv")):
    for row in csv.DictReader(open(os.path.join(SFX_DIR, "LICENSES.csv"))):
        lic[(row.get("id") or "").strip()] = row
nolic = [u for u in used if u not in lic]
if music and os.path.exists(music) and "music" not in lic: nolic.append("music")
log(f"effects placed: {len(used)}/{len(cues)}")
if missing: log("MISSING effects (no file): " + ", ".join(missing))
if nolic: log("NO LICENSE ROW in audio/sfx/LICENSES.csv for: " + ", ".join(nolic))
open("out/mix_report.txt", "w").write("\n".join(report) + "\n")
sys.exit(1 if (missing or nolic) and os.environ.get("STRICT") else 0)
