#!/usr/bin/env bash
# Word-by-word subtitles burned into the final video (user request 2026-12-03).
#   bash videos/Lo_Scontrino/scripts/add_subs.sh
# 1) exact word timings with a speech aligner (own venv, CPU is enough); if that fails, the rough timings in the repo
# 2) out/subs.ass   3) burn it into the video with sounds -> out/Lo_Scontrino_FINALE_sottotitoli.mp4
cd "$(dirname "$0")/.."
SUDO=""; [ "$(id -u)" != "0" ] && SUDO="sudo"
VENV=${ALIGN_VENV:-$([ -d /workspace ] && echo /workspace/align_venv || echo "$HOME/align_venv")}
echo "== sottotitoli 1/3: tempi esatti di ogni parola"
if [ ! -x "$VENV/bin/python" ]; then
  python3 -m venv "$VENV" 2>/dev/null || { $SUDO apt-get update -qq; $SUDO apt-get install -y -qq python3-venv; python3 -m venv "$VENV"; }
fi
"$VENV/bin/python" -c "import torchaudio" 2>/dev/null || \
  "$VENV/bin/pip" install -q "torch==2.6.0" "torchaudio==2.6.0" numpy --index-url https://download.pytorch.org/whl/cpu || \
  "$VENV/bin/pip" install -q "torch==2.6.0" "torchaudio==2.6.0" numpy
rm -f audio/voice/words.json
"$VENV/bin/python" scripts/align_mms.py 2>&1 | grep -v -i warn | tail -3 || true
[ -s audio/voice/words.json ] && echo "   tempi esatti: OK" || echo "   (allineatore non riuscito: uso i tempi approssimati)"
echo "== sottotitoli 2/3: file dei sottotitoli"
python3 scripts/make_subs.py || { echo "ERRORE nei sottotitoli"; exit 1; }
echo "== sottotitoli 3/3: li scrivo sul video"
IN=out/Lo_Scontrino_FINALE_con_suoni.mp4; [ -f "$IN" ] || IN=out/Lo_Scontrino_Ep1_1440x2560.mp4
ffmpeg -y -loglevel error -i "$IN" -vf "ass=out/subs.ass:fontsdir=fonts" -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p \
  -c:a copy -movflags +faststart out/Lo_Scontrino_FINALE_sottotitoli.mp4 || { echo "ERRORE: sottotitoli non scritti"; exit 1; }
echo "FATTO -> $(pwd)/out/Lo_Scontrino_FINALE_sottotitoli.mp4   (da: $IN)"
