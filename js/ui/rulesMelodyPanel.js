import {generatePatternNotes} from '../editor/noteGenerator.js';
import {seededRandom} from '../editor/localMelody.js';
import {createNotePreview} from './notePreview.js';

export function mountRulesMelodyPanel({dialog,context,preview,isDrum}){
 const fields=dialog.querySelector('form').elements;
 const settings=document.createElement('fieldset');settings.dataset.rulesSettings='';
 settings.innerHTML='<legend>Built-in rules · repeatable preview</legend><label class="arr-field"><span>Seed</span><input name="rulesSeed" type="text" maxlength="80" value="1"></label><button type="button" class="btn" data-rules-seed>New seed</button><p class="muted">Changing settings updates the preview. Generate applies these exact notes; Cancel leaves the pattern unchanged.</p>';
 dialog.querySelector('[data-spectrum]').before(settings);
 const pane=dialog.querySelector('[data-generator-preview=rules]');
 pane.innerHTML='<h3>Built-in rules</h3><svg data-rules-preview viewBox="0 0 600 140" role="img" aria-label="Built-in rules note preview"></svg><div class="pattern-preview-controls"><button type="button" class="btn" data-rules-play>▶ Preview</button><button type="button" class="btn" data-rules-stop>■ Stop</button></div><output data-rules-status role="status"></output>';
 const svg=pane.querySelector('svg'),status=pane.querySelector('output'),play=pane.querySelector('[data-rules-play]');let notes=[],lastRequest=null,revision=0;
 const player=createNotePreview({prepare:()=>preview?.prepare?.(),startVoice:(...args)=>preview.startVoice(...args),silence:()=>preview?.silence?.(),onState:(state,error)=>{if(state==='error')status.textContent=`Preview failed: ${error.message}`;}});
 function update(){
  player.stop();const active=fields.source.value==='rules';settings.hidden=!active;fields.rulesSeed.disabled=!active;if(!active){lastRequest=null;return;}
  const options={...context,isDrum,seed:fields.rulesSeed.value,tonic:Number(fields.tonic?.value??0),mode:fields.mode?.value??'major',style:fields.style.value,preset:fields.preset?.value??'',section:fields.section.value};
  const request=JSON.stringify(options);if(request!==lastRequest){lastRequest=request;notes=options.seed.trim()?generatePatternNotes({...options,random:seededRandom(options.seed)}):[];
   svg.replaceChildren();svg.dataset.revision=String(++revision);
   const low=notes.reduce((v,n)=>Math.min(v,n.key),127)-1,high=notes.reduce((v,n)=>Math.max(v,n.key),0)+1;
   for(const n of notes){const rect=document.createElementNS('http://www.w3.org/2000/svg','rect');for(const [k,v] of Object.entries({x:n.tick/context.lengthTicks*600,y:130-(n.key-low)/(high-low||1)*120,width:Math.max(1,n.dur/context.lengthTicks*600),height:4,fill:'#79caba','fill-opacity':(.25+n.vel/127*.75).toFixed(3)}))rect.setAttribute(k,v);const title=document.createElementNS('http://www.w3.org/2000/svg','title');title.textContent=`MIDI ${n.key} · tick ${n.tick} · duration ${n.dur} · velocity ${n.vel}`;rect.append(title);svg.append(rect);}
  }
  play.disabled=!preview||!notes.length;dialog.querySelector('[value=generate]').disabled=!notes.length;
  status.textContent=notes.length?`${notes.length} ${isDrum?'drum hits':'notes'} · ${Number((context.lengthTicks/context.ticksPerBar).toFixed(2))} bars · seed ${fields.rulesSeed.value} · current instrument · Generate applies this preview`:'Enter a seed to generate notes.';
 }
 settings.querySelector('[data-rules-seed]').onclick=()=>{const data=new Uint32Array(1);crypto.getRandomValues(data);fields.rulesSeed.value=String(data[0]);update();};
 for(const name of ['rulesSeed','tonic','mode','style','preset','section'])if(fields[name])for(const event of ['input','change'])fields[name].addEventListener(event,update);
 play.onclick=()=>{if(preview&&notes.length)player.play(notes,{...context,timeDivision:preview.timeDivision,bpm:preview.bpm});};
 pane.querySelector('[data-rules-stop]').onclick=()=>player.stop();
 dialog.addEventListener('close',()=>player.stop());dialog.addEventListener('cancel',()=>player.stop());dialog.querySelector('form').addEventListener('submit',()=>player.stop());
 return {update,getNotes:()=>structuredClone(notes)};
}
