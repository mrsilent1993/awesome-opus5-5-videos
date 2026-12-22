"""soan.py: write a score.abc from short per-section strings, so every section can have its own length.
Score(title,key,qpm,[(mark,eighths),...]) ; .v(name,inst,gain,[string per section or None],role=None) ; .save(film)
Each string is checked: its notes must add up to the section's length. beats([times],lo,hi) suggests tempos."""
import re
from fractions import Fraction as F
def beats(ts,lo=66,hi=150,top=4):
    d=[b-a for a,b in zip(ts,ts[1:])];r=[]
    for q in range(lo,hi):
        n=[max(1,round(x*q/30)) for x in d];e=[k*30/q/x-1 for k,x in zip(n,d)];r.append((max(map(abs,e)),q,n))
    for e,q,n in sorted(r)[:top]:print(f"{q} bpm, worst bend {e*100:.1f}%, eighths {n}")
def length(s):
    s=re.sub(r"!.*?!","",s);s=re.sub(r"\|"," ",s);t=F(0);trip=0
    for m in re.finditer(r"\((\d)|\[([^\]]*)\](\d*)(/*)(\d*)|[_^=]*[A-Ga-gz][,']*(\d*)(/*)(\d*)",s):
        if m.group(1):trip=int(m.group(1));k=trip;continue
        a,b,c=(m.group(3),m.group(4),m.group(5)) if m.group(2) is not None else (m.group(6),m.group(7),m.group(8))
        x=F(int(a) if a else 1);x=x/(int(c) if c else 2**len(b)) if b else x
        if trip:x=x*2/3;trip-=1
        t+=x
    return t
class Score:
    def __init__(s,title,key,q,segs):s.h=f"X:1\nT:{title}\nM:4/4\nL:1/8\nQ:1/4={q}\nK:{key}\n";s.g=segs+[("end",8)];s.V=[];s.bad=[]
    def v(s,name,inst,gain,parts,role=None):
        o=[];parts=(parts+[None]*len(s.g))[:len(s.g)]
        for (m,n),p in zip(s.g,parts):
            p=p or f"z{n}";l=length(p)
            if l!=n:s.bad.append(f"{name} @{m}: {l} eighths, want {n}: {p}")
            o.append(f"[M:{n}/8] "+(f"!mark:{m}! " if not s.V else "")+p+" |")
        s.V.append(f"V:{name} inst={inst}"+(f" role={role}" if role else "")+f" gain={gain}\n"+"\n".join(o))
    def save(s,film):
        if s.bad:raise SystemExit("\n".join(s.bad))
        open(film+"/score.abc","w").write(s.h+"\n".join(s.V)+"\n")
