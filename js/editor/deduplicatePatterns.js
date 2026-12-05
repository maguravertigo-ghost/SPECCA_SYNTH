function canonical(value){
    if(Array.isArray(value))return value.map(canonical);
    if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])]));
    return value;
}
export function patternFingerprint(pattern){
    const {id,name,notes,...content}=pattern;
    return JSON.stringify(canonical({...content,notes:notes.map(({id,...note})=>canonical(note)).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))}));
}
export function deduplicatePatterns(sequence){
    const seen=new Map(),redirect=new Map(),kept=[];
    for(const pattern of sequence.patterns){const key=patternFingerprint(pattern),original=seen.get(key);if(original)redirect.set(pattern.id,original.id);else{seen.set(key,pattern);kept.push(pattern);}}
    if(!redirect.size)return 0;
    for(const clip of sequence.arrangement)clip.patternId=redirect.get(clip.patternId)??clip.patternId;
    const assignments=sequence.arrangementForm?.assignments;
    if(assignments)for(const [id,target] of redirect){if(id===target)continue;assignments[target]=[...new Set([...(assignments[target]??[]),...(assignments[id]??[])])].sort();delete assignments[id];}
    sequence.patterns=kept;return redirect.size;
}
