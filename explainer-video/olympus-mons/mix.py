import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("ev","ol","two","wide","slope","edge","loop")},"end":D})
m.noise(380,[(0,.10),(A("wide"),.10),(A("wide")+1,.03),(A("slope")+.1,.16),(A("edge"),.16),(A("edge")+2,.10),(D,.10)],seed=8)
c(A("ev")-.05,"whoosh-medium-soft",0);c(A("ol")-.05,"whoosh-slow-hard",1);c(A("ol")+1.05,"data-number-land",-2);c(A("two")+.05,"faller-2s-strong",-6);c(A("two")+.62,"impact-heavy-hard",1);c(A("two")+.65,"bass-rumble-short",0)
c(A("wide")+.05,"whoosh-slow-hard",2);c(A("wide")+1.1,"data-number-land",-3);c(w("wide",8),"digital-scan-clear",-4);c(A("slope")-.05,"whoosh-fast-soft",1)
for i in range(5):c(A("slope")+.45+i*.75,"impact-heavy-soft",-12)
c(A("edge")-.1,"whoosh-fast-soft",1);c(w("edge",4),"whoosh-slow-hard",2);c(w("edge",6)+.5,"impact-heavy-hard",0);c(w("edge",6)+.55,"bass-rumble-long",0);c(A("loop")+.1,"whoosh-medium-soft",-2)
m.finish()
