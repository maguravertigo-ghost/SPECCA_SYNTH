// Coarse envelope search followed by waveform correlation; bounded reference windows.
export function detectLoop(samples,rate,{minSeconds=1,maxSeconds=samples.length/rate,referenceSeconds=1}={}){
 const duration=samples.length/rate,max=Math.min(maxSeconds,duration-referenceSeconds);
 if(!(minSeconds>0)||max<minSeconds||referenceSeconds<=0)throw new Error('Not enough audio for search / Недостаточно аудио');
 const step=Math.max(1,Math.round(rate*.01)),window=Math.min(Math.floor(referenceSeconds*rate),samples.length),features=[];
 for(let at=0;at<samples.length;at+=step){let energy=0;for(let j=at;j<Math.min(at+step,samples.length);j++)energy+=samples[j]*samples[j];features.push(Math.sqrt(energy/step));}
 const count=Math.floor(window/step);let energy=0;for(let i=0;i<window;i++)energy+=samples[i]*samples[i];if(energy/window<1e-8)throw new Error('Beginning is silent. Adjust loop start first / Начало тихое: задайте начало вручную');
 const coarse=[];for(let f=Math.ceil(minSeconds*rate/step);f<=Math.floor(max*rate/step);f++){let error=0,norm=0;for(let j=0;j<count;j++){error+=(features[j]-features[f+j])**2;norm+=features[j]**2+features[f+j]**2;}coarse.push({frame:f,error:error/Math.max(1e-10,norm)});}
 coarse.sort((a,b)=>a.error-b.error);const seeds=[];for(const c of coarse){if(seeds.every(s=>Math.abs(s.frame-c.frame)>10))seeds.push(c);if(seeds.length===24)break;}
 const candidates=[];for(const seed of seeds){let best={score:-1,sample:0};for(let at=Math.max(Math.floor(minSeconds*rate),seed.frame*step-step);at<=Math.min(Math.floor(max*rate),seed.frame*step+step);at++){
  let dot=0,a=0,b=0;for(let j=0;j<window;j+=4){const x=samples[j],y=samples[at+j]??0;dot+=x*y;a+=x*x;b+=y*y;}const score=dot/Math.sqrt(Math.max(1e-20,a*b));if(score>best.score)best={score,sample:at};}
  candidates.push({end:best.sample/rate,score:best.score});}
 candidates.sort((a,b)=>b.score-a.score);const best=candidates[0]?.score??0;return candidates.filter(c=>c.score>=Math.max(.5,best-.06)).sort((a,b)=>a.end-b.end).slice(0,12);
}
export function encodeLoopWav(buffer,start,end){
 const rate=buffer.sampleRate,first=Math.round(start*rate),last=Math.round(end*rate),channels=buffer.numberOfChannels;
 if(first<0||last>buffer.length||last<=first)throw new Error('Invalid loop bounds');const frames=last-first,bytes=new ArrayBuffer(44+frames*channels*2),v=new DataView(bytes);const text=(at,s)=>{for(let i=0;i<s.length;i++)v.setUint8(at+i,s.charCodeAt(i));};text(0,'RIFF');v.setUint32(4,bytes.byteLength-8,true);text(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);v.setUint32(24,rate,true);v.setUint32(28,rate*channels*2,true);v.setUint16(32,channels*2,true);v.setUint16(34,16,true);text(36,'data');v.setUint32(40,frames*channels*2,true);
 const data=Array.from({length:channels},(_,i)=>buffer.getChannelData(i));let at=44;for(let f=first;f<last;f++)for(let ch=0;ch<channels;ch++){const x=Math.max(-1,Math.min(1,data[ch][f]));v.setInt16(at,Math.round(x*(x<0?32768:32767)),true);at+=2;}return bytes;
}
