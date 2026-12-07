export const SPECTRUM_SETTINGS=['spectrumMode','spectrumVoices','harmonicDb','spectrumHop','spectrumFFT','threshold','releaseMargin','minMs','gapMs','minKey','maxKey'];
const bounds={spectrumVoices:[1,16],harmonicDb:[0,30],threshold:[1,100],releaseMargin:[0,40],minMs:[10,2000],gapMs:[0,500],minKey:[0,127],maxKey:[0,127]};
export function validateSpectrumSettings(value){
 const settings={};for(const name of SPECTRUM_SETTINGS){const v=value?.[name];if(name==='spectrumMode'){if(!['mono','poly'].includes(v))throw new Error('Invalid spectrum mode');settings[name]=v;}else if(name==='spectrumHop'||name==='spectrumFFT'){const n=Number(v);if(!(name==='spectrumHop'?[20,40,80,160]:[2048,4096,8192]).includes(n))throw new Error('Invalid FFT/hop');settings[name]=String(n);}else{const n=Number(v),[min,max]=bounds[name];if(v==null||v===''||!Number.isFinite(n)||n<min||n>max||(['spectrumVoices','harmonicDb','minMs','gapMs','minKey','maxKey'].includes(name)&&!Number.isInteger(n)))throw new Error('Invalid spectrum setting: '+name);settings[name]=String(n);}}
 if(Number(settings.minKey)>Number(settings.maxKey))throw new Error('Invalid pitch range');return settings;
}
export function cleanSpectrumNotes(notes,lengthTicks){
 if(!Array.isArray(notes)||notes.length>10000)throw new Error('Maximum 10000 notes per variant');return notes.map(n=>{if(!Number.isInteger(n.key)||n.key<0||n.key>127||!Number.isFinite(n.tick)||n.tick<0||!Number.isFinite(n.dur)||n.dur<=0||n.tick+n.dur>lengthTicks+1||!Number.isFinite(n.vel)||n.vel<1||n.vel>127)throw new Error('Invalid saved note');return {key:n.key,tick:n.tick,dur:n.dur,vel:n.vel};});
}
export function validateSpectrumArchive(data){
 if(data?.format!=='SPECCA_SPECTRUM_VARIANTS'||data.version!==1||!Array.isArray(data.saved)||!Array.isArray(data.recent)||data.saved.length>8||data.recent.length>6)throw new Error('Invalid spectrum archive');let total=0;
 const read=v=>{if(!v||typeof v.name!=='string'||!Number.isFinite(v.context?.lengthTicks)||v.context.lengthTicks<=0||v.context.lengthTicks>1e9||!Number.isFinite(v.context.timeDivision)||v.context.timeDivision<=0||!Number.isFinite(v.context.bpm)||v.context.bpm<=0||typeof v.context.sourceKey!=='string')throw new Error('Invalid variant context');const notes=cleanSpectrumNotes(v.notes,v.context.lengthTicks);total+=notes.length;return {name:v.name.slice(0,100),id:String(v.id??'').slice(0,100),settings:validateSpectrumSettings(v.settings),context:{lengthTicks:v.context.lengthTicks,timeDivision:v.context.timeDivision,bpm:v.context.bpm,sourceKey:v.context.sourceKey.slice(0,20000),label:String(v.context.label??'WAV').slice(0,300)},notes};};
 const result={format:data.format,version:1,saved:data.saved.map(read),recent:data.recent.map(read),last:data.last?validateSpectrumSettings(data.last):null};if(total>60000)throw new Error('Maximum 60000 notes in archive');return result;
}
export function spectrumLayers(base,current){
 // Preserve the base exactly. Same-pitch overlapping runs are alternatives, not additions.
 const additions=current.filter(n=>!base.some(b=>b.key===n.key&&n.tick<b.tick+b.dur&&b.tick<n.tick+n.dur));
 return {base:base.map(n=>({...n})),additions:additions.map(n=>({...n})),duplicates:current.length-additions.length};
}
