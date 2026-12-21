// Plan atomically: selected clips do not collide with their own old positions.
export function planArrangementMove(sequence,ids,requestedDelta){
    const midi=sequence.arrangement.filter(c=>ids.has(c.id)),audio=sequence.audioClips.filter(c=>ids.has(c.id));
    const starts=[...midi.map(c=>c.startTick),...audio.map(c=>sequence.secondsToTicks(c.startSeconds))];
    if(!starts.length)return {valid:false,delta:0,moves:[]};
    const delta=Math.max(-Math.min(...starts),Math.round(requestedDelta)),moves=[];
    for(const clip of midi){
        const pattern=sequence.getPattern(clip.patternId);if(!pattern)continue;
        const tick=clip.startTick+delta;
        const collision=sequence.arrangement.some(other=>{if(ids.has(other.id))return false;const p=sequence.getPattern(other.patternId);return p?.channel===pattern.channel&&tick<other.startTick+p.lengthTicks&&tick+pattern.lengthTicks>other.startTick;});
        if(collision)return {valid:false,delta,moves:[]};
        moves.push({clip,tick});
    }
    for(const clip of audio){const tick=sequence.secondsToTicks(clip.startSeconds)+delta;const seconds=Math.max(0,sequence.ticksToSeconds(tick));
        if(sequence.audioClips.some(c=>!ids.has(c.id)&&c.channel===clip.channel&&seconds<c.startSeconds+c.duration&&seconds+clip.duration>c.startSeconds))return {valid:false,delta,moves:[]};
        moves.push({clip,tick,seconds});
    }
    return {valid:true,delta,moves};
}
export function applyArrangementMove(plan){if(!plan.valid||!plan.delta)return false;for(const move of plan.moves){if(move.seconds!==undefined)move.clip.startSeconds=move.seconds;else move.clip.startTick=move.tick;}return !!plan.moves.length;}
