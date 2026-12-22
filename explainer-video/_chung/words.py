"""words.py <film>: put a time on every word of the script by matching it to the recogniser's words -> audio/script-words.json"""
import json,sys,re,difflib
d=sys.argv[1];W=json.load(open(d+"/audio/words.json"));L=json.load(open(d+"/timing.json"))["lines"]
n=lambda s:re.sub(r"[^a-z0-9]","",s.lower().replace("metre","meter").replace("centre","center"))
S=[(i,w) for i,l in enumerate(L) for w in l["text"].split()];T=[w.get("text",w.get("word")) for w in W];t0=[None]*len(S)
for a,b,k in difflib.SequenceMatcher(None,[n(w) for _,w in S],[n(x) for x in T],autojunk=False).get_matching_blocks():
    for j in range(k):
        l=L[S[a+j][0]];s=W[b+j]["start"]
        if l["start"]-.5<=s<=l["end"]:t0[a+j]=max(s,l["start"]-.05)
out=[]
for i,l in enumerate(L):
    I=[k for k,(q,_) in enumerate(S) if q==i];ts=[t0[k] for k in I];ws=[S[k][1] for k in I]
    if ts[0] is None:ts[0]=l["start"]
    k=0
    while k<len(ts):
        if ts[k] is None:
            e=k
            while e<len(ts) and ts[e] is None:e+=1
            a,b=ts[k-1],ts[e] if e<len(ts) else l["end"];c=[len(w)+1 for w in ws[k-1:e]];tot=sum(c);q=0
            for j in range(k,e):q+=c[j-k];ts[j]=a+(b-a)*q/tot
            k=e
        k+=1
    for j,w in enumerate(ws):out.append(dict(line=l["id"],word=w,start=round(ts[j],3),end=round(ts[j+1] if j+1<len(ts) else l["end"],3)))
json.dump(out,open(d+"/audio/script-words.json","w"));print(d,"matched",sum(x is not None for x in t0),"of",len(S))
