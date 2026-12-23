"""nhanh.py: arrange a whole score from chords. nhanh(film,title,key,bpm,lead=,ost=,motif=[(eighths,step)...],plan={line:(mood,[scale-degree chords])})
moods: quiet, move, big, dark, warm. Chords are 1-7 in the key; section lengths come from timing.json. Motif steps are chord tones (0 root,1 third,2 fifth,3 octave...)."""
import json,sys,os
from soan import Score
L="CDEFGAB"
def nhanh(film,title,key,bpm,plan,lead="violins",ost="marimba",motif=[(2,2),(1,1),(1,2),(4,3)],lo=0,hit=None):
    T=json.load(open(film+"/timing.json"));ls=T["lines"];st=[0]+[l["start"] for l in ls[1:]]+[T["duration"]];ids=[l["id"] for l in ls]
    n=[max(2,round((b-a)*bpm/30)) for a,b in zip(st,st[1:])];s=Score(title,key,bpm,list(zip(ids,n)));t0=L.index(key[0])
    def nt(d,o=0):
        i=t0+d+7*o;q,l=i//7,L[i%7]
        return (l.lower()+"'"*(q-1)) if q>=1 else l+","*(-q)
    def ch(d,o,k=3):return "["+"".join(nt(d+2*j,o) for j in range(k))+"]"
    def cells(N,cs):
        r=[];i=0;u=8 if N/len(cs)>=6 else 4
        while N>0:
            k=min(u,N);k=N if 0<N-k<2 else k;r.append((cs[i%len(cs)]-1,k));N-=k;i+=1
        return r
    V={k:[] for k in "ld os pz st hn bs gl dr tr".split()}
    for idn,N in zip(ids,n):
        mood,cs=plan[idn];C=cells(N,cs);dy={"quiet":"!mp!","move":"!mf!","big":"!f!","dark":"!mf!","warm":"!mf!"}[mood];P={k:"" for k in V}
        for ci,(d,k) in enumerate(C):
            m=k;j=0;o=""
            while m>0:
                q,stp=motif[(j+ci*0)%len(motif)];q=min(q,m);o+=nt(d+2*(stp%3)+7*(stp//3),1+lo)+(str(q) if q>1 else "");m-=q;j+=1
            P["ld"]+=o+" "
            a=[0,2,4,2,7,4,2,4];P["os"]+="".join(nt(d+a[i%8],0) for i in range(k))+" "
            P["pz"]+="".join(nt(d+(0 if i%4==0 else 4),-1)+"2" for i in range(0,k-k%2,2))+("z" if k%2 else "")+" "
            P["st"]+=ch(d,-1)+str(k)+" ";P["hn"]+=nt(d,-1)+str(k)+" ";P["bs"]+=nt(d,-2)+str(k)+" "
            P["gl"]+="".join((nt(d+[4,7,9,7][(i//2)%4],2)+" z ") if i+1<k else "z " for i in range(0,k,2))
            P["dr"]+=("C,,"+str(min(4,k))+(f"C,,{k-4}" if k>4 else "") if mood=="big" else "C,,"+(str(k) if k>1 else ""))+" "
            P["tr"]+=ch(d,0)+str(k)+" "
        use={"quiet":"ld st bs gl","move":"ld os pz st bs dr","big":"ld os st hn bs dr","dark":"tr st hn bs dr","warm":"ld os st hn bs gl"}[mood].split()
        for k in V:V[k].append(dy+" "+P[k] if k in use else None)
    s.v("LD",lead,.95,V["ld"],"melody");s.v("OS",ost,.75,V["os"]);s.v("PZ","pizz",1.1,V["pz"]);s.v("ST","strings",.75,V["st"]);s.v("TR","trem",.6,V["tr"]);s.v("HN","horns",.8,V["hn"]);s.v("GL","glock",.4,V["gl"]);s.v("BS","basses",1.1,V["bs"]);s.v("TK","drums kit=cinematic",.13,V["dr"]);s.save(film)
