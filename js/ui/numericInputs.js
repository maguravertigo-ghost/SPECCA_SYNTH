import {boundedNumber} from '../core/numeric.js';
// Do not rewrite unfinished typing. Normalize only on blur/change or before an action.
export function installNumericInputs(root=document){
    const last=new WeakMap();
    const isNumber=el=>el?.matches?.('input[type="number"]');
    const rules=el=>({min:el.min!==''?Number(el.min):undefined,max:el.max!==''?Number(el.max):undefined,step:el.step==='any'?0:Number(el.step||1)});
    function normalize(el,commit=false){
        if(!isNumber(el)||el.disabled)return;
        if(!commit&&el.value==='')return;
        const options=rules(el),fallback=last.get(el)??(el.defaultValue!==''?Number(el.defaultValue):Number(el.min||0));
        const value=String(boundedNumber(el.value,{...options,fallback})),changed=el.value!==value;
        el.value=value;last.set(el,Number(value));
        if(changed)el.dispatchEvent(new Event('input',{bubbles:true}));
    }
    const scan=host=>{if(isNumber(host))normalize(host);for(const el of host.querySelectorAll?.('input[type="number"]')??[])normalize(el);};
    scan(root);
    root.addEventListener('focusin',e=>{if(isNumber(e.target))normalize(e.target);},true);
    root.addEventListener('input',e=>{const el=e.target;if(isNumber(el)&&el.value!==''&&el.validity.valid)last.set(el,el.valueAsNumber);},true);
    for(const type of ['change','focusout'])root.addEventListener(type,e=>normalize(e.target,true),true);
    const commit=host=>{for(const el of host.querySelectorAll('input[type="number"]'))if(el.value!==''||el===document.activeElement||el.required)normalize(el,true);};
    // These run before native constraint validation (submit alone would be too late).
    root.addEventListener('click',e=>{if(e.target.closest?.('button,input[type="submit"]')){const scope=e.target.closest('dialog,.arr-dialog-overlay,.pr-picker-overlay,form');if(scope)commit(scope);}},true);
    root.addEventListener('keydown',e=>{if(e.key==='Enter'&&isNumber(e.target))commit(e.target.form??e.target.closest('dialog')??root);},true);
    const observer=new MutationObserver(records=>{for(const r of records)for(const node of r.addedNodes)if(node.nodeType===1)scan(node);});
    observer.observe(root.documentElement??root,{childList:true,subtree:true});
    return {normalize};
}
