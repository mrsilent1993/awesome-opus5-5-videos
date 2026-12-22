#!/bin/sh
# finish.sh <film> <output name>: mux, then check streams, loudness, spoken words and first/last frame
set -e;cd "$(dirname "$0")/../$1";O=$2.mp4
ffmpeg -y -loglevel error -i out/silent.mp4 -i out/mix.wav -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart $O
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 $O;ls -la $O
ffmpeg -hide_banner -nostats -i $O -af ebur128=peak=true -f null - 2>&1|grep -E "^ +(I|Peak):"
ffmpeg -y -loglevel error -i $O -frames:v 1 out/first.png;ffmpeg -y -loglevel error -sseof -0.05 -i $O -update 1 out/last.png;echo "first/last RMSE: $(compare -metric RMSE out/first.png out/last.png null: 2>&1||true)"
ffmpeg -y -loglevel error -i $O -ac 1 -ar 16000 out/asr.wav
~/.cache/video-explainer/venv/bin/python -c "
import sys;sys.path.insert(0,'/root/.claude/skills/video-explainer/scripts');import narrate
print(' '.join(w.get('text',w.get('word')) for w in narrate.align_words('out/asr.wav')))"
