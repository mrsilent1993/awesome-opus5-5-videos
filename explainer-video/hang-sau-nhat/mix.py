import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][min(i,len([x for x in W if x["line"]==l])-1)]["start"]
m.score({"hook":0,**{k:A(k) for k in("ent","eif","burj","camp","bot","flood","loop")},"end":D})
W0=w("flood",4)-.35;SW=A("loop")+.62
m.noise(480,[(0,.12),(1.2,.03),(A("ent"),.02),(SW-.1,.02),(SW+.1,.12),(D,.12)],seed=5);m.noise(150,[(0,.02),(2,.12),(W0-.4,.18),(W0+.5,.9),(B("flood"),.8),(SW-.1,.1),(SW+.1,.02),(D,.02)],3);m.noise(900,[(0,0),(W0-.3,0),(W0+.6,.30),(B("flood"),.24),(SW-.2,0),(D,0)],seed=8)
c(.35,"whoosh-medium-soft",-1)
for i,t in enumerate([1.5,2.3,B("camp")-2.6,w("bot",9)+.2,w("bot",11)]):c(t,"pop-small-bubble",-5)
c(A("ent")-.05,"whoosh-slow-hard",0,1.1);c(A("eif")+.05,"whoosh-medium-medium",0);c(A("eif")+1.0,"impact-heavy-soft",0);c(A("burj")+.05,"whoosh-medium-medium",1);c(A("burj")+.85,"impact-heavy-hard",-1);c(A("camp")+.0,"whoosh-slow-hard",1,1.0);c(A("camp")+.75,"impact-heavy-soft",-4);c(w("camp",5)-.1,"whoosh-slow-hard",0,1.0);c(A("bot")+.2,"faller-2s-strong",-3);c(A("bot")+1.7,"impact-heavy-hard",0);c(A("bot")+1.75,"bass-rumble-long",0);c(w("bot",9)-.5,"whoosh-medium-soft",1)
c(W0-.6,"riser-1s-soft",0,.7);c(W0+.05,"props-splash",3);c(W0+.05,"cinematic-drum-big",0);c(W0+.3,"bass-rumble-long",2);c(SW-.6,"riser-1s-soft",0,.6);c(SW,"notification-success-warm",-4)
m.finish()
