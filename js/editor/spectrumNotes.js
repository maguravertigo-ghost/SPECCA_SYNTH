// Dominant-pitch extraction from the same pre-colour, 0..255 / -60..0 dB data as Ghost.
export function spectrumNotes(frames,{lengthTicks,threshold=65,releaseMargin=0,minTicks=60,gapTicks=30,minKey=36,maxKey=96,mode='mono',maxVoices=6,harmonicDb=12}={}){
    if(mode==='poly')return polyphonicSpectrumNotes(frames,{lengthTicks,threshold,releaseMargin,minTicks,gapTicks,minKey,maxKey,maxVoices,harmonicDb});
    const notes=[];const cutoff=Math.max(1,Math.min(100,threshold))*2.55;
    for(const frame of frames){
        const {pixels,startTick,endTick}=frame,columns=pixels.length/128,step=(endTick-startTick)/columns;
        let active=null;
        const flush=()=>{if(active&&Math.min(lengthTicks,active.end)-active.tick>=minTicks)notes.push({key:active.key,tick:Math.max(0,Math.round(active.tick)),dur:Math.max(1,Math.round(Math.min(lengthTicks,active.end)-active.tick)),vel:Math.max(30,Math.min(127,Math.round(active.peak/255*127)))});active=null;};
        for(let x=0;x<columns;x++){
            let key=-1,peak=cutoff;
            if(active){const value=pixels[x*128+active.key],release=Math.max(0,cutoff-Math.max(0,releaseMargin)*2.55);
                if(value>0&&value>=release&&value>=(pixels[x*128+active.key-1]??0)&&value>=(pixels[x*128+active.key+1]??0)){key=active.key;peak=value;}}

            for(let k=Math.max(0,minKey);k<=Math.min(127,maxKey);k++){
                const v=pixels[x*128+k];
                if(v>=cutoff&&v>=peak&&v>=(pixels[x*128+k-1]??0)&&v>(pixels[x*128+k+1]??0)){key=k;peak=v;}
            }
            const tick=startTick+x*step,end=tick+step;
            if(key<0){if(active&&tick-active.end>gapTicks)flush();continue;}
            if(active&&active.key===key&&tick-active.end<=gapTicks+step*.01){active.end=end;active.peak=Math.max(active.peak,peak);}
            else{flush();active={key,tick,end,peak};}
        }
        flush();
    }
    return notes.filter(n=>n.tick<lengthTicks&&n.dur>0).sort((a,b)=>a.tick-b.tick||a.key-b.key);
}

// Track independent pitch ridges over time, rather than one winner per column.
function polyphonicSpectrumNotes(frames,{lengthTicks,threshold,releaseMargin,minTicks,gapTicks,minKey,maxKey,maxVoices,harmonicDb}){
 const notes=[],cutoff=Math.max(1,Math.min(100,threshold))*2.55,release=Math.max(0,cutoff-Math.max(0,releaseMargin)*2.55);
 const voices=Math.max(1,Math.min(16,Math.round(maxVoices)||6)),margin=Math.max(0,Math.min(30,harmonicDb))*255/60;
 for(const {pixels,startTick,endTick} of frames){
  const columns=pixels.length/128,step=(endTick-startTick)/columns,active=new Map();
  const flush=key=>{const n=active.get(key);if(!n)return;const start=Math.max(0,Math.round(n.tick)),end=Math.min(lengthTicks,Math.round(n.end));if(end-start>=minTicks&&end>start)notes.push({key,tick:start,dur:end-start,vel:Math.max(30,Math.min(127,Math.round(n.peak/255*127)))});active.delete(key);};
  for(let x=0;x<columns;x++){
   const tick=startTick+x*step,candidates=[];
   for(let key=Math.max(0,minKey);key<=Math.min(127,maxKey);key++){
    const value=pixels[x*128+key],limit=active.has(key)?release:cutoff;
    if(value>0&&value>=limit&&value>=(key?pixels[x*128+key-1]:0)&&value>(key<127?pixels[x*128+key+1]:0))candidates.push({key,value});
   }
   const filtered=[];
   for(const c of candidates){
    const overtone=margin>0&&filtered.some(low=>low.value>=c.value+margin&&[2,3,4,5,6].some(h=>Math.abs(c.key-low.key-12*Math.log2(h))<.45));
    if(!overtone)filtered.push(c);
   }
   const chosen=filtered.sort((a,b)=>b.value-a.value||a.key-b.key).slice(0,voices),keys=new Set(chosen.map(c=>c.key));
   for(const [key,n] of active)if(!keys.has(key)&&tick-n.end>gapTicks+step*.01)flush(key);
   for(const {key,value} of chosen){
    let n=active.get(key);if(n&&tick-n.end>gapTicks+step*.01){flush(key);n=null;}
    if(n){n.end=tick+step;n.peak=Math.max(n.peak,value);}else active.set(key,{tick,end:tick+step,peak:value});
   }
  }
  for(const key of [...active.keys()])flush(key);
 }
 // Overlapping WAV clips can report the same ridge: union equal-pitch overlapping runs.
 const merged=[];
 for(const n of notes.sort((a,b)=>a.key-b.key||a.tick-b.tick)){
  const last=merged.at(-1);if(last&&last.key===n.key&&n.tick<last.tick+last.dur){last.dur=Math.max(last.tick+last.dur,n.tick+n.dur)-last.tick;last.vel=Math.max(last.vel,n.vel);}else merged.push(n);
 }
 return merged.sort((a,b)=>a.tick-b.tick||a.key-b.key);
}
