// Decode at the WAV's own sample rate, not the output device's possibly 96/192 kHz rate.
export function reconstructionWavFormat(bytes){
 const view=new DataView(bytes);
 if(bytes.byteLength<12||view.getUint32(0)!==0x52494646||view.getUint32(8)!==0x57415645)throw new Error('Нужен RIFF WAV / Choose RIFF WAV');
 for(let at=12;at+8<=bytes.byteLength;){const size=view.getUint32(at+4,true);if(view.getUint32(at)===0x666d7420){if(size<16||at+24>bytes.byteLength)break;const sourceRate=view.getUint32(at+12,true),channels=view.getUint16(at+10,true);if(sourceRate<1000||sourceRate>768000||channels<1||channels>32)break;return {sourceRate,channels,decodeRate:Math.min(96000,Math.max(8000,sourceRate))};}const next=at+8+size+(size%2);if(next<=at||next>bytes.byteLength)break;at=next;}
 throw new Error('Не найден корректный WAV fmt / Invalid WAV format header');
}
export const decodedAudioBytes=references=>references.reduce((sum,r)=>sum+(r.buffer?r.buffer.length*r.buffer.numberOfChannels*4:0),0);
export function attachWavReference(references,file,buffer){
 const next=references.map(r=>({...r}));let r=next.find(r=>r.name===file.name&&(!r.size||r.size===file.size));
 if(!r){r={id:'ref-'+Date.now()+'-'+Math.random().toString(36).slice(2),name:file.name,size:file.size,role:'other',offset:0,volume:70,muted:next.length>0,solo:false,stereo:'mid'};next.push(r);}
 Object.assign(r,{buffer,size:file.size,duration:buffer.duration});return {references:next,active:r.id};
}
