#!/bin/sh
# hang.sh <film> <name>: whole back half of a film, one film at a time (waits for its turn): render -> mix -> finish -> contact sheet
cd "$(dirname "$0")/.."; f=$1; exec 9>/tmp/render.lock; flock 9; mkdir -p $f/out
node _chung/render.mjs $f video $f/out/silent.mp4 3 > $f/out/r.log 2>&1 || { sleep 5; node _chung/render.mjs $f video $f/out/silent.mp4 3 > $f/out/r.log 2>&1; } || { echo "RENDER FAILED"; tail -5 $f/out/r.log; exit 1; }
grep -q '^\[' $f/out/r.log && grep '^\[' $f/out/r.log | head -5
[ -f $f/score.py ] && python3 $f/score.py
${EV:-python3} $f/mix.py 2>&1 | tail -3; sh _chung/finish.sh $f $2
n=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $f/$2.mp4)
ffmpeg -y -loglevel error -i $f/$2.mp4 -vf "fps=24/$n,scale=270:-1,tile=8x3" -frames:v 1 $f/out/sheet.jpg; convert $f/out/first.png $f/out/last.png +append -resize 50% $f/out/loop.jpg; echo "DONE $f"
