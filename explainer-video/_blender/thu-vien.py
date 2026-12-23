# thu-vien.py: shared head of every Blender film. ghep.py puts DATA (word times) + this + the scene into one script.
# blender -b --factory-startup -P film.py -- outdir start step samples percent device [frames]    device: CPU OPTIX CUDA POS (POS = only write label positions)
import bpy,bmesh,sys,os,time,json,random
from math import *
from mathutils import Vector,Matrix,Euler,noise
TAU=2*pi;_a=sys.argv[sys.argv.index("--")+1:]
OUT,START,STEP,SPP,PCT,DEV=_a[0],int(_a[1]),int(_a[2]),int(_a[3]),int(_a[4]),_a[5]
ONLY=[int(x) for x in _a[6].split(",")] if len(_a)>6 else None
DUR=DATA["duration"];NF=round(DUR*30);A={l["id"]:l["start"] for l in DATA["lines"]};B={l["id"]:l["end"] for l in DATA["lines"]}
def wd(l,i):
    q=DATA["words"][l];return q[min(i,len(q)-1)]
def clamp(x,a=0,b=1):return min(b,max(a,x))
def ss(a,b,x):
    x=clamp((x-a)/(b-a));return x*x*(3-2*x)
def sss(a,b,x):
    x=clamp((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)
def lerp(a,b,k):return a+(b-a)*k
def mixv(a,b,k):return tuple(lerp(x,y,k) for x,y in zip(a,b))
def bump(a,b,x):return sin(pi*clamp((x-a)/(b-a)))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
# ---- materials
def mat(n,c,metal=1,rough=.25,emit=None,strength=0,noise_=0,scale=20,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes["Principled BSDF"];m["b"]=1
    b.inputs["Base Color"].default_value=(*c,1);b.inputs["Metallic"].default_value=metal;b.inputs["Roughness"].default_value=rough
    if emit:b.inputs["Emission Color"].default_value=(*emit,1);b.inputs["Emission Strength"].default_value=strength
    for q,v in k.items():b.inputs[q.replace("_"," ")].default_value=v
    if noise_:
        t=nt.nodes.new("ShaderNodeTexNoise");t.inputs["Scale"].default_value=scale;t.inputs["Detail"].default_value=6;u=nt.nodes.new("ShaderNodeBump");u.inputs["Strength"].default_value=noise_;u.inputs["Distance"].default_value=.05
        o=nt.nodes.new("ShaderNodeTexCoord");nt.links.new(o.outputs["Object"],t.inputs["Vector"]);nt.links.new(t.outputs["Fac"] if "Fac" in t.outputs else t.outputs[0],u.inputs["Height"]);nt.links.new(u.outputs["Normal"],b.inputs["Normal"])
    return m
def P(m):return m.node_tree.nodes["Principled BSDF"].inputs
def glass(n,c=(.95,.98,1),rough=0,ior=1.45):return mat(n,c,0,rough,Transmission_Weight=1.0,IOR=ior)
def glow(n,c,strength=5,alpha=1):
    m=mat(n,(0,0,0),0,1,c,strength);P(m)["Alpha"].default_value=alpha;P(m)["Specular IOR Level"].default_value=0;return m
def hotwire(n,k=3,core=(1,.66,.26),edge=(1,.20,.02)):
    """glowing metal with a darker rim, so a bright wire still looks round"""
    m=glow(n,core,k);nt=m.node_tree;w=nt.nodes.new("ShaderNodeLayerWeight");w.inputs["Blend"].default_value=.45;r=nt.nodes.new("ShaderNodeValToRGB");r.color_ramp.elements[0].color=(*core,1);r.color_ramp.elements[1].color=(*edge,1);r.color_ramp.elements[1].position=.85;nt.links.new(w.outputs["Facing"],r.inputs[0]);nt.links.new(r.outputs[0],P(m)["Emission Color"]);return m
def two(m,c2,scale=4,axis=None,lo=.4,hi=.6,detail=5,stretch=(1,1,1)):
    """second colour through a noise ramp"""
    nt=m.node_tree;b=nt.nodes["Principled BSDF"];c1=tuple(b.inputs["Base Color"].default_value)
    o=nt.nodes.new("ShaderNodeTexCoord");mp=nt.nodes.new("ShaderNodeMapping");mp.inputs["Scale"].default_value=stretch;t=nt.nodes.new("ShaderNodeTexNoise");t.inputs["Scale"].default_value=scale;t.inputs["Detail"].default_value=detail
    r=nt.nodes.new("ShaderNodeValToRGB");r.color_ramp.elements[0].position=lo;r.color_ramp.elements[1].position=hi;r.color_ramp.elements[0].color=c1;r.color_ramp.elements[1].color=(*c2,1)
    L=nt.links.new;L(o.outputs["Object"],mp.inputs["Vector"]);L(mp.outputs["Vector"],t.inputs["Vector"]);L(t.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs["Base Color"]);return m
def fire(n,scale=1.6):
    """flame look: noise through a red-orange-yellow ramp; returns material, its mapping node, key Emission Strength and Alpha"""
    m=glow(n,(1,.3,.03),0,0);nt=m.node_tree;L=nt.links.new;o=nt.nodes.new("ShaderNodeTexCoord");mp=nt.nodes.new("ShaderNodeMapping");t=nt.nodes.new("ShaderNodeTexNoise");t.inputs["Scale"].default_value=scale;t.inputs["Detail"].default_value=5;t.inputs["Distortion"].default_value=1.2;r=nt.nodes.new("ShaderNodeValToRGB");e=r.color_ramp
    e.elements[0].position=.32;e.elements[0].color=(.55,.03,.0,1);e.elements[1].position=.72;e.elements[1].color=(1,.78,.25,1);q=e.elements.new(.52);q.color=(1,.22,.01,1);L(o.outputs["Object"],mp.inputs["Vector"]);L(mp.outputs["Vector"],t.inputs["Vector"]);L(t.outputs[0],r.inputs[0]);L(r.outputs[0],P(m)["Emission Color"]);return m,mp
M=dict(brass=mat("brass",(.86,.55,.18),1,.22),steel=mat("steel",(.62,.65,.70),1,.24),chrome=mat("chrome",(.9,.92,.95),1,.06),copper=mat("copper",(.80,.36,.18),1,.25),gold=mat("gold",(1,.68,.22),1,.18),
 iron=mat("iron",(.20,.21,.23),1,.42),blue=mat("blue",(.03,.16,.52),.85,.32),dark=mat("dark",(.03,.035,.045),.6,.38),black=mat("black",(.012,.012,.015),0,.35),red=mat("red",(.75,.06,.04),.3,.3),white=mat("white",(.85,.86,.88),0,.35),
 glass=glass("glass"),rubber=mat("rubber",(.02,.02,.02),0,.6))
# ---- shots: one collection, one camera, one motion function each
SHOTS=[];CUR=None
class Shot:
    def __init__(s,name,*spans):
        global CUR
        s.name=name;s.spans=spans;s.col=bpy.data.collections.new(name);sc.collection.children.link(s.col);s.fn=None;s.live=None;s.pos={}
        cd=bpy.data.cameras.new(name);s.cam=bpy.data.objects.new("cam_"+name,cd);s.col.objects.link(s.cam);cd.lens=50;cd.sensor_fit="VERTICAL";cd.sensor_height=36;cd.shift_y=-.03;cd.dof.use_dof=True;cd.dof.aperture_fstop=2.8;cd.clip_start=.01;cd.clip_end=2000
        SHOTS.append(s);CUR=s
    def frame(s,fn):s.fn=fn;return fn
    def each(s,fn):s.live=fn;return fn
    def has(s,f):return any(round(a*30)<=f<round(b*30) for a,b in s.spans)
    def look(s,tgt,V,az,el,roll=0,focus=0,fstop=None):
        """V = height of the view at the target; az 0 looks along +y"""
        d=V/.72;t=Vector(tgt);p=t+d*Vector((cos(el)*sin(az),-cos(el)*cos(az),sin(el)));q=(t-p).to_track_quat("-Z","Y")
        if roll:q=q@Euler((0,0,roll)).to_quaternion()
        K(s.cam,p,q.to_euler("XYZ",s.cam.rotation_euler));cd=s.cam.data;cd.dof.focus_distance=d+focus;cd.dof.keyframe_insert("focus_distance",frame=_f)
        if fstop:cd.dof.aperture_fstop=fstop
        s.q=(p,q)
    def lab(s,name,v):
        p,q=s.q;x=q.inverted()@(Vector(v)-p)
        if x.z<0:s.pos.setdefault(_f,{})[name]=[round((.5+x.x/-x.z*50/36*16/9)*1080),round((.5-(x.y/-x.z*50/36+.03))*1920)]
_f=0
def K(o,loc=None,rot=None,scale=None):
    if loc is not None:o.location=loc;o.keyframe_insert("location",frame=_f)
    if rot is not None:o.rotation_euler=rot;o.keyframe_insert("rotation_euler",frame=_f)
    if scale is not None:o.scale=(scale,)*3 if isinstance(scale,(int,float)) else scale;o.keyframe_insert("scale",frame=_f)
def KV(sock,v):sock.default_value=v;sock.keyframe_insert("default_value",frame=_f)
def KE(light,v):light.data.energy=v;light.data.keyframe_insert("energy",frame=_f)
def HID(o,h):
    for q in [o]+list(o.children_recursive):q.hide_render=h;q.keyframe_insert("hide_render",frame=_f)
# ---- objects
def put(o,par=None,loc=None,rot=None):
    CUR.col.objects.link(o)
    if par:o.parent=par
    if loc:o.location=loc
    if rot:o.rotation_euler=rot
    return o
def add(me,m,par=None,loc=None,rot=None,bev=0,smooth=30,seg=2,n="o"):
    o=put(bpy.data.objects.new(n,me),par,loc,rot);m=M[m] if isinstance(m,str) else m
    if not me.materials:me.materials.append(m)
    elif me.materials[0]!=m:o.material_slots[0].link="OBJECT";o.material_slots[0].material=m
    if bev:b=o.modifiers.new("b","BEVEL");b.width=bev;b.segments=seg;b.limit_method="ANGLE";b.angle_limit=radians(28);b.harden_normals=True
    if me.polygons:me.polygons.foreach_set("use_smooth",[True]*len(me.polygons));me.set_sharp_from_angle(angle=radians(smooth))
    return o
def empty(par=None,loc=None,rot=None,n="e"):return put(bpy.data.objects.new(n,None),par,loc,rot)
def _m(bm,n="m"):
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new(n);bm.to_mesh(me);bm.free();return me
def cyl(r,h,seg=64,r2=None):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h);return _m(bm)
def ball(r,u=32,v=20):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=u,v_segments=v,radius=r);return _m(bm)
def box(x,y,z):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(x,y,z),verts=bm.verts);return _m(bm)
def tube(outer,inner,h):
    bm=bmesh.new();n=len(outer);ob,ot,ib,it=[[bm.verts.new((x,y,z)) for x,y in L] for L in(outer,inner) for z in(-h/2,h/2)]
    for i in range(n):
        j=(i+1)%n
        for q in((ob[i],ob[j],ot[j],ot[i]),(ib[j],ib[i],it[i],it[j]),(ot[i],ot[j],it[j],it[i]),(ob[j],ob[i],ib[i],ib[j])):bm.faces.new(q)
    return _m(bm)
