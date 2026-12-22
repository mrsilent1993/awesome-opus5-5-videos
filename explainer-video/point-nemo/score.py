# F# minor, slow. One solo violin alone over nothing; the harp measures the distance; a rising fifth to the space station; basses for the graveyard; the violin is left alone again.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("No one","F#m",93,[("hook",7),("land",12),("who",6),("up",13),("down",10),("mir",10),("iss",8),("name",12),("loop",5)])
s.v("VLN","violins",1.0,["!mp! c3 f2 e2","!mf! c'6 b3 a3","!mp! g3 f3","!mf! c4 f4 c'5","z10","!mp! z2 f4 e4","!mf! d4 c4","!mp! f6 a3 g3","!mp! f5"],"melody")
s.v("HRP","harp",1.4,["!p! F,2 C2 F3","!mf! F,CFA cfac' afcA","!p! D,A,DF Ac","!mf! F,CFc fc'f'c' a'2c''2z","!p! z10",None,None,"!mp! F,CFA cfac' afcA","!p! F,2C2F"])
s.v("STR","strings",.75,["!pp! [F,C]7","!mp! [F,CA]6 [D,A,F]6","!p! [B,DF]6","!mp! !crescendo(! [F,CA]8 !crescendo)! [A,EA]5","!mp! [D,A,D]10","!p! [B,,F,D]10","!mf! !crescendo(! [G,B,D]4 [C^EG]4 !crescendo)!","!mp! [F,CA]6 [D,A,F]6","!pp! [F,C]5"])
s.v("BAS","basses",1.05,[None,"!p! F,,6 D,,6","!p! B,,,6","!p! F,,8 A,,5","!f! D,,10","!mf! B,,,6 A,,,4","!f! G,,,4 C,,4","!p! F,,6 D,,6",None])
s.v("CEL","celli",.85,[None,None,None,None,"!mf! D,4 C,3 B,,3","!mp! F,4 D,3 C,3","!f! D,4 ^E,4",None,None])
s.v("TRM","trem",.6,[None,None,None,None,"!mp! !crescendo(! [DF]5 [CE]5 !crescendo)!","!pp! [DF]10","!mf! !crescendo(! [DG]4 [^EG]4 !crescendo)!",None,None])
s.v("GLK","glock",.5,[None,"z6 !p! c''3 z3",None,"z8 !mp! f''c'''f'''z2",None,None,None,"!p! z6 a''3 g''3",None])
s.v("TK","drums kit=cinematic",.13,[None,"!mp! C,,4 z8",None,None,"!f! C,,4 z3 !p! C,,3","!mp! C,,3 z2 C,,3 z2","!f! C,,2C,,2C,,2C,,2","!mp! C,,4 z8",None])
s.save("point-nemo")
