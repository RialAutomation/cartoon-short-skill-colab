#!/usr/bin/env bash
# Hourly check-in for the chunked final render. Judges "running" by progress, not process names:
# the render log (out/blimp/final_render.log) must have been written in the last 15 min, and the chunk count is
# compared with the previous check-in. Prints STOPPED if it needs relaunching (the caller relaunches it as a tracked
# background task); assembles + delivers when all chunks exist. Prints one summary line.
cd "$(dirname "$0")/.."
BR=claude/funny-fermi-9bbvog
NCH=$(scripts/render_chunks.sh --list | wc -l)
n=0; for f in $(scripts/render_chunks.sh --list); do [ -s "$f" ] && n=$((n+1)); done
prev=$(cat out/blimp/checkin_prev 2>/dev/null || echo -1); echo "$n" > out/blimp/checkin_prev
LOG=out/blimp/final_render.log; age=$(( $(date +%s) - $(stat -c %Y "$LOG" 2>/dev/null || echo 0) ))
push() { for d in 2 4 8 16; do git push -q origin "$BR" && return 0; sleep $d; done; return 1; }
commit() { git add -A render_chunks deliver scripts PROGRESS.md 2>/dev/null; git diff --cached --quiet || { git commit -qm "$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
if [ "$n" -ge "$NCH" ]; then
  [ -s deliver/blimp_final_720x1280.mp4 ] || scripts/render_chunks.sh > out/blimp/final.log 2>&1
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 deliver/blimp_final_720x1280.mp4 2>/dev/null)
  echo "DONE: $n/$NCH chunks; deliver/blimp_final_720x1280.mp4 (${d}s) + deliver/stems/"
  exit 0
fi
if [ "$age" -gt 900 ]; then
  rm -f out/blimp/tmp_chunk.mp4
  echo "STOPPED: log idle ${age}s; $n/$NCH chunks saved (was $prev). Relaunch scripts/render_chunks.sh as a background task."
else
  echo "RUNNING: $n/$NCH chunks (was $prev at last check-in); log written ${age}s ago: $(tail -1 $LOG)"
fi
