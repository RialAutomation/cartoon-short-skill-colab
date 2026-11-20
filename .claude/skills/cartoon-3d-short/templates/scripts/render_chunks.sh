#!/usr/bin/env bash
# Resumable final render at 720x1280 (no supersampling: 4x MSAA as normal; all shadows, glow, ink, blur unchanged),
# concurrency = every CPU core. The chunks already rendered at 1080x1920 (render_chunks/) are kept and only scaled
# down to 720x1280 (render_chunks720/); the remaining frames render directly at 720x1280 in 240-frame chunks. Each
# finished chunk is committed + pushed. Run it as a TRACKED background task (a detached process dies when the idle
# cloud container is reclaimed); it stops starting new chunks after BUDGET seconds (default 5000) so a run always
# ends inside the 2 h background limit. At the end: concat (re-encoded once), mux the final mix, deliver/, DONE.
# usage: scripts/render_chunks.sh            (render / resume / assemble)
#        scripts/render_chunks.sh --list     (print the expected chunk files)
set -uo pipefail
cd "$(dirname "$0")/.."
START=$(date +%s); BUDGET=${BUDGET:-5000}; BR=claude/funny-fermi-9bbvog; OUT=render_chunks720; CORES=$(nproc)
TOTAL=$(grep -oP 'export const TOTAL = \K\d+' src/videos/blimp/story.ts)
S=0.6666666666666666
# chunk plan: the 1080 chunks that exist, then 240-frame chunks from the next frame on
plan() {
  local a=0
  for f in render_chunks/c_*.mp4; do [ -s "$f" ] || continue; b=$(basename "$f" .mp4); echo "${b#c_}"; a=$(( 10#${b##*_} + 1 )); done
  while (( a < TOTAL )); do b=$((a+239)); ((b>=TOTAL)) && b=$((TOTAL-1)); printf "%04d_%04d\n" $a $b; a=$((b+1)); done
}
if [ "${1:-}" = "--list" ]; then plan | sed "s|^|$OUT/c_|; s|$|.mp4|"; exit 0; fi
mkdir -p "$OUT"
push() { for d in 2 4 8 16; do git push -q origin "$BR" && return 0; sleep $d; done; return 1; }
commit() { git add "$@" && git commit -qm "$MSG

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
status() { echo "$1" > render_chunks/STATUS.md; echo "$1"; }
for r in $(plan); do
  f="$OUT/c_$r.mp4"; [ -s "$f" ] && continue
  if [ -s "render_chunks/c_$r.mp4" ]; then   # keep the finished 1080 chunk: scale it down
    ffmpeg -v error -y -i "render_chunks/c_$r.mp4" -vf scale=720:1280:flags=lanczos -c:v libx264 -crf 17 -pix_fmt yuv420p -r 30 -an "$f" || exit 1
    MSG="Final render: chunk $r scaled to 720x1280"; commit "$f"; continue
  fi
  if (( $(date +%s) - START > BUDGET )); then status "paused after the time budget; next chunk $r"; echo PAUSED; exit 0; fi
  a=$((10#${r%_*})); b=$((10#${r#*_}))
  status "rendering frames $a-$b at 720x1280 with $CORES workers ($(date -u +%H:%M) UTC)"
  t0=$(date +%s)
  if node scripts/render.mjs out/blimp/tmp_chunk.mp4 $S $S "$a-$b" "$CORES" >> out/blimp/final_render.log 2>&1; then
    mv out/blimp/tmp_chunk.mp4 "$f"
    MSG="Final render: frames $a-$b at 720x1280 ($(( $(date +%s) - t0 )) s)"; commit "$f"
  else status "chunk $a-$b FAILED, see out/blimp/final_render.log"; exit 1; fi
done
# assemble: frame-exact concat FILTER (the scaled and the native chunks have different timebases: the concat demuxer
# mixed their timestamps and stretched 2051 frames into 12018), one re-encode, then check the frame count
mapfile -t CH < <(plan | sed "s|^|$OUT/c_|; s|$|.mp4|")
args=(); fl=""; for i in "${!CH[@]}"; do args+=(-i "${CH[$i]}"); fl+="[$i:v:0]"; done
ffmpeg -v error -y "${args[@]}" -filter_complex "${fl}concat=n=${#CH[@]}:v=1:a=0,fps=30[v]" -map "[v]" -c:v libx264 -crf 17 -pix_fmt yuv420p out/blimp/final_silent.mp4 || exit 1
nf=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 out/blimp/final_silent.mp4)
[ "$nf" = "$TOTAL" ] || { status "ASSEMBLY FAILED: $nf frames, expected $TOTAL"; exit 1; }
[ -s audio/mix.wav ] || (cd audio && python3 mix.py) || exit 1
mkdir -p deliver/stems
scripts/mux.sh out/blimp/final_silent.mp4 deliver/blimp_final_720x1280.mp4 || exit 1
cp audio/stems/voice.wav audio/stems/music.wav audio/stems/sfx.wav deliver/stems/
touch "$OUT/DONE"; status "FINISHED: deliver/blimp_final_720x1280.mp4 ($(date -u +%H:%M) UTC)"
MSG="Final 720x1280 render with mixed audio; stems in deliver/stems"; commit deliver "$OUT/DONE"
