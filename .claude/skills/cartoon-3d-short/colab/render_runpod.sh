#!/usr/bin/env bash
# Render a cartoon short on a rented GPU server (RunPod or any Linux box with an NVIDIA card), one command:
#   BRANCH=marco-genio TEST=1 bash render_runpod.sh      (TEST=1 = only the first 3 s; TEST=0 or unset = the whole video)
# Clones the repo, installs Node + Chrome libraries, picks the GPU mode Chrome can really use, renders resumable chunks
# into /workspace/renders/<title>/ (run it again after a disconnect: finished chunks are kept), joins them, adds the voice.
# RunPod: create the pod with the environment variable NVIDIA_DRIVER_CAPABILITIES=all, or Chrome cannot use the GPU.
set -euo pipefail
trap 'echo; echo "ERRORE alla riga $LINENO (comando: $BASH_COMMAND): manda uno screenshot a Claude"' ERR
REPO_URL=${REPO_URL:-https://github.com/RialAutomation/cartoon-short-skill-colab}
BRANCH=${BRANCH:-}; TEST=${TEST:-0}; WORK=${WORK:-/workspace}
say() { printf '\n\033[1m== %s\033[0m\n' "$*"; }
mkdir -p "$WORK"; cd "$WORK"

say "1/6 Librerie di sistema"
SUDO=""; [ "$(id -u)" = 0 ] || SUDO=sudo
$SUDO apt-get update -qq >/dev/null 2>&1 || true
for p in git curl python3 ffmpeg libnss3 libdbus-1-3 libatk1.0-0 libgbm1 libasound2 libxrandr2 libxkbcommon0 libxfixes3 \
         libxcomposite1 libxdamage1 libatk-bridge2.0-0 libpango-1.0-0 libcairo2 libcups2 libegl1 libgl1; do
  $SUDO apt-get install -y -qq "$p" >/dev/null 2>&1 || $SUDO apt-get install -y -qq "${p}t64" >/dev/null 2>&1 || echo "  (salto $p)"
done
command -v ffmpeg >/dev/null || { echo "ffmpeg non installato: manda questo errore a Claude"; exit 1; }

say "2/6 Node.js"
if ! node -v 2>/dev/null | grep -qE '^v(2[0-9]|[3-9][0-9])\.'; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | $SUDO bash - >/dev/null && $SUDO apt-get install -y -qq nodejs >/dev/null
fi
node -v

say "3/6 Progetto da GitHub"
if [ -d repo/.git ]; then git -C repo fetch -q --depth 1 origin '+refs/heads/*:refs/remotes/origin/*'; else git clone -q --depth 1 --no-single-branch "$REPO_URL" repo; fi
has_cfg() { git -C repo cat-file -e "origin/$1:colab.json" 2>/dev/null; }
BRANCH=$(echo "$BRANCH" | tr ' ' '-')
if [ -z "$BRANCH" ] || ! has_cfg "$BRANCH"; then
  BRANCH=$(git -C repo for-each-ref --sort=-committerdate --format='%(refname:lstrip=3)' refs/remotes/origin | while read -r b; do [ "$b" != HEAD ] && has_cfg "$b" && echo "$b" && break; done || true)
  [ -n "$BRANCH" ] || { echo "Nessun ramo ha colab.json: chiedi a Claude di preparare il video"; exit 1; }
fi
git -C repo checkout -q -B "$BRANCH" "origin/$BRANCH"; echo "Ramo: $BRANCH"
cfg() { python3 -c "import json,sys; c=json.load(open('repo/colab.json')); v=c.get('$1', '${2:-}'); print(json.dumps(v) if isinstance(v,(dict,list)) else v)"; }
TITLE=$(cfg title video); PROJECT="$WORK/repo/$(cfg project .)"; AUDIO=$(cfg audio ""); echo "Video: $TITLE"
(cd "$PROJECT" && { [ -f package-lock.json ] && npm ci --no-audit --no-fund --silent || npm install --no-audit --no-fund --silent; } && npx remotion browser ensure >/dev/null)

say "4/6 La GPU"
nvidia-smi --query-gpu=name,memory.total --format=csv,noheader 2>/dev/null || echo "(nvidia-smi non trovato)"
NV=$(ls /usr/lib/x86_64-linux-gnu/libEGL_nvidia.so* /usr/lib64-nvidia/libEGL_nvidia.so* /usr/lib64/libEGL_nvidia.so* 2>/dev/null | head -1 || true)
echo "libEGL_nvidia: ${NV:-NON TROVATA}"
if [ -n "$NV" ]; then
  VJ=/usr/share/glvnd/egl_vendor.d/10_nvidia.json
  [ -f "$VJ" ] || { $SUDO mkdir -p "$(dirname "$VJ")"; echo "{\"file_format_version\":\"1.0.0\",\"ICD\":{\"library_path\":\"$NV\"}}" | $SUDO tee "$VJ" >/dev/null; }
  export __EGL_VENDOR_LIBRARY_FILENAMES=$VJ LD_LIBRARY_PATH="$(dirname "$NV"):${LD_LIBRARY_PATH:-}"
else
  echo "  -> la GPU non e' utilizzabile per la grafica. Su RunPod: ricrea il pod con NVIDIA_DRIVER_CAPABILITIES=all"
fi
SHELL_BIN=$(find "$PROJECT/node_modules/.remotion" -type f -name chrome-headless-shell | head -1)
cat > "$WORK/probe.html" <<'HTML'
<html><body><script>const c=document.createElement('canvas');const gl=c.getContext('webgl2')||c.getContext('webgl');let r='NO WEBGL';
if(gl){const e=gl.getExtension('WEBGL_debug_renderer_info');r=e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);}document.body.innerText='WEBGL_RENDERER='+r;</script></body></html>
HTML
GL=swangle
for mode in angle-egl angle egl; do
  case $mode in angle-egl) F="--use-gl=angle --use-angle=gl-egl";; angle) F="--use-gl=angle";; egl) F="--use-gl=egl";; esac
  R=$(timeout 60 "$SHELL_BIN" --headless --no-sandbox --ignore-gpu-blocklist --enable-gpu $F --dump-dom "file://$WORK/probe.html" 2>/dev/null | grep -o 'WEBGL_RENDERER=[^<]*' | cut -d= -f2- || true)
  printf '  %-10s -> %s\n' "$mode" "${R:-errore}"
  if echo "$R" | grep -qiE 'nvidia|tesla|geforce|rtx|quadro|a100|h100|l4|l40|a10|a40' && ! echo "$R" | grep -qi swiftshader; then GL=$mode; break; fi
