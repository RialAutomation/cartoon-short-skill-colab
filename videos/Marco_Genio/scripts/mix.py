# MARCO GENIO - final audio: voice + original piano music (CC0 Meta Piano samples) + CC0 sound effects (wyzowl/sfx-kit)
# + two small synthesized effects (crickets, rimshot). Output: audio/mix.wav (48 kHz stereo, -14 LUFS, true peak < -1 dB).
#   python3 scripts/mix.py [path/to/Meta-open-sound/systems/instruments/meta-piano/ogg]   (run from the video folder)
# The music STOPS dead on the two silences ("Tutti lo guardano in silenzio", "cala il silenzio") and hits a dramatic low
# chord on "Ma il peggio deve ancora arrivare"; a ta-da on "Sono disoccupato"; brighter for the laugh.
import json, math, os, shutil, subprocess, sys
import numpy as np, pyloudnorm as pyln

SR = 48000
DUR = 72.579
N = int(DUR * SR) + 1
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
LIB = os.path.join(ROOT, "audio", "lib")
PIANO_SRC = sys.argv[1] if len(sys.argv) > 1 else None
rng = np.random.default_rng(7)

def load(path, sr=SR):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(sr), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

def add(buf, x, t, gain=1.0, pan=0.0):
    i = int(round(t * SR)); x = x * gain
    if pan: x = x * np.array([math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)]) * math.sqrt(2)
    if i < 0: x = x[-i:]; i = 0
    if i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[i:j] += x[: j - i]

# ------------------------------------------------------------------ piano sampler
NAMES = ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"]
def note_name(m): return f"{NAMES[m % 12]}{m // 12 - 1}"        # midi 60 = C4
_cache = {}
def piano(m, vel):
    key = (m, vel)
    if key in _cache: return _cache[key]
    fn = f"INSPiano_Vel0{vel}_{note_name(m)}_01.ogg"
    local = os.path.join(LIB, "piano", fn)
    if not os.path.exists(local):
        if not PIANO_SRC: raise SystemExit(f"missing {fn}: pass the meta-piano/ogg folder")
        os.makedirs(os.path.dirname(local), exist_ok=True); shutil.copy(os.path.join(PIANO_SRC, fn), local)
    _cache[key] = load(local); return _cache[key]
def play(buf, m, t, dur, vel=2, gain=1.0, pan=0.0):
    s = piano(m, vel); n = min(len(s), int((dur + 0.12) * SR)); x = s[:n].copy()
    rel = int(0.12 * SR); x[-rel:] *= np.linspace(1, 0, rel)[:, None]          # damper release
    add(buf, x, t, gain * 10 ** (rng.normal(0, 1.2) / 20), pan)                  # +-1 dB jitter (no machine gun)

