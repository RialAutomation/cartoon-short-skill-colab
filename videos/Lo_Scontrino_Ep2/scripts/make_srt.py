#!/usr/bin/env python3
"""Subtitles as .srt for Premiere (user request 2026-12-03: they style the captions themselves).

  python3 scripts/make_srt.py            (from videos/Lo_Scontrino)

Same exact word timings and same short groups as the burned-in version (make_subs.py), two files:
  subs/Lo_Scontrino_Ep2_parola_per_parola.srt   the group grows one word at a time ("È" -> "È intestato" -> ...)
  subs/Lo_Scontrino_Ep2_una_parola.srt          only the word being spoken, one at a time
"""
import os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from make_subs import build_groups, LEAD  # noqa: E402  (make_subs chdirs to ROOT)

END = 72.53  # length of the film: the last subtitle must not run past it


def ts(t):
    ms = int(round(max(t, 0) * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def write(path, items):
    with open(path, "w", encoding="utf-8") as f:  # plain UTF-8 (no BOM), CRLF-free: Premiere reads it fine
        for i, (s, e, txt) in enumerate(items, 1):
            f.write(f"{i}\n{ts(s)} --> {ts(e)}\n{txt}\n\n")


def main():
    words, groups, src = build_groups()
    grow, one = [], []
    for gi, g in enumerate(groups):
        nxt = groups[gi + 1][0]["s"] - LEAD if gi + 1 < len(groups) else 99
        g_end = min(g[-1]["e"] + 0.45, nxt)
        for k, w in enumerate(g):
            s = w["s"] - LEAD
            e = min((g[k + 1]["s"] - LEAD) if k + 1 < len(g) else g_end, END)
            grow.append((s, e, " ".join(x["d"] for x in g[: k + 1])))
            one.append((s, e, w["d"]))
    os.makedirs("subs", exist_ok=True)
    write("subs/Lo_Scontrino_Ep2_parola_per_parola.srt", grow)
    write("subs/Lo_Scontrino_Ep2_una_parola.srt", one)
    print(f"{len(words)} words -> subs/Lo_Scontrino_Ep2_parola_per_parola.srt, subs/Lo_Scontrino_Ep2_una_parola.srt  (timings from {src})")


if __name__ == "__main__":
    main()
