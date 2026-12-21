import test from 'node:test';
import assert from 'node:assert/strict';
import {Sequence} from '../js/editor/sequence.js';
import {stereoSamples,midiCandidates,chordCandidates,tabCandidates,refineAttacks} from '../js/editor/reconstruction.js';
test('reconstruction stereo modes expose phase cancellation without altering source',()=>{
 const l=new Float32Array([1,.5,-1]),r=new Float32Array([-1,.5,1]),buffer={numberOfChannels:2,getChannelData:i=>i?r:l};
 assert.deepEqual([...stereoSamples(buffer,'mid')],[0,.5,0]);assert.deepEqual([...stereoSamples(buffer,'side')],[1,0,-1]);assert.deepEqual([...stereoSamples(buffer,'left')],[...l]);assert.deepEqual([...stereoSamples(buffer,'right')],[...r]);
 assert.deepEqual([...stereoSamples({numberOfChannels:1,getChannelData:()=>l},'side')],[0,0,0]);assert.deepEqual([...l],[1,.5,-1]);
});
test('chord hypothesis understands accidentals, sevenths and sus; ignores headings and does not invent repeats',()=>{
 const notes=chordCandidates('G major\n98\nCouplet\nD C D\nPartie ×7\nBb Am7 Dsus4',120,4);
 assert.equal(notes.length,19);assert.deepEqual(notes.slice(0,3).map(n=>n.key),[50,54,57]);assert.deepEqual(notes.filter(n=>n.start===8).map(n=>n.key),[57,60,64,67]);assert.equal(notes.at(-1).start,10);assert.throws(()=>chordCandidates('nothing'));assert.throws(()=>chordCandidates('G',0));
});
test('MIDI candidates preserve placed note seconds and exclude drums',()=>{
 const seq=new Sequence({tempo:120});const p=seq.createChannelPattern(0);seq.addNote(p.id,{key:60,tick:480,dur:480,vel:88,track:0});seq.placePattern(p.id,1920);const drum=seq.createChannelPattern(9);seq.addNote(drum.id,{key:36,tick:0,dur:120,vel:100,track:9});seq.placePattern(drum.id,0);
 const ns=midiCandidates(seq);assert.equal(ns.length,1);assert.equal(ns[0].start,2.5);assert.equal(ns[0].duration,.5);assert.equal(ns[0].velocity,88);
});
test('Jam text tab extraction maps string/fret, capo and simultaneous notes; refuses unsupported PDFs',()=>{
 const pages=[{width:600,items:[{text:'e|',x:45,y:100,height:12,width:12},{text:'1',x:61.5,y:94,height:6.5,width:4},{text:'5',x:100,y:100,height:12,width:6},{text:'7',x:100,y:131.5,height:12,width:6}]}];
 const ns=tabCandidates(pages,{bpm:120,capo:5});assert.equal(ns.length,2);assert.deepEqual(ns.map(n=>n.key),[62,74]);assert.equal(ns[0].start,ns[1].start);assert.equal(ns[0].source,'Jam tab (estimated rhythm)');assert.throws(()=>tabCandidates([]));assert.throws(()=>tabCandidates(pages,{bpm:0}));
});
test('attack refinement is bounded, immutable, preserves pitches/durations and ignores silence/outside region',()=>{
 const rate=11025,a=new Float32Array(rate);for(let i=Math.round(.53*rate);i<.6*rate;i++)a[i]=.6;
 const ns=[{key:69,start:.5,duration:.2,accepted:true},{key:60,start:2,duration:.3}];const result=refineAttacks(ns,a,rate);
 assert.ok(result[0].start>.51&&result[0].start<.55);assert.ok(Math.abs(result[0].attackShift)<=.08);assert.equal(result[0].key,69);assert.equal(result[0].duration,.2);assert.equal(ns[0].start,.5);assert.equal(result[1].start,2);assert.equal(refineAttacks(ns,new Float32Array(rate),rate)[0].start,.5);
});
