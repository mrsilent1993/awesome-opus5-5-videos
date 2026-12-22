import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][min(i,len([x for x in W if x["line"]==l])-1)]["start"]
m.score({"hook":0,**{k:A(k) for k in("dive","deep","glass","fast","many","cut","fix","loop")},"end":D})
D0=A("deep")-.12;C0=A("glass")-.12;F0=A("fast")-.1;K0=A("cut")-.1;X0=A("fix")-.1;SP=w("fix",8)-.12;L0=A("loop")-.1;SN=w("cut",10)+.12
m.noise(700,[(0,.2),(D0-.05,.2),(D0,0),(X0-.05,0),(X0,.25),(SP,.25),(SP+.05,0),(L0,0),(L0+.1,.2),(D,.2)],5);m.noise(90,[(0,0),(D0,0),(D0+.2,1.0),(C0,.8),(C0+.05,0),(K0,0),(K0+.1,.9),(X0,.6),(X0+.1,.1),(D,0)],3)
c(.2,"pop-medium-bubble",0);c(B("hook")-.55,"whoosh-fast-soft",1);c(w("dive",2),"notification-failure-low",-2);c(w("dive",4),"whoosh-medium-medium",1);c(D0-.05,"props-splash",4);c(D0+1.7,"data-number-land",-2);c(w("deep",12)-.2,"whoosh-medium-soft",-1)
c(C0-.05,"whoosh-medium-medium",0);c(w("glass",4)-.1,"whoosh-fast-soft",-2)
for i in range(5):c(w("glass",7)+i*.28,"digital-scan-clear",-9)
c(F0,"whoosh-fast-soft",1);c(w("fast",0)+.15,"riser-2s-soft",-1,1.7);c(w("fast",7)+.45,"notification-success-sparkle",-3);c(w("fast",8)+.05,"faller-2s-strong",-7);c(A("many")-.1,"whoosh-slow-hard",0,1.1)
for i in range(8):c(A("many")+.1+i*.19,"pop-small-bubble",-6)
c(K0-.05,"whoosh-medium-soft",0);c(w("cut",7),"bass-rumble-long",1);c(SN,"impact-heavy-hard",2);c(SN+.02,"digital-power-down",0)
c(X0-.05,"whoosh-medium-medium",0);c(w("fix",3),"impact-heavy-soft",-1);c(w("fix",5)-.05,"riser-1s-soft",-1);c(SP+.38*(L0-SP),"digital-power-up",1);c(SP+.68*(L0-SP),"notification-success-warm",-3);c(L0-.05,"whoosh-fast-soft",0);c(w("loop",4),"notification-success-sparkle",-2);c(D-1.0,"pop-medium-bubble",-3)
m.finish()
