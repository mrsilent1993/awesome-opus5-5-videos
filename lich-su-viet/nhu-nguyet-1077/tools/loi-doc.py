"""python3 tools/loi-doc.py: Vietnamese narration, one clip per phase -> out/voice.wav (48 kHz mono, 75 s). Key comes from the environment's proxy or GEMINI_API_KEY."""
import json,base64,subprocess,os,urllib.request,time,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');J=json.load(open('tools/loi-doc.json'));os.makedirs('out/voice',exist_ok=True);K=os.environ.get('GEMINI_API_KEY','x')
def say(q):
    i,(a,b,t)=q;f=f'out/voice/{i}.raw';key=J['voice']+J['model']+t;m=f+'.txt'
    if not(os.path.exists(m) and open(m).read()==key):
        body=json.dumps({"contents":[{"parts":[{"text":t}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":J['voice']}}}}}).encode()
        for n in range(6):
            try:
                d=json.load(urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{J['model']}:generateContent",body,{'content-type':'application/json','x-goog-api-key':K}),timeout=100));open(f,'wb').write(base64.b64decode(d['candidates'][0]['content']['parts'][0]['inlineData']['data']));open(m,'w').write(key);break
            except Exception as e:print(i,'retry',e);time.sleep(22)
        else:sys.exit('no voice for line %d'%i)
    x=np.frombuffer(open(f,'rb').read(),np.int16).astype(float)/32768;w=np.where(abs(x)>.015)[0];x=x[max(0,w[0]-400):w[-1]+2400];d=len(x)/24000;sp=max(1,d/(b-a))
    r=subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar','24000','-ac','1','-i','-','-af',f'atempo={sp:.4f},highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120','-ar','48000','-f','f32le','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stdout
    y=np.frombuffer(r,np.float32);return i,a,b,d,sp,y/np.sqrt(np.mean(y[abs(y)>.02]**2))*.12
with ThreadPoolExecutor(1) as ex:R=list(ex.map(say,enumerate(J['lines'])))
o=np.zeros(75*48000,np.float32)
for i,a,b,d,sp,y in R:n=int(a*48000);y=y[:len(o)-n];o[n:n+len(y)]+=y;print(i,f'{a}-{a+len(y)/48000:.1f} (limit {b}) raw {d:.1f}s x{sp:.2f}')
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','48000','-ac','1','-i','-','out/voice.wav'],input=np.clip(o,-1,1).tobytes())
