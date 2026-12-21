import test from 'node:test';import assert from 'node:assert/strict';
import {validateSpectrumArchive,validateSpectrumSettings,spectrumLayers,cleanSpectrumNotes} from '../js/editor/spectrumVariants.js';
const settings={spectrumMode:'poly',spectrumVoices:'6',harmonicDb:'12',spectrumHop:'40',spectrumFFT:'4096',threshold:'65.2',releaseMargin:'0',minMs:'100',gapMs:'60',minKey:'36',maxKey:'96'};
const base=[{key:60,tick:0,dur:480,vel:90}];
test('spectrum variants validate complete settings and exact notes without silent clamping',()=>{
 assert.equal(validateSpectrumSettings(settings).threshold,'65.2');assert.throws(()=>validateSpectrumSettings({...settings,threshold:'101'}));assert.throws(()=>validateSpectrumSettings({...settings,minKey:'100',maxKey:'40'}));assert.throws(()=>cleanSpectrumNotes([{...base[0],tick:-1}],1920));
 const data={format:'SPECCA_SPECTRUM_VARIANTS',version:1,saved:[{id:'a',name:'Good motif',context:{lengthTicks:1920,timeDivision:480,bpm:120,sourceKey:'wav1',label:'stem'},settings,notes:base}],recent:[],last:settings};const read=validateSpectrumArchive(data);assert.deepEqual(read.saved[0].notes,base);assert.notEqual(read.saved[0].notes,base);assert.throws(()=>validateSpectrumArchive({...data,saved:Array(9).fill(data.saved[0])}));
});
test('pinned base stays exact; same-pitch overlap is not added, but later repeats and other voices remain candidates',()=>{
 const current=[{key:60,tick:120,dur:600,vel:80},{key:60,tick:480,dur:120,vel:80},{key:64,tick:0,dur:480,vel:80}];const result=spectrumLayers(base,current);assert.deepEqual(result.base,base);assert.equal(result.duplicates,1);assert.equal(result.additions.length,2);assert.equal(result.base[0].dur,480);assert.deepEqual(base,[{key:60,tick:0,dur:480,vel:90}]);
});
test('sub-10ms minimum duration is accepted in persistent spectrum settings',()=>{
 for(const minMs of ['1','5','9','10'])assert.equal(validateSpectrumSettings({...settings,minMs}).minMs,minMs);
 for(const minMs of ['0','-1','0.5','2001'])assert.throws(()=>validateSpectrumSettings({...settings,minMs}));
});
