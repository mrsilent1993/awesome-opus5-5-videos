import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][min(i,len([x for x in W if x["line"]==l])-1)]["start"]
m.score({"hook":0,**{k:A(k) for k in("nuc","pep","mass","rest","all","why","loop")},"end":D})
S0=A("why")-.12;S1=w("why",8)-.3;L0=A("loop")-.1;CB=w("all",13)-.05
m.noise(1100,[(0,.10),(A("nuc"),.10),(w("nuc",7),.0),(A("rest"),0),(A("rest")+1,.14),(w("all",8),.18),(CB,0),(L0,0),(L0+.2,.10),(D,.10)],seed=5);m.noise(90,[(0,.1),(w("hook",9),.8),(w("nuc",3),.3),(A("pep"),.05),(A("rest"),.05),(A("rest")+1,.7),(A("all"),.4),(CB,.1),(S1,.1),(S1+.2,.8),(L0,.3),(D,.1)],3)
c(w("hook",1)-.1,"digital-power-up",-2);c(w("hook",9)+.05,"impact-heavy-soft",0);c(w("nuc",3),"whoosh-slow-hard",2,1.4);c(w("nuc",7)+.2,"data-number-land",1);c(A("mass")+.2,"impact-heavy-hard",-1);c(A("mass")+.25,"bass-rumble-long",0)
c(A("rest")+.05,"whoosh-slow-hard",1,1.2);c(w("rest",10),"digital-radio",-7)
for i in range(7):c(A("all")+.05+i*.08,"pop-small-bubble",-6)
c(w("all",8),"riser-1s-soft",1,CB-w("all",8));c(CB,"impact-heavy-hard",0);c(CB+.02,"transform-deflate",-3)
c(S0-.05,"whoosh-medium-soft",0);c(S0+.15,"impact-heavy-soft",-3);c(S1-.05,"whoosh-medium-medium",0);c(w("why",10)-.05,"whoosh-fast-soft",1);c(w("why",10)+.1,"impact-heavy-soft",0);c(L0-.05,"whoosh-medium-medium",0);c(L0+.2,"digital-power-down",-5)
m.finish()
