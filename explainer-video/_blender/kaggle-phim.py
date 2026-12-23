# Runs on Kaggle: Blender + one film script, frames to frames.tar (jpg). Uses every GPU if there is one, else the CPU.
import subprocess,os,time,json,glob
W="/kaggle/working";T="/tmp/bl";os.makedirs(T,exist_ok=True);T0=time.time();ARG=@ARG@
def sh(c):
    r=subprocess.run(c,shell=True,capture_output=True,text=True);print("$",c[:100],"->",r.returncode,(r.stdout+r.stderr)[-900:],flush=True);return r
g=sh("nvidia-smi -L").stdout.count("GPU ");print("cards",g,"cpus",os.cpu_count())
sh("apt-get update -qq; apt-get install -y -qq libxi6 libxxf86vm1 libxfixes3 libxrender1 libxkbcommon0 libsm6 libgl1 libegl1 libice6 xz-utils | tail -1")
sh("curl -sL https://download.blender.org/release/Blender5.2/@VER@ | tar xJ -C "+T);B=glob.glob(T+"/blender-*")[0]+"/blender"
open(T+"/film.py","w").write(@SCENE@);F=T+"/f"
def go(a,step,dev,gpu,frames=""):
    return subprocess.Popen(f"timeout {ARG['limit']} {B} -b --factory-startup -P {T}/film.py -- {F} {a} {step} {ARG['spp']} {ARG['pct']} {dev} {frames} > {T}/l{a} 2>&1",shell=True,env=dict(os.environ,CUDA_VISIBLE_DEVICES=str(gpu),THREADS="0"))
def end(P):
    while any(p.poll() is None for p in P):
        time.sleep(30);print(round(time.time()-T0),"s",[(open(l).read().split("FRAME ")[-1].split("\n")[0]) for l in sorted(glob.glob(T+"/l*"))],len(glob.glob(F+"/*.jpg")),flush=True)
    for l in sorted(glob.glob(T+"/l*")):print(l,open(l).read()[-700:],flush=True)
fr=ARG.get("frames","");s0,st=ARG.get("start",0),ARG.get("step",1)
if g:
    for dev in("OPTIX","CUDA"):
        end([go(s0+i*st,st*g,dev,i,fr) for i in range(1 if fr else g)])
        if glob.glob(F+"/0*.jpg"):break
else:end([go(s0,st,"CPU",0,fr)])
print("seconds",round(time.time()-T0),"frames",len(glob.glob(F+"/*.jpg")));sh(f"tar cf {W}/frames-{s0}.tar -C {F} .")
