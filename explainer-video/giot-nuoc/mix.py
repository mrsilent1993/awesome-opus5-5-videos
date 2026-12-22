import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,"all":A("all"),"size":A("size"),"salt":A("salt"),"fresh":A("fresh"),"lakes":A("lakes"),"why":A("why"),"loop":A("loop"),"end":D})
m.noise(1100,[(0,.02),(.45,.04),(A("all"),.09),(B("all"),.02),(A("loop"),.02),(A("loop")+.6,.09),(D,.02)],seed=9);m.noise(120,[(0,.15),(D,.15)],3)
c(.35,"whoosh-slow-hard",0);c(.9,"transform-inflate",0,.8) if False else None
for i in(1,3,5):c(w("all",i)-.05,"whoosh-medium-soft",0);c(w("all",i)+.25,"pop-medium-bubble",-3,1-.08*i)
c(B("all")-.1,"props-splash",0,.8);c(A("size")+.5,"whoosh-slow-hard",1);c(A("size")+1.4,"data-number-land",0);c(A("salt")+.5,"data-number-land",0);c(w("salt",9),"pop-small-bubble",-2)
c(A("fresh")-.1,"whoosh-medium-medium",0);c(A("fresh")+.6,"pop-medium-bubble",1);c(A("fresh")+1,"data-number-land",0);c(A("lakes")+.4,"whoosh-medium-soft",0);c(A("lakes")+1.2,"pop-small-bubble",2);c(A("lakes")+1.45,"data-number-land",-1)
c(A("why"),"whoosh-slow-hard",1);c(A("loop")-.3,"riser-1s-soft",-2);c(A("loop")+.2,"props-splash",2,.75);c(A("loop")+1.1,"whoosh-slow-hard",0)
m.finish()