def circ(r,n=128):return [(r*cos(TAU*i/n),r*sin(TAU*i/n)) for i in range(n)]
def ring(r1,r2,h,n=128):return tube(circ(r1,n),circ(r2,n),h)
def slab(pts,h,axis="z"):
    """closed outline (x,y) pushed out by h; axis y: outline is (x,z)"""
    bm=bmesh.new();f=(lambda x,y,q:(x,y,q)) if axis=="z" else (lambda x,y,q:(x,q,y));a=[bm.verts.new(f(x,y,-h/2)) for x,y in pts];b=[bm.verts.new(f(x,y,h/2)) for x,y in pts];n=len(pts);bm.faces.new(a);bm.faces.new(b)
    for i in range(n):j=(i+1)%n;bm.faces.new((a[i],a[j],b[j],b[i]))
    if n>12:bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
    return _m(bm)
def lathe(prof,seg=96,a0=0,a1=TAU,closed=True):
    """turn a closed (r,z) outline round z; a part turn gives a cutaway with solid cut faces"""
    bm=bmesh.new();full=abs(a1-a0-TAU)<1e-6;ns=seg if full else seg+1;R=[]
    for i in range(ns):
        q=a0+(a1-a0)*i/seg;R.append([bm.verts.new((r*cos(q),r*sin(q),z)) for r,z in prof])
    m=len(prof)
    for i in range(seg):
        a,b=R[i],R[(i+1)%ns]
        for j in range(m if closed else m-1):
            k=(j+1)%m
            try:bm.faces.new((a[j],b[j],b[k],a[k]))
            except ValueError:pass
    if not full and closed:bm.faces.new(R[0]);bm.faces.new(R[-1])
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6);return _m(bm)
def teeth(z,r,m):
    pr=[(-.50,-1.2),(-.36,-1.2),(-.31,-1.0),(-.27,-.45),(-.24,0),(-.19,.5),(-.13,.92),(0,.95),(.13,.92),(.19,.5),(.24,0),(.27,-.45),(.31,-1.0),(.36,-1.2)]
    return [((r+v*m)*cos((i+u)*TAU/z),(r+v*m)*sin((i+u)*TAU/z)) for i in range(z) for u,v in pr]
