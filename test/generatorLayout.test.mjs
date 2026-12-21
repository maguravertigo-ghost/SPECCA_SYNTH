import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('shared form control sizing supports grid as well as flex generator rows',()=>{
 const css=readFileSync(new URL('../css/app.css',import.meta.url),'utf8');
 const shared=css.match(/\.arr-field > select,\s*\.arr-field > input:not\(\[type="checkbox"\]\):not\(\[type="radio"\]\)\s*\{([^}]+)\}/)?.[1];
 assert.ok(shared,'shared input sizing rule is present');
 assert.match(shared,/flex:\s*1 1 0/,'flex items shrink via flex-basis, not width:0');
 assert.match(shared,/(?:^|;)\s*width:\s*100%/,'grid controls must occupy their track');
 assert.doesNotMatch(shared,/(?:^|;)\s*width:\s*0(?:px)?\s*(?:;|$)/,'high-specificity shared width:0 collapsed number/range inputs');
});
