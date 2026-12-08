import {ensureLayers,assembleLayers,compareLayers} from '../editor/reconstructionLayers.js';
import {reconstructionWavFormat,decodedAudioBytes,attachWavReference} from '../editor/reconstructionWav.js';
import {confirmAction} from './dialogs.js';
import {RECON_ROLES,DRUM_CHOICES,noteColor,invalidateEvidence,validateReconSession,reconstructionSequence,assessCandidates} from '../editor/reconstructionSession.js';
import {importMidi} from '../editor/importMidi.js';
import {writeArrangementMIDI} from '../editor/exportMidi.js';
import {midiCandidates,chordCandidates,tabCandidates} from '../editor/reconstruction.js';
export function openReconstruction({onApply,bpm=98}={}){
 const existing=document.querySelector('dialog.reconstruction');if(existing){existing.focus();return;}
 const prior=document.activeElement,d=document.createElement('dialog');d.className='app-dialog reconstruction';d.setAttribute('aria-label','Part reconstruction / Реконструкция партии');
 d.innerHTML=`<header><h2>Реконструкция партии / Part reconstruction · experimental</h2><button class="btn" data-close>Close / Закрыть</button></header>
 <div class="recon-layout"><aside>
 <p>Сессия реконструкции: до 12 WAV-источников. Анализ выбранного стэма, прослушивание всех незаглушённых. / Analyze one stem; audition an enabled mix.</p>
 <label>1. WAV-стэм / stem (до 100 MB)<input type="file" accept=".wav,audio/wav" multiple data-wav></label>
<textarea data-wav-status readonly rows="5" aria-label="WAV diagnostic">Шаг 1: загрузите WAV. После успешной загрузки выберите его в Analysis reference.</textarea><button class="btn" data-copy-wav>Копировать WAV-диагностику / Copy WAV details</button><p data-workflow role="status"></p><label>Источник для анализа / Analysis reference<select data-reference></select></label>
 <label>Роль / Role<select data-role>${RECON_ROLES.map(r=>`<option>${r}</option>`).join('')}</select></label>
 <label>Сдвиг WAV, s / WAV offset<input type="number" min="-3600" max="3600" step="0.01" value="0" data-ref-offset></label>
 <label>Уровень WAV, % / Reference level<input type="number" min="0" max="100" value="70" data-ref-volume></label>
 <div class="recon-controls"><label><input type="checkbox" data-ref-mute>Mute</label><label><input type="checkbox" data-ref-solo>Solo</label></div>
 <button class="btn" data-remove-reference>Убрать ссылку / Remove source</button><button class="btn" data-clear>Очистить сессию / Clear session</button>
 <p data-references-info>Нет источников / No references</p>
 <label>Участок WAV: начало, s / start<input type="number" min="0" step="0.1" value="0" data-start></label>
 <label>Длина, s / length (max 60)<input type="number" min="1" max="60" step="1" value="20" data-length></label>
 <label>Стерео / stereo<select data-stereo><option value="mid">Mid (L+R)/2</option><option value="left">Left</option><option value="right">Right</option><option value="side">Side (L−R)/2</option></select></label>
 <button class="btn" data-analyze>Спектр / Analyze section</button>
 <button class="btn" data-save-session>Сохранить черновик / Save draft JSON</button><label>Открыть черновик / Open draft JSON<input type="file" accept=".json" data-session></label><p>Перед закрытием сохраните черновик или MIDI. WAV в черновик не входит. / Save before closing; draft does not embed WAV.</p><label>Импорт кандидатов / Candidate import<select data-import-mode><option value="replace">Заменить / Replace draft</option><option value="append">Добавить / Append to draft</option></select></label><label>2. Черновой MIDI / draft<input type="file" accept=".mid,.midi" data-midi></label>
 <label>Jam Jam tab PDF<input type="file" accept=".pdf" data-pdf></label><textarea data-pdf-status readonly rows="5" aria-label="PDF diagnostic">PDF: ожидает файл / waiting for file</textarea><button class="btn" data-copy-pdf>Копировать диагностику / Copy PDF details</button>
 <p>PDF: только текстовая 6-струнная табулатура Jam, не скан/нотный стан. Ритм PDF приблизительный; строй EADGBE. / Jam text tabs only; rhythm is estimated.</p>
 <label>BPM (PDF / аккорды)<input type="number" min="20" max="300" value="${Math.max(20,Math.min(300,bpm))}" data-bpm></label>
 <label>Долей на такт / beats per bar<input type="number" min="1" max="12" value="4" data-beats></label>
 <label>Capo PDF, semitones<input type="number" min="0" max="12" value="0" data-capo></label>
 <label>PDF duration estimate<select data-pdf-duration><option value="gap">До следующей атаки / Until next onset</option><option value="fixed">Фиксированная оценка / Fixed estimate (legacy)</option></select></label><label>Аккорды / chords<textarea rows="3" data-chords placeholder="D C D&#10;Bb C G"></textarea></label>
 <label>Долей на аккорд / beats per chord<input type="number" min="0.25" max="16" step="0.25" value="4" data-chordbeats></label>
 <details><summary>Ударные / Drum attacks · experimental</summary>
 <p>Ищет рост энергии в 3 полосах. Один удар может попасть в несколько полос; назначения приблизительные. Только выбранный WAV и участок. / Band onsets, not instrument recognition.</p>
 <label>Чувствительность порога / Threshold (lower = more hits)<input type="number" data-sensitivity min="0.5" max="4" step="0.1" value="1.5"></label>
 ${[['kick','Low →'],['snare','Mid →'],['hat','High →']].map(([key,label],i)=>`<label>${label}<select data-${key}>${DRUM_CHOICES.map(([n,name])=>`<option value="${n}"${n===[36,38,42][i]?' selected':''}>${n} · ${name}</option>`).join('')}</select></label>`).join('')}
 <button class="btn" data-detect-drums>Найти удары / Detect attacks</button><button class="btn" data-remap-drums>Применить назначения полос / Remap detected bands</button>
 </details>
 <button class="btn" data-build>Создать из аккордов / Build chords</button>
 <p>Строки только с аккордами; заголовки пропускаются, ×N не разворачивается. / Chord-only lines; repeats are not expanded.</p>
 </aside><main>
 <section class="recon-layers"><h3>Слои гипотез / Candidate layers</h3><p>👁 Видеть / View · ▶ Слушать / Audition · MIDI В итог / Output. Совпадения: одна высота ±60 ms; конфликт не означает ошибку — возможен аккорд.</p><div data-layers></div><div class="recon-controls"><button class="btn" data-compare>Сравнить слои / Compare</button><button class="btn" data-pin-result>Закрепить итог как основу / Pin result</button></div><p data-layer-info></p></section>
 <p data-source>Загрузите MIDI/PDF или введите аккорды. Импорт заменяет или добавляет кандидатов по выбранному режиму, не меняя проект. / Import replaces or appends candidates, not the project.</p>
 <div class="recon-controls"><label>Сдвиг MIDI относительно WAV, s / MIDI offset<input type="number" step="0.01" value="0" data-offset></label><label>Высоты / pitch shift<input type="number" min="-24" max="24" value="0" data-transpose></label><button class="btn" data-shift>Применить / Apply pitch shift</button></div>
 <canvas width="1100" height="440" data-spectrum aria-label="WAV spectrum and candidate notes"></canvas>
 <p>Жёлтый фон — спектр. Кандидаты: зелёный — поддержан высотой, золотой — сомнительный, красный — слабая поддержка, голубой — не оценён, серый — отклонён. Цвет не гарантирует правильность; ✓ — ваше подтверждение. C4=60; видимый регистр 24–108. / Yellow spectrum, mint accepted notes. X = WAV seconds.</p>
 <div class="recon-controls"><select data-listen aria-label="Audition mode"><option value="both">WAV + MIDI</option><option value="wav">WAV only</option><option value="notes">MIDI only</option></select><label>Preview volume<input type="range" min="0" max="100" value="40" data-volume></label><button class="btn" data-play>▶ Listen section</button><button class="btn" data-stop>■ Stop</button><button class="btn" data-assess>Оценить высоты / Assess pitches</button><button class="btn" data-refine>Уточнить атаки ±80 ms / Refine</button><button class="btn" data-undo>Undo draft</button></div>
 <p>Прослушивание MIDI — простой синтез для сверки, не SoundFont. Refine меняет только начала по росту энергии, не распознаёт высоты/длительности и может ошибаться на аккордах. / Reference synth; attack refinement is heuristic.</p>
 <div class="recon-controls"><select data-filter aria-label="Candidate filter"><option value="all">All candidates</option><option value="high">Supported pitch</option><option value="medium">Ambiguous</option><option value="low">Weak pitch</option><option value="unknown">Not assessed</option><option value="confirmed">Manually confirmed</option><option value="drum">Drum events</option></select><button class="btn" data-reject-low>Отклонить слабые / Reject weak</button><button class="btn" data-confirm>✓ Подтвердить принятые в фильтре / Confirm filtered</button></div><p data-evidence-info></p>
 <div class="recon-controls"><button class="btn" data-prev>← 100</button><span data-page></span><button class="btn" data-next>100 →</button><button class="btn" data-all>Принять все / Accept all</button></div>
 <div class="recon-table"><table><thead><tr><th>✓</th><th>MIDI key</th><th>Start, s</th><th>Duration, s</th><th>Velocity</th><th>Type / instrument</th><th>✓ Manual</th><th>Source / evidence</th></tr></thead><tbody></tbody></table></div>
 </main></div><footer><span role="status" data-status>Ready / Готово</span><button class="btn" data-export>Export MIDI…</button><button class="btn btn-primary" data-apply>Добавить в проект / Add to project</button></footer>`;
 const $=s=>d.querySelector(s),num=s=>Number($(s).value);let layers=[],comparisons=new Map(),notes=[],history=[],buffer=null,wavName='',references=[],active=null,spectrum=null,worker=null,pdfTask=null,context=null,output=null,master=null,voices=[],page=0,closed=false,busy=false,applied=false,job=0;
 const status=t=>$('[data-status]').textContent=t;
 const audio=async()=>{if(!context){context=new AudioContext();output=context.createDynamicsCompressor();master=context.createGain();master.gain.value=num('[data-volume]')/100;output.connect(master).connect(context.destination);}await context.resume();return context;};
 const stop=()=>{for(const v of voices){try{v.stop();}catch{}}voices=[];};
 const save=()=>{comparisons.clear();history.push(structuredClone({notes,layers}));if(history.length>20)history.shift();};
 function selected(flag='included'){return assembleLayers(notes,layers,flag).map(n=>({...n,start:n.start+num('[data-offset]')}));}
 function validate(flag='included'){const ns=selected(flag);if(!ns.length)throw new Error('Нет принятых нот / No accepted notes');if(ns.some(n=>!Number.isFinite(n.start)||n.start<0||!Number.isFinite(n.duration)||n.duration<=0||!Number.isInteger(n.key)||n.key<0||n.key>127))throw new Error('Проверьте время, сдвиг и высоты / Invalid notes or negative offset');return ns;}
 function renderLayers(){const box=$('[data-layers]');box.replaceChildren();
  for(const layer of layers){const row=document.createElement('div');row.className='recon-controls';const name=document.createElement('span');name.textContent=layer.name+' · '+notes.filter(n=>n.layerId===layer.id).length;row.append(name);
   for(const [flag,label] of [['visible','👁 View'],['audible','▶ Listen'],['included','MIDI Output']]){const field=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=layer[flag];input.setAttribute('aria-label',flag+' '+layer.id);input.onchange=()=>{stop();save();layer[flag]=input.checked;comparisons.clear();render();};field.append(input,document.createTextNode(label));row.append(field);}const remove=document.createElement('button');remove.className='btn';remove.textContent='Remove layer';remove.onclick=async()=>{if(!await confirmAction('Remove candidate layer',layer.name+' — removes its candidates, not files.','Remove'))return;stop();save();notes=notes.filter(n=>n.layerId!==layer.id);layers=layers.filter(l=>l.id!==layer.id);comparisons.clear();render();};row.append(remove);box.append(row);
  }
  const accepted=notes.filter(n=>n.accepted&&layers.find(l=>l.id===n.layerId)?.included).length,merged=assembleLayers(notes,layers).length;
  $('[data-layer-info]').textContent=`${layers.length} layers · output ${merged} events · ${accepted-merged} cross-layer duplicates skipped. Manual confirmations take priority. No automatic conflict correction.`;
 }
 $('[data-compare]').onclick=()=>{comparisons=compareLayers(notes,layers);render();status('Compared visible accepted candidates. Conflicts are suggestions, not errors.');};
 $('[data-pin-result]').onclick=()=>{stop();const result=assembleLayers(notes,layers);if(!result.length){status('No output candidates to pin');return;}if(layers.length>=64||notes.length+result.length>20000){status('Layer/note limit; save session and remove unused material first');return;}save();const id='base-'+Date.now();for(const l of layers){l.audible=false;l.included=false;}layers.push({id,name:'Pinned base / Принятая основа',visible:true,audible:true,included:true});notes.push(...result.map(n=>({...n,layerId:id,confirmed:true})));comparisons.clear();render();status('Base copied; source layers retained as visible references, excluded from audition/output. Undo available.');};
 function updateWorkflow(){
  const loaded=!!buffer;
  $('[data-analyze]').disabled=!loaded;$('[data-detect-drums]').disabled=!loaded;$('[data-refine]').disabled=!loaded||!notes.length;$('[data-assess]').disabled=!loaded||!spectrum||!notes.length;
  $('[data-workflow]').textContent=!loaded?(reference()?'Шаг 1: выбранная ссылка без WAV — загрузите файл заново / Selected reference needs relinking.':'Шаг 1: WAV ещё не загружен. Проверьте диагностику выше / Load WAV first.'):!notes.length?'Шаг 2: WAV готов. Можно Analyze; для оценки высот загрузите MIDI/PDF или создайте кандидатов / WAV ready.':'Шаг 3: выберите участок → Analyze → Assess pitches. Refine меняет атаки; Listen сравнивает звук.';
 }
 const reference=()=>references.find(r=>r.id===active);
 function invalidate(){notes=invalidateEvidence(notes);spectrum=null;}
 function chooseReference(id){stop();active=id;const r=reference();buffer=r?.buffer??null;wavName=r?.name??'';spectrum=null;
  if(!r){$('[data-role]').value='other';$('[data-ref-offset]').value=0;$('[data-ref-volume]').value=70;$('[data-ref-mute]').checked=false;$('[data-ref-solo]').checked=false;}
  if(r){$('[data-role]').value=r.role;$('[data-ref-offset]').value=r.offset;$('[data-ref-volume]').value=r.volume;$('[data-ref-mute]').checked=r.muted;$('[data-ref-solo]').checked=r.solo;$('[data-stereo]').value=r.stereo;}renderReferences();updateWorkflow();draw();}
 function renderReferences(){const sel=$('[data-reference]');sel.replaceChildren();if(!references.length)sel.add(new Option('Нет источников / No references',''));
  for(const r of references)sel.add(new Option(`${r.buffer?'●':'⚠ RELOAD'} ${r.name} · ${r.role}${r.muted?' · MUTE':''}${r.solo?' · SOLO':''}`,r.id));sel.value=active??'';
  $('[data-references-info]').textContent=references.length+' sources · '+references.filter(r=>r.buffer).length+' loaded. Missing WAV: select the same name/size to relink. New additional sources start muted.';
 }
 function replace(ns,label){if(!ns.length||ns.length>20000)throw new Error('Нужно 1–20000 нот / Note limit: 20000');const next=$('[data-import-mode]').value==='append'?[...notes,...ns]:ns;if(next.length>20000)throw new Error('Maximum 20000 total candidates');if(layers.length>=64&&$('[data-import-mode]').value==='append')throw new Error('Maximum 64 layers');save();const id='layer-'+Date.now()+'-'+Math.random().toString(36).slice(2);ns.forEach(n=>n.layerId=id);if($('[data-import-mode]').value!=='append')layers=[];layers.push({id,name:label,visible:true,audible:true,included:true});notes=next;comparisons.clear();page=0;$('[data-source]').textContent=label+' · '+notes.length+' notes';render();}
 function filtered(){const mode=$('[data-filter]').value;return notes.map((n,i)=>({n,i})).filter(({n})=>layers.find(l=>l.id===n.layerId)?.visible!==false).filter(({n})=>mode==='all'||mode==='drum'&&n.kind==='drum'||mode==='confirmed'&&n.confirmed||mode==='unknown'&&!n.evidence||n.evidence?.level===mode);}
 function render(){layers=ensureLayers(notes,layers);renderLayers();updateWorkflow();const tbody=$('tbody');tbody.replaceChildren();const list=filtered();page=Math.min(page,Math.max(0,Math.ceil(list.length/100)-1));for(const {n,i} of list.slice(page*100,(page+1)*100)){
  const tr=document.createElement('tr');tr.style.borderLeft='4px solid '+noteColor(n);
  for(const [key,type,step,min,max] of [['accepted','checkbox'],['key','number','1','0','127'],['start','number','any','0','86400'],['duration','number','any','.001','7200'],['velocity','number','1','1','127']]){const td=tr.insertCell(),input=document.createElement('input');input.type=type;input.setAttribute('aria-label',key+' note '+(i+1));if(type==='checkbox')input.checked=n[key];else{input.value=n[key];input.step=step;input.min=min;input.max=max;}
   input.onchange=()=>{stop();if(!input.checkValidity()||type==='number'&&!Number.isFinite(input.valueAsNumber)){input.value=n[key];return;}save();n[key]=type==='checkbox'?input.checked:input.valueAsNumber;if(key!=='accepted'){delete n.evidence;n.confirmed=false;}$('[data-undo]').disabled=false;draw();};td.append(input);}
  const type=tr.insertCell(),select=document.createElement('select');select.setAttribute('aria-label','type note '+(i+1));select.add(new Option('Melody','melody'));select.add(new Option('Drum','drum'));select.value=n.kind??'melody';select.onchange=()=>{stop();save();n.kind=select.value;n.confirmed=false;delete n.evidence;render();};type.append(select);
  if(n.kind==='drum'){const drum=document.createElement('select');drum.setAttribute('aria-label','drum instrument note '+(i+1));if(!DRUM_CHOICES.some(([key])=>key===n.key))drum.add(new Option('Custom '+n.key,n.key));for(const [key,label] of DRUM_CHOICES)drum.add(new Option(key+' '+label,key));drum.value=n.key;drum.onchange=()=>{stop();save();n.key=Number(drum.value);n.confirmed=false;render();};type.append(drum);}
  const manual=document.createElement('input');manual.type='checkbox';manual.checked=!!n.confirmed;manual.setAttribute('aria-label','confirmed note '+(i+1));manual.onchange=()=>{save();n.confirmed=manual.checked;$('[data-undo]').disabled=false;draw();};tr.insertCell().append(manual);
  const detail=tr.insertCell(),comparison=comparisons.get(i);detail.textContent=(layers.find(l=>l.id===n.layerId)?.name??'')+' · '+(comparison?`Matches ${comparison.match} · conflicts ${comparison.conflict} · octaves ${comparison.octave} · `:'')+n.source+(n.origin?' · '+Object.entries(n.origin).map(([k,v])=>k+': '+v).join(' · '):'')+(n.evidence?' · '+n.evidence.level+' · '+n.evidence.reference+' · '+n.evidence.reason:' · not assessed');tbody.append(tr);
 }$('[data-page]').textContent=`${list.length?page*100+1:0}–${Math.min(list.length,(page+1)*100)} / ${list.length}`;$('[data-prev]').disabled=page===0;$('[data-next]').disabled=(page+1)*100>=list.length;$('[data-undo]').disabled=!history.length;
 $('[data-evidence-info]').textContent=`${notes.length} total · ${notes.filter(n=>n.accepted).length} accepted · ${notes.filter(n=>n.confirmed).length} manually confirmed. Assessments are relative pitch evidence, not correctness probabilities.`;draw();}
 function draw(){const c=$('canvas'),g=c.getContext('2d'),start=num('[data-start]'),len=num('[data-length]');g.fillStyle='#090d12';g.fillRect(0,0,c.width,c.height);if(!(len>0))return;
  if(spectrum){const image=g.createImageData(spectrum.frames,85);for(let f=0;f<spectrum.frames;f++)for(let k=24;k<=108;k++){const db=20*Math.log10(Math.max(1e-9,spectrum.values[f*128+k])/spectrum.max),v=Math.max(0,Math.min(1,(db+60)/60)),i=((108-k)*spectrum.frames+f)*4;image.data[i]=255*v;image.data[i+1]=215*v;image.data[i+2]=0;image.data[i+3]=255;}const temp=document.createElement('canvas');temp.width=spectrum.frames;temp.height=85;temp.getContext('2d').putImageData(image,0,0);g.drawImage(temp,(spectrum.start-start)/len*c.width,0,spectrum.frames*spectrum.hop/len*c.width,c.height);}
  for(let key=24;key<=108;key+=12){const y=(108-key)/85*c.height;g.strokeStyle='#ffffff22';g.beginPath();g.moveTo(0,y);g.lineTo(c.width,y);g.stroke();g.fillStyle='#aaa';g.fillText('MIDI '+key,4,y+11);}
  for(let s=0;s<=len;s+=Math.max(1,Math.ceil(len/10))){const x=s/len*c.width;g.fillStyle='#ddd';g.fillText((start+s).toFixed(1)+'s',x+3,c.height-4);}
  for(const n of notes){if(layers.find(l=>l.id===n.layerId)?.visible===false)continue;if(n.key<24||n.key>108)continue;const x=(n.start+num('[data-offset]')-start)/len*c.width,w=n.duration/len*c.width,y=(108-n.key)/85*c.height;if(x+w<0||x>c.width)continue;g.fillStyle=noteColor(n);g.globalAlpha=.8;g.fillRect(x,y,Math.max(2,w),n.kind==='drum'?7:4);if(n.confirmed){g.strokeStyle='#fff';g.strokeRect(x,y,Math.max(2,w),5);}}g.globalAlpha=1;
 }
 function runWorker(data){return new Promise((resolve,reject)=>{worker=new Worker(new URL('../editor/reconstructionWorker.js',import.meta.url),{type:'module'});worker.onmessage=({data:r})=>{if(r.progress!=null){status('Analysis '+Math.round(r.progress*100)+'%');return;}worker.terminate();worker=null;r.error?reject(new Error(r.error)):resolve(r);};worker.onerror=e=>{worker?.terminate();worker=null;reject(new Error(e.message));};worker.postMessage(data);});}
 function region(){if(!buffer)throw new Error('Сначала загрузите выбранный WAV / Load selected WAV first');const start=num('[data-start]'),length=num('[data-length]'),shift=reference()?.offset??0;if(!Number.isFinite(start)||start<0||!(length>=1&&length<=60)||start>=buffer.duration+shift||start+length<=shift)throw new Error('Выбранный WAV не перекрывает участок / No WAV overlap or invalid 1–60 s section');return {start,length};}
 function samples(section,analysis=true,ref=reference()){
  const buf=ref?.buffer;if(!buf)throw new Error('Missing WAV');const l=buf.getChannelData(0),r=buf.getChannelData(Math.min(1,buf.numberOfChannels-1)),mode=ref.stereo,rate=analysis?11025:buf.sampleRate,len=Math.ceil(section.length*rate),data=new Float32Array(len),ratio=buf.sampleRate/rate;
  const sample=i=>mode==='left'?(l[i]??0):mode==='right'?(r[i]??0):mode==='side'?((l[i]??0)-(r[i]??0))*.5:((l[i]??0)+(r[i]??0))*.5;
  for(let i=0;i<len;i++){const at=(section.start-ref.offset+i/rate)*buf.sampleRate,j=Math.floor(at);if(analysis&&ratio>1){let sum=0,count=0;for(let k=j;k<Math.min(l.length,Math.floor(at+ratio));k++){sum+=sample(k);count++;}data[i]=sum/Math.max(1,count);}else{const f=at-j;data[i]=sample(j)*(1-f)+sample(j+1)*f;}}return {data,rate};}

 const guard=fn=>async()=>{if(busy)return;for(const input of d.querySelectorAll('input[type=number]:not(tbody input)')){if(!input.checkValidity()||!Number.isFinite(input.valueAsNumber)){input.reportValidity();status('Проверьте числовые параметры / Check numeric inputs');return;}}busy=true;const token=++job;d.querySelectorAll('input,select,textarea,button:not([data-close]):not([data-stop])').forEach(e=>e.disabled=true);try{stop();await fn(()=>!closed&&token===job);}catch(e){stop();if(!closed)status(e.message);}finally{busy=false;if(!closed){d.querySelectorAll('input,select,textarea,button').forEach(e=>e.disabled=false);render();$('[data-apply]').disabled=applied;}}};
 $('[data-wav]').onchange=guard(async alive=>{
  const files=[...$('[data-wav]').files];$('[data-wav]').value='';if(!files.length)return;
  const mb=bytes=>(bytes/1048576).toFixed(1)+' MiB';let file=null;
  try{
   if(files.length>12)throw new Error('Выбрано '+files.length+' файлов; максимум 12 / Max 12 files');
   let next=references.map(r=>({...r})),loadedId=null;const messages=[];
   for(file of files){
    if(file.size>100*1024*1024)throw new Error('Размер файла '+mb(file.size)+'; максимум 100 MiB на файл / Per-file limit');
    $('[data-wav-status]').value='Чтение / Reading '+file.name+' · '+mb(file.size);status('Decoding '+file.name+'…');
    const bytes=await file.arrayBuffer(),format=reconstructionWavFormat(bytes);
    const decoder=new OfflineAudioContext(2,1,format.decodeRate),decoded=await decoder.decodeAudioData(bytes);
    if(!alive())return;
    if(decoded.duration>1800)throw new Error('Длительность '+(decoded.duration/60).toFixed(1)+' min; максимум 30 min. Подготовьте более короткий WAV / Trim the WAV.');
    const attached=attachWavReference(next,file,decoded);next=attached.references;loadedId=attached.active;
    const memory=decodedAudioBytes(next);
    if(next.length>12)throw new Error('В сессии '+next.length+' источников; максимум 12. Уберите ненужные ссылки / Remove unused sources.');
    if(memory>300*1024*1024)throw new Error('Аудио в памяти: '+mb(memory)+'; лимит сессии 300 MiB (это не размер файла). Уберите ненужные WAV / Remove sources or use shorter stems.');
    messages.push(file.name+' · file '+mb(file.size)+' · decoded '+mb(decoded.length*decoded.numberOfChannels*4)+' · '+decoded.sampleRate+' Hz · '+decoded.numberOfChannels+' ch · '+decoded.duration.toFixed(2)+' s');
   }
   if(!alive())return;references=next;invalidate();chooseReference(loadedId);
   $('[data-wav-status]').value='ЗАГРУЖЕНО / LOADED\n'+messages.join('\n')+'\nSession memory: '+mb(decodedAudioBytes(references))+' / 300 MiB. Next: choose section → Analyze.';
   status(wavName+' · '+buffer.duration.toFixed(2)+' s · '+buffer.numberOfChannels+' channels · WAV loaded');
  }catch(error){if(alive())$('[data-wav-status]').value='WAV НЕ ЗАГРУЖЕН / NOT LOADED: '+(file?.name??'selection')+'\n'+error.message+'\nПредыдущие источники сохранены / Previous sources preserved.';throw error;}
 });
 $('[data-copy-wav]').onclick=async()=>{const field=$('[data-wav-status]');try{await navigator.clipboard.writeText(field.value);status('WAV details copied');}catch{field.focus();field.select();status('Ctrl+C — скопировать выделенный текст');}};

 $('[data-reference]').onchange=()=>{chooseReference($('[data-reference]').value);render();};
 for(const [selector,key] of [['data-role','role'],['data-ref-offset','offset'],['data-ref-volume','volume'],['data-ref-mute','muted'],['data-ref-solo','solo']])$('['+selector+']').onchange=()=>{const r=reference(),input=$('['+selector+']');if(!r)return;if(!input.checkValidity())return;stop();r[key]=input.type==='checkbox'?input.checked:input.type==='number'?input.valueAsNumber:input.value;if(key==='offset'){invalidate();render();}renderReferences();};
 $('[data-remove-reference]').onclick=guard(async()=>{const r=reference();if(!r)return;if(!await confirmAction('Remove source / Убрать источник',r.name+' — only the session reference is removed, not the disk file.','Remove'))return;references=references.filter(x=>x!==r);invalidate();chooseReference(references[0]?.id??null);status('Reference removed; disk file unchanged.');});
 $('[data-clear]').onclick=guard(async()=>{if(!await confirmAction('Clear reconstruction session / Очистить сессию','Candidates, WAV references and draft history will be cleared. Save session first. The project and disk files stay unchanged.','Clear session'))return;notes=[];layers=[];comparisons.clear();history=[];references=[];active=null;buffer=null;wavName='';spectrum=null;page=0;applied=false;for(const [key,value] of Object.entries(defaultSettings))$('[data-'+key+']').value=value;chooseReference(null);$('[data-source]').textContent='Empty reconstruction session';$('[data-pdf-status]').value='PDF: waiting for file';$('[data-wav-status]').value='WAV: waiting for file';$('[data-offset]').value=0;$('[data-start]').value=0;$('[data-chords]').value='';status('Session cleared; project and files unchanged.');});

 $('[data-midi]').onchange=guard(async alive=>{const file=$('[data-midi]').files[0];$('[data-midi]').value='';if(!file)return;if(file.size>20*1024*1024)throw new Error('MIDI max 20 MB');const seq=importMidi(await file.arrayBuffer());if(alive()){replace(midiCandidates(seq,{includeDrums:true}).map(n=>({...n,origin:{file:file.name,timing:'MIDI tempo map'}})),file.name+' · original MIDI tempo map → seconds');status('MIDI loaded; offset aligns it to WAV.');}});
 $('[data-pdf]').onchange=guard(async alive=>{
  const file=$('[data-pdf]').files[0];$('[data-pdf]').value='';if(!file)return;
  const pdfStatus=message=>{if(alive()){$('[data-pdf-status]').value=message;status(message);}};
  let doc,loading=null,pageCount=0,textCount=0,tabRows=0;
  try{
   if(file.size>20*1024*1024)throw new Error('PDF max 20 MB');
   pdfStatus('PDF: загрузка локального обработчика / loading reader…');
   const pdfjs=await import('../vendor/pdfjs/pdf.js');if(!alive())return;
   pdfjs.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdfjs/pdf-worker.js',import.meta.url).href;
   pdfStatus('PDF: чтение файла / reading '+file.name+'…');
   loading=pdfTask=pdfjs.getDocument({data:await file.arrayBuffer(),isEvalSupported:false});
   loading.onPassword=()=>{loading.destroy().catch(()=>{});pdfStatus('PDF защищён паролем / Password-protected PDF: use an unprotected copy.');};
   doc=await loading.promise;pageCount=doc.numPages;
   if(pageCount>30)throw new Error('PDF max 30 pages');
   const pages=[];
   for(let i=1;i<=pageCount;i++){
    if(!alive())return;pdfStatus('PDF: страница / page '+i+' / '+pageCount);
    const p=await doc.getPage(i),v=p.getViewport({scale:1}),text=await p.getTextContent();
    const items=text.items.filter(t=>t.str).map(t=>{const [x,y]=v.convertToViewportPoint(t.transform[4],t.transform[5]);return {text:t.str.trim(),x,y,width:t.width,height:t.height};});
    textCount+=items.length;tabRows+=items.filter(t=>t.text==='e|').length;pages.push({width:v.width,items});
   }
   if(!alive())return;
   if(!tabRows)throw new Error('Нет текстовой шестиструнной табулатуры. Поддерживается второй PDF с ладами e| B| G| D| A| E|, а не первый PDF с нотным станом/картинками. / No text guitar tabs; staff/image PDFs are not supported.');
   const candidates=tabCandidates(pages,{bpm:num('[data-bpm]'),beats:num('[data-beats]'),capo:num('[data-capo]'),durationMode:$('[data-pdf-duration]').value}).map(n=>({...n,origin:{...n.origin,file:file.name}}));
   replace(candidates,file.name+' · Jam tab / estimated 1/16 rhythm');
   pdfStatus('PDF extracted / Извлечено: '+candidates.length+' notes · '+pageCount+' pages · '+tabRows+' tab rows. Compare capo, timing and duration manually.');
  }catch(error){
   const detail='PDF: '+file.name+' · '+(pageCount||'not read / не прочитано')+' pages / '+textCount+' text items / '+tabRows+' tab rows. '+error.message;
   pdfStatus(detail+' · Текущий черновик сохранён / Existing draft preserved.');
  }finally{
   try{if(doc)await doc.destroy();else await loading?.destroy();}catch{}
   if(pdfTask===loading)pdfTask=null;
  }
 });
 $('[data-copy-pdf]').onclick=async()=>{const field=$('[data-pdf-status]');try{await navigator.clipboard.writeText(field.value);status('Диагностика скопирована / Details copied');}catch{field.focus();field.select();status('Текст выделен: Ctrl+C / Text selected: Ctrl+C');}};
 $('[data-build]').onclick=guard(async()=>{replace(chordCandidates($('[data-chords]').value,num('[data-bpm]'),num('[data-chordbeats]')),'Chord hypothesis');status('Chords built; no source melody was reconstructed.');});
 $('[data-analyze]').onclick=guard(async alive=>{const section=region(),{data,rate}=samples(section);status('Analyzing…');const result=await runWorker({samples:data,rate});if(alive()){spectrum={...result,start:section.start,referenceId:active};status('Spectrum ready · relative −60…0 dB · '+$('[data-stereo]').value);}});
 $('[data-refine]').onclick=guard(async alive=>{const section=region();if(!notes.length)throw new Error('Load candidates first');const {data,rate}=samples(section),indices=[];const subset=notes.filter((n,i)=>{const t=n.start+num('[data-offset]');if(layers.find(l=>l.id===n.layerId)?.included!==false&&n.kind!=='drum'&&n.accepted&&t>=section.start&&t<section.start+section.length){indices.push(i);return true;}return false;});if(!subset.length)throw new Error('No accepted notes in section');const r=await runWorker({task:'refine',samples:data,rate,notes:subset,offset:num('[data-offset]')-section.start});if(alive()){save();indices.forEach((index,i)=>notes[index]={...r.notes[i],evidence:undefined,confirmed:false});status('Attack proposal applied to draft only · Undo available. Pitch/duration unchanged.');}});
 $('[data-play]').onclick=guard(async alive=>{const start=num('[data-start]'),length=num('[data-length]');if(start<0||!(length>=1&&length<=60))throw new Error('Section must be 1–60 s');const ctx=await audio();if(!alive())return;const when=ctx.currentTime+.08,mode=$('[data-listen]').value;const previewNotes=mode==='wav'?[]:validate('audible').filter(n=>n.start<start+length&&n.start+n.duration>start);if(previewNotes.length>3000)throw new Error('Preview max 3000 notes; shorten section');
  if(mode!=='notes'){
   const solos=references.some(r=>r.solo),audible=references.filter(r=>r.buffer&&!r.muted&&(!solos||r.solo));if(!audible.length)throw new Error('No audible WAV sources; load/unmute references');
   for(const ref of audible){if(start>=ref.offset+ref.duration||start+length<=ref.offset)continue;const {data,rate}=samples({start,length},false,ref),b=ctx.createBuffer(1,data.length,rate);b.copyToChannel(data,0);const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=b;gain.gain.value=ref.volume/100*.65;src.connect(gain).connect(output);src.onended=()=>{src.disconnect();gain.disconnect();};src.start(when);voices.push(src);}
  }
  if(mode!=='wav'){for(const n of previewNotes){if(n.kind==='drum'){previewDrum(n,ctx,when,start,length);continue;}const at=Math.max(0,n.start-start),dur=Math.min(n.duration-Math.max(0,start-n.start),length-at);if(dur<=0)continue;const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='triangle';osc.frequency.value=440*2**((n.key-69)/12);gain.gain.setValueAtTime(0,when+at);gain.gain.linearRampToValueAtTime(n.velocity/127*.08,when+at+.005);gain.gain.exponentialRampToValueAtTime(.0001,when+at+Math.max(.015,dur));osc.connect(gain).connect(output);osc.onended=()=>{osc.disconnect();gain.disconnect();};osc.start(when+at);osc.stop(when+at+dur+.02);voices.push(osc);}}
  status('Playing '+mode+' · '+start.toFixed(2)+' s');});
 $('[data-volume]').oninput=()=>{if(master)master.gain.value=num('[data-volume]')/100;};$('[data-stop]').onclick=stop;$('[data-close]').onclick=()=>d.close();$('[data-prev]').onclick=()=>{page--;render();};$('[data-next]').onclick=()=>{page++;render();};
 $('[data-all]').onclick=()=>{stop();save();notes=notes.map(n=>({...n,accepted:true}));render();};$('[data-undo]').onclick=()=>{stop();if(history.length){const old=history.pop();notes=old.notes;layers=old.layers;comparisons.clear();}render();};
 $('[data-shift]').onclick=()=>{const shift=num('[data-transpose]');if(!Number.isInteger(shift)||shift<-24||shift>24)return;const ns=notes.map(n=>n.kind==='drum'?n:{...n,key:n.key+shift,evidence:undefined,confirmed:false});if(ns.some(n=>n.key<0||n.key>127)){status('Pitch outside MIDI 0–127');return;}stop();save();notes=ns;$('[data-transpose]').value=0;render();};
 for(const selector of ['[data-offset]','[data-start]','[data-length]'])$(selector).oninput=()=>{stop();if(selector==='[data-offset]'){notes=invalidateEvidence(notes);render();}else draw();};$('[data-stereo]').onchange=()=>{stop();if(reference())reference().stereo=$('[data-stereo]').value;invalidate();render();status('Stereo changed; analyze again.');};
 function previewDrum(n,ctx,when,start,length){
  const at=Math.max(0,n.start-start),duration=Math.min(length-at,[46,49,51].includes(n.key)?.45:[42,44].includes(n.key)?.065:.18);if(duration<=0)return;
  const gain=ctx.createGain();gain.gain.setValueAtTime(n.velocity/127*.2,when+at);gain.gain.exponentialRampToValueAtTime(.0001,when+at+duration);gain.connect(output);
  let voice,filter;if([35,36,41,43,45,47,48,50].includes(n.key)){voice=ctx.createOscillator();const tom=100*2**((n.key-41)/12);voice.frequency.setValueAtTime(n.key<=36?140:tom*1.8,when+at);voice.frequency.exponentialRampToValueAtTime(n.key<=36?42:tom,when+at+duration);voice.connect(gain);}else{
   voice=ctx.createBufferSource();const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),a=noise.getChannelData(0);let seed=123+n.key;for(let i=0;i<a.length;i++){seed=(seed*1664525+1013904223)>>>0;a[i]=seed/2147483648-1;}voice.buffer=noise;
   filter=ctx.createBiquadFilter();filter.type=[42,44,46,49,51].includes(n.key)?'highpass':'bandpass';filter.frequency.value=[42,44,46].includes(n.key)?6500:[49,51].includes(n.key)?3500:n.key===39?1200:1800;filter.Q.value=.7;voice.connect(filter).connect(gain);
  }
  voice.onended=()=>{voice.disconnect();filter?.disconnect();gain.disconnect();};voice.start(when+at);voice.stop(when+at+duration);voices.push(voice);
 }
 $('[data-filter]').onchange=()=>{page=0;render();};
 $('[data-reject-low]').onclick=()=>{stop();save();notes=notes.map(n=>n.evidence?.level==='low'&&!n.confirmed?{...n,accepted:false}:n);render();};
 $('[data-confirm]').onclick=()=>{save();for(const {n} of filtered())if(n.accepted)n.confirmed=true;render();};
 $('[data-assess]').onclick=guard(async()=>{if(!spectrum||spectrum.referenceId!==active)throw new Error('Analyze selected WAV first');if(!notes.length)throw new Error('Load candidates first');save();const assessed=assessCandidates(notes,spectrum,{offset:num('[data-offset]'),start:spectrum.start,reference:reference()?.name,referenceId:active});notes=notes.map((n,i)=>layers.find(l=>l.id===n.layerId)?.included?assessed[i]:n);status('Pitch evidence updated for analyzed section only. Green is support, not certainty.');});
 $('[data-detect-drums]').onclick=guard(async alive=>{const section=region(),{data,rate}=samples(section);const result=await runWorker({task:'drums',samples:data,rate,options:{sensitivity:num('[data-sensitivity]'),start:section.start,offset:num('[data-offset]'),mapping:{low:num('[data-kick]'),mid:num('[data-snare]'),high:num('[data-hat]')},reference:reference().name}});if(alive()){replace(result.notes,'Drum band attacks');status(result.notes.length+' drum proposals; check duplicate bands and instrument assignments.');}});
 $('[data-remap-drums]').onclick=()=>{stop();save();const map={low:num('[data-kick]'),mid:num('[data-snare]'),high:num('[data-hat]')};notes=notes.map(n=>n.kind==='drum'&&n.band?{...n,key:map[n.band],confirmed:false}:n);render();};
 function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 const settingsKeys=['bpm','beats','capo','start','length','offset','stereo','chordbeats','sensitivity','kick','snare','hat','volume','import-mode','filter','listen','pdf-duration'];
 const defaultSettings=Object.fromEntries(settingsKeys.map(k=>[k,$('[data-'+k+']').value]));
 $('[data-save-session]').onclick=guard(async()=>{const data={format:'SPECCA_RECONSTRUCTION',version:3,notes,layers,active,references:references.map(({buffer,...meta})=>meta),settings:Object.fromEntries(settingsKeys.map(k=>[k,$('[data-'+k+']').value]))};download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),'reconstruction-session.json');status('Session saved; WAV references must be reloaded by matching name/size.');});
 $('[data-session]').onchange=guard(async alive=>{const file=$('[data-session]').files[0];$('[data-session]').value='';if(!file)return;if(file.size>15*1024*1024)throw new Error('Session max 15 MB');const data=validateReconSession(JSON.parse(await file.text()));if(!alive())return;
  notes=data.notes;layers=ensureLayers(notes,data.layers);comparisons.clear();history=[];references=data.references;active=data.active;page=0;spectrum=null;
  for(const [key,value] of Object.entries(data.settings))$('[data-'+key+']').value=value;chooseReference(active);$('[data-source]').textContent=file.name+' · '+notes.length+' candidates';$('[data-wav-status]').value='Сессия открыта: WAV не вложены. Загрузите те же файлы для перепривязки / Relink WAV files.';status('Draft loaded · '+references.length+' WAV references need relinking. Evidence cleared until reassessment.');
 });
 $('[data-export]').onclick=guard(async()=>{const seq=reconstructionSequence(validate(),{tempo:num('[data-bpm]')});download(new Blob([writeArrangementMIDI(seq)],{type:'audio/midi'}),'reconstructed-part.mid');status('MIDI exported · melody and drums separated');});
 $('[data-apply]').onclick=guard(async()=>{await onApply(validate(),{name:wavName||'Reconstructed part'});applied=true;status('Added as a new MIDI channel · project Undo available. WAV is not embedded; import it separately if needed.');});
 d.addEventListener('close',()=>{closed=true;job++;stop();worker?.terminate();pdfTask?.destroy().catch(()=>{});context?.close();d.remove();prior?.isConnected&&prior.focus();},{once:true});document.body.append(d);d.showModal();renderReferences();render();return d;
}
