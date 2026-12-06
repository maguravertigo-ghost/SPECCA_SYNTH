import {Sequence} from './sequence.js';
export const PROJECT_FILE_LIMIT=200*1024*1024;
function encode(bytes){let text='';for(let i=0;i<bytes.length;i+=32768)text+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(text);}
export async function packProject(sequence,getAsset){
    const seq=JSON.parse(sequence.toJSON()),audio=[];let size=0;
    for(const asset of seq.audioAssets){const blob=await getAsset(asset);size+=blob.size;if(size>140*1024*1024)throw new Error('Embedded audio exceeds 140 MB.');audio.push({id:asset.id,data:encode(new Uint8Array(await blob.arrayBuffer()))});}
    const blob=new Blob([JSON.stringify({format:'SPECCA_PROJECT',version:1,sequence:seq,audio})],{type:'application/json'});
    if(blob.size>PROJECT_FILE_LIMIT)throw new Error('Project file exceeds 200 MB.');return blob;
}
export async function unpackProject(file,{onProgress=()=>{}}={}){
    if(file.size>PROJECT_FILE_LIMIT)throw new Error('Project file exceeds 200 MB.');
    onProgress('read');const text=await file.text();onProgress('parse');
    let data;try{data=JSON.parse(text);}catch{throw new Error('Invalid project file: expected SPECCA JSON.');}
    onProgress('validate');
    if(data?.format!=='SPECCA_PROJECT'||data.version!==1)throw new Error('Unsupported project format or version.');
    const s=data.sequence;if(!s||!Array.isArray(s.channels)||!Array.isArray(s.patterns)||!Array.isArray(s.arrangement)||!Array.isArray(s.audioAssets)||!Array.isArray(s.audioClips)||!Array.isArray(data.audio))throw new Error('Incomplete project structure.');
    if(!Number.isFinite(s.tempo)||s.tempo<=0||!Number.isFinite(s.timeDivision)||s.timeDivision<=0)throw new Error('Invalid project timing.');
    const ids=new Set();for(const p of s.patterns){if(!p||typeof p.id!=='string'||ids.has(p.id)||!Array.isArray(p.notes)||!Number.isFinite(p.lengthTicks)||p.lengthTicks<=0)throw new Error('Invalid pattern.');ids.add(p.id);for(const n of p.notes)if(!Number.isFinite(n.tick)||n.tick<0||!Number.isFinite(n.dur)||n.dur<=0||!Number.isInteger(n.key)||n.key<0||n.key>127)throw new Error('Invalid note.');}
    for(const c of s.arrangement)if(!ids.has(c.patternId)||!Number.isFinite(c.startTick)||c.startTick<0)throw new Error('Invalid pattern placement.');
    const audio=[],assets=new Map();for(const a of s.audioAssets){if(!a||typeof a.id!=='string'||assets.has(a.id))throw new Error('Invalid audio asset.');assets.set(a.id,a);}
    onProgress('audio');
    const seen=new Set();for(const a of data.audio){if(!assets.has(a.id)||seen.has(a.id)||typeof a.data!=='string')throw new Error('Invalid embedded audio.');seen.add(a.id);let bytes;try{const decoded=atob(a.data);bytes=new Uint8Array(decoded.length);for(let i=0;i<decoded.length;i++)bytes[i]=decoded.charCodeAt(i);}catch{throw new Error('Damaged embedded audio.');}const view=new DataView(bytes.buffer);if(bytes.length<12||view.getUint32(0)!==0x52494646||view.getUint32(8)!==0x57415645)throw new Error('Embedded audio is not WAV.');audio.push({id:a.id,blob:new Blob([bytes],{type:'audio/wav'})});}
    if(seen.size!==assets.size)throw new Error('Missing embedded audio.');
    for(const c of s.audioClips)if(!assets.has(c.assetId)||!Number.isFinite(c.startSeconds)||c.startSeconds<0||!Number.isFinite(c.duration)||c.duration<=0||!Number.isFinite(c.offsetSeconds??0)||(c.offsetSeconds??0)<0)throw new Error('Invalid audio clip.');
    onProgress('normalize');return {sequence:Sequence.fromJSON(s),audio};
}
