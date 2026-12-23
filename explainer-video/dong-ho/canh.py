# Ep 100: quartz watch. Units: watch is about 6 wide, z up.
BU,HA,GE,ER,OL,L0=A["buzz"]-.2,A["half"]-.2,A["gear"]-.2,A["err"]-.2,A["old"]-.2,A["loop"]-.2
world((.015,.03,.07),(.10,.14,.24),.8)
quartz=mat("quartz",(.90,.97,1),0,.03,(.7,.85,1),.10,Transmission_Weight=.86,IOR=1.35);qf=mat("qf",(.55,.85,1),0,.12,(.25,.75,1),.35,Transmission_Weight=.35,IOR=1.5);au=mat("au",(1,.66,.2),.75,.38,(1,.55,.1),.25);strap=mat("strap",(.17,.055,.02),0,.5,noise_=.25,scale=30);lum=glow("lum",(.35,1,.75),2.5);pcb=mat("pcb",(.01,.16,.07),.1,.35)
face=mat("face",(.012,.035,.10),.6,.28)
def fork(par,m=qf,k=1):
    """tuning fork, tines along +y; returns the two tines"""
    add(box(.62*k,.7*k,.16*k),m,par,(0,-.35*k,0),bev=.03*k);T=[]
    for s in(-1,1):
        e=empty(par,(s*.19*k,0,0));add(box(.24*k,1.9*k,.16*k),m,e,(0,.93*k,0),bev=.03*k)
        for x in(-.06,.06):add(box(.05*k,1.35*k,.012*k),au,e,(x*k,.72*k,.087*k))
        T.append(e)
        add(box(.07*k,.6*k,.012*k),au,par,(s*.17*k,-.36*k,.087*k))
    return T
def hands(par):
    h=empty(par,(0,0,.10));m=empty(par,(0,0,.15));s=empty(par,(0,0,.20))
    add(slab([(-.09,-.35),(.09,-.35),(.07,1.15),(0,1.35),(-.07,1.15)],.035),"chrome",h,bev=.01);add(slab([(-.065,-.4),(.065,-.4),(.05,1.75),(0,1.95),(-.05,1.75)],.03),"chrome",m,bev=.01)
    add(box(.045,.8,.012),lum,h,(0,.75,.02));add(box(.03,1.1,.012),lum,m,(0,1.2,.018))
    add(slab([(-.03,-.6),(.03,-.6),(.012,2.05),(-.012,2.05)],.02),"red",s);add(cyl(.13,.05),"red",s,bev=.01);add(cyl(.09,.24),"steel",par,(0,0,.10));return h,m,s
def dial(par):
    d=add(cyl(2.42,.06,160),face,par,bev=.01)
    for i in range(60):
        q=TAU*i/60;big=i%5==0;r=2.12 if big else 2.24
        add(box(.10 if big else .025,.36 if big else .10,.05),"chrome" if big else "white",par,(r*sin(q),r*cos(q),.045),(0,0,-q),bev=.01 if big else 0)
        if big:add(box(.045,.24,.01),lum,par,(r*sin(q),r*cos(q),.075),(0,0,-q))
    text("QUARTZ",.2,"white",par,(0,-.95,.035),h=.006);return hands(par)
def case(par):
    add(lathe([(2.45,-.75),(2.95,-.62),(3.05,-.2),(3.0,.18),(2.72,.42),(2.48,.42),(2.45,.2)],160),"steel",par,smooth=35)
    add(cyl(2.9,.1,128),"steel",par,(0,0,-.72))
    for s in(-1,1):
        for x in(-1,1):add(slab([(-.32,0),(.32,0),(.26,1.3),(-.2,1.3)],.55),"steel",par,(x*1.35,s*2.55,-.35),(0,0,0 if s>0 else pi),bev=.08)
        add(box(2.3,4.5,.28),strap,par,(0,s*5.35,-.45),bev=.1)
    cr=add(gear(28,.34,.42,.05),"steel",par,(3.25,0,-.15),(0,pi/2,0),bev=.01)
