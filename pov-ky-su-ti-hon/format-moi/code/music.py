"""Music + SFX bed (no voice). usage: python music.py hud.json out.wav [bpm]"""
import json, sys, numpy as np, soundfile as sf
SR=48000; H=json.load(open(sys.argv[1])); D=H["duration"]; bpm=float(sys.argv[3]) if len(sys.argv)>3 else 120
N=int(D*SR); t=np.arange(N)/SR; rng=np.random.default_rng(5); beat=60/bpm
def add(buf,a,sig):
    a=int(a*SR); L=min(len(sig),N-a); 
    if L>0: buf[a:a+L]+=sig[:L]
mus=np.zeros(N)
# bass + arp in A minor, 4-bar loop; drop out 36-43.4 (punchline), restart at loop
bars=[[110.0,220.0,261.63,329.63],[87.31,174.61,220.0,261.63],[130.81,261.63,329.63,392.0],[98.0,196.0,246.94,293.66]]
for k,s in enumerate(np.arange(0,D,beat)):
    if 36.0<=s<43.4: continue
    ch=bars[int(s/(4*beat))%4]; L=int(beat*SR); tt=np.arange(L)/SR
    kick=np.sin(2*np.pi*(45+110*np.exp(-tt*35))*tt)*np.exp(-tt*12)
    add(mus,s,kick*0.9)
    add(mus,s,np.sign(np.sin(2*np.pi*ch[0]*tt))*np.exp(-tt*4)*0.12)
    for j in range(2):  # 8th-note arp, square-ish
        f=ch[1+((k*2+j)%3)]*2; Lh=int(beat/2*SR); th=np.arange(Lh)/SR
        add(mus,s+j*beat/2,(np.sign(np.sin(2*np.pi*f*th))*0.5+np.sin(2*np.pi*f*th)*0.5)*np.exp(-th*9)*0.10)
    if k%2==1: n=int(0.12*SR); add(mus,s,rng.standard_normal(n)*np.exp(-np.arange(n)/SR*30)*0.25)  # snare
    n=int(0.03*SR); add(mus,s+beat/2,np.diff(np.r_[0,rng.standard_normal(n)])*np.exp(-np.arange(n)/SR*90)*0.25)
sfx=np.zeros(N)
def whoosh(a,dur=0.6,amp=0.5):
    L=int(dur*SR); tt=np.arange(L)/SR; x=np.convolve(rng.standard_normal(L),np.ones(25)/25,'same'); add(sfx,a,x*np.sin(np.pi*tt/dur)**2*amp*3)
def tone(a,f,dur,amp,dec=8):
    L=int(dur*SR); tt=np.arange(L)/SR; add(sfx,a,np.sin(2*np.pi*f*tt)*np.exp(-tt*dec)*amp)
for c,_ in H["chapters"]: whoosh(c-0.25)
for s,_ in H["speed"][1:]: tone(s,880,0.25,0.25,14); tone(s+0.08,1320,0.2,0.18,14)
tone(H["gauge"]["double_at"],1760,0.5,0.35,5)
for s,_ in H["stamps"]:
    L=int(0.35*SR); tt=np.arange(L)/SR; add(sfx,s,np.sin(2*np.pi*(60+80*np.exp(-tt*25))*tt)*np.exp(-tt*10)*0.9)
tone(0.05,1046.5,0.6,0.3,6); whoosh(H["loop_reset"],0.6,0.4)
mix=mus*0.6+sfx*0.8
mix*=np.minimum(1,t/0.05)
mix/=np.abs(mix).max()/0.89
sf.write(sys.argv[2],mix.astype(np.float32),SR); print("wrote",sys.argv[2])
