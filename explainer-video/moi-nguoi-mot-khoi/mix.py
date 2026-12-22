import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("you","hundred","million","billion","all","burj","earth","loop")},"end":D})
m.noise(700,[(0,.03),(A("earth"),.03),(A("earth")+.8,.004),(A("loop"),.004),(D,.03)],seed=9);m.noise(110,[(0,.12),(A("earth"),.2),(A("earth")+1,.5),(A("loop")+.3,.4),(D,.12)],3)
c(.35,"whoosh-slow-hard",1);c(A("you")-.15,"transform-deflate",1);c(A("you")+.45,"pop-medium-bubble",-2)
for k,g in(("hundred",-3),("million",-1),("billion",0),("all",2)):c(A(k)-.1,"whoosh-medium-medium",0);c(A(k)+.7,"impact-heavy-soft",g);c(A(k)+.95,"data-number-land",-2)
c(A("all")+.95,"bass-rumble-short",0);c(A("burj")-.3,"whoosh-medium-soft",0);c(A("burj")+.12,"impact-heavy-soft",-2);c(A("earth")-.05,"whoosh-slow-hard",2,.8);c(A("earth")+1.15,"digital-scan-clear",-4);c(A("loop")-.1,"riser-1s-soft",0);c(A("loop")+.3,"whoosh-slow-hard",2,1.1);c(w("loop",4),"notification-success-warm",-5)
m.finish()
