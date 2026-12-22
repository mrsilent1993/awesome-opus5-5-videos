import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][min(i,len([x for x in W if x["line"]==l])-1)]["start"]
m.score({"hook":0,**{k:A(k) for k in("ant","ice","lake","size","why","hole","loop")},"end":D})
S1=A("ant")-.1;M0=A("size")-.1;Y0=A("why")-.12;H0=A("hole")-.1;L0=A("loop")-.08;TC=w("hole",6)+.1
m.noise(75,[(0,.8),(S1-.1,.8),(S1+.1,.05),(M0,.1),(Y0,.7),(L0,.7),(D,.8)],3);m.noise(900,[(0,0),(S1-.05,0),(S1+.1,.26),(A("ice")+.3,.2),(A("ice")+.8,0),(M0,.10),(Y0-.1,.10),(Y0,0),(D,0)],seed=5)
for t in(.8,2.4,A("loop")+.8):c(t,"pop-small-bubble",-5)
c(S1-.1,"whoosh-medium-medium",1);c(A("ice"),"digital-power-up",-7)
for x in(w("ice",3),w("ice",7)+.05,w("ice",9)+.05,w("ice",10)+.15):c(x-.05,"whoosh-fast-soft",-3);c(x+.3,"impact-heavy-soft",-1)
c(A("lake")+.5,"faller-2s-strong",-4);c(w("lake",7),"impact-heavy-hard",-1);c(w("lake",7)+.05,"props-splash",-1)
c(M0-.05,"whoosh-medium-medium",0);c(Y0-.05,"whoosh-medium-soft",0);c(w("why",8),"impact-heavy-hard",0);c(w("why",8)+.05,"bass-rumble-long",0)
c(H0,"digital-power-up",-6);c(TC,"impact-heavy-soft",0);c(w("hole",9)-.05,"props-splash",4);c(w("hole",9),"whoosh-slow-hard",0,1.1);c(w("hole",15),"digital-scan-clear",-6);c(L0-.05,"whoosh-medium-soft",0)
m.finish()
