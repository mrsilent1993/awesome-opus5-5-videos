import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("edge","but","why","ride","cable","snag","loop")},"end":D})
E,U,Y,R,C,P,L=[A(k)-.12 for k in("edge","but","why","ride","cable","snag","loop")];SN=w("snag",13)+.05
m.noise(520,[(0,.08),(E,.1),(E+.1,1.1),(w("edge",3),.6),(U,.1),(R,.1),(R+.1,.3),(C,.3),(P,.1),(D,.08)],14)
c(.6,"pop-medium-bubble",-2);c(w("hook",6)-.2,"whoosh-medium-soft",0);c(w("hook",8),"notification-success-warm",-4);c(E,"whoosh-slow-hard",1,1.3);c(E+.1,"riser-2s-soft",1,1.6);c(w("edge",3),"impact-heavy-soft",1);c(w("edge",8),"data-number-land",-4)
c(U,"whoosh-slow-hard",1,1.4);c(w("but",5)+.35,"impact-heavy-hard",1);c(w("but",5)+.37,"cinematic-drum-big",0);c(Y,"whoosh-medium-soft",-1);c(w("why",5),"pop-medium-bubble",-4);c(w("why",14),"notification-success-sparkle",-6);c(R,"whoosh-medium-soft",0);c(w("ride",7),"data-number-land",-2)
c(C,"whoosh-slow-hard",1,1.3);c(C+.05,"riser-1s-soft",0);c(w("cable",12),"impact-heavy-soft",1);c(P,"whoosh-fast-soft",0);c(w("snag",1),"notification-failure-low",-4);c(SN-1.2,"riser-1s-soft",2);c(SN,"impact-heavy-hard",4);c(SN+.02,"bass-rumble-long",3);c(L,"whoosh-fast-soft",0)
for i in range(4):c(w("loop",3)+i*.22,"pop-small-bubble",-6)
m.finish()
