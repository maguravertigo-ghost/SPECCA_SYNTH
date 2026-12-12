// Local boundary refinement only: never changes samples, gain, or musical content.
export function refineLoopSeam(buffer,start,end,radiusSeconds=.01){
 const rate=buffer.sampleRate,length=buffer.length,channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i));
 const first=Math.round(start*rate),last=Math.round(end*rate),radius=Math.round(Math.min(.01,Math.max(0,radiusSeconds))*rate);
 if(!(first>=0&&last<=length&&last>first))throw new Error('Invalid loop bounds');
 function candidates(center,isEnd){const out=[];for(let i=Math.max(isEnd?first+1:0,center-radius);i<=Math.min(isEnd?length:last-1,center+radius);i++){
 let energy=0,slope=0;for(const a of channels){const v=a[isEnd?i-1:i];energy+=v*v;const delta=(a[Math.min(length-1,i)]??0)-(a[Math.max(0,i-1)]??0);slope+=delta*delta;}
 out.push({i,cost:energy+slope*.25+1e-8*Math.abs(i-center)/Math.max(1,radius)});
 }return out.sort((a,b)=>a.cost-b.cost).slice(0,32);}
 let best=null;for(const a of candidates(first,false))for(const b of candidates(last,true)){if(b.i<=a.i)continue;let jump=0;for(const ch of channels)jump+=(ch[a.i]-ch[b.i-1])**2;const cost=jump*4+a.cost+b.cost;if(!best||cost<best.cost)best={start:a.i/rate,end:b.i/rate,cost,jump:Math.sqrt(jump/channels.length)};}
 return best;
}
