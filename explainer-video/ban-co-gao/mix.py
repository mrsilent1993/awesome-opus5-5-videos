import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("s10","s20","s32","s41","s64","yrs","why","loop")},"end":D})
C2=A("s20")-.12;C3=A("s32")-.1;C4=A("s41")-.12;C5=A("s64")-.12;W0=A("why")-.12;L=A("loop")-.12
m.noise(500,[(0,.08),(C4,.1),(C4+.1,.8),(C5,.8),(C5+.1,.5),(W0,.5),(W0+.1,.08),(D,.08)],4)
for i in range(8):c(w("hook",9)+(B("hook")-w("hook",9)+.1)*(i/8)**.8,"pop-small-bubble",-5+i*.5)
c(A("s10")-.1,"props-splash",-8);c(C2,"whoosh-fast-soft",0);c(C2+.05,"impact-heavy-soft",1);c(C3,"whoosh-medium-medium",0);c(w("s32",1),"impact-heavy-soft",2);c(C4,"whoosh-medium-medium",0);c(w("s41",3),"bass-rumble-short",2)
c(C5,"whoosh-slow-hard",0,1.2);c(C5+.2,"riser-2s-soft",1,w("s64",6)-C5-.2);c(w("s64",6),"impact-heavy-hard",3);c(w("s64",6)+.02,"bass-rumble-long",2);c(w("yrs",3)-.4,"riser-1s-soft",-1);c(w("yrs",5)+.4,"data-number-land",0)
c(W0,"whoosh-medium-soft",0);c(w("why",3),"riser-1s-soft",2);c(w("why",5)+.15,"impact-heavy-hard",3);c(w("why",5)+.17,"cinematic-drum-big",2);c(L,"whoosh-fast-soft",0);c(w("loop",6),"notification-success-sparkle",-4)
m.finish()
