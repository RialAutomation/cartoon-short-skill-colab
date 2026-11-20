#!/usr/bin/env bash
# usage: scripts/mux.sh <silent.mp4> <out.mp4>   (Remotion writes a silent track: take video from 0, audio from 1)
set -euo pipefail
ffmpeg -v error -y -i "$1" -i audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -ar 48000 -shortest "$2"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact "$2"
