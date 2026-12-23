# Ep 104: hard disk drive. Platter radius 3, drive about 6.4 x 9.2, z up.
GP,FI,FA,BI,CR,L0=A["gap"]-.2,A["fing"]-.2,A["fast"]-.2,A["bit"]-.2,A["crash"]-.2,A["loop"]-.2
bands([(0,(.015,.035,.09)),(.30,(.03,.07,.18)),(.46,(.75,.88,1.0)),(.56,(.06,.12,.28)),(.70,(.03,.06,.16)),(.80,(1.0,.86,.66)),(.88,(.05,.10,.24)),(1,(.35,.5,.8))])
_st=studio
def studio(*a,**k):
    L=_st(*a,**k)
    for o in L:o.visible_glossy=False
    return L
mir=mat("mirror",(.88,.90,.94),1,.035);cas=mat("case",(.34,.37,.42),.9,.38);hub_=mat("hub",(.72,.74,.78),1,.2);flex=mat("flex",(.80,.42,.06),.1,.35)
def platter(par,z,m=mir):
    e=empty(par,(0,0,z));add(ring(3,.78,.07,220),m,e,bev=.012,seg=2);return e
def head(par,k=1):
    """slider: the small ceramic block that flies"""
    b=mat("ser",(.05,.055,.07),.5,.25);add(box(.9*k,.70*k,.22*k),b,par,(0,0,.18*k),bev=.02*k)
    for s in(-1,1):add(box(.75*k,.15*k,.06*k),b,par,(0,s*.22*k,.05*k),bev=.01*k)
    add(box(.05*k,.5*k,.2*k),"copper",par,(-.46*k,0,.17*k))
def arm(par,z=0,L=4.6):
    """from the pivot at the origin out along +y, slider at the tip"""
    o=plate([[(-.62,-.3),(-.17,L-1.3),(.17,L-1.3),(.62,-.3)],[(-.30,.75),(-.09,L-2.0),(.09,L-2.0),(.30,.75)]],.14,"steel",par,.012,(0,0,0));o.location=(0,0,z)
    o=plate([[(-.17,L-1.5),(-.06,L+.12),(.06,L+.12),(.17,L-1.5)]],.03,"chrome",par,.004,(0,0,0));o.location=(0,0,z-.05)
    h=empty(par,(0,L,z-.30),(0,0,pi/2));head(h,.36);return h
class Drive:
    def __init__(s,par=None):
        s.e=e=empty(par);add(box(6.7,9.6,.5),cas,e,(0,-1.45,-.72),bev=.12)
        for x,y,a,b in((-3.42,-1.45,.24,9.7),(3.42,-1.45,.24,9.7),(0,3.32,6.9,.24),(0,-6.25,6.9,.24)):add(box(a,b,1.2),cas,e,(x,y,-.1),bev=.06)
        for x in(-3.1,3.1):
            for y in(3.0,-1.45,-5.9):add(cyl(.17,.12,6),"chrome",e,(x*1.10,y*(1.04 if y>0 else 1),.54),bev=.02)
        s.p=[platter(e,z) for z in(-.30,.08)];s.h=empty(e);add(cyl(.82,.5,96),hub_,s.h,(0,0,.08),bev=.05);add(cyl(.5,.12,96),"steel",s.h,(0,0,.38),bev=.03)
        for i in range(6):q=TAU*i/6;add(cyl(.09,.08,6),"dark",s.h,(.64*cos(q),.64*sin(q),.34))
        s.a=empty(e,(2.3,-4.15,.0));add(cyl(.62,1.1,64),hub_,s.a,(0,0,.05),bev=.05);add(cyl(.3,.1,48),"dark",s.a,(0,0,.62),bev=.02)
        s.tip=arm(s.a,.50);arm(s.a,.12)
        add(plate_fan(),"copper",s.a,(0,0,.15),bev=.03);add(slab([(-2.4,-1.5),(-.4,-2.0),(1.0,-1.6),(1.0,-.4),(-2.4,-.2)],.24),"steel",e,(1.4,-4.2,.08),bev=.05);add(slab([(-2.4,-1.5),(-.4,-2.0),(1.0,-1.6),(1.0,-.4),(-2.4,-.2)],.24),"iron",e,(1.4,-4.2,-.32),bev=.05)
        w=wire([(1.55,-4.6,.1),(.6,-4.2,.25),(-.6,-4.3,.2),(-1.6,-4.9,.1),(-2.2,-5.2,-.1)],.045,flex,e,smooth=True);w.scale=(1,1,3.2);add(box(1.5,1.6,.12),"dark",e,(-2.3,-5.2,-.35),bev=.03)
        for i in range(8):add(box(.10,1.1,.03),"gold",e,(-2.85+i*.155,-5.2,-.28))
    def set(s,t,sw,w=9):
        for q in s.p+[s.h]:K(q,None,(0,0,-t*w))
        K(s.a,None,(0,0,sw))
