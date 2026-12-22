"""Music bed (synthesized) + sfx-kit cues + voice -> out/mix.wav at -14 LUFS."""
import json,numpy as np,soundfile as sf,subprocess,re
from scipy.signal import resample_poly,butter,sosfilt
KIT="/home/user/wyzowl/sfx-kit/";SR=48000
T=json.load(open("timing.json"));D=T["duration"];N=int(round(D*SR));L={x["id"]:x for x in T["lines"]}
A=lambda i:L[i]["start"];B=lambda i:L[i]["end"];t=np.arange(N)/SR
OUT=B("floor")-.95;RISE=A("loop")+1.80
lp=lambda x,f,o=2:sosfilt(butter(o,f,"low",fs=SR,output="sos"),x,axis=0)
rng=np.random.default_rng(4)
env=lambda pts:np.interp(t,[p[0] for p in pts],[p[1] for p in pts])
# --- music: slow D-minor pads that lose their highs with depth
def pad(notes,a,b,f=.9):
    e=np.clip((t-a)/f,0,1)*np.clip((b+f-t)/f,0,1);e=e*e*(3-2*e);o=np.zeros((N,2))
    for m in notes:
        fr=440*2**((m-69)/12)
        for ch in(0,1):
            for k,det in enumerate((-.12,.10)):
                for h,g in((1,1),(2,.42),(3,.2),(4,.1)):o[:,ch]+=g*np.sin(2*np.pi*(fr*h+det*h*(1 if ch else -1))*t+k+h+m+ch*.8)
    return o*e[:,None]*.030
cho=[([50,57,65,69],0),([46,53,62,65],A("ask")+.9),([53,60,65,69],A("d200")),([50,57,62,65],A("d1000")),([48,55,64,67],A("summit")+1.5),([46,53,58,65],A("d3800")),([43,50,58,62],A("d6000")),([46,53,61,65],A("d8336")),([38,50,57,62],A("floor")),([50,57,65,69],OUT+.6)]
br=sum(pad(c,s-.45,(cho[i+1][1] if i+1<len(cho) else D+2)-.45) for i,(c,s) in enumerate(cho))
dark=env([(0,1),(A("d200"),.85),(A("d1000"),.32),(A("summit")+1.4,.32),(A("summit")+1.7,.65),(A("d6000"),.25),(A("floor"),.1),(OUT,.1),(OUT+1,1)])[:,None]
mus=br*dark+lp(br,420)*(1-dark)*1.25
# heartbeat pulse, slower with depth
ph=np.cumsum(env([(0,1.7),(A("d1000"),1.35),(A("floor"),.9),(OUT,.9),(OUT+.8,1.7)]))/SR;fr=ph%1;sec=fr/np.gradient(ph,1/SR)
kick=np.sin(2*np.pi*(46*sec+3.0*(1-np.exp(-sec*28))))*np.exp(-sec*7.5);mus+=.105*kick[:,None]
# water bed: low rumble grows with depth, brighter hiss near the surface
nz=rng.standard_normal((N,2));dep=env([(0,0),(A("ask")+.8,.25),(A("d1000"),.6),(A("floor"),1),(OUT,1),(OUT+1,.1),(D,0)])[:,None]
mus+=lp(nz,95,3)*dep*.55+lp(nz,900)*env([(0,.012),(.6,.05),(2.6,.05),(A("d40"),.03),(A("d1000"),.008),(OUT,.004),(OUT+1,.03),(D,.012)])[:,None]
# --- effects
sj=json.load(open(KIT+"sounds.json"));sj=sj if isinstance(sj,list) else sj["sounds"];S={x["id"]:x for x in sj}
fx=np.zeros((N+SR*8,2));log=[]
def cue(tm,i,gain=0.,rate=1.):
    x,sr=sf.read(KIT+S[i]["file"],always_2d=True);x=np.repeat(x,2,1) if x.shape[1]==1 else x[:,:2]
    if rate!=1:x=resample_poly(x,1000,int(1000*rate))
    st=tm-S[i]["sync"]["at"]/rate;talk=any(l["start"]-.1<tm<l["end"] for l in T["lines"]);g=gain+(S[i].get("under_voiceover_db") or 0)*talk
    k=int(st*SR);x=x[max(0,-k):];k=max(k,0);fx[k:k+len(x)]+=x*10**(g/20);log.append(f"{tm:6.2f}s  {i}  {g:+.0f} dB")
