#!/bin/sh
# cai-nhac.sh: set up the composer (huashu-motion, MIT, pinned) and the recorded instruments (~37 MB) on a fresh machine. About 5 minutes.
set -e; B=/home/user; P=$HOME/.cache/huashu-motion/samples/.src; mkdir -p $P/raw $B/alchaincyf $B/sgossner $B/sfzinstruments
H=$B/alchaincyf/huashu-motion; [ -d $H ] || git clone -q https://github.com/alchaincyf/huashu-motion $H; git -C $H checkout -q eae3d7f
ln -sfn $H/skills/huashu-motion $HOME/.claude/skills/huashu-motion
V=$B/sgossner/vsco-2-ce; S=$B/sfzinstruments/salamandergrandpiano
[ -d $V ] || git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/sgossner/vsco-2-ce $V
[ -d $S ] || git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/sfzinstruments/salamandergrandpiano $S
python3 - "$V" "$S" "$P" <<'P'
import sys,subprocess as sp,json,re,os
V,S,P=sys.argv[1:]
for d,n,sha,r in((V,"sgossner_VSCO-2-CE","44030090",r"^(Strings/(Violin Section/(susVib|Trem|Pizz|Spic)|Viola Section/(susvib|trem)|Cello Section/(susvib|trem|pizzT|spic)|Solo Contrabass/SusVib|Solo Violin/Arco Vib|Harp)|Percussion/(Glock|Marimba)|Brass/F Horn/sus)/[^/]+$"),(S,"sfzinstruments_SalamanderGrandPiano","3382bf94",r"^Samples/([A-G]#?\dv(4|8|12|16)|rel\d+)\.flac$")):
    f=sp.run(["git","-C",d,"ls-tree","-r","--name-only","-z","HEAD"],capture_output=True,text=True).stdout.split("\0")[:-1]
    json.dump({"tree":[{"type":"blob","path":x} for x in f]},open(f"{P}/{n}@{sha}.json","w"))
    open(d+"/.git/want","w").write("\0".join(x for x in f if re.search(r,x)))
    if not os.path.lexists(f"{P}/raw/{n}"):os.symlink(d,f"{P}/raw/{n}")
P
for d in $V $S; do git -C $d -c gc.auto=0 checkout -q HEAD --pathspec-from-file=.git/want --pathspec-file-nul & done; wait
node $H/cli/om.js samples build piano violins violas celli basses violin trem pizz spic harp glock marimba horn
