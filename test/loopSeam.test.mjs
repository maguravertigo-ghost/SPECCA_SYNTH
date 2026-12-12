import test from 'node:test';
import assert from 'node:assert/strict';
import {refineLoopSeam} from '../js/editor/loopSeam.js';
test('quiet seam stays local and preserves silent tail without altering audio',()=>{
 const a=new Float32Array(4000);for(let i=0;i<a.length;i++)a[i]=Math.sin(i*.17)*.7;a.fill(0,990,1010);a.fill(0,2990,3010);const original=a.slice();
 const b={sampleRate:1000,length:a.length,numberOfChannels:1,getChannelData:()=>a};const r=refineLoopSeam(b,1,3);
 assert.ok(Math.abs(r.start-1)<=.010001);assert.ok(Math.abs(r.end-3)<=.010001);assert.equal(r.jump,0);assert.deepEqual(a,original);
});
test('quiet seam validates bounds',()=>{const a=new Float32Array(10);assert.throws(()=>refineLoopSeam({sampleRate:10,length:10,numberOfChannels:1,getChannelData:()=>a},1,0));});
