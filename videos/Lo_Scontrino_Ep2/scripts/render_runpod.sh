#!/usr/bin/env bash
# FINAL RENDER of "Lo scontrino – Ep. 2: Il tuo migliore amico" on a RunPod pod (Ubuntu, ideally with an NVIDIA GPU).
# Run from anywhere:  bash videos/Lo_Scontrino_Ep2/scripts/render_runpod.sh
# Output: out/Lo_Scontrino_Ep2_FINALE.mp4 (voice + effects + piano + subtitles), out/Lo_Scontrino_Ep2_FINALE_senza_sottotitoli.mp4 (same, no subtitles)
set -euo pipefail
cd "$(dirname "$0")/.."
SUDO=""; [ "$(id -u)" != "0" ] && SUDO="sudo"
echo "== 1/6 system packages (ffmpeg, fonts for the receipt text, browser libraries)"
export DEBIAN_FRONTEND=noninteractive
$SUDO apt-get update -qq
$SUDO apt-get install -y -qq git curl ca-certificates ffmpeg python3 python3-numpy python3-venv fonts-dejavu-core \
  libnss3 libdbus-1-3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libgbm1 libasound2t64 libxrandr2 libxkbcommon0 \
  libxfixes3 libxcomposite1 libxdamage1 libpango-1.0-0 libcairo2 libegl1 libgles2 >/dev/null 2>&1 || \
$SUDO apt-get install -y -qq git curl ca-certificates ffmpeg python3 python3-numpy python3-venv fonts-dejavu-core \
  libnss3 libdbus-1-3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libgbm1 libasound2 libxrandr2 libxkbcommon0 \
  libxfixes3 libxcomposite1 libxdamage1 libpango-1.0-0 libcairo2 libegl1 libgles2
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 18 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | $SUDO bash - && $SUDO apt-get install -y -qq nodejs
fi
echo "node $(node -v)"

echo "== 2/6 npm packages"
npm install --no-audit --no-fund

echo "== 3/6 3D furniture (KayKit, CC0)"
mkdir -p assets
[ -d assets/KayKit-Furniture-Bits-1.0 ] || git clone -q --depth 1 https://github.com/KayKit-Game-Assets/KayKit-Furniture-Bits-1.0.git assets/KayKit-Furniture-Bits-1.0
[ -d assets/KayKit-Restaurant-Bits-1.0 ] || git clone -q --depth 1 https://github.com/KayKit-Game-Assets/KayKit-Restaurant-Bits-1.0.git assets/KayKit-Restaurant-Bits-1.0
ls public/furn/bed_single_A.gltf public/rest/kitchentable_A.gltf >/dev/null

mkdir -p out
NB=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 out/Lo_Scontrino_Ep2_video.mp4 2>/dev/null || echo 0)
if [ "${FORCE_RENDER:-0}" != "1" ] && [ "$NB" = "2176" ]; then
  echo "== 4-5/6 the video is already rendered (out/Lo_Scontrino_Ep2_video.mp4, 2176 frames): not rendering it again"
else
echo "== 4/6 pick the graphics mode (GPU first, CPU as fallback)"
  mkdir -p out
  GL_OK=""
  for g in ${GL:-angle-egl egl vulkan swangle}; do
    rm -f out/test_gl.jpg
    if GL=$g TEST_STILL=1 timeout 900 node scripts/render.mjs out/test_gl.jpg >out/test_gl_$g.log 2>&1 && [ -s out/test_gl.jpg ] && \
       [ "$(stat -c %s out/test_gl.jpg)" -gt 60000 ]; then GL_OK=$g; break; fi
    echo "   $g: not working here (see out/test_gl_$g.log)"
  done
  [ -n "$GL_OK" ] || { echo "No graphics mode works on this pod."; exit 1; }
  echo "   using GL=$GL_OK  (test frame: out/test_gl.jpg)"
  CONC=${CONCURRENCY:-$([ "$GL_OK" = swangle ] && nproc | awk '{print ($1>16)?16:$1}' || echo 6)}
  
  echo "== 5/6 render 2176 frames at 1440x2560 (concurrency $CONC)"
  GL=$GL_OK CONCURRENCY=$CONC node scripts/render.mjs out/Lo_Scontrino_Ep2_video.mp4
  
fi

echo "== 6/6 add the voice (levelled: no clipping) + checks"
python3 scripts/master_audio.py audio/voice/voice.wav out/voice_master.wav
ffmpeg -y -loglevel error -i out/Lo_Scontrino_Ep2_video.mp4 -i out/voice_master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 \
  -shortest -movflags +faststart out/Lo_Scontrino_Ep2_solo_voce.mp4
F=out/Lo_Scontrino_Ep2_solo_voce.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames -of default=nw=1 "$F"
ffprobe -v error -show_entries format=duration -of default=nw=1 "$F"
echo "-- black frames (should print nothing):"
ffmpeg -hide_banner -i "$F" -vf "blackdetect=d=0.03:pix_th=0.08" -an -f null - 2>&1 | grep blackdetect || true
echo "-- sudden flashes (brightness jump > 40 between frames, should print nothing):"
ffmpeg -hide_banner -i "$F" -vf "signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=out/yavg.txt" -an -f null - >/dev/null 2>&1
awk -F= '/YAVG/{v=$2; if (n && (v-p>40 || p-v>40)) printf "   frame %d: %.0f -> %.0f\n", n, p, v; p=v; n++}' out/yavg.txt
echo "DONE: $F"

echo "== 7 final sound (voice + effects + piano, already made: audio/final_mix.m4a) + subtitles (subs/subs.ass)"
# no downloads any more: the pod could not reach the sound sites and the subtitle aligner hung (2026-12-03)
bash scripts/finish.sh out/Lo_Scontrino_Ep2_video.mp4 || echo "   (last step failed: run  bash videos/Lo_Scontrino_Ep2/scripts/finish.sh  again)"
