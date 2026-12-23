# Ep 103: light bulb. Bulb about 4 high, base at the bottom, up is z.
HT,LO,HAIR,AI,GA,WA,OL,L0=A["hot"]-.2,A["long"]-.2,wd("long",8)-.12,A["air"]-.2,wd("air",10)-.12,A["waste"]-.2,A["old"]-.2,A["loop"]-.2
world((.012,.012,.022),(.05,.055,.09),.7);EXPO=.45
GL=glass("bulb",(.97,.98,1),0,1.12);WARM=(1,.50,.14)
def prof(k=1,t=.03):
    o=[(.52,-.1),(.55,.15),(.66,.55),(.95,1.05),(1.28,1.55),(1.48,2.1),(1.45,2.65),(1.18,3.15),(.72,3.48),(.25,3.62),(.0,3.64)];P_=[]
    for a,b,c,d in zip([o[0]]+o,o,o[1:],o[2:]+[o[-1]]):
        for i in range(5):
            u=i/5;f=lambda p0,p1,p2,p3:.5*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3);P_.append((max(0,f(a[0],b[0],c[0],d[0]))*k,f(a[1],b[1],c[1],d[1])*k))
    P_.append((0,3.64*k));return P_+[(max(0,r-t),z-t*(z>1.5)) for r,z in P_[::-1]]
def coil(p0,p1,r,turns,n=14,sag=.12,r2=0,t2=9):
    """coil from p0 to p1 with a little sag; r2 adds the second winding"""
    a,b=Vector(p0),Vector(p1);d=(b-a);ax=d.normalized();u=ax.cross(Vector((0,0,1))).normalized();v=u.cross(ax);L=[]
    N=int(turns*n)
    for i in range(N+1):
        k=i/N;c=a+d*k+Vector((0,0,-sag*4*k*(1-k)));q=TAU*turns*k;L.append(tuple(c+u*r*cos(q)+v*r*sin(q)))
    return L
class Bulb:
    def __init__(s,loc=(0,0,0),shell=True,lampk=1,parent=None):
        s.e=e=empty(parent,loc);s.sh=empty(e)
        if shell:o=add(lathe(prof(),96),GL,s.sh,smooth=180);o.visible_shadow=False
        z=[(.0,-1.75),(.22,-1.72),(.26,-1.55),(.50,-1.42)]
        for i in range(6):z+=[(.58,-1.36+i*.19),(.62,-1.30+i*.19),(.58,-1.23+i*.19),(.54,-1.20+i*.19)]
        z+=[(.60,-.12),(.58,.0),(.0,.0)];add(lathe(z,96),"steel",e,smooth=50);add(cyl(.2,.1),"dark",e,(0,0,-1.75),bev=.02)
        add(lathe([(0,0),(.30,0),(.2,.35),(.13,.9),(.17,1.18),(.0,1.25)],48),mat("stem",(.85,.93,1),0,.05,Transmission_Weight=.8,IOR=1.2),e,smooth=60)
        for x in(-1,1):wire([(x*.10,0,.9),(x*.16,0,1.25),(x*.62,0,2.05),(x*.62,0,2.14)],.022,"steel",e);wire([(x*.05,0,1.2),(x*.25,.05,2.0),(x*.22,0,2.06)],.012,"steel",e)
        s.fm=hotwire("fil",4);s.fil=wire(coil((-.62,0,2.12),(.62,0,2.12),.055,34),.0135,s.fm,e,res=2);s.l=lamp((0,-.02,2.12),70*lampk,(1,.62,.28),.12,e);s.k=lampk
    def on(s,v):KV(P(s.fm)["Emission Strength"],.02+4*v);KE(s.l,70*s.k*v)
def flick(t):return 1+.04*sin(t*TAU*3)
# ---- hook / loop
S1=Shot("hook",(0,HT),(L0,DUR));studio(.10,1,(0,0,1.5));fl=floor(-1.85,(.03,.022,.02),.25);b1=Bulb()
@S1.frame
def _(t,tl):
    k=sss(wd("hook",0),wd("hook",4),t) if t<L0 else 0;b1.on(flick(tl));S1.look((0,0,lerp(1.15,2.08,k)),lerp(9.4,2.3,k),.32*cos(tl*.5)-.2,lerp(.10,.16,k),fstop=2.0)
