// Autonomous procedural composition. No network, model weights, audio or DOM.
export const LOCAL_SCALES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],mixolydian:[0,2,4,5,7,9,10],lydian:[0,2,4,6,7,9,11],phrygian:[0,1,3,5,7,8,10],harmonicMinor:[0,2,3,5,7,8,11],majorPentatonic:[0,2,4,7,9],minorPentatonic:[0,3,5,7,10],blues:[0,3,5,6,7,10]};
export const LOCAL_PRESETS={
 hook:{name:'Simple Hook',algorithm:'motif',mode:'major',density:55,variation:25,minKey:60,maxKey:84},
 pentatonic:{name:'Pentatonic Lead',algorithm:'motif',mode:'minorPentatonic',density:65,variation:35,minKey:60,maxKey:84},
 chip:{name:'Chiptune Riff',algorithm:'riff',mode:'minor',density:85,variation:30,minKey:60,maxKey:84},
 bass:{name:'Driving Bass',algorithm:'riff',mode:'minor',density:70,variation:20,minKey:36,maxKey:55},
 acid:{name:'Acid-style Sequence',algorithm:'walk',mode:'phrygian',density:90,variation:65,minKey:36,maxKey:60},
 trance:{name:'Trance Arpeggio',algorithm:'arpeggio',mode:'minor',density:95,variation:25,minKey:60,maxKey:84},
 ambient:{name:'Sparse Ambient',algorithm:'walk',mode:'lydian',density:20,variation:40,minKey:60,maxKey:84},
 funk:{name:'Syncopated Funk',algorithm:'riff',mode:'dorian',density:65,variation:50,minKey:48,maxKey:76},
 cinematic:{name:'Cinematic Question / Answer',algorithm:'answer',mode:'harmonicMinor',density:45,variation:35,minKey:55,maxKey:84},
 experiment:{name:'Generative Experiment',algorithm:'free',mode:'mixolydian',density:65,variation:90,minKey:48,maxKey:88},
};
export function seededRandom(seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return ()=>{h+=0x6d2b79f5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
export function generateLocalMelody({lengthTicks,ticksPerBar,tonic=0,mode='major',algorithm='motif',seed='1',take=0,density=55,variation=30,minKey=60,maxKey=84,maxLeap=7,gate=85,swing=0,humanize=0,arpOrder='bounce',ending='tonic',resolution=8}={}){
 if(!Number.isSafeInteger(lengthTicks)||lengthTicks<1||!Number.isFinite(ticksPerBar)||ticksPerBar<1||lengthTicks/ticksPerBar>1024)return [];
 if(!Number.isInteger(minKey)||!Number.isInteger(maxKey)||minKey<0||maxKey>127||minKey>maxKey)return [];
 const random=seededRandom(`${seed}:${take}`),pick=a=>a[Math.floor(random()*a.length)],scale=LOCAL_SCALES[mode]??LOCAL_SCALES.major,root=((tonic%12)+12)%12;
 const keys=Array.from({length:maxKey-minKey+1},(_,i)=>i+minKey).filter(k=>scale.includes((k-root+12)%12));if(!keys.length)return [];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));density=clamp(density,1,100)/100;variation=clamp(variation,0,100)/100;
 const subdivisions=[4,8,16].includes(Number(resolution))?Number(resolution):8,step=ticksPerBar/subdivisions;
 const motif=Array.from({length:subdivisions},(_,i)=>({hit:i===0||random()<density,offset:Math.floor(random()*5)-2}));
 const progression=[0,3,4,0],notes=[];let previous=keys[Math.floor(keys.length/2)],arpIndex=0;
 const bars=Math.ceil(lengthTicks/ticksPerBar);
 for(let bar=0;bar<bars;bar++){
  const base=bar*ticksPerBar,available=Math.min(ticksPerBar,lengthTicks-base),degree=progression[bar%4];
  const chordClasses=[0,2,4].map(n=>(root+scale[(degree+n)%scale.length])%12),chord=keys.filter(k=>chordClasses.includes(k%12));
  for(let i=0;i<subdivisions;i++){
   const local=Math.round(i*step);if(local>=available)break;
   const stable=algorithm==='motif'||algorithm==='answer'||algorithm==='riff';
   let hit=stable?motif[i].hit:(i===0||random()<density);
   if(stable&&bar>0&&random()<variation*.3)hit=!hit;
   if(i===0)hit=true;if(!hit)continue;
   const strong=i===0||i===Math.floor(subdivisions/2);let pool=strong&&chord.length?chord:keys;
   let key;
   if(algorithm==='arpeggio'){
    pool=chord.length?chord:keys;const n=pool.length,cycle=Math.max(1,2*n-2),j=arpIndex++;
    const index=arpOrder==='random'?Math.floor(random()*n):arpOrder==='down'?n-1-j%n:arpOrder==='up'?j%n:(j%cycle<n?j%cycle:cycle-j%cycle);key=pool[index];
   }else{
    let target=previous;
    if(algorithm==='free')target=pick(keys);
    else if(stable){const center=Math.floor(keys.length/2),answer=algorithm==='answer'&&bar%2===1;let offset=motif[i].offset;if(bar>0&&random()<variation)offset+=pick([-1,1]);if(algorithm==='riff')offset=Math.sign(offset);if(answer)offset=-offset;target=keys[clamp(center+offset,0,keys.length-1)];}
    else{const index=keys.indexOf(previous);target=keys[clamp(index+pick([-2,-1,-1,0,1,1,2]),0,keys.length-1)];}
    const near=pool.filter(k=>Math.abs(k-previous)<=maxLeap);if(near.length)pool=near;else{const allNear=keys.filter(k=>Math.abs(k-previous)<=maxLeap);if(allNear.length)pool=allNear;}
    key=pool.reduce((a,b)=>Math.abs(b-target)<Math.abs(a-target)?b:a,pool[0]);
   }
   notes.push({key,tick:Math.round(base+local+(i%2?step*clamp(swing,0,60)/100:0)),vel:clamp(Math.round((strong?99:80)+(random()-.5)*clamp(humanize,0,30)),1,127)});previous=key;
  }
 }
 if(!notes.length)return [];
 if(ending==='tonic'){
  const last=notes.at(-1),tonics=keys.filter(k=>k%12===root),near=tonics.filter(k=>notes.length<2||Math.abs(k-notes.at(-2).key)<=maxLeap);
  const candidates=near.length?near:tonics;if(candidates.length)last.key=candidates.reduce((a,b)=>Math.abs(b-last.key)<Math.abs(a-last.key)?b:a,candidates[0]);
 }
 const seen=new Set();return notes.filter(n=>n.tick<lengthTicks).filter(n=>{if(seen.has(n.tick))return false;seen.add(n.tick);return true;}).map((n,i,list)=>({...n,dur:Math.max(1,Math.min(lengthTicks-n.tick,Math.round(((list[i+1]?.tick??lengthTicks)-n.tick)*clamp(gate,10,100)/100)))}));
}
