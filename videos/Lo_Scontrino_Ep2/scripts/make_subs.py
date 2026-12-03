#!/usr/bin/env python3
"""Word-by-word subtitles (user request 2026-12-03) -> out/subs.ass, burned in by scripts/add_subs.sh.

  python3 scripts/make_subs.py            (from videos/Lo_Scontrino)

Timings: audio/voice/words.json (exact, from the speech aligner on the pod) or, if missing,
audio/voice/words_energy.json (from the voice's loudness, made here).
Look: Inter ExtraBold, white with a thick black outline, short groups of up to 3 words in the lower third.
Each word appears the moment it is spoken (the word being said is yellow); the group's later words are
already laid out but invisible, so nothing jumps. Mamma's phone line is pink italic. Numbers as digits.
"""
import json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
os.chdir(ROOT)
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from align_words import tokens

W, H = 1440, 2560
Y = 1880                     # baseline area of the subtitle (73 % down: above the app buttons at the bottom)
SIZE = 136
LEAD = 0.03                  # show a word this much before its sound starts (feels exactly on time)
NUM = {"millecento": "1.100", "ottantasei": "86", "duecentoquaranta": "240", "sette": "7", "tremilaquattrocento": "3.400",
       "tre": "3", "sessantatré": "63", "undici": "11", "cinquantadue": "52", "quattordici": "14", "diciannove": "19",
       "diciotto": "18", "quattro": "4", "zero": "0"}
MAMMA_LINE = "Ehi. Mi manchi, scemo."   # Ep. 2: his voice message gets the special colour (light blue italic)
WHITE, YELLOW, PINK, PINK_HI = "&H00FFFFFF&", "&H004DD8FF&", "&H00F2D8A8&", "&H00FFF0D6&"


def ts(t):
    t = max(t, 0)
    h, m = int(t // 3600), int(t % 3600 // 60)
    return f"{h}:{m:02d}:{t % 60:05.2f}"


def build_groups():
    """The words (with display text "d") and their on-screen groups; shared with make_srt.py."""
    src = "audio/voice/words.json" if os.path.exists("audio/voice/words.json") else "audio/voice/words_energy.json"
    words = json.load(open(src))
    L = json.load(open("audio/voice/lines.json"))
    L = L if isinstance(L, list) else L["lines"]
    # punctuation per word, from the script text
    for li, ln in enumerate(L):
        tk = tokens(ln["t"])
        ws = [w for w in words if w["line"] == li]
        assert len(tk) == len(ws), (li, ln["t"])
        for w, t in zip(ws, tk):
            w["brk"] = t["brk"]
            w["q"] = t["w"].endswith("?") or ln["t"].rstrip().endswith("?") and t is tk[-1]
            w["mamma"] = ln["t"].strip().strip('"') == MAMMA_LINE and li == len(L) - 2
    for i, w in enumerate(words):
        key = w["w"].lower().rstrip(".,:;!?")
        w["d"] = (NUM[key] + w["w"][len(key):]) if key in NUM else w["w"]
        if w.get("q") and not w["d"].endswith("?"):
            w["d"] += "?"
    # groups: up to 3 words / 15 characters, never across a pause or a punctuation mark
    groups, cur = [], []
    for i, w in enumerate(words):
        if cur and (len(cur) == 3 or len(" ".join(x["d"] for x in cur + [w])) > 15 or w["line"] != cur[-1]["line"]):
            groups.append(cur); cur = []
        cur.append(w)
        if w["brk"]:
            groups.append(cur); cur = []
    if cur:
        groups.append(cur)
    return words, groups, src


def main():
    words, groups, src = build_groups()
    ev = []
    for gi, g in enumerate(groups):
        nxt = groups[gi + 1][0]["s"] - LEAD if gi + 1 < len(groups) else 99
        g_end = min(g[-1]["e"] + 0.45, nxt)
        for k, w in enumerate(g):
            s = w["s"] - LEAD
            e = (g[k + 1]["s"] - LEAD) if k + 1 < len(g) else g_end
            parts = []
            for j, x in enumerate(g):
                if x["mamma"]:
                    col = PINK_HI if j == k else PINK
                    tag = "{\\i1\\alpha&H00&\\c" + col + "}" if j <= k else "{\\i1\\alpha&HFF&}"
                else:
                    col = YELLOW if j == k else WHITE
                    tag = "{\\alpha&H00&\\c" + col + "}" if j <= k else "{\\alpha&HFF&}"
                parts.append(tag + x["d"].replace("{", "(").replace("}", ")"))
            ev.append(f"Dialogue: 0,{ts(s)},{ts(e)},Sub,,0,0,0,,{{\\pos({W // 2},{Y})}}" + " \\h".join(parts))
        # after the last word: the whole group stays, all white, until it clears
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Inter ExtraBold,{SIZE},&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,0,0,0,0,100,100,0,0,1,11,5,2,50,50,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    os.makedirs("out", exist_ok=True)
    open("out/subs.ass", "w", encoding="utf-8").write(head + "\n".join(ev) + "\n")
    print(f"{len(words)} words in {len(groups)} groups -> out/subs.ass  (timings from {src})")


if __name__ == "__main__":
    main()
