import assert from 'node:assert/strict';
import test from 'node:test';
import { DRUM_GROOVES, DRUM_SECTIONS, euclideanPulses, generatePatternNotes, withoutNoteConflicts } from '../js/editor/noteGenerator.js';

const base = { lengthTicks: 1920, ticksPerBar: 1920, stepsPerBar: 16, random: () => 0 };
const inRange = (notes, length) => notes.every(n => Number.isInteger(n.tick) && Number.isInteger(n.dur) &&
    n.tick >= 0 && n.dur > 0 && n.tick + n.dur <= length && n.key >= 0 && n.key <= 127);

test('a one-bar chord pattern gives two in-key triads', () => {
    const notes = generatePatternNotes(base);
    assert.equal(notes.length, 6);
    assert.deepEqual(notes.filter(n => n.tick === 0).map(n => n.key), [60, 64, 67]);
    assert.notDeepEqual(notes.slice(0, 3).map(n => n.key), notes.slice(3).map(n => n.key));
    assert.ok(inRange(notes, base.lengthTicks));
});

test('minor arpeggios are in scale and do not cross a short pattern ending', () => {
    const config = { ...base, lengthTicks: 1945, tonic: 9, mode: 'minor', style: 'arpeggio' };
    const notes = generatePatternNotes(config);
    const minor = [0, 2, 3, 5, 7, 8, 10];
    assert.ok(notes.length > 5);
    assert.equal(new Set(notes.map(n => n.tick)).size, notes.length);
    assert.ok(notes.every(n => minor.includes((n.key - 9) % 12)));
    assert.ok(inRange(notes, config.lengthTicks));
    assert.equal(notes.at(-1).tick, 1920);
});

test('drum grooves use General MIDI percussion and respect 3/4 or tiny patterns', () => {
    const notes = generatePatternNotes({ ...base, isDrum: true, lengthTicks: 1440, ticksPerBar: 1440, stepsPerBar: 12, style: 'half-time' });
    assert.deepEqual([...new Set(notes.map(n => n.key))].sort(), [36, 38, 42]);
    assert.ok(notes.every(n => n.tick % 120 === 0));
    assert.ok(inRange(notes, 1440));
    assert.ok(inRange(generatePatternNotes({ ...base, lengthTicks: 1, style: 'syncopated' }), 1));
});

test('append preserves existing notes and skips only same-pitch overlaps', () => {
    const existing = [{ key: 60, tick: 100, dur: 10 }, { key: 60, tick: 115, dur: 10 }];
    const generated = [
        { key: 60, tick: 0, dur: 100 }, { key: 60, tick: 95, dur: 10 }, { key: 60, tick: 108, dur: 10 },
        { key: 61, tick: 95, dur: 10 }, { key: 60, tick: 125, dur: 8 },
    ];
    assert.deepEqual(withoutNoteConflicts(generated, existing), [generated[0], generated[3], generated[4]]);
    assert.equal(existing[0].dur, 10);
});


test('Piano Roll Melody uses a monophonic, in-key phrase in each chord span', () => {
    const notes = generatePatternNotes({ ...base, tonic: 5, mode: 'minor', style: 'melody' });
    assert.ok(notes.length > 6);
    assert.ok(inRange(notes, base.lengthTicks));
    assert.ok(notes.every((n, i) => [0, 2, 3, 5, 7, 8, 10].includes((n.key - 5) % 12) &&
        (i === 0 || n.tick >= notes[i - 1].tick + notes[i - 1].dur)));
});


test('Euclidean pulses fill the cycle evenly and rotate without changing hit count', () => {
    for (const [steps, hits] of [[16, 5], [16, 7], [12, 5], [1, 1]]) {
        const pulses = euclideanPulses(steps, hits, -1);
        const gaps = pulses.map((v, i) => (pulses[i + 1] ?? pulses[0] + steps) - v);
        assert.equal(pulses.length, hits);
        assert.ok(Math.max(...gaps) - Math.min(...gaps) <= 1);
    }
    const groove = generatePatternNotes({ ...base, isDrum: true, style: 'euclidean' });
    assert.equal(groove.filter(n => n.key === 36).length, 5);
    assert.equal(groove.filter(n => [42, 46].includes(n.key)).length, 7);
});


