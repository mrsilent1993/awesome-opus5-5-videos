# danh-dau.py 20 19 ...: marks episodes as done in danh-sach-30-video.md (episode number is the second column)
import sys,os,re
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","danh-sach-30-video.md");L=open(p).read().split("\n");want=set(sys.argv[1:])
for i,l in enumerate(L):
    c=l.split("|")
    if len(c)>4 and c[2].strip() in want and "(ĐÃ XONG)" not in c[3]: c[3]=c[3].rstrip()+" (ĐÃ XONG) ";L[i]="|".join(c);print("marked",c[2],c[3])
open(p,"w").write("\n".join(L))
