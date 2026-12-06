import {PROGRAM_MANUAL} from '../learning/programManual.js';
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
        root.classList.remove('open');if(kind==='help'){openMusicLearning({language,returnFocus:root.querySelector('.menu-btn'),manual:PROGRAM_MANUAL});return;}if(kind==='learning'){openMusicLearning({language,returnFocus:root.querySelector('.menu-btn')});return;}const d=document.createElement('dialog');d.className='app-dialog arr-dialog-box pattern-generator';d.setAttribute('aria-label',kind==='help'?'Help — SPECCA':kind==='about'?'About SPECCA':'Application language');
        d.innerHTML='<form method="dialog"><h2 class="arr-dialog-title"></h2><div class="arr-dialog-body"></div><footer class="arr-dialog-footer"><button class="btn" data-i18n="Close"></button></footer></form>';d.querySelector('h2').textContent=t(d.getAttribute('aria-label'));const body=d.querySelector('.arr-dialog-body');
        if(kind==='language'){const label=document.createElement('label');label.className='arr-field';const span=document.createElement('span');span.textContent=t('Language');const select=document.createElement('select');select.setAttribute('aria-label','Language');select.append(new Option('English','en'),new Option('Русский','ru'));select.value=language;select.onchange=()=>{language=select.value;try{localStorage.setItem('specca-language',language);}catch{}apply();span.textContent=t('Language');};label.append(span,select);body.append(label);const note=document.createElement('p');note.textContent='Language support is being migrated: legacy editor dialogs may still contain mixed-language text. / Перевод старых окон ещё не завершён.';body.append(note);}
        if(kind==='about'){body.textContent='SPECCA SYNTH · '+(document.querySelector('title')?.textContent||'')+'\nBrowser-based MIDI / WAV arrangement editor. Projects and WAV assets are stored locally. SoundFont licences belong to their respective authors.';}
        d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);apply();d.showModal();
    }
    for(const b of root.querySelectorAll('[data-setting]'))b.onclick=()=>show(b.dataset.setting);apply();
}
