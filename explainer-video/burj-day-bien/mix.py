import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hit":0,"one":A("one"),"two":A("two"),"five":A("five"),"eight":A("eight"),"eleven":A("eleven"),"thirteen":A("thirteen"),"gap":A("gap"),"loop":A("loop"),"end":D})
m.noise(900,[(0,.035),(A("one"),.03),(A("two"),.004),(A("loop"),.004),(A("loop")+.9,.035),(D,.035)],seed=9);m.noise(95,[(0,.05),(A("two"),.35),(A("eight"),.9),(A("loop"),.9),(A("loop")+.9,.05),(D,.05)],3)
c(A("one")-.35,"whoosh-slow-hard",0);c(A("one")+.02,"props-splash",2);c(A("one")+.62,"impact-heavy-soft",0)
for k in("two","five","eight"):c(A(k)-.28,"whoosh-fast-soft",1);c(A(k)+.02,"impact-heavy-soft",0);c(A(k)+.5,"whoosh-medium-soft",-2)
c(A("five")+.9,"bass-rumble-long",-2)
for i in range(3):c(A("eleven")-.2+i*.13,"impact-heavy-soft",-1,1+.06*i)
c(A("eleven")+.1,"whoosh-slow-hard",1);c(w("eleven",4)-.05,"data-number-land",0);c(A("thirteen")-.10,"impact-heavy-hard",1);c(A("thirteen")+.16,"impact-heavy-hard",2,.94);c(A("thirteen")+.18,"cinematic-drum-big",0)
c(w("gap",6)-.4,"whoosh-medium-medium",1);c(w("gap",6),"impact-heavy-soft",2);c(w("gap",7)+.2,"notification-success-warm",-3);c(A("loop")-.35,"riser-1s-soft",0);c(A("loop")-.1,"whoosh-slow-hard",2);c(A("loop")+.75,"props-splash",0)
m.finish()
