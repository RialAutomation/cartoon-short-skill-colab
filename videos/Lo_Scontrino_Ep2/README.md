# Lo scontrino – Ep. 2: Il tuo migliore amico (72.53 s, 1440x2560)
Script: SCRIPT.md (from the user's doc). Voice: audio/voice/voice.wav (narrator as recorded + the series pauses + his
voice message with a phone sound; scripts/build_voice.py), phrase times audio/voice/lines.json, word times words.json.

Workflow (CLAUDE.md point 7): everything is prepared in the session; the pod only renders and adds the ready sound.
- Picture: src/film/Film.tsx (22 shots), receipt2.ts (the receipt, counter 3.400 -> 3.401), sets3.ts (your room +
  wardrobe, the car + night/day street), sets4.ts (classroom, pizza, party, wall clock, scooter, desk + June calendar,
  suitcase), extras.ts (props held on the cards). Stills: `COMP=Film SHOT=f node scripts/stills.mjs <prefix> <frames> 0.5`.
- Sound: scripts/sfx_list.py (45 Mixkit effects, -12 dB under the voice, licences in audio/sfx/LICENSES.csv; no credit
  needed), music audio/music/music.mp3 (Mixkit "Piano Reflections", same as Ep. 1): enters at "Poi la carta cambia",
  total silence for "Tranne una cosa", back softly after his voice message. `python3 scripts/mix_audio.py` -> out/mix.wav
  -> audio/final_mix.m4a (-20 LUFS, true peak -4 dB).
- Subtitles: torchaudio MMS_FA alignment (scripts/align_mms.py) -> audio/voice/words.json -> scripts/make_subs.py
  (subs/subs.ass, burned in by finish.sh; his voice message light blue italic) + scripts/make_srt.py (subs/*.srt for Premiere).
- Pod: `bash videos/Lo_Scontrino_Ep2/scripts/render_runpod.sh` renders 2176 frames, then finish.sh adds
  audio/final_mix.m4a + subs/subs.ass -> out/Lo_Scontrino_Ep2_FINALE.mp4 and out/Lo_Scontrino_Ep2_FINALE_senza_sottotitoli.mp4
  (+ out/Lo_Scontrino_Ep2_solo_voce.mp4).
