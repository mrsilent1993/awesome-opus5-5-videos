import sys,os;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;L=A("loop")+.05
m.pads([([50,57,62,65],0),([46,53,58,65],A("ask")),([45,52,57,60],A("human")),([46,53,58,62],A("penguin")),([43,50,58,62],A("turtle")),([41,48,57,60],A("sperm")),([39,46,55,58],A("seal")),([38,50,57,62],A("cuvier")),([46,53,58,65],A("cuvier")+2.1),([43,50,55,58],A("why")),([50,57,62,65],L+.7)],[(0,1),(B("ask"),.9),(A("human")+1,.55),(A("turtle"),.35),(A("cuvier"),.18),(A("cuvier")+2.1,.5),(A("why")+1,.2),(L,.2),(L+1.1,1),(D,1)])
m.pulse([(0,1.4),(A("turtle"),1.2),(A("cuvier"),.95),(L,.95),(L+.8,1.4),(D,1.4)])
m.noise(900,[(0,.035),(B("ask"),.035),(A("human")+1,.012),(A("turtle"),.004),(L,.004),(L+1.1,.035),(D,.035)],seed=9);m.noise(95,[(0,.05),(A("human"),.35),(A("cuvier"),1),(L,.9),(L+1.1,.05)],3)
c(.35,"props-splash",0,.9);c(B("ask")-.25,"whoosh-slow-hard",0);c(B("ask")-.1,"props-splash",1,.8)
for k,d in(("human",.95),("penguin",.75),("turtle",.75),("sperm",.65),("seal",.70),("cuvier",2.1)):c(A(k)+d-.4,"whoosh-medium-soft",0);c(A(k)+d,"data-number-land",0)
for i in range(7):c(A("human")+1.2+i*.62,["pop-small-bubble","pop-medium-bubble"][i%2],-4)
c(A("sperm")+1.95,"notification-failure-low",-4);c(A("cuvier")+.2,"riser-2s-soft",-1);c(A("cuvier")+2.15,"cinematic-drum-big",1);c(A("cuvier")+2.2,"notification-success-warm",-4)
c(A("why")+.4,"digital-scan-clear",-2);c(A("why")+.9,"bass-rumble-long",-1);c(A("why")+2.7,"transform-deflate",2);c(L+.55,"whoosh-slow-hard",1,1.1);c(L+1.25,"props-splash",1)
m.finish()