def gear(z,r,h,bore):
    t=teeth(z,r,2*r/z);return tube(t,[(bore*x/hypot(x,y),bore*y/hypot(x,y)) for x,y in t],h)
def cut(o,me,loc=(0,0,0),rot=(0,0,0)):
    """drill a shape out of o (o's own space)"""
    c=put(bpy.data.objects.new("cut",me),o,loc,rot);c.hide_render=True;c.display_type="WIRE";b=o.modifiers.new("h","BOOLEAN");b.object=c;b.operation="DIFFERENCE";b.solver="EXACT"
    if "b" in o.modifiers:o.modifiers.move(o.modifiers.find("b"),len(o.modifiers)-1)
def holes(o,k,r,d,h=4,p=.5):
    for i in range(k):cut(o,cyl(r,h,40),(d*cos(TAU*(i+p)/k),d*sin(TAU*(i+p)/k),0))
def wire(pts,r,m,par=None,closed=False,res=6,smooth=False):
    cu=bpy.data.curves.new("w","CURVE");cu.dimensions="3D";cu.bevel_depth=r;cu.bevel_resolution=res;cu.use_fill_caps=True;sp=cu.splines.new("NURBS" if smooth else "POLY");sp.points.add(len(pts)-1);sp.points.foreach_set("co",[q for p in pts for q in(*p,1)]);sp.use_cyclic_u=closed
    if smooth:sp.order_u=4;sp.use_endpoint_u=True
    cu.materials.append(M[m] if isinstance(m,str) else m);return put(bpy.data.objects.new("wire",cu),par)