def plate_fan():
    L=[(.55*cos(q),.55*sin(q)) for q in(-2.5,-.7)];return slab([(-.45,-.3),(-.95,-1.55),(-.4,-1.8),(.4,-1.8),(.95,-1.55),(.45,-.3)],.16)
def swing(t):return .07+.10*sin(t*2.6)+.06*sin(t*5.7+1)
# ---- hook / loop
S1=Shot("hook",(0,GP),(L0,DUR));studio(.8,1.1,(0,0,0));floor(-1.0,(.015,.03,.07),.3);D1=Drive()
@S1.frame
def _(t,tl):
    D1.set(tl,swing(tl));k=ss(0,GP,t) if t<L0 else 1-ss(L0,DUR,t);S1.look((lerp(0,.1,k),lerp(-1.6,-.9,k),0),lerp(15.5,11.6,k),lerp(-.42,-.16,k),lerp(.86,.66,k))
# ---- gap: the slider above the surface, then a hair for scale
S2=Shot("gap",(GP,FI));studio(.32,.8,(0,0,.4));sf=floor(0,m=mir);h2=empty(loc=(0,0,.16));head(h2,2.0);add(slab([(-.35,-.28),(6.5,-.75),(6.5,.75),(-.35,.28)],.06),"chrome",h2,(0,0,.62),bev=.01)
gl=glow("gapl",(.1,.75,1),1.4,.4);g1=add(box(1.9,1.5,.006),gl,None,(0,0,.08));hr=empty();hm=mat("hair",(.16,.055,.02),0,.4);rg=random.Random(3);pr=[]
for i in range(60):z=-16+i*.55;pr+=[(5.0+rg.uniform(-.05,.05),z),(5.28,z+.5)]
add(lathe(pr+[(0,17),(0,-16)],128),hm,hr,(0,0,5.3),(0,pi/2,0),smooth=25)
@S2.frame
def _(t,tl):
    k=sss(wd("gap",6)-.2,wd("gap",9)+.3,t);K(h2,(0,0,.16+.012*sin(t*9)));KV(P(gl)["Emission Strength"],1.3+.7*sin(t*8));K(hr,(0,lerp(26,7.2,k),0),(-(1-k)*3,0,0))
    a=(t-GP)/(FI-GP);S2.look((0,0,lerp(.35,3.1,k)),lerp(3.6,12.8,k),lerp(-.5,-.1,min(1,a*1.3)),lerp(.05,.07,k),fstop=8);S2.lab("gap",(-.9,-.72,.08));S2.lab("hair",(1.5,3,6.5));S2.lab("arm",(.2,-.7,.7))
# ---- fingerprint as mountains
S3=Shot("fing",(FI,FA));studio(.6,1.2,(0,3,0));floor(0,m=mir);oil=mat("oil",(.86,.58,.34),0,.22,(1,.5,.2),.05,Transmission_Weight=.25,IOR=1.4)
def fp(x,y):
    r=hypot(x*.9,(y-1)*.62)+.9*noise.noise((x*.25,y*.25,1));e=clamp((9.5-hypot(x*.95,(y-1)*.75))/2.5);return e*(max(0,sin(r*5.6))**.7*1.0+.12*noise.noise((x*2,y*2,0)))-.02
fo=grid(300,340,20,26,fp,oil);fo.location=(0,14,0);h3=empty();head(h3,.8);add(slab([(-.14,-.11),(2.6,-.3),(2.6,.3),(-.14,.11)],.03),"chrome",h3,(0,0,.26),bev=.005);h3.rotation_euler=(0,0,-pi/2)
@S3.frame
def _(t,tl):
    a=(t-FI)/(FA-FI);y=lerp(-3.2,1.4,ss(0,1,a));K(h3,(0,y,.06),(0,0,-pi/2));S3.look((0,lerp(-1.5,5,a),lerp(.6,1.4,a)),lerp(5.4,13.5,a),lerp(-.45,.2,a),lerp(.12,.44,a),fstop=8);S3.lab("arm",(0,y,.4));S3.lab("ridge",(1.2,8.2,1.2))
# ---- speed: along the edge of the stack
S4=Shot("fast",(FA,BI));studio(.7,1,(0,0,0));floor(-1.6,(.015,.03,.07),.3);sp=empty();PL=[platter(sp,-.8+i*.55) for i in range(4)];add(cyl(.8,2.6,96),hub_,sp,(0,0,-.1),bev=.05);dot=glow("dot",(1,.12,.03),2.2)
for p in PL:
    for i in range(3):o=add(lathe([(2.93,-.045),(3.012,-.045),(3.012,.045),(2.93,.045)],20,i*TAU/3,i*TAU/3+.35),dot,p)
