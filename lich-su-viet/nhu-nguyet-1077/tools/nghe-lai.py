"""transcribe out/voice.wav, to compare with loi-doc.json"""
import json,base64,urllib.request,os,subprocess,sys
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');f=sys.argv[1] if len(sys.argv)>1 else 'out/voice.wav'
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-vn','-ac','1','-b:a','64k','out/v.mp3'])
b=json.dumps({"contents":[{"parts":[{"text":"Chép lại nguyên văn từng câu nghe được trong audio này, kèm mốc bắt đầu và kết thúc (giây). Ghi chú từ nào đọc sai hoặc không rõ."},{"inlineData":{"mimeType":"audio/mp3","data":base64.b64encode(open('out/v.mp3','rb').read()).decode()}}]}]}).encode()
d=json.load(urllib.request.urlopen(urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",b,{'content-type':'application/json','x-goog-api-key':os.environ.get('GEMINI_API_KEY','x')}),timeout=100));print(d['candidates'][0]['content']['parts'][0]['text'])
