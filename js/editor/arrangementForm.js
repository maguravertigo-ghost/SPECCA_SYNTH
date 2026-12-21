import {timelineId} from './timeline.js';
export const FORMS=['AB','ABA','ABBA','AABA','ABAB','ABACA','ABCABC','ABABCAB'];
export function generateForm(sequence,form,assignments){
    if(!FORMS.includes(form))throw new Error('Unknown musical form.');
    const sections=new Map();
    for(const letter of new Set(form)){
        const patterns=sequence.patterns.filter(p=>(assignments[p.id]??[]).includes(letter)&&!['audio','comment'].includes(sequence.channels.find(c=>c.channel===p.channel)?.kind));
        if(!patterns.length)throw new Error(`Assign at least one pattern to section ${letter}.`);
        if(new Set(patterns.map(p=>p.channel)).size!==patterns.length)throw new Error(`Section ${letter}: choose only one pattern per channel.`);
        sections.set(letter,{patterns,length:Math.ceil(Math.max(...patterns.map(p=>p.lengthTicks))/sequence.ticksPerBar)*sequence.ticksPerBar});
    }
    const clips=[];let tick=0;
    for(const letter of form){const section=sections.get(letter);for(const p of section.patterns)clips.push({id:timelineId('pl'),patternId:p.id,startTick:tick});tick+=section.length;}
    return clips;
}
export function shiftEmptyBar(sequence,cursor,direction){
    const bar=sequence.ticksPerBar,start=Math.floor(cursor/bar)*bar,end=start+bar;
    const midi=sequence.arrangement.map(c=>({clip:c,start:c.startTick,end:c.startTick+(sequence.getPattern(c.patternId)?.lengthTicks??0)}));
    const audio=sequence.audioClips.map(c=>({clip:c,start:sequence.secondsToTicks(c.startSeconds),end:sequence.secondsToTicks(c.startSeconds+c.duration)}));
    const all=[...midi,...audio];
    if(direction<0&&all.some(c=>c.start<end&&c.end>start))throw new Error('This bar is not empty. Move the clips first.');
    if(direction>0&&all.some(c=>c.start<start&&c.end>start))throw new Error('A clip crosses the insertion point. Split or move it first.');
    const threshold=direction>0?start:end,delta=direction>0?bar:-bar;
    let changed=0;for(const c of midi)if(c.start>=threshold){c.clip.startTick+=delta;changed++;}
    for(const c of audio)if(c.start>=threshold){c.clip.startSeconds=sequence.ticksToSeconds(c.start+delta);changed++;}
    return changed;
}
