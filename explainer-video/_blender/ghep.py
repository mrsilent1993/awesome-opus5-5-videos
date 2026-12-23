# ghep.py film...: DATA + thu-vien.py + <film>/canh.py -> $S/bl/<film>.py (one file Blender can run anywhere)
import json,sys,os
H=os.path.dirname(os.path.abspath(__file__))
for f in sys.argv[1:]:
    d=json.load(open(f"{H}/../{f}/timing.json"));W=json.load(open(f"{H}/../{f}/audio/script-words.json"));W=W if isinstance(W,list) else W["words"];q={}
    for w in W:q.setdefault(w["line"],[]).append(round(w["start"],3))
    s="DATA="+repr({"duration":d["duration"],"lines":[{k:l[k] for k in("id","start","end")} for l in d["lines"]],"words":q})+"\n"+open(H+"/thu-vien.py").read()+open(f"{H}/../{f}/canh.py").read()+"\nrender()\n"
    compile(s,f,"exec");open(f"{os.environ['S']}/bl/{f}.py","w").write(s)
