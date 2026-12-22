import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"];PL=w("loop",1)+.42
m.pads([([48,55,60,64],0),([45,52,57,60],A("ask")),([41,53,57,60],A("bering")),([43,50,55,59],A("ice")),([45,52,57,64],A("ridge")),([41,48,57,64],w("ridge",6)),([43,55,59,62],A("join")),([40,52,55,59],A("gone")),([38,50,53,57],A("last")),([48,55,60,64],PL)],[(0,1),(A("ridge"),.7),(A("gone"),.45),(A("last")+1,.3),(PL,.8),(D,1)])
m.pulse([(0,1.5),(A("ridge"),1.8),(A("gone"),1.4),(A("last"),1.1),(A("loop"),2.0),(D,1.5)])
m.noise(700,[(0,.03),(.45,.03),(.9,.13),(A("bering"),.05),(A("ridge"),.06),(A("gone"),.035),(A("last"),.006),(PL,.006),(PL+.5,.11),(D,.03)],seed=9);m.noise(95,[(0,.1),(A("gone"),.5),(A("last"),.9),(D,.1)],3)
c(.45,"pop-medium-bubble",3,.6);c(.5,"props-splash",0,.8);c(.85,"whoosh-slow-hard",1,.8);c(B("ask")-.1,"whoosh-medium-medium",0)
for l,d in(("bering",.95),("ice",.95),("ridge",1.5),("join",1.0),("gone",.75)):c(A(l)+d-.4,"whoosh-medium-soft",0);c(A(l)+d,"data-number-land",0)
c(A("ridge")+1.5,"bass-rumble-long",0);c(A("join")+1.0,"impact-heavy-soft",0);c(A("gone")+.72,"cinematic-drum-big",1);c(A("last")+.7,"whoosh-slow-hard",0);c(A("last")+1.5,"digital-scan-clear",-3)
c(A("loop")+.1,"whoosh-slow-hard",2);c(PL+.15,"impact-heavy-hard",1);c(PL+.17,"pop-medium-bubble",3,.6);c(PL+.45,"props-splash",1,.8)
m.finish()
