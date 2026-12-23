# Ep 102: pin tumbler lock, cut along its length. Plug along x (0..6), radius 1.3, pins at x=1..5, up is z. Cut face y=0, camera at -y.
PI_,BL,KE_,WR,NU,OL,L0=A["pins"]-.2,A["block"]-.2,A["key"]-.2,A["wrong"]-.2,A["num"]-.2,A["old"]-.2,A["loop"]-.2
world((.025,.02,.05),(.14,.12,.22),.8);RP=1.3;PX=[1,2,3,4,5];DEP=[.22,-.18,.05,-.33,.12];FLO=-.50
nick=mat("nick",(.86,.80,.70),.9,.36);body=mat("body",(.12,.14,.20),.75,.36);gold2=mat("gold2",(1,.68,.26),.85,.36)
def keypts(d,extra=None):
    """outline of the key, tip at +x, bow at -x; also the top line for the pins"""
    top=[(-.25,.72),(.42,.72)];h=list(d)
    for i,x in enumerate(PX):
        top+=[(x-.17,h[i]),(x+.17,h[i])]
        if i<4:top.append((x+.5,max(h[i],h[i+1])+.30))
    top+=[(5.5,h[4]+.12),(6.0,-.72)];return top
def H(top,x):
    if x<=top[0][0] or x>=top[-1][0]:return FLO
    for (a,p),(b,q) in zip(top,top[1:]):
        if a<=x<=b:return max(FLO,lerp(p,q,(x-a)/max(1e-6,b-a)))
def key_(d,m,par):
    top=keypts(d);bow=[(-.55,-.95),(-.55,-1.25)]+[(-2.0+1.35*cos(q),-.1+1.45*sin(q)) for q in [-1.0-(TAU-2.0)*i/40 for i in range(41)]]+[(-.55,1.0),(-.55,.72)]
    o=plate([[(6.0,-.95),(-.25,-.95)]+bow+top,[(-2.55+.42*cos(TAU*i/40),-.1+.42*sin(TAU*i/40)) for i in range(40)]],.26,m,par,.018)
    for s in(-1,1):add(box(5.9,.012,.13),"dark",par,(2.75,s*.131,-.66))
    return o,top
class Lock:
    def __init__(s):
        s.e=e=empty();h=add(box(6.4,2.0,6.6),body,e,(3,1.0,1.35),bev=.05);cut(h,cyl(RP+.02,8,96),(0,-1.0,-1.35),(0,pi/2,0))
        for x in PX:cut(h,cyl(.30,3.6,40),(x-3,-1.0,2.9-1.35+.2))
        s.pl=empty(e);p=add(cyl(RP,6.6,96),gold2,s.pl,(3,0,0),(0,pi/2,0),bev=.02);cut(p,box(4,2,9),(0,-1.0,0));cut(p,box(1.52,.34,9),(.21,0,0))   # own axes: x=-z world, z=x world
        for x in PX:cut(p,cyl(.29,1.6,40),(-.72,0,x-3),(0,pi/2,0))
        s.kp=[];s.dp=[];s.sp=[]
        for i,x in enumerate(PX):
            L=RP-DEP[i];s.kp.append(add(lathe([(0,0),(.09,0),(.25,.15),(.25,L-.02),(.22,L),(0,L)],40),"brass",s.pl));s.dp.append(add(lathe([(0,.0),(.22,.0),(.25,.02),(.25,.93),(.22,.96),(0,.96)],40),"steel",e))
            q=wire(helix(.21,1,7,20),.021,"chrome",e,res=3);s.sp.append(q)
        s.lm=glow("line",(.2,1,.45),0,.0);s.ln=add(box(6.1,.02,.045),s.lm,e,(3,-.29,RP))
    def set(s,tops,kx,rot=0,lift=None,col=(.2,1,.45),line=0,gap=0):
        K(s.pl,None,(rot,0,0));out=[]
        for i,x in enumerate(PX):
            z=max(FLO,max(H(tops,x-kx+o) for o in(-.06,0,.06)) if kx>-8.5 else FLO)
            if lift:z+=lift[i]
            L=RP-DEP[i];b=z+L;K(s.kp[i],(x,0,z));K(s.dp[i],(x,0,b+gap));K(s.sp[i],(x,0,b+gap+.96),None,(1,1,max(.1,4.55-(b+gap+.96))));out.append(b)
        KV(P(s.lm)["Emission Strength"],3*line);KV(P(s.lm)["Alpha"],line);KV(P(s.lm)["Emission Color"],(*col,1));return out
