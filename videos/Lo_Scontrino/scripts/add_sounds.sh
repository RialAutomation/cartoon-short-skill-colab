#!/usr/bin/env bash
# Add effects (-12 dB) + soft piano to the already rendered video. Takes a couple of minutes, no re-render.
#   bash videos/Lo_Scontrino/scripts/add_sounds.sh
# Needs out/Lo_Scontrino_video.mp4 (from render_runpod.sh). Writes out/Lo_Scontrino_FINALE_con_suoni.mp4
cd "$(dirname "$0")/.."
SUDO=""; [ "$(id -u)" != "0" ] && SUDO="sudo"
command -v ffmpeg >/dev/null || { $SUDO apt-get update -qq && $SUDO apt-get install -y -qq ffmpeg; }
if ! python3 -c "import numpy" 2>/dev/null; then
  pip install -q numpy 2>/dev/null || pip install -q --break-system-packages numpy 2>/dev/null || \
  { $SUDO apt-get update -qq; $SUDO apt-get install -y -qq python3-numpy; }
fi
python3 -c "import numpy" || { echo "ERRORE: numpy non si installa"; exit 1; }
[ -f out/Lo_Scontrino_video.mp4 ] || { echo "ERRORE: manca out/Lo_Scontrino_video.mp4 (prima va fatto il render)"; exit 1; }
echo "== scarico i suoni e la musica"
python3 scripts/get_sounds.py 2>&1 | tee out/get_sounds_log.txt | grep -E "^(ok|MISS)|sounds found" || true
echo "== mix"
OUT=out/Lo_Scontrino_FINALE_con_suoni.mp4 python3 scripts/mix_audio.py > out/mix_log.txt 2>&1 || { tail -20 out/mix_log.txt; echo "ERRORE nel mix"; exit 1; }
grep -E "effects placed|^music|final mix|MISSING|skipped|DIAGNOSI" out/mix_log.txt
if grep -q "effects placed: 0/" out/mix_log.txt; then echo "ATTENZIONE: nessun effetto messo nel video (vedi out/mix_log.txt)"; fi
[ -s out/CREDITS.txt ] && { echo; cat out/CREDITS.txt; }
echo
echo "FATTO -> $(pwd)/out/Lo_Scontrino_FINALE_con_suoni.mp4"
