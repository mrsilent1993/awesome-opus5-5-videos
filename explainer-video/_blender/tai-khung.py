# tai.py kernel...: fetch frames-*.tar of finished kernels, waiting exactly as long as Kaggle's Retry-After says
import subprocess,json,sys,os,time
S=os.environ["S"];U=os.environ["KUSER"];end=time.time()+float(os.environ.get("TMAX","520"))
for k in sys.argv[1:]:
    d=f"{S}/gout/{k}";os.makedirs(d,exist_ok=True)
    while time.time()<end:
        r=subprocess.run(["curl","-s","-D",S+"/h.txt","-X","POST","https://api.kaggle.com/v1/kernels.KernelsApiService/ListKernelSessionOutput","-H","Content-Type: application/json","-d",json.dumps(dict(userName=U,kernelSlug=k))],capture_output=True,text=True).stdout
        h=open(S+"/h.txt").read().lower()
        try:j=json.loads(r)
        except Exception:j={}
        if "files" in j:
            for f in j["files"]:
                n=os.path.basename(f.get("fileName",""))
                if n.endswith(".tar"):
                    c=subprocess.run(["curl","-sL","--fail","-o",f"{d}/{n}",f["url"]]).returncode;print(time.strftime("%H:%M:%S"),k,n,c,os.path.exists(f"{d}/{n}") and os.path.getsize(f"{d}/{n}"),flush=True)
            break
        w=int(h.split("retry-after:")[1].split()[0]) if "retry-after:" in h else 60
        print(time.strftime("%H:%M:%S"),k,"wait",w,r[:80] if "error" not in j else "",flush=True);time.sleep(w+1+__import__("random").random()*20)
