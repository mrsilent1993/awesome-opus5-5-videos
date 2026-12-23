#!/bin/sh
# day.sh <scene.py> <kernel name>: put the scene into the Kaggle runner and push it (private). Needs KUSER (Kaggle user name) and S. The token is added by the proxy.
D=$(cd "$(dirname "$0")";pwd);O=$S/kpush/$2;mkdir -p $O
python3 - "$D" "$1" "$2" "$O" "$(cat $S/bl/ver)" <<'P'
import sys,json,os
D,sc,name,O,ver=sys.argv[1:]
s=open(D+"/kaggle-chay.py").read().replace("@VER@",ver).replace("@SCENE@",repr(open(D+"/"+sc).read()))
open(O+"/run.py","w").write(s);compile(s,"run.py","exec")
json.dump(dict(id=os.environ["KUSER"]+"/"+name,title=name,code_file="run.py",language="python",kernel_type="script",is_private="true",enable_gpu="true",enable_internet="true",machine_shape="NvidiaTeslaT4",dataset_sources=[],competition_sources=[],kernel_sources=[],model_sources=[]),open(O+"/kernel-metadata.json","w"))
P
KAGGLE_USERNAME=$KUSER KAGGLE_KEY=00000000000000000000000000000000 $S/kg/bin/kaggle kernels push -p $O -t 3600
