import {openMusicLearning} from './musicLearning.js';
// English is the source language; UI keys live here, not in project data.
const dictionary={
 Learning:'Обучение',Settings:'Настройки',About:'О программе',Help:'Справка',Language:'Язык',Close:'Закрыть',
 File:'Файл',Edit:'Правка',Generate:'Генерация',Player:'Плеер',Project:'Проект',Import:'Импорт',Export:'Экспорт',
 'New Project':'Новый проект','Open Project…':'Сохранённые проекты…','Save Project…':'Сохранить проект…','Project Settings…':'Настройки проекта…',
 'Import Project…':'Импорт проекта…','Export Project…':'Экспорт проекта…','Import MIDI as channels…':'Импорт MIDI как каналы…','Import NSF as notes…':'Импорт NSF как ноты…','Import WAV as audio channel…':'Импорт WAV…',
 Undo:'Отменить',Redo:'Повторить',Cut:'Вырезать',Copy:'Копировать',Paste:'Вставить',Delete:'Удалить',
 'Pattern library…':'Библиотека фраз…','Compose a track…':'Создать композицию…','MIDI variation…':'Вариация MIDI…',
 'Recompose MIDI · keep arrangement…':'Пересочинить MIDI · сохранить аранжировку…','Saved projects':'Сохранённые проекты',
 'Arrangement form…':'Форма аранжировки…','About SPECCA':'О SPECCA','Help — SPECCA':'Справка — SPECCA',
 'Application language':'Язык программы','English':'Английский','Russian':'Русский',
 'Patterns and editing':'Паттерны и редактирование','Arranger and forms':'Аранжировщик и формы','Audio and Ghost':'Аудио и Ghost','Projects and transfer':'Проекты и перенос','Generation':'Генерация','Playback and mixer':'Воспроизведение и микшер',
};
let language='en';try{language=localStorage.getItem('specca-language')==='ru'?'ru':'en';}catch{}
export const t=key=>language==='ru'?(dictionary[key]??key):key;
export function installAppSettings(){
    const root=document.createElement('div');root.className='menu';root.innerHTML='<button class="menu-btn" type="button" data-i18n="Settings"></button><div class="menu-dropdown"><button data-setting="about" data-i18n="About"></button><button data-setting="help" data-i18n="Help"></button><button data-setting="learning" data-i18n="Learning"></button><button data-setting="language" data-i18n="Language"></button></div>';
    const menu=document.querySelector('[data-menu=file]');if(!menu)return;menu.parentElement.append(root);
    // Mark static menu labels only; user-supplied names are never translated.
    const reverse=new Map(Object.entries(dictionary).map(([en,ru])=>[ru,en]));
    for(const button of document.querySelectorAll('.menu button')){const text=button.textContent.trim();if(dictionary[text])button.dataset.i18n=text;else if(reverse.has(text))button.dataset.i18n=reverse.get(text);}
    const formAction=document.querySelector('[data-action=generate-arrangement-form]');if(formAction)formAction.dataset.i18n='Arrangement form…';
    const apply=()=>{document.documentElement.lang=language;for(const e of document.querySelectorAll('[data-i18n]'))e.textContent=t(e.dataset.i18n);};

    function show(kind){
        root.classList.remove('open');if(kind==='learning'){openMusicLearning({language,returnFocus:root.querySelector('.menu-btn')});return;}const d=document.createElement('dialog');d.className='app-dialog arr-dialog-box pattern-generator';d.setAttribute('aria-label',kind==='help'?'Help — SPECCA':kind==='about'?'About SPECCA':'Application language');
        d.innerHTML='<form method="dialog"><h2 class="arr-dialog-title"></h2><div class="arr-dialog-body"></div><footer class="arr-dialog-footer"><button class="btn" data-i18n="Close"></button></footer></form>';d.querySelector('h2').textContent=t(d.getAttribute('aria-label'));const body=d.querySelector('.arr-dialog-body');
        if(kind==='language'){const label=document.createElement('label');label.className='arr-field';const span=document.createElement('span');span.textContent=t('Language');const select=document.createElement('select');select.setAttribute('aria-label','Language');select.append(new Option('English','en'),new Option('Русский','ru'));select.value=language;select.onchange=()=>{language=select.value;try{localStorage.setItem('specca-language',language);}catch{}apply();span.textContent=t('Language');};label.append(span,select);body.append(label);const note=document.createElement('p');note.textContent='Language support is being migrated: legacy editor dialogs may still contain mixed-language text. / Перевод старых окон ещё не завершён.';body.append(note);}
        if(kind==='about'){body.textContent='SPECCA SYNTH · '+(document.querySelector('title')?.textContent||'')+'\nBrowser-based MIDI / WAV arrangement editor. Projects and WAV assets are stored locally. SoundFont licences belong to their respective authors.';}
        if(kind==='help'){
            const sections=[
 ['Projects and transfer','Save stores the project in this browser. Import/Export Project transfers .specca files including WAV; share the SoundFont separately.','Save сохраняет проект в браузере. Import/Export Project переносит .specca вместе с WAV; SoundFont передавайте отдельно.'],
 ['Playback and mixer','Space toggles playback outside inputs/dialogs. Pause keeps position; Stop resets. MIX includes other channels. Solo restores previous mute states when disabled.','Пробел управляет воспроизведением вне полей и окон. Pause сохраняет позицию, Stop сбрасывает. MIX включает другие каналы, Solo восстанавливает прежние mute.'],
 ['Patterns and editing','Open Piano Roll from the channel header. Draw notes on the grid, right-click to erase. Shift selects; Ctrl/Cmd+C/X/V copies/cuts/pastes. Duration presets resize selected notes to the right. Undo/Redo is in Edit.','Открывайте Piano Roll через заголовок канала. Рисуйте ноты на сетке, ПКМ стирает. Shift — выделение, Ctrl/Cmd+C/X/V — буфер. Пресет длины меняет выделенные ноты вправо. Undo/Redo — в Edit.'],
 ['Arranger and forms','Shift-click / rectangle selects clips; drag selection as a group. Form A–D assigns one pattern per channel to a section. Generate replaces MIDI placements after confirmation. +1 bar inserts space; −1 removes an empty bar at the cursor.','Shift+клик / рамка выделяют клипы; группу можно перетаскивать. Форма A–D назначает паттерны разделам. Generate заменяет размещения после подтверждения. +1 вставляет такт, −1 удаляет пустой у курсора.'],
 ['Audio and Ghost','Import WAV creates an audio lane. Ghost references the channel directly below: MIDI notes or a yellow pitch spectrogram. It is visual only; harmonics are not necessarily separate notes.','Import WAV создаёт аудиоканал. Ghost показывает канал сразу снизу: ноты MIDI или жёлтую спектрограмму. Это визуальный слой; обертоны не обязательно отдельные ноты.'],
 ['Generation','Generate provides rules, library phrases and experimental mono/polyphonic WAV spectrum extraction. Adjust brightness cutoff, minimum duration, gap bridging and pitch range. Preview candidates before applying; Undo restores notes.','Generate: правила, библиотечные фразы и экспериментальное моно/полифоническое извлечение нот из WAV. Настраивайте порог яркости, минимум длины, разрыв и диапазон. Сначала смотрите кандидаты; Undo отменяет применение.']];
            for(const [title,en,ru] of sections){const details=document.createElement('details'),summary=document.createElement('summary'),p=document.createElement('p');summary.textContent=t(title);p.textContent=language==='ru'?ru:en;details.append(summary,p);body.append(details);}
        }
        d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);apply();d.showModal();
    }
    for(const b of root.querySelectorAll('[data-setting]'))b.onclick=()=>show(b.dataset.setting);apply();
}