def movement(par):
    """what sits under the dial"""
    add(cyl(2.42,.12,128),mat("plate",(.45,.47,.52),1,.35),par,(0,0,-.55))
    add(cyl(.98,.34,96),"chrome",par,(-1.12,.95,-.32),bev=.05);text("+",.6,"steel",par,(-1.12,.95,-.14),h=.02);text("1.5V",.2,"dark",par,(-1.12,.45,-.145),h=.005)
    add(box(2.3,1.15,.08),pcb,par,(.55,-1.35,-.42),bev=.02);add(box(.62,.62,.16),"black",par,(1.05,-1.35,-.31),bev=.03)
    for i in range(6):
        for s in(-1,1):add(box(.05,.12,.03),"gold",par,(.80+i*.1,-1.35+s*.37,-.36))
    c=empty(par,(-.55,-1.35,-.2),(0,0,-pi/2));T=fork(c,k=.62);add(cyl(.42,2.25,64),glass("tube",ior=1.12),par,(-.18,-1.35,-.2),(0,pi/2,0),bev=.1)
    k=empty(par,(1.35,.35,-.25));add(cyl(.10,1.7),"iron",k,rot=(pi/2,0,.0));L=helix(.24,1.3,26,20);wire([(x,z-.65,y) for x,y,z in L],.028,"copper",k,res=3)
    G=[]
    for x,y,z,r,h in((-.15,-.15,34,.72,.09),(.72,.98,20,.42,.10),(.05,1.62,26,.55,.09),(.55,.15,14,.24,.14)):
        g=empty(par,(x,y,-.36+h*.4));o=add(gear(z,r,h,.06),"brass",g,bev=.006);holes(o,5,r*.17,r*.58);add(cyl(.06,.34),"chrome",g);add(cyl(.11,.05),"red",g,(0,0,.08));G.append((g,34/z))
    for i in range(5):q=TAU*(i+.3)/5;add(cyl(.11,.09),"chrome",par,(2.2*cos(q),2.2*sin(q),-.46),bev=.02);add(box(.18,.03,.02),"dark",par,(2.2*cos(q),2.2*sin(q),-.41),(0,0,q*3))
    return T,G
# ---- hook and loop: the dial lifts off
S1=Shot("hook",(0,BU),(L0,DUR));studio(.75,1,(0,0,0));floor(-1.0,(.02,.035,.07),.3)
W=empty();case(W);T1,G1=movement(W);D=empty(W);H1=dial(D);cg=add(cyl(2.44,.07,160),"glass",W,(0,0,.38),bev=.03)
hl=lamp((-.2,-1.35,.6),0,(.4,.9,1),.1)
@S1.frame
def _(t,tl):
    lp=t>=L0;o=1-sss(wd("loop",3)-.2,wd("loop",7)+.2,t) if lp else sss(wd("hook",3)-.3,wd("hook",5)+.25,t)
    K(D,(0,2.3*o,4.2*o),(.75*o,0,0));K(cg,(0,3.2*o,.38+6.2*o),(1.0*o,0,0));q=-TAU*floor_(tl)/60;K(H1[2],(0,0,.2),(0,0,q-.9));K(H1[1],None,(0,0,-1.05));K(H1[0],None,(0,0,1.02))
    for i,(g,r) in enumerate(G1):K(g,None,(0,0,(-1)**i*r*tl*.5))
    for s,e in zip((-1,1),T1):K(e,None,(0,0,s*.035*(1 if round(t*30)%2 else -1)*o))
    KE(hl,40*o);z=o*(1 if lp else 1+.12*ss(wd("hook",6),BU,t))
    S1.look((lerp(0,-.15,z),lerp(0,-1.05,z),0),lerp(12.2,6.6,min(1,z))-.8*max(0,z-1)*8,lerp(.25,-.12,z)+.03*tl,lerp(1.05,1.0,z));S1.lab("fork",(-.35,-1.1,0))
def floor_(x):
    i=floor__(x);return i+ss(0,.14,x-i)