# ------------------------------------------------------------------ the tune: light swing in F, 112 bpm
BPM = 112; B = 60 / BPM; BAR = 4 * B
def M(n): return {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[n[0]] + (1 if "#" in n else -1 if "b" in n[1:] else 0) + 12 * (int(n[-1]) + 1)
# 8-bar loop: | F6 | D7 | Gm7 | C7 | Am7 | D7 | Gm7 C7 | F6 |   (rootless mid voicings, walking bass)
CHORDS = [["A3", "C4", "D4", "F4"], ["F#3", "A3", "C4", "D4"], ["F3", "A#3", "D4", "G4"], ["E3", "G3", "A#3", "D4"],
          ["E3", "G3", "A3", "C4"], ["F#3", "A3", "C4", "E4"], ["F3", "A#3", "D4", "G4"], ["A3", "C4", "D4", "F4"]]
WALK = [["F2", "A2", "C3", "C#3"], ["D2", "F#2", "A2", "A#2"], ["G2", "A#2", "D3", "C#3"], ["C2", "E2", "G2", "E2"],
        ["A1", "C2", "E2", "D#2"], ["D2", "F#2", "A2", "D2"], ["G2", "A#2", "C2", "E2"], ["F2", "C2", "F2", "E2"]]
PLINK = [["C5", "D5", "F5"], ["A5", "F5", "D5"], ["C6", "A5", "F5"], ["G5", "A5", "C6"]]
# play windows (music stops dead on the silences) + energy per window
WINDOWS = [(0.0, 32.85, "main"), (37.6, 51.1, "sneaky"), (53.85, 62.5, "main"), (63.0, DUR + 1, "bright")]
def window(t):
    for a, b, kind in WINDOWS:
        if a <= t < b: return kind
    return None

def music():
    buf = np.zeros((N, 2), np.float32)
    nbars = int(DUR / BAR) + 2
    for bar in range(nbars):
        t0 = bar * BAR; c = CHORDS[bar % 8]; w = WALK[bar % 8]
        for beat in range(4):                                                    # walking bass
            t = t0 + beat * B; k = window(t)
            if not k: continue
            if k == "sneaky" and beat % 2: continue                              # half-time staccato: tiptoeing
            play(buf, M(w[beat]), t, B * (0.45 if k == "sneaky" else 0.85), 2 if k != "bright" else 3, 0.95, -0.15)
        for beat, dur in ((1, 0.22), (3, 0.22)):                                 # comping on 2 and 4
            t = t0 + beat * B; k = window(t)
            if not k or (k == "sneaky" and beat == 1): continue
            v = 1 if k == "sneaky" else 2
            for i, n in enumerate(c): play(buf, M(n), t + i * 0.006, dur * B * 4, v, 0.42, 0.2)
        if bar % 2 == 1:                                                         # swing push on the "and" of 4
            t = t0 + 3 * B + 2 * B / 3; k = window(t)
            if k in ("main", "bright"):
                for i, n in enumerate(c): play(buf, M(n), t + i * 0.006, 0.18, 1, 0.32, 0.2)
        if (bar % 4 == 3) or (bar % 2 == 1 and window(t0) == "bright"):         # little high plinks at phrase ends
            p = PLINK[(bar // 2) % 4]
            for i, n in enumerate(p):
                t = t0 + 2 * B + i * (2 * B / 3); k = window(t)
                if k in ("main", "bright"): play(buf, M(n), t, 0.3, 1 if k == "main" else 2, 0.38, 0.35)
    # gate: hard stops (35 ms fade) at the window ends, quick fade-ins
    g = np.zeros(N, np.float32)
    for a, b, _ in WINDOWS:
        i, j = int(a * SR), min(N, int(b * SR)); g[i:j] = 1
        f = int(0.035 * SR)
        if j < N: g[j - f:j] *= np.linspace(1, 0, f)
    buf *= g[:, None]
    # "Ma il peggio deve ancora arrivare": low dramatic D minor stab, ringing
    for i, n in enumerate(["D1", "D2", "A2", "D3", "F3"]): play(buf, M(n), 35.28 + i * 0.004, 2.1, 4, 0.75)
    # "Sono disoccupato" -> ta-da: quick run up + F6 chord
    for i, n in enumerate(["C4", "F4", "A4"]): play(buf, M(n), 62.58 + i * 0.07, 0.12, 3, 0.55, 0.2)
    for i, n in enumerate(["F2", "C4", "F4", "A4", "D5"]): play(buf, M(n), 62.8 + i * 0.004, 0.9, 3, 0.6)
    return buf

# ------------------------------------------------------------------ synthesized bits (no CC0 recording available)
def crickets(t0, t1):
    out = np.zeros((int((t1 - t0) * SR), 2), np.float32); t = 0.05
    while t < t1 - t0 - 0.2:
        f = 4300 + rng.uniform(-120, 120); pan = rng.uniform(-0.6, 0.6)
        for k in range(3):                                                       # one chirp = 3 pulses
            n = int(0.016 * SR); x = np.sin(2 * np.pi * f * np.arange(n) / SR) * np.hanning(n)
            i = int((t + k * 0.03) * SR)
            if i + n < len(out): out[i:i + n] += np.stack([x * (1 - pan) / 2, x * (1 + pan) / 2], 1) * rng.uniform(0.5, 1.0)
        t += rng.uniform(0.38, 0.62)
    return out
def rimshot():                                                                   # ba-dum-tss
    def tom(f0):
        n = int(0.22 * SR); tt = np.arange(n) / SR; f = f0 * (1 + 0.6 * np.exp(-tt * 30))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 14); return np.stack([x, x], 1)
    n = int(0.9 * SR); noise = rng.normal(0, 1, n); hp = noise - np.convolve(noise, np.ones(6) / 6, "same")
    hp = hp * np.exp(-np.arange(n) / SR * 5.5); tss = np.stack([hp, hp * 0.9], 1) * 0.35
    out = np.zeros((int(1.3 * SR), 2), np.float32)
    add(out, tom(170), 0.0, 0.8); add(out, tom(120), 0.16, 0.8); add(out, tss, 0.34, 1.0)
    return out

# ------------------------------------------------------------------ effects, timed to the picture (story.ts cues)
def sfx():
    buf = np.zeros((N, 2), np.float32); L = lambda n: load(os.path.join(LIB, "sfx", n + ".wav"))
    # hook: each topic bubble pops out of Marco's head and whooshes past the lens (flights every 0.55 s, loop-periodic)
    for t0 in (-0.62, -0.1, 0.45, 1.0, 1.55):
        for t in (t0, t0 + DUR):
            if 0 <= t < DUR: add(buf, L("pop-small-bubble"), t, 0.5, -0.2)
            if 0 <= t + 0.8 < DUR: add(buf, L("whoosh-fast-soft"), t + 0.8, 0.35, 0.5 if int(t0 * 10) % 2 else -0.5)
    # thought bubbles popping in (story.ts BUBBLES)
    for t in (2.6, 9.45, 10.6, 11.62, 14.2, 16.35, 22.8, 30.65, 67.1, 69.25): add(buf, L("pop-medium-in"), t, 0.55)
    add(buf, L("whoosh-slow-soft"), 2.75, 0.3)                                    # the empty head: wind + tumbleweed
    add(buf, L("swish-soft"), 3.4, 0.25); add(buf, L("swish-soft"), 4.0, 0.2)
    add(buf, L("foley-glass-touch"), 5.2, 0.45, 0.3); add(buf, L("foley-glass-touch"), 5.45, 0.35, -0.3)   # dinner: glasses clink
    add(buf, L("whoosh-medium-soft"), 5.9, 0.3)                                   # camera crane up
    add(buf, L("shimmer-medium-sparkle"), 12.35, 0.45)                           # quantum physics atom
    add(buf, L("notification-failure-wobble"), 14.25, 0.5)                        # question marks
    add(buf, L("tone-ding-high"), 16.45, 0.45)                                    # Einstein bulb lights up
    add(buf, L("shimmer-long-soft"), 22.85, 0.35)                                 # the universe
    add(buf, L("data-progress-long"), 30.7, 0.45); add(buf, L("notification-success-soft"), 32.4, 0.5)   # "l'aggiornamento"
    add(buf, crickets(32.95, 35.15), 32.95, 0.16)                                 # everyone stares in silence
    add(buf, L("cinematic-drum-big"), 35.25, 0.32)                                 # "il peggio deve ancora arrivare"
    add(buf, L("foley-glass-slide"), 42.2, 0.4, -0.2); add(buf, L("foley-glass-touch"), 43.62, 0.4, -0.2)   # water glass up / down
    add(buf, L("click-snap-soft"), 44.1, 0.4); add(buf, L("click-snap-soft"), 45.0, 0.3)                 # glasses push
    add(buf, L("reverse-whoosh-short-soft"), 47.0, 0.3); add(buf, L("impact-medium-soft"), 47.5, 0.45)  # the guests' shock
    add(buf, crickets(51.2, 53.8), 51.2, 0.16)                                    # silence falls
    add(buf, rimshot(), 62.62, 0.16)                                              # "Sono disoccupato" ba-dum-tss
    add(buf, L("notification-success-pluck"), 67.15, 0.45)                        # genius bulb
    add(buf, L("digital-power-down"), 69.3, 0.4); add(buf, L("notification-failure-thud"), 69.5, 0.3)   # idiot bulb: fizzle
    return buf

# ------------------------------------------------------------------ mix
def main():
    meter = pyln.Meter(SR)
    voice = load(os.path.join(ROOT, "audio", "voice", "voice.wav"))[:N]; voice = np.pad(voice, ((0, N - len(voice)), (0, 0)))
    mus, fx = music(), sfx()
    lv = meter.integrated_loudness(voice)
    voice *= 10 ** ((-16 - lv) / 20)                                              # voice at -16 LUFS before the final pass
    mus *= 10 ** ((-30 - meter.integrated_loudness(mus)) / 20)                    # music bed ~14 LU under the voice
    fx *= 10 ** ((-24 - meter.integrated_loudness(fx)) / 20)                      # effects ~8 LU under the voice
    # duck the music ~3 dB under speech (50 ms envelope)
    env = np.sqrt(np.convolve(voice[:, 0] ** 2, np.ones(2400) / 2400, "same")); speak = (env > 10 ** (-40 / 20)).astype(np.float32)
    speak = np.convolve(speak, np.ones(4800) / 4800, "same"); mus *= (1 - 0.3 * speak)[:, None]
    mix = voice + mus + fx
    out = os.path.join(ROOT, "audio", "mix_pre.wav"); stems = os.path.join(ROOT, "audio", "stems"); os.makedirs(stems, exist_ok=True)
    for name, x in (("mix_pre", mix), ("stems/music", mus), ("stems/sfx", fx)):
        p = os.path.join(ROOT, "audio", name + ".wav"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", p], input=np.clip(x, -1, 1).astype(np.float32).tobytes(), check=True)
    final = os.path.join(ROOT, "audio", "mix.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true", "-ar", str(SR), "-c:a", "pcm_s16le", final], check=True)
    os.remove(out)
    f = load(final); print("mix.wav", f"{len(f) / SR:.2f}s", f"{meter.integrated_loudness(f):.1f} LUFS", f"peak {20 * np.log10(np.abs(f).max()):.1f} dBFS")
    print("piano notes used:", len(_cache))

if __name__ == "__main__":
    main()
