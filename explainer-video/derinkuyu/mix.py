import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"];HT=w("hook",2)-.02;DR=A("door")+2.05
m.pads([([45,52,57,60],0),([43,50,55,58],A("find")),([45,52,57,62],A("l1")),([48,55,60,64],A("live")),([41,48,56,60],A("door")),([45,52,57,64],A("shaft")),([38,50,57,60],A("deep")),([48,55,60,67],A("people")),([41,53,56,60],A("loop")),([45,52,57,60],D-.9)],[(0,.5),(A("live"),.7),(A("door"),.45),(A("deep"),.35),(A("people"),1),(B("people"),1),(A("loop")+1.2,.25),(D,.5)])
m.pulse([(0,1.4),(A("live"),1.7),(A("deep"),1.4),(A("people"),1.8),(A("loop"),1.1),(D,1.4)]);m.noise(420,[(0,.03),(A("shaft")-.2,.03),(A("shaft")+.8,.11),(B("shaft"),.10),(A("deep")+.5,.03),(D,.03)],seed=9);m.noise(95,[(0,.2),(A("deep"),.8),(D,.2)],3)
c(HT-.22,"whoosh-fast-soft",1);c(HT,"impact-heavy-hard",3);c(HT+.03,"cinematic-drum-big",0);c(HT+.12,"bass-rumble-short",1);c(HT+.45,"impact-heavy-soft",-1,1.2);c(w("find",4),"whoosh-slow-hard",0)
for tm in(A("l1")+.55,A("live")+.15,w("live",2)+.3,w("live",4)+.45,A("door")+.5):c(tm-.25,"whoosh-medium-soft",0);c(tm+.1,"data-number-land",-2)
c(A("door")+1.45,"bass-rumble-long",3);c(DR,"impact-heavy-hard",3);c(DR+.02,"cinematic-drum-big",0);c(A("shaft")+.5,"whoosh-slow-hard",2,.8);c(w("deep",2)-.35,"whoosh-slow-hard",1);c(w("deep",2)+.35,"cinematic-drum-big",0)
c(A("people")-.1,"riser-1s-soft",0);c(A("people")+1.2,"notification-success-warm",-2);c(A("loop")+.35,"digital-power-down",-2);c(w("loop",6)+.05,"whoosh-slow-hard",2)
m.finish()
