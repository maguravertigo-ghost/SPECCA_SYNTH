// Resize to the right, keeping note starts/pitches and the selection intact.
export function setSelectedNoteDuration(notes,selection,duration,lengthTicks){
    if(!Number.isFinite(duration)||duration<=0||!Number.isFinite(lengthTicks)||lengthTicks<=0)return 0;
    const requested=Math.max(1,Math.round(duration));let changed=0;
    for(const note of notes){
        if(!selection.has(note))continue;
        let end=lengthTicks;
        for(const next of notes)if(next!==note&&next.key===note.key&&next.track===note.track&&next.tick>note.tick)end=Math.min(end,next.tick);
        const dur=Math.max(1,Math.min(requested,end-note.tick));
        if(note.dur!==dur){note.dur=dur;changed++;}
    }
    return changed;
}
