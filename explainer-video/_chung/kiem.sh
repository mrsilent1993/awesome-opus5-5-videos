#!/bin/sh
# kiem.sh <film>: loudness, duration and a small loop image for the final check
cd "$(dirname "$0")/.."; for f in "$@"; do echo "$f $(ffprobe -v error -show_entries format=duration,size -of csv=p=0 $f/*-916.mp4) $(ffmpeg -hide_banner -i $f/*-916.mp4 -af ebur128 -f null - 2>&1 | grep 'I: ' | tail -1)"; convert $f/out/sheet.jpg -resize 1700x $f/out/s2.jpg; convert $f/out/loop.jpg -resize 30% $f/out/l2.jpg; done
