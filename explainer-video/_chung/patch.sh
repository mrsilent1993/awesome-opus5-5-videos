#!/bin/sh
# patch.sh <film> <from> <to>: re-render frames [from,to) and splice them into out/silent.mp4
cd "$(dirname "$0")/.." || exit 1; o=$1/out; set -e
TO=$3 node _chung/render.mjs $1 video $o/patch.mp4 3 $2 | tail -1
n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $o/patch.mp4); [ "$n" = "$(($3-$2))" ] || { echo "patch has $n frames, want $(($3-$2))"; exit 1; }
cp $o/silent.mp4 $o/old.mp4
ffmpeg -y -loglevel error -i $o/old.mp4 -i $o/patch.mp4 -filter_complex "[0:v]split[p][q];[p]trim=end_frame=$2,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[q]trim=start_frame=$3,setpts=PTS-STARTPTS[d];[a][b][d]concat=n=3:v=1,fps=30" -c:v libx264 -preset veryfast -crf 14 -pix_fmt yuv420p $o/new.mp4 && mv $o/new.mp4 $o/silent.mp4
ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $o/silent.mp4
