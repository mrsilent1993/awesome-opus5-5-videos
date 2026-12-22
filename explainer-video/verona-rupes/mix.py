import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][min(i,len([x for x in W if x["line"]==l])-1)]["start"]
m.score({"hook":0,**{k:A(k) for k in("mir","high","grav","ten","min","fast","loop")},"end":D})
G=A("grav")-.12;N=A("min")-.05;F=A("fast")-.1;HIT=w("fast",11)+.1;L=A("loop")-.1
# no air on Miranda: only the suit (low hum) and what the ground sends up
m.noise(140,[(0,.35),(A("high"),.5),(G,.35),(N,.5),(F,.9),(HIT-.02,1.5),(HIT+.1,.3),(L,.35),(D,.35)],3)
c(.35,"impact-heavy-soft",-8);c(.85,"impact-heavy-soft",-8);c(A("mir")-.2,"whoosh-slow-hard",0,1.1);c(w("mir",7)-.1,"cinematic-drum-big",-3);c(A("high")-.2,"whoosh-medium-medium",0);c(w("high",3)-.1,"riser-1s-soft",-2,.7);c(w("high",5),"data-number-land",0)
c(w("high",7)+.2,"impact-heavy-hard",-1);c(w("high",10)+.28,"impact-heavy-hard",0);c(w("high",10)+.3,"bass-rumble-short",0);c(G-.05,"whoosh-medium-soft",0);c(w("grav",5),"whoosh-fast-soft",1);c(w("grav",8)+.1,"whoosh-fast-soft",1);c(w("ten",3)+.4,"data-number-land",-1)
c(N+.1,"whoosh-slow-hard",1,1.3);c(w("min",3),"faller-2s-strong",-3);c(F-.05,"whoosh-medium-medium",1);c(HIT-1.0,"riser-1s-soft",1);c(HIT,"impact-heavy-hard",3);c(HIT+.02,"bass-rumble-long",2);c(L-.05,"whoosh-medium-soft",0);c(w("loop",3),"pop-large-bubble",0)
m.finish()