# ---- hook / loop: the zigzag, and a small house
S1=Shot("hook",(0,PI_),(L0,DUR));studio(.9,1,(2.5,0,0));floor(-1.75,(.05,.03,.09),.25);kk=empty();key_(DEP,nick,kk)
area((0,-9,5),(8,6),1100,(1,.93,.82),(2.5,0,0));hs=empty(loc=(4.5,5.5,-1.75));add(box(3.6,2.6,2.2),mat("wall",(.80,.70,.58),0,.6),hs,(0,0,1.1),bev=.03);add(slab([(-2.2,0),(2.2,0),(0,1.7)],3.1,"y"),mat("roof",(.45,.09,.06),0,.5),hs,(0,0,2.2),bev=.04);win=glow("win",(1,.62,.22),2.2)
for x in(-1.05,1.05):add(box(.72,.05,.72),win,hs,(x,-1.31,1.25));add(box(.06,.08,.76),"white",hs,(x,-1.33,1.25));add(box(.76,.08,.06),"white",hs,(x,-1.33,1.25))
add(box(.68,.08,1.3),mat("door",(.10,.22,.35),0,.4),hs,(0,-1.32,.65),bev=.02);add(ball(.05),"gold",hs,(.24,-1.40,.65));add(box(.4,.4,1.1),"white",hs,(1.1,.4,3.4),bev=.02);lamp((4.5,3.3,.0),60,(1,.6,.25),.3)
@S1.frame
def _(t,tl):
    k=1-sss(L0+.1,wd("loop",4)+.25,t) if t>=L0 else sss(wd("hook",3)+.1,wd("hook",6)+.1,t);K(kk,(0,0,0),(0,0,0))
    S1.look((lerp(3.0,2.0,k),lerp(0,.8,k),lerp(.0,.55,k)),lerp(6.6,16.5,k),lerp(-.30,.12,k)+.05*tl,lerp(.20,.24,k))
# ---- the lock: one long take
S2=Shot("lock",(PI_,NU));studio(.95,1,(3,0,1));floor(-2.2,(.03,.025,.07),.3);area((3,-10,4),(7,7),900,(1,.95,.88),(3,0,1));LK=Lock();k2=empty(LK.pl);_,TOP=key_(DEP,nick,k2);BAD=list(DEP);BAD[2]+=.22;k3=empty(LK.pl);_,TOPB=key_(BAD,mat("bad",(.80,.50,.45),1,.22),k3)
rl=lamp((3,-1.2,1.3),0,(1,.12,.05),.2)
@S2.frame
def _(t,tl):
    w=wd;kx=-9+9*sss(w("key",1),w("key",7)+.1,t) if t<WR else 0;bad=t>=WR
    if bad:kx=-9*(1-sss(WR-.05,w("wrong",2)+.1,t))
    gap=.34*bump(w("pins",7)-.1,w("pins",12)+1.0,t)**.6 if w("pins",7)-.1<t<w("pins",12)+1.0 else 0
    wob=lambda a,b:.035*sin((t-a)*17)*bump(a,b,t) if a<t<b else 0
    rot=wob(w("block",6),w("block",9)+.6)+(0 if bad else -.75*sss(w("key",11)+.1,w("key",14)+.35,t))+(wob(w("wrong",9),w("wrong",11)+.5) if bad else 0)
    g=0 if bad else ss(w("key",6),w("key",8),t);r=max(bump(w("block",4),w("block",9)+.7,t) if w("block",4)<t<w("block",9)+.7 else 0,ss(w("wrong",2),w("wrong",4),t) if bad else 0)
    K(k2,(kx if not bad else -14,0,0));K(k3,(kx if bad else -14,0,0));LK.set(TOPB if bad else TOP,kx,rot,None,(.2,1,.45) if g>0 else (1,.12,.05),max(g,r),gap);KE(rl,50*r)
    c=[(PI_,3.0,1.15,14.6,-.6,.20),(w("pins",6),3.0,1.2,12.2,-.15,.12),(w("pins",12)+.2,3.0,1.3,8.2,.1,.10),(w("block",6),3.0,.9,12.6,.25,.14),(w("key",2),1.4,.7,15.0,-.25,.18),(w("key",8),3.0,1.0,11.4,.1,.10),(w("key",14)+.4,2.6,.7,14.0,-.5,.26),(WR-.01,2.6,.7,14.0,-.5,.26),(WR,2.2,.8,14.0,.2,.12),(w("wrong",4),3.0,1.25,5.4,.02,.08),(w("wrong",8),3.0,1.25,5.2,-.05,.08),(NU+.3,3.0,1.0,9.6,.25,.16)]
    for a,b in zip(c,c[1:]):
        if a[0]<=t<=b[0]:q=[lerp(m,n,sss(a[0],b[0],t)) for m,n in zip(a[1:],b[1:])];break
    else:q=(c[0] if t<c[0][0] else c[-1])[1:]
    S2.look((q[0],0,q[1]),q[2],q[3],q[4]);S2.lab("pin",(3,-.27,.4));S2.lab("bad",(3,-.27,RP));S2.lab("line",(5.4,-.3,RP))
