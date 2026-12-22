import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][min(i,len([x for x in W if x["line"]==l])-1)]["start"]
m.score({"hook":0,**{k:A(k) for k in("cloud","probe","heat","deep","metal","loop")},"end":D})
C0=A("cloud")-.28;D0=w("deep",10)-.1;D1=A("metal")+.02;L0=A("loop")-.05
m.noise(700,[(0,.01),(C0-.4,.03),(C0+.1,.40),(A("probe"),.34),(A("heat"),.24),(B("heat"),.10),(D0,.02),(L0,.01),(D,.01)],seed=5);m.noise(85,[(0,.03),(C0,.3),(A("heat"),.7),(D0-.1,1.2),(D0+.05,.25),(D1,.25),(D1+.1,1.2),(L0-.1,1.1),(L0+.05,.03),(D,.03)],3)
c(.45,"whoosh-slow-hard",0,1.4);c(C0-.05,"whoosh-medium-medium",2);c(C0+.05,"impact-heavy-soft",-2)
c(w("probe",3)-.1,"whoosh-medium-soft",1);c(w("probe",3)+.7,"digital-radio",-4)
for i in range(5):c(w("probe",7)+i*.32,"data-number-land",-8)
c(w("heat",5),"riser-1s-soft",-2);c(w("heat",10),"impact-heavy-hard",0);c(w("heat",12)+.1,"digital-power-down",0);c(B("heat")-.1,"faller-2s-strong",-3)
c(A("deep")+.5,"bass-rumble-long",2);c(D0-.9,"riser-1s-soft",1,.9);c(D0,"impact-heavy-soft",0);c(D1,"cinematic-drum-big",1);c(D1+.1,"bass-rumble-long",1);c(w("metal",3),"digital-power-up",-6)
c(L0-.25,"whoosh-slow-hard",2,1.2);c(w("loop",6),"notification-success-warm",-7)
m.finish()
