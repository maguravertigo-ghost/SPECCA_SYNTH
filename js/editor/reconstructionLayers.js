export function ensureLayers(notes,layers=[]){
 const result=layers.map(l=>({...l})),known=new Set(result.map(l=>l.id));
 for(const n of notes){n.layerId??='legacy';if(!known.has(n.layerId)){result.push({id:n.layerId,name:n.layerId==='legacy'?'Imported draft':n.layerId,visible:true,audible:true,included:true});known.add(n.layerId);}}return result;
}
export function assembleLayers(notes,layers,flag='included',tolerance=.06){
 const enabled=new Set(layers.filter(l=>l[flag]).map(l=>l.id));
 const candidates=notes.filter(n=>n.accepted&&enabled.has(n.layerId)).sort((a,b)=>Number(!!b.confirmed)-Number(!!a.confirmed)||a.start-b.start);
 const result=[],byPitch=new Map();
 for(const n of candidates){const kind=n.kind==='drum'?'drum':'melody',key=kind+':'+n.key,bucket=byPitch.get(key)??[];
  const duplicate=bucket.find(b=>b.layerId!==n.layerId&&Math.abs(b.start-n.start)<=tolerance);
  if(duplicate)continue;const copy={...n};bucket.push(copy);byPitch.set(key,bucket);result.push(copy);
 }return result.sort((a,b)=>a.start-b.start||a.key-b.key);
}
export function compareLayers(notes,layers,tolerance=.06){
 const visible=new Set(layers.filter(l=>l.visible).map(l=>l.id)),sorted=notes.map((n,index)=>({n,index})).filter(({n})=>n.accepted&&visible.has(n.layerId)).sort((a,b)=>a.n.start-b.n.start);
 const results=new Map();for(let i=0;i<sorted.length;i++){const {n,index}=sorted[i];
  for(let j=i-1;j>=0&&n.start-sorted[j].n.start<=tolerance;j--){const other=sorted[j];if(other.n.layerId===n.layerId||(other.n.kind==='drum')!==(n.kind==='drum'))continue;const same=other.n.key===n.key;const update=(id)=>{const r=results.get(id)??{match:0,conflict:0,octave:0};if(same)r.match++;else{r.conflict++;if(Math.abs(other.n.key-n.key)===12)r.octave++;}results.set(id,r);};update(index);update(other.index);}
 }return results;
}
export function validateLayers(input){
 if(input==null)return [];if(!Array.isArray(input)||input.length>64)throw new Error('Maximum 64 candidate layers');const ids=new Set();return input.map(l=>{if(!l||typeof l.id!=='string'||!l.id||ids.has(l.id.slice(0,100))||typeof l.name!=='string')throw new Error('Invalid layer');ids.add(l.id.slice(0,100));return {id:l.id.slice(0,100),name:l.name.slice(0,200),visible:l.visible!==false,audible:l.audible!==false,included:l.included!==false};});
}
