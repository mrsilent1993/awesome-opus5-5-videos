#!/bin/sh
# giong.sh <film>...: voices, word times and page for new films
cd "$(dirname "$0")/.."; PY=~/.cache/video-explainer/venv/bin/python
for f in "$@"; do $PY _chung/voice.py $f >/tmp/v_$f.log 2>&1 || { tail -5 /tmp/v_$f.log; continue; }; $PY _chung/words.py $f; sh _chung/page.sh $f $f; grep -E "^[0-9.]+ [0-9.]+ [a-z]+|total" /tmp/v_$f.log | cut -c1-300; done
