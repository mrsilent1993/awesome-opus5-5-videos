# Ep 101: petrol engine, cut open. Bore radius 1, crank radius 1, rod 3.4. Crank along x, cylinders along z.
HO,HT,CO,ST,L0=A["how"]-.2,A["hot"]-.2,A["cool"]-.2,A["stop"]-.2,A["loop"]-.2
world((.02,.03,.06),(.12,.16,.26),.8);HD=5.15;LR=3.4
alu=mat("alu",(.66,.68,.72),1,.34);cast=mat("cast",(.10,.13,.19),.55,.45);water=mat("water",(.02,.32,.95),0,.08,(.02,.35,1),.5);oil=mat("oil",(1,.55,.05),0,.08,(1,.5,.05),.6)
def zp(q):return cos(q)+sqrt(LR*LR-sin(q)**2)
class Cyl:
    def __init__(s,x,par=None,jacket=True):
        s.e=e=empty(par,(x,0,0))
        add(lathe([(1.02,2.2),(1.2,2.2),(1.2,HD),(1.02,HD)],48,0,pi),"steel",e);add(lathe([(1.2,2.45),(1.5,2.45),(1.5,HD-.12),(1.2,HD-.12)],48,0,pi),water,e);add(lathe([(1.5,2.2),(1.66,2.2),(1.66,HD),(1.5,HD)],48,0,pi),cast,e)
        add(lathe([(1.2,2.2),(1.5,2.2),(1.5,2.45),(1.2,2.45)],48,0,pi),cast,e);add(lathe([(1.2,HD-.12),(1.5,HD-.12),(1.5,HD),(1.2,HD)],48,0,pi),cast,e)
        h=add(box(3.3,1.65,1.15),cast,e,(0,.83,HD+.58),bev=.03)
        for sx in(-1,1):cut(h,cyl(.36,1.0,32),(sx*.52,-.83,-.35));cut(h,cyl(.30,3,32),(sx*1.15,-.83,-.05),(0,pi/2,0))
        s.V=[]
        for sx in(-1,1):
            v=empty(e,(sx*.52,0,HD));add(lathe([(0,.02),(.40,.02),(.40,.07),(.12,.24),(.055,.45),(.055,1.95),(.0,1.95)],40),"chrome",v);add(cyl(.24,.10),"steel",v,(0,0,1.86),bev=.02)
            sp=wire(helix(.20,1,6,16),.032,"steel",e,res=3);sp.location=(sx*.52,0,HD+1.15);s.V.append((v,sp,sx))
        pg=empty(e,(0,0,HD));add(lathe([(0,.1),(.13,.1),(.13,.9),(0,.9)],24),"steel",pg);add(lathe([(0,.9),(.12,.9),(.12,1.7),(.07,1.9),(0,1.9)],24),"white",pg);add(cyl(.03,.2),"white",pg,(0,0,.02));wire([(.11,0,.1),(.11,0,-.13),(-.02,0,-.13)],.025,"steel",pg)
        s.spm=glow("spk",(.5,.75,1),0);s.sp=add(ball(.13,16,12),s.spm,pg,(0,0,-.08));s.sl=lamp((0,-.35,-.25),0,(.6,.8,1),.05,pg)
        # piston
        s.pm=mat("pist",(.72,.74,.78),1,.3,(1,.22,.02),0);s.p=p=empty(e);add(lathe([(0,.30),(.70,.30),(.75,.22),(.78,-.55),(.98,-.55),(.98,.02),(.93,.02),(.93,.09),(.98,.09),(.98,.17),(.93,.17),(.93,.24),(.98,.24),(.98,.33),(.93,.33),(.93,.40),(.98,.40),(.98,.60),(0,.60)],72),s.pm,p,bev=0)
        for z in(.055,.205,.365):add(ring(.99,.935,.06,72),"black" if z<.1 else "chrome",p,(0,0,z))
        add(cyl(.2,1.5,40),"chrome",p,rot=(0,pi/2,0),bev=.02)
        s.r=r=empty(e);add(slab([(-.20,.3),(.20,.3),(.13,LR-.25),(-.13,LR-.25)],.24),"steel",r,rot=(pi/2,0,0),bev=.03) if 0 else None
        rod=add(box(.24,.34,LR-.6),"steel",r,(0,0,LR/2),bev=.05);add(ring(.52,.33,.42,64),"steel",r,rot=(0,pi/2,0),bev=.03);add(ring(.34,.2,.42,48),"steel",r,(0,0,LR),(0,pi/2,0),bev=.02)
        # crank throw
        s.c=c=empty(e)
        add(cyl(.32,1.0,48),"chrome",c,(0,0,1),(0,pi/2,0))
        for sx in(-1,1):
            pts=[(.42*cos(q),1+.42*sin(q)) for q in [pi*i/12 for i in range(13)]]+[(-.55,-.1)]+[(.98*cos(q),-.25+.98*sin(q)) for q in [pi+pi*i/16 for i in range(17)]]+[(.55,-.1)]
            add(slab(pts,.24),alu,c,(sx*.42,0,0),(pi/2,0,pi/2),bev=.04)
        add(cyl(.36,.7,48),"chrome",c,(-.85,0,0),(0,pi/2,0));add(cyl(.36,.7,48),"chrome",c,(.85,0,0),(0,pi/2,0))
        s.gm=glow("gas",(.4,.7,1),.5,.2);s.g=add(lathe([(0,0),(1.0,0),(1.0,1),(0,1)],48,0,pi),s.gm,e);s.fm,s.fp=fire('fire');s.f=add(lathe([(0,0),(1.005,0),(1.005,1),(0,1)],48,0,pi),s.fm,e);s.gl=lamp((0,-.5,HD-.5),0,(1,.5,.15),.3,e)
    def set(s,q,heat=0,spark=None):
        """q: 0 intake, pi squeeze, 2pi burn, 3pi out"""
        q%=2*TAU;z=zp(q);K(s.p,(0,0,z));K(s.c,None,(q,0,0));K(s.r,(0,-sin(q),cos(q)),(-asin(sin(q)/LR),0,0));top=z+.6
        li=.42*max(0,sin(q))**.7 if q<pi else 0;le=.42*max(0,-sin(q-2*pi-0*pi))**.7 if q>3*pi else 0
        for (v,sp,sx),l in zip(s.V,(li,le)):K(v,(sx*.52,0,HD-l));K(sp,None,None,(1,1,.66-l))
        burn=ss(2*pi-.05,2*pi+.12,q)*(1-ss(2.35*pi,3.1*pi,q));sq=ss(pi,2*pi,q)*(q<2*pi);ex=float(q>3*pi)
        c=mixv((.25,.6,1),(.65,.45,1),sq);c=mixv(c,(.35,.33,.32),ex);KV(P(s.gm)["Emission Color"],(*c,1));KV(P(s.gm)["Emission Strength"],.5+.8*sq);KV(P(s.gm)["Alpha"],(.16+.22*sq+.1*ex)*(1-burn))
        K(s.g,(0,0,top),None,(1,1,max(.02,HD-top)));K(s.f,(0,-.004,top),None,(1,1,max(.02,HD-top)));KV(P(s.fm)['Emission Strength'],2.6*burn);KV(P(s.fm)['Alpha'],.93*burn);KV(s.fp.inputs['Location'],(_f*.013,_f*.021,-_f*.05));KE(s.gl,150*burn)
        k=bump(2*pi-.35,2*pi+.12,q) if spark is None else spark
        KV(P(s.spm)["Emission Strength"],60*k);KE(s.sl,120*k);K(s.sp,None,None,.15+1.0*k);KV(P(s.pm)["Emission Strength"],heat);return z