@S4.frame
def _(t,tl):
    u=t-FA;K(sp,None,(0,0,-(3*u+5.5*ss(.3,1.6,u)*u)));a=(t-FA)/(BI-FA);k=sss(wd("fast",9)-.3,wd("fast",11)+.2,t);S4.look((lerp(0,-1.6,k),lerp(0,-1.6,k),lerp(-.1,.2,k)),lerp(10.6,5.4,k),lerp(-.5,.35,a),lerp(.50,.20,k));S4.lab("edge",(-1.9,-2.3,.9))
# ---- bits
S5=Shot("bit",(BI,CR));studio(.5,1.4,(0,0,0));floor(-.35,(.02,.03,.06),.3);rm=mat("n",(.75,.05,.03),.3,.3,(1,.08,.03),.25);bm2=mat("s",(.02,.12,.75),.3,.3,(.05,.25,1),.25);tw=glow('tw',(1,1,1),1.6);BT=[];rb=random.Random(5);MR,MB=box(.62,.30,.26),box(.62,.30,.26)
for r in range(26):
    for c in range(9):
        e=empty(loc=((c-4)*1.42,(r-9)*.98,0));v=rb.random()<.5;add(MR,rm,e,(-.32,0,0),bev=.03);add(MB,bm2,e,(.32,0,0),bev=.03);T_=text("1" if v else "0",.55,tw,e,(0,0,.16),h=.012) if 3<r<20 else None;BT.append((e,r,c,v,T_))
bh=empty();head(bh,2.2);add(slab([(-.4,-.3),(8,-.9),(8,.9),(-.4,.3)],.08),"chrome",bh,(0,0,.7),bev=.01);bl=lamp((0,0,.2),0,(.4,.8,1),.2,bh)
@S5.frame
def _(t,tl):
    y=lerp(-10,16,(t-BI)/(CR-BI));K(bh,(-1.2,y,.62),(0,0,0));KE(bl,60)
    for e,r,c,v,T_ in BT:
        yy=(r-9)*.98;k=ss(-.9,.9,y-yy);tgt=0 if v else pi;K(e,None,(0,0,tgt*k+(1-k)*(pi*((r+c)%2))))
        if T_:K(T_,None,(0,0,-(tgt*k+(1-k)*(pi*((r+c)%2)))))
    a=(t-BI)/(CR-BI);S5.look((0,lerp(-1.2,1.2,a),0),lerp(7.0,13.4,sss(.15,1,a)),lerp(-.25,.15,a),lerp(.72,.95,a))
# ---- crash
S6=Shot("crash",(CR,L0));studio(.55,1,(0,0,0));m6=mat("mirror6",(.88,.90,.94),1,.05);p6=empty();platter(p6,0,m6);add(cyl(.82,.4,96),hub_,p6,(0,0,.1),bev=.05);floor(-1.2,(.015,.03,.07),.3)
a6=empty(loc=(2.3,-4.15,.0));tp=arm(a6,.36);gr=mat("groove",(.10,.06,.04),.3,.8);ARC=[]
RR=hypot(2.3-4.6*sin(.08),-4.15+4.6*cos(.08));Q0=atan2(-4.15+4.6*cos(.08),2.3-4.6*sin(.08))
for i in range(60):ARC.append(add(lathe([(RR-.05,.030),(RR+.05,.030),(RR+.05,.040),(RR-.05,.040)],4,TAU*i/60,TAU*(i+1.06)/60),gr,p6))
SPK=[(add(ball(.022,8,6),glow("spark",(1,.55,.12),9) if i==0 else bpy.data.materials["spark"]),rg.random(),rg.uniform(-.5,.5),rg.uniform(.6,2.2),rg.uniform(1.2,3.2)) for i in range(90)];sl=lamp((RR*cos(Q0),RR*sin(Q0),.25),0,(1,.5,.15),.05)
@S6.frame
def _(t,tl):
    x=wd("crash",4);w=5;hit=t>=x;K(p6,None,(0,0,-t*w));d=.10*ss(x-.35,x,t)+(.012*sin(t*70) if hit else 0);K(a6,(2.3,-4.15,.03-d),(0,0,.08))
    for i,o in enumerate(ARC):
        q=(TAU*(i+.5)/60);s=((q-(Q0+x*w))%TAU)/w;HID(o,not(hit and t>=x+s))
    for o,b,c,vz,vr in SPK:
        u=(t*2.2+b)%1;tb=t-u/2.2;ok=tb>=x;q=Q0-pi/2+c;ta=u/2.2;K(o,(RR*cos(Q0)+vr*ta*cos(q),RR*sin(Q0)+vr*ta*sin(q),.05+vz*ta-4*ta*ta) if ok else (0,0,-9),None,(1-.7*u) if ok else .001)
    KE(sl,(26+14*sin(t*47)) if hit else 0);a=(t-CR)/(L0-CR);S6.look((RR*cos(Q0)*lerp(1,.5,a),RR*sin(Q0)*lerp(1,.4,a),.1),lerp(4.2,7.6,sss(.35,1,a)),lerp(-.6,-.1,a),lerp(.36,.72,a));S6.lab("hit",(RR*cos(Q0),RR*sin(Q0),.1))
