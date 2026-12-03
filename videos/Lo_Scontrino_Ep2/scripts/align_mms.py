#!/usr/bin/env python3
"""EXACT word timings for the subtitles: forced alignment of the known script against the voice
(torchaudio MMS_FA, a multilingual speech aligner, works for Italian). Runs on the RunPod pod, in its own venv:

  <venv>/bin/python scripts/align_mms.py          (from videos/Lo_Scontrino)  -> audio/voice/words.json

Each phrase of audio/voice/lines.json is aligned on its own stretch of the voice (+-0.3 s), word by word.
The words are the same ones (same order) as audio/voice/words_energy.json, so make_subs.py can use either.
"""
import json, os, sys, unicodedata

import torch
import torchaudio

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
os.chdir(ROOT)
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from align_words import tokens

bundle = torchaudio.pipelines.MMS_FA


def norm(w):
    w = unicodedata.normalize("NFKD", w.lower())
    w = "".join(c for c in w if "a" <= c <= "z")
    return w or "a"


def main():
    wav, sr = torchaudio.load("audio/voice/voice.wav")
    wav = wav.mean(0, keepdim=True)
    wav = torchaudio.functional.resample(wav, sr, bundle.sample_rate)
    SR = bundle.sample_rate
    model = bundle.get_model()
    model.eval()
    tokenizer, aligner = bundle.get_tokenizer(), bundle.get_aligner()
    L = json.load(open("audio/voice/lines.json"))
    L = L if isinstance(L, list) else L["lines"]
    out = []
    for li, ln in enumerate(L):
        a = max(0.0, ln["a"] - 0.3)
        b = min(wav.size(1) / SR, ln["b"] + 0.3)
        seg = wav[:, int(a * SR): int(b * SR)]
        toks = tokens(ln["t"])
        words = [norm(t["w"]) for t in toks]
        with torch.inference_mode():
            emission, _ = model(seg)
            spans = aligner(emission[0], tokenizer(words))
        ratio = seg.size(1) / emission.size(1) / SR
        for t, sp in zip(toks, spans):
            out.append({"w": t["w"], "s": round(a + sp[0].start * ratio, 3), "e": round(a + sp[-1].end * ratio, 3), "line": li})
    json.dump(out, open("audio/voice/words.json", "w"), ensure_ascii=False, indent=0)
    # report how far the exact timings are from the rough ones
    try:
        old = json.load(open("audio/voice/words_energy.json"))
        d = [abs(x["s"] - y["s"]) for x, y in zip(out, old)]
        med = sorted(d)[len(d) // 2]
        print(f"aligned {len(out)} words; difference from the rough timings: median {med:.2f} s, max {max(d):.2f} s")
    except Exception:
        med = 0
        print(f"aligned {len(out)} words")
    if med > 0.3:  # the rough timings are never that far off: the aligner went wrong, do not use it
        os.remove("audio/voice/words.json")
        print("exact timings look wrong: keeping the rough ones")
        sys.exit(1)


if __name__ == "__main__":
    main()
