// Copy equal tick intervals, keeping the original and all arrangement placements.
export function splitPatternCopies(sequence,id,parts){
 const original=sequence.getPattern(id);
 if(!original||!Number.isInteger(parts)||parts<2||parts>64)throw new Error('Число частей: 2–64 / Parts: 2–64');
 if(!Number.isSafeInteger(original.lengthTicks)||original.lengthTicks%parts!==0)throw new Error('Длина в ticks должна делиться поровну без округления. Выберите другое число частей.');
 const length=original.lengthTicks/parts;if(length<1)throw new Error('Слишком короткие части');
 if(original.automation&&Object.keys(original.automation).length)throw new Error('Паттерн содержит автоматизацию: разбиение пока недоступно, чтобы не потерять огибающие.');
 const drafts=Array.from({length:parts},(_,index)=>{
  const start=index*length,end=start+length;
  const notes=original.notes.flatMap(n=>{const a=Math.max(start,n.tick),b=Math.min(end,n.tick+n.dur);return b>a?[{...n,tick:a-start,dur:b-a}]:[];});
  const draft={name:`${original.name} · ${index+1}/${parts}`,channel:original.channel,lengthTicks:length,notes};
  if(original.comment!==undefined)draft.comment=original.comment;
  if(original.sourceGrid)draft.sourceGrid={...original.sourceGrid,offset:original.sourceGrid.offset-start};
  return draft;
 });
 const created=drafts.map(d=>Object.assign(sequence.addPattern(d),d));
 sequence.patterns=sequence.patterns.filter(p=>!created.includes(p));
 sequence.patterns.splice(sequence.patterns.indexOf(original)+1,0,...created);
 return created;
}
