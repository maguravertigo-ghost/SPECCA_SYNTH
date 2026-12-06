import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('local PDF assets omit missing source-map references and reader uses served worker filename',async()=>{
 for(const name of ['pdf.js','pdf-worker.js']){
  const source=await readFile(new URL('../js/vendor/pdfjs/'+name,import.meta.url),'utf8');
  assert.doesNotMatch(source,/^\/\/# sourceMappingURL=/m);
  assert.match(source,/Mozilla Foundation/);
 }
 const ui=await readFile(new URL('../js/ui/reconstruction.js',import.meta.url),'utf8');
 assert.match(ui,/pdfjs\/pdf-worker\.js/);assert.match(ui,/data-pdf-status/);
});
test('both PDF execution contexts use local Promise compatibility helpers',async()=>{
 for(const name of ['pdf.js','pdf-worker.js']){
  const source=await readFile(new URL('../js/vendor/pdfjs/'+name,import.meta.url),'utf8');
  assert.doesNotMatch(source,/Promise\.(?:withResolvers|try)\b/);
  assert.match(source,/const pdfPromiseCompat/);
  const prelude=source.slice(source.indexOf('const pdfPromiseCompat'),source.indexOf('\n',source.indexOf('const pdfPromiseCompat')));
  const helper=Function(prelude+';return pdfPromiseCompat;')();
  const {promise,resolve}=helper.withResolvers();resolve(42);assert.equal(await promise,42);
  assert.equal(await helper.try((a,b)=>a+b,3,5),8);
  await assert.rejects(helper.try(()=>{throw new Error('test rejection');}),/test rejection/);
 }
});
