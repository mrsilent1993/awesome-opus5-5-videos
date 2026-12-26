#!/bin/sh
# xem.sh t1,t2,...  -> out/sheet.jpg
cd "$(dirname "$0")/.."; npx tsc --noEmit && npx vite build >/dev/null 2>&1 || exit 1; rm -f out/s_*.jpg; node tools/render.mjs stills $1 4 >/dev/null; montage out/s_*.jpg -resize 400x -tile ${2:-6}x -geometry +4+4 -quality 88 out/sheet.jpg
