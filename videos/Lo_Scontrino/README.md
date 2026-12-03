# Lo scontrino – Ep. 1: Tua madre

Script: Claude Doc "Lo scontrino – Ep. 1: Tua madre" (Italian, ~1:50, second-person narrator).
User choices (2026-12-02): receipt + cartoon scenes (the camera follows the receipt and flies into each line's
memory), full length ~1:50, Italian voice-over and Italian receipt text, the user records the voice himself.

## Setup (fresh session)
```
cd videos/Lo_Scontrino && npm install
mkdir -p assets && cd assets
git clone --depth 1 https://github.com/KayKit-Game-Assets/KayKit-Furniture-Bits-1.0.git
git clone --depth 1 https://github.com/KayKit-Game-Assets/KayKit-Restaurant-Bits-1.0.git
cd .. && SHOT=hook,receipt,giacca,panini node scripts/stills.mjs out/look/full_ 0
```
`public/furn` and `public/rest` are symlinks into those packs.

## Files
- `src/receipt.ts` – the hero prop: thermal-paper ribbon, Italian lines in DejaVu Sans Mono, curl at the loose end.
- `src/sets.ts` – entry hall (green front door, glowing slit under it at night, coat rail, lamp) + Mamma's kitchen.
- `src/Look.tsx` – look-test shots (`hook`, `receipt`, `giacca`, `panini`), cast staging, bloom.
- `src/cast/` – copy of the kit's recurring cast (FEMALE = Mamma, BOY kid = "tu" da bambino).

## Credits
- KayKit Furniture Bits 1.0 + Restaurant Bits 1.0 by Kay Lousberg (kaylousberg.com), CC0.

## Final render (user rule 2026-12-02)
- The FINAL render runs on **RunPod** (GPU): `bash videos/Lo_Scontrino/scripts/render_runpod.sh` does everything
  (packages, npm, KayKit models, picks the GPU graphics mode or falls back to CPU, renders 1988 frames at 1440x2560,
  adds `audio/voice/voice.wav`, checks size / length / black frames / flashes).
  Output: `out/Lo_Scontrino_Ep1_1440x2560.mp4`.
- `scripts/render.mjs` = the renderer alone (`GL=`, `SCALE=`, `FRAMES=a-b`, `CONCURRENCY=`, `TEST_STILL=1`).
- Sounds for CapCut: `SFX_CapCut.md`.
- Low-res checks here: `COMP=Film SHOT=f node scripts/stills.mjs out/film/x_ <frames> 0.5`.
