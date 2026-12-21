import test from 'node:test';import assert from 'node:assert/strict';
import {Sequence} from '../js/editor/sequence.js';import {splitPatternCopies} from '../js/editor/splitPattern.js';
test('equal copies retain original and placements, split crossing notes and shift source grid',()=>{
 const s=new Sequence(),p=s.addPattern({name:'Six bars',channel:0,lengthTicks:11520});
 p.notes=[{track:0,key:60,tick:3700,dur:300,vel:80},{track:0,key:64,tick:8000,dur:200,vel:99}];p.sourceGrid={step:120,offset:30};s.placePattern(p.id,0);
 const before=structuredClone(p),placements=structuredClone(s.arrangement);const parts=splitPatternCopies(s,p.id,3);
 assert.equal(parts.length,3);assert.deepEqual(p,before);assert.deepEqual(s.arrangement,placements);assert.equal(parts[0].lengthTicks,3840);
 assert.deepEqual(parts[0].notes.map(n=>[n.tick,n.dur]),[[3700,140]]);assert.deepEqual(parts[1].notes.map(n=>[n.tick,n.dur]),[[0,160]]);assert.equal(parts[2].notes[0].tick,320);assert.equal(parts[1].sourceGrid.offset,30-3840);
 assert.equal(new Set(s.patterns.map(p=>p.id)).size,4);parts[0].notes[0].key=1;assert.equal(p.notes[0].key,60);
});
test('split rejects bad counts, unequal tick sizes and automation transactionally',()=>{
 const s=new Sequence(),p=s.addPattern({lengthTicks:100});for(const n of [0,1,65,2.5,3,NaN])assert.throws(()=>splitPatternCopies(s,p.id,n));assert.equal(s.patterns.length,1);
 p.automation={fade:{points:[{x:0,y:1}]}};assert.throws(()=>splitPatternCopies(s,p.id,2),/автоматизацию/);assert.equal(s.patterns.length,1);
});
test('apply replaces only chosen placement with contiguous parts and keeps source',()=>{
 const s=new Sequence(),p=s.addPattern({lengthTicks:11520});const first=s.placePattern(p.id,1920),other=s.placePattern(p.id,24000);
 const parts=splitPatternCopies(s,p.id,3,{placementId:first.id});
 assert.equal(s.getPattern(p.id),p);assert.equal(s.arrangement.length,4);
 assert.deepEqual(s.arrangement.slice(0,3).map(c=>[c.patternId,c.startTick]),parts.map((p,i)=>[p.id,1920+i*3840]));
 assert.deepEqual(s.arrangement[3],other);assert.ok(!s.arrangement.some(c=>c.id===first.id));
});
test('invalid placement leaves original definitions and placements intact',()=>{
 const s=new Sequence(),p=s.addPattern({lengthTicks:600});s.placePattern(p.id,0);const before=s.toJSON();
 assert.throws(()=>splitPatternCopies(s,p.id,3,{placementId:'missing'}));assert.equal(s.toJSON(),before);
});
