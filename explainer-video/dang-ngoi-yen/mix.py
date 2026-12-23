import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("spin","orb","gal","lap","feel","dist","loop")},"end":D})
E,O,G,S,Q=[A(k)-.12 for k in("spin","orb","gal","feel","dist")];J=w("spin",10)-.1;T=w("lap",10)-.12
m.noise(600,[(0,.08),(E,.08),(E+.8,.8),(O,.9),(O+.1,1.1),(G,1),(G+.1,.4),(T,.3),(T+.1,.4),(S,.3),(S+.1,.06),(D,.08)],12)
c(E,"whoosh-slow-hard",1,1.1);c(w("spin",5),"data-number-land",-3);c(J,"whoosh-fast-soft",2);c(O,"whoosh-medium-medium",1);c(O+.1,"bass-rumble-short",2);c(w("orb",8),"data-number-land",-2);c(G,"riser-1s-soft",1);c(G+1.0,"impact-heavy-soft",1);c(w("gal",8),"impact-heavy-hard",2);c(w("gal",8)+.03,"cinematic-drum-big",1)
c(A("lap")+.1,"whoosh-slow-hard",-1,2.0);c(w("lap",6)+.4,"notification-success-sparkle",-5);c(T,"whoosh-fast-soft",0)
for i in range(6):c(T+.35+i*.42,"impact-heavy-soft",-5)
c(S,"whoosh-medium-soft",-2);c(Q,"pop-medium-bubble",-4);c(w("dist",8),"data-number-land",-1);c(w("loop",4),"notification-success-warm",-6)
m.finish()
