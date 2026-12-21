import test from 'node:test';
import assert from 'node:assert/strict';
import {boundedNumber} from '../js/core/numeric.js';
import {chipSettings,CHIP_PRESETS} from '../js/editor/chiptune.js';
test('numeric conversion rejects non-finite/empty values, clamps ranges and snaps without binary tails',()=>{
    for(const v of ['',null,undefined,NaN,Infinity,-Infinity,'wrong'])assert.equal(boundedNumber(v,{min:4,max:1000,step:.01,fallback:123.45}),123.45);
    assert.equal(boundedNumber('147.123456789',{min:4,max:1000,step:.01}),147.12);
    assert.equal(boundedNumber(-100,{min:1,max:127}),1);assert.equal(boundedNumber(500,{min:1,max:127}),127);
    assert.equal(boundedNumber(.12678,{min:.005,max:4,step:.001}),.127);
    assert.equal(boundedNumber(3.6,{min:1,max:16}),4);
    assert.equal(boundedNumber(4294967295,{min:0,max:4294967295}),4294967295);
});
test('every chip preset and continuously edited envelope produces valid step-aligned settings',()=>{
    const specs={duty:[.05,.95,.001],attack:[.001,4,.001],decay:[.005,4,.001],release:[.005,4,.001],sustain:[0,1,.001],transpose:[-36,36,1],fine:[-100,100,1],pitchAmount:[-48,48,.1],pitchTime:[.005,2,.001],cutoff:[40,20000,1],resonance:[0,18,.1]};
    for(const input of [...Object.values(CHIP_PRESETS),{attack:.372684,decay:.391787,sustain:.543216,release:.758915,pitchTime:.15765,fine:3.6,cutoff:8123.456},Object.fromEntries(Object.keys(specs).map(k=>[k,Infinity]))]){
        const s=chipSettings(input);for(const [key,[min,max,step]] of Object.entries(specs)){assert.ok(Number.isFinite(s[key])&&s[key]>=min&&s[key]<=max,key);const n=(s[key]-min)/step;assert.ok(Math.abs(n-Math.round(n))<1e-7,`${key} ${s[key]}`);}
        assert.deepEqual(chipSettings(s),s);
    }
});
