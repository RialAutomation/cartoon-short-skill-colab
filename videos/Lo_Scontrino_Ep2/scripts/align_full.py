#!/usr/bin/env python3
"""Ep. 2: align the WHOLE narrator script on the raw recording in one pass (torchaudio MMS_FA), to check every line is
there (low word scores = misread or missing) and to get each phrase's start/end.
  <venv>/bin/python scripts/align_full.py audio/voice/narratore_originale.mp3   -> audio/voice/raw_words.json, raw_lines.json
"""
import json, re, subprocess, sys, unicodedata
import numpy as np, torch, torchaudio

LINES = [l.strip() for l in open("audio/voice/TESTO_VOCE.txt", encoding="utf-8").read()
         .split("(copia da qui...) ==========")[1].split("========== (...fino a qui)")[0].split("\n") if l.strip()]


def norm(w):
    w = unicodedata.normalize("NFKD", w.lower().replace("'", " ").replace("’", " "))
    return "".join(c for c in w if "a" <= c <= "z" or c == " ")


src = sys.argv[1]
SR = 16000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-map", "0:a:0", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                     check=True, capture_output=True).stdout
wav = torch.from_numpy(np.frombuffer(raw, np.float32).copy())[None]
b = torchaudio.pipelines.MMS_FA
model = b.get_model(); model.eval()
words, owner = [], []
for li, l in enumerate(LINES):
    for w in norm(l).split():
        words.append(w); owner.append(li)
with torch.inference_mode():
    em, _ = model(wav)
    spans = b.get_aligner()(em[0], b.get_tokenizer()(words))
ratio = wav.size(1) / em.size(1) / SR
out = []
for w, li, sp in zip(words, owner, spans):
    sc = float(np.exp(np.mean([float(s.score) for s in sp])))  # mean char prob
    out.append({"w": w, "s": round(sp[0].start * ratio, 3), "e": round(sp[-1].end * ratio, 3), "score": round(sc, 3), "line": li})
json.dump(out, open("audio/voice/raw_words.json", "w"), ensure_ascii=False, indent=0)
lines = []
for li, l in enumerate(LINES):
    ws = [x for x in out if x["line"] == li]
    lines.append({"a": ws[0]["s"], "b": ws[-1]["e"], "t": l})
    low = [f"{x['w']}({x['score']:.2f})" for x in ws if x["score"] < 0.35]
    print(f"{ws[0]['s']:6.2f}-{ws[-1]['e']:6.2f}  min {min(x['score'] for x in ws):.2f}  {l[:70]}" + (f"   LOW: {' '.join(low)}" if low else ""))
json.dump(lines, open("audio/voice/raw_lines.json", "w"), ensure_ascii=False, indent=1)
