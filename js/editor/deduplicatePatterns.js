function canonical(value){
    if(Array.isArray(value))return value.map(canonical);
    if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])]));
    return value;
}
export function patternFingerprint(pattern){
    const {id,name,notes,...content}=pattern;
    // Serialize each note once, not twice for every sort comparison. Keep exact,
    // canonical content (no lossy hashes) and order-independent note comparison.
    const noteKeys=notes.map(({id,...note})=>JSON.stringify(canonical(note))).sort();
    return JSON.stringify([canonical(content),noteKeys]);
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

// Keep distinct clips/positions, removing only identical placement content (except ID).
export function deduplicatePlacements(sequence){
    const seen=new Set(),before=sequence.arrangement.length;
    sequence.arrangement=sequence.arrangement.filter(({id,...clip})=>{
        const key=JSON.stringify(canonical(clip));if(seen.has(key))return false;seen.add(key);return true;
    });
    return before-sequence.arrangement.length;
}
