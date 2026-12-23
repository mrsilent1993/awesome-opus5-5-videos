import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("mil","bil","tri","up","top","cnt","loop")},"end":D})
Z=A("bil")-.1;R=w("bil",3);T0=A("tri")-.1;N=A("cnt")-.12;L0=A("loop")-.14;L1=w("loop",7)-.12
m.noise(700,[(0,.25),(Z,.25),(R,.7),(T0,.7),(w("up",9),.4),(w("top",3),.05),(N,.05),(N+.1,.22),(D,.25)],6)
c(.0,"impact-heavy-soft",0);c(w("mil",7),"data-number-land",-3);c(Z,"riser-1s-soft",1,R-Z+.1);c(Z+.05,"whoosh-slow-hard",0,1.2);c(R+.25,"impact-heavy-hard",2);c(w("bil",6),"data-number-land",-3)
c(w("tri",2)-.05,"riser-2s-soft",1);c(w("tri",2),"bass-rumble-long",1);c(w("up",4),"whoosh-fast-soft",1);c(w("up",8),"whoosh-medium-medium",0);c(w("up",12),"digital-radio",-6);c(w("up",13)+.2,"whoosh-medium-soft",0);c(w("top",3)-1,"riser-1s-soft",1);c(w("top",3),"impact-heavy-hard",3);c(w("top",3)+.02,"cinematic-drum-big",2)
c(N,"whoosh-medium-soft",0)
for i in range(14):c(N+.1+i*.22+.38,"pop-small-bubble",-9)
c(w("cnt",9)+.3,"data-number-land",0);c(L0,"whoosh-fast-soft",0)
for i,x in enumerate((2,4,6)):c(w("loop",x),"pop-medium-bubble",-4+i*2)
c(L1,"whoosh-fast-soft",1);c(w("loop",9),"notification-success-sparkle",-5)
m.finish()
