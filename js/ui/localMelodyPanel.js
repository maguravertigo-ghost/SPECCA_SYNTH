import {harmonizeMelody} from '../editor/melodyHarmony.js';
import {developMelody} from '../editor/developMelody.js';
import {LOCAL_PRESETS,LOCAL_SCALES,generateLocalMelody} from '../editor/localMelody.js';
import {createLocalSeedHistory} from './localSeedHistory.js';
import {createNotePreview} from './notePreview.js';
export function mountLocalMelodyPanel({dialog,context,preview,isActive}){
 const box=document.createElement('fieldset');box.dataset.localMelody='';box.hidden=true;
 box.innerHTML=`<legend>Local phrase generator · no AI / no network</legend>
 <p class="muted">Three reproducible takes fitted to this pattern. Preview uses the current instrument; nothing changes until Generate. Presets configure the engine, not copied phrases.</p>
 <label class="arr-field"><span>Task</span><select name="localTask"><option value="new">New phrase</option><option value="pitch">Keep rhythm · vary pitches</option><option value="rhythm">Keep pitches · vary rhythm</option><option value="variation">Close variation · pitches</option><option value="answer">Answer · invert contour</option><option value="continue">Continue into empty tail</option></select></label>
 <p class="muted" data-local-development></p>
 <label class="arr-field"><span>Preset</span><select name="localPreset"></select></label>
 <label class="arr-field"><span>Algorithm</span><select name="localAlgorithm"><option value="motif">Motif / Hook</option><option value="answer">Question / Answer</option><option value="walk">Random Walk</option><option value="riff">Rhythmic Riff</option><option value="arpeggio">Arpeggio</option><option value="free">Generative / Free</option></select></label>
 <label class="arr-field"><span>Harmony source</span><select name="localHarmony"><option value="">Internal / selected scale</option></select></label>
 <p class="muted" data-local-harmony-info></p>
 <label class="arr-field"><span>Key</span><select name="localTonic"></select></label>
 <label class="arr-field"><span>Scale</span><select name="localMode"></select></label>
 <label class="arr-field"><span>Density %</span><input name="localDensity" type="number" min="1" max="100" value="55"></label>
 <label class="arr-field"><span>Variation %</span><input name="localVariation" type="number" min="0" max="100" value="30"></label>
 <label class="arr-field"><span>Seed</span><input name="localSeed" type="text" maxlength="80" value="1"></label>
 <div class="local-seed-actions"><button type="button" class="btn" data-local-seed>New seed</button><button type="button" class="btn" data-local-pin aria-pressed="false">Pin seed</button></div>
 <label class="arr-field"><span>Recent seeds · last 10</span><select data-local-recent aria-label="Recent seeds"></select></label>
 <p class="muted">Seed accepts pasted text (up to 80 characters). Pin locks only the seed, not other settings. To reproduce a phrase, keep the same settings, pattern length and Take too. Recent seeds and Pin are saved in this browser.</p>
 <details><summary>Advanced settings</summary>
 <label class="arr-field"><span>Lowest MIDI key</span><input name="localMin" type="number" min="0" max="127" value="60"></label>
 <label class="arr-field"><span>Highest MIDI key</span><input name="localMax" type="number" min="0" max="127" value="84"></label>
 <label class="arr-field"><span>Maximum leap · semitones</span><input name="localLeap" type="number" min="1" max="24" value="7"></label>
 <label class="arr-field"><span>Grid · slots per bar</span><select name="localResolution"><option value="4">4</option><option value="8" selected>8</option><option value="16">16</option></select></label>
 <label class="arr-field"><span>Gate %</span><input name="localGate" type="number" min="10" max="100" value="85"></label>
 <label class="arr-field"><span>Swing % of slot</span><input name="localSwing" type="number" min="0" max="60" value="0"></label>
 <label class="arr-field"><span>Velocity variation</span><input name="localHumanize" type="number" min="0" max="30" value="0"></label>
 <label class="arr-field"><span>Arpeggio order</span><select name="localArp"><option value="bounce">Up / down</option><option value="up">Up</option><option value="down">Down</option><option value="random">Random</option></select></label>
 <label class="arr-field"><span>Ending</span><select name="localEnding"><option value="tonic">Resolve to tonic</option><option value="open">Open</option></select></label>
 <p class="muted">Internal harmony: I–IV–V–I, one chord per bar (modal triads). Melody leap limit is best-effort when resolving; arpeggios follow chord order. Density controls occupied slots, variation changes recurring motifs. Velocity variation changes accents only. No external chord tracking in this version.</p>
 </details>
 <label class="arr-field"><span>Take</span><select name="localTake"><option value="0">Take 1</option><option value="1">Take 2</option><option value="2">Take 3</option></select></label>
 <svg data-local-preview viewBox="0 0 600 140" role="img" aria-label="Local melody preview"></svg>
 <div class="pattern-preview-controls"><button type="button" class="btn" data-local-play>▶ Preview</button><button type="button" class="btn" data-local-stop>■ Stop</button></div><output data-local-status role="status"></output>`;
 dialog.querySelector('[data-spectrum]').before(box);
 const f=dialog.querySelector('form').elements,$=s=>dialog.querySelector(s);let notes=[],revision=0,lastResult=null,lastRequest=null;
 let storage;try{storage=window.localStorage;}catch{}
 const seedHistory=createLocalSeedHistory(storage),pinButton=$('[data-local-pin]'),recentSelect=$('[data-local-recent]');
 function refreshSeedControls(){
  const pinned=seedHistory.pinned!==null;
  if(pinned)f.localSeed.value=seedHistory.pinned;
  f.localSeed.readOnly=pinned;
  pinButton.setAttribute('aria-pressed',String(pinned));pinButton.textContent=pinned?'Unpin seed':'Pin seed';
  pinButton.title=pinned?'Seed is locked. Unpin to edit, paste or choose another seed.':'Lock this seed while adjusting other parameters.';
  $('[data-local-seed]').disabled=pinned;recentSelect.disabled=pinned;
  recentSelect.replaceChildren(new Option('Choose a recent seed…',''),...seedHistory.recent.map(seed=>new Option(seed,seed)));
 }
 function rememberSeed(){seedHistory.remember(f.localSeed.value);refreshSeedControls();}
 refreshSeedControls();
 // Wrap numeric fields so a grid/flex width:0 rule cannot collapse the input.
 const numeric=[...box.querySelectorAll('input[type=number]')];
 for(const input of numeric){
  const controls=document.createElement('div');controls.className='local-number-controls';
  const slider=document.createElement('input');slider.type='range';slider.min=input.min;slider.max=input.max;slider.step=input.step||'1';slider.value=input.value;slider.dataset.localSlider=input.name;
  const label=input.closest('label').querySelector('span').textContent;
  input.setAttribute('aria-label',label);slider.setAttribute('aria-label',`${label} slider`);
  input.before(controls);controls.append(slider,input);
  slider.addEventListener('input',()=>{input.value=slider.value;input.dispatchEvent(new Event('input',{bubbles:true}));});
 }
 f.localPreset.replaceChildren(...Object.entries(LOCAL_PRESETS).map(([key,p])=>new Option(p.name,key)));
 for(const source of context.sources??[])f.localHarmony.add(new Option(`${source.name} · ${source.notes.length} notes`,source.id));
 f.localMode.replaceChildren(...Object.keys(LOCAL_SCALES).map(key=>new Option(key.replace(/([A-Z])/g,' $1'),key)));
 f.localTonic.replaceChildren(...['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'].map((key,i)=>new Option(key,i)));
 const status=$('[data-local-status]'),player=createNotePreview({prepare:()=>preview?.prepare?.(),startVoice:(...args)=>preview.startVoice(...args),silence:()=>preview?.silence?.(),onState:(state,error)=>{if(state==='error')status.textContent=`Preview failed: ${error.message}`;}});
 function update(){
  player.stop();box.hidden=!isActive();for(const field of box.querySelectorAll('input,select'))field.disabled=!isActive();if(!isActive()){lastRequest=null;return;}
  refreshSeedControls();
  const task=f.localTask.value,developing=task!=='new';
  $('[data-local-development]').textContent=developing?`Source: all ${context.sourceNotes?.length??0} notes in the open pattern (snapshot). Pitch modes keep timing and velocity; rhythm mode keeps pitches, velocities and chord groups. Pitch range applies to changed notes; unchanged notes can remain outside it. Variation controls the share of changed notes/groups; 0% keeps the original. Answer mirrors pitch contour around the first note. Continue repeats/develops the source after its last note, only if there is room. The preview is the complete result.`:'';
  const harmony=(context.sources??[]).find(s=>s.id===f.localHarmony.value);
  if(harmony)f.localHarmony.title=`Arrangement origin: tick ${context.origin??0}. MIDI notes active at each generated note start.`;
  $('[data-local-harmony-info]').textContent=harmony?`${harmony.name}: ${harmony.notes.length} reference notes in this pattern's arrangement time range. Generated pitches follow the active pitch classes at each note start; in gaps they remain unchanged. This is note-based guidance, not chord recognition. Keep pitches / Continue disable external harmony to preserve the source.`:'No external harmony: new phrases use internal I–IV–V–I; development uses the selected scale.';
  const algorithm=f.localAlgorithm.value;
  const applicable={localTask:true,localHarmony:!['rhythm','continue'].includes(task),localPreset:!developing,localAlgorithm:!developing,localDensity:!developing,localGate:!developing,localSwing:!developing,localHumanize:!developing,localEnding:!developing,localResolution:!developing||task==='rhythm',localTonic:task!=='rhythm',localMode:task!=='rhythm',localMin:task!=='rhythm',localMax:task!=='rhythm',localVariation:developing||['motif','answer','riff'].includes(algorithm)&&context.lengthTicks>context.ticksPerBar,localLeap:!developing&&algorithm!=='arpeggio',localArp:!developing&&algorithm==='arpeggio'};
  for(const [name,enabled] of Object.entries(applicable)){
   const input=f[name];input.disabled=!enabled;
   input.closest('label').classList.toggle('local-inactive',!enabled);
   input.closest('label').title=enabled?'':developing?'Not used by this development task.':name==='localVariation'?'Variation affects repeated motifs only: choose Motif / Answer / Riff and a pattern longer than one bar.':name==='localArp'?'Only used by the Arpeggio algorithm.':'Arpeggio follows chord order; leap limit applies to melody algorithms.';
  }
  for(const input of numeric){const slider=box.querySelector(`[data-local-slider="${input.name}"]`);slider.disabled=input.disabled;if(input.value!==''&&input.validity.valid)slider.value=input.value;}
  const valid=[...box.querySelectorAll('input:not([type=range])')].every(e=>e.value.trim()!==''&&e.validity.valid)&&Number(f.localMin.value)<=Number(f.localMax.value);
  const request=JSON.stringify([...box.querySelectorAll('[name]')].map(e=>[e.name,e.value,e.validity.valid]).concat([['localTake',f.localTake.value,true]]));
  if(request===lastRequest)return;lastRequest=request;
  notes=valid?(developing?developMelody:generateLocalMelody)({...context,task,algorithm:f.localAlgorithm.value,tonic:Number(f.localTonic.value),mode:f.localMode.value,seed:f.localSeed.value,take:Number(f.localTake.value),density:Number(f.localDensity.value),variation:Number(f.localVariation.value),minKey:Number(f.localMin.value),maxKey:Number(f.localMax.value),maxLeap:Number(f.localLeap.value),resolution:Number(f.localResolution.value),gate:Number(f.localGate.value),swing:Number(f.localSwing.value),humanize:Number(f.localHumanize.value),arpOrder:f.localArp.value,ending:f.localEnding.value}):[];
  if(harmony&&!['rhythm','continue'].includes(task))notes=harmony.notes.length?harmonizeMelody(notes,harmony.notes,{minKey:Number(f.localMin.value),maxKey:Number(f.localMax.value)}):[];
  const result=JSON.stringify(notes),unchanged=lastResult===result;lastResult=result;
  const viewMin=Math.min(Number(f.localMin.value),...notes.map(n=>n.key)),viewMax=Math.max(Number(f.localMax.value),...notes.map(n=>n.key));
  const svg=$('[data-local-preview]');svg.dataset.revision=String(++revision);svg.replaceChildren();for(const n of notes){const rect=document.createElementNS('http://www.w3.org/2000/svg','rect');for(const [k,v] of Object.entries({x:n.tick/context.lengthTicks*600,y:130-(n.key-viewMin)/(viewMax-viewMin+1)*120,width:Math.max(1,n.dur/context.lengthTicks*600),height:4,fill:'#79caba','fill-opacity':(.25+n.vel/127*.75).toFixed(3)}))rect.setAttribute(k,v);const title=document.createElementNS('http://www.w3.org/2000/svg','title');title.textContent=`MIDI ${n.key} · tick ${n.tick} · duration ${n.dur} · velocity ${n.vel}`;rect.append(title);svg.append(rect);}
  dialog.querySelector('[value=generate]').disabled=!notes.length;$('[data-local-play]').disabled=!notes.length||!preview;
  status.textContent=notes.length?`${notes.length} notes · ${Number((context.lengthTicks/context.ticksPerBar).toFixed(2))} bars · seed ${f.localSeed.value} · Take ${Number(f.localTake.value)+1} · preview updated${unchanged?' (same notes for these constraints)':''}`:harmony&&!harmony.notes.length?'No reference notes in this arrangement time range. Choose another harmony source or Internal.':developing?'No result: check source notes / pitch range. Continue needs free space after the last note. Maximum 1024 bars.':'Check parameters / pitch range. No compatible notes / harmony pitches in range, or pattern exceeds 1024 bars.';
 }
 f.localPreset.addEventListener('change',()=>{const p=LOCAL_PRESETS[f.localPreset.value];for(const [name,value] of Object.entries({localAlgorithm:p.algorithm,localMode:p.mode,localDensity:p.density,localVariation:p.variation,localMin:p.minKey,localMax:p.maxKey}))f[name].value=value;update();});
 box.addEventListener('input',e=>{if(e.target!==f.localPreset&&e.target!==recentSelect)update();});box.addEventListener('change',e=>{if(e.target!==f.localPreset&&e.target!==recentSelect)update();});
 pinButton.onclick=()=>{if(seedHistory.pinned!==null)seedHistory.pin(null);else if(f.localSeed.value.trim()){seedHistory.remember(f.localSeed.value);seedHistory.pin(f.localSeed.value);}refreshSeedControls();update();};
 recentSelect.onchange=()=>{if(seedHistory.pinned!==null||!recentSelect.value)return;f.localSeed.value=recentSelect.value;rememberSeed();update();};
 f.localSeed.addEventListener('change',rememberSeed);
 $('[data-local-seed]').onclick=()=>{if(seedHistory.pinned!==null)return;rememberSeed();const bytes=new Uint32Array(1);crypto.getRandomValues(bytes);f.localSeed.value=String(bytes[0]);rememberSeed();f.localSeed.dispatchEvent(new Event('input',{bubbles:true}));};
 f.localTake.addEventListener('change',update);
 $('[data-local-play]').onclick=()=>{if(notes.length){rememberSeed();player.play(notes,{lengthTicks:context.lengthTicks,timeDivision:preview.timeDivision,bpm:preview.bpm});}};$('[data-local-stop]').onclick=()=>player.stop();
 dialog.addEventListener('close',()=>{if(isActive())rememberSeed();player.stop();});dialog.addEventListener('cancel',()=>player.stop());
 return {update,getNotes:()=>structuredClone(notes),selectors:[...box.querySelectorAll('[name]')].map(e=>`[name=${e.name}]`)};
}
