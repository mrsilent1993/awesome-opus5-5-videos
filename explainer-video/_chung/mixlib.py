"""Shared mixer: synthesized pads + pulse + noise bed, sfx-kit cues, ducked voice -> <film>/out/mix.wav at -14 LUFS."""
import json,numpy as np,soundfile as sf,subprocess,re,os
from scipy.signal import resample_poly,butter,sosfilt
KIT=os.environ.get("SFX_KIT","/home/user/wyzowl/sfx-kit/");SR=48000
class Mix:
    def __init__(s,d):
        s.d=os.path.abspath(d);T=json.load(open(s.d+"/timing.json"));s.D=T["duration"];s.N=int(round(s.D*SR));s.t=np.arange(s.N)/SR;s.lines=T["lines"];L={x["id"]:x for x in T["lines"]}
        s.A=lambda i:L[i]["start"];s.B=lambda i:L[i]["end"];s.mus=np.zeros((s.N,2));s.fx=np.zeros((s.N+SR*8,2));s.log=[]
        j=json.load(open(KIT+"sounds.json"));j=j if isinstance(j,list) else j["sounds"];s.S={x["id"]:x for x in j}
    @staticmethod
    def lp(x,f,o=2):return sosfilt(butter(o,f,"low",fs=SR,output="sos"),x,axis=0)
    def env(s,p):return np.interp(s.t,[q[0] for q in p],[q[1] for q in p])
    def pads(s,cho,dark):  # cho: [(midi notes, start)], dark: envelope 1 = bright, 0 = muffled
        o=np.zeros((s.N,2))
        for i,(ns,a) in enumerate(cho):
            a-=.45;b=(cho[i+1][1] if i+1<len(cho) else s.D+2)-.45;f=.9;e=np.clip((s.t-a)/f,0,1)*np.clip((b+f-s.t)/f,0,1);e=e*e*(3-2*e)
            for m in ns:
                fr=440*2**((m-69)/12)
                for ch in(0,1):
                    for k,det in enumerate((-.12,.10)):
                        for h,g in((1,1),(2,.42),(3,.2),(4,.1)):o[:,ch]+=.030*e*g*np.sin(2*np.pi*(fr*h+det*h*(1 if ch else -1))*s.t+k+h+m+ch*.8)
        k=s.env(dark)[:,None];s.mus+=o*k+s.lp(o,420)*(1-k)*1.25
    def pulse(s,rate,g=.105):
        ph=np.cumsum(s.env(rate))/SR;sec=(ph%1)/np.gradient(ph,1/SR);s.mus+=g*(np.sin(2*np.pi*(46*sec+3*(1-np.exp(-sec*28))))*np.exp(-sec*7.5))[:,None]
    def noise(s,f,envl,o=2,seed=4):s.mus+=s.lp(np.random.default_rng(seed).standard_normal((s.N,2)),f,o)*s.env(envl)[:,None]
    def score(s,marks,level=.075):  # <film>/score.abc on recorded instruments (nhac.mjs); marks: {mark name: seconds}
        o=s.d+"/out/music.f32";print(subprocess.run(["node",os.path.dirname(os.path.abspath(__file__))+"/nhac.mjs",s.d+"/score.abc",o,str(s.N/SR),json.dumps(marks)],check=True,capture_output=True,text=True).stdout.strip())
        x=np.fromfile(o,"<f4").reshape(-1,2).astype(float)[:s.N]
        k=np.fft.rfftfreq(s.N,1/SR);e=np.sqrt(np.maximum(np.fft.irfft(np.fft.rfft(np.mean(x**2,1))*np.exp(-(k*2.2)**2),s.N),1e-9));e=np.maximum(e,e.max()*.02);x=x*(e**-.5)[:,None]  # halve the dynamic range (circular, so the loop stays seamless): quiet bars must survive a phone speaker
        x*=level/np.sqrt(np.mean(x**2));x.astype('<f4').tofile(o);s.mus+=x
    def cue(s,tm,i,gain=0.,rate=1.):
        x,sr=sf.read(KIT+s.S[i]["file"],always_2d=True);x=np.repeat(x,2,1) if x.shape[1]==1 else x[:,:2]
        if rate!=1:x=resample_poly(x,1000,int(1000*rate))
        st=tm-s.S[i]["sync"]["at"]/rate;talk=any(l["start"]-.1<tm<l["end"] for l in s.lines);g=gain+(s.S[i].get("under_voiceover_db") or 0)*talk
        k=int(st*SR);x=x[max(0,-k):];k=max(k,0);x=x[:len(s.fx)-k];s.fx[k:k+len(x)]+=x*10**(g/20);s.log.append(f"{tm:6.2f}s  {i}  {g:+.0f} dB")
    def finish(s,fxg=1.4):
        N,out=s.N,s.d+"/out/";fx=s.fx[:N];v,sr=sf.read(s.d+"/audio/voice.wav");v=resample_poly(v,SR,sr)[:N];v=np.pad(v,(0,N-len(v)));v=sosfilt(butter(2,75,"high",fs=SR,output="sos"),v);v*=.16/np.sqrt(np.mean(v[abs(v)>.01]**2))
        e=np.clip(s.lp(abs(v),6)/.05,0,1);duck=(1-.48*e)[:,None];f=int(.012*SR);ed=np.ones(N);ed[:f]=np.linspace(0,1,f);ed[-f:]=np.linspace(1,0,f)
        sf.write(out+"raw.wav",(v[:,None]+s.mus*duck+fx*fxg)*ed[:,None],SR,subtype="FLOAT");open(s.d+"/sfx-cues.txt","w").write("\n".join(sorted(s.log))+"\n")
        def lufs(p):
            r=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",p,"-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr;r=r[r.rindex("Summary"):];return[float(re.search(k+r":\s+(-?[\d.]+)",r)[1]) for k in("I","Peak")]
        g=0;i=lufs(out+"raw.wav")[0]
        for _ in range(4):
            g+=-14-i;subprocess.run(["ffmpeg","-y","-loglevel","error","-i",out+"raw.wav","-af",f"volume={g}dB,aresample=192000,alimiter=limit=0.80:attack=4:release=60:level=0,aresample=48000","-c:a","pcm_s16le",out+"mix.wav"],check=True);i,p=lufs(out+"mix.wav")
        r=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1);k=e>.5;print("LUFS",i,"TP",p,"| while talking: voice",r(v[k]),"music",r((s.mus*duck)[k]),"fx",r((fx*fxg)[k]))
