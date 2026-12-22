#!/bin/sh
# page.sh <film> "<title>": write the film's index.html
cat > "$(dirname "$0")/../$1/index.html" <<H
<!doctype html><html><head><meta charset="utf-8"><title>$2</title><link rel="icon" href="data:,">
<style>html,body{margin:0;background:#000;overflow:hidden}#w{position:relative;width:1080px;height:1920px}canvas{position:absolute;left:0;top:0}</style>
<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script></head>
<body><div id="w"><canvas id="g" width="1080" height="1920"></canvas><canvas id="h" width="1080" height="1920"></canvas></div><script type="module" src="film.js"></script></body></html>
H
