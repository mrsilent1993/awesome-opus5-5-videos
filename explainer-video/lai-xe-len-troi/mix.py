import sys,os,numpy as np;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix,SR
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;DR=A("loop")+.3;LA=D-.42
m.pads([([45,52,57,61],0),([42,54,57,61],A("ask")),([50,57,62,66],A("speed")),([47,54,59,62],A("everest")),([43,50,59,62],A("jet")),([45,52,57,64],A("felix")),([50,57,62,69],A("space")),([42,54,61,66],A("iss")),([43,50,59,66],A("why")),([45,52,57,61],DR)],[(0,.8),(A("jet"),.95),(A("felix"),.6),(A("space"),.8),(A("iss"),.55),(DR,.5),(LA,.9),(D,.8)])
m.pulse([(0,1.9),(A("speed"),2.0),(A("space"),1.5),(DR,1.5),(DR+.3,2.4),(D,1.9)])
# engine: detuned saw-like hum that thins out with the air
f=m.env([(0,46),(.55,46),(1.5,92),(A("speed"),110),(DR,110),(DR+.2,60),(D,46)]);g=m.env([(0,.25),(.55,.3),(1.2,1),(A("speed"),.75),(A("jet"),.45),(A("felix"),.16),(A("space"),.05),(DR,.04),(LA,.25),(D,.25)]);ph=np.cumsum(f)/SR
e=sum(np.sin(2*np.pi*ph*k+k*1.7)/k**1.15 for k in range(1,9))*(1+.25*np.sin(2*np.pi*ph*.5));m.mus+=(m.lp(e,900)*g*.028)[:,None]
m.noise(1400,[(0,.004),(1.5,.03),(A("jet"),.035),(A("felix"),.008),(A("space"),.001),(DR,.001),(DR+.4,.02),(LA-.1,.08),(LA,.01),(D,.004)],seed=9);m.noise(95,[(0,.1),(A("felix"),.3),(A("space"),.5),(DR,.4),(LA,.7),(D,.1)],3)
c(.55,"digital-power-up",-3);c(.95,"whoosh-slow-hard",2);c(A("speed")+.9,"data-number-land",0)
for k,d in(("everest",1.15),("jet",.65),("felix",1.05),("space",.7),("iss",1.0)):c(A(k)+d-.35,"whoosh-medium-medium",0);c(A(k)+d,"data-number-land",0)
c(A("jet")+.8,"whoosh-slow-hard",3,.8);c(A("felix")+2.2,"whoosh-medium-soft",1);c(A("space")+.02,"riser-1s-soft",0);c(A("space")+.72,"cinematic-drum-big",1);c(A("space")+.8,"notification-success-sparkle",-5)
c(A("iss")+1.2,"digital-radio",-5);c(A("why")+2.4,"whoosh-slow-hard",2,1.15);c(DR+.25,"notification-failure-fall",-2);c(DR+.3,"faller-2s-strong",0);c(LA,"impact-heavy-hard",3);c(LA+.02,"bass-rumble-short",-1)
m.finish()
