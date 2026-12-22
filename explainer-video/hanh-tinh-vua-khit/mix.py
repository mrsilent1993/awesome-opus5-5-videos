import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"];P=w("loop",1)-.05;HIT=B("but")-.15
m.pads([([45,52,57,61],0),([42,49,57,61],A("gap")),([45,52,57,64],A("small")),([38,50,57,62],w("jup",0)+.3),([40,52,59,64],w("sat",0)+.3),([42,54,57,61],w("left",0)),([45,57,61,64],A("fit")),([41,53,57,60],A("but")),([40,52,56,59],P),([45,52,57,61],P+.9)],[(0,.8),(A("gap"),.5),(A("small"),.7),(A("fit"),1),(A("but")+.8,.4),(P,.5),(D,.8)])
m.pulse([(0,1.5),(A("jup"),1.8),(A("fit"),1.6),(A("but"),2.0),(HIT,2.8),(P,1.5),(D,1.5)]);m.noise(120,[(0,.3),(D,.3)],3)
c(A("gap")+.05,"whoosh-medium-medium",0);c(A("gap")+.4,"riser-2s-soft",-1);c(w("gap",4)+.9,"data-number-land",0);c(A("small")+.05,"whoosh-medium-soft",0)
for i in range(3):c(w("small",i)+.1,"whoosh-fast-soft",0);c(w("small",i)+.32,["pop-medium-bubble","pop-medium-bubble","pop-medium-bubble"][i],0,[1.25,.8,1.1][i])
for l,i,s in(("jup",0,"cinematic-drum-big"),("sat",0,"cinematic-drum-big"),("left",0,"impact-heavy-soft"),("left",1,"impact-heavy-soft")):c(w(l,i)+.05,"whoosh-slow-hard",1);c(w(l,i)+.32,s,1);c(w(l,i)+.34,"data-number-land",-2)
c(A("fit")+.1,"notification-success-warm",-2);c(A("but")+.5,"riser-2s-soft",0);c(HIT,"impact-heavy-hard",2);c(P-.35,"bass-rumble-short",0);c(P,"cinematic-slam-big",0);c(P+.1,"whoosh-slow-hard",2)
m.finish()
