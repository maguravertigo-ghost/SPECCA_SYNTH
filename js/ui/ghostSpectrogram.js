import {decodeAsset} from '../core/audioTracks.js';
import {SPECTRUM_RATE} from '../editor/spectrogram.js';
// Analysis has no output connection and never resumes/starts the audio transport.
export async function buildGhostSpectrogram(sequence,layer,{signal,hopMs=40,fftSize=4096}){
    const context=new OfflineAudioContext(1,1,SPECTRUM_RATE),images=[];let workColumns=0;
    try{for(const clip of layer.audio??[]){
        if(signal.aborted)break;
        const asset=sequence.audioAssets.find(a=>a.id===clip.assetId);if(!asset)throw new Error('Missing WAV source. Relink the audio channel.');
        const buffer=await decodeAsset(asset,context);if(signal.aborted)break;
        const first=Math.max(sequence.ticksToSeconds(layer.origin),clip.startSeconds),last=Math.min(sequence.ticksToSeconds(layer.end),clip.startSeconds+clip.duration);
        const startTick=sequence.secondsToTicks(first)-layer.origin,endTick=sequence.secondsToTicks(last)-layer.origin;
        const columns=hopMs?Math.max(1,Math.min(8192,Math.ceil((last-first)*1000/Math.max(20,hopMs)))):Math.max(1,Math.min(512,Math.ceil((endTick-startTick)/(layer.end-layer.origin)*512)));
        workColumns+=columns;if(workColumns>32768)throw new Error('Too much audio for detailed analysis. Shorten the pattern or increase the analysis time step.');
        // Include half an FFT window on each side, but never leak audio outside the clip.
        const sourceFirst=(clip.offsetSeconds??0)+first-clip.startSeconds;
        const sampleFirst=Math.max(clip.offsetSeconds??0,sourceFirst-.38),sampleEnd=Math.min(buffer.duration,(clip.offsetSeconds??0)+clip.duration,sourceFirst+last-first+.38);
        const samples=new Float32Array(Math.max(0,Math.ceil((sampleEnd-sampleFirst)*SPECTRUM_RATE)));
        for(let ch=0;ch<buffer.numberOfChannels;ch++){const data=buffer.getChannelData(ch);for(let i=0;i<samples.length;i++){if(i%262144===0){await new Promise(r=>setTimeout(r,0));if(signal.aborted)return [];}const pos=(sampleFirst+i/SPECTRUM_RATE)*buffer.sampleRate,j=Math.floor(pos),fraction=pos-j;samples[i]+=((data[j]??0)*(1-fraction)+(data[j+1]??0)*fraction)/buffer.numberOfChannels;}}
        const centers=Array.from({length:columns},(_,i)=>sequence.ticksToSeconds(layer.origin+startTick+(i+.5)/columns*(endTick-startTick))-clip.startSeconds+(clip.offsetSeconds??0)-sampleFirst);
        const pixels=await new Promise((resolve,reject)=>{const worker=new Worker(new URL('../editor/spectrogramWorker.js',import.meta.url),{type:'module'});const abort=()=>{worker.terminate();resolve(null);};signal.addEventListener('abort',abort,{once:true});const finish=()=>{worker.terminate();signal.removeEventListener('abort',abort);};worker.onmessage=e=>{finish();e.data.error?reject(new Error(e.data.error)):resolve(e.data.pixels);};worker.onerror=e=>{finish();reject(new Error(e.message||'Spectrum analysis failed'));};worker.postMessage({samples,centers,fftSize},[samples.buffer]);});
        if(!pixels||signal.aborted)break;
        const image=document.createElement('canvas');image.width=columns;image.height=128;const ctx=image.getContext('2d'),rgba=ctx.createImageData(columns,128);
        for(let x=0;x<columns;x++)for(let key=0;key<128;key++){const intensity=pixels[x*128+key]/255,offset=((127-key)*columns+x)*4;rgba.data[offset]=255;rgba.data[offset+1]=Math.round(145+100*intensity);rgba.data[offset+2]=0;rgba.data[offset+3]=Math.round(intensity*intensity*255);}
        ctx.putImageData(rgba,0,0);images.push({image,pixels,startTick,endTick,fftSize,sourceName:asset.name,sourceStart:sourceFirst,sourceEnd:sourceFirst+last-first,sourceDuration:buffer.duration,clipDuration:clip.duration,analysedDuration:last-first,timelineStart:first,timelineEnd:last,stepMs:(last-first)*1000/columns});
    }}finally{await context.close?.();}
    return images;
}
