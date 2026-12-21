import test from 'node:test';
import assert from 'node:assert/strict';
import {createNotePreview} from '../js/ui/notePreview.js';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
test('preview schedules attacks/releases and completes without editing the notes',async()=>{
    const notes=[{key:60,vel:91,tick:0,dur:5},{key:64,vel:84,tick:10,dur:5}],before=JSON.stringify(notes),events=[],states=[];
    const player=createNotePreview({startVoice:(key,vel)=>{events.push(['on',key,vel]);return ()=>events.push(['off',key]);},onState:s=>states.push(s)});
    await player.play(notes,{timeDivision:1000,bpm:60,lengthTicks:20});await wait(100);
    assert.deepEqual(events,[['on',60,91],['off',60],['on',64,84],['off',64]]);assert.equal(states.at(-1),'stopped');assert.equal(JSON.stringify(notes),before);player.stop();
});
test('stop cancels pending setup and releases late asynchronous attacks',async()=>{
    let ready,attacks=0,releases=0;const player=createNotePreview({prepare:()=>new Promise(r=>ready=r),startVoice:()=>{attacks++;return ()=>releases++;}});
    const work=player.play([{key:60,vel:90,tick:0,dur:100}],{timeDivision:1000,bpm:60,lengthTicks:200});player.stop();ready();await work;assert.equal(attacks,0);
    let resolveAttack;const late=createNotePreview({startVoice:()=>{attacks++;return new Promise(r=>resolveAttack=r);}});
    const pending=late.play([{key:60,vel:90,tick:0,dur:100}],{timeDivision:1000,bpm:60,lengthTicks:200});await wait(0);late.stop();resolveAttack(()=>releases++);await pending;assert.equal(releases,1);assert.equal(attacks,1);
});
test('preview reports audio errors and stop prevents future attacks',async()=>{
    const states=[];let attacks=0;const failed=createNotePreview({prepare:async()=>{throw new Error('Audio offline');},startVoice:()=>{},onState:(s,e)=>states.push([s,e?.message])});
    await failed.play([],{timeDivision:480,bpm:120,lengthTicks:100});assert.deepEqual(states.at(-1),['error','Audio offline']);
    const player=createNotePreview({startVoice:()=>{attacks++;return ()=>{};}});
    await player.play([{key:60,vel:90,tick:100,dur:5}],{timeDivision:1000,bpm:60,lengthTicks:200});player.stop();await wait(150);assert.equal(attacks,0);
});
