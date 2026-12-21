import {validateLayers} from './reconstructionLayers.js';
import {Sequence} from './sequence.js';
export const RECON_ROLES=['original','bass','melody','vocal','drums','other'];
export const DRUM_CHOICES=[[36,'Kick'],[38,'Snare'],[42,'Closed hat'],[46,'Open hat'],[45,'Low tom'],[48,'High tom'],[49,'Crash'],[51,'Ride'],[39,'Clap']];
export function invalidateEvidence(notes){return notes.map(n=>{const copy={...n};delete copy.evidence;return copy;});}
export function noteColor(n){if(!n.accepted)return '#777';return {high:'#63df8c',medium:'#ffd166',low:'#ed817e'}[n.evidence?.level]??'#77d9e8';}
export function validateReconSession(data){
 if(data?.format!=='SPECCA_RECONSTRUCTION'||![1,2,3].includes(data.version)||!Array.isArray(data.notes)||data.notes.length>20000)throw new Error('Invalid reconstruction session');
 const finite=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
 const notes=data.notes.map(n=>{
  if(!n||!Number.isInteger(n.key)||!finite(n.key,0,127)||!finite(n.start,0,86400)||!finite(n.duration,.001,7200)||!finite(n.velocity,1,127)||typeof n.accepted!=='boolean'||typeof n.source!=='string')throw new Error('Invalid candidate');
  const copy={key:n.key,start:n.start,duration:n.duration,velocity:n.velocity,accepted:n.accepted,source:n.source.slice(0,250),kind:n.kind==='drum'?'drum':'melody',confirmed:n.confirmed===true};
  if(typeof n.layerId==='string')copy.layerId=n.layerId.slice(0,100);
  if(['low','mid','high'].includes(n.band))copy.band=n.band;
  if(n.origin&&typeof n.origin==='object')copy.origin=Object.fromEntries(Object.entries(n.origin).filter(([k,v])=>['file','page','row','bar','string','fret','timing'].includes(k)&&(typeof v==='string'||Number.isFinite(v))).map(([k,v])=>[k,typeof v==='string'?v.slice(0,200):v]));
  // Scores are deliberately not restored: WAV contents must be relinked and reassessed.
  return copy;
 });
 const input=data.version===1?(data.reference?[{id:'legacy',name:String(data.reference),role:'other',offset:0,volume:70,muted:false,solo:false,stereo:'mid'}]:[]):data.references??[];
 if(!Array.isArray(input)||input.length>12)throw new Error('Maximum 12 references');
 const ids=new Set();const references=input.map((r,i)=>{
  if(!r||typeof r.name!=='string'||!finite(r.offset??0,-3600,3600)||!finite(r.volume??70,0,100))throw new Error('Invalid reference');
  const id=typeof r.id==='string'?r.id.slice(0,100):'reference-'+i;if(ids.has(id))throw new Error('Duplicate reference ID');ids.add(id);
  return {id,name:r.name.slice(0,250),size:finite(r.size,0,100*1024*1024)?r.size:0,duration:finite(r.duration,0,1800)?r.duration:0,role:RECON_ROLES.includes(r.role)?r.role:'other',offset:r.offset??0,volume:r.volume??70,muted:!!r.muted,solo:!!r.solo,stereo:['mid','left','right','side'].includes(r.stereo)?r.stereo:'mid'};
 });
 const ranges={bpm:[20,300],beats:[1,12],capo:[0,12],start:[0,86400],length:[1,60],offset:[-3600,3600],chordbeats:[.25,16],sensitivity:[.5,4],kick:[0,127],snare:[0,127],hat:[0,127],volume:[0,100]};
 const settings={};for(const [key,[lo,hi]] of Object.entries(ranges)){const v=Number(data.settings?.[key]);if(data.settings?.[key]!=null){if(!finite(v,lo,hi))throw new Error('Invalid setting: '+key);settings[key]=v;}}
 for(const [key,choices] of Object.entries({'pdf-duration':['gap','fixed'],'import-mode':['replace','append'],filter:['all','high','medium','low','unknown','confirmed','drum'],listen:['both','wav','notes']}))if(choices.includes(data.settings?.[key]))settings[key]=data.settings[key];
 if(['mid','left','right','side'].includes(data.settings?.stereo))settings.stereo=data.settings.stereo;
 return {notes,references,settings,layers:validateLayers(data.layers),active:references.some(r=>r.id===data.active)?data.active:references[0]?.id??null};
}
export function reconstructionSequence(notes,{tempo=120,timeDivision=480,toTick=s=>s*tempo/60*timeDivision,name='Reconstruction'}={}){
 const seq=new Sequence({tempo,timeDivision,channels:[]});
 for(const kind of ['melody','drum']){
  const group=notes.filter(n=>(n.kind==='drum'?'drum':'melody')===kind);if(!group.length)continue;
  const lane=kind==='drum'?9:0;seq.channels.push({channel:lane,name:name+' · '+kind,program:0,isDrum:kind==='drum',volume:100,pan:64});const pat=seq.createChannelPattern(lane);pat.name=name+' · review';let end=1;
  for(const n of group){const tick=Math.round(toTick(n.start)),last=Math.round(toTick(n.start+n.duration));if(!Number.isFinite(tick)||tick<0||!Number.isFinite(last)||!Number.isInteger(n.key)||n.key<0||n.key>127)throw new Error('Invalid MIDI candidate');const dur=Math.max(1,last-tick);seq.addNote(pat.id,{key:n.key,tick,dur,vel:n.velocity,track:lane});end=Math.max(end,tick+dur);}
  pat.lengthTicks=Math.ceil(end/(timeDivision*4))*timeDivision*4;seq.placePattern(pat.id,0);
 }return seq;
}
export function assessCandidates(notes,spectrum,{offset=0,start=0,reference='WAV',referenceId=''}={}){
 return notes.map(n=>{
  const t=n.start+offset-start;if(n.kind==='drum'||n.key<24||n.key>108||t<0||t>=spectrum.frames*spectrum.hop)return {...n};
  const frames=[];for(let f=Math.max(0,Math.floor(t/spectrum.hop));f<=Math.min(spectrum.frames-1,Math.ceil((t+Math.min(n.duration,.15))/spectrum.hop));f++)frames.push(f);
  const energy=key=>Math.max(0,...frames.map(f=>spectrum.values[f*128+key]??0));const e=energy(n.key),relative=e/Math.max(1e-9,spectrum.max),lower=Math.max(...[12,19,24].filter(d=>n.key>=d).map(d=>energy(n.key-d)),0),harmonic=lower>e*1.8;
  const level=relative<.025?'low':harmonic||relative<.16?'medium':'high';
  return {...n,evidence:{level,reference,referenceId,reason:relative<.025?'Weak energy at candidate pitch / Слабая энергия высоты':harmonic?'Possible harmonic of lower pitch / Возможен обертон':relative<.16?'Pitch energy is ambiguous / Неоднозначная энергия высоты':'Pitch energy supports candidate, not proof / Высота поддержана, не доказана'}};
 });
}
export function detectDrumAttacks(samples,rate,{sensitivity=1.5,start=0,offset=0,mapping={low:36,mid:38,high:42},reference='WAV'}={}){
 const hop=Math.max(1,Math.round(rate*.005)),frames=Math.ceil(samples.length/hop),bands=Array.from({length:3},()=>new Float32Array(frames));let low=0,upper=0;
 const a=1-Math.exp(-2*Math.PI*180/rate),b=1-Math.exp(-2*Math.PI*1800/rate);
 for(let i=0;i<samples.length;i++){const x=samples[i];low+=a*(x-low);upper+=b*(x-upper);const f=Math.floor(i/hop);bands[0][f]+=low*low;bands[1][f]+=(upper-low)**2;bands[2][f]+=(x-upper)**2;}
 const out=[];
 for(const band of bands)for(let i=0;i<frames;i++)band[i]=Math.sqrt(band[i]/hop);
 bands.forEach((band,index)=>{const max=Math.max(0,...band);if(max<.004)return;let last=-100;
  for(let f=1;f<frames-1;f++){
   const previous=Math.max(0,f-8);let mean=0;for(let j=previous;j<f;j++)mean+=band[j];mean/=Math.max(1,f-previous);
   const rise=band[f]-band[f-1],nextRise=band[f+1]-band[f];
   if(f-last<8||rise<Math.max(.002,max*.055)*sensitivity||rise<nextRise||band[f]<mean*(1+.3*sensitivity)||band[f]<max*.08)continue;
   const competing=Math.max(...bands.filter((_,i)=>i!==index).map(b=>Math.max(b[f],b[f+1]??0)));
   if(band[f]<competing*[.2,.85,.1][index])continue; // suppress weak cross-band leakage; retain strong overlaps
   last=f;const globalTime=start+f*hop/rate,local=globalTime-offset;if(local<0)continue;
   const label=['low','mid','high'][index];out.push({key:mapping[label]??[36,38,42][index],start:local,duration:index===2?.09:.15,velocity:Math.max(25,Math.min(120,Math.round(110*band[f]/max))),kind:'drum',source:'Drum attack · '+label,accepted:true,confirmed:false,origin:{file:reference,timing:'energy onset / instrument is a hypothesis'},band:label});
  }
 });return out.sort((a,b)=>a.start-b.start||a.key-b.key);
}
