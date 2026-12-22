# A-flat lydian, a slow turning glass music box: glockenspiel and harp in twos and threes, no drums. The motif Eb-F-C-Ab is the drop; each smaller ball plays it with fewer instruments.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("One drop","Ab",145,[("all",13),("size",16),("salt",14),("fresh",11),("lakes",17),("why",11),("loop",14)]);s.g=[("hook",13)]+s.g
s.v("HRP","harp",1.4,["!mf! A,EA ceA Ecd ecAE","!mf! D,A,D FAd AFd fdAF","!f! A,,E,A, CEA cea c'aec AEC","!mp! F,CF Acf cAF CFAc z","!mp! B,,F,B, DFB z5","!p! A,EA z14","!mp! D,A,D FAd fdAFD","!f! E,B,E GBe gbg eBGE z"])
s.v("GLK","glock",.6,["z6 !mp! e'2 f'2 c'2 z","!mp! e'3 z3 f'3 z4","!f! e'2 f'2 c''2 a'2 e'4 z4","z6 !mp! c'2 a2 f2 z2","!mp! e'2 f'2 c'2 a2 z3","!p! e'3 f'3 c'3 a4 z4","z11","!mf! e'2 f'2 c''3 a'3 z4"],"melody")
s.v("PNO","piano",.8,["!p! [A,,E,]13","!p! [D,,A,,]13","!mf! [A,,,A,,]16","!p! [F,,C,]14","!p! [B,,,F,,]11","z17","!p! [D,,A,,]11","!mf! [E,,,E,,]14"])
s.v("STR","strings",.75,["!pp! [CEA]13","!p! !crescendo(! [DFA]13 !crescendo)!","!f! [CEA]8 [CEAc]8","!mp! [CFA]14","!p! [B,DF]11","!pp! [CE]17","!p! !crescendo(! [DFA]11 !crescendo)!","!mf! [EGB]8 [DEGB]6"])
s.v("VLN","violins",.7,["z13","!p! !crescendo(! a7 d'6 !crescendo)!","!f! [ee']8 [cc']8","!mp! c'8 a6","!p! f11","z17","!p! !crescendo(! f6 a5 !crescendo)!","!mf! [gb]7 [eg]7"],"melody")
s.v("VLA","celli",.8,["!p! A,13","!p! D,6 F,7","!mf! E,8 A,8","!mp! F,14","!p! D,11","!p! E,4 F,4 C,4 A,,5","!mp! D,11","!mf! E,14"])
s.v("BAS","basses",.8,["!p! A,,13","!mp! D,,13","!f! A,,,16","!mp! F,,14","!p! B,,,11",None,"!mp! D,,11","!mf! E,,14"])
s.v("PZ","pizz",1.2,[None,"!p! D,3D,3D,3D,3 z","!mf! A,,4A,4E,4A,4","!mp! F,3F,3F,3F,3 z2","!p! B,,3B,,3 z5","!p! z13 E,2 z2","!mp! D,3D,3 D,2D,2 z","!mf! E,3E,3E,3 z5"])
s.save("giot-nuoc")
