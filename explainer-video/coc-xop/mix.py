import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][min(i,len([x for x in W if x["line"]==l])-1)]["start"]
m.score({"hook":0,**{k:A(k) for k in("air","one","two","five","shape","back","loop")},"end":D})
K=A("back")-.1
m.noise(900,[(0,.10),(.95,.10),(1.05,.22),(1.6,.05),(A("one"),.03),(K-.1,.02),(K+.1,.10),(D,.10)],seed=5);m.noise(75,[(0,.03),(1.0,.35),(A("two"),.6),(A("five")+1,.9),(K-.05,.9),(K+.1,.03),(D,.03)],3)
c(.35,"whoosh-medium-soft",0);c(1.0,"props-splash",3);c(w("air",3)-.1,"whoosh-fast-soft",0)
for i in range(4):c(w("air",3)+.35+i*.33,["pop-small-bubble","pop-medium-bubble"][i%2],-5)
c(A("one")+.05,"whoosh-medium-medium",0);c(A("one")+.95,"impact-heavy-soft",0);c(A("two")+.05,"faller-2s-strong",-5);c(A("two")+.8,"impact-heavy-soft",1);c(w("two",6)-.1,"transform-deflate",0)
for i in range(6):c(w("two",6)+.1+i*.21,["pop-large-bubble","pop-small-bubble","pop-medium-bubble"][i%3],-6)
c(A("five")-.05,"faller-2s-strong",-3);c(A("five")+1.1,"impact-heavy-hard",0);c(A("five")+1.15,"bass-rumble-long",0);c(w("shape",6),"impact-heavy-soft",0);c(K-.1,"whoosh-slow-hard",2,1.2);c(K+.45,"pop-large-bubble",-2)
for i in range(4):c(A("loop")+.3+i*.1,"pop-small-bubble",-3)
m.finish()
