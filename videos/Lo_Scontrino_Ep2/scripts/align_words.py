#!/usr/bin/env python3
"""Word-by-word timings for the subtitles, from the voice itself (no speech model needed).

  python3 scripts/align_words.py [--plots DIR]      (from videos/Lo_Scontrino)

How: each phrase in audio/voice/lines.json is known text with a known start/end. Inside a phrase the pauses at commas /
colons are found in the sound, then the syllable peaks of the voice are found and matched to the syllables of the
words (Italian: one vowel group = one syllable). A word starts in the dip just before its first syllable peak.
Writes audio/voice/words_energy.json (fallback; the pod replaces it with exact timings in words.json): [{"w": word as spoken, "s": start, "e": end, "line": i}].
"""
import json, os, re, subprocess, sys
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
os.chdir(ROOT)
SR, HOP = 16000, 160  # 10 ms frames
V = "aeiouàèéìíòóùú"


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-map", "0:a:0", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def syllables(w):
    w = w.lower()
    w = re.sub(r"(?<=[cg])i(?=[aeouàèòù])", "", w)          # gia, cia, gio -> one vowel
    w = re.sub(r"(?<=q)u(?=[aeioàèìò])", "", w)              # qua, que
    groups = re.findall(f"[{V}]+", w)
    n = 0
    for g in groups:
        n += 1
        n += len(re.findall(r"[aeo](?=[aeo])", g))           # hiatus: ae, ea, eo, oa ...
    return max(n, 1)


def env_db(x):
    n = len(x) // HOP
    fr = np.lib.stride_tricks.sliding_window_view(np.pad(x, (200, 200)), 400)[::HOP][:n]
    spec = np.abs(np.fft.rfft(fr * np.hanning(400), axis=1)) ** 2
    f = np.fft.rfftfreq(400, 1 / SR)
    band = spec[:, (f > 250) & (f < 3500)].sum(1)
    e = 10 * np.log10(band + 1e-10)
    k = np.ones(3) / 3
    return np.convolve(e, k, mode="same")


def peaks(e, lo, hi, floor, mind=8, prom=2.5):
    idx = []
    for i in range(lo + 1, hi - 1):
        if e[i] < floor or e[i] < e[i - 1] or e[i] < e[i + 1]:
            continue
        l = e[max(lo, i - 15): i].min() if i > lo else e[i]
        r = e[i + 1: min(hi, i + 16)].min() if i + 1 < hi else e[i]
        if e[i] - max(l, r) < prom:
            continue
        if idx and i - idx[-1] < mind:
            if e[i] > e[idx[-1]]:
                idx[-1] = i
            continue
        idx.append(i)
    return idx


def tokens(t):
    out = []
    for raw in t.split():
        w = raw.strip("\"'“”‘’«»")
        brk = bool(re.search(r"[,:;.?!]$", w.rstrip("\"'“”’")))
        w = re.sub(r"[,:;.?!\"'“”’]+$", "", w)
        if w:
            out.append({"w": w, "brk": brk, "syl": syllables(w)})
    return out


def align_segment(e, a, b, toks, floor):
    """frames a..b hold toks (continuous speech). Return start/end frame per word."""
    nuc = peaks(e, a, b, floor)
    need = sum(t["syl"] for t in toks)
    # syllable clock: fraction of the syllables said -> time, through the syllable peaks that were found
    if len(nuc) >= 2:
        fx = [0.0] + [(k + 0.5) / len(nuc) for k in range(len(nuc))] + [1.0]
        fy = [a] + nuc + [b]
    else:
        fx, fy = [0.0, 1.0], [a, b]
    starts, acc = [a], 0
    for t in toks[:-1]:
        acc += t["syl"]
        if len(nuc) == need:      # one peak per syllable: the boundary is the dip between the two peaks
            lo_, hi_ = nuc[acc - 1], nuc[acc]
        else:
            g = int(round(np.interp(acc / need, fx, fy)))
            lo_, hi_ = g - 7, g + 7
        lo_ = max(lo_, starts[-1] + 3 * max(1, toks[len(starts) - 1]["syl"]))
        hi_ = min(hi_, b - 3)
        dip = lo_ + int(np.argmin(e[lo_:hi_ + 1])) if hi_ > lo_ else lo_
        starts.append(dip)
    ends = starts[1:] + [b]
    return list(zip(starts, ends))