# ---- hot: the wire next to the Sun
S2=Shot("hot",(HT,LO));sm,smp=fire("sun",2.2);KVs=P(sm)["Emission Strength"];P(sm)["Alpha"].default_value=1;sb=add(ball(4.6,96,64),sm,None,(.6,13,6.6));studio(.03,1);f2=hotwire("f2",2.6);co=wire(coil((-1.9,0,0),(1.9,0,0),.24,15,40,.15),.058,f2,None,res=6);l2=lamp((0,0,0),60,(1,.6,.25),.3)
for x in(-1,1):wire([(x*1.9,0,.24),(x*2.3,0,.1),(x*2.5,0,-3)],.07,"steel")
@S2.frame
def _(t,tl):
    KVs.default_value=1.7;KV(smp.inputs["Location"],(t*.05,t*.07,0));a=(t-HT)/(LO-HT);k=sss(wd("hot",6)-.2,wd("hot",9)+.3,t)
    S2.look((0,0,lerp(.05,1.35,k)),lerp(3.6,9.2,k),lerp(-.35,.05,k)+.1*a,lerp(.18,.02,k),fstop=8);S2.lab("wire",(1.2,0,.1));S2.lab("sun",(-.4,9,4.6))
# ---- long: pull the coil straight
S3=Shot("long",(LO,HAIR));studio(.6,1,(0,0,0));floor(-5.2,(.02,.022,.05),.3);f3=hotwire("f3",2.6);cw=wire([(0,0,0)]*900,.03,f3,None,res=3);ru=empty(loc=(1.05,.1,-3.6));add(box(.8,.08,7.4),mat("rul",(.95,.75,.25),0,.4),ru,(0,0,3.6),bev=.03)
for i in range(59):z=i*7.2/58;w=.38 if i%10==0 else .26 if i%5==0 else .16;add(box(w,.02,.025),"black",ru,(-.4+w/2,-.045,z))
for i in range(0,51,10):text(str(i),.26,"black",ru,(.17,-.05,i*7.2/58+.02*(i==0)),(pi/2,0,0),h=.004)
e1=add(ball(.09),"steel");e2=add(ball(.09),"steel")
def kl(t):return sss(wd("long",0)+.15,wd("long",5)+.2,t)
@S3.frame
def _(t,tl):
    k=kl(t);L=lerp(1.15,7.2,k);K(e1,(0,0,-3.6));K(e2,(0,0,-3.6+L));a=(t-LO)/(HAIR-LO);S3.look((.3,0,lerp(-2.6,-.1,k)),lerp(6.4,13.6,k),lerp(-.5,.12,a),.05);S3.lab("top",(0,0,-3.6+L))
@S3.each
def _(t,tl):
    k=kl(t);L=lerp(1.15,7.2,k);r=.2*sqrt(max(0,1-k**1.4));pts=[]
    for i in range(900):u=i/899;q=TAU*26*u;pts+=[r*cos(q),r*sin(q),-3.6+L*u,1]
    cw.data.splines[0].points.foreach_set("co",pts);cw.data.update_tag()
