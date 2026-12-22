# E minor. The bass only ever goes down: E D C B A F# B, one step per stop. Falling B-G-E = one storey. Marimba ticks the floors.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("Thirteen towers down","Em",141,[("hit",19),("one",15),("two",8),("five",11),("eight",15),("eleven",11),("thirteen",10),("gap",13),("loop",9)])
s.v("MAR","marimba",.85,["!p! EBeB EBeB EBeB EBeB eBG","!mf! EBGB EBGB EBGB EBG","!p! DAFA DAFA","CGEG CGEG CGE","B,^F^DF B,F^DF B,F^DF B,F^D","!f! A,ECE AECE A,EC","!mf! ^F,CA,C z6","!p! B,^FB,F B,FB,F B,F^DF B","!mf! EBGB eBGB e"])
s.v("PNO","piano",1,["!mf! z3 B,EG B2 e4 z2 B2 G2 E","!f! [E,,E,]6 !mp! B2 G2 E2 z3","!mf! [D,,D,]3 !mp! A2 F2 D","!mf! [C,,C,]4 !mp! G2 E2 C2 z","!mf! [B,,,B,,]5 !mp! ^F2 ^D2 B,2 z4","!f! [A,,,A,,]3 A,CE A2 c2 e","!ff! [^F,,,^F,,]6 !p! C2 A,2","!mp! [B,,,B,,]4 !p! B2 ^F2 ^D2 B,2 z","!mf! [E,,E,]3 EGB e3"])
s.v("VLN","violins",.8,["!p! B8 !crescendo(! g8 !crescendo)! f3","!mf! g8 f3 e4","!p! f8","e8 !crescendo(! g3 !crescendo)!","!p! ^d8 !crescendo(! f7 !crescendo)!","!f! [Aa]6 [cc']5","!mf! c10","!p! ^d8 !crescendo(! f5 !crescendo)!","!f! [Gg]4 [Bb]5"],"melody")
s.v("STR","strings",.7,["!p! [G,B,E]8 [G,B,E]11","!mf! [G,B,E]8 [G,B,E]7","!p! [F,A,D]8","[E,G,C]11","!crescendo(! [^F,B,^D]15 !crescendo)!","!f! [E,A,C]11","!mf! [E,A,C]10","!p! [^F,B,^D]8 [A,B,^D]5","!mf! [G,B,E]9"])
s.v("BAS","basses",1,["!mf! E,,8 E,,11","!f! E,,15","!mf! D,,8","C,,11","B,,,15","!f! A,,11","^F,,10","!mf! B,,,13","!f! E,,9"])
s.v("HRN","horn",.6,[None,"!mp! [E,B,]8 z7",None,None,None,"!mf! [A,E]8 [CE]3",None,None,"!mf! [E,B,]4 [G,E]5"])
s.v("TK","drums kit=cinematic",.14,["z14 !p! C,,C,,C,,C,,C,,","!f! C,,4 z11","!mf! C,,4 z4","C,,4 z7","C,,4 z7 !p! C,,2 C,,2","!f! C,,3 C,, C,,2 C,,2 C,,2 C,,","C,,3 C,,3 z4","!mf! C,,4 z5 !p! C,,C,,C,,C,,","!f! C,,4 z5"])
s.save("burj-day-bien")
