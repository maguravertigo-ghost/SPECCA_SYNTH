// A timing aid inferred from note onsets, not a beat/downbeat transcription.
export function validSourceGrid(g){return !!g&&Number.isFinite(g.step)&&g.step>=1&&Number.isFinite(g.offset)&&Math.abs(g.offset)<=1e9;}
export function estimateSourceGrid(notes,timeDivision=480){
 const onsets=[...new Set(notes.map(n=>Math.round(n.tick)).filter(t=>Number.isFinite(t)&&t>=0))].sort((a,b)=>a-b).slice(0,2048);
 if(onsets.length<4)throw new Error('Нужно минимум 4 разных начала нот / Need at least four onsets');
 const min=Math.max(2,timeDivision/12),max=timeDivision*1.5;let best=null;
 // Phase coherence rewards a repeating pulse; modest coarse-step preference
 // avoids always choosing the finest possible subdivision.
 for(let step=min;step<=max;step+=Math.max(.5,timeDivision/960)){
  let x=0,y=0;for(const t of onsets){const a=t/step*Math.PI*2;x+=Math.cos(a);y+=Math.sin(a);}
  const coherence=Math.hypot(x,y)/onsets.length,score=coherence-.035*Math.log2(max/step);
  if(!best||score>best.score){const phase=Math.atan2(y,x)/(Math.PI*2);best={step,offset:((phase*step)%step+step)%step,confidence:coherence,score};}
 }
 return {version:1,step:best.step,offset:best.offset,confidence:best.confidence,visible:true,snap:false,method:'note-onsets'};
}
export function sourceGridSnap(tick,g){return validSourceGrid(g)?Math.round(g.offset+Math.round((tick-g.offset)/g.step)*g.step):Math.round(tick);}
export function sourceGridLines(g,first,last,maxLines=4096){
 if(!validSourceGrid(g)||last<first)return [];const count=Math.floor((last-first)/g.step)+2,stride=Math.max(1,Math.ceil(count/maxLines));const lines=[];
 let index=Math.ceil((first-g.offset)/g.step);index=Math.ceil(index/stride)*stride;
 for(let t=g.offset+index*g.step;t<=last&&lines.length<maxLines;t=g.offset+(index+=stride)*g.step)lines.push(t);
 return lines;
}
