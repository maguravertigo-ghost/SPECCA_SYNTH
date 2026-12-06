import test from 'node:test';
import assert from 'node:assert/strict';
import {isTransportSpace} from '../js/ui/transportShortcuts.js';
const key=(extra={})=>({code:'Space',key:' ',target:{closest:()=>null},...extra});
test('transport uses physical Space independent of keyboard layout and allows toolbar focus',()=>{
    assert.equal(isTransportSpace(key()),true);assert.equal(isTransportSpace(key({key:'Unidentified'})),true);
    assert.equal(isTransportSpace(key({code:'',key:' '})),true);assert.equal(isTransportSpace(key({code:'KeyA',key:'ф'})),false);
});
test('transport ignores held repeats, modifiers, handled events and text/note controls',()=>{
    for(const flag of ['repeat','ctrlKey','metaKey','altKey','shiftKey','defaultPrevented'])assert.equal(isTransportSpace(key({[flag]:true})),false,flag);
    assert.equal(isTransportSpace(key({target:{closest:()=>({})}})),false);
});
