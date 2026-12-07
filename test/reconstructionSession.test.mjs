import test from 'node:test';
import assert from 'node:assert/strict';
import {validateReconSession,assessCandidates,noteColor,invalidateEvidence,detectDrumAttacks,reconstructionSequence} from '../js/editor/reconstructionSession.js';
import {tabCandidates,midiCandidates} from '../js/editor/reconstruction.js';
import {writeArrangementMIDI} from '../js/editor/exportMidi.js';
import {importMidi} from '../js/editor/importMidi.js';
const note={key:69,start:.2,duration:.2,velocity:90,source:'MIDI',accepted:true,kind:'melody'};
test('session v2 validates references and candidates, preserves manual decisions/provenance but discards unverified evidence',()=>{
 const data={format:'SPECCA_RECONSTRUCTION',version:2,notes:[{...note,confirmed:true,evidence:{level:'high'},origin:{page:2,row:1,bar:1,timing:'estimated',injected:'ignore'},band:'high'}],references:[{id:'a',name:'stem.wav',role:'bass',offset:.5,volume:40,muted:true,solo:false,stereo:'side'}],active:'a',settings:{offset:.2,bpm:98,length:20,kick:36}};
 const session=validateReconSession(data);assert.equal(session.notes[0].confirmed,true);assert.equal(session.notes[0].origin.page,2);assert.equal(session.notes[0].origin.injected,undefined);assert.equal(session.notes[0].evidence,undefined);assert.equal(session.notes[0].band,'high');assert.equal(session.references[0].offset,.5);assert.equal(session.references[0].buffer,undefined);assert.equal(session.active,'a');assert.equal(session.settings.bpm,98);assert.equal(data.notes[0].evidence.level,'high');
 assert.throws(()=>validateReconSession({...data,notes:[{...note,key:999}]}));assert.throws(()=>validateReconSession({...data,references:[...data.references,...data.references]}));assert.throws(()=>validateReconSession({...data,settings:{length:300}}));
 assert.equal(validateReconSession({...data,notes:[],references:[]}).notes.length,0);
});
test('old draft v1 migrates without requiring WAV and accepts empty sessions',()=>{
 const s=validateReconSession({format:'SPECCA_RECONSTRUCTION',version:1,notes:[note],reference:'old.wav',settings:{stereo:'left'}});assert.equal(s.references[0].name,'old.wav');assert.equal(s.notes[0].kind,'melody');assert.equal(s.settings.stereo,'left');
});
test('pitch assessment separates support, harmonic ambiguity, weak evidence, and outside-section candidates',()=>{
 const values=new Float32Array(10*128);for(let f=0;f<10;f++){values[f*128+69]=.7;values[f*128+57]=1;values[f*128+81]=.4;}
 const ns=[note,{...note,key:81},{...note,key:72},{...note,start:20},{...note,kind:'drum',key:36}];const scored=assessCandidates(ns,{values,frames:10,hop:.04,max:1},{reference:'melody.wav',start:0});
 assert.equal(scored[0].evidence.level,'high');assert.equal(scored[1].evidence.level,'medium');assert.equal(scored[2].evidence.level,'low');assert.equal(scored[3].evidence,undefined);assert.equal(scored[4].evidence,undefined);assert.equal(ns[0].evidence,undefined);assert.notEqual(noteColor(scored[0]),noteColor(scored[2]));assert.equal(noteColor({...scored[0],accepted:false}),'#777');assert.equal(invalidateEvidence(scored)[0].evidence,undefined);
});
function drumFixture(){const rate=11025,samples=new Float32Array(rate*2);for(const t of [.2,.7,1.2])for(let i=0;i<rate*.15;i++)samples[Math.round(t*rate)+i]+=.8*Math.sin(2*Math.PI*70*i/rate)*Math.exp(-i/rate*30);for(const t of [.2,.45,.7,.95,1.2,1.45])for(let i=0;i<rate*.06;i++)samples[Math.round(t*rate)+i]+=.3*Math.sin(2*Math.PI*3500*i/rate)*Math.exp(-i/rate*80);return {rate,samples};}
test('band onset detector preserves overlapping low/high attacks, honors remaps/time offsets and does not quantize',()=>{
 const {rate,samples}=drumFixture(),hits=detectDrumAttacks(samples,rate,{start:2,offset:.5,mapping:{low:35,mid:40,high:46}});
 for(const band of ['low','high'])assert.ok(hits.some(n=>n.band===band&&Math.abs(n.start-1.7)<.02));assert.ok(hits.filter(n=>n.band==='low').length>=3);assert.ok(hits.filter(n=>n.band==='high').length>=6);assert.ok(hits.every(n=>n.kind==='drum'&&n.accepted&&n.confirmed===false));assert.ok(hits.some(n=>n.key===35));assert.equal(detectDrumAttacks(new Float32Array(rate),rate).length,0);assert.ok(hits.length<25);
});
test('mixed candidate export preserves drum channel identity and musical time conversion',()=>{
 const ns=[note,{...note,key:36,kind:'drum',start:.25}];const sequence=reconstructionSequence(ns,{tempo:120,toTick:s=>s*1000});assert.equal(sequence.channels.length,2);assert.equal(sequence.channels.find(c=>c.channel===9).isDrum,true);assert.equal(sequence.patterns.find(p=>p.channel===9).notes[0].tick,250);
 const roundtrip=importMidi(writeArrangementMIDI(reconstructionSequence(ns)));const candidates=midiCandidates(roundtrip,{includeDrums:true});assert.equal(candidates.length,2);assert.ok(candidates.some(n=>n.kind==='drum'&&n.key===36));assert.ok(candidates.some(n=>n.kind==='melody'&&n.key===69));
});
test('PDF candidates retain page, row, bar, string and estimated timing provenance',()=>{
 const pages=[{width:600,items:[{text:'e|',x:45,y:100,height:12,width:12},{text:'7',x:61.5,y:94,height:6.5,width:4},{text:'5',x:100,y:100,height:12,width:6}]}];const ns=tabCandidates(pages);assert.equal(ns[0].origin.page,1);assert.equal(ns[0].origin.bar,7);assert.equal(ns[0].origin.string,1);assert.equal(ns[0].origin.fret,5);assert.match(ns[0].origin.timing,/estimated/);
});
