# gio.py <film>...: line windows and word@time, one line per caption line
import json,sys
for f in sys.argv[1:]:
    T=json.load(open(f+"/timing.json"));W=json.load(open(f+"/audio/script-words.json"));print("##",f,T["duration"])
    for l in T["lines"]: print(l["id"],round(l["start"],2),round(l["end"],2),"|"," ".join(f'{w.get("text",w.get("word"))}@{w["start"]:.2f}' for w in W if w["line"]==l["id"]))
