import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("name","size","eat","belt","fly","die","loop")},"end":D})
X1=w("hook",6)-.12;N=A("name")-.12;Z=A("size")-.12;E=A("eat")-.14;J=A("fly")-.12;Q=A("die")-.12;XP=w("die",7);XD=w("die",8)-.12;L=A("loop")-.14
m.noise(420,[(0,.2),(X1,.2),(X1+.3,1),(N,.9),(N+.1,.12),(Z,.12),(Z+.8,.8),(E,.6),(J,.6),(J+.1,1),(Q,.9),(XP,.9),(XD,.6),(XD+.4,.2),(D,.2)],8)
c(X1,"whoosh-slow-hard",1,1.0);c(X1+.27,"impact-heavy-hard",2);c(X1+.3,"bass-rumble-long",2);c(N,"whoosh-medium-soft",0);c(w("name",2),"notification-success-sparkle",-4);c(w("name",10),"pop-medium-bubble",-4)
c(Z,"riser-1s-soft",1);c(w("size",3)+.1,"cinematic-drum-big",2);c(E,"whoosh-fast-soft",0)
for i,x in enumerate((2,4,6,8)):c(w("eat",x),"impact-heavy-hard",i*.6);c(w("eat",x)+.02,"bass-rumble-short",0)
c(A("belt")+.1,"whoosh-slow-hard",1,1.4);c(w("belt",6),"cinematic-drum-big",1);c(J,"whoosh-fast-soft",1);c(w("fly",13)+.3,"data-number-land",0)
c(Q,"digital-power-down",-3);c(XP-1.0,"riser-1s-soft",2);c(XP,"impact-heavy-hard",4);c(XP+.03,"bass-rumble-long",4);c(XP+.05,"cinematic-drum-big",3);c(XD+.5,"notification-success-sparkle",-5);c(L,"whoosh-fast-soft",0)
m.finish()
