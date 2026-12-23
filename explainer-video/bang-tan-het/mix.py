import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("rise","lib","city","ant","sea","time","loop")},"end":D})
C,Q,S,T,L=[A(k)-.12 for k in("city","ant","sea","time","loop")];I=w("ant",9)-.12;R=A("rise")-.1
m.noise(620,[(0,.45),(R,.5),(R+1,1.3),(C,.9),(C+.2,1.3),(Q,.9),(Q+.1,.1),(I,.1),(I+.1,.5),(S,.4),(S+.1,.05),(L,.05),(L+.1,.45),(D,.45)],7)
c(R,"whoosh-slow-hard",2,1.6);c(R+.1,"bass-rumble-long",3);c(R+.3,"props-splash",-2);c(w("rise",6),"data-number-land",-1);c(w("lib",10),"props-splash",-4);c(C,"whoosh-medium-medium",0);c(C+.1,"bass-rumble-short",3);c(w("city",4),"props-splash",1);c(w("city",4)+.05,"impact-heavy-hard",2)
c(Q,"whoosh-medium-soft",0);c(w("ant",8),"impact-heavy-soft",1);c(I,"whoosh-medium-medium",0)
for i in range(5):c(w("ant",11)+i*.13,"pop-medium-bubble",-7+i)
c(w("ant",13),"impact-heavy-hard",1);c(S,"whoosh-fast-soft",0);c(w("sea",7),"notification-success-sparkle",-8);c(w("sea",13),"notification-success-warm",-4);c(T,"whoosh-medium-soft",0);c(w("time",5),"data-number-land",-1);c(L,"whoosh-fast-soft",0);c(w("loop",4),"bass-rumble-short",2)
m.finish()
