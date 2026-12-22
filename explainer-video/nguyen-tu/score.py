# D major, 134: one repeated note on the celesta is the nucleus; the haze is tremor in the strings around it, and the crowd is a pizzicato canon that gets squeezed into unison.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("Mostly nothing","D",134,[("hook",15),("nuc",13),("pep",9),("mass",13),("rest",20),("all",24),("why",16),("loop",9)])
s.v("GLK","glock",.6,["!mf! d''2 z2 a''2 z2 d'''2 z5","!mf! f'''2 e'''2 d'''2 b''2 a''2 f''2 d''","!f! d''z d''z d''z d''3","!mf! d''z d''z d''z d''z d''5","!mp! z4 f'''2 z4 e'''2 z4 a''4","!mp! z20 !f! d''4","!mp! z8 a''z a''z a''4","!mf! d''2 a''2 d'''5"])
s.v("HRP","harp",1.05,["!mf! D,A,DF AFDA, B,,F,B,D F3","!mf! dcBA GFED C2 A,3","!mp! D2z2D2z3","!mf! G,D,G,B, A,EAc d5","!mp! B,FBd fdBF G,DGB dBGD A,4","!mf! D2A2 C2A2 B,2F2 A,2F2 G,2D2 A,4","!mf! B,2F2 G,2D2 A,2E2 A,2E2","!mf! D,A,DF A5"])
s.v("PZ","pizz",1.4,["!mf! D,2A,2 D,2A,2 B,,2F,2 B,,3","!mf! G,,2D,2 G,,2D,2 A,,2 E,3",None,"!mp! G,,2z2 A,,2z2 D,2z3",None,"!mf! D2F2 A2F2 C2E2 A2E2 B,2D2 !f! D2D2","!mf! B,,2B,,2 G,,2G,,2 A,,2A,,2 A,,2A,,2","!mf! D,2A,2 D,5"])
s.v("STR","strings",.8,["!mp! !crescendo(! [D,F,A,]8 [D,F,B,]7 !crescendo)!","!mf! [B,,D,G,]8 [C,E,A,]5",None,"!mp! [B,,D,G,]4 [C,E,A,]4 [D,F,A,]5","!p! [D,F,B,]8 [B,,D,G,]8 [C,E,A,]4","!mp! !crescendo(! [D,F,A,]4 [C,E,A,]4 [B,,D,F,]4 [A,,D,F,]4 [G,,B,,D,]4 !crescendo)! [A,,C,E,]4","!mf! [B,,D,F,]4 [G,,B,,D,]4 [A,,C,E,]8","!mf! [D,F,A,]9"])
s.v("CEL","celli",.95,["!mf! A,4 F,4 D,4 F,3",None,None,"!mf! B,4 C4 D5","!mp! F,8 D,8 E,4","!mf! z8 D4 C4 B,4 A,4","!mf! D4 B,4 C4 E4","!mf! D4 A,5"],"melody")
s.v("BAS","basses",1.05,["!mf! D,,8 B,,,7","!mf! G,,8 A,,5",None,"!mp! G,,4 A,,4 D,,5",None,"!mf! z20 !f! D,,4","!mf! B,,,4 G,,,4 A,,,8","!mf! D,,9"])
s.v("TK","drums kit=cinematic",.13,["!mp! C,,4z7 !f! C,,4",None,"!mf! C,,4z5",None,None,"!mp! C,,4z4C,,4z4 C,,2C,,2 !f! C,,4","!mf! C,,4z4C,,4z4","!mp! C,,4z5"])
s.save("nguyen-tu")