def helix(r,h,turns,n=24):return [(r*cos(TAU*i/n),r*sin(TAU*i/n),h*i/(turns*n)) for i in range(int(turns*n)+1)]
def text(s,size,m,par=None,loc=None,rot=None,h=.02,bold=True):
    cu=bpy.data.curves.new("t","FONT");cu.body=s;cu.size=size;cu.extrude=h;cu.align_x="CENTER";cu.align_y="CENTER";cu.bevel_depth=h*.15;cu.offset=size*.012 if bold else 0;cu.materials.append(M[m] if isinstance(m,str) else m);return put(bpy.data.objects.new("text",cu),par,loc,rot)
def plate(loops,h,m,par=None,bev=.015,rot=(pi/2,0,0)):
    """flat part from outlines (x,z), later loops are holes; clean faces and a real bevel"""
    cu=bpy.data.curves.new("plate","CURVE");cu.dimensions="2D";cu.fill_mode="BOTH";cu.extrude=h/2-bev;cu.bevel_depth=bev;cu.bevel_resolution=1;cu.offset=-bev
    for L in loops:
        sp=cu.splines.new("POLY");sp.points.add(len(L)-1);sp.points.foreach_set("co",[q for x,y in L for q in(x,y,0,1)]);sp.use_cyclic_u=True;sp.use_smooth=False
    cu.materials.append(M[m] if isinstance(m,str) else m);return put(bpy.data.objects.new("plate",cu),par,None,rot)
