#!/bin/sh
# out/silent.mp4 + out/audio.wav + out/voice.wav -> two finished films
cd "$(dirname "$0")/.."; V="-c:v libx264 -preset medium -crf 23 -maxrate 9M -bufsize 18M -pix_fmt yuv420p"; A="-c:a aac -b:a 192k -t 75 -movflags +faststart"
ffmpeg -y -loglevel error -i out/silent.mp4 -i out/audio.wav -i out/voice.wav -filter_complex "[2:a]volume=5dB,alimiter=limit=.7,asplit[v][k];[1:a][k]sidechaincompress=threshold=.03:ratio=3:attack=60:release=500[b];[b]volume=2dB[c];[c][v]amix=inputs=2:normalize=0,aresample=48000,alimiter=limit=.84:level=disabled,aformat=channel_layouts=stereo[a]" -map 0:v -map "[a]" $V $A nhu-nguyet-1077-co-loi.mp4
ffmpeg -y -loglevel error -i nhu-nguyet-1077-co-loi.mp4 -i out/audio.wav -map 0:v -map 1:a -c:v copy $A nhu-nguyet-1077-khong-loi.mp4
