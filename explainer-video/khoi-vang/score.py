# B flat major, 133: the gold is the glockenspiel and harp; coins patter down in eighths, melt into one chord, and the weight of it is horns and basses.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("One gold cube","Bb",133,[("hook",13),("all",15),("cube",13),("size",15),("mass",22),("jew",9),("you",19),("loop",16)])
s.v("GLK","glock",.62,["!mf! z4 f''2 d''2 b'2 c''3","!mf! b''f''d''b' a''f''c''a' g''d''b'g' f''3","!mp! e''c''a'f' z6 b''3","!mp! z2 d''2 z2 f''2 z2 e''2 c''3",None,"!mp! d''2 f''2 e''2 c''3","!mp! d''2 z2 c''2 z2 b'2 z2 d''2 z5","!mf! d''2 f''2 e''2 c''2 b'2 d''2 c''2 z2"])
s.v("HRP","harp",1.0,["!mf! B,2F2 B2d2 F2 A3","!mf! B,FBd A,FAc G,DGB F,3","!mp! C,G,CE F,A,C z6","!mp! B,2F2 G,2D2 E,2B,2 F,3","!mf! G,,2D,2 G,2B,2 E,,2B,,2 E,2G,2 F,,2C,2 F,2","!mp! B,2F2 C2 F3","!mp! B,2F2 A,2F2 G,2D2 E,2B,2 F,3","!mf! B,2F2 A,2F2 B,2F2 B,2 z2"])
s.v("PZ","pizz",1.3,["!mp! B,,2z2 B,,2z2 F,,2z3","!mf! B,,2z2 A,,2z2 G,,2z2 F,,3","!mp! C,2z2 F,,2z7","!mp! B,,2z2 G,,2z2 E,,2z2 F,,3",None,"!mp! B,,2z2C,2F,,3","!mp! B,,2z2 A,,2z2 G,,2z2 E,,2z2 F,,3","!mf! B,,2z2 F,,2z2 B,,2z2 B,,2z2"])
s.v("HN","horns",.85,[None,None,"!mp! z6 [F,B,D]7","!mp! [B,D]4 [G,B,]4 [E,G,]4 [F,A,]3","!f! [G,B,D]8 [E,G,B,]8 [F,A,C]6",None,None,"!mp! [F,B,D]8 [F,B,D]8"],"melody")
s.v("STR","strings",.8,["!mp! [B,DF]8 [A,CF]5","!mp! !crescendo(! [B,DF]4 [A,CF]4 [G,B,D]4 [F,A,C]3 !crescendo)!","!mf! [E,G,C]4 [F,A,C]2 [B,DF]7","!mp! [B,DF]4 [G,B,D]4 [E,G,B,]4 [F,A,C]3","!f! [G,B,D]8 [E,G,B,]8 [F,A,C]6","!mp! [B,DF]4 [C,E,G,]2 [F,A,C]3","!p! [B,DF]4 [A,CF]4 [G,B,D]4 [E,G,B,]4 [F,A,C]3","!mp! [B,DF]4 [A,CF]4 [B,DF]8"])
s.v("BAS","basses",1.05,["!mp! B,,,8 F,,5",None,"z6 !f! B,,,7","!mp! B,,,4 G,,4 E,,4 F,,3","!f! G,,,8 E,,8 F,,6",None,None,"!mf! B,,,4 F,,4 B,,,8"])
s.v("TK","drums kit=cinematic",.14,["!mf! C,,4z9",None,"z6 !f! C,,4 z3","!mp! C,,4z4C,,4z3","!f! C,,4z4C,,4z4C,,4z2",None,None,"!mf! C,,4z4C,,4z4"])
s.save("khoi-vang")