def back(z=-2.2):floor(z,(.02,.03,.06),.3)
# ---- hook / loop: four cylinders
S1=Shot("hook",(0,HO),(L0,DUR));studio(1.1,1.35,(0,0,2.5));back();W=empty();X=2.75;C4=[Cyl((i-1.5)*X,W) for i in range(4)];OFF=[0,-3*pi,-pi,-2*pi]
add(cyl(1.35,.4,96),"iron",W,(-7.1,0,0),(0,pi/2,0),bev=.05);add(gear(60,1.6,.35,.4),"steel",W,(7.2,0,0),(0,pi/2,0),bev=.01)
@S1.frame
def _(t,tl):
    for c,o in zip(C4,OFF):c.set(tl*TAU*1.35+o+1.0+4*TAU)
    k=ss(0,HO,t) if t<L0 else 1-ss(L0,DUR,t);S1.look((lerp(.2,-.2,k),0,2.4),lerp(17.6,15.8,k),lerp(-.95,-.75,k),lerp(.22,.30,k))
# ---- how: one cylinder, one stroke per phrase
S2=Shot("how",(HO,HT));studio(.8,1,(0,0,3.5));back();C2=Cyl(0);random.seed(2);AIR=[(add(ball(random.uniform(.03,.06),12,8),glow("air",(.45,.8,1),2) if i==0 else "white"),random.random(),random.uniform(-.7,.7),random.uniform(-.5,.0),random.random()) for i in range(46)]
@S2.frame
def _(t,tl):
    w=lambda i:wd("how",i)
    q=pi*sss(HO+.1,w(5),t)+pi*sss(w(6),w(8)+.25,t)+pi*sss(w(11)-.05,w(13)+.35,t)*.93
    if w(10)-.3<t<w(11)-.05:q=min(q,2*pi-.36)
    if t>=w(8)+.25 and t<w(11)-.05:q=2*pi-.36*(1-ss(w(10)+.1,w(11)-.05,t))
    z=C2.set(q,0,bump(w(9)+.1,w(11)-.05,t))
    for o,a,x,y,b in AIR:
        u=clamp((t-HO-.1-a*1.1)/.8);top=zp(q)+.6;hx=-1.6+u*2;
        p=(lerp(-1.9,-.52,min(1,u*2)),-.02+y*.3,HD+.5-.4*max(0,u*2-1)) if u<.75 else (0,0,0)
        inn=(x,y-.05,lerp(top+.08,HD-.12,b));k=ss(.55,1,u);p=tuple(lerp(m,n,k) for m,n in zip((lerp(-1.9,-.52,min(1,u*2)),y*.3,HD+.55-.5*ss(.4,.7,u)),inn));K(o,p,None,0.001 if (u<=0 or t>w(11)) else 1)
    a=(t-HO)/(HT-HO);S2.look((0,0,lerp(3.9,4.3,a)),lerp(9.2,7.6,a),lerp(-.42,.32,a),.16);S2.lab("p",(.98,0,z+.2))
