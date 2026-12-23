# Planetary gearbox that opens up. 5 s, 30 fps, 1080x1920, Cycles.
# blender -b -P banh-rang.py -- outdir start step samples percent device [frames]
import bpy,bmesh,sys,os,time,json,random
from math import *
from mathutils import Vector
a=sys.argv[sys.argv.index("--")+1:]
OUT,START,STEP,SPP,PCT,DEV=a[0],int(a[1]),int(a[2]),int(a[3]),int(a[4]),a[5]
ONLY=[int(x) for x in a[6].split(",")] if len(a)>6 else None
N=150;M=.1;NS,NP,NR=18,15,48;RS,RP,RR=NS*M/2,NP*M/2,NR*M/2;CD=RS+RP;H=.42
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;col=sc.collection
def mat(n,c,metal=1,rough=.25,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value=(*c,1);b.inputs["Metallic"].default_value=metal;b.inputs["Roughness"].default_value=rough
    for q,v in k.items():b.inputs[q].default_value=v
    return m
brass=mat("brass",(.86,.55,.18),1,.22);steel=mat("steel",(.62,.65,.70),1,.24);chrome=mat("chrome",(.9,.92,.95),1,.06)
blue=mat("blue",(.03,.16,.52),.85,.32);dark=mat("dark",(.03,.035,.045),.6,.38);red=mat("red",(.75,.10,.05),.5,.3)
glass=mat("glass",(.93,.98,1),0,.0,**{"Transmission Weight":1.0,"IOR":1.45})
floor=mat("floor",(.012,.03,.075),0,.22)
def add(n,me,m,par=None,smooth=30,bev=.0):
    o=bpy.data.objects.new(n,me);col.objects.link(o);me.materials.append(m)
    if par:o.parent=par
    if bev:
        b=o.modifiers.new("b","BEVEL");b.width=bev;b.segments=2;b.limit_method="ANGLE";b.angle_limit=radians(28);b.harden_normals=True
    me.polygons.foreach_set("use_smooth",[True]*len(me.polygons))
    if hasattr(me,"set_sharp_from_angle"):me.set_sharp_from_angle(angle=radians(smooth))
    return o
def tube(outer,inner,h):
    """solid between two outlines with the same number of points"""
    bm=bmesh.new();n=len(outer);R=[[bm.verts.new((x,y,z)) for x,y in L] for L in(outer,inner) for z in(-h/2,h/2)]
    ob,ot,ib,it=R
    for i in range(n):
        j=(i+1)%n
        bm.faces.new((ob[i],ob[j],ot[j],ot[i]));bm.faces.new((ib[j],ib[i],it[i],it[j]))
        bm.faces.new((ot[i],ot[j],it[j],it[i]));bm.faces.new((ob[j],ob[i],ib[i],ib[j]))
    me=bpy.data.meshes.new("t");bm.normal_update();bm.to_mesh(me);bm.free();return me
def teeth(z,r,inward=False):
    P=2*pi/z;pts=[]
    prof=[(-.50,-1.2),(-.36,-1.2),(-.31,-1.0),(-.27,-.45),(-.24,0),(-.19,.5),(-.13,.92),(0,.95),(.13,.92),(.19,.5),(.24,0),(.27,-.45),(.31,-1.0),(.36,-1.2)]
    for i in range(z):
        for u,v in prof:
            q=(i+u)*P;R=r+(-v if inward else v)*M;pts.append((R*cos(q),R*sin(q)))
    return pts
def like(pts,r):
    return [(r*x/hypot(x,y),r*y/hypot(x,y)) for x,y in pts]
def cyl(r,h,seg=96):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r,depth=h);me=bpy.data.meshes.new("c");bm.to_mesh(me);bm.free();return me
def ball(r):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=32,v_segments=20,radius=r);me=bpy.data.meshes.new("s");bm.to_mesh(me);bm.free();return me
def ring(r1,r2,h,seg=128):
    L=[(cos(2*pi*i/seg),sin(2*pi*i/seg)) for i in range(seg)];return tube([(r1*x,r1*y) for x,y in L],[(r2*x,r2*y) for x,y in L],h)
def empty(n,par=None):
    o=bpy.data.objects.new(n,None);col.objects.link(o);o.parent=par;return o
