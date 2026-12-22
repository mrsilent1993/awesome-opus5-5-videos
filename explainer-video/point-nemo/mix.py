import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+"/../_chung")
from mixlib import Mix
m=Mix(H);A,B,D,c=m.A,m.B,m.D,m.cue;W=json.load(open(H+"/audio/script-words.json"));w=lambda l,i:[x for x in W if x["line"]==l][i]["start"]
m.score({"hook":0,**{k:A(k) for k in("land","who","up","down","mir","iss","name","loop")},"end":D})
S=w("down",3)
m.noise(420,[(0,.20),(A("land"),.16),(A("land")+.8,.01),(A("who")+.3,.18),(w("up",2),.14),(w("up",4),.004),(S-.3,.05),(S,.3),(S+.5,.05),(A("iss")-.1,.02),(A("name"),.01),(A("loop"),.02),(D-.4,.18),(D,.20)],seed=5);m.noise(80,[(0,.06),(S,.5),(A("iss")-.1,.6),(A("iss")+1,.8),(A("name")+.4,.05),(D,.06)],3)
c(.15,"pop-medium-bubble",-3);c(A("land")-.1,"whoosh-slow-hard",2);c(w("land",7),"data-number-land",-3);c(A("who")-.05,"whoosh-medium-medium",0);c(w("up",2),"whoosh-slow-hard",2);c(w("up",7)-.1,"whoosh-medium-soft",0);c(w("up",7)+.4,"digital-radio",-7)
c(A("down")+.05,"faller-2s-strong",-4);c(S,"props-splash",3);c(S+.02,"impact-heavy-soft",1);c(S+1.2,"impact-heavy-hard",-1);c(S+1.25,"bass-rumble-long",0);c(A("mir")+.95,"data-number-land",-4);c(A("iss")-.1,"whoosh-medium-medium",0);c(w("iss",4),"bass-rumble-short",2);c(w("iss",6),"impact-heavy-hard",0)
c(A("name")-.05,"whoosh-slow-hard",1);c(w("name",2),"digital-scan-clear",-4);c(A("loop")-.1,"whoosh-slow-hard",1);c(D-.4,"pop-small-bubble",-3)
m.finish()