# ---- hair and wire side by side
S4=Shot("hair",(HAIR,AI));studio(.9,1,(0,0,0));hm=mat("hair",(.13,.045,.018),0,.38,(.3,.08,.02),.06);floor(-12,(.02,.022,.05),.3)
rg=random.Random(3);pr=[]
for i in range(40):z=-6+i*.32;pr+=[(1.02+rg.uniform(-.015,.015),z),(1.085,z+.29)]
add(lathe(pr+[(0,6.8),(0,-6)],96),hm,None,(-1.0,0,0),(0,.0,0),smooth=25);f4=hotwire("f4",1.7);add(cyl(.70,14,96),f4,None,(1.35,0,0));lamp((1.35,-1.6,0),80,(1,.55,.2),.6)
@S4.frame
def _(t,tl):a=(t-HAIR)/(AI-HAIR);S4.look((.1,0,0),lerp(7.0,8.2,a),lerp(.35,-.15,a),.08);S4.lab("hair",(-1,-1,.9));S4.lab("wire",(1.35,-.7,.9))
# ---- air gets in
S5=Shot("air",(AI,GA));studio(.24,1,(0,0,1.5));floor(-1.85,(.03,.022,.02),.25);b5=Bulb();fa=wire(coil((-.62,0,2.12),(-.03,0,2.02),.055,17,sag=.02),.0135,b5.fm,b5.e,res=2);fb=wire(coil((.62,0,2.12),(.03,0,2.02),.055,17,sag=.02),.0135,b5.fm,b5.e,res=2)
sm5=[]
for i in range(26):m=mat("smk",(.55,.55,.58),0,1,Alpha=0.0);sm5.append((add(ball(1,20,14),m),m,rg.uniform(-1,1),rg.random()))
air=[(add(ball(.045,10,8),glow("ar",(.35,.7,1),2.5) if i==0 else "white"),rg.random(),rg.uniform(0,TAU),rg.random()) for i in range(40)]
@S5.frame
def _(t,tl):
    w=lambda i:wd("air",i);u=sss(w(1)-.1,w(3)+.2,t);K(b5.sh,(0,0,3.6*u),(0,.25*u,0));x=w(7)+.1
    v=1+2.6*ss(w(4),x,t) if t<x else 0;b5.on(v+(2.2*(1-ss(x,x+.12,t)) if t>=x else 0));HID(b5.fil,t>=x);HID(fa,t<x);HID(fb,t<x);d=ss(x,x+.4,t);K(fa,None,(0,.0,0));K(fa,(0,0,0),(0,.10*d,0));K(fb,(0,0,0),(0,-.10*d,0))
    for i,(o,m,a,b) in enumerate(sm5):
        q=clamp((t-x-b*.5)/1.6);K(o,(a*(.25+.5*q),.2*sin(i*2.1),2.15+2.0*q),None,.10+.42*q);KV(P(m)["Alpha"],.28*bump(0,1,q) if q>0 else 0)
    for o,a,h,b in air:q=clamp((t-w(2)-a*.7)/1.0);r=lerp(2.6,.25,q);K(o,(r*cos(h),r*sin(h)*.6,lerp(3.4+b,2.1+.3*b,q)),None,bump(0,1,q)+.001)
    a=(t-AI)/(GA-AI);S5.look((0,0,lerp(1.9,2.3,a)),lerp(8.6,6.2,a),lerp(.25,-.1,a),.10)
# ---- argon
S6=Shot("gas",(GA,WA));studio(.22,1,(0,0,1.5));floor(-1.85,(.03,.022,.02),.25);b6=Bulb();gm=hotwire("argon",1.5,(.55,.40,1),(.18,.06,.7));AR=[]
while len(AR)<70:
    x,y,z=rg.uniform(-1.3,1.3),rg.uniform(-1.3,1.3),rg.uniform(.9,3.3);rr=hypot(x,y)
    if rr<1.25*sqrt(max(0,1-((z-2.1)/1.45)**2)) and rr>.2:AR.append((add(ball(.055,14,10),gm),x,y,z,rg.uniform(0,6)))
@S6.frame
def _(t,tl):
    b6.on(flick(t));k=ss(GA+.1,GA+.9,t)
    for o,x,y,z,p in AR:K(o,(x+.07*sin(t*1.3+p),y+.07*cos(t*1.1+p),z+.09*sin(t*.9+2*p)),None,k+.001)
    a=(t-GA)/(WA-GA);S6.look((0,0,lerp(1.7,1.9,a)),lerp(7.6,6.4,a),lerp(-.3,.3,a),.10);S6.lab("g",(.75,-.4,2.75))
