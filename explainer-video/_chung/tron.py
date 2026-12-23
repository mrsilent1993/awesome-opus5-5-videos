"""tron.py: whole mix in one call. tron(film,[(line,word,offset,sfx id,gain[,rate]),...],bed=[(line,level),...],hz=400,cut={line:(id,gain)})
Every line after the first gets a soft whoosh at its cut unless cut[line] says otherwise (None = silent)."""
import json,sys,os;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
from mixlib import Mix
def tron(film,cues,bed=None,hz=400,cut={}):
    m=Mix(film);W=json.load(open(film+"/audio/script-words.json"));ids=[l["id"] for l in m.lines]
    m.score({ids[0]:0,**{i:m.A(i) for i in ids[1:]},"end":m.D});bd=dict(bed or []);e=[];v=bd.get(ids[0],.25);v0=v
    for i in ids[1:]:
        n=bd.get(i,v0);a=m.A(i)-.12
        e+=[(a-.05,v),(a+.12,n)];v=n
    m.noise(hz,[(0,v0)]+e+[(m.D-.2,v),(m.D,v0)],sum(map(ord,film))%90)
    for k,i in enumerate(ids[1:]):
        q=cut.get(i,(["whoosh-fast-soft","whoosh-medium-soft"][k%2],-1))
        if q:m.cue(m.A(i)-.12,*q)
    for l,i,o,n,g,*r in cues:
        w=[x for x in W if x["line"]==l];m.cue(w[min(i,len(w)-1)]["start"]+o,n,g,*r)
    m.finish()