def holes(o,k,r,d):
    for i in range(k):
        c=bpy.data.objects.new("cut",cyl(r,2,48));col.objects.link(c);c.parent=o;c.location=(d*cos(2*pi*(i+.5)/k),d*sin(2*pi*(i+.5)/k),0);c.hide_render=True;c.hide_viewport=False;c.display_type="WIRE"
        b=o.modifiers.new("h","BOOLEAN");b.object=c;b.operation="DIFFERENCE";b.solver="EXACT"
    ms=o.modifiers
    if "b" in ms:ms.move(ms.find("b"),len(ms)-1)
# ring gear and housing
base=empty("base");T=teeth(NR,RR,True)
rg=add("ring",tube(like(T,2.95),T,H*1.15),blue,None,30,.012)
bt=add("bottom",cyl(2.95,.14,160),dark,base,30,.03);foot=add("foot",ring(3.12,2.7,.16),steel,base,30,.03)
bolts=[]
for i in range(12):
    q=2*pi*(i+.5)/12;e=empty("bolt");bolts.append((e,q))
    h=add("head",cyl(.105,.12,32),chrome,e,30,.014);add("sock",cyl(.055,.02,6),dark,e).location.z=.056
    s=add("shank",cyl(.05,.62,24),steel,e);s.location.z=-.36
# glass lid with a steel rim
lid=empty("lid");add("glass",ring(2.72,.36,.09),glass,lid,30,.012)
rim=add("rim",ring(2.95,2.70,.13),steel,lid,30,.02);holes(rim,12,.06,2.83);add("hub",ring(.37,.24,.16),brass,lid,30,.02)
# sun
sun=empty("sun");t=teeth(NS,RS);g=add("sung",tube(t,like(t,.2),H),brass,sun,30,.010)
sh=add("shaft",cyl(.2,1.5,64),chrome,sun,30,.03);sh.location.z=.45;add("collar",ring(.32,.2,.12),steel,sun,30,.02).location.z=.29
k=add("key",cyl(.05,.5,24),red,sun);k.location=(.2,0,.95)
# carrier and planets
car=empty("car");cp=add("carp",cyl(2.05,.12,128),steel,car,30,.02);holes(cp,3,.52,1.28);cs=add("cshaft",cyl(.3,.5,64),steel,car,30,.03);cs.location.z=-.2
pl=[]
for i in range(3):
    q=2*pi*i/3;pin=add("pin",cyl(.17,.72,48),chrome,car,30,.02);pin.location=(CD*cos(q),CD*sin(q),.34)
    e=empty("planet");t=teeth(NP,RP);g=add("pg",tube(t,like(t,.36),H),brass,e,30,.010);holes(g,6,.072,.485)
    add("race",ring(.36,.31,H*.9),chrome,e,30,.01);cage=empty("cage",e)
    for j in range(9):
        b=add("ball",ball(.066),chrome,cage,180);b.location=(.243*cos(2*pi*j/9),.243*sin(2*pi*j/9),.1)
    pl.append((e,cage,q))
# stage
bm=bmesh.new();bmesh.ops.create_grid(bm,x_segments=1,y_segments=1,size=600);me=bpy.data.meshes.new("f");bm.to_mesh(me);bm.free();fl=add("floor",me,floor);fl.location.z=-.62
def area(n,loc,size,pw,c,tgt=(0,0,.6)):
    L=bpy.data.lights.new(n,"AREA");L.shape="RECTANGLE";L.size,L.size_y=size;L.energy=pw;L.color=c;o=bpy.data.objects.new(n,L);col.objects.link(o);o.visible_camera=False;o.visible_transmission=False;o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat("-Z","Y").to_euler()
area("key",(-6,-5,9),(5,5),1500,(1,.93,.82));area("fill",(8,-3,5),(3,8),650,(.55,.75,1));area("back",(1,9,6),(10,3),1500,(.6,.8,1));area("top",(0,0,12),(2,9),700,(1,1,1))
w=bpy.data.worlds.new("w");sc.world=w;w.use_nodes=True;w.node_tree.nodes["Background"].inputs[0].default_value=(.02,.06,.16,1);w.node_tree.nodes["Background"].inputs[1].default_value=.7
cd=bpy.data.cameras.new("cam");cam=bpy.data.objects.new("cam",cd);col.objects.link(cam);sc.camera=cam;cd.lens=50;cd.sensor_fit="VERTICAL";cd.sensor_height=36;cd.dof.use_dof=True;cd.dof.aperture_fstop=1.6
# motion, one key per frame
def ss(a,b,x):
    x=min(1,max(0,(x-a)/(b-a)));return x*x*x*(x*(6*x-15)+10)
