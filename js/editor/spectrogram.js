export const SPECTRUM_RATE=11025;
export function pitchSpectrum(samples,rate=SPECTRUM_RATE,size=8192){
    const real=new Float64Array(size),imag=new Float64Array(size);
    for(let i=0;i<size;i++)real[i]=(samples[i]??0)*(.5-.5*Math.cos(2*Math.PI*i/(size-1)));
    for(let i=1,j=0;i<size;i++){let bit=size>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j)[real[i],real[j]]=[real[j],real[i]];}
    for(let len=2;len<=size;len<<=1){const angle=-2*Math.PI/len,wr=Math.cos(angle),wi=Math.sin(angle);for(let start=0;start<size;start+=len){let ar=1,ai=0;for(let j=0;j<len/2;j++){const a=start+j,b=a+len/2,tr=ar*real[b]-ai*imag[b],ti=ar*imag[b]+ai*real[b];real[b]=real[a]-tr;imag[b]=imag[a]-ti;real[a]+=tr;imag[a]+=ti;const next=ar*wr-ai*wi;ai=ar*wi+ai*wr;ar=next;}}}
    const result=new Float32Array(128);
    for(let key=0;key<128;key++){const frequency=440*2**((key-69)/12),bin=frequency*size/rate;if(bin>=size/2-1)continue;const lo=Math.max(1,Math.floor(bin*2**(-.5/12))),hi=Math.min(size/2-1,Math.ceil(bin*2**(.5/12)));let power=0;for(let b=lo;b<=hi;b++)power=Math.max(power,Math.hypot(real[b],imag[b])/(size/2));result[key]=power;}
    return result;
}
