"""python voice.py <film dir>: Kokoro voice per line -> audio/voice.wav, timing.json, audio/words.json"""
import kokoro_onnx,soundfile as sf,numpy as np,json,os,glob,sys
d=os.path.abspath(sys.argv[1]);J=json.load(open(d+"/lines.json"));M=os.path.expanduser("~/.cache/hyperframes/tts/")
k=kokoro_onnx.Kokoro(M+"models/kokoro-v1.0.onnx",glob.glob(M+"voices/*.bin")[0]);sr=24000;t=.15;out=[np.zeros(int(.15*sr))];tm=[]
for id,tx,p in J["lines"]:
    a,sr=k.create(tx,voice=J["voice"],speed=J["speed"],lang="en-us");i=np.where(abs(a)>.012)[0];a=a[max(0,i[0]-240):i[-1]+1400];n=len(a)/sr
    tm.append(dict(id=id,text=tx,start=round(t,3),end=round(t+n,3)));out+=[a,np.zeros(int(p*sr))];t+=n+p
v=np.concatenate(out);sf.write(d+"/audio/voice.wav",v,sr);json.dump(dict(duration=round(len(v)/sr,3),lines=tm),open(d+"/timing.json","w"),indent=1)
sys.path.insert(0,"/root/.claude/skills/video-explainer/scripts");import narrate
w=narrate.align_words(d+"/audio/voice.wav");json.dump(w,open(d+"/audio/words.json","w"))
for x in tm:print(x["start"],x["end"],x["id"],"|"," ".join(f"{y.get('text',y.get('word'))}@{y['start']:.2f}" for y in w if x["start"]-.2<=y["start"]<x["end"]-.05))
print("total",len(v)/sr)
