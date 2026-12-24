#!/bin/sh
# hang-doi.sh <list>: works through "film name" lines one by one; lines may be appended while it runs. Finished films are noted in <list>.xong
cd "$(dirname "$0")/.."; L=$1; touch $L.xong; idle=0
while [ $idle -lt 60 ]; do n=$(grep -vxFf $L.xong $L | grep . | head -1)
 if [ -z "$n" ]; then idle=$((idle+1)); sleep 10; continue; fi
 idle=0; set -- $n; [ -s "$1/$2.mp4" ] && [ "$1/$2.mp4" -nt "$1/film.js" ] && tail -1 $1/out/hang.log 2>/dev/null | grep -q "^DONE" || sh _chung/hang.sh $1 $2 > $1/out/hang.log 2>&1; echo "$n" >> $L.xong; echo "$(date +%T) $1 $(tail -1 $1/out/hang.log 2>/dev/null)"
done
