import test from 'node:test';
import assert from 'node:assert/strict';
import {reconstructionWavFormat,attachWavReference,decodedAudioBytes} from '../js/editor/reconstructionWav.js';
function wav(rate=22050){const b=new ArrayBuffer(44),v=new DataView(b);for(const [at,s] of [[0,'RIFF'],[8,'WAVE'],[12,'fmt '],[36,'data']])for(let i=0;i<4;i++)v.setUint8(at+i,s.charCodeAt(i));v.setUint32(4,36,true);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);return b;}
test('WAV reconstruction decode rate follows file rate, not output device rate',()=>{
 assert.deepEqual(reconstructionWavFormat(wav()),{sourceRate:22050,channels:1,decodeRate:22050});assert.equal(reconstructionWavFormat(wav(192000)).decodeRate,96000);assert.throws(()=>reconstructionWavFormat(new ArrayBuffer(12)));assert.throws(()=>reconstructionWavFormat(wav(0)));
});
test('reselecting loaded or missing WAV replaces matching reference without double-counting memory or losing controls',()=>{
 const refs=[{id:'stem',name:'stem.wav',size:35000000,offset:.5,role:'melody',volume:40,muted:true,solo:false,stereo:'side',buffer:{length:1000,numberOfChannels:2}}];
 const b={length:2000,numberOfChannels:2,duration:1};const result=attachWavReference(refs,{name:'stem.wav',size:35000000},b);assert.equal(result.references.length,1);assert.equal(result.active,'stem');assert.equal(result.references[0].volume,40);assert.equal(result.references[0].offset,.5);assert.equal(decodedAudioBytes(result.references),16000);assert.equal(decodedAudioBytes(refs),8000);assert.equal(result.references[0].buffer,b);
 const missing=attachWavReference([{...refs[0],buffer:undefined}],{name:'stem.wav',size:35000000},b);assert.equal(missing.references.length,1);assert.equal(missing.active,'stem');
});