def floor__(x):return int(x//1)
# ---- buzz: the fork alone
S2=Shot("buzz",(BU,HA));studio(.55,.7,(0,0,1.2));area((0,-7,2.5),(5,5),260,(1,.95,.85),(0,0,1));floor(-1.6,(.015,.03,.08),.18)
Q=empty(rot=(pi/2,0,0));T2=fork(Q,k=1.35);cap=add(cyl(1.0,1.0,96),"dark",loc=(0,0,-1.25),bev=.06);add(ring(1.08,.98,.16),"gold",loc=(0,0,-.82),bev=.03)
for s in(-1,1):add(cyl(.05,1.2),"gold",loc=(s*.3,0,-.9))
wv=[];
for i in range(7):
    m=glow("w%d"%i,(.35,.85,1),3,.5);o=add(ring(1,.985,.02,96),m,rot=(pi/2,0,0),loc=(0,.0,1.5));wv.append((o,m))
@S2.frame
def _(t,tl):
    k=ss(wd("buzz",2),wd("buzz",4)+.2,t);f=1 if round(t*30)%2 else -1
    for s,e in zip((-1,1),T2):K(e,None,(0,0,s*(.015+.05*f)*k))
    for i,(o,m) in enumerate(wv):
        u=((t*.9+i/7)%1);K(o,None,None,(1.2+3.2*u,1.2+3.2*u,1));KV(P(m)["Emission Strength"],2.2*k*(1-u)*min(1,u*6));KV(P(m)["Alpha"],.6*k*(1-u)*min(1,u*6))
    a=(t-BU)/(HA-BU);S2.look((0,0,1.05),lerp(7.6,6.6,a),lerp(-.55,.45,a),.12);S2.lab("t",(.55,0,2.4))
# ---- half: fifteen steps, each lamp is one halving
S3=Shot("half",(HA,GE));studio(.35,1.1,(0,0,0));floor(-.5,(.01,.02,.05),.25)
add(box(6.2,9.2,.3),"black",loc=(0,0,-.2),bev=.12)
for i in range(12):
    for s in(-1,1):add(box(.55,.3,.08),"gold",loc=(s*3.3,-4.0+i*.73,-.2),bev=.02)
ST=[]
for i in range(15):
    r,c=divmod(i,3);x=(c-1)*1.8*(1 if r%2==0 else -1);y=3.3-r*1.65;m=mat("st%d"%i,(.10,.13,.20),.2,.25,(1,.72,.15),0);add(box(1.25,1.0,.3),m,loc=(x,y,.08),bev=.08);ST.append(m)
    text("÷2",.5,"white",loc=(x,y,.235),h=.01)
    if i:wire([(px,py,.0),(x,y,.0)],.05,"gold")
    px,py=x,y
@S3.frame
def _(t,tl):
    a,b=wd("half",5),wd("half",12)
    for i,m in enumerate(ST):
        u=a+(b-a)*i/14;KV(P(m)["Emission Strength"],1.5*ss(u,u+.12,t)+5*bump(u,u+.45,t) if t>u else 0)
    k=(t-HA)/(GE-HA);S3.look((0,lerp(1.1,-.7,sss(.1,.95,k)),0),lerp(11.2,12.2,k),lerp(-.35,.15,k),lerp(.75,.95,k))
# ---- gear: motor, wheels, hands
S4=Shot("gear",(GE,ER));studio(.7,1,(0,0,0));floor(-1.1,(.02,.035,.07),.3)
add(cyl(3.6,.2,160),mat("plate2",(.40,.43,.50),1,.33),loc=(0,0,-.75),bev=.04)
mo=empty(loc=(-1.75,-1.9,0));
for s in(-1,1):add(slab([(.42*cos(q)+s*.12,.42*sin(q)) for q in [s*-.0+(-pi/2+pi*i/16 if s>0 else pi/2+pi*i/16) for i in range(17)]]+[(s*.95,.75*s),(s*.95,-.75*s)],.24),"steel",mo,bev=.02)
ro=empty(mo);
for s,m in((0,"red"),(pi,"blue")):add(slab([(.34*cos(s+pi*i/16),.34*sin(s+pi*i/16)) for i in range(17)],.3),m,ro,bev=.02)
add(cyl(.08,1.0),"chrome",ro)
cb=empty(mo,(0,-1.35,0));add(cyl(.16,2.3),"iron",cb,rot=(0,pi/2,0));wire([(z-.9,x,y) for x,y,z in helix(.36,1.8,30,20)],.032,"copper",cb,res=3)
for s in(-1,1):add(box(.25,1.3,.24),"steel",mo,(s*.98,-.75,0),bev=.03)
R=[]
def wheel(x,y,z,r,zz,h=.14,m="brass"):
    g=empty(loc=(x,y,zz));o=add(gear(z,r,h,.09),m,g,bev=.008);holes(o,5,r*.19,r*.6) if r>.5 else None;add(cyl(.09,1.1),"chrome",g);return g
# module .05: pinion 12 -> 48 ; pinion 12 -> 60
g0=wheel(-1.75,-1.9,12,.3,.32,.2,"steel");x1,y1=-1.75+1.5*cos(1.15),-1.9+1.5*sin(1.15);g1=wheel(x1,y1,48,1.2,.32);g1b=add(gear(12,.3,.2,.09),"steel",g1,(0,0,.22),bev=.006)
x2,y2=x1+1.8*cos(.35),y1+1.8*sin(.35);g2=wheel(x2,y2,60,1.5,.54)
hh=empty(loc=(x2,y2,1.02));add(slab([(-.07,-.5),(.07,-.5),(.03,2.3),(-.03,2.3)],.05),"red",hh,bev=.01);add(cyl(.2,.1),"red",hh,bev=.02);mh=empty(loc=(x2,y2,.86));add(slab([(-.1,-.45),(.1,-.45),(.06,1.8),(0,2.0),(-.06,1.8)],.05),"chrome",mh,bev=.01);add(box(.05,1.2,.02),lum,mh,(0,1.1,.03))
gl=lamp((-1.75,-1.9,1.2),0,(1,.75,.35),.1)
@S4.frame
def _(t,tl):
    n=(t-GE)/.62;s=floor__(n)+sss(0,.30,n-floor__(n));q=s*pi;K(ro,None,(0,0,q+.4));K(g0,None,(0,0,q/5));K(g1,None,(0,0,-q/20+1.15*0+.035));K(g2,None,(0,0,q/100+.02));K(hh,None,(0,0,-s*TAU/60-.3));K(mh,None,(0,0,.9-s*.006))
    KE(gl,60*bump(0,.35,n-floor__(n)))
    a=sss(wd("gear",5),wd("gear",10)+.2,t);b=sss(wd("gear",10)+.2,wd("gear",16)+.1,t);x=lerp(lerp(-1.75,-.7,a),.55,b);y=lerp(lerp(-2.3,-.9,a),.25,b)
    S4.look((x,y,.2),lerp(lerp(5.4,7.6,a),9.0,b),lerp(-.5,.35,(t-GE)/(ER-GE)),lerp(.8,.98,b));S4.lab("motor",(-1.75,-1.9,.3));S4.lab("gears",(x1,y1,.4));S4.lab("hands",(x2,y2+1.2,1))
# ---- err: the watch ticking
S5=Shot("err",(ER,OL));studio(.75,1,(0,0,0));floor(-1.0,(.02,.035,.07),.3);W5=empty();case(W5);H5=dial(W5);add(cyl(2.44,.07,160),"glass",W5,(0,0,.38),bev=.03)
@S5.frame
def _(t,tl):
    K(H5[2],None,(0,0,-TAU*floor_(t*1.0)/60+.6));K(H5[1],None,(0,0,-1.05));K(H5[0],None,(0,0,1.02));a=(t-ER)/(OL-ER);S5.look((lerp(-.2,.2,a),lerp(.2,.5,a),0),lerp(8.6,6.8,a),lerp(.5,-.1,a),lerp(.62,.85,a))
# ---- old: a quartz crystal on sand
S6=Shot("old",(OL,L0));studio(1.0,1,(0,0,1.2),(1,.80,.55),(.55,.75,1))
sand=mat("sand",(.72,.50,.28),0,.8,noise_=.6,scale=60);two(sand,(.50,.32,.16),30)
grid(150,150,40,40,lambda x,y:.22*noise.noise((x*.35,y*.35,0))+.05*sin(x*2.2+1.5*noise.noise((x*.4,y*.4,3)))-.05*exp(-(x*x+y*y)),sand)
def xtal(r,h,loc,rot):
    p=[(r,-.6),(r,h),(0,h+r*1.25),(0,-.6)];bm_=lathe(p,6);o=add(bm_,quartz,None,loc,rot,smooth=5);o.data.set_sharp_from_angle(angle=.1);return o
xt=empty()
for r,h,l,q in((.62,2.5,(0,0,0),(.05,.08,.3)),(.38,1.5,(.85,-.15,0),(.05,.42,.1)),(.33,1.2,(-.75,-.2,0),(.1,-.45,.7)),(.26,.8,(.35,-.75,0),(.5,.15,.2)),(.22,.7,(-.45,.7,0),(-.4,-.2,.5))):o=xtal(r,h,l,q);o.parent=xt
random.seed(4);PEB=[ball(1,8,6) for _ in range(3)]
for i in range(420):
    x,y=random.gauss(0,2.4),random.gauss(-1.2,2.0);r=random.uniform(.015,.05);z=.22*noise.noise((x*.35,y*.35,0))+.05*sin(x*2.2+1.5*noise.noise((x*.4,y*.4,3)));add(PEB[i%3],"white" if i%5==0 else sand,None,(x,y,z+r*.4)).scale=(r,r*1.2,r*.8)
@S6.frame
def _(t,tl):
    a=(t-OL)/(L0-OL);b=sss(wd("old",5),wd("old",8)+.2,t);S6.look((0,lerp(0,-.7,b),lerp(1.25,.35,b)),lerp(6.6,3.6,b),lerp(-.6,.35,a),lerp(.16,.36,b));S6.lab("x",(.5,0,1.9))