# ---- 1 of 20 is light
S7=Shot("waste",(WA,OL));studio(.16,1.2,(0,0,2));floor(-1.85,(.03,.022,.02),.25);b7=Bulb(lampk=.7);red=hotwire("heat",1.5,(1,.10,.02),(.35,.01,.0));wh=hotwire("light",3.2,(1,.88,.5),(1,.55,.12));BD=[]
for i in range(20):r,c=divmod(i,5);BD.append((add(ball(.36,32,20),wh if i==7 else red),(c-2)*.98,4.75+r*.98))
hl=lamp((.0,-.5,5.7),0,(1,.85,.5),.3)
@S7.frame
def _(t,tl):
    b7.on(flick(t))
    for i,(o,x,z) in enumerate(BD):
        s=WA+.25+i*.055;u=sss(s,s+.75,t);b=1+(.35*ss(wd("waste",7),wd("waste",9),t)*(1+.12*sin(t*9)) if i==7 else 0);K(o,(x*u,-.02-.3*bump(0,1,u),lerp(2.12,z,u)),None,(.05+.95*u)*b if u>0 else .001)
    KE(hl,40*ss(wd("waste",7),wd("waste",9),t));a=(t-WA)/(OL-WA);S7.look((0,0,4.5),lerp(16.6,15.6,a),lerp(.22,-.18,a),.04);S7.lab("one",(0,-.4,BD[7][2]));S7.lab("heat",(BD[19][1]-.98,-.4,BD[19][2]))
# ---- the bulb of 1901
S8=Shot("old",(OL,L0));studio(.30,1.2,(0,0,0),(1,.7,.4),(.35,.45,.8))
bm_=mat("brick",(.30,.09,.045),0,.8);nt=bm_.node_tree;br=nt.nodes.new("ShaderNodeTexBrick");br.inputs["Color1"].default_value=(.33,.10,.05,1);br.inputs["Color2"].default_value=(.20,.055,.03,1);br.inputs["Mortar"].default_value=(.16,.14,.12,1);br.inputs["Scale"].default_value=1.0;br.inputs["Brick Width"].default_value=1.1;br.inputs["Row Height"].default_value=.38;br.inputs["Mortar Size"].default_value=.035
oc=nt.nodes.new("ShaderNodeTexCoord");nt.links.new(oc.outputs["Object"],br.inputs["Vector"]);nt.links.new(br.outputs["Color"],P(bm_)["Base Color"]);bu=nt.nodes.new("ShaderNodeBump");bu.inputs["Strength"].default_value=.7;bu.inputs["Distance"].default_value=.05;bu.invert=True;nt.links.new(br.outputs["Fac"],bu.inputs["Height"]);nt.links.new(bu.outputs["Normal"],P(bm_)["Normal"])
bw=bpy.data.meshes.new("wall");_b=bmesh.new();bmesh.ops.create_grid(_b,x_segments=1,y_segments=1,size=14);_b.to_mesh(bw);add(bw,bm_,None,(0,3.4,0),(pi/2,0,0))
sw=empty(loc=(0,0,7.5));wire([(0,0,0),(0,0,-5.4)],.05,"black",sw);hb=empty(sw,(0,0,-7.2),(pi,0,0));add(lathe([(0,-1.75),(.3,-1.72),(.42,-1.5),(.5,-1.4),(.52,-.1),(.0,-.1)],64),"brass",hb,smooth=40);o=add(lathe(prof(),96),glass("old",(1,.93,.82),0,1.12),hb,smooth=180);o.visible_shadow=False
add(lathe([(0,3.6),(.07,3.62),(.03,3.8),(0,3.86)],24),GL,hb,smooth=80);fo=hotwire("carb",3,(1,.42,.10),(1,.12,.01));lp_=[]
for i in range(121):
    u=i/120;q=TAU*2*u;lp_.append((.62*sin(q)*(.35+.65*sin(pi*u))+(-.16+.32*u),.12*cos(q*.5),.7+2.0*sin(pi*u)**.8-.35*(1-cos(q))*.5*sin(pi*u)))
wire(lp_,.026,fo,hb,res=4,smooth=True);add(lathe([(0,0),(.26,0),(.17,.35),(.15,.7),(0,.74)],32),mat("st2",(.9,.85,.75),0,.1,Transmission_Weight=.6,IOR=1.2),hb,smooth=60);lo=lamp((0,0,2.0),150,(1,.42,.12),.25,hb)
@S8.frame
def _(t,tl):
    K(sw,None,(.0,.035*sin(t*1.7),0));KE(lo,150*(1+.03*sin(t*13)));a=(t-OL)/(L0-OL);S8.look((0,0,lerp(-1.2,-1.6,a)),lerp(9.6,7.0,a),lerp(-.35,.2,a),-.03,fstop=2.0)
