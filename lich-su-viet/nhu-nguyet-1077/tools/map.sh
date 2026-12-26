#!/bin/sh
# two rows of top-down maps of the battle, for tuning the script
cd "$(dirname "$0")/.."; npx tsc --noEmit && npx vite build >/dev/null 2>&1 && node tools/render.mjs map 5,14,20,23,26,29,31,34 && cp out/map.png out/map1.png && node tools/render.mjs map 36,39,46,49,59,63,69,74 && convert out/map1.png out/map.png -append out/map2.png