cue(.62,"props-splash",2,.86);cue(.70,"impact-deep-hard",0);cue(1.1,"props-splash",-1,.95);cue(2.35,"impact-deep-firm",-2);cue(1.5,"bass-rumble-medium",-4)
cue(A("ask")+.12,"pop-large-bubble",-3);cue(A("ask")+1.0,"whoosh-slow-medium",-1);cue(A("ask")+1.02,"props-splash",-3,1.1)
for i,dt in enumerate((.9,1.25,1.5,2.1)):cue(A("d40")+dt,["pop-small-bubble","pop-medium-bubble"][i%2],-6)
for i,d in(("d40",.1),("d200",.35),("d1000",.35),("d3800",.35),("d6000",.45),("d8336",.55)):cue(A(i)+d,"data-number-land",-2)
for i in("d200","d1000","d3800","d6000","d8336"):cue(A(i)-.05,"whoosh-medium-soft",-2)
cue(A("d1000")+.6,"bass-sub-drop-medium",-3);cue(A("summit")+1.55,"riser-2s-soft",-3);cue(A("summit")+1.58,"impact-heavy-firm",3);cue(A("summit")+1.62,"bass-rumble-medium",-3)
cue(A("slope")+.6,"whoosh-slow-soft",0);cue(A("d3800")+1.2,"digital-scan-subtle",-1);cue(A("d8336")+1.0,"whoosh-slow-soft",-1)
cue(A("floor")+.95,"impact-deep-hard",2);cue(A("floor")+1.0,"bass-rumble-long",-3);cue(OUT+.75,"whoosh-slow-hard",-2);cue(OUT+1.5,"data-number-land",0)
cue(RISE+.38,"props-splash",1,.95);cue(D-.12,"reverse-whoosh-medium-soft",0)
fx=fx[:N]
# --- voice and ducking
v,sr=sf.read("audio/voice.wav");v=resample_poly(v,SR,sr)[:N];v=np.pad(v,(0,N-len(v)));v=sosfilt(butter(2,75,"high",fs=SR,output="sos"),v);v*=.16/np.sqrt(np.mean(v[abs(v)>.01]**2))
e=lp(abs(v),6);e=np.clip(e/.05,0,1);duck=(1-.48*e)[:,None]
f=int(.012*SR);ed=np.ones(N);ed[:f]=np.linspace(0,1,f);ed[-f:]=np.linspace(1,0,f)
m=(v[:,None]*1.0+mus*duck*1.0+fx*1.4)*ed[:,None]
sf.write("out/raw.wav",m,SR,subtype="FLOAT");open("sfx-cues.txt","w").write("\n".join(sorted(log))+"\n")
def lufs(p):
    r=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",p,"-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr;r=r[r.rindex("Summary"):]
    return float(re.search(r"I:\s+(-?[\d.]+)",r)[1]),float(re.search(r"Peak:\s+(-?[\d.]+)",r)[1])
g=0;i=lufs("out/raw.wav")[0]
for _ in range(4):
    g+=-14-i;subprocess.run(["ffmpeg","-y","-loglevel","error","-i","out/raw.wav","-af",f"volume={g}dB,aresample=192000,alimiter=limit=0.80:attack=4:release=60:level=0,aresample=48000","-c:a","pcm_s16le","out/mix.wav"],check=True);i,p=lufs("out/mix.wav")
print("LUFS",i,"TP",p,"gain",round(g,1));rms=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);k=e>.5
print("while talking: voice",round(rms(v[k]),1),"music",round(rms((mus*duck)[k]),1),"fx",round(rms((fx*1.4)[k]),1))
