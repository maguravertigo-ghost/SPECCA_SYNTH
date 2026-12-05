import {patternFingerprint,deduplicatePlacements} from './deduplicatePatterns.js';
import {uniquePatternName} from './patternNames.js';
import {timelineId} from './timeline.js';
export function copyArrangement(sequence,ids){
    const placements=sequence.arrangement.filter(c=>ids.has(c.id)),audio=sequence.audioClips.filter(c=>ids.has(c.id));
    if(!placements.length&&!audio.length)return null;
    const origin=Math.min(...placements.map(c=>c.startTick),...audio.map(c=>sequence.secondsToTicks(c.startSeconds)));
    return structuredClone({origin,placements,patterns:sequence.patterns.filter(p=>placements.some(c=>c.patternId===p.id)),audio,originSeconds:sequence.ticksToSeconds(origin),timeDivision:sequence.timeDivision});
}
// Validate the complete destination before creating patterns or mutating the song.
export function checkArrangementPaste(sequence,clipboard,tick){
    if(!clipboard)return;
    const ratio=sequence.timeDivision/clipboard.timeDivision,candidates=[];
    const occupied=sequence.arrangement.map(c=>{const p=sequence.getPattern(c.patternId);return p?{channel:p.channel,start:sequence.ticksToSeconds(c.startTick),end:sequence.ticksToSeconds(c.startTick+p.lengthTicks)}:null;}).filter(Boolean)
        .concat(sequence.audioClips.map(c=>({channel:c.channel,start:c.startSeconds,end:c.startSeconds+c.duration})));
    for(const c of clipboard.placements){const p=clipboard.patterns.find(p=>p.id===c.patternId);if(!p)throw new Error('Cannot paste: a source pattern is missing.');const start=Math.max(0,Math.round(tick+(c.startTick-clipboard.origin)*ratio));candidates.push({channel:p.channel,start:sequence.ticksToSeconds(start),end:sequence.ticksToSeconds(start+Math.max(1,Math.round(p.lengthTicks*ratio)))});}
    for(const c of clipboard.audio){if(!sequence.audioAssets.some(a=>a.id===c.assetId))throw new Error('Cannot paste: source WAV is unavailable in this project.');const start=sequence.ticksToSeconds(tick)+c.startSeconds-clipboard.originSeconds;candidates.push({channel:c.channel,start,end:start+c.duration});}
    for(const c of candidates){
        const channel=sequence.channels.find(p=>p.channel===c.channel);
        if(!channel)throw new Error(`Cannot paste: channel ${c.channel+1} no longer exists.`);
        if([...occupied].some(p=>p.channel===c.channel&&c.start<p.end-1e-9&&c.end>p.start+1e-9))throw new Error(`Cannot paste: destination occupied on ${channel.name||`Ch ${c.channel+1}`}. Choose another bar on the ruler.`);
        occupied.push(c);
    }
}
export function pasteArrangement(sequence,clipboard,tick){
    if(!clipboard)return [];
    checkArrangementPaste(sequence,clipboard,tick);
    const ids=[],map=new Map(),ratio=sequence.timeDivision/clipboard.timeDivision;
    for(const source of clipboard.patterns){if(!sequence.channels.some(c=>c.channel===source.channel))continue;const p=structuredClone(source);p.id=timelineId('p');p.name=uniquePatternName(sequence.patterns,p.channel,p.name);p.lengthTicks=Math.max(1,Math.round(p.lengthTicks*ratio));p.notes=p.notes.map(n=>({...n,id:timelineId('n'),tick:Math.round(n.tick*ratio),dur:Math.max(1,Math.round(n.dur*ratio))}));const existing=sequence.patterns.find(candidate=>patternFingerprint(candidate)===patternFingerprint(p));if(existing)map.set(source.id,existing.id);else{sequence.patterns.push(p);map.set(source.id,p.id);}}
    for(const source of clipboard.placements){if(!map.has(source.patternId))continue;const c={...source,id:timelineId('pl'),patternId:map.get(source.patternId),startTick:Math.max(0,Math.round(tick+(source.startTick-clipboard.origin)*ratio))};sequence.arrangement.push(c);ids.push(c.id);}
    for(const source of clipboard.audio){if(!sequence.channels.some(c=>c.channel===source.channel)||!sequence.audioAssets.some(a=>a.id===source.assetId))continue;const c={...structuredClone(source),id:timelineId('audio'),startSeconds:sequence.ticksToSeconds(tick)+source.startSeconds-clipboard.originSeconds};sequence.audioClips.push(c);ids.push(c.id);}
    deduplicatePlacements(sequence);
    const retained=new Set([...sequence.arrangement,...sequence.audioClips].map(c=>c.id));
    return ids.filter(id=>retained.has(id));
}
export function toggleChannelSolo(sequence,channel,snapshot){
    if(snapshot?.channel===channel){for(const c of sequence.channels)if(snapshot.mutes.has(c.channel))c.muted=snapshot.mutes.get(c.channel);return null;}
    const mutes=snapshot?.mutes??new Map(sequence.channels.map(c=>[c.channel,!!c.muted]));
    for(const c of sequence.channels){if(!mutes.has(c.channel))mutes.set(c.channel,!!c.muted);if(c.kind!=='comment')c.muted=c.channel!==channel;}
    return {channel,mutes};
}
