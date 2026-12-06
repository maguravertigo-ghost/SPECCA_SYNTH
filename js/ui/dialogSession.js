import {boundedNumber} from '../core/numeric.js';
// Deliberately in memory only: no project data, files or playback state in storage.
const sessions=new Map();
export function readDialogSession(key){return structuredClone(sessions.get(key)??{});}
export function writeDialogSession(key,value){sessions.set(key,structuredClone(value));}
export function rememberDialogControls(root,key,selectors){
    const saved=readDialogSession(key);
    for(const selector of selectors){
        const controls=[...root.querySelectorAll(selector)],values=saved[selector];
        if(!values)continue;
        controls.forEach((el,i)=>{
            const state=values[i];if(!state)return;
            if(el.type==='file')return;
            if(el.tagName==='DETAILS')el.open=!!state.open;
            else if(el.type==='checkbox'||el.type==='radio')el.checked=!!values.find(v=>v.value===el.value)?.checked;
            else if(el.tagName==='SELECT'){
                const option=[...el.options].find(o=>o.value===state.value&&(!el.hasAttribute('data-session-option-text')||o.textContent===state.text));
                if(!option)return;el.value=option.value;
            }else if(el.type==='number'){el.value=boundedNumber(state.value,{min:el.min!==''?Number(el.min):undefined,max:el.max!==''?Number(el.max):undefined,step:el.step==='any'?0:Number(el.step||1),fallback:Number(el.value)||0});}
            else el.value=state.value;
            el.dispatchEvent(new Event('input',{bubbles:true}));
            el.dispatchEvent(new Event('change',{bubbles:true}));
        });
    }
    const capture=()=>{
        const previous=readDialogSession(key),state={};
        for(const selector of selectors)state[selector]=[...root.querySelectorAll(selector)].filter(el=>el.type!=='file').map((el,i)=>{
            if(el.type==='number'&&(el.value===''||!el.validity.valid))return previous[selector]?.[i];
            return el.tagName==='DETAILS'?{open:el.open}:({value:el.value,checked:el.checked,text:el.tagName==='SELECT'?el.selectedOptions[0]?.textContent:undefined});
        });
        writeDialogSession(key,state);
    };
    root.addEventListener('input',capture);root.addEventListener('change',capture);root.addEventListener('close',capture);
    for(const details of root.querySelectorAll('details'))details.addEventListener('toggle',capture);
    capture();
    return capture;
}
