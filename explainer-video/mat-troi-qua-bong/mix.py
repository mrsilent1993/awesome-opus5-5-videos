import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("earth","moon","jup","nep","star","void","loop")},"end":D})
S0=A("star")-.12;L=A("loop")-.14;K=w("loop",5)
m.noise(900,[(0,.25),(S0,.25),(S0+.1,.03),(L,.03),(L+.1,.25),(D,.25)],5)
c(w("hook",3),"transform-deflate",0);c(w("hook",6),"pop-medium-bubble",-2);c(w("hook",7)-.05,"whoosh-slow-hard",0,1.5);c(w("earth",3),"notification-success-sparkle",-5);c(A("moon"),"whoosh-medium-soft",-2);c(w("moon",3),"data-number-land",-3)
c(A("jup")-.1,"whoosh-slow-hard",2,.9);c(w("jup",3),"impact-heavy-soft",-2);c(A("nep")-.1,"whoosh-slow-hard",2,1.1);c(w("nep",3),"impact-heavy-soft",-2);c(S0,"whoosh-medium-medium",1);c(w("star",7),"pop-large-bubble",-1);c(w("star",8),"riser-1s-soft",0);c(w("star",11),"impact-heavy-hard",2);c(w("star",11)+.02,"bass-rumble-long",1)
c(L,"whoosh-fast-soft",0);c(K,"impact-heavy-hard",1);c(K+.03,"whoosh-fast-soft",3);c(D-.45,"pop-small-bubble",-4)
m.finish()
