import sys,os;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;J=A("hook")+.75;IN=A("ask")-.35;O=A("out")+1.05
m.pads([([48,55,60,64],0),([45,52,57,60],IN),([41,53,57,60],A("ask")+.8),([45,52,57,64],A("crust")),([43,50,58,62],A("mantle")),([41,48,56,60],A("core")),([38,50,57,65],A("centre")),([46,53,58,65],A("speed")),([43,50,59,62],A("slow")),([48,55,60,67],O),([48,55,60,64],A("loop"))],[(0,1),(IN,.9),(A("crust"),.45),(A("core"),.35),(A("speed"),.55),(A("slow"),.4),(O,.9),(D,1)])
m.pulse([(0,1.6),(IN,1.8),(A("centre"),1.8),(A("speed"),2.2),(A("slow"),1.8),(O,1.4),(D,1.6)])
m.noise(900,[(0,.004),(IN,.02),(A("crust"),.045),(A("speed"),.075),(B("slow"),.04),(O,.004),(D,.004)],seed=9);m.noise(95,[(0,0),(A("crust"),.3),(A("core"),.7),(A("centre"),1),(A("slow"),.6),(O,0)],3)
c(J,"whoosh-medium-hard",2);c(IN,"whoosh-slow-hard",1);c(A("ask")+.6,"bass-sub-drop-medium",0);c(A("ask")+1.0,"digital-scan-subtle",-1)
for k,d in(("crust",1.0),("mantle",1.2),("core",1.0),("centre",1.2)):c(A(k)+d-.35,"whoosh-medium-medium",0);c(A(k)+d,"data-number-land",0);c(A(k)+d+.03,"impact-heavy-soft",0)
c(A("core")+1.05,"cinematic-drum-big",-3);c(A("centre")+1.3,"cinematic-slam-big",-4);c(A("speed")+.05,"riser-1s-soft",0);c(A("speed")+.55,"bass-808-medium",-2);c(A("slow")+.3,"whoosh-slow-hard",1);c(O-.05,"whoosh-medium-hard",2);c(O+.05,"appear-poof",0);c(O+.95,"notification-success-soft",-3);c(D-.5,"foley-fabric-slide",3)
m.finish()
