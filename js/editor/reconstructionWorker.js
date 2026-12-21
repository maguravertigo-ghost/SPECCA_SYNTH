import {detectDrumAttacks} from './reconstructionSession.js';
import {pitchSpectrum} from './spectrogram.js';
import {refineAttacks} from './reconstruction.js';
self.onmessage=({data:d})=>{try{
 if(d.task==='drums'){self.postMessage({notes:detectDrumAttacks(d.samples,d.rate,d.options)});return;}
 if(d.task==='refine'){self.postMessage({notes:refineAttacks(d.notes,d.samples,d.rate,{offset:d.offset})});return;}
 const hop=.04,fft=2048,frames=Math.ceil(d.samples.length/d.rate/hop),values=new Float32Array(frames*128);let max=1e-8;
 for(let i=0;i<frames;i++){const center=Math.floor(i*hop*d.rate),start=center-(fft>>1),window=new Float32Array(fft);for(let j=0;j<fft;j++)window[j]=d.samples[start+j]??0;const spectrum=pitchSpectrum(window,d.rate,fft);for(let k=0;k<128;k++){values[i*128+k]=spectrum[k];max=Math.max(max,spectrum[k]);}if(i%100===0)self.postMessage({progress:i/frames});}
 self.postMessage({values,frames,hop,max},[values.buffer]);
 }catch(e){self.postMessage({error:e.message});}};
