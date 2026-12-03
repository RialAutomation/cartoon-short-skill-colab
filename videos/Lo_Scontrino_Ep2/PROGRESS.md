# Lo scontrino – Ep. 2: progress
- 2026-12-03 18:13: script read (SCRIPT.md). Voice text sent to the user (audio/voice/TESTO_VOCE.txt):
  narrator in one file + the friend's line in a second file. Waiting for: the 2 recordings.
  Reuse from Ep. 1: receipt prop, sets kit, finish.sh/render_runpod.sh workflow (CLAUDE.md point 7).
- 2026-12-03 18:24: recordings received (narrator 65.7 s, friend 2.4 s); every line checked phrase by phrase (all correct).
  voice.wav built = 72.53 s: as recorded up to "Totale da pagare: zero.", then the Ep. 1 signature pause (1.46 s) +
  "Tranne una cosa." (0.80 s), 2.6 s for the phone, the friend's voice message (phone sound), 0.8 s, last line, 0.45 s tail.
  Sent for approval: qc/sent/1824_voce_ep2_con_pause.wav
- 2026-12-03 18:51: voice approved ("ok voce"). Project set up from Ep. 1 (src/film/Film.tsx, receipt2.ts, sets3.ts).
  New places built for the LOOK TEST: your room today with the open wardrobe (opening: the receipt pours out of the old
  jacket's pocket), the receipt header (MIGLIORE AMICO / CASSA 2), his car under your house at night (orange street lamp,
  lit windows; a cartoon car scaled 1.5x so the big heads fit the windscreen), the chat with "Fra" (0:07 voice message).
  Sent: qc/sent/1851_look_*.jpg. Waiting for approval before building every shot.
  Kenney car kit rejected (toy/boxy cars, against the rules) -> car built by hand.
- 2026-12-03 19:36: look test approved ("it's okkk"). All 22 shots built (sets4.ts: classroom, pizza, party, scooter,
  study corner + June calendar, suitcase; daytime street). 40 stills sent (qc/sent/1936_stills_*.jpg), QC in QC_NOTES.md.
  Waiting for the user's OK on the stills; then sound + music + subtitles here, then the pod render.
- 2026-12-03 19:40: stills approved ("it's perfect"). Sound made here: 45 Mixkit effects + Piano Reflections (gate
  20.2-62.2 and 69.7-end), audio/final_mix.m4a. Exact word timings (174 words) -> subs/subs.ass + 2 .srt. Pod scripts
  renamed for Ep. 2 (2176 frames). Preview sent: qc/sent/1940_anteprima_ep2_suoni_sottotitoli.mp4.
- 2026-12-03 (after the pod render): user saw flicker at 3-5, 26-30, 48-50, 57-63 s. Fixed: sun shadow aimed once per shot,
  receipt casts no shadow, point-light normalBias, bigger softer string-light bulbs, near-coplanar surfaces separated,
  camera near/far 0.05/80. Re-render on the pod with FORCE_RENDER=1 (the old video is there).
