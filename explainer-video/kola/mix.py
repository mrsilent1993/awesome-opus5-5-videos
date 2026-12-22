import sys,os;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;CUT=A("ask")+1.6;OUT=A("loop")+.47;PULL=A("crust")-.25;Z=A("d12262")
m.pads([([45,52,60,64],0),([41,53,57,60],A("ask")+.9),([45,52,57,64],A("d828")),([43,50,59,62],A("d4000")),([41,48,57,60],A("d6700")),([45,52,60,64],A("d8849")),([40,52,55,59],A("d10935")),([33,45,52,60],Z),([41,53,57,60],Z+4.4),([48,55,60,64],PULL),([45,52,60,64],OUT)],[(0,1),(CUT-.3,.9),(CUT+.3,.3),(B("d10935"),.4),(Z+1,.1),(PULL,.1),(PULL+1.2,.9),(D,1)])
m.pulse([(0,1.6),(Z,1.15),(PULL,1.0),(PULL+.8,1.6),(D,1.6)])
m.noise(700,[(0,.05),(CUT-.3,.05),(CUT+.2,.006),(OUT,.006),(OUT+.6,.05),(D,.05)],seed=9)   # wind
m.noise(95,[(0,0),(CUT,.25),(Z,.9),(PULL,.8),(PULL+1,.25),(D,0)],3)                          # rumble
P=A("plate")+1.02;c(.5,"impact-heavy-soft",-4);c(P,"foley-glass-touch",7);c(P+.02,"impact-light-firm",0)
for i in range(4):c(A("ask")+.02+i*.11,"mechanical-ratchet-heavy",-3,1+i*.05)
c(A("ask")+.62,"mechanical-latch-heavy",3);c(CUT-.35,"whoosh-slow-hard",0);c(CUT+.05,"bass-sub-drop-medium",0)
for k,d in(("d828",.55),("d4000",.75),("d6700",.65),("d8849",.75),("d10935",.55)):c(A(k)+d,"data-number-land",0);c(A(k)+d-.35,"whoosh-medium-soft",0)
c(A("d4000")+1.1,"mechanical-switch-heavy",0);c(A("d6700")+1.5,"pop-medium-in",-1);c(A("d6700")+1.7,"pop-small-in",-1);c(A("d8849")+1.1,"cinematic-slam-big",-4);c(A("d10935")+.8,"props-splash",-2,.8)
c(Z+1.5,"impact-deep-hard",3);c(Z+1.5,"bass-rumble-long",-2);c(Z+3.9,"notification-alert-soft",-3);c(Z+6.8,"mechanical-lock-heavy",5);c(Z+6.85,"cinematic-metal-big",-3)
c(PULL+.6,"whoosh-slow-hard",0);c(A("crust")+1.0,"data-chart-reveal",-1);c(OUT-.1,"whoosh-slow-medium",2);c(D-.45,"cinematic-metal-big",-4);c(D-.4,"impact-heavy-firm",2)
m.finish()