def lerp(a,b,k):return a+(b-a)*k
R0=None
def key(o,f,loc=None,rot=None):
    if loc is not None:o.location=loc;o.keyframe_insert("location",frame=f)
    if rot is not None:o.rotation_euler=rot;o.keyframe_insert("rotation_euler",frame=f)
for f in range(-1,N+2):
    t=f/30;th=t*2.4;ph=th*NS/(NS+NR);E=lambda a:ss(a,a+1.7,t)
    key(lid,f,(0,0,.36+3.05*E(1.05)),(0,0,.25*E(1.05)))
    for i,(b,q) in enumerate(bolts):
        u=ss(.55+i*.03,1.5+i*.03,t);key(b,f,(2.83*cos(q),2.83*sin(q),.48+.75*u+3.05*E(1.05)),(0,0,-9*u))
    key(sun,f,(0,0,1.75*E(1.35)),(0,0,th))
    key(car,f,(0,0,-.29+.62*E(1.65)),(0,0,ph))
    for e,cg,q in pl:
        F=q+ph;ps=F+pi-(pi-NS*(F-th))/NP
        if R0 is None:R0=F-(NP*(F-ps)+pi)/NR
        key(e,f,(CD*cos(F),CD*sin(F),1.12*E(1.5)),(0,0,ps));key(cg,f,None,(0,0,-ps*.5))
    k=ss(.3,3.6,t);el=lerp(1.02,.42,k);az=lerp(-1.9,-1.15,ss(-.5,5.4,t));d=lerp(12.2,16.4,k);z=lerp(-.02,1.55,k)
    p=Vector((d*cos(el)*cos(az),d*cos(el)*sin(az),z+d*sin(el)));q=(Vector((0,0,z))-p).to_track_quat("-Z","Y").to_euler()
    key(cam,f,p,q);cd.dof.focus_distance=d-1.2;cd.dof.keyframe_insert("focus_distance",frame=f)
rg.rotation_euler.z=R0;rg.location.z=0;base.location.z=-.36
r=sc.render;r.resolution_x,r.resolution_y,r.resolution_percentage=1080,1920,PCT;r.fps=30;r.use_motion_blur=True;r.motion_blur_shutter=.4;r.use_persistent_data=True;r.image_settings.file_format="PNG"
sc.view_settings.view_transform="AgX";sc.view_settings.look="AgX - Medium High Contrast";sc.view_settings.exposure=.35
sc.frame_start,sc.frame_end=0,N-1
info={"blender":bpy.app.version_string,"device":DEV}
if DEV=="EEVEE":
    r.engine="BLENDER_EEVEE" if bpy.app.version[0]>=5 else "BLENDER_EEVEE_NEXT";sc.eevee.taa_render_samples=SPP;sc.eevee.use_raytracing=True
else:
    r.engine="CYCLES";c=sc.cycles;c.samples=SPP;c.use_adaptive_sampling=True;c.adaptive_threshold=.02;c.use_denoising=True;c.denoiser="OPENIMAGEDENOISE";c.max_bounces=10;c.transmission_bounces=8;c.glossy_bounces=5;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=6
    if DEV!="CPU":
        p=bpy.context.preferences.addons["cycles"].preferences;p.compute_device_type=DEV;p.get_devices();on=[]
        for d in p.devices:
            d.use=d.type==DEV
            if d.use:on.append(d.name)
        info["gpus"]=on;assert on,"no "+DEV+" device";c.device="GPU"
        try:c.denoising_use_gpu=True
        except Exception:pass
    else:r.threads_mode="FIXED";r.threads=2
os.makedirs(OUT,exist_ok=True);times=[]
for f in (ONLY or range(START,N,STEP)):
    t0=time.time();sc.frame_set(f);r.filepath=f"{OUT}/{f:04d}.png";bpy.ops.render.render(write_still=True);times.append(round(time.time()-t0,2));print("FRAME",f,times[-1],flush=True)
info["times"]=times;json.dump(info,open(f"{OUT}/time-{START}.json","w"))
