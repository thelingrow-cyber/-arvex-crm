import json,sys,urllib.request,uuid,subprocess
k=subprocess.run(["powershell","-NoProfile","-c","[Environment]::GetEnvironmentVariable('GROQ_API_KEY','User')"],capture_output=True,text=True).stdout.strip()
f,out=sys.argv[1],sys.argv[2]
b=uuid.uuid4().hex; d=open(f,"rb").read()
body=b"".join([f"--{b}\r\nContent-Disposition: form-data; name=\"{n}\"\r\n\r\n{v}\r\n".encode() for n,v in [("model","whisper-large-v3"),("language","pt"),("response_format","verbose_json"),("timestamp_granularities[]","word")]])
body+=f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"a.wav\"\r\nContent-Type: audio/wav\r\n\r\n".encode()+d+f"\r\n--{b}--\r\n".encode()
r=urllib.request.Request("https://api.groq.com/openai/v1/audio/transcriptions",data=body,headers={"Authorization":"Bearer "+k,"Content-Type":"multipart/form-data; boundary="+b,"User-Agent":"curl/8.4.0"})
j=json.load(urllib.request.urlopen(r,timeout=300))
json.dump(j,open(out,"w",encoding="utf-8"),ensure_ascii=False,indent=1)
print(" ".join(f"{w['word'].strip()}[{w['start']:.2f}-{w['end']:.2f}]" for w in j["words"]))
