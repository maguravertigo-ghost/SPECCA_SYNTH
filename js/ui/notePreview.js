// One timer for the next event, with cancellation covering asynchronous audio setup.
export function createNotePreview({prepare=async()=>{},startVoice,silence=()=>{},onState=()=>{}}) {
    let epoch=0,timer=null;const active=new Set();
    function stop(){epoch++;clearTimeout(timer);timer=null;for(const release of active)release();active.clear();silence();onState('stopped');}
    async function play(notes,{timeDivision,bpm,lengthTicks}) {
        stop();const token=epoch;onState('loading');
        try{
            await prepare();if(token!==epoch)return;
            const ms=60000/Math.max(1,bpm)/timeDivision,events=[];
            for(const n of notes){let release;events.push({tick:n.tick,order:1,run:async()=>{const voice=await startVoice(n.key,n.vel,()=>token===epoch);if(token!==epoch){voice?.();return;}release=voice;active.add(voice);}});events.push({tick:n.tick+n.dur,order:0,run:()=>{release?.();active.delete(release);}});}
            events.sort((a,b)=>a.tick-b.tick||a.order-b.order);let index=0;const started=performance.now();onState('playing');
            const advance=async()=>{if(token!==epoch)return;try{const tick=(performance.now()-started)/ms;while(index<events.length&&events[index].tick<=tick+1){await events[index++].run();if(token!==epoch)return;}if(index===events.length&&(performance.now()-started)>=lengthTicks*ms){stop();return;}const next=index<events.length?events[index].tick*ms:lengthTicks*ms;timer=setTimeout(advance,Math.max(1,next-(performance.now()-started)));}catch(error){if(token===epoch){stop();onState('error',error);}}};
            await advance();
        }catch(error){if(token===epoch){stop();onState('error',error);}}
    }
    return {play,stop};
}