done
if [ "$GL" = swangle ]; then echo "ATTENZIONE: la GPU non viene usata, render col processore (piu' lento)"; else echo "OK: uso la GPU con gl=$GL"; fi

say "5/6 Render"
# real CPUs of this container (RunPod shows the whole host in nproc, e.g. 96): cgroup quota, capped at 8 Chrome tabs
cpus() { local q p n; n=$(nproc); if [ -r /sys/fs/cgroup/cpu.max ] && read -r q p < /sys/fs/cgroup/cpu.max && [ "$q" != max ]; then n=$(( (q + p - 1) / p )); fi; [ "$n" -gt 8 ] && n=8; [ "$n" -lt 1 ] && n=1; echo "$n"; }
SUF=""; if [ "$TEST" = 1 ]; then SUF=_TEST; fi   # (a failing [ ] inside $(...) would stop the script under set -e)
OUT="$WORK/renders/$TITLE$SUF"; mkdir -p "$OUT/chunks"
export PROJECT ENTRY="$(cfg entry src/index.ts)" COMP="$(cfg composition)" OUTDIR="$OUT/chunks" PROPS="$(cfg inputProps '{}')" \
       SCALE="$(cfg scale 0.6666666666666666)" GL CHUNK="$(cfg chunk 240)" CONC="${CONC:-$(cpus)}"
if [ "$TEST" = 1 ]; then export MAXFRAMES=${MAXFRAMES:-90}; fi
(cd "$PROJECT" && node "$WORK/repo/.claude/skills/cartoon-3d-short/colab/render_colab.mjs")

say "6/6 Unisco i pezzi + la voce"
ls "$OUT"/chunks/chunk_[0-9][0-9][0-9].mp4 | sed "s/.*/file '&'/" > "$OUT/chunks/list.txt"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$OUT/chunks/list.txt" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -r "$(cat "$OUT/chunks/fps.txt")" "$OUT/video_only.mp4"
FINAL="$OUT/${TITLE}${SUF}_final.mp4"
if [ -n "$AUDIO" ] && [ -f "$WORK/repo/$AUDIO" ]; then
  ffmpeg -loglevel error -y -i "$OUT/video_only.mp4" -i "$WORK/repo/$AUDIO" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$FINAL" && rm "$OUT/video_only.mp4"
else mv "$OUT/video_only.mp4" "$FINAL"; fi
ffprobe -v error -show_entries stream=codec_type,width,height,duration -of compact "$FINAL"
say "FATTO: $FINAL  (scaricalo dal pannello file a sinistra in Jupyter: tasto destro -> Download)"
