import pymupdf,math,struct,wave,json
from pathlib import Path
out=Path('artifacts/tab-prototype');p=pymupdf.open('/tmp/arena-coding-uploads/J_theme_variant_A.pdf')[1]
words=p.get_text('words');draw=p.get_drawings();tops=sorted(w[1]+7.95056 for w in words if w[4]=='e|')
notes=[];base=[64,59,55,50,45,40];bars_total=0
for top in tops:
 bounds=sorted(set(round(d['rect'].x0,3) for d in draw if abs(d['rect'].y0-top)<.1 and abs(d['rect'].height-52.5)<.1 and d['rect'].width<.1))
 if not bounds:continue
 # Final double bar line: its thin partner is not another measure.
 bounds=[x for i,x in enumerate(bounds) if i==0 or x-bounds[i-1]>3]
 if bounds[-1]<540:bounds.append(547.28)
 for w in words:
  if not w[4].isdigit():continue
  y=w[1]+8.59643;string=round((y-top)/10.5)
  if not 0<=string<6 or abs(y-(top+10.5*string))>.3:continue
  x=(w[0]+w[2])/2
  bi=next((i for i in range(len(bounds)-1) if bounds[i]<=x<bounds[i+1]),None)
  if bi is None:continue
  # Positions are inferred from layout, snapped to a sixteenth-note grid.
  fraction=(x-bounds[bi])/(bounds[bi+1]-bounds[bi]);step=min(15,max(0,round(fraction*16)))
  notes.append(dict(tick=(bars_total+bi)*1920+step*120,key=base[string]+int(w[4]),string=string,fret=int(w[4]),bar=bars_total+bi+1))
 bars_total+=len(bounds)-1
assert bars_total==13,bars_total
notes.sort(key=lambda n:(n['tick'],n['key']))
starts=sorted(set(n['tick'] for n in notes))
for n in notes:
 nxt=next((x for x in starts if x>n['tick']),24960);n['dur']=max(90,min(720,nxt-n['tick']))
(out/'extracted-notes.json').write_text(json.dumps(dict(bpm=98,bars=bars_total,notes=notes),indent=2))
def vlq(n):
 a=[n&127];n>>=7
 while n:a.insert(0,(n&127)|128);n>>=7
 return bytes(a)
def chunk(b):return b'MTrk'+struct.pack('>I',len(b))+b
for shift,label in [(0,'A-tab-pitch'),(5,'B-capo-plus5')]:
 events=[(0,b'\xc0\x18')]
 for n in notes:
  key=n['key']+shift;events.extend([(n['tick'],bytes([0x90,key,88])),(n['tick']+int(n['dur']*.88),bytes([0x80,key,0]))])
 events.sort(key=lambda e:(e[0],e[1][0]));track=b'';last=0
 for t,e in events:track+=vlq(t-last)+e;last=t
 track+=vlq(max(0,24960-last))+b'\xff\x2f\x00'
 meta=b'\x00\xff\x51\x03'+int(60000000/98).to_bytes(3,'big')+b'\x00\xff\x58\x04\x04\x02\x18\x08\x00\xff\x2f\x00'
 (out/(label+'.mid')).write_bytes(b'MThd'+struct.pack('>IHHH',6,1,2,480)+chunk(meta)+chunk(track))
 sr=22050;length=int((13*4*60/98+1.2)*sr);audio=[0.0]*length
 for n in notes:
  f=440*2**((n['key']+shift-69)/12);start=int(n['tick']/480*60/98*sr);sustain=n['dur']/480*60/98*.88;duration=sustain+.35
  for j in range(min(int(duration*sr),length-start)):
   t=j/sr;env=min(1,t/.004)*math.exp(-t*4)*(1 if t<sustain else math.exp(-(t-sustain)*20));v=0
   for h,amp in [(1,1),(2,.38),(3,.17),(4,.08)]:v+=amp*math.sin(2*math.pi*f*h*t)*math.exp(-t*h*.5)
   audio[start+j]+=v*env
 peak=max(abs(x) for x in audio) or 1
 with wave.open(str(out/(label+'.wav')),'wb') as w:
  w.setparams((1,2,sr,0,'NONE','not compressed'));w.writeframes(b''.join(struct.pack('<h',int(x/peak*26000)) for x in audio))
print('bars',bars_total,'notes',len(notes),'seconds',round(length/sr,2))
