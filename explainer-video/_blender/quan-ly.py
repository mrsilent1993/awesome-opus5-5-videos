# Kaggle jobs: GPU films (max 2 at once) and CPU films in 5 interleaved parts. State in $S/jobs.json, so it can be restarted. Finished films -> $S/g.xong
import subprocess,os,time,glob,tarfile,json
S=os.environ["S"];U=os.environ["KUSER"];P=S+"/jobs.json"
J=json.load(open(P)) if os.path.exists(P) else dict(live=[["dong-co","gpu-dong-co",1],["bong-den","gpu-bong-den",1]],gq=["o-cung","o-khoa"],cq=[["dong-ho",i] for i in range(5)]+[["o-khoa",i] for i in range(5)],got={})
G=dict(spp=96,pct=100);C=dict(spp=40,pct=67,step=5)
def sh(c):
    r=subprocess.run(c,shell=True,capture_output=True,text=True);return r.stdout+r.stderr
def say(*a):print(time.strftime("%H:%M:%S"),*a,flush=True)
def push(f,name,kind,a):
    r=sh(f"sh _blender/day-phim.sh {f} {name} {kind} '{json.dumps(a)}'");ok="successfully" in r
    if ok:say("pushed",name)
    elif "Maximum" not in r:say("push?",name,r[-250:])
    return ok
nx=0
while J["gq"] or J["cq"] or J["live"]:
    for e in J["live"][:]:
        f,k,parts=e;s=sh(f"sh {S}/kst.sh status {U}/{k}")
        if "COMPLETE" in s or "ERROR" in s or "CANCEL" in s:
            d=f"{S}/gout/{k}";os.makedirs(d,exist_ok=True)
            for _ in range(3):
                sh(f"sh {S}/kst.sh output {U}/{k} -p {d}");T=glob.glob(d+"/*.tar")
                if T:break
                time.sleep(120)
            if f in J.setdefault("fin",[]):J["live"].remove(e);continue
            if not T:say("no files yet, will retry",k);continue   # usually rate limit 429: keep the job and try again next round
            for t in T:tarfile.open(t).extractall(f"{f}/out/f",filter="data")
            n=len(glob.glob(f"{f}/out/f/0*.jpg"));say("DONE",k,n,"frames",s.strip()[-40:]);J["live"].remove(e);J["got"][f]=J["got"].get(f,0)+1
            if J["got"][f]>=parts:J["fin"].append(f);open(S+"/g.xong","a").write(f"{f} {n}\n")
        time.sleep(2)
    if J["gq"] and sum(e[2]==1 for e in J["live"])<2:
        f=J["gq"][0]
        if push(f,"gpu-"+f,"gpu",G):J["live"].append([f,"gpu-"+f,1]);J["gq"].pop(0);J["cq"]=[c for c in J["cq"] if c[0]!=f]
    while J["cq"] and time.time()>nx:
        f,i=J["cq"][0]
        if not push(f,f"cpu-{f}-{i}","cpu",dict(C,start=i)):nx=time.time()+300;break
        J["live"].append([f,f"cpu-{f}-{i}",5]);J["cq"].pop(0);J["gq"]=[g for g in J["gq"] if g!=f];time.sleep(3)
    json.dump(J,open(P,"w"));time.sleep(240)   # polling faster gets 429 from Kaggle
say("ALL DONE")
