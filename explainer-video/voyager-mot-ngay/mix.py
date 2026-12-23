import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("left","fast","far","rec","bulb","star","loop")},"end":D})
E,Q,P,R,K,T,L=[A(k)-.12 for k in("left","fast","far","rec","bulb","star","loop")];N=w("fast",6)-.12
m.noise(260,[(0,.35),(Q,.35),(Q+.1,.9),(N,.9),(P,.4),(K,.35),(K+.1,.12),(T,.12),(T+.1,.35),(D,.35)],9)
c(.1,"digital-radio",-3);c(w("hook",5),"digital-scan-clear",-4);c(E,"whoosh-medium-soft",0);c(E+.15,"bass-rumble-short",2);c(w("left",5),"data-number-land",-4);c(Q,"whoosh-fast-soft",2);c(w("fast",2),"data-number-land",-3);c(N,"whoosh-medium-medium",0);c(w("fast",13),"notification-success-warm",-6)
c(P,"digital-power-up",-6);c(w("far",7)+.1,"impact-heavy-soft",0);c(w("far",13)+.1,"impact-heavy-soft",1);c(w("far",14)+.2,"riser-2s-soft",0,1.6);c(w("far",18)+.15,"impact-heavy-hard",3);c(w("far",18)+.17,"cinematic-drum-big",1)
c(R,"whoosh-medium-soft",0);c(w("rec",8),"data-number-land",-3);c(K,"whoosh-medium-soft",-1);c(K+.35,"props-splash",-14);c(w("bulb",8),"pop-medium-bubble",-3);c(T,"whoosh-slow-hard",0,1.2);c(w("star",8),"data-number-land",0);c(w("star",8)+.05,"bass-rumble-long",1);c(L,"whoosh-fast-soft",-1);c(w("loop",1),"digital-radio",-3)
m.finish()
