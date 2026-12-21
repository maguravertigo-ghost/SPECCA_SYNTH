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
test('both PDF execution contexts ship official legacy compatibility for Promise and byte-array helpers',async()=>{
 for(const name of ['pdf.js','pdf-worker.js']){
  const source=await readFile(new URL('../js/vendor/pdfjs/'+name,import.meta.url),'utf8');
  assert.match(source,/Uint8Array\.prototype\.toHex/);
  assert.match(source,/Uint8Array\.fromBase64/);
  assert.match(source,/Uint8Array\.prototype\.toBase64/);
  assert.match(source,/Promise\.withResolvers/);
  assert.match(source,/Promise\.try/);
 }
 const build=await readFile(new URL('../scripts/build-browser.cjs',import.meta.url),'utf8');
 assert.match(build,/pdfjs-dist\/legacy\/build/);
});
