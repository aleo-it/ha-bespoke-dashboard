#!/usr/bin/env bash
# Generates awake.mp4: a tiny (~2 KB) blank looping H.264 clip.
# Android WebViews over plain http have no Screen Wake Lock API; a muted, looping,
# playing <video> keeps the screen from timing out (same trick as NoSleep.js / Wallpanel).
# Usage: make_awake_video.sh [OUT_FILE]   (needs ffmpeg with libx264)
set -euo pipefail
out="${1:-awake.mp4}"
ffmpeg -hide_banner -loglevel error -y \
  -f lavfi -i "color=c=black:s=16x16:r=1:d=2" \
  -c:v libx264 -preset veryslow -tune stillimage -crf 51 -pix_fmt yuv420p \
  -movflags +faststart -an "$out"
ls -l "$out"
