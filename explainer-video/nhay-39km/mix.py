import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][min(i,len([x for x in W if x["line"]==l])-1)]["start"]
m.score({"hook":0,**{k:A(k) for k in("quiet","thirty","max","thick","who","chute","loop")},"end":D})
J=w("hook",6)+.12;W0=A("who")-.12;C0=A("chute")-.12;OP=w("chute",9)+.05;G0=A("loop")-.22;S=w("thirty",5);L=w("loop",6)-.14
# wind follows the air: almost none at the top, a roar lower down
m.noise(900,[(0,.03),(J,.04),(A("thirty"),.10),(S,.35),(A("max"),.45),(A("thick"),.55),(B("thick"),1.1),(W0,1.0),(W0+.1,.05),(C0,.05),(C0+.1,1.1),(OP,1.1),(OP+.35,.22),(G0,.15),(L,.1),(L+.1,.03),(D,.03)],5);m.noise(110,[(0,.1),(S-.1,.2),(S,1.2),(B("max"),1.0),(W0,.6),(W0+.1,0),(C0,.6),(OP,.6),(OP+.3,0),(D,.1)],3)
c(J-.05,"whoosh-slow-hard",0,1.2);c(A("thirty")-.2,"riser-2s-soft",0,S-A("thirty")+.2);c(S,"impact-heavy-hard",3);c(S+.03,"cinematic-drum-big",1);c(S+.06,"bass-rumble-long",2);c(w("max",1),"data-number-land",0);c(w("max",2),"impact-heavy-hard",-1);c(A("thick")+.1,"whoosh-slow-hard",0,1.2);c(w("thick",7),"faller-2s-strong",-2)
c(W0,"whoosh-medium-medium",0);c(w("who",1),"pop-medium-bubble",-3);c(w("who",1)+.3,"pop-medium-bubble",-3);c(w("who",4),"notification-success-warm",-4);c(C0,"whoosh-medium-medium",0);c(w("chute",3),"riser-1s-soft",-1);c(w("chute",7),"data-number-land",0);c(OP,"impact-heavy-soft",2);c(OP,"whoosh-medium-medium",2)
c(G0,"whoosh-medium-soft",0);c(w("loop",2)+.05,"impact-heavy-soft",0);c(w("loop",3),"notification-success-sparkle",-3);c(L-.05,"whoosh-fast-soft",0)
m.finish()
