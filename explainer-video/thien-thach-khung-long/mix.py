import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("size","top","fast","hole","dark","small","loop")},"end":D})
Z=A("size")-.1;T=A("top")-.1;F=A("fast")-.12;X=w("fast",9)-.1;I=A("hole")-.02;K=A("dark")-.12;S=A("small")-.12;L=A("loop")-.12
m.noise(380,[(0,.2),(Z,.2),(Z+.1,.4),(F,.4),(F+.1,.6),(X,.6),(I-.05,1.6),(I+.05,3.2),(I+1.2,1.9),(K,1.1),(S,.4),(S+.1,.15),(L,.1),(D,.2)],10)
c(.05,"bass-rumble-long",0);c(Z,"whoosh-medium-soft",0);c(w("size",3),"impact-heavy-soft",0);c(w("size",7),"pop-large-bubble",-2);c(T,"whoosh-slow-hard",0,1.2);c(w("top",3),"props-splash",0);c(w("top",11),"digital-radio",-8);c(F,"whoosh-fast-soft",2);c(w("fast",5),"data-number-land",-3)
c(X,"riser-1s-soft",3,I-X);c(X,"whoosh-slow-hard",2,1.4);c(I,"impact-heavy-hard",5);c(I+.02,"bass-rumble-long",5);c(I+.04,"cinematic-drum-big",4);c(w("hole",7)+.35,"data-number-land",-2);c(w("hole",9),"riser-1s-soft",1);c(w("hole",11),"props-splash",1);c(w("hole",11)+.05,"bass-rumble-long",3)
c(K,"whoosh-medium-soft",0);c(w("dark",4),"digital-power-down",0);c(w("dark",9),"notification-failure-fall",-3);c(S,"whoosh-fast-soft",-3);c(S+.6,"pop-small-bubble",0);c(w("small",4),"notification-success-sparkle",-5);c(L,"whoosh-medium-soft",-2);c(w("loop",4),"whoosh-slow-hard",-2,1.1)
m.finish()