# ---- a wall of keys
S3=Shot("num",(NU,OL));sunlight((.75,.45,0),2.6,(1,.93,.82),.3);sunlight((-.9,-.3,0),1.1,(.6,.75,1),.4);floor(-1.2,(.03,.025,.07),.3);random.seed(8);KM=[];tmp=[]
for i in range(18):
    e=empty();o,_=key_([random.randrange(10)*.068-.36 for _ in range(5)],[nick,gold2,"copper","steel"][i%4],e);tmp.append((e,o))
KEYS=[]
def linked(o,loc,rot):
    n=put(o.copy(),None,loc,rot);return n
def dupes():
    dg=bpy.context.evaluated_depsgraph_get();out=[]
    for e,o in tmp:me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));out.append((me,o))
    return out
bpy.context.view_layer.update();MS=dupes()
for e,o in tmp:
    for q in [o]+list(e.children):q.hide_render=True
for r in range(46):
    for c in range(9):
        me,o=MS[random.randrange(18)];n=put(bpy.data.objects.new("k",me),None,((c-4)*2.9+(r%2)*1.4,r*4.4-18,random.uniform(-.1,.1)),(random.uniform(-.06,.06),random.uniform(-.05,.05),pi/2+random.uniform(-.05,.05)));n["i"]=r;KEYS.append(n)
@S3.frame
def _(t,tl):
    a=sss(NU-.3,OL+.2,t);S3.look((0,lerp(-10,40,a**1.6),0),lerp(15,44,a),lerp(-.2,.12,a),lerp(1.0,.62,a))
# ---- the old wooden lock
S4=Shot("old",(OL,L0));studio(1.0,1,(0,0,.6),(1,.74,.42),(.7,.6,.5));
def wood(n,c,c2,st):return two(mat(n,c,0,.55,noise_=.35,scale=14),c2,3.2,stretch=st,lo=.38,hi=.62)
w1=wood("w1",(.36,.17,.06),(.16,.065,.02),(.6,4,4));w2=wood("w2",(.55,.30,.12),(.30,.14,.05),(.5,5,5));w3=wood("w3",(.42,.22,.09),(.20,.09,.03),(5,5,.6))
sd=mat("sd",(.62,.42,.22),0,.85,noise_=.5,scale=40);floor(-1.72,m=sd)
bk=add(box(4.6,1.6,4.6),w1,None,(0,.9,.6),bev=.08);cut(bk,box(6,1.5,1.12),(0,-.75,-.5))
for x in(-1,0,1):cut(bk,box(.36,1.2,2.4),(x*.95,-.75,.9))
bo=add(box(7.6,1.0,1.04),w2,None,(0,.42,.1),bev=.05)
for x in(-1,0,1):cut(bo,box(.38,1.3,1.4),(x*.95,-.45,.1))
cut(bo,box(3.6,1.2,.42),(-1.2,-.45,-.32))
PN=[add(box(.32,.32,1.5),w3,None,(x*.95,.0,1.0),bev=.03) for x in(-1,0,1)];ky=empty();add(box(5.2,.34,.30),w3,ky,(-1.6,0,0),bev=.05)
for x in(-1,0,1):add(cyl(.12,.55,20),w3,ky,(x*.95,0,.36),bev=.02)
@S4.frame
def _(t,tl):
    a=(t-OL)/(L0-OL);u=sss(.12,.38,a);s=sss(.45,.85,a);lift=.86*u;K(ky,(2.3*s,-.02,-.44+lift*.98));
    for i,o in enumerate(PN):K(o,((i-1)*.95,-.02,.62+lift))
    K(bo,(2.3*s,.42,.1));S4.look((lerp(-.2,.5,a),0,.55),lerp(10.5,9.6,a),lerp(-.4,.3,a),.20)
