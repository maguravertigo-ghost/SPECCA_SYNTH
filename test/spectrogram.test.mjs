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
import {spectrumNotes} from '../js/editor/spectrumNotes.js';
test('real FFT resolves a simultaneous C major triad into polyphonic note candidates',()=>{
 const size=4096,keys=[60,64,67],samples=Float32Array.from({length:size},(_,i)=>keys.reduce((sum,key)=>sum+.2*Math.sin(2*Math.PI*440*2**((key-69)/12)*i/SPECTRUM_RATE),0));
 const powers=pitchSpectrum(samples,SPECTRUM_RATE,size),peak=Math.max(...powers),pixels=new Uint8Array(10*128);
 for(let x=0;x<10;x++)for(let k=0;k<128;k++)pixels[x*128+k]=Math.round(Math.max(0,Math.min(1,(20*Math.log10(Math.max(1e-10,powers[k])/peak)+60)/60))*255);
 const notes=spectrumNotes([{pixels,startTick:0,endTick:1000}],{mode:'poly',lengthTicks:1000,minTicks:100,harmonicDb:0,threshold:80});
 assert.deepEqual(notes.map(n=>n.key),keys);assert.ok(notes.every(n=>n.tick===0&&n.dur===1000));
});
test('all supported FFT windows map a stable A4 tone correctly',()=>{for(const size of [2048,4096,8192]){const samples=Float32Array.from({length:size},(_,i)=>.5*Math.sin(2*Math.PI*440*i/SPECTRUM_RATE)),powers=pitchSpectrum(samples,SPECTRUM_RATE,size);assert.equal(powers.indexOf(Math.max(...powers)),69);}});
