import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][min(i,len([x for x in W if x["line"]==l])-1)]["start"]
m.score({"hook":0,**{k:A(k) for k in("all","cube","size","mass","jew","you","loop")},"end":D})
HA=w("you",2)+.18;GF=A("loop")+1.72
m.noise(500,[(0,.09),(HA-.05,.09),(HA+.1,.03),(GF,.03),(GF+.1,.09),(D,.09)],seed=5)
c(.4,"whoosh-slow-hard",-3);c(A("all")-.15,"whoosh-fast-soft",0)
for i in range(26):c(A("all")-.1+i*.115,["pop-small-bubble","data-number-land","pop-medium-bubble"][i%3],-10+3*(i%4==0))
M=w("cube",3)+.15;c(A("cube"),"riser-1s-soft",0,M-A("cube"));c(M,"impact-heavy-hard",1);c(M+.03,"notification-success-warm",-5)
c(A("size"),"whoosh-medium-soft",0);c(A("size")+.65,"impact-heavy-soft",-2);c(w("mass",7),"impact-heavy-hard",0);c(w("mass",7),"bass-rumble-long",2)
c(w("mass",9)-.15,"whoosh-slow-hard",1,1.2)
for i in range(8):c(w("mass",9)+.25+i*.115,"impact-heavy-soft",-7)
c(A("jew")+.05,"whoosh-medium-medium",0);c(A("jew")+.8,"impact-heavy-soft",-2);c(HA-.1,"whoosh-fast-soft",1);c(HA+.5,"data-number-land",0);c(w("you",8),"notification-success-sparkle",-4)
for i in range(4):c(A("loop")+.15+i*.09,"pop-small-bubble",-3)
c(GF-.6,"riser-1s-soft",-2,.6);c(GF,"impact-heavy-soft",-1)
m.finish()
