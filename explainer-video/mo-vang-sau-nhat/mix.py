import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("burj","canyon","deep","heat","ice","ride","gold","loop")},"end":D})
m.noise(500,[(0,.05),(1,.10),(A("burj")+1,.03),(B("deep"),.06),(A("gold"),.02),(A("loop")+.7,.05),(D,.05)],seed=5);m.noise(90,[(0,.1),(1.2,.45),(A("burj")+1,.2),(A("deep")+1,.5),(A("ride"),.5),(A("gold"),.15),(D,.1)],3)
c(.4,"whoosh-slow-hard",2,.8);c(A("burj")+.1,"whoosh-medium-medium",0);c(A("burj")+1.1,"data-number-land",-2);c(A("canyon")-.05,"whoosh-medium-medium",0);c(A("canyon")+.8,"impact-heavy-soft",0)
c(A("deep")-.05,"faller-2s-strong",-2);c(A("deep")+1.1,"impact-heavy-hard",1);c(A("deep")+1.2,"bass-rumble-long",0);c(A("heat")-.2,"whoosh-medium-soft",0);c(w("heat",6)-.05,"notification-failure-low",-3)
c(w("ice",3),"digital-power-down",-4);c(w("ice",3)+.6,"props-splash",-2);c(w("ice",7),"props-splash",-4);c(A("ride")-.15,"impact-heavy-soft",0);c(A("ride")+.1,"bass-rumble-short",0)
c(A("gold")-.15,"whoosh-medium-soft",0);c(w("gold",5)+.2,"impact-heavy-hard",-2);c(w("gold",7),"whoosh-fast-soft",0);c(w("gold",8)+.25,"notification-success-sparkle",-3);c(A("loop")+.05,"riser-1s-soft",0);c(A("loop")+.72,"cinematic-drum-big",0)
m.finish()
