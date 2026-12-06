import test from 'node:test';import assert from 'node:assert/strict';
import {generateTrack} from '../js/editor/trackGenerator.js';
import {writeArrangementMIDI} from '../js/editor/exportMidi.js';
import {BasicMIDI} from '../main.min.js';
const snapshot=s=>s.patterns.map(p=>[p.channel,p.notes.map(({key,tick,dur,vel})=>[key,tick,dur,vel])]);
const base={compositionMode:'phrase',bars:16,seed:123,evolution:true,phraseVariation:75};
test('five-part phrase tracks deterministic across requested styles and export five MIDI lanes',()=>{for(const style of ['pop','jazz','trance','techno','dnb']){
 const a=generateTrack({...base,style});assert.deepEqual(snapshot(a),snapshot(generateTrack({...base,style})));assert.deepEqual(a.channels.map(c=>c.channel),[0,1,2,3,9]);assert.equal(a.arrangement.length,20);assert.ok(a.patterns.every(p=>p.notes.length&&p.notes.every(n=>n.track===p.channel&&n.tick>=0&&n.dur>0&&n.tick+n.dur<=p.lengthTicks&&n.key>=0&&n.key<=127)));
 const parsed=BasicMIDI.fromArrayBuffer(writeArrangementMIDI(a)),sounding=new Set(parsed.tracks.flatMap(t=>t.events).filter(e=>(e.statusByte&0xf0)===0x90&&e.data[1]).map(e=>e.statusByte&15));assert.equal(sounding.size,5);
}});
test('every lead, bass and arpeggio onset shares its section chord classes',()=>{const a=generateTrack({...base,style:'jazz'});for(let section=0;section<4;section++){
 const patterns=a.arrangement.filter(c=>c.startTick===section*7680).map(c=>a.patterns.find(p=>p.id===c.patternId)),chords=patterns.find(p=>p.channel===1).notes;
 for(const p of patterns.filter(p=>[0,2,3].includes(p.channel)))for(const n of p.notes){const active=chords.filter(c=>c.tick<=n.tick&&c.tick+c.dur>n.tick);assert.ok(active.some(c=>c.key%12===n.key%12));}
}});
test('selected phrase drives the ensemble, stays immutable; variation affects lead not preset drums',()=>{const phrase={name:'Fixture',lengthTicks:1920,ticksPerBar:1920,notes:[{key:60,tick:0,dur:240,vel:90},{key:64,tick:480,dur:240,vel:80},{key:67,tick:960,dur:240,vel:85}]},before=structuredClone(phrase);
 const a=generateTrack({...base,basePhrase:phrase}),b=generateTrack({...base,basePhrase:phrase,phraseVariation:0});assert.deepEqual(phrase,before);assert.equal(a.generationInfo.source,'Fixture');assert.notDeepEqual(snapshot(a).filter(([ch])=>ch===0),snapshot(b).filter(([ch])=>ch===0));assert.deepEqual(snapshot(a).filter(([ch])=>ch===9),snapshot(b).filter(([ch])=>ch===9));assert.equal(a.patterns.find(p=>p.channel===0).notes.length,12);
 assert.throws(()=>generateTrack({...base,basePhrase:{lengthTicks:10,notes:[]}}),/usable/);
});
