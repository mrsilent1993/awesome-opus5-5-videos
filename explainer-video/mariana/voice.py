"""Kokoro voice, one wav per line -> audio/voice.wav + timing.json (line starts drive every visual)."""
import kokoro_onnx, soundfile as sf, numpy as np, json, os, glob
M=os.path.expanduser("~/.cache/hyperframes/tts/")
vb=[p for p in glob.glob(M+"**/*.bin",recursive=True)][0]
k=kokoro_onnx.Kokoro(M+"models/kokoro-v1.0.onnx",vb)
# id, text, pause after (s)
L=[("hook","Drop Mount Everest into the Mariana Trench.",.12),
("ask","How deep does its peak end up?",.38),
("d40","Forty metres. Most divers turn back here.",.30),
("d200","Two hundred. Almost all the sunlight is gone.",.30),
("d1000","One thousand. Total darkness. Still no mountain.",.40),
("summit","Just past two thousand... there it is. The summit. Two kilometres underwater.",.40),
("slope","Now follow the slope down.",.25),
("d3800","Thirty-eight hundred. As deep as the Titanic lies.",.32),
("d6000","Six thousand. The hadal zone. The water is barely above freezing.",.32),
("d8336","Eighty-three hundred. The deepest fish ever filmed. No fish has been found below this.",.38),
("floor","Ten thousand nine hundred. Challenger Deep, the foot of Everest. The water presses down a thousand times harder than the air.",.45),
("loop","Room enough to hide a mountain. So go ahead.",.30)]
out=[];t=.15;tm=[]
sr=24000;out.append(np.zeros(int(.15*sr)))
for id,tx,p in L:
    a,sr=k.create(tx,voice="am_michael",speed=1.12,lang="en-us")
    i=np.where(abs(a)>.012)[0];a=a[max(0,i[0]-240):i[-1]+1400]
    d=len(a)/sr;tm.append(dict(id=id,text=tx,start=round(t,3),end=round(t+d,3)));out+=[a,np.zeros(int(p*sr))];t+=d+p
v=np.concatenate(out);sf.write("audio/voice.wav",v,sr)
json.dump(dict(duration=round(len(v)/sr,3),lines=tm),open("timing.json","w"),indent=1)
for x in tm:print(x["start"],x["end"],x["id"])
print(len(v)/sr)
