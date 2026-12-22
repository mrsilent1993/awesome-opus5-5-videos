import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][min(i,len([x for x in W if x["line"]==l])-1)]["start"]
m.score({"hook":0,**{k:A(k) for k in("eif","burj","two","name","water","mud","rift","loop")},"end":D})
E0=w("eif",3)-.35;B0=w("burj",3)-.3;C0=A("two")+.35;TP=w("two",7)-.15;G0=A("name")-.12;G1=A("mud")-.1;R0=A("rift")-.05;L0=A("loop")-.1
m.noise(620,[(0,.24),(A("eif"),.2),(E0,.03),(TP,.03),(TP+.7,.24),(G0-.1,.2),(G0,0),(L0-.1,0),(L0+.1,.24),(D,.24)],seed=5);m.noise(80,[(0,0),(R0-.1,0),(R0+.6,1.2),(B("rift"),1.4),(L0,0),(D,0)],3)
for t in(E0,B0,C0):c(t-.05,"whoosh-medium-medium",0);c(t+.32,"props-splash",4);c(t+.9,"impact-heavy-soft",0)
c(TP,"whoosh-slow-hard",1,1.1);c(TP+.85,"pop-large-bubble",-1);c(G0-.05,"whoosh-medium-medium",1)
for i in range(5):c(A("water")+.1+i*.09,"pop-medium-bubble",-3)
c(w("water",3),"notification-success-warm",-6);c(G1-.05,"props-splash",1);c(w("mud",7)-.1,"faller-2s-strong",-2);c(w("mud",11),"impact-heavy-hard",0);c(w("mud",11)+.05,"bass-rumble-long",0)
c(R0,"whoosh-slow-hard",1,1.2);c(w("rift",5),"cinematic-drum-big",0);c(w("rift",5)+.1,"bass-rumble-long",2);c(L0-.05,"props-splash",1)
m.finish()
