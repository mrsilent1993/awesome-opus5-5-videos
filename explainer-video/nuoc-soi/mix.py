import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("sea","everest","conc","line","body","blood","name","loop")},"end":D})
# boil: hissing noise only while the glass is above the limit
m.noise(2400,[(0,.05),(B("hook")-.25,.05),(A("sea")+.1,.004),(A("line"),.004),(A("line")+.7,.06),(A("body"),.03),(A("blood"),.015),(A("name")+.3,.045),(A("loop")+.2,.045),(A("loop")+.6,.0),(D-.3,.0),(D,.05)],seed=9);m.noise(300,[(0,.10),(A("sea")+.2,.02),(A("everest"),.02),(A("conc"),.12),(A("line"),.10),(D,.10)],5)
for i in range(9):c(.1+i*.37,["pop-small-bubble","pop-medium-bubble"][i%2],-9,.9+.03*i)
c(B("hook")-.3,"whoosh-slow-hard",1);c(A("sea")+.45,"impact-heavy-soft",-2)
for k,d in(("everest",.95),("conc",.55),("line",.65)):c(A(k)+d-.6,"whoosh-medium-medium",0);c(A(k)+d,"data-number-land",0)
c(A("conc")+.3,"whoosh-slow-hard",2,.75);c(w("line",4),"notification-success-warm",-3)
for i in range(7):c(A("line")+.9+i*.42,["pop-small-bubble","pop-medium-bubble"][i%2],-7)
c(A("body")-.2,"whoosh-medium-soft",0)
for i in range(6):c(w("body",7)+i*.24,"pop-small-bubble",-4,1+.05*i)
c(A("blood")-.2,"whoosh-medium-soft",0);c(w("blood",3),"bass-rumble-short",0);c(A("name")-.2,"whoosh-medium-soft",0);c(w("name",5)-.1,"whoosh-slow-hard",0);c(w("name",6),"notification-failure-fall",-6)
c(A("loop")+.1,"whoosh-slow-hard",2);c(A("loop")+1.25,"impact-heavy-soft",0);c(w("loop",8),"digital-power-down",-4);c(D-.45,"whoosh-fast-soft",2)
m.finish()
