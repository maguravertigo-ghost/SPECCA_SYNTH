// Browser-local seed bookmarks. Storage is optional (private mode / quota).
const KEY='specca.localMelody.seeds.v1';
const valid=value=>typeof value==='string'&&value.trim()!==''&&value.length<=80;
export function createLocalSeedHistory(storage){
 let saved={recent:[],pinned:null};
 try{const data=JSON.parse(storage?.getItem(KEY)||'null');if(data)saved={recent:[...new Set((Array.isArray(data.recent)?data.recent:[]).filter(valid))].slice(0,10),pinned:valid(data.pinned)?data.pinned:null};}catch{}
 const persist=()=>{try{storage?.setItem(KEY,JSON.stringify(saved));}catch{}};
 return {
  get recent(){return [...saved.recent];},get pinned(){return saved.pinned;},
  remember(seed){if(!valid(seed))return;saved.recent=[seed,...saved.recent.filter(s=>s!==seed)].slice(0,10);persist();},
  pin(seed){saved.pinned=valid(seed)?seed:null;persist();}
 };
}
