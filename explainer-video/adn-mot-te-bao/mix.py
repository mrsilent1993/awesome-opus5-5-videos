import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][min(i,len([x for x in W if x["line"]==l])-1)]["start"]
m.score({"hook":0,**{k:A(k) for k in("cell","two","nuc","ball","how","sun","loop")},"end":D})
N=A("nuc")-.12;T=A("ball")-.12;S=A("sun")-.1;L=A("loop")-.1;Z=w("loop",7)-.15
m.noise(160,[(0,.7),(B("hook"),.7),(B("hook")+.15,0),(N,0),(N+.1,.8),(T,.8),(T+.05,0),(S,0),(S+.3,.7),(L,.6),(L+.1,0),(Z,0),(Z+.1,.7),(D,.7)],3)
c(.25,"whoosh-slow-hard",-1,1.5);c(B("hook")+.05,"whoosh-medium-medium",0);c(w("cell",3),"notification-failure-low",-6);c(A("two")-.15,"whoosh-fast-soft",0);c(w("two",3)-.5,"riser-1s-soft",-1);c(w("two",6)+.1,"data-number-land",0);c(w("two",7),"pop-medium-bubble",-2)
c(N-.05,"whoosh-medium-soft",1);c(w("nuc",5),"impact-heavy-soft",0);c(T-.05,"whoosh-medium-medium",0)
for i in range(9):c(w("ball",3)+i*.3,"whoosh-fast-soft",-7+i*.5)
c(A("how")-.15,"pop-large-bubble",1);c(w("how",5),"digital-scan-clear",-6);c(w("how",7)-.1,"whoosh-slow-hard",0,1.1);c(S-.05,"whoosh-medium-soft",0)
st=w("sun",9)-.15;c(st,"whoosh-fast-soft",1);c(w("sun",13),"whoosh-fast-soft",1)
for i in range(6):c(w("sun",15)+i*.14,"whoosh-fast-soft",-3)
c(w("sun",15),"cinematic-drum-big",0);c(w("sun",15)+.1,"bass-rumble-long",0);c(L-.05,"notification-success-warm",-3)
for i in range(6):c(L+i*.08,"pop-small-bubble",-6)
c(Z-.35,"whoosh-slow-hard",0,1.0);c(D-.3,"pop-medium-bubble",-3)
m.finish()
