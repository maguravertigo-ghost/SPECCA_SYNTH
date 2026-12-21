import {LOCAL_SCALES,seededRandom} from './localMelody.js';

// Transform a snapshot, never mutate the project. Preserve polyphony in pitch modes.
export function developMelody({sourceNotes=[],lengthTicks,ticksPerBar,task='variation',seed='1',take=0,variation=30,tonic=0,mode='major',minKey=60,maxKey=84,resolution=8}={}){
 if(!Number.isSafeInteger(lengthTicks)||lengthTicks<1||!Number.isFinite(ticksPerBar)||ticksPerBar<1||lengthTicks/ticksPerBar>1024||!Number.isInteger(minKey)||!Number.isInteger(maxKey)||minKey<0||maxKey>127||minKey>maxKey)return [];
 const source=sourceNotes.filter(n=>Number.isInteger(n.key)&&n.key>=0&&n.key<=127&&Number.isInteger(n.tick)&&n.tick>=0&&n.tick<lengthTicks&&Number.isInteger(n.dur)&&n.dur>0).map(n=>({key:n.key,tick:n.tick,dur:Math.min(n.dur,lengthTicks-n.tick),vel:Math.max(1,Math.min(127,Math.round(n.vel||80)))})).sort((a,b)=>a.tick-b.tick||a.key-b.key);
 if(!source.length)return [];
 const random=seededRandom(`${seed}:${take}:develop:${task}`),amount=Math.max(0,Math.min(100,variation))/100;
 const scale=LOCAL_SCALES[mode]??LOCAL_SCALES.major,root=((tonic%12)+12)%12;
 const keys=Array.from({length:maxKey-minKey+1},(_,i)=>minKey+i).filter(k=>scale.includes((k-root+12)%12));
 const nearest=key=>keys.reduce((a,b)=>Math.abs(b-key)<Math.abs(a-key)?b:a,keys[0]);
 const changedPitch=key=>{const index=keys.indexOf(nearest(key)),delta=(random()<.5?-1:1)*(1+Math.floor(random()*(task==='variation'?1:3)));return keys[Math.max(0,Math.min(keys.length-1,index+delta))];};
 if(task!=='rhythm'&&!keys.length)return [];
 if(task==='continue'){
  const start=Math.max(...source.map(n=>n.tick+n.dur));
  if(start>=lengthTicks)return [];
  const template=developMelody({sourceNotes:source,lengthTicks,ticksPerBar,task:'variation',seed,take,variation,tonic,mode,minKey,maxKey});
  if(!template.length)return [];
  const origin=source[0].tick,span=start-origin,extra=[];
  for(let base=start;base<lengthTicks;base+=span){for(const n of template){const tick=base+n.tick-origin;if(tick>=lengthTicks)break;extra.push({...n,tick,dur:Math.min(n.dur,lengthTicks-tick),key:n.key});}}
  return [...source,...extra];
 }
 if(amount===0&&['rhythm','pitch','variation','answer'].includes(task))return source;
 if(task==='rhythm'){
  // Group simultaneous notes: move chords together without changing pitch/velocity/order.
  const groups=[];for(const n of source){if(groups.at(-1)?.[0].tick===n.tick)groups.at(-1).push(n);else groups.push([n]);}
  const step=Math.max(1,Math.round(ticksPerBar/([4,8,16].includes(Number(resolution))?Number(resolution):8)));
  const starts=[];let previous=-1;
  for(let i=0;i<groups.length;i++){
   const original=groups[i][0].tick,room=lengthTicks-(groups.length-i);
   const offset=random()<amount?(random()<.5?-step:step):0;
   const tick=Math.max(previous+1,Math.min(room,original+offset));starts.push(tick);previous=tick;
  }
  if(groups.length>lengthTicks)return [];
  return groups.flatMap((group,i)=>group.map(n=>({...n,tick:starts[i],dur:Math.max(1,Math.min(n.dur,(starts[i+1]??lengthTicks)-starts[i]))})));
 }
 if(!['pitch','variation','answer'].includes(task))return [];
 const center=source[0].key;
 const result=[];
 for(const n of source){
  let key=random()<amount?(task==='answer'?nearest(2*center-n.key):changedPitch(n.key)):n.key;
  const free=k=>!result.some(other=>other.key===k&&other.tick<n.tick+n.dur&&n.tick<other.tick+other.dur);
  if(!free(key)){
   const available=keys.filter(free);if(!available.length)return [];
   key=available.reduce((a,b)=>Math.abs(b-key)<Math.abs(a-key)?b:a,available[0]);
  }
  result.push({...n,key});
 }
 return result;
}
