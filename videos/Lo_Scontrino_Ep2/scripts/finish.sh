#!/usr/bin/env bash
# Last step only (2026-12-03): the finished sound (audio/final_mix.m4a: voice + Mixkit effects + piano, made off the pod)
# and the word-by-word subtitles (subs/subs.ass, exact timings) go onto the picture. ffmpeg only: no downloads, 1-3 minutes.
#   bash videos/Lo_Scontrino_Ep2/scripts/finish.sh [any video of the film]
cd "$(dirname "$0")/.."
IN="$1"
for c in out/Lo_Scontrino_Ep2_video.mp4 out/Lo_Scontrino_Ep2_solo_voce.mp4 out/Lo_Scontrino_Ep2_FINALE_con_suoni.mp4; do
  [ -z "$IN" ] && [ -f "$c" ] && IN="$c"
done
[ -z "$IN" ] && IN=$(ls -S /workspace/*.mp4 /workspace/*/*.mp4 2>/dev/null | grep -iv finale | head -1)
[ -f "$IN" ] || { echo "ERRORE: non trovo il video del film (caricalo nel pod e scrivi: bash $0 nome_del_video.mp4)"; exit 1; }
command -v ffmpeg >/dev/null || { apt-get update -qq && apt-get install -y -qq ffmpeg; }
echo "== metto suoni, musica e sottotitoli su: $IN"
ffmpeg -y -loglevel error -stats -i "$IN" -i audio/final_mix.m4a -map 0:v:0 -map 1:a:0 \
  -vf "ass=subs/subs.ass:fontsdir=fonts" -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p \
  -c:a copy -shortest -movflags +faststart out/Lo_Scontrino_Ep2_FINALE.mp4 || { echo "ERRORE: video non creato"; exit 1; }
# same thing without subtitles (for captions made in Premiere): picture copied as is, a few seconds
ffmpeg -y -loglevel error -i "$IN" -i audio/final_mix.m4a -map 0:v:0 -map 1:a:0 -c copy -shortest -movflags +faststart \
  out/Lo_Scontrino_Ep2_FINALE_senza_sottotitoli.mp4
echo "FATTO -> $(pwd)/out/Lo_Scontrino_Ep2_FINALE.mp4   (con sottotitoli)"
echo "         $(pwd)/out/Lo_Scontrino_Ep2_FINALE_senza_sottotitoli.mp4   (solo suoni e musica, per Premiere)"
