import test from 'node:test';import assert from 'node:assert/strict';
import {pitchSpectrum,SPECTRUM_RATE} from '../js/editor/spectrogram.js';
import {ghostNotesBelow} from '../js/editor/ghostNotes.js';import {Sequence} from '../js/editor/sequence.js';
test('pitch spectrogram maps 440/261.63 Hz to A4/C4 and silence stays silent',()=>{
 for(const [frequency,key] of [[440,69],[261.625565,60],[880,81]]){const data=Float32Array.from({length:8192},(_,i)=>.7*Math.sin(2*Math.PI*frequency*i/SPECTRUM_RATE));const spectrum=pitchSpectrum(data);assert.equal(spectrum.indexOf(Math.max(...spectrum)),key);assert.ok(spectrum[key]>.3);}
 assert.ok(pitchSpectrum(new Float32Array(8192)).every(x=>x===0));
});
test('audio Ghost selects only overlapping clips at the chosen placement without changing project',()=>{
 const s=new Sequence({channels:[{channel:0},{channel:1,kind:'audio',name:'Reference'}],audioClips:[{id:'wav',channel:1,startSeconds:3,duration:5,offsetSeconds:2},{id:'outside',channel:1,startSeconds:20,duration:3}]});const p=s.addPattern({channel:0,lengthTicks:1920});s.placePattern(p.id,0);const place=s.placePattern(p.id,3840);const before=s.toJSON();const result=ghostNotesBelow(s,p,{placementId:place.id});assert.equal(result.origin,3840);assert.equal(result.end,5760);assert.deepEqual(result.audio.map(c=>c.id),['wav']);assert.equal(result.notes.length,0);assert.equal(s.toJSON(),before);
});
