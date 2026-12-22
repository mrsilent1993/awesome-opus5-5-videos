import sys,json
sys.path.insert(0,"/root/.claude/skills/video-explainer/scripts")
import narrate
w=narrate.align_words("audio/voice.wav")
json.dump(w,open("audio/words.json","w"))
print(" ".join(f"{x.get('text',x.get('word'))}@{x['start']:.2f}" for x in w))
