#!/bin/sh
# two rows of top-down maps of the battle, for tuning the script
cd "$(dirname "$0")/.."; npx tsc --noEmit && npx vite build >/dev/null 2>&1 && node tools/render.mjs map 10,17,20,23,27,31,34,38 && cp out/map.png out/map1.png && node tools/render.mjs map 44,48,50,52,56,60,67,74 && convert out/map1.png out/map.png -append out/map2.png
