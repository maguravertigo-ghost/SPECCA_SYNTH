import test from 'node:test';import assert from 'node:assert/strict';
import {estimateSourceGrid,sourceGridLines,sourceGridSnap,validSourceGrid} from '../js/editor/sourceGrid.js';
import {Sequence} from '../js/editor/sequence.js';
test('source grid estimates offset and repeating interval from jittered onsets',()=>{
 const notes=Array.from({length:40},(_,i)=>({tick:37+i*137+(i%3-1)*2}));const g=estimateSourceGrid(notes,480);
 assert.ok(Math.abs(g.step-137)<1);assert.ok(Math.abs(g.offset-37)<3);assert.ok(g.confidence>.95);
 assert.ok(Math.abs(sourceGridSnap(180,g)-174)<3);
});
test('source grid sparse input and malformed grids are safe, dense line count bounded',()=>{
 assert.throws(()=>estimateSourceGrid([{tick:0},{tick:0},{tick:120}]));assert.equal(validSourceGrid({step:0,offset:0}),false);
 assert.deepEqual(sourceGridLines({step:0,offset:0},0,100),[]);assert.ok(sourceGridLines({step:1,offset:0},0,1e8).length<=4096);
});
test('source grid survives project sequence roundtrip without moving notes or changing tempo',()=>{
 const s=new Sequence(),p=s.addPattern({lengthTicks:1920});s.addNote(p.id,{track:0,key:60,tick:41,dur:100});p.sourceGrid={step:137,offset:37,visible:false,snap:true};
 const loaded=Sequence.fromJSON(s.toJSON());assert.deepEqual(loaded.getPattern(p.id).sourceGrid,p.sourceGrid);assert.equal(loaded.getPattern(p.id).notes[0].tick,41);assert.equal(loaded.tempo,s.tempo);
});
