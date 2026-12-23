# Runs on Kaggle (2 x T4): installs Blender, renders a scene on both cards, writes the film and the timings.
import subprocess,os,time,json,glob,shutil
W="/kaggle/working";T="/tmp/bl";os.makedirs(T,exist_ok=True);T0=time.time();log={}
def sh(c,**k):
    r=subprocess.run(c,shell=True,capture_output=True,text=True,**k);print("$",c[:120],"->",r.returncode,(r.stdout+r.stderr)[-1500:],flush=True);return r
sh("nvidia-smi -L; nvidia-smi | head -5; nproc; free -g | head -2; ldconfig -p | grep -iE 'optix|EGL_nvidia'")
sh("apt-get update -qq; apt-get install -y -qq libxi6 libxxf86vm1 libxfixes3 libxrender1 libxkbcommon0 libsm6 libgl1 libegl1 libice6 xz-utils ffmpeg | tail -2")
sh(f"curl -sL https://download.blender.org/release/Blender5.2/@VER@ | tar xJ -C {T}");B=glob.glob(T+"/blender-*")[0]+"/blender"
open(T+"/scene.py","w").write(@SCENE@);log["setup"]=round(time.time()-T0)
def go(out,start,step,spp,dev,gpu,frames=""):
    e=dict(os.environ,CUDA_VISIBLE_DEVICES=str(gpu))
    return subprocess.Popen(f"{B} -b --factory-startup -P {T}/scene.py -- {out} {start} {step} {spp} 100 {dev} {frames} > {out}-{start}.log 2>&1",shell=True,env=e)
def info(d):
    return [json.load(open(p)) for p in sorted(glob.glob(d+"/time-*.json"))]
def tail(p):print(p,open(p).read()[-1200:],flush=True)
# which device works, how long per frame, what more samples cost
dev=None
for d in("OPTIX","CUDA"):
    go(f"{T}/t{d}",0,1,96,d,0,"20,60,120").wait();log[d]=info(f"{T}/t{d}")
    if not log[d]:tail(f"{T}/t{d}-0.log")
    elif dev is None:dev=d
if dev:
    a,b=go(f"{T}/hi",0,1,384,dev,0,"60,120"),go(f"{T}/ee",1,1,64,"EEVEE",1,"20,60,120");a.wait()
    try:b.wait(240)
    except subprocess.TimeoutExpired:b.kill()
    log["cycles384"]=info(T+"/hi");log["eevee"]=info(T+"/ee")
    if not log["eevee"]:tail(T+"/ee-1.log")
    t=time.time();n=max(1,sum(1 for l in sh("nvidia-smi -L").stdout.splitlines() if "GPU" in l));P=[go(T+"/f",i,n,96,dev,i) for i in range(n)];[p.wait() for p in P]
    log["film_seconds"]=round(time.time()-t);log["cards"]=n;log["film"]=info(T+"/f")
    for i in range(n):tail(f"{T}/f-{i}.log")
    sh(f"ffmpeg -y -loglevel error -framerate 30 -i {T}/f/%04d.png -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -movflags +faststart {W}/blender-thu.mp4")
    for n_,d in(("hi","hi"),("eevee","ee"),("c96","f")):
        for f in("0060","0120"):
            p=f"{T}/{d}/{f}.png"
            if os.path.exists(p):shutil.copy(p,f"{W}/{n_}-{f}.png")
log["total"]=round(time.time()-T0);json.dump(log,open(W+"/log.json","w"));print(json.dumps(log))
