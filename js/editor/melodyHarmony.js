// Read arrangement-time MIDI references; no playback/mute state is changed.
export function melodyHarmonySources(sequence,pattern,{placementId=null,anchorTick=0}={}){
 const placement=sequence.arrangement.find(c=>c.id===placementId&&c.patternId===pattern.id)??sequence.arrangement.filter(c=>c.patternId===pattern.id).sort((a,b)=>a.startTick-b.startTick)[0];
 const origin=placement?.startTick??anchorTick,end=origin+pattern.lengthTicks;
 const sources=sequence.orderedChannels().filter(c=>c.channel!==pattern.channel&&!c.isDrum&&c.kind!=='audio'&&c.kind!=='comment').map(channel=>{
  const patterns=new Map(sequence.patterns.filter(p=>p.channel===channel.channel).map(p=>[p.id,p])),notes=[];
  for(const clip of sequence.arrangement){
   const p=patterns.get(clip.patternId);if(!p)continue;
   for(const n of p.notes){
    const start=Math.max(origin,clip.startTick+n.tick),finish=Math.min(end,clip.startTick+p.lengthTicks,clip.startTick+n.tick+n.dur);
    if(finish>start)notes.push({key:n.key,tick:start-origin,dur:finish-start});
   }
  }
  return {id:String(channel.channel),name:channel.name||`Channel ${channel.channel+1}`,notes};
 });
 return {origin,sources};
}

// Snap only at note starts. Silence retains the generated pitch; no invented chords.
export function harmonizeMelody(notes,reference,{minKey=0,maxKey=127}={}){
 const result=[],counts=new Map(),busyUntil=new Map();
 const events=reference.flatMap(r=>[{tick:r.tick,pc:r.key%12,delta:1},{tick:r.tick+r.dur,pc:r.key%12,delta:-1}]).sort((a,b)=>a.tick-b.tick||a.delta-b.delta);
 let eventIndex=0;
 for(const n of [...notes].sort((a,b)=>a.tick-b.tick)){
  while(eventIndex<events.length&&events[eventIndex].tick<=n.tick){const e=events[eventIndex++];counts.set(e.pc,(counts.get(e.pc)||0)+e.delta);}
  const classes=new Set([...counts].filter(([,count])=>count>0).map(([pc])=>pc));
  if(!classes.size){result.push({...n});busyUntil.set(n.key,Math.max(busyUntil.get(n.key)||0,n.tick+n.dur));continue;}
  const free=k=>(busyUntil.get(k)||0)<=n.tick;
  const keys=[];for(let k=minKey;k<=maxKey;k++)if(classes.has(k%12)&&free(k))keys.push(k);
  // A too-narrow range cannot silently violate the selected harmony.
  if(!keys.length)return [];
  const key=keys.reduce((a,b)=>Math.abs(b-n.key)<Math.abs(a-n.key)?b:a,keys[0]);
  result.push({...n,key});busyUntil.set(key,n.tick+n.dur);
 }
 return result;
}