def sunlight(rot,k,c=(1,1,1),ang=.05):
    L=bpy.data.lights.new("s","SUN");L.energy=k;L.color=c;L.angle=ang;return put(bpy.data.objects.new("s",L),None,None,rot)
def grid(nx,ny,sx,sy,fz,m):
    bm=bmesh.new();V=[[bm.verts.new((x:=(i/nx-.5)*sx,y:=(j/ny-.5)*sy,fz(x,y))) for i in range(nx+1)] for j in range(ny+1)]
    for j in range(ny):
        for i in range(nx):bm.faces.new((V[j][i],V[j][i+1],V[j+1][i+1],V[j+1][i]))
    return add(_m(bm),m,smooth=180)
# ---- light and stage
def area(loc,size,pw,c=(1,1,1),tgt=(0,0,0)):
    L=bpy.data.lights.new("a","AREA");L.shape="RECTANGLE";L.size,L.size_y=size;L.energy=pw;L.color=c;o=put(bpy.data.objects.new("a",L),None,loc);o.visible_camera=False;o.visible_transmission=False;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat("-Z","Y").to_euler();return o
def lamp(loc,pw,c=(1,1,1),r=.1,par=None):
    L=bpy.data.lights.new("p","POINT");L.energy=pw;L.color=c;L.shadow_soft_size=r;o=put(bpy.data.objects.new("p",L),par,loc);o.visible_camera=False;o.visible_transmission=False;o.visible_glossy=False;return o
def studio(k=1,s=1,tgt=(0,0,.6),warm=(1,.93,.82),cool=(.6,.8,1)):
    """soft box set; s = size of the scene (1 = objects about 6 wide)"""
    e=k*s*s;f=lambda *v:tuple(q*s for q in v);t=f(*tgt)
    return [area(f(-6,-5,9),(5*s,5*s),1500*e,warm,t),area(f(8,-3,5),(3*s,8*s),650*e,cool,t),area(f(1,9,6),(10*s,3*s),1500*e,cool,t),area(f(0,0,12),(2*s,9*s),700*e,(1,1,1),t)]
def floor(z,c=(.012,.03,.075),rough=.22,m=None):
    bm=bmesh.new();bmesh.ops.create_grid(bm,x_segments=1,y_segments=1,size=600);return add(_m(bm),m or mat("floor",c,0,rough),loc=(0,0,z))
def world(lo,hi,k=.7):
    w=bpy.data.worlds.new("w");sc.world=w;w.use_nodes=True;nt=w.node_tree;b=nt.nodes["Background"];o=nt.nodes.new("ShaderNodeTexCoord");x=nt.nodes.new("ShaderNodeSeparateXYZ");r=nt.nodes.new("ShaderNodeValToRGB");r.color_ramp.elements[0].color=(*lo,1);r.color_ramp.elements[1].color=(*hi,1);r.color_ramp.elements[1].position=.8
    L=nt.links.new;L(o.outputs["Generated"],x.inputs[0]);L(x.outputs["Z"],r.inputs[0]);L(r.outputs[0],b.inputs["Color"]);b.inputs["Strength"].default_value=k
