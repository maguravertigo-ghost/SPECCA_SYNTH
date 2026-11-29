import test from 'node:test';
import assert from 'node:assert/strict';
import {Sequence} from '../js/editor/sequence.js';
import {extractPhraseSource,validatePhraseLibrary,mergePhraseLibraries,emptyPhraseLibrary,libraryPhraseBar} from '../js/editor/phraseLibrary.js';
import {generateTrack} from '../js/editor/trackGenerator.js';
function fixture(){const s=new Sequence({channels:[{channel:0,program:73,name:'Lead'},{channel:1,program:32,name:'Bass'},{channel:9,isDrum:true,name:'Kit'},{channel:2,program:0,name:'Harmony'}]});
for(const c of s.channels){const p=s.addPattern({channel:c.channel,lengthTicks:3840});for(let i=0;i<8;i++){for(const key of c.channel===9?[i%2?38:36]:c.channel===1?[36+i%3]:c.channel===2?[60,64,67]:[72+[0,2,4,7][i%4]])s.addNote(p.id,{track:c.channel,key,tick:i*480,dur:240,vel:90});}s.placePattern(p.id,0);s.placePattern(p.id,3840);}return s;}
const library=()=>{const {source,phrases}=extractPhraseSource(fixture(),{name:'Castle.mid',collection:'Castle',hash:'castle:bars2'});return validatePhraseLibrary({version:1,sources:[source],phrases});};
const musical=s=>s.patterns.map(p=>[p.channel,p.notes.map(n=>[n.tick,n.key,n.dur,n.vel])]);
test('extraction deduplicates repeated phrases, classifies four roles and never mutates the source',()=>{const s=fixture(),before=s.toJSON();const {source,phrases}=extractPhraseSource(s,{name:'Example.mid',bars:2,collection:'Games'});assert.equal(s.toJSON(),before);assert.equal(phrases.length,4);assert.deepEqual(new Set(phrases.map(p=>p.role)),new Set(['lead','bass','chords','drums']));assert.equal(source.beatsPerBar,4);assert.ok(phrases.every(p=>p.notes.every(n=>n.beat>=0&&n.beat+n.duration<=8)));});
test('JSON schema rejects malformed notes, orphan references, unsupported versions and untrusted roles',()=>{const good=library();assert.deepEqual(validatePhraseLibrary(JSON.parse(JSON.stringify(good))),good);for(const edit of [l=>l.version=2,l=>l.phrases[0].sourceId='missing',l=>l.phrases[0].notes[0].key=128,l=>l.phrases[0].notes[0].duration=1e9,l=>l.phrases[0].role='code',l=>l.sources.push({...l.sources[0]})]){const bad=structuredClone(good);edit(bad);assert.throws(()=>validatePhraseLibrary(bad));}});
test('merging same MIDI/backup is idempotent and source collections remain independent',()=>{const l=library();const a=mergePhraseLibraries(emptyPhraseLibrary(),l);const b=mergePhraseLibraries(a,l);assert.equal(b.sources.length,1);assert.equal(b.phrases.length,4);const copy=structuredClone(l);copy.sources[0].collection='Other';const c=mergePhraseLibraries(b,copy);assert.equal(c.sources.length,2);assert.equal(c.phrases.length,8);assert.notEqual(c.sources[0].id,c.sources[1].id);});
test('library is actually used by seeded generation, collection/role/meter guards and harmonic mapping work',()=>{const l=library(),before=JSON.stringify(l),config={seed:17,bars:16,library:l,libraryMode:'library',libraryCollections:['Castle'],libraryVariation:.3};const a=generateTrack(config),b=generateTrack(config),rules=generateTrack({seed:17,bars:16});assert.deepEqual(musical(a),musical(b));assert.notDeepEqual(musical(a),musical(rules));assert.equal(JSON.stringify(l),before);assert.equal(a.generationInfo.kind,'phrase-library');assert.deepEqual(Sequence.fromJSON(a.toJSON()).generationInfo,a.generationInfo);assert.throws(()=>generateTrack({...config,libraryCollections:['Missing']}),/compatible/);assert.throws(()=>generateTrack({...config,libraryRoles:[]}),/compatible/);const waltz=structuredClone(l);waltz.phrases.forEach(p=>p.beatsPerBar=3);assert.throws(()=>generateTrack({...config,library:waltz}),/compatible/);const p=l.phrases.find(p=>p.role==='lead');const notes=libraryPhraseBar(p,{tonic:2,mode:'minor',degree:0,variation:0,random:()=>.5});assert.ok(notes.length);assert.ok(notes.every(n=>[2,4,5,7,9,10,0].includes(n.key%12)));for(const p of a.patterns)assert.ok(p.notes.every(n=>n.tick>=0&&n.tick+n.dur<=p.lengthTicks));});

test('pattern insertion preserves source notes, repeats/clips by beats and transposes without mutation',async()=>{
    const {phrasePatternNotes}=await import('../js/editor/phraseLibrary.js');
    const phrase={bars:1,beatsPerBar:3,notes:[{key:72,beat:0,duration:1,velocity:83},{key:76,beat:2,duration:1,velocity:97}]};
    const before=JSON.stringify(phrase);
    assert.deepEqual(phrasePatternNotes(phrase,{lengthTicks:2000,timeDivision:480}),[
        {key:72,tick:0,dur:480,vel:83},{key:76,tick:960,dur:480,vel:97},{key:72,tick:1440,dur:480,vel:83}]);
    assert.deepEqual(phrasePatternNotes(phrase,{lengthTicks:1100,timeDivision:480,transpose:2}),[
        {key:74,tick:0,dur:480,vel:83},{key:78,tick:960,dur:140,vel:97}]);
    assert.equal(JSON.stringify(phrase),before);
    assert.deepEqual(phrasePatternNotes(phrase,{lengthTicks:0,timeDivision:480}),[]);
});
