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
