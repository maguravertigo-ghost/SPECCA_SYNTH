// Local, deliberately conservative reconstruction helpers. Times are seconds.
export function stereoSamples(buffer,mode='mid'){
 const l=buffer.getChannelData(0),r=buffer.getChannelData(Math.min(1,buffer.numberOfChannels-1)),out=new Float32Array(l.length);
 for(let i=0;i<out.length;i++)out[i]=mode==='left'?l[i]:mode==='right'?r[i]:mode==='side'?(l[i]-r[i])*.5:(l[i]+r[i])*.5;
 return out;
}
export function midiCandidates(sequence,{includeDrums=false}={}){
 const patterns=new Map(sequence.patterns.map(p=>[p.id,p]));const out=[];
 for(const clip of sequence.arrangement){const p=patterns.get(clip.patternId);if(!p||(!includeDrums&&sequence.channels.find(c=>c.channel===p.channel)?.isDrum))continue;
  for(const n of p.notes){const start=sequence.ticksToSeconds(clip.startTick+n.tick),end=sequence.ticksToSeconds(clip.startTick+n.tick+n.dur);out.push({key:n.key,start,duration:Math.max(.02,end-start),velocity:n.vel??90,source:'MIDI',kind:sequence.channels.find(c=>c.channel===p.channel)?.isDrum?'drum':'melody',accepted:true});}
 }return out.sort((a,b)=>a.start-b.start||a.key-b.key);
}
const roots={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
export function chordCandidates(text,bpm=98,beats=4){
 if(!(bpm>0)||!(beats>0))throw new Error('Invalid tempo / beats');
 const result=[];let index=0;
 for(const line of text.split(/\n/)){
  // A line must contain chords only: section names, BPM and repeat labels are not silently parsed.
  const tokens=line.replace(/[|,;]/g,' ').trim().split(/\s+/).filter(Boolean);if(!tokens.length)continue;
  const parsed=tokens.map(t=>/^([A-G])([#b]?)(maj7|m7|7|m|sus4|dim)?$/.exec(t));
  if(parsed.some(x=>!x))continue;
  for(const m of parsed){const root=48+roots[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0),quality=m[3]||'',intervals=quality==='dim'?[0,3,6]:quality==='sus4'?[0,5,7]:quality==='maj7'?[0,4,7,11]:quality==='m7'?[0,3,7,10]:quality==='7'?[0,4,7,10]:quality==='m'?[0,3,7]:[0,4,7];
   for(const d of intervals)result.push({key:root+d,start:index*beats*60/bpm,duration:beats*60/bpm*.9,velocity:75,source:'Chord '+m[0],accepted:true});index++;
  }
 }if(!result.length)throw new Error('No chord-only lines found / Нет строк с аккордами');return result;
}
export function tabCandidates(pages,{bpm=98,beats=4,capo=0,durationMode='gap'}={}){
 if(!Number.isFinite(bpm)||bpm<=0||!Number.isFinite(beats)||beats<=0||!Number.isInteger(capo)||capo<0||capo>12)throw new Error('Invalid tab timing / capo');
 const out=[];let bars=0;
 for(const [pageIndex,page] of pages.entries()){const items=page.items,rows=items.filter(i=>i.text.trim()==='e|').sort((a,b)=>a.y-b.y);
  for(const [rowIndex,row] of rows.entries()){const spacing=items.filter(i=>i.text.trim()==='B|'&&i.y>row.y&&i.y-row.y<25).sort((a,b)=>a.y-b.y)[0]?.y-row.y||10.5;const cutoff=(row.height||12)*.75;const labels=items.filter(i=>/^\d+$/.test(i.text)&&i.height<cutoff&&Math.abs(i.y-row.y)<13&&i.x>row.x+8).sort((a,b)=>a.x-b.x);
   if(!labels.length)continue;const boundaries=labels.map(i=>i.x-1.5);boundaries.push(page.width-50.2);
   const frets=items.filter(i=>/^\d+$/.test(i.text)&&i.height>=cutoff&&i.x>boundaries[0]&&i.y>=row.y-3&&i.y<=row.y+spacing*5+3);
   for(const item of frets){const string=Math.round((item.y-row.y)/spacing);if(string<0||string>5||Math.abs(item.y-row.y-string*spacing)>2)continue;
    const x=item.x+item.width/2,bar=boundaries.findIndex((a,i)=>i<boundaries.length-1&&x>=a&&x<boundaries[i+1]);if(bar<0)continue;
    const slot=Math.max(0,Math.min(15,Math.round((x-boundaries[bar])/(boundaries[bar+1]-boundaries[bar])*16)));
    out.push({key:[64,59,55,50,45,40][string]+Number(item.text)+capo,start:(bars+bar+slot/16)*beats*60/bpm,duration:beats*60/bpm/4*.85,velocity:85,source:'Jam tab (estimated rhythm)',origin:{page:pageIndex+1,row:rowIndex+1,bar:Number(labels[bar]?.text)||bars+bar+1,string:string+1,fret:Number(item.text),timing:'estimated 1/16; duration assumed'},accepted:true});
   }bars+=labels.length;
  }
 }if(!out.length)throw new Error('No supported Jam tablature found. Image / staff PDFs need manual transcription. / Табулатура не найдена.');
 const sorted=out.filter(n=>n.key>=0&&n.key<=127).sort((a,b)=>a.start-b.start||a.key-b.key);
 if(durationMode==='gap'){const starts=[...new Set(sorted.map(n=>n.start))],next=new Map(starts.map((t,i)=>[t,starts[i+1]??t+60/bpm]));for(const n of sorted){n.duration=Math.max(.02,Math.min(2*60/bpm,next.get(n.start)-n.start)*.85);n.origin.timing='estimated 1/16; duration from next onset (max 2 beats)';}}
 return sorted;
}
export function refineAttacks(notes,samples,rate,{offset=0,radius=.08}={}){
 // Compare positive local RMS rises near the expected attack; never quantize or change pitch.
 return notes.map(n=>{const expected=n.start+offset;if(expected<0||expected>=samples.length/rate)return {...n};let best=0,at=expected;
  const energy=t=>{let sum=0,count=0;for(let i=Math.max(0,Math.floor(t*rate));i<Math.min(samples.length,Math.floor((t+.008)*rate));i++){sum+=samples[i]*samples[i];count++;}return Math.sqrt(sum/Math.max(1,count));};
  for(let t=Math.max(.01,expected-radius);t<Math.min(samples.length/rate-.01,expected+radius);t+=.004){const rise=energy(t)-energy(t-.01),weighted=rise*(1-.35*Math.abs(t-expected)/radius);if(weighted>best){best=weighted;at=t;}}
  const delta=best>.002?at-expected:0;return {...n,start:Math.max(0,n.start+delta),attackShift:delta};
 });
}
