import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][min(i,len([x for x in W if x["line"]==l])-1)]["start"]
m.score({"hook":0,**{k:A(k) for k in("bil","ev","die","city","atom","boom","loop")},"end":D})
H1=w("bil",2)+.02;D0=A("die")-.12;FA=w("die",10)-.05;BG=w("die",13)+.02;C0=A("city")-.12;M0=A("atom")-.12;X0=A("boom")-.12;XB=w("boom",13)+.08;L=A("loop")-.1
m.noise(130,[(0,.35),(H1,.4),(D0-.05,.3),(D0,.8),(FA,1.0),(BG,1.4),(C0,.6),(w("city",8),1.1),(M0,.5),(M0+.1,.2),(X0,.7),(XB,1.3),(L,.4),(L+.1,.35),(D,.35)],3)
c(A("bil")-.15,"whoosh-fast-soft",1);c(H1+.08,"impact-heavy-hard",4);c(H1+.1,"cinematic-drum-big",3);c(H1+.12,"bass-rumble-long",3);c(A("ev")-.15,"whoosh-medium-medium",0);c(w("ev",5)-.1,"faller-2s-strong",-2);c(w("ev",7)+.12,"pop-large-bubble",1)
c(D0-.05,"whoosh-slow-hard",0,1.1);c(w("die",7)-.2,"whoosh-medium-soft",-1);c(FA-.1,"riser-1s-soft",2,BG-FA+.1);c(BG,"impact-heavy-hard",4);c(BG+.02,"bass-rumble-long",3);c(C0,"whoosh-medium-soft",0);c(w("city",4),"faller-2s-strong",-1);c(w("city",8)+.2,"impact-heavy-soft",2)
c(M0,"whoosh-medium-medium",0);c(w("atom",6)-.25,"whoosh-slow-hard",2,1.2);c(w("atom",9)+.12,"impact-heavy-hard",0)
c(X0,"whoosh-medium-soft",0);c(w("boom",8),"riser-2s-soft",2,XB-w("boom",8));c(XB,"impact-heavy-hard",4);c(XB+.02,"cinematic-drum-big",2);c(XB+.05,"bass-rumble-long",3);c(L-.05,"whoosh-fast-soft",0);c(w("loop",5),"notification-success-warm",-4)
m.finish()
