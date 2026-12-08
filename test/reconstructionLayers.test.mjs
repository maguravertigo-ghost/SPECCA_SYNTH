import test from 'node:test';import assert from 'node:assert/strict';
import {ensureLayers,assembleLayers,compareLayers,validateLayers} from '../js/editor/reconstructionLayers.js';
import {validateReconSession} from '../js/editor/reconstructionSession.js';
const layers=[{id:'a',name:'MIDI',visible:true,audible:true,included:true},{id:'b',name:'PDF',visible:true,audible:false,included:true}];
const n=(layerId,key,start,confirmed=false)=>({layerId,key,start,duration:.3,velocity:90,confirmed,accepted:true,source:'test'});
test('layer assembly merges cross-source duplicates while retaining repeats, other pitches and manual priority',()=>{
 const notes=[n('a',60,0),n('b',60,.03,true),n('a',60,.3),n('b',72,.31)];const output=assembleLayers(notes,layers);assert.equal(output.length,3);assert.equal(output[0].layerId,'b');assert.equal(assembleLayers(notes,layers,'audible').length,2);assert.equal(notes.length,4);
 const compared=compareLayers(notes,layers);assert.equal(compared.get(0).match,1);assert.equal(compared.get(2).octave,1);assert.equal(compareLayers(notes,[layers[0],{...layers[1],visible:false}]).size,0);
});
test('sessions v3 roundtrip independent layer flags, assign legacy layer, and reject malformed layers',()=>{
 const data=validateReconSession({format:'SPECCA_RECONSTRUCTION',version:3,notes:[n('a',60,0)],layers,references:[],settings:{}});assert.equal(data.notes[0].layerId,'a');assert.equal(data.layers[1].audible,false);const legacy=[n(undefined,60,0)];assert.equal(ensureLayers(legacy)[0].id,'legacy');assert.throws(()=>validateLayers([layers[0],layers[0]]));
});
