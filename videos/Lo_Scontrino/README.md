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

## Sound effects + music (user rules 2026-12-03)
- The user asked for effects AND background music in the video (overrides "no music" for this film).
- Effects sit at **-12 dB** under the voice (hits); background beds 12 dB lower; music = soft piano, no vocals,
  ~18 dB under the voice and ducked 4 dB while the voice speaks. Whole mix then lifted to -14 LUFS / -1 dBTP.
- Cue list with exact seconds and search words: `audio/sfx_cues.json` (34 cues). Files go in `audio/sfx/<id>.mp3`,
  music in `audio/music/music.mp3`, licence log in `audio/sfx/LICENSES.csv` (id,file,source_url,license).
- Real recorded sounds only, from Mixkit (free licence); commercial use OK. `scripts/get_sounds.py` finds and downloads
  them on the pod by itself (the user has no Claude on the pod: everything must run from one terminal paste).
- `python3 scripts/mix_audio.py` -> `out/Lo_Scontrino_Ep1_1440x2560_mix.mp4` + `out/mix_report.txt`.
  `render_runpod.sh` runs it as step 7 when the sounds are there. The voice-only video is kept too.

## Word-by-word subtitles (user request 2026-12-03, overrides "never burn captions" for this film)
- `scripts/add_subs.sh` (step 8 of `render_runpod.sh`) -> `out/Lo_Scontrino_FINALE_sottotitoli.mp4` (sounds + subtitles).
- Exact word timings on the pod: `scripts/align_mms.py` (torchaudio MMS_FA forced alignment of the known script, own venv,
  CPU) -> `audio/voice/words.json`. Fallback, made here from the voice's loudness: `audio/voice/words_energy.json`
  (`scripts/align_words.py`, about +-0.1-0.2 s). If the exact timings differ from the rough ones by a median > 0.3 s they are
  thrown away.
- Look (`scripts/make_subs.py` -> `out/subs.ass`): Inter ExtraBold 136 px (fonts/, OFL), white, thick black outline,
  groups of up to 3 words at y=1880, each word appears as it is spoken (current word yellow), Mamma's line pink italic,
  counts as digits (1.840, 6.212, 312 ...).
- `render_runpod.sh` no longer re-renders when out/Lo_Scontrino_video.mp4 already has 1988 frames (FORCE_RENDER=1 to force).