test('genre grooves use distinct MIDI rhythms and every section stays within a partial final bar', () => {
    const groove = style => generatePatternNotes({ ...base, style, isDrum: true });
    const kicks = style => groove(style).filter(n => n.key === 36).map(n => n.tick);
    assert.deepEqual(kicks('techno'), [0, 480, 960, 1440]);
    assert.deepEqual(kicks('dnb'), [0, 840, 1200]);
    assert.deepEqual(kicks('rnb'), [0, 720, 1200, 1800]);
    const lengthTicks = 2600;
    for (const [, style] of DRUM_GROOVES) for (const [, section] of DRUM_SECTIONS) {
        const notes = generatePatternNotes({ ...base, lengthTicks, isDrum: true, style, section });
        assert.ok(inRange(notes, lengthTicks));
        if (section === 'fill') assert.ok(notes.some(n => [45, 47, 50].includes(n.key) && n.tick > 2240));
        if (section === 'ending') assert.deepEqual(notes.filter(n => n.tick >= 1920).map(n => n.key), [36, 49]);
        if (section === 'breakdown') assert.ok(!notes.some(n => n.key === 36));
    }
});

test('genre bass presets use different rhythmic shapes and complement in-key melodies', () => {
    const args = { ...base, mode: 'minor', tonic: 0, style: 'bass' };
    const techno = generatePatternNotes({ ...args, preset: 'techno' });
    const trance = generatePatternNotes({ ...args, preset: 'trance' });
    const melody = generatePatternNotes({ ...args, style: 'melody', preset: 'techno' });
    assert.ok(techno.length > trance.length);
    assert.equal(techno[0].tick, 0);
    assert.ok(trance[0].tick > 0);
    const scale = [0, 2, 3, 5, 7, 8, 10];
    assert.ok([...techno, ...trance].every(n => n.key < 55 && scale.includes(n.key % 12)));
    assert.ok(melody.every(n => n.key > 60 && scale.includes(n.key % 12)));
    assert.ok(inRange([...techno, ...trance, ...melody], args.lengthTicks));
});

test('melodic sections change phrasing for bass, melody, arpeggios and chords without escaping key or bounds', () => {
    for (const style of ['bass', 'melody', 'arpeggio', 'chords', 'syncopated']) {
        for (const lengthTicks of [1, 60, 1920, 2600, 7680]) {
            const args = { ...base, style, lengthTicks, mode: 'minor', tonic: 2, preset: 'techno', random: () => .2 };
            const main = generatePatternNotes(args);
            for (const section of ['intro', 'breakdown', 'fill', 'ending']) {
                const notes = generatePatternNotes({ ...args, section });
                assert.ok(notes.length > 0);
                assert.ok(inRange(notes, lengthTicks));
                assert.ok(notes.every(n => [0, 2, 3, 5, 7, 8, 10].includes((n.key - 2 + 120) % 12)));
                assert.ok(notes.every(n => Number.isInteger(n.tick) && Number.isInteger(n.dur) && n.vel > 0 && n.vel <= 127));
                if (section === 'ending') assert.ok(notes.some(n => n.tick >= Math.floor(lengthTicks / 2) && n.key % 12 === 2));
                if (section === 'intro' || section === 'breakdown') assert.ok(notes.length <= main.length);
                if (lengthTicks >= 1920) assert.notDeepEqual(notes, main);
            }
        }
    }
});

test('Dance is exposed as a shared drum groove and melodic/track genre',async()=>{
 const {MUSIC_PRESETS}=await import('../js/editor/noteGenerator.js');
 assert.ok(DRUM_GROOVES.some(([label,id])=>id==='dance'&&label.includes('Dance')));
 assert.equal(MUSIC_PRESETS.dance.groove,'dance');
 const drums=generatePatternNotes({...base,isDrum:true,style:'dance'});
 assert.deepEqual(drums.filter(n=>n.key===36).map(n=>n.tick),[0,480,960,1440]);
 assert.ok(drums.some(n=>n.key===46));
 assert.ok(generatePatternNotes({...base,style:'melody',preset:'dance'}).length>0);
});
