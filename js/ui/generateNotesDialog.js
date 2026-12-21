import {openLoopDetection} from './loopDetection.js';
import {mountSpectrumVariants} from './spectrumVariants.js';
import {mountRulesMelodyPanel} from './rulesMelodyPanel.js';
import {mountLocalMelodyPanel} from './localMelodyPanel.js';
import {spectrumNotes} from '../editor/spectrumNotes.js';
import {rememberDialogControls} from './dialogSession.js';
import {phrasePatternNotes} from '../editor/phraseLibrary.js';
import {createNotePreview} from './notePreview.js';
import {readPhraseLibrary} from '../core/phraseLibraryStore.js';
import {openPhraseLibrary} from './phraseLibrary.js';
import { TONICS, DRUM_GROOVES, DRUM_SECTIONS, MELODIC_SECTIONS, MUSIC_PRESETS } from '../editor/noteGenerator.js';

export async function chooseGeneratedNotes({ isDrum, hasNotes, defaults = {}, preview = null, spectrum = null, loopDetection = null, localContext = null }) {
    let library={sources:[],phrases:[]},libraryError='';
    try{library=await readPhraseLibrary();}catch(error){libraryError=error.message;}
    return new Promise(resolve => {
        const dialog = document.createElement('dialog');
        dialog.className = 'arr-dialog-box app-dialog pattern-generator';
        dialog.setAttribute('aria-label', 'Generate notes');
        dialog.innerHTML = `<form method="dialog">
            <h2 class="arr-dialog-title">Generate ${isDrum ? 'drum groove' : 'notes'}</h2>
            <div class="arr-dialog-body">
                <label class="arr-field"><span>Source</span><select name="source"><option value="rules">Built-in rules</option>${!isDrum&&localContext?'<option value="local">Local phrase generator</option>':''}<option value="library">Library phrase</option><option value="spectrum">WAV spectrogram (experimental)</option><option value="loop">Определение лупа / Loop detection</option></select></label>
                <fieldset data-spectrum hidden><legend>WAV → редактируемые ноты</legend>
                    <p class="muted">Источник — WAV-канал сразу под текущим, в пределах открытого паттерна. Полифонический режим отслеживает несколько ярких полос одновременно: аккорды и одиночные ноты. Обертоны и реверберация могут быть приняты за ноты; это не точное восстановление MIDI из микса.</p>
                    <label class="arr-field"><span>Режим поиска</span><select name="spectrumMode"><option value="poly">Полифония · несколько полос</option><option value="mono">Моно · самая яркая высота (прежний)</option></select></label>
                    <label class="arr-field"><span>Максимум голосов · на клип</span><input name="spectrumVoices" type="number" min="1" max="16" value="6"></label>
                    <label class="arr-field"><span>Фильтр обертонов · dB</span><input name="harmonicDb" type="number" min="0" max="30" value="12"></label>
                    <p class="muted">0 — фильтр выключен. Обертоны 2–6 подавляются, если слабее нижней полосы минимум на указанное число dB. Меньшее ненулевое значение — сильнее фильтрация, но можно потерять настоящую октаву/квинту аккорда. Начните с 12 dB или выключите для сравнения.</p>
                    <label class="arr-field"><span>Шаг анализа во времени</span><select name="spectrumHop"><option value="20">20 мс · подробнее</option><option value="40" selected>40 мс · обычно</option><option value="80">80 мс</option><option value="160">160 мс · быстрее</option></select></label>
                    <label class="arr-field"><span>Окно FFT</span><select name="spectrumFFT"><option value="2048">2048 · короткие ноты (~186 мс)</option><option value="4096" selected>4096 · баланс (~372 мс)</option><option value="8192">8192 · низкие ноты (~743 мс)</option></select></label>
                    <p class="muted">Меньший шаг даёт больше временных срезов, но не устраняет размытие FFT. Короткое окно точнее по времени, длинное лучше различает низкие высоты. Изменение этих двух настроек запускает повторный анализ; остальные фильтры обновляются без FFT. До 8192 срезов на клип.</p>
                    <label class="arr-field"><span>Порог начала ноты · яркость %</span><input name="threshold" type="number" min="1" max="100" step="0.1" value="65"></label>
                    <input name="thresholdSlider" aria-label="Порог яркости на градиенте" type="range" min="1" max="100" step="0.1" value="65" style="display:block;width:100%;height:28px;accent-color:#ffe000;background:linear-gradient(to right,#090a0d,#574000,#ffe000);cursor:ew-resize">
                    <output data-threshold-readout></output>
                    <p class="muted">Перетащите круглый бегунок или щёлкните по шкале. ←/→ — точная настройка с клавиатуры. Влево — больше тихих нот и шума; вправо — только яркие полосы. Числовое поле и ползунок связаны. Порог относится к спектру до окрашивания, а не к цвету пикселя экрана.</p>
                    <label class="arr-field"><span>Минимальная длина ноты · мс</span><input name="minMs" type="number" min="1" max="2000" step="1" value="100"></label>
                    <p class="muted">От 1 мс. Короче этого времени — отбросить как всплеск. Это фильтр готовых кандидатов, не точность анализа: шаг FFT сейчас не меньше 20 мс. Уменьшайте для быстрых коротких нот; повышайте, если много случайных точек.</p>
                    <label class="arr-field"><span>Склеивать паузы до · мс</span><input name="gapMs" type="number" min="0" max="500" step="1" value="60"></label>
                    <p class="muted">Объединяет ту же высоту через короткий провал яркости. 0 — не склеивать. Снижайте, если повторные ноты сливаются.</p>
                    <label class="arr-field"><span>Нижняя нота · MIDI</span><input name="minKey" type="number" min="0" max="127" value="36"></label>
                    <label class="arr-field"><span>Верхняя нота · MIDI</span><input name="maxKey" type="number" min="0" max="127" value="96"></label>
                    <output data-pitch-range></output>
                    <p class="muted">Ограничьте регистр, чтобы исключить бас или высокие обертоны. C4 = 60, A4 = 69.</p>
                    <details><summary>Тонкая настройка затухания</summary>
                    <label class="arr-field"><span>Допуск тихого хвоста · процентных пунктов</span><input name="releaseMargin" type="number" min="0" max="40" step="0.1" value="0"></label>
                    <p class="muted">0 — начало и конец по одному порогу, как раньше. Например: порог 65%, допуск 8 → начало от 65%, продолжение до 57%. Помогает сохранить затухание; слишком большой допуск удлиняет шумовые хвосты. Более яркая другая высота по-прежнему начинает новую ноту.</p>
                    </details>
                    <p class="muted">Предпросмотр кандидатов: по горизонтали время паттерна, по вертикали высота. Это ещё не изменения проекта.</p>
                    <div data-spectrum-nav><div class="pattern-preview-controls"><button type="button" class="btn" data-view-fit>Весь трек / Fit</button><button type="button" class="btn" data-view-x-in>Время +</button><button type="button" class="btn" data-view-x-out>Время −</button><button type="button" class="btn" data-view-y-in>Высота +</button><button type="button" class="btn" data-view-y-out>Высота −</button></div><p>Колесо: зум времени · Alt+колесо: зум высоты · протяжка: панорама. Вид не зависит от фильтра нот.</p><label>Время<input type="range" min="0" max="1" step="0.00001" value="0" data-view-x style="width:100%"></label><label>Высота<input type="range" min="0" max="1" step="0.00001" value="0" data-view-y style="width:100%"></label><output data-view-info></output></div><output data-spectrum-range style="display:block;white-space:pre-wrap;user-select:text"></output><svg data-spectrum-preview preserveAspectRatio="none" viewBox="0 0 600 120" role="img" aria-label="Предпросмотр распознанных нот" style="display:block;width:100%;height:120px;background:#090a0d"></svg>
                    <output data-spectrum-time style="display:block;white-space:pre-wrap"></output><div class="pattern-preview-controls" data-spectrum-controls><button type="button" class="btn" data-spectrum-all-pitches>Весь регистр 0–127</button><button type="button" class="btn" data-spectrum-play>▶ Preview notes</button><button type="button" class="btn" data-spectrum-stop>■ Stop</button></div><p class="muted" data-spectrum-legend>Yellow: spectrum. Mint: candidate notes. Preview plays candidates with the current instrument, not the WAV.</p><output data-spectrum-status role="status"></output>
                </fieldset>
                <fieldset class="generator-library" data-library hidden><legend>Pattern library</legend>
                    <label class="arr-field"><span>Collection</span><select name="collection" aria-label="Phrase collection"></select></label>
                    <label class="arr-field"><span>Role</span><select name="role" aria-label="Library role"></select></label>
                    <label class="arr-field"><span>Phrase</span><select name="phrase" aria-label="Library phrase"></select></label>
                    ${isDrum?'':'<label class="arr-field"><span>Pitch</span><select name="pitch"><option value="original">Original pitches</option><option value="transpose">Transpose to selected tonic</option></select></label>'}
                    <p class="muted" data-phrase-info></p>
                    <svg data-note-preview viewBox="0 0 600 140" role="img" aria-label="Selected phrase notes"></svg>
                    <div class="pattern-preview-controls"><button type="button" class="btn" data-listen>▶ Preview</button><button type="button" class="btn" data-stop disabled>■ Stop</button><button type="button" class="btn" data-manage>Manage / add MIDI…</button></div>
                    <output class="muted" data-preview-status role="status">Preview uses the current channel instrument and project tempo.</output>
                    <p class="muted">Preview and playback show the exact fitted result: shorter phrases repeat, longer ones clip to this pattern. Pitch → Transpose uses Key below. Preserves rhythm and velocity. May quote the original.</p>
                </fieldset>
                ${isDrum ? '' : `<label class="arr-field"><span>Key</span><select name="tonic"></select></label>
                <label class="arr-field"><span>Scale</span><select name="mode"><option value="major">Major</option><option value="minor">Minor</option></select></label>`}
                <label class="arr-field"><span>${isDrum ? 'Groove' : 'Rhythm'}</span><select name="style"></select></label>
                ${!isDrum ? '<label class="arr-field"><span>Genre</span><select name="preset"><option value="">Classic / neutral</option></select></label>' : ''}
                <label class="arr-field"><span>Section</span><select name="section"></select></label>
                ${hasNotes ? `<label class="arr-field"><span>Existing notes</span><select name="operation"><option value="replace">Replace</option><option value="append">Keep and add</option></select></label>` : ''}
                <p class="muted">Fills the current pattern with editable notes. Undo restores the previous notes.</p>
            </div>
            <div class="arr-dialog-footer"><button class="btn" value="cancel">Cancel</button><button class="btn btn-primary" value="generate">Generate</button></div>
        </form>`;
        const form = dialog.querySelector('form');
        const fields = form.elements;
        const localPanel=!isDrum&&localContext?mountLocalMelodyPanel({dialog,context:localContext,preview,isActive:()=>fields.source.value==='local'}):null;
        // Preview is independent of the settings scroll; keep original controls/listeners.
        const settings=dialog.querySelector('.arr-dialog-body');
        settings.classList.add('generator-settings');
        settings.setAttribute('aria-label','Generation settings');
        settings.tabIndex=0;
        const workspace=document.createElement('div');workspace.className='generator-workspace';
        const previewPane=document.createElement('aside');previewPane.className='generator-preview-pane';previewPane.setAttribute('aria-label','Melody preview');
        previewPane.innerHTML='<h3>Preview</h3><p class="muted">Adjust settings on the right. Notes are applied only when you press Generate.</p>';
        settings.before(workspace);workspace.append(previewPane,settings);
        const previewSections=[];
        function dockPreview(source,selectors){
            const section=document.createElement('section');section.dataset.generatorPreview=source;section.hidden=true;
            for(const selector of selectors){const node=dialog.querySelector(selector);if(node)section.append(node);}
            previewPane.append(section);previewSections.push(section);
        }
        dockPreview('local',['[data-local-preview]','[name=localTake]','[data-local-play]','[data-local-status]']);
        // Move labels and button rows together, retaining accessible names and spacing.
        const localDock=previewPane.querySelector('[data-generator-preview=local]');
        const take=localDock.querySelector('[name=localTake]');
        if(take){const label=document.createElement('label');label.className='arr-field';label.innerHTML='<span>Take</span>';label.append(take);localDock.querySelector('[data-local-preview]').after(label);}
        const play=localDock.querySelector('[data-local-play]');
        if(play){const row=document.createElement('div');row.className='pattern-preview-controls';row.append(play,dialog.querySelector('[data-local-stop]'));localDock.querySelector('[data-local-status]').before(row);}
        const emptyTakeLabel=settings.querySelector('[data-local-melody] label:has(> span:only-child)');
        if(emptyTakeLabel)emptyTakeLabel.remove();
        const emptyLocalButtons=settings.querySelector('[data-local-melody] .pattern-preview-controls');
        if(emptyLocalButtons&&!emptyLocalButtons.children.length)emptyLocalButtons.remove();
        dockPreview('library',['[data-note-preview]','.generator-library .pattern-preview-controls','[data-preview-status]','[data-phrase-info]']);
        dockPreview('spectrum',['[data-spectrum-nav]','[data-spectrum-range]','[data-spectrum-preview]','[data-spectrum-time]','[data-spectrum-controls]','[data-spectrum-legend]','[data-spectrum-status]']);
        const rulesPreview=document.createElement('section');rulesPreview.dataset.generatorPreview='rules';previewPane.append(rulesPreview);previewSections.push(rulesPreview);
        const patternContext=localContext??{lengthTicks:1920,ticksPerBar:1920,stepsPerBar:16};
        const rulesPanel=mountRulesMelodyPanel({dialog,context:patternContext,preview,isDrum});
        if (!isDrum) {
            fields.tonic.replaceChildren(...TONICS.map((name, i) => new Option(name, i)));
            fields.tonic.value = defaults.tonic ?? '0';
            fields.mode.value = defaults.mode ?? 'major';
            fields.preset.append(...Object.entries(MUSIC_PRESETS).map(([id, p]) => new Option(p.title, id)));
            fields.preset.value = defaults.preset ?? '';
        }
        const rhythms = isDrum ? DRUM_GROOVES
            : [['Chords', 'chords'], ['Melody', 'melody'], ['Bass line', 'bass'], ['Arpeggio', 'arpeggio'], ['Syncopated chords', 'syncopated']];
        fields.style.replaceChildren(...rhythms.map(args => new Option(...args)));
        if (rhythms.some(([, value]) => defaults.style === value)) fields.style.value = defaults.style;
        const sections = isDrum ? DRUM_SECTIONS : MELODIC_SECTIONS;
        fields.section.replaceChildren(...sections.map(args => new Option(...args)));
        if (sections.some(([, value]) => defaults.section === value)) fields.section.value = defaults.section;
        let spectralReady=false,spectralFrames=null,spectralNotes=[],analysisKey=null,analysisController=null,analysisFailed=false;
        const controller=new AbortController(),spectralStatus=dialog.querySelector('[data-spectrum-status]');
        const spectrumImages=new WeakMap();
        const spectrumNumeric=[...dialog.querySelectorAll('[data-spectrum] input[type=number]')];
        for(const input of spectrumNumeric){
            const controls=document.createElement('div');controls.className='spectrum-number-controls';
            const slider=input===fields.threshold?fields.thresholdSlider:document.createElement('input');
            slider.type='range';slider.min=input.min;slider.max=input.max;slider.step=input.step||'1';slider.value=input.value;slider.dataset.spectrumSlider=input.name;
            const label=input.closest('label').querySelector('span').textContent;
            slider.setAttribute('aria-label',`${label} slider`);input.setAttribute('aria-label',label);
            input.before(controls);controls.append(slider,input);
            if(input!==fields.threshold)slider.addEventListener('input',()=>{input.value=slider.value;input.dispatchEvent(new Event('input',{bubbles:true}));});
        }
        const spectrumSvg=dialog.querySelector('[data-spectrum-preview]'),view={x:0,y:0,w:600,h:120};let pan=null;
        spectrumSvg.style.touchAction='none';spectrumSvg.style.cursor='grab';
        function showSpectrumView(){
            view.x=Math.max(0,Math.min(600-view.w,view.x));view.y=Math.max(0,Math.min(120-view.h,view.y));
            spectrumSvg.setAttribute('viewBox',`${view.x} ${view.y} ${view.w} ${view.h}`);
            for(const [axis,total,size] of [['x',600,'w'],['y',120,'h']]){const el=dialog.querySelector('[data-view-'+axis+']');el.disabled=view[size]>=total;el.value=total>view[size]?view[axis]/(total-view[size]):0;}
            const length=spectrum?.lengthTicks??0;
            dialog.querySelector('[data-view-info]').textContent=`Вид: tick ${(view.x/600*length).toFixed(0)}–${((view.x+view.w)/600*length).toFixed(0)} · MIDI ${Math.max(0,127-Math.floor((view.y+view.h)/120*128)).toFixed(0)}–${Math.min(127,127-Math.floor(view.y/120*128)).toFixed(0)}`;
        }
        function zoomSpectrum(axis,factor,anchor=.5){const size=axis==='x'?'w':'h',total=axis==='x'?600:120,old=view[size];view[size]=Math.max(axis==='x'?.6:120/128*4,Math.min(total,old*factor));view[axis]+=(old-view[size])*anchor;showSpectrumView();}
        for(const axis of ['x','y']){dialog.querySelector('[data-view-'+axis+'-in]').onclick=()=>zoomSpectrum(axis,.5);dialog.querySelector('[data-view-'+axis+'-out]').onclick=()=>zoomSpectrum(axis,2);dialog.querySelector('[data-view-'+axis+']').oninput=e=>{view[axis]=Number(e.target.value)*((axis==='x'?600:120)-view[axis==='x'?'w':'h']);showSpectrumView();};}
        dialog.querySelector('[data-view-fit]').onclick=()=>{Object.assign(view,{x:0,y:0,w:600,h:120});showSpectrumView();};
        spectrumSvg.addEventListener('wheel',e=>{e.preventDefault();const rect=spectrumSvg.getBoundingClientRect(),axis=e.altKey?'y':'x';zoomSpectrum(axis,e.deltaY<0?.8:1.25,axis==='x'?(e.clientX-rect.left)/rect.width:(e.clientY-rect.top)/rect.height);},{passive:false});
        spectrumSvg.onpointerdown=e=>{if(e.button!==0)return;pan={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y};spectrumSvg.setPointerCapture(e.pointerId);spectrumSvg.style.cursor='grabbing';};
        spectrumSvg.onpointermove=e=>{if(!pan)return;const r=spectrumSvg.getBoundingClientRect();view.x=pan.vx-(e.clientX-pan.x)/r.width*view.w;view.y=pan.vy-(e.clientY-pan.y)/r.height*view.h;showSpectrumView();};
        spectrumSvg.onpointerup=spectrumSvg.onpointercancel=()=>{pan=null;spectrumSvg.style.cursor='grab';};showSpectrumView();
        const spectrumPlayer=createNotePreview({prepare:()=>preview?.prepare?.(),startVoice:(...args)=>preview.startVoice(...args),silence:()=>preview?.silence?.(),onState:(state,error)=>{if(state==='error')spectralStatus.textContent=`Preview failed: ${error.message}`;}});
        dialog.querySelector('[data-spectrum-play]').onclick=()=>{variants.recent();if(preview&&spectralNotes.length)spectrumPlayer.play(spectralNotes,{lengthTicks:spectrum.lengthTicks,timeDivision:preview.timeDivision,bpm:preview.bpm});};
        dialog.querySelector('[data-spectrum-all-pitches]').onclick=()=>{fields.minKey.value=0;fields.maxKey.value=127;fields.minKey.dispatchEvent(new Event('input',{bubbles:true}));};
        dialog.querySelector('[data-spectrum-stop]').onclick=()=>spectrumPlayer.stop();
        function drawSpectralNotes(){
            const svg=dialog.querySelector('[data-spectrum-preview]');svg.querySelectorAll('[data-spectrum-note]').forEach(n=>n.remove());
            const low=0,high=127,base=new Set(variants.overlay().map(n=>[n.key,n.tick,n.dur].join(':')));
            for(const note of spectralNotes){const rect=document.createElementNS('http://www.w3.org/2000/svg','rect');rect.dataset.spectrumNote='';for(const [k,v] of Object.entries({x:note.tick/spectrum.lengthTicks*600,y:(high-note.key)/(high-low+1)*120,width:Math.max(.02,note.dur/spectrum.lengthTicks*600),height:120/(high-low+1),fill:!base.size||base.has([note.key,note.tick,note.dur].join(':'))?'#79caba':'#c8b7ff','fill-opacity':.85}))rect.setAttribute(k,v);svg.append(rect);}
        }
        const variants=mountSpectrumVariants({dialog,fields,context:spectrum?.context??(spectrum?{lengthTicks:spectrum.lengthTicks,timeDivision:preview?.timeDivision??480,bpm:preview?.bpm??120,sourceKey:'unknown',label:'WAV'}:null),getNotes:()=>spectralNotes,
            play:(notes,context)=>{if(preview)spectrumPlayer.play(notes,context);},refresh:()=>updateSpectrum(),
            useExact:(notes,{freeze=false}={})=>{spectrumPlayer.stop();if(freeze){analysisController?.abort();analysisKey=null;}spectralNotes=structuredClone(notes);spectralReady=!!notes.length;dialog.querySelector('[value=generate]').disabled=!spectralReady;dialog.querySelector('[data-spectrum-play]').disabled=!spectralReady||!preview;drawSpectralNotes();spectralStatus.textContent=notes.length+' notes in selected result · Generate applies this exact result.';}});
        function updateSpectrum(){
            spectrumPlayer.stop();
            for(const input of spectrumNumeric){const slider=dialog.querySelector(`[data-spectrum-slider="${input.name}"]`);if(input.value!==''&&input.validity.valid)slider.value=input.value;}
            const poly=fields.spectrumMode.value==='poly';
            for(const name of ['spectrumVoices','harmonicDb']){fields[name].disabled=fields.source.value!=='spectrum'||!poly;const label=fields[name].closest('label');label.classList.toggle('local-inactive',!poly);label.title=poly?'':'Используется только в полифоническом режиме.';dialog.querySelector(`[data-spectrum-slider="${name}"]`).disabled=fields[name].disabled;}
            spectralReady=false;spectralNotes=[];dialog.querySelector('[data-spectrum-play]').disabled=true;

            if(fields.threshold.value!==''&&fields.threshold.validity.valid)fields.thresholdSlider.value=fields.threshold.value;
            const threshold=Number(fields.threshold.value),margin=Number(fields.releaseMargin.value);
            dialog.querySelector('[data-threshold-readout]').textContent=`Начало ≥ ${threshold.toFixed(1)}% (≈ ${(threshold*.6-60).toFixed(1)} dB от пика клипа), хвост ≥ ${Math.max(0,threshold-margin).toFixed(1)}%. Слева от порога — шум.`;
            const pitchName=v=>{const n=Number(v);return `${['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][n%12]??'?'}${Math.floor(n/12)-1}`;};
            dialog.querySelector('[data-pitch-range]').textContent=`Диапазон: ${pitchName(fields.minKey.value)} — ${pitchName(fields.maxKey.value)}`;
            const svg=dialog.querySelector('[data-spectrum-preview]');svg.replaceChildren();

            if(fields.source.value!=='spectrum'){analysisController?.abort();analysisController=null;analysisKey=null;spectralFrames=null;return;}
            const button=dialog.querySelector('[value="generate"]');
            if(!spectrum){spectralStatus.textContent='Расположите WAV-канал сразу под текущим. Аудиоклип должен пересекаться с этим паттерном по времени.';button.disabled=true;return;}
            const key=`${fields.spectrumHop.value}:${fields.spectrumFFT.value}`;
            if(key!==analysisKey){
                dialog.querySelector('[data-spectrum-range]').textContent='Проверка источника и временного диапазона…';
                analysisController?.abort();const run=new AbortController();analysisController=run;analysisKey=key;analysisFailed=false;spectralFrames=null;
                spectralStatus.textContent='Анализ WAV… Cancel — отменить без изменений.';button.disabled=true;
                spectrum.load(run.signal,{hopMs:Number(fields.spectrumHop.value),fftSize:Number(fields.spectrumFFT.value)}).then(frames=>{if(run.signal.aborted||controller.signal.aborted)return;spectralFrames=frames;updateSpectrum();}).catch(error=>{if(!run.signal.aborted&&!controller.signal.aborted){analysisFailed=true;spectralStatus.textContent=`Cannot analyse WAV: ${error.message}. Change analysis settings to retry.`;}});
            }
            if(!spectralFrames&&!analysisFailed)spectralStatus.textContent='Анализ WAV… Cancel — отменить без изменений.';
            if(!spectralFrames){button.disabled=true;return;}
            const rangeInfo=dialog.querySelector('[data-spectrum-range]');
            rangeInfo.textContent=spectralFrames.length?spectralFrames.map(f=>{
                if(!Number.isFinite(f.sourceStart))return `Анализ: tick ${f.startTick}–${f.endTick}`;
                const partial=f.analysedDuration<f.clipDuration-.02;
                return `${f.sourceName} · исходный файл ${f.sourceDuration.toFixed(3)} s\nВнутри файла: ${f.sourceStart.toFixed(3)}–${f.sourceEnd.toFixed(3)} s · проанализировано ${f.analysedDuration.toFixed(3)} из ${f.clipDuration.toFixed(3)} s клипа${partial?' · ВНИМАНИЕ: только пересечение с MIDI-паттерном':''}\nНа таймлайне: ${f.timelineStart.toFixed(3)}–${f.timelineEnd.toFixed(3)} s`;
            }).join('\n\n'):'Нет аудиоданных в выбранном диапазоне.';
            const valid=['threshold','minMs','gapMs','minKey','maxKey','releaseMargin','spectrumVoices','harmonicDb'].every(n=>fields[n].value!==''&&fields[n].validity.valid)&&Number(fields.minKey.value)<=Number(fields.maxKey.value);
            if(!valid){button.disabled=true;spectralStatus.textContent='Проверьте числа: нижняя нота не должна быть выше верхней.';return;}
            spectralNotes=spectrumNotes(spectralFrames,{mode:fields.spectrumMode.value,maxVoices:Number(fields.spectrumVoices.value),harmonicDb:Number(fields.harmonicDb.value),lengthTicks:spectrum.lengthTicks,threshold:Number(fields.threshold.value),releaseMargin:Number(fields.releaseMargin.value),minTicks:spectrum.msToTicks(Number(fields.minMs.value)),gapTicks:spectrum.msToTicks(Number(fields.gapMs.value)),minKey:Number(fields.minKey.value),maxKey:Number(fields.maxKey.value)});
            for(const frame of spectralFrames){
                if(!frame.image)continue;
                // Full-register background stays fixed; pitch bounds filter candidates only.
                if(!spectrumImages.has(frame))spectrumImages.set(frame,frame.image.toDataURL());
                const image=document.createElementNS('http://www.w3.org/2000/svg','image');
                for(const [k,v] of Object.entries({x:frame.startTick/spectrum.lengthTicks*600,y:0,width:(frame.endTick-frame.startTick)/spectrum.lengthTicks*600,height:120,opacity:.65,preserveAspectRatio:'none',href:spectrumImages.get(frame)}))image.setAttribute(k,v);
                svg.append(image);
            }
            dialog.querySelector('[data-spectrum-time]').textContent='Время паттерна: '+Array.from({length:5},(_,i)=>{const tick=spectrum.lengthTicks*i/4;const frame=spectralFrames.find(f=>tick>=f.startTick&&tick<=f.endTick);return frame&&Number.isFinite(frame.timelineStart)?(frame.timelineStart+(tick-frame.startTick)/(frame.endTick-frame.startTick)*(frame.timelineEnd-frame.timelineStart)).toFixed(2)+' s':'tick '+Math.round(tick);}).join('  |  ');
            spectralNotes=variants.update(spectralNotes);spectralReady=!!spectralNotes.length;drawSpectralNotes();
            button.disabled=!spectralNotes.length;dialog.querySelector('[data-spectrum-play]').disabled=!spectralNotes.length||!preview;
            spectralStatus.textContent=`${spectralNotes.length} candidate notes · найдено нот · ${poly?`poly ≤ ${fields.spectrumVoices.value} voices/clip`:'mono'} · ${spectralFrames.reduce((sum,f)=>sum+f.pixels.length/128,0)} slices · step ≤ ${Math.max(...spectralFrames.map(f=>f.stepMs??Number(fields.spectrumHop.value)),0).toFixed(1)} ms · FFT ${fields.spectrumFFT.value} · MIDI ${fields.minKey.value}–${fields.maxKey.value} · порог ${fields.threshold.value}%. ${spectralNotes.length?'':'Нет кандидатов: проверьте регистр, порог и минимальную длину. '}Generate — применить; Cancel — закрыть без изменений. Одно Undo отменяет всю группу.`;
        }
        fields.thresholdSlider.addEventListener('input',()=>{fields.threshold.value=fields.thresholdSlider.value;fields.threshold.dispatchEvent(new Event('input',{bubbles:true}));});
        for(const name of ['threshold','minMs','gapMs','minKey','maxKey','releaseMargin','spectrumVoices','harmonicDb'])fields[name].addEventListener('input',updateSpectrum);
        for(const name of ['spectrumMode','spectrumHop','spectrumFFT'])fields[name].addEventListener('change',updateSpectrum);
        const libraryBox=dialog.querySelector('[data-library]'),info=dialog.querySelector('[data-phrase-info]');
        const listen=dialog.querySelector('[data-listen]'),stopButton=dialog.querySelector('[data-stop]'),previewStatus=dialog.querySelector('[data-preview-status]');
        const selectedPhrase=()=>library.phrases.find(p=>p.id===fields.phrase.value);
        const transposition=()=>!isDrum&&fields.pitch.value==='transpose'&&selectedPhrase()?((Number(fields.tonic.value)-selectedPhrase().tonic+18)%12)-6:0;
        const player=createNotePreview({prepare:()=>preview?.prepare?.(),startVoice:(...args)=>preview.startVoice(...args),silence:()=>preview?.silence?.(),onState:(state,error)=>{
            const running=state==='loading'||state==='playing';stopButton.disabled=!running;listen.disabled=running||!preview||!selectedPhrase();
            previewStatus.textContent=state==='error'?`Preview unavailable: ${error.message}`:state==='loading'?'Preparing audio…':state==='playing'?'Playing · current channel instrument / project tempo':'Preview uses the current channel instrument and project tempo.';
        }});
        let libraryNotes=[];
        function drawPreview(){
            player.stop();const svg=dialog.querySelector('[data-note-preview]'),phrase=selectedPhrase();svg.replaceChildren();libraryNotes=[];
            if(!phrase)return;
            libraryNotes=phrasePatternNotes(phrase,{lengthTicks:patternContext.lengthTicks,timeDivision:preview?.timeDivision??patternContext.timeDivision??480,transpose:transposition()});
            const keys=libraryNotes.map(n=>n.key),min=Math.min(...keys)-1,max=Math.max(...keys)+1;
            libraryNotes.forEach(n=>{const rect=document.createElementNS('http://www.w3.org/2000/svg','rect');for(const [k,v] of Object.entries({x:n.tick/patternContext.lengthTicks*600,y:128-(n.key-min)/(max-min||1)*116,width:Math.max(1,n.dur/patternContext.lengthTicks*600),height:4,fill:'#79caba'}))rect.setAttribute(k,v);const title=document.createElementNS('http://www.w3.org/2000/svg','title');title.textContent=`MIDI ${n.key} · tick ${n.tick} · duration ${n.dur} · velocity ${n.vel}`;rect.append(title);svg.append(rect);});
        }
        listen.onclick=()=>{if(!preview||!libraryNotes.length)return;player.play(libraryNotes,{lengthTicks:patternContext.lengthTicks,timeDivision:preview.timeDivision,bpm:preview.bpm});};
        stopButton.onclick=()=>player.stop();
        if(fields.pitch)fields.pitch.onchange=drawPreview;
        if(fields.tonic)fields.tonic.onchange=drawPreview;
        const eligible=()=>library.phrases.filter(p=>isDrum?p.role==='drums':p.role!=='drums');
        function refreshPhrases(){
            const old=fields.phrase.value,sourceIds=new Set(library.sources.filter(s=>!fields.collection.value||s.collection===fields.collection.value).map(s=>s.id));
            const phrases=eligible().filter(p=>sourceIds.has(p.sourceId)&&(!fields.role.value||p.role===fields.role.value));
            fields.phrase.replaceChildren(...phrases.map(p=>new Option(`${p.name} · ${library.sources.find(s=>s.id===p.sourceId)?.name}`,p.id)));
            if(phrases.some(p=>p.id===old))fields.phrase.value=old;
            const phrase=phrases.find(p=>p.id===fields.phrase.value);
            info.textContent=libraryError||(phrase?`${phrase.bars} bars × ${phrase.beatsPerBar} beats · ${phrase.notes.length} notes · ${phrase.role} · ${TONICS[phrase.tonic]} ${phrase.mode}`:'No compatible phrases. Add MIDI via Manage / add MIDI… or select another collection/role.');
            fields.phrase.title=fields.phrase.selectedOptions[0]?.textContent??'';
            dialog.querySelector('[value="generate"]').disabled=fields.source.value==='library'&&!phrase;
            drawPreview();
        }
        function refreshCollections(){
            const old=fields.collection.value;fields.collection.replaceChildren(new Option('All collections',''),...[...new Set(library.sources.map(s=>s.collection))].sort().map(c=>new Option(c,c)));
            if([...fields.collection.options].some(o=>o.value===old))fields.collection.value=old;
            refreshPhrases();
        }
        fields.role.replaceChildren(new Option('All compatible roles',''),...(isDrum?['drums']:['lead','bass','chords']).map(r=>new Option(r,r)));
        fields.collection.onchange=refreshPhrases;fields.role.onchange=refreshPhrases;fields.phrase.onchange=refreshPhrases;
        fields.source.addEventListener('change',()=>{if(fields.source.value==='loop'){
            if(loopDetection)openLoopDetection(loopDetection);else{const out=dialog.querySelector('[data-spectrum-status]');out.textContent='Для лупа нужен WAV под текущим каналом / Place WAV below this channel';}
            fields.source.value='spectrum';fields.source.onchange();
        }});
        fields.source.onchange=()=>{
            for(const section of previewSections)section.hidden=section.dataset.generatorPreview!==fields.source.value;
            const useLibrary=fields.source.value==='library',useSpectrum=fields.source.value==='spectrum',useLocal=fields.source.value==='local';libraryBox.hidden=!useLibrary;dialog.querySelector('[data-spectrum]').hidden=!useSpectrum;
            for(const input of dialog.querySelectorAll('[data-spectrum] input'))input.disabled=!useSpectrum;
            for(const name of ['tonic','mode','style','preset','section'])if(fields[name])fields[name].closest('label').hidden=useSpectrum||useLocal||(useLibrary&&name!=='tonic');
            if(fields.operation){
                fields.operation.closest('label').querySelector('span').textContent=useSpectrum?'Ноты в паттерне':'Existing notes';
                fields.operation.options[0].textContent=useSpectrum?'Заменить существующие':'Replace';
                fields.operation.options[1].textContent=useSpectrum?'Сохранить и добавить новые':'Keep and add';
            }
            dialog.querySelector('[value=generate]').title=useSpectrum?'Применить найденные ноты. Можно отменить одним Undo.':'Generate notes';
            dialog.querySelector('[value=cancel]').title=useSpectrum?'Закрыть без изменения нот':'Cancel';
            refreshPhrases();updateSpectrum();localPanel?.update();rulesPanel.update();
        };
        dialog.querySelector('[data-manage]').onclick=async()=>{player.stop();await openPhraseLibrary();try{library=await readPhraseLibrary();libraryError='';}catch(error){libraryError=error.message;}if(dialog.open)refreshCollections();};
        form.addEventListener('submit',e=>{if(e.submitter?.value==='generate'&&fields.source.value==='rules'&&!rulesPanel.getNotes().length)e.preventDefault();if(e.submitter?.value==='generate'&&fields.source.value==='local'&&!localPanel?.getNotes().length)e.preventDefault();if(e.submitter?.value==='generate'&&fields.source.value==='spectrum'&&(!spectralReady||dialog.querySelector('[value=generate]').disabled))e.preventDefault();if(e.submitter?.value==='generate'&&fields.source.value==='library'&&!library.phrases.some(p=>p.id===fields.phrase.value))e.preventDefault();});
        refreshCollections();
        rememberDialogControls(dialog,`pattern-generator:${isDrum?'drums':'melodic'}`,[
            '[name=rulesSeed]','[name=source]','[name=collection]','[name=role]','[name=phrase]','[name=pitch]',
            '[name=spectrumMode]','[name=spectrumVoices]','[name=harmonicDb]','[name=spectrumHop]','[name=spectrumFFT]','[name=threshold]','[name=releaseMargin]','[name=minMs]','[name=gapMs]','[name=minKey]','[name=maxKey]','[name=tonic]','[name=mode]','[name=style]','[name=preset]','[name=section]','[name=operation]',...(localPanel?.selectors??[])]);
        variants.restoreLast();fields.source.onchange();
        dialog.addEventListener('cancel',()=>player.stop());
        form.addEventListener('submit',()=>{player.stop();spectrumPlayer.stop();});
        dialog.addEventListener('close', () => {
            controller.abort();analysisController?.abort();spectrumPlayer.stop();player.stop();
            const result = dialog.returnValue === 'generate' ? {
                style: fields.style.value, section: fields.section?.value, preset: fields.preset?.value, tonic: Number(fields.tonic?.value ?? 0), mode: fields.mode?.value,
                replace: !hasNotes || fields.operation?.value === 'replace',
                notes:fields.source.value==='rules'?rulesPanel.getNotes():fields.source.value==='local'?localPanel?.getNotes():fields.source.value==='library'?structuredClone(libraryNotes):spectralNotes,source: fields.source.value, phrase: fields.source.value==='library'?library.phrases.find(p=>p.id===fields.phrase.value):null, pitch:fields.pitch?.value,
            } : null;
            dialog.remove(); resolve(result);
        }, { once: true });
        document.body.append(dialog); dialog.showModal();
        (fields.tonic ?? fields.style).focus();
    });
}
