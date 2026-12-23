import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("no","marb","all","light","sun","suck","loop")},"end":D})
N=A("no")-.12;Hh=w("no",4)-.12;M=A("marb")-.05;CB=w("light",3);S=A("sun")-.12;S2=w("sun",2)-.12;Y=w("sun",5)-.12;K=A("suck")-.12;L=A("loop")-.12
m.noise(300,[(0,.3),(N,.3),(M,.2),(CB,.25),(CB+.1,1.5),(S,.9),(Y,.4),(K,.3),(L,.3),(D,.3)],13)
c(.1,"bass-rumble-short",1);c(w("hook",4),"transform-deflate",-1);c(N,"whoosh-fast-soft",0);c(w("no",0),"impact-heavy-soft",1);c(w("no",2),"notification-failure-low",-5);c(Hh,"whoosh-fast-soft",0);c(w("no",4),"impact-heavy-soft",0);c(w("no",6),"notification-failure-low",-5)
c(M,"transform-deflate",1);c(w("marb",8),"pop-large-bubble",0);c(w("marb",8)+.05,"impact-heavy-soft",0);c(w("all",0),"props-splash",-5);c(w("all",2),"bass-rumble-short",2)
for i in range(6):c(w("all",4)+i*.11,"pop-small-bubble",-8)
c(CB-.9,"riser-1s-soft",2);c(CB,"impact-heavy-hard",4);c(CB+.03,"bass-rumble-long",4);c(w("light",6),"digital-power-down",-5);c(S,"whoosh-fast-soft",0);c(S2,"impact-heavy-hard",2);c(S2+.02,"bass-rumble-short",3);c(Y,"whoosh-medium-soft",0);c(w("sun",7),"transform-deflate",0);c(w("sun",11),"pop-small-bubble",-2)
c(K,"whoosh-medium-soft",0);c(w("suck",4)+.2,"digital-power-down",-2);c(w("suck",9),"notification-success-warm",-6);c(L,"whoosh-fast-soft",-1);c(w("loop",9),"notification-success-sparkle",-7)
m.finish()
