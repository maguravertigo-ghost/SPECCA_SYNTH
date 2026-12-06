import {pitchSpectrum,SPECTRUM_RATE} from './spectrogram.js';
self.onmessage=({data})=>{
    try{const {samples,centers}=data,size=[2048,4096,8192].includes(data.fftSize)?data.fftSize:8192,frame=new Float32Array(size),powers=new Float32Array(centers.length*128);let peak=0;
        centers.forEach((center,column)=>{const first=Math.round(center*SPECTRUM_RATE)-size/2;for(let i=0;i<size;i++)frame[i]=samples[first+i]??0;const spectrum=pitchSpectrum(frame,SPECTRUM_RATE,size);powers.set(spectrum,column*128);for(const p of spectrum)peak=Math.max(peak,p);});
        const pixels=new Uint8Array(powers.length);if(peak>1e-8)for(let i=0;i<powers.length;i++){const db=20*Math.log10(Math.max(1e-10,powers[i])/peak);pixels[i]=Math.round(Math.max(0,Math.min(1,(db+60)/60))*255);}
        self.postMessage({pixels},[pixels.buffer]);
    }catch(error){self.postMessage({error:error.message});}
};
