#!/bin/sh
# day-phim.sh <film> <kernel name> <gpu|cpu> '<json: spp,pct,limit,start,step,frames>': push one film to Kaggle (private). Needs KUSER and S; the proxy adds the token.
D=$(cd "$(dirname "$0")";pwd);O=$S/kpush/$2;mkdir -p $O;python3 $D/ghep.py $1 || exit 1
python3 - "$D" "$1" "$2" "$3" "$4" "$O" "$(cat $S/bl/ver)" <<'P'
import sys,json,os
D,f,name,kind,arg,O,ver=sys.argv[1:];a=dict(spp=96,pct=100,limit=39000);a.update(json.loads(arg))
s=open(D+"/kaggle-phim.py").read().replace("@VER@",ver).replace("@ARG@",repr(a)).replace("@SCENE@",repr(open(f"{os.environ['S']}/bl/{f}.py").read()));compile(s,"r","exec");open(O+"/run.py","w").write(s)
m=dict(id=os.environ["KUSER"]+"/"+name,title=name,code_file="run.py",language="python",kernel_type="script",is_private="true",enable_gpu="true" if kind=="gpu" else "false",enable_internet="true",dataset_sources=[],competition_sources=[],kernel_sources=[],model_sources=[])
if kind=="gpu":m["machine_shape"]="NvidiaTeslaT4"
json.dump(m,open(O+"/kernel-metadata.json","w"))
P
KAGGLE_USERNAME=$KUSER KAGGLE_KEY=00000000000000000000000000000000 $S/kg/bin/kaggle kernels push -p $O