def bands(st,k=.9,tilt=(.28,.12)):
    """striped studio sky for mirrors: colour stops over height, tilted a little"""
    world((0,0,0),(1,1,1),k);nt=sc.world.node_tree;r=next(n for n in nt.nodes if n.type=="VALTORGB");x=next(n for n in nt.nodes if n.type=="SEPXYZ");e=r.color_ramp;L=nt.links.new
    a=nt.nodes.new("ShaderNodeMath");a.operation="MULTIPLY_ADD";a.inputs[1].default_value=tilt[0];b=nt.nodes.new("ShaderNodeMath");b.operation="MULTIPLY_ADD";b.inputs[1].default_value=tilt[1];L(x.outputs["X"],a.inputs[0]);L(x.outputs["Z"],a.inputs[2]);L(x.outputs["Y"],b.inputs[0]);L(a.outputs[0],b.inputs[2]);L(b.outputs[0],r.inputs[0])
    e.interpolation="EASE";e.elements[0].color=(*st[0][1],1);e.elements[0].position=st[0][0];e.elements[1].position=st[-1][0];e.elements[1].color=(*st[-1][1],1)
    for p,c in st[1:-1]:q=e.elements.new(p);q.color=(*c,1)
world((.02,.05,.14),(.05,.12,.30))
# ---- run
def render():
    global _f
    allp={}
    for s in SHOTS:
        for a,b in s.spans:
            for _f in range(round(a*30)-1,round(b*30)+2):
                t=_f/30;s.fn(t,t if t<8 else t-DUR)
        allp.update({str(k):v for k,v in s.pos.items() if s.has(k)})
    os.makedirs(OUT,exist_ok=True)
    if DEV=="POS":json.dump(allp,open(OUT+"/pos.json","w"),separators=(",",":"));print("POS",len(allp));return
    r=sc.render;r.resolution_x,r.resolution_y,r.resolution_percentage=1080,1920,PCT;r.fps=30;r.use_motion_blur=True;r.motion_blur_shutter=.4;r.use_persistent_data=True;r.image_settings.file_format="JPEG";r.image_settings.quality=96
    v=sc.view_settings;v.view_transform="AgX";v.look="AgX - Medium High Contrast";v.exposure=EXPO;sc.frame_start,sc.frame_end=0,NF
    r.engine="CYCLES";c=sc.cycles;c.samples=SPP;c.use_adaptive_sampling=True;c.adaptive_threshold=.02;c.use_denoising=True;c.denoising_prefilter="FAST";c.denoiser="OPENIMAGEDENOISE";c.max_bounces=10;c.transmission_bounces=8;c.transparent_max_bounces=12;c.glossy_bounces=5;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=6
    info={"blender":bpy.app.version_string,"device":DEV}
    if DEV=="CPU":n=int(os.environ.get("THREADS","2"));r.threads_mode="FIXED" if n else "AUTO";r.threads=n or 1
    else:
        p=bpy.context.preferences.addons["cycles"].preferences;p.compute_device_type=DEV;p.get_devices();on=[]
        for d in p.devices:
            d.use=d.type==DEV
            if d.use:on.append(d.name)
        info["gpus"]=on;assert on,"no "+DEV+" device";c.device="GPU"
        try:c.denoising_use_gpu=True
        except Exception:pass
    T={}
    for f in (ONLY or range(START,NF,STEP)):
        p=f"{OUT}/{f:04d}.jpg"
        if os.path.exists(p) and not ONLY:continue
        t0=time.time();s=next(x for x in SHOTS if x.has(f));sc.camera=s.cam
        for x in SHOTS:x.col.hide_render=x is not s
        sc.frame_set(f)
        if s.live:s.live(f/30,f/30 if f<240 else f/30-DUR)
        r.filepath=p[:-4]+".tmp.jpg";bpy.ops.render.render(write_still=True);os.replace(r.filepath,p);T[f]=round(time.time()-t0,2);print("FRAME",f,T[f],flush=True)
    info["times"]=T;json.dump(info,open(f"{OUT}/time-{START}.json","w"))
EXPO=.35
