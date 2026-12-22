import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][min(i,len([x for x in W if x["line"]==l])-1)]["start"]
m.score({"hook":0,**{k:A(k) for k in("cable","gas","steam","metro","deep","tunnel","why","loop")},"end":D})
E=w("tunnel",5)
m.noise(2400,[(0,.10),(1,.05),(A("cable"),.0),(A("steam"),.0),(A("steam")+.4,.14),(A("metro"),.04),(A("deep"),.0),(E,.02),(E+.5,.16),(A("why"),.12),(A("why")+.6,.02),(A("loop")+.7,.08),(D,.10)],seed=5);m.noise(90,[(0,.02),(A("metro"),.1),(A("metro")+.6,.9),(A("deep")+.3,.3),(E,.4),(E+.5,.7),(A("why")+.8,.2),(A("loop"),.4),(D,.02)],3)
c(.7,"whoosh-medium-medium",0);c(A("cable")+.25,"digital-power-up",-6);c(A("gas")-.05,"whoosh-medium-soft",0);c(w("gas",4),"props-splash",-8);c(A("steam")-.05,"whoosh-medium-soft",0);c(A("metro")-.05,"whoosh-fast-soft",1);c(A("metro")+.35,"bass-rumble-short",2)
c(A("deep")+.3,"faller-2s-strong",-3);c(w("deep",7)+.25,"impact-heavy-hard",0);c(A("tunnel")+.3,"faller-2s-strong",-5);c(E+.45,"props-splash",2);c(E+.5,"impact-heavy-soft",0);c(A("why")-.05,"whoosh-slow-hard",2);c(A("why")+.95,"data-number-land",-3);c(A("loop")-.15,"whoosh-slow-hard",3,1.25);c(A("loop")+.8,"props-splash",-9)
m.finish()
