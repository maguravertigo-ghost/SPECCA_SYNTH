import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('loop playhead overlay explicitly overrides opaque canvas background',()=>{
 const css=readFileSync(new URL('../css/app.css',import.meta.url),'utf8');
 const base=css.indexOf('.loop-detection canvas {');
 const overlay=css.indexOf('.loop-detection canvas[data-head]');
 assert.ok(base>=0&&overlay>base);
 assert.match(css.slice(overlay),/^\.loop-detection canvas\[data-head\]\s*\{\s*background:\s*transparent\s*;/);
});
