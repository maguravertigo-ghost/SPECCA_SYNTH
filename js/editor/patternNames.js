// Names are labels, not identities. Never merge pattern definitions by name.
export function uniquePatternName(patterns,channel,name='Pattern'){
    const lane=patterns.filter(p=>p.channel===channel),names=new Set(lane.map(p=>p.name));
    if(!names.has(name))return name;
    if(/^\d+\.\d+$/.test(name)){
        const prefix=`${channel+1}.`;
        const highest=lane.reduce((max,p)=>{const n=p.name?.startsWith(prefix)?Number(p.name.slice(prefix.length)):NaN;return Number.isSafeInteger(n)?Math.max(max,n):max;},0);
        return `${prefix}${highest+1}`;
    }
    let i=2;while(names.has(`${name} · copy ${i}`))i++;
    return `${name} · copy ${i}`;
}
export function patternOptions(patterns){
    const counts=new Map();for(const p of patterns)counts.set(p.name,(counts.get(p.name)??0)+1);
    return patterns.map((p,index)=>({id:p.id,label:counts.get(p.name)>1?`${p.name} [#${index+1}]`:p.name}));
}

export function patternPalette(sequence,channel){
    const patterns=[...new Map(sequence.patterns.filter(p=>p.channel===channel).map(p=>[p.id,p])).values()];
    return patternOptions(patterns).map(option=>{
        const assigned=sequence.arrangementForm?.assignments?.[option.id]??[];
        const letters=[...'ABCD'].filter(letter=>assigned.includes(letter));
        return {...option,phrases:letters.length?`[${letters.join(', ')}]`:''};
    });
}
