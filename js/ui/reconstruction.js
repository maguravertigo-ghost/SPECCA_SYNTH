import {importMidi} from '../editor/importMidi.js';
import {Sequence} from '../editor/sequence.js';
import {writeArrangementMIDI} from '../editor/exportMidi.js';
import {midiCandidates,chordCandidates,tabCandidates} from '../editor/reconstruction.js';
export function openReconstruction({onApply,bpm=98}={}){
 const existing=document.querySelector('dialog.reconstruction');if(existing){existing.focus();return;}
 const prior=document.activeElement,d=document.createElement('dialog');d.className='app-dialog reconstruction';d.setAttribute('aria-label','Part reconstruction / Реконструкция партии');
 d.innerHTML=`<header><h2>Реконструкция партии / Part reconstruction · experimental</h2><button class="btn" data-close>Close / Закрыть</button></header>
 <div class="recon-layout"><aside>
 <p>Локальная сборка MIDI-гипотезы. Ударные пока не анализируются. / Local MIDI hypothesis; drum analysis is not included.</p>
 <label>1. WAV-стэм / stem (до 100 MB)<input type="file" accept=".wav,audio/wav" data-wav></label>
 <label>Участок WAV: начало, s / start<input type="number" min="0" step="0.1" value="0" data-start></label>
 <label>Длина, s / length (max 60)<input type="number" min="1" max="60" step="1" value="20" data-length></label>
 <label>Стерео / stereo<select data-stereo><option value="mid">Mid (L+R)/2</option><option value="left">Left</option><option value="right">Right</option><option value="side">Side (L−R)/2</option></select></label>
 <button class="btn" data-analyze>Спектр / Analyze section</button>
 <button class="btn" data-save-session>Сохранить черновик / Save draft JSON</button><label>Открыть черновик / Open draft JSON<input type="file" accept=".json" data-session></label><p>Перед закрытием сохраните черновик или MIDI. WAV в черновик не входит. / Save before closing; draft does not embed WAV.</p><label>2. Черновой MIDI / draft<input type="file" accept=".mid,.midi" data-midi></label>
 <label>Jam Jam tab PDF<input type="file" accept=".pdf" data-pdf></label><textarea data-pdf-status readonly rows="5" aria-label="PDF diagnostic">PDF: ожидает файл / waiting for file</textarea><button class="btn" data-copy-pdf>Копировать диагностику / Copy PDF details</button>
 <p>PDF: только текстовая 6-струнная табулатура Jam, не скан/нотный стан. Ритм PDF приблизительный; строй EADGBE. / Jam text tabs only; rhythm is estimated.</p>
 <label>BPM (PDF / аккорды)<input type="number" min="20" max="300" value="${Math.max(20,Math.min(300,bpm))}" data-bpm></label>
 <label>Долей на такт / beats per bar<input type="number" min="1" max="12" value="4" data-beats></label>
 <label>Capo PDF, semitones<input type="number" min="0" max="12" value="0" data-capo></label>
 <label>Аккорды / chords<textarea rows="3" data-chords placeholder="D C D&#10;Bb C G"></textarea></label>
 <label>Долей на аккорд / beats per chord<input type="number" min="0.25" max="16" step="0.25" value="4" data-chordbeats></label>
 <button class="btn" data-build>Создать из аккордов / Build chords</button>
 <p>Строки только с аккордами; заголовки пропускаются, ×N не разворачивается. / Chord-only lines; repeats are not expanded.</p>
 </aside><main>
 <p data-source>Загрузите MIDI/PDF или введите аккорды. Каждый новый источник заменяет черновик только после успешной проверки. / Each valid import replaces this draft, not the project.</p>
 <div class="recon-controls"><label>Сдвиг MIDI относительно WAV, s / MIDI offset<input type="number" step="0.01" value="0" data-offset></label><label>Высоты / pitch shift<input type="number" min="-24" max="24" value="0" data-transpose></label><button class="btn" data-shift>Применить / Apply pitch shift</button></div>
 <canvas width="1100" height="440" data-spectrum aria-label="WAV spectrum and candidate notes"></canvas>
 <p>Жёлтый — спектр, бирюзовый — принятые ноты, серый — отклонённые. C4=60; видимый регистр 24–108. / Yellow spectrum, mint accepted notes. X = WAV seconds.</p>
 <div class="recon-controls"><select data-listen aria-label="Audition mode"><option value="both">WAV + MIDI</option><option value="wav">WAV only</option><option value="notes">MIDI only</option></select><label>Preview volume<input type="range" min="0" max="100" value="40" data-volume></label><button class="btn" data-play>▶ Listen section</button><button class="btn" data-stop>■ Stop</button><button class="btn" data-refine>Уточнить атаки ±80 ms / Refine</button><button class="btn" data-undo>Undo draft</button></div>
 <p>Прослушивание MIDI — простой синтез для сверки, не SoundFont. Refine меняет только начала по росту энергии, не распознаёт высоты/длительности и может ошибаться на аккордах. / Reference synth; attack refinement is heuristic.</p>
 <div class="recon-controls"><button class="btn" data-prev>← 100</button><span data-page></span><button class="btn" data-next>100 →</button><button class="btn" data-all>Принять все / Accept all</button></div>
 <div class="recon-table"><table><thead><tr><th>✓</th><th>MIDI key</th><th>Start, s</th><th>Duration, s</th><th>Velocity</th><th>Source</th></tr></thead><tbody></tbody></table></div>
 </main></div><footer><span role="status" data-status>Ready / Готово</span><button class="btn" data-export>Export MIDI…</button><button class="btn btn-primary" data-apply>Добавить в проект / Add to project</button></footer>`;
 const $=s=>d.querySelector(s),num=s=>Number($(s).value);let notes=[],history=[],buffer=null,wavName='',spectrum=null,worker=null,pdfTask=null,context=null,output=null,master=null,voices=[],page=0,closed=false,busy=false,applied=false,job=0;
 const status=t=>$('[data-status]').textContent=t;
 const audio=async()=>{if(!context){context=new AudioContext();output=context.createDynamicsCompressor();master=context.createGain();master.gain.value=num('[data-volume]')/100;output.connect(master).connect(context.destination);}await context.resume();return context;};
 const stop=()=>{for(const v of voices){try{v.stop();}catch{}}voices=[];};
 const save=()=>{history.push(structuredClone(notes));if(history.length>20)history.shift();};
 function selected(){return notes.filter(n=>n.accepted).map(n=>({...n,start:n.start+num('[data-offset]')}));}
 function validate(){const ns=selected();if(!ns.length)throw new Error('Нет принятых нот / No accepted notes');if(ns.some(n=>!Number.isFinite(n.start)||n.start<0||!Number.isFinite(n.duration)||n.duration<=0||!Number.isInteger(n.key)||n.key<0||n.key>127))throw new Error('Проверьте время, сдвиг и высоты / Invalid notes or negative offset');return ns;}
 function replace(ns,label){if(!ns.length||ns.length>20000)throw new Error('Нужно 1–20000 нот / Note limit: 20000');save();notes=ns;page=0;$('[data-source]').textContent=label+' · '+notes.length+' notes';render();}
 function render(){const tbody=$('tbody');tbody.replaceChildren();page=Math.min(page,Math.max(0,Math.ceil(notes.length/100)-1));for(let i=page*100;i<Math.min(notes.length,(page+1)*100);i++){
  const n=notes[i],tr=document.createElement('tr');for(const [key,type,step,min,max] of [['accepted','checkbox'],['key','number','1','0','127'],['start','number','.01','0','7200'],['duration','number','.01','.01','600'],['velocity','number','1','1','127']]){const td=tr.insertCell(),input=document.createElement('input');input.type=type;input.setAttribute('aria-label',key+' note '+(i+1));if(type==='checkbox')input.checked=n[key];else{input.value=n[key];input.step=step;input.min=min;input.max=max;}input.onchange=()=>{stop();if(!input.checkValidity()||type==='number'&&!Number.isFinite(input.valueAsNumber)){input.value=n[key];return;}save();n[key]=type==='checkbox'?input.checked:input.valueAsNumber;$('[data-undo]').disabled=false;draw();};td.append(input);}tr.insertCell().textContent=n.source;tbody.append(tr);
 }$('[data-page]').textContent=`${notes.length? page*100+1:0}–${Math.min(notes.length,(page+1)*100)} / ${notes.length}`;$('[data-prev]').disabled=page===0;$('[data-next]').disabled=(page+1)*100>=notes.length;$('[data-undo]').disabled=!history.length;draw();}
 function draw(){const c=$('canvas'),g=c.getContext('2d'),start=num('[data-start]'),len=num('[data-length]');g.fillStyle='#090d12';g.fillRect(0,0,c.width,c.height);if(!(len>0))return;
  if(spectrum){const image=g.createImageData(spectrum.frames,85);for(let f=0;f<spectrum.frames;f++)for(let k=24;k<=108;k++){const db=20*Math.log10(Math.max(1e-9,spectrum.values[f*128+k])/spectrum.max),v=Math.max(0,Math.min(1,(db+60)/60)),i=((108-k)*spectrum.frames+f)*4;image.data[i]=255*v;image.data[i+1]=215*v;image.data[i+2]=0;image.data[i+3]=255;}const temp=document.createElement('canvas');temp.width=spectrum.frames;temp.height=85;temp.getContext('2d').putImageData(image,0,0);g.drawImage(temp,(spectrum.start-start)/len*c.width,0,spectrum.frames*spectrum.hop/len*c.width,c.height);}
  for(let key=24;key<=108;key+=12){const y=(108-key)/85*c.height;g.strokeStyle='#ffffff22';g.beginPath();g.moveTo(0,y);g.lineTo(c.width,y);g.stroke();g.fillStyle='#aaa';g.fillText('MIDI '+key,4,y+11);}
  for(let s=0;s<=len;s+=Math.max(1,Math.ceil(len/10))){const x=s/len*c.width;g.fillStyle='#ddd';g.fillText((start+s).toFixed(1)+'s',x+3,c.height-4);}
  for(const n of notes){if(n.key<24||n.key>108)continue;const x=(n.start+num('[data-offset]')-start)/len*c.width,w=n.duration/len*c.width,y=(108-n.key)/85*c.height;if(x+w<0||x>c.width)continue;g.fillStyle=n.accepted?'#77e8d9':'#777';g.globalAlpha=.8;g.fillRect(x,y,Math.max(2,w),4);}g.globalAlpha=1;
 }
 function runWorker(data){return new Promise((resolve,reject)=>{worker=new Worker(new URL('../editor/reconstructionWorker.js',import.meta.url),{type:'module'});worker.onmessage=({data:r})=>{if(r.progress!=null){status('Analysis '+Math.round(r.progress*100)+'%');return;}worker.terminate();worker=null;r.error?reject(new Error(r.error)):resolve(r);};worker.onerror=e=>{worker?.terminate();worker=null;reject(new Error(e.message));};worker.postMessage(data);});}
 function region(){if(!buffer)throw new Error('Сначала загрузите WAV / Load WAV first');const start=num('[data-start]'),length=num('[data-length]');if(!Number.isFinite(start)||start<0||!(length>=1&&length<=60)||start>=buffer.duration)throw new Error('Проверьте участок WAV: 1–60 s / Invalid section');return {start,length:Math.min(length,buffer.duration-start)};}
 function samples(section,analysis=true){const l=buffer.getChannelData(0),r=buffer.getChannelData(Math.min(1,buffer.numberOfChannels-1)),mode=$('[data-stereo]').value,rate=analysis?11025:buffer.sampleRate,len=Math.ceil(section.length*rate),data=new Float32Array(len),ratio=buffer.sampleRate/rate;
  const sample=i=>mode==='left'?(l[i]??0):mode==='right'?(r[i]??0):mode==='side'?((l[i]??0)-(r[i]??0))*.5:((l[i]??0)+(r[i]??0))*.5;
  for(let i=0;i<len;i++){const at=(section.start+i/rate)*buffer.sampleRate,j=Math.floor(at);if(analysis&&ratio>1){let sum=0,count=0;for(let k=j;k<Math.min(l.length,Math.floor(at+ratio));k++){sum+=sample(k);count++;}data[i]=sum/Math.max(1,count);}else{const f=at-j;data[i]=sample(j)*(1-f)+sample(j+1)*f;}}return {data,rate};}

 const guard=fn=>async()=>{if(busy)return;for(const input of d.querySelectorAll('input[type=number]')){if(!input.checkValidity()||!Number.isFinite(input.valueAsNumber)){input.reportValidity();status('Проверьте числовые параметры / Check numeric inputs');return;}}busy=true;const token=++job;d.querySelectorAll('input,select,textarea,button:not([data-close]):not([data-stop])').forEach(e=>e.disabled=true);try{stop();await fn(()=>!closed&&token===job);}catch(e){stop();if(!closed)status(e.message);}finally{busy=false;if(!closed){d.querySelectorAll('input,select,textarea,button').forEach(e=>e.disabled=false);render();$('[data-apply]').disabled=applied;}}};
 $('[data-wav]').onchange=guard(async alive=>{const file=$('[data-wav]').files[0];$('[data-wav]').value='';if(!file)return;if(file.size>100*1024*1024)throw new Error('WAV max 100 MB');status('Decoding WAV…');const bytes=await file.arrayBuffer(),view=new DataView(bytes);if(bytes.byteLength<12||view.getUint32(0)!==0x52494646||view.getUint32(8)!==0x57415645)throw new Error('Choose RIFF WAV');const decoded=await(await audio()).decodeAudioData(bytes);if(!alive())return;if(decoded.duration>1800)throw new Error('WAV max 30 minutes');buffer=decoded;wavName=file.name;spectrum=null;status(wavName+' · '+buffer.duration.toFixed(2)+' s · '+buffer.numberOfChannels+' channels');});
 $('[data-midi]').onchange=guard(async alive=>{const file=$('[data-midi]').files[0];$('[data-midi]').value='';if(!file)return;if(file.size>20*1024*1024)throw new Error('MIDI max 20 MB');const seq=importMidi(await file.arrayBuffer());if(alive()){replace(midiCandidates(seq),file.name+' · original MIDI tempo map → seconds');status('MIDI loaded; offset aligns it to WAV.');}});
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
   const candidates=tabCandidates(pages,{bpm:num('[data-bpm]'),beats:num('[data-beats]'),capo:num('[data-capo]')});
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
 $('[data-analyze]').onclick=guard(async alive=>{const section=region(),{data,rate}=samples(section);status('Analyzing…');const result=await runWorker({samples:data,rate});if(alive()){spectrum={...result,start:section.start};status('Spectrum ready · relative −60…0 dB · '+$('[data-stereo]').value);}});
 $('[data-refine]').onclick=guard(async alive=>{const section=region();if(!notes.length)throw new Error('Load candidates first');const {data,rate}=samples(section),indices=[];const subset=notes.filter((n,i)=>{const t=n.start+num('[data-offset]');if(n.accepted&&t>=section.start&&t<section.start+section.length){indices.push(i);return true;}return false;});if(!subset.length)throw new Error('No accepted notes in section');const r=await runWorker({task:'refine',samples:data,rate,notes:subset,offset:num('[data-offset]')-section.start});if(alive()){save();indices.forEach((index,i)=>notes[index]=r.notes[i]);status('Attack proposal applied to draft only · Undo available. Pitch/duration unchanged.');}});
 $('[data-play]').onclick=guard(async alive=>{const start=num('[data-start]'),length=num('[data-length]');if(start<0||!(length>=1&&length<=60))throw new Error('Section must be 1–60 s');const ctx=await audio();if(!alive())return;const when=ctx.currentTime+.08,mode=$('[data-listen]').value;const previewNotes=mode==='wav'?[]:validate().filter(n=>n.start<start+length&&n.start+n.duration>start);if(previewNotes.length>3000)throw new Error('Preview max 3000 notes; shorten section');
  if(mode!=='notes'){region();const {data,rate}=samples(region(),false),b=ctx.createBuffer(1,data.length,rate);b.copyToChannel(data,0);const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=b;gain.gain.value=.65;src.connect(gain).connect(output);src.onended=()=>{src.disconnect();gain.disconnect();};src.start(when);voices.push(src);}
  if(mode!=='wav'){for(const n of previewNotes){const at=Math.max(0,n.start-start),dur=Math.min(n.duration-Math.max(0,start-n.start),length-at);if(dur<=0)continue;const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='triangle';osc.frequency.value=440*2**((n.key-69)/12);gain.gain.setValueAtTime(0,when+at);gain.gain.linearRampToValueAtTime(n.velocity/127*.08,when+at+.005);gain.gain.exponentialRampToValueAtTime(.0001,when+at+Math.max(.015,dur));osc.connect(gain).connect(output);osc.onended=()=>{osc.disconnect();gain.disconnect();};osc.start(when+at);osc.stop(when+at+dur+.02);voices.push(osc);}}
  status('Playing '+mode+' · '+start.toFixed(2)+' s');});
 $('[data-volume]').oninput=()=>{if(master)master.gain.value=num('[data-volume]')/100;};$('[data-stop]').onclick=stop;$('[data-close]').onclick=()=>d.close();$('[data-prev]').onclick=()=>{page--;render();};$('[data-next]').onclick=()=>{page++;render();};
 $('[data-all]').onclick=()=>{stop();save();notes=notes.map(n=>({...n,accepted:true}));render();};$('[data-undo]').onclick=()=>{stop();if(history.length)notes=history.pop();render();};
 $('[data-shift]').onclick=()=>{const shift=num('[data-transpose]');if(!Number.isInteger(shift)||shift<-24||shift>24)return;const ns=notes.map(n=>({...n,key:n.key+shift}));if(ns.some(n=>n.key<0||n.key>127)){status('Pitch outside MIDI 0–127');return;}stop();save();notes=ns;$('[data-transpose]').value=0;render();};
 for(const s of ['[data-offset]','[data-start]','[data-length]'])$(s).oninput=()=>{stop();draw();};$('[data-stereo]').onchange=()=>{stop();spectrum=null;draw();status('Stereo changed; analyze again.');};
 function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 $('[data-save-session]').onclick=guard(async()=>{download(new Blob([JSON.stringify({format:'SPECCA_RECONSTRUCTION',version:1,notes,reference:wavName,settings:Object.fromEntries(['bpm','beats','capo','start','length','offset','stereo','chordbeats'].map(k=>[k,$('[data-'+k+']').value]))},null,2)],{type:'application/json'}),'reconstruction-draft.json');status('Draft saved; reload WAV separately when reopening.');});
 $('[data-session]').onchange=guard(async alive=>{const file=$('[data-session]').files[0];$('[data-session]').value='';if(!file)return;if(file.size>10*1024*1024)throw new Error('Draft max 10 MB');const data=JSON.parse(await file.text());if(!alive())return;
  if(data.format!=='SPECCA_RECONSTRUCTION'||data.version!==1||!Array.isArray(data.notes)||!data.notes.length||data.notes.length>20000||data.notes.some(n=>!Number.isInteger(n.key)||n.key<0||n.key>127||!Number.isFinite(n.start)||n.start<0||!Number.isFinite(n.duration)||n.duration<=0||!Number.isFinite(n.velocity)||n.velocity<1||n.velocity>127||typeof n.accepted!=='boolean'||typeof n.source!=='string'))throw new Error('Invalid draft / Неверный черновик');
  replace(data.notes.map(n=>({key:n.key,start:n.start,duration:n.duration,velocity:n.velocity,accepted:n.accepted,source:n.source.slice(0,200)})),file.name);
  for(const k of ['bpm','beats','capo','start','length','offset','chordbeats']){const input=$('[data-'+k+']'),v=data.settings?.[k];if(v==null)continue;const old=input.value;input.value=v;if(!input.checkValidity()||!Number.isFinite(input.valueAsNumber))input.value=old;}
  if(['mid','left','right','side'].includes(data.settings?.stereo))$('[data-stereo]').value=data.settings.stereo;spectrum=null;status('Draft loaded · reference: '+String(data.reference||'none')+' · reload matching WAV if needed.');
 });
 $('[data-export]').onclick=guard(async()=>{const ns=validate(),seq=new Sequence({tempo:num('[data-bpm]'),channels:[{channel:0,program:0,isDrum:false}]}),pat=seq.createChannelPattern(0);pat.lengthTicks=Math.ceil(Math.max(...ns.map(n=>n.start+n.duration))*num('[data-bpm]')/60*480/1920)*1920;for(const n of ns)seq.addNote(pat.id,{key:n.key,tick:Math.round(n.start*num('[data-bpm]')/60*480),dur:Math.max(1,Math.round(n.duration*num('[data-bpm]')/60*480)),vel:n.velocity,track:0});seq.placePattern(pat.id,0);download(new Blob([writeArrangementMIDI(seq)],{type:'audio/midi'}),'reconstructed-part.mid');status('MIDI exported');});
 $('[data-apply]').onclick=guard(async()=>{await onApply(validate(),{name:wavName||'Reconstructed part'});applied=true;status('Added as a new MIDI channel · project Undo available. WAV is not embedded; import it separately if needed.');});
 d.addEventListener('close',()=>{closed=true;job++;stop();worker?.terminate();pdfTask?.destroy().catch(()=>{});context?.close();d.remove();prior?.isConnected&&prior.focus();},{once:true});document.body.append(d);d.showModal();render();return d;
}
