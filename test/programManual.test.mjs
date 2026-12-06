import test from 'node:test';
import assert from 'node:assert/strict';
import {PROGRAM_MANUAL as manual} from '../js/learning/programManual.js';
test('program manual has complete bilingual task-based chapters without network content',()=>{
 assert.equal(manual.groups.length,8);assert.ok(manual.chapters.length>=35);
 const ids=new Set(),groups=new Set(manual.groups.map(([id])=>id));
 for(const c of manual.chapters){assert.ok(!ids.has(c.id));ids.add(c.id);assert.ok(groups.has(c.group));
  for(const lang of ['ru','en']){assert.ok(c.title[lang].length>4);assert.ok(c.body[lang].length>500,c.id+lang);assert.ok(c.exercise[lang].length>20);assert.ok(c.answer[lang]);assert.doesNotMatch(c.body[lang],/<(?:script|iframe|audio|video)\b|https?:\/\//i);assert.ok((c.body[lang].match(/<h3>/g)||[]).length>=3);}
 }
 for(const g of groups)assert.ok(manual.chapters.some(c=>c.group===g));
 for(const id of ['portable','nsf','wav','form','record','drums','ghost','automation','soundfont','fx','local-controls','spectrum','wav-export','player','troubleshooting'])assert.ok(ids.has(id));
});
test('manual states storage, rendering and recognition limits explicitly',()=>{
 const byId=id=>manual.chapters.find(c=>c.id===id).body.en;
 assert.match(byId('portable'),/SoundFont is not embedded/);
 assert.match(byId('spectrum'),/not exact arbitrary-mix transcription/);
 assert.match(byId('local-controls'),/same Seed, Take, pattern length/);
 assert.match(byId('projects'),/Clearing site data/);
});
