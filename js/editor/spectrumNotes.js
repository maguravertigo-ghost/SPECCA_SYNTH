// Dominant-pitch extraction from the same pre-colour, 0..255 / -60..0 dB data as Ghost.
export function spectrumNotes(frames,{lengthTicks,threshold=65,releaseMargin=0,minTicks=60,gapTicks=30,minKey=36,maxKey=96}={}){
    const notes=[];const cutoff=Math.max(1,Math.min(100,threshold))*2.55;
    for(const frame of frames){
        const {pixels,startTick,endTick}=frame,columns=pixels.length/128,step=(endTick-startTick)/columns;
        let active=null;
        const flush=()=>{if(active&&Math.min(lengthTicks,active.end)-active.tick>=minTicks)notes.push({key:active.key,tick:Math.max(0,Math.round(active.tick)),dur:Math.max(1,Math.round(Math.min(lengthTicks,active.end)-active.tick)),vel:Math.max(30,Math.min(127,Math.round(active.peak/255*127)))});active=null;};
        for(let x=0;x<columns;x++){
            let key=-1,peak=cutoff;
            if(active){const value=pixels[x*128+active.key],release=Math.max(0,cutoff-Math.max(0,releaseMargin)*2.55);
                if(value>0&&value>=release&&value>=(pixels[x*128+active.key-1]??0)&&value>=(pixels[x*128+active.key+1]??0)){key=active.key;peak=value;}}

            for(let k=Math.max(0,minKey);k<=Math.min(127,maxKey);k++){
                const v=pixels[x*128+k];
                if(v>=cutoff&&v>=peak&&v>=(pixels[x*128+k-1]??0)&&v>(pixels[x*128+k+1]??0)){key=k;peak=v;}
            }
            const tick=startTick+x*step,end=tick+step;
            if(key<0){if(active&&tick-active.end>gapTicks)flush();continue;}
            if(active&&active.key===key&&tick-active.end<=gapTicks+step*.01){active.end=end;active.peak=Math.max(active.peak,peak);}
            else{flush();active={key,tick,end,peak};}
        }
        flush();
    }
    return notes.filter(n=>n.tick<lengthTicks&&n.dur>0).sort((a,b)=>a.tick-b.tick||a.key-b.key);
}