def split_by_pauses(a, b, groups, gaps):
    """Choose which pauses are the commas/colons: every piece must have a normal speaking speed,
    long silences should be at punctuation, full stops should get a pause. Tries every combination."""
    syl = [sum(t["syl"] for t in g) for g in groups]
    nb = len(groups) - 1
    long_gaps = sum(q - p for p, q in gaps if q - p >= 15)
    rate0 = sum(syl) / max((b - a - long_gaps) / 100, 0.3)
    best = (1e9, None)

    def cost(choice):
        c, start, acc = 0.0, a, 0
        usedg = set(k for k in choice if k is not None)
        for gi in range(nb + 1):
            acc += syl[gi]
            k = choice[gi] if gi < nb else "end"
            if k is None:
                c += 0.6
                continue
            end = b if k == "end" else gaps[k][0]
            dur = max((end - start) / 100, 0.05)
            c += (np.log((acc / dur) / rate0)) ** 2 * 2
            acc = 0
            if k != "end":
                start = gaps[k][1]
        for k, (p, q) in enumerate(gaps):
            if k not in usedg and q - p >= 14:
                c += (q - p - 10) / 10
        return c

    def rec(gi, last, choice):
        nonlocal best
        if gi == nb:
            c = cost(choice)
            if c < best[0]:
                best = (c, list(choice))
            return
        rec(gi + 1, last, choice + [None])
        for k in range(last + 1, len(gaps)):
            rec(gi + 1, k, choice + [k])

    rec(0, -1, [])
    choice = best[1]
    segs, start, cur = [], a, []
    for gi in range(nb + 1):
        cur = cur + groups[gi]
        k = choice[gi] if gi < nb else "end"
        if k is None:
            continue
        end = b if k == "end" else gaps[k][0]
        segs.append((start, end, cur)); cur = []
        if k != "end":
            start = gaps[k][1]
    return segs


def main():
    plots = sys.argv[sys.argv.index("--plots") + 1] if "--plots" in sys.argv else None
    x = load("audio/voice/voice.wav")
    e = env_db(x)
    L = json.load(open("audio/voice/lines.json"))
    L = L if isinstance(L, list) else L["lines"]
    out = []
    for li, ln in enumerate(L):
        a0, b0 = int(ln["a"] * 100), int(ln["b"] * 100)
        pk = e[a0:b0 + 1].max()
        floor = pk - 32
        # exact phrase edges: first/last frame above floor near the given times
        a = a0 - 20 + int(np.argmax(e[max(a0 - 20, 0):a0 + 40] > floor))
        tail = e[b0 - 40:b0 + 20] > floor
        b = b0 - 40 + (len(tail) - 1 - int(np.argmax(tail[::-1])))
        toks = tokens(ln["t"])
        # pauses inside the phrase (>= 110 ms under the floor + 6 dB)
        quiet = e[a:b] < floor + 6
        gaps, i = [], 0
        while i < len(quiet):
            if quiet[i]:
                j = i
                while j < len(quiet) and quiet[j]:
                    j += 1
                if j - i >= 11:
                    gaps.append((a + i, a + j))
                i = j
            else:
                i += 1
        groups, cur = [], []
        for t in toks:
            cur.append(t)
            if t["brk"]:
                groups.append(cur); cur = []
        if cur:
            groups.append(cur)
        segs = split_by_pauses(a, b, groups, gaps)
        for sa, sb, g in segs:
            for t, (s, en) in zip(g, align_segment(e, sa, sb, g, floor)):
                out.append({"w": t["w"], "s": round(max(s, 0) / 100, 2), "e": round(en / 100, 2), "line": li})
        if plots:
            plot(e, a, b, [o for o in out if o["line"] == li], gaps, os.path.join(plots, f"line_{li:02d}.png"), floor)
    json.dump(out, open("audio/voice/words_energy.json", "w"), ensure_ascii=False, indent=0)
    print(f"{len(out)} words -> audio/voice/words_energy.json")


def plot(e, a, b, words, gaps, path, floor):
    from PIL import Image, ImageDraw
    pad = 30
    lo, hi = max(a - pad, 0), min(b + pad, len(e))
    W, H = (hi - lo) * 4, 260
    im = Image.new("RGB", (W, H), "white"); d = ImageDraw.Draw(im)
    top = e[lo:hi].max()
    y = lambda v: int(40 + (top - v) / 50 * (H - 60))
    pts = [((i - lo) * 4, y(e[i])) for i in range(lo, hi)]
    d.line(pts, fill="black", width=2)
    d.line([(0, y(floor)), (W, y(floor))], fill="#bbb")
    for p, q in gaps:
        d.rectangle([(p - lo) * 4, H - 12, (q - lo) * 4, H - 4], fill="#9cf")
    for k, w in enumerate(words):
        sx = int((w["s"] * 100 - lo) * 4)
        d.line([(sx, 0), (sx, H)], fill="red", width=1)
        d.text((sx + 2, 4 + 12 * (k % 2)), w["w"], fill="red")
    im.save(path)


if __name__ == "__main__":
    main()
