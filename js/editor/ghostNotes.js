// Visual reference only. Returned copies never enter the editable pattern or MIDI.
export function ghostNotesBelow(sequence,pattern,{placementId=null,anchorTick=0}={}){
    if(!sequence||!pattern)return {channel:null,notes:[],message:'Ghost: no current pattern.'};
    const order=sequence.orderedChannels(),index=order.findIndex(c=>c.channel===pattern.channel);
    const channel=index>=0?order[index+1]:null;
    if(!channel)return {channel:null,notes:[],message:'Ghost: there is no channel below the current channel.'};
    if(channel.kind==='comment')return {channel,notes:[],message:`Ghost: ${channel.name||'the next channel'} is an audio/comment channel, with no MIDI notes.`};
    const placement=sequence.arrangement.find(c=>c.id===placementId&&c.patternId===pattern.id)
        ??sequence.arrangement.filter(c=>c.patternId===pattern.id).sort((a,b)=>a.startTick-b.startTick)[0];
    const origin=placement?.startTick??anchorTick,end=origin+pattern.lengthTicks,notes=[];
    if(channel.kind==='audio'){
        const first=sequence.ticksToSeconds(origin),last=sequence.ticksToSeconds(end);
        const audio=sequence.audioClips.filter(c=>c.channel===channel.channel&&c.startSeconds<last&&c.startSeconds+c.duration>first);
        return {channel,notes:[],audio,origin,end,message:audio.length?`Ghost: ${channel.name||'WAV'} · calculating pitch spectrogram…`:`Ghost: ${channel.name||'WAV'} has no audio in this time range.`};
    }
    const patterns=new Map(sequence.patterns.filter(p=>p.channel===channel.channel).map(p=>[p.id,p]));
    for(const clip of sequence.arrangement){
        const source=patterns.get(clip.patternId);if(!source||clip.startTick>=end||clip.startTick+source.lengthTicks<=origin)continue;
        for(const n of source.notes){
            if(n.track!==channel.channel)continue;
            const start=Math.max(origin,clip.startTick+n.tick),finish=Math.min(end,clip.startTick+source.lengthTicks,clip.startTick+n.tick+n.dur);
            if(finish>start)notes.push({key:n.key,tick:start-origin,dur:finish-start});
        }
    }
    return {channel,notes,message:notes.length?`Ghost: ${channel.name||`Ch ${channel.channel+1}`} · ${notes.length} reference notes · visual only (MIX is independent).`:`Ghost: ${channel.name||`Ch ${channel.channel+1}`} has no notes in this time range.`};
}
