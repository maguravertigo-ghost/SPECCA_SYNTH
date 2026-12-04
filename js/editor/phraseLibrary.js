import {scaleIntervals} from './noteGenerator.js';
export const PHRASE_ROLES = ['lead','chords','bass','drums'];
export const emptyPhraseLibrary = () => ({version:1,sources:[],phrases:[]});
export const phraseId = () => globalThis.crypto?.randomUUID?.() ?? `phrase-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const mod=(n,d)=>((n%d)+d)%d;

export function estimatePhraseKey(notes) {
    const histogram=Array(12).fill(0);
    for(const n of notes)histogram[mod(n.key,12)]+=Math.min(4,n.duration??n.dur??1)*(n.velocity??n.vel??90)/100;
    const profiles={major:[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],minor:[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]};
    let best={tonic:0,mode:'major',score:-Infinity};
    for(const [mode,profile] of Object.entries(profiles))for(let tonic=0;tonic<12;tonic++){
        const score=histogram.reduce((sum,value,i)=>sum+value*profile[mod(i-tonic,12)],0);
        if(score>best.score)best={tonic,mode,score};
    }
    return {tonic:best.tonic,mode:best.mode};
}
export function inferPhraseRole(notes,channel) {
    if(channel.isDrum)return 'drums';
    const mean=notes.reduce((sum,n)=>sum+n.key,0)/Math.max(1,notes.length);
    if((channel.program>=32&&channel.program<=39)||mean<51)return 'bass';
    const starts=new Map();for(const n of notes){const tick=Math.round(n.beat*16);starts.set(tick,(starts.get(tick)??0)+1);}
    return [...starts.values()].filter(n=>n>=3).length>=Math.max(1,starts.size*.2)?'chords':'lead';
}
export function extractPhraseSource(sequence,{name=sequence.name,collection='My library',bars=2,hash=''}={}) {
    if(![1,2,4,8].includes(bars))throw new Error('Choose 1, 2, 4 or 8 bars.');
    const sourceId=phraseId(),beatsPerBar=sequence.ticksPerBar/sequence.timeDivision;
    const source={id:sourceId,name:name.slice(0,200),collection:collection.trim().slice(0,120)||'My library',hash,tempo:sequence.tempo,beatsPerBar};
    const channels=new Map(sequence.channels.map(c=>[c.channel,c])),windows=new Map();let noteCount=0;
    for(const placement of sequence.arrangement){
        const pattern=sequence.getPattern(placement.patternId);if(!pattern)continue;
        const ch=channels.get(pattern.channel);if(!ch||['comment','audio'].includes(ch.kind))continue;
        for(const note of pattern.notes){
            if(++noteCount>300000)throw new Error('MIDI is too large for phrase extraction (300,000 notes maximum).');
            const absolute=(placement.startTick+note.tick)/sequence.timeDivision,window=Math.floor(absolute/(bars*beatsPerBar));
            const key=`${ch.channel}:${window}`;
            if(!windows.has(key))windows.set(key,{channel:ch,window,notes:[]});
            const beat=absolute-window*bars*beatsPerBar;
            windows.get(key).notes.push({key:note.key,beat,duration:Math.min(note.dur/sequence.timeDivision,bars*beatsPerBar-beat),velocity:note.vel??100});
        }
    }
    const melodic=[...windows.values()].filter(w=>!w.channel.isDrum).flatMap(w=>w.notes);
    const key=estimatePhraseKey(melodic),phrases=[],seen=new Set();
    for(const w of windows.values()){
        if(w.notes.length>4096)throw new Error('A phrase exceeds 4,096 notes. Choose a shorter phrase length.');
        const notes=w.notes.sort((a,b)=>a.beat-b.beat||a.key-b.key),role=inferPhraseRole(notes,w.channel);
        const signature=JSON.stringify([role,notes.map(n=>[n.key,+n.beat.toFixed(5),+n.duration.toFixed(5),n.velocity])]);
        if(seen.has(signature))continue;seen.add(signature);
        phrases.push({id:phraseId(),sourceId,name:`${w.channel.name||`Channel ${w.channel.channel+1}`} · B${w.window*bars+1}`.slice(0,300),role,...key,bars,beatsPerBar,notes});
    }
    if(!phrases.length)throw new Error('No editable MIDI notes found.');
    return {source,phrases};
}
export function validatePhraseLibrary(input) {
    if(!input||input.version!==1||!Array.isArray(input.sources)||!Array.isArray(input.phrases))throw new Error('Not a SPECCA phrase library (version 1).');
    if(input.sources.length>1000||input.phrases.length>10000)throw new Error('Library limit: 1,000 sources / 10,000 phrases.');
    const string=(v,max)=>typeof v==='string'&&v.length>0&&v.length<=max;
    const number=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
    const ids=new Set();
    const sources=input.sources.map(s=>{
        if(!s||!string(s.id,200)||ids.has(s.id)||!string(s.name,200)||!string(s.collection,120)||!number(s.tempo,1,60000000)||!number(s.beatsPerBar,.25,64))throw new Error('Invalid source metadata.');
        ids.add(s.id);return {id:s.id,name:s.name,collection:s.collection,hash:typeof s.hash==='string'?s.hash.slice(0,128):'',tempo:s.tempo,beatsPerBar:s.beatsPerBar};
    });
    let count=0;const phraseIds=new Set();
    const phrases=input.phrases.map(p=>{
        if(!p||!string(p.id,200)||phraseIds.has(p.id)||!ids.has(p.sourceId)||!string(p.name,300)||!PHRASE_ROLES.includes(p.role)||!Number.isInteger(p.tonic)||!number(p.tonic,0,11)||!['major','minor'].includes(p.mode)||![1,2,4,8].includes(p.bars)||!number(p.beatsPerBar,.25,64)||!Array.isArray(p.notes)||!p.notes.length||p.notes.length>4096)throw new Error('Invalid phrase metadata.');
        phraseIds.add(p.id);
        const notes=p.notes.map(n=>{
            if(++count>500000||!n||!Number.isInteger(n.key)||!number(n.key,0,127)||!number(n.beat,0,p.bars*p.beatsPerBar-1e-8)||!number(n.duration,1e-8,p.bars*p.beatsPerBar-n.beat+1e-6)||!Number.isInteger(n.velocity)||!number(n.velocity,1,127))throw new Error('Invalid notes or library exceeds 500,000 notes.');
            return {key:n.key,beat:n.beat,duration:n.duration,velocity:n.velocity};
        });
        return {id:p.id,sourceId:p.sourceId,name:p.name,role:p.role,tonic:p.tonic,mode:p.mode,bars:p.bars,beatsPerBar:p.beatsPerBar,notes};
    });
    return {version:1,sources,phrases};
}
export function mergePhraseLibraries(current,incoming) {
    const next=validatePhraseLibrary(current),add=validatePhraseLibrary(incoming),sources=new Map(next.sources.map(s=>[s.id,s]));
    const duplicate=new Set(),remap=new Map();
    for(const source of add.sources){const existing=next.sources.find(s=>(s.hash&&s.hash===source.hash&&s.collection===source.collection)||(s.id===source.id&&s.name===source.name&&s.collection===source.collection));if(existing){duplicate.add(source.id);continue;}const id=sources.has(source.id)?phraseId():source.id;remap.set(source.id,id);const copy={...source,id};sources.set(id,copy);next.sources.push(copy);}
    const ids=new Set(next.phrases.map(p=>p.id));
    for(const p of add.phrases){if(duplicate.has(p.sourceId))continue;const id=ids.has(p.id)?phraseId():p.id;ids.add(id);next.phrases.push({...p,id,sourceId:remap.get(p.sourceId)});}
    return validatePhraseLibrary(next);
}

const scales={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10]};
export function libraryPhraseBar(phrase,{bar=0,tonic=0,mode='major',degree=0,role=phrase.role,ticks=1920,variation=.5,random=Math.random}={}) {
    const sourceScale=scales[phrase.mode],targetScale=scaleIntervals(mode);
    const start=(bar%phrase.bars)*phrase.beatsPerBar,end=start+phrase.beatsPerBar;
    const notes=[];
    for(const n of phrase.notes){
        if(n.beat>=end||n.beat+n.duration<=start)continue;
        let key=n.key;
        if(role!=='drums'){
            const relative=n.key-phrase.tonic,octave=Math.floor(relative/12),pitch=mod(relative,12);
            let index=sourceScale.reduce((best,value,i)=>Math.abs(value-pitch)<Math.abs(sourceScale[best]-pitch)?i:best,0);
            let diatonic=index+degree;
            if(variation>.65&&random()<variation*.22)diatonic+=random()<.5?-1:1;
            key=tonic+(octave+Math.floor(diatonic/7))*12+targetScale[mod(diatonic,7)];
            if(role==='bass'){const chordDegrees=[0,2,4];const nearest=chordDegrees.reduce((best,d)=>Math.abs(d-index)<Math.abs(best-index)?d:best,0)+degree;key=tonic+(octave+Math.floor(nearest/7))*12+targetScale[mod(nearest,7)];while(key>55)key-=12;while(key<28)key+=12;}
        }
        if(variation>.5&&random()<variation*.08)continue;
        const tick=Math.round((Math.max(start,n.beat)-start)/phrase.beatsPerBar*ticks);
        const duration=Math.round((Math.min(end,n.beat+n.duration)-Math.max(start,n.beat))/phrase.beatsPerBar*ticks);
        const vel=Math.max(1,Math.min(127,n.velocity+Math.round((random()-.5)*variation*20)));
        notes.push({key:Math.max(0,Math.min(127,key)),tick,dur:Math.max(1,Math.min(ticks-tick,duration)),vel});
    }
    return notes;
}

// Preserve phrase timing, articulation and velocity; repeat/clip to the pattern.
export function phrasePatternNotes(phrase,{lengthTicks,timeDivision,transpose=0}={}) {
    if(!Number.isFinite(lengthTicks)||lengthTicks<1||!Number.isFinite(timeDivision)||timeDivision<=0)return [];
    const cycle=phrase.bars*phrase.beatsPerBar*timeDivision;
    if(!Number.isFinite(cycle)||cycle<=0)return [];
    const notes=[];
    for(let offset=0;offset<lengthTicks;offset+=cycle){
        for(const n of phrase.notes){
            const tick=Math.round(offset+n.beat*timeDivision);
            if(tick>=lengthTicks)continue;
            notes.push({key:Math.max(0,Math.min(127,n.key+transpose)),tick,dur:Math.max(1,Math.min(lengthTicks-tick,Math.round(n.duration*timeDivision))),vel:n.velocity});
        }
    }
    return notes.sort((a,b)=>a.tick-b.tick||a.key-b.key);
}