# ---- hot
S3=Shot("hot",(HT,CO));studio(.45,1,(0,0,4));back();C3=Cyl(0);drops=[add(ball(.09,16,12),glow("melt",(1,.25,.02),1.8),C3.p) for i in range(9)]
@S3.frame
def _(t,tl):
    a=(t-HT)/(CO-HT);k=ss(wd("hot",6),wd("hot",9)+.3,t);C3.set(2*pi+.25+.62*a+.05*sin(t*23)*0,1.15*k);
    for i,o in enumerate(drops):
        q=pi+pi*(i+.5)/9;u=clamp((t-wd("hot",8)-i*.07)/.9);K(o,(.99*cos(q),.99*sin(q),-.5-1.3*u*u-.05*u),None,(1,1,1.6) if u>0 else .001)
    S3.look((0,0,4.35),lerp(5.6,4.3,sss(0,1,a)),lerp(.35,-.25,a),lerp(.10,.24,a))
# ---- cool: water in the jacket, oil from below
S4=Shot("cool",(CO,ST));studio(.75,1,(0,0,3.5));back();C5=Cyl(0);random.seed(5);wb=glow("wb",(.35,.8,1),3);WB=[(add(ball(.085,12,8),wb),random.random(),random.choice((-1,1))*random.uniform(1.28,1.42)) for i in range(44)];OB=[(add(ball(random.uniform(.035,.07),12,8),oil),random.random(),random.uniform(-.55,.55)) for i in range(60)]
for sx in(-1,1):wire([(sx*2.4,-.2,1.3),(sx*.9,-.45,1.3),(sx*.62,-.45,1.55)],.09,"brass",None);add(cyl(.12,.2),"brass",None,(sx*.6,-.45,1.62),bev=.02)
@S4.frame
def _(t,tl):
    q=TAU*.55*(t-CO)+2*pi+.3;z=C5.set(q,1.1*(1-ss(wd("cool",4),wd("cool",10),t)));kw=ss(wd("cool",4)-.2,wd("cool",4)+.2,t);ko=ss(wd("cool",6)-.2,wd("cool",6)+.2,t)
    for o,a,x in WB:u=(a+t*.75)%1;K(o,(x,-.06,lerp(2.5,HD-.17,u)),None,kw*min(1,8*u,8*(1-u))+.001)
    for i,(o,a,x) in enumerate(OB):
        u=(a+t*1.5)%1;sx=1 if i%2 else -1;y=lerp(-.45,-.35+.2*sin(i),u);K(o,(lerp(sx*.6,sx*.35+x*.5,u),y,lerp(1.7,z-.45,min(1,u*1.25))-(max(0,u-.8)*2)),None,ko*min(1,10*u)+.001)
    a=(t-CO)/(ST-CO);S4.look((0,0,lerp(3.7,3.3,a)),lerp(8.0,8.8,a),lerp(-.35,.3,a),.12);S4.lab("w",(1.36,-.05,4.2));S4.lab("o",(-.6,-.45,1.9))
# ---- stop and fast
S5=Shot("stop",(ST,L0));studio(.8,1,(0,0,3.2));back();C6=Cyl(0)
@S5.frame
def _(t,tl):
    a0,a1,b0,b1,f0=ST,wd("stop",3)+.1,wd("stop",5),wd("stop",7),A["fast"]-.1
    if t<a1:u=(t-a0)/(a1-a0);q=2*pi-1.3*pi*(1-u)**1.6
    elif t<b0:q=2*pi
    elif t<b1+.3:q=2*pi+pi*sss(b0,b1+.3,t)
    elif t<f0:q=3*pi
    else:u=t-f0;q=3*pi+TAU*(.8*u*u if u<.8 else .512+1.28*(u-.8))
    C6.set(q,0,None);n=q%TAU;S5.pos.setdefault(_f,{})["v"]=round(47.1*abs(sin(n)*(1+cos(n)/sqrt(LR*LR-sin(n)**2))),1) if not (a1<=t<b0 or b1+.3<=t<f0) else 0
    a=(t-ST)/(L0-ST);S5.look((0,0,3.2),lerp(9.6,9.0,a),lerp(.4,-.4,a),.14);S5.lab("p",(1.0,0,zp(q)+.3))
