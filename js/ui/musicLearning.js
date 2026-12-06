import {MUSIC_COURSE as DEFAULT_COURSE,COURSE_GROUPS as DEFAULT_GROUPS} from '../learning/musicCourse.js';

export function openMusicLearning({language='en',returnFocus=null,manual=null}={}){
 const MUSIC_COURSE=manual?.chapters??DEFAULT_COURSE,COURSE_GROUPS=manual?.groups??DEFAULT_GROUPS;
 const STORAGE_KEY=manual?'specca.program-help.v1':'specca.music-course.v1';
 const existing=document.querySelector(manual?'dialog.program-help':'dialog.music-learning:not(.program-help)');if(existing){existing.focus();return existing;}
 const titleId=manual?'programHelpTitle':'musicLearningTitle';
 const previousFocus=returnFocus??document.activeElement,ids=new Set(MUSIC_COURSE.map(l=>l.id));let saved={};
 try{saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}')??{};}catch{}
 let lang=['ru','en'].includes(saved.language)?saved.language:language==='ru'?'ru':'en';
 let current=ids.has(saved.last)?saved.last:MUSIC_COURSE[0].id;
 const completed=new Set((Array.isArray(saved.completed)?saved.completed:[]).filter(id=>ids.has(id)));
 const persist=()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify({language:lang,last:current,completed:[...completed]}));}catch{}};
 const say=(ru,en)=>lang==='ru'?ru:en;
 const d=document.createElement('dialog');d.className='app-dialog arr-dialog-box music-learning'+(manual?' program-help':'');
 d.innerHTML=`<header class="learning-header"><h1 id="${titleId}"></h1><button type="button" class="btn" data-learning-close></button></header>
 <div class="learning-layout"><aside class="learning-sidebar"><label class="learning-language"><span></span><select data-learning-language><option value="ru">Русский</option><option value="en">English</option></select></label>
 <label class="learning-search"><span></span><input type="search" data-learning-search autocomplete="off"></label>
 <output data-learning-progress></output><nav data-learning-nav></nav><p data-learning-empty hidden></p></aside>
 <main class="learning-content" tabindex="0"><article><p class="learning-chapter-meta" data-learning-meta></p><h2 tabindex="-1" data-learning-heading></h2><div data-learning-diagram></div><div class="learning-prose" data-learning-body></div>
 <section class="learning-exercise"><h3 data-learning-exercise-title></h3><p data-learning-exercise></p><details><summary data-learning-answer-label></summary><p data-learning-answer></p></details></section>
 <footer class="learning-lesson-footer"><button type="button" class="btn" data-learning-prev></button><button type="button" class="btn" data-learning-done aria-pressed="false"></button><button type="button" class="btn" data-learning-next></button></footer>
 </article></main></div>`;
 d.setAttribute('aria-labelledby',titleId);
 const $=s=>d.querySelector(s),search=$('[data-learning-search]'),nav=$('[data-learning-nav]'),content=$('.learning-content');
 function renderNavigation(){
  const query=search.value.trim().toLocaleLowerCase(lang),matches=MUSIC_COURSE.filter(l=>`${l.title[lang]} ${l.body[lang].replace(/<[^>]+>/g,' ')} ${l.exercise[lang]}`.toLocaleLowerCase(lang).includes(query));
  nav.replaceChildren();
  for(const [id,title] of COURSE_GROUPS){const lessons=matches.filter(l=>l.group===id);if(!lessons.length)continue;
   const group=document.createElement('section'),heading=document.createElement('h3');heading.textContent=title[lang];group.append(heading);
   for(const lesson of lessons){const button=document.createElement('button');button.type='button';button.dataset.learningLesson=lesson.id;button.textContent=`${completed.has(lesson.id)?'✓ ':''}${MUSIC_COURSE.indexOf(lesson)+1}. ${lesson.title[lang]}`;if(lesson.id===current)button.setAttribute('aria-current','page');button.onclick=()=>{current=lesson.id;persist();renderLesson(true);renderNavigation();};group.append(button);}
   nav.append(group);
  }
  $('[data-learning-empty]').hidden=matches.length>0;
  $('[data-learning-empty]').textContent=manual?say('Ничего не найдено. Попробуйте «экспорт», «Seed» или «MIDI».','No matches. Try “export”, “Seed” or “MIDI”.'):say('Ничего не найдено. Попробуйте «ритм», «аккорд» или «MIDI».','No matches. Try “rhythm”, “chord” or “MIDI”.');
  $('[data-learning-progress]').textContent=say(`Изучено ${completed.size} из ${MUSIC_COURSE.length} · найдено ${matches.length}`,`Studied ${completed.size} of ${MUSIC_COURSE.length} · ${matches.length} found`);
 }
 function renderLesson(focus=false){
  const index=MUSIC_COURSE.findIndex(l=>l.id===current),lesson=MUSIC_COURSE[index];
  $('[data-learning-meta]').textContent=`${index+1} / ${MUSIC_COURSE.length} · ${COURSE_GROUPS.find(([id])=>id===lesson.group)[1][lang]}`;
  $('[data-learning-heading]').textContent=lesson.title[lang];
  $('[data-learning-body]').innerHTML=lesson.body[lang];
  $('[data-learning-diagram]').innerHTML=manual?'':diagramFor(lesson.id,lang);
  $('[data-learning-exercise]').textContent=lesson.exercise[lang];
  $('[data-learning-answer]').textContent=lesson.answer[lang];
  $('.learning-exercise details').open=false;$('.learning-exercise details').hidden=!!manual;
  $('[data-learning-prev]').disabled=index===0;$('[data-learning-next]').disabled=index===MUSIC_COURSE.length-1;
  $('[data-learning-done]').setAttribute('aria-pressed',String(completed.has(current)));
  $('[data-learning-done]').textContent=completed.has(current)?say('✓ Изучено · снять отметку','✓ Studied · unmark'):say('Отметить изученным','Mark as studied');
  content.scrollTop=0;if(focus)$('[data-learning-heading]').focus({preventScroll:true});
 }
 function render(){
  d.lang=lang;$('#'+titleId).textContent=manual?say('Справка — руководство по SPECCA','Help — SPECCA user manual'):say('Обучение — основы музыки','Learning — music fundamentals');
  $('[data-learning-close]').textContent=say('Закрыть','Close');
  $('.learning-language span').textContent=say('Язык','Language');$('[data-learning-language]').value=lang;
  $('.learning-search span').textContent=manual?say('Поиск по справке','Search the manual'):say('Поиск по учебнику','Search the textbook');
  search.placeholder=manual?say('MIDI, Ghost, экспорт, Seed…','MIDI, Ghost, export, Seed…'):say('Ноты, аккорды, ритм…','Notes, chords, rhythm…');
  nav.setAttribute('aria-label',say('Категории и уроки','Categories and lessons'));
  content.setAttribute('aria-label',say('Материал урока','Lesson content'));
  $('[data-learning-exercise-title]').textContent=manual?say('Проверка на практике','Try it'):say('Практика','Practice');
  $('[data-learning-answer-label]').textContent=say('Показать ответ / пояснение','Reveal answer / explanation');
  $('[data-learning-prev]').textContent=say('← Назад','← Previous');$('[data-learning-next]').textContent=say('Далее →','Next →');
  renderNavigation();renderLesson();
 }
 $('[data-learning-close]').onclick=()=>d.close();
 $('[data-learning-language]').onchange=e=>{lang=e.target.value;persist();render();};
 search.addEventListener('input',renderNavigation);
 for(const [selector,offset] of [['[data-learning-prev]',-1],['[data-learning-next]',1]])$(selector).onclick=()=>{const index=MUSIC_COURSE.findIndex(l=>l.id===current)+offset;if(index<0||index>=MUSIC_COURSE.length)return;current=MUSIC_COURSE[index].id;persist();renderNavigation();renderLesson(true);};
 $('[data-learning-done]').onclick=()=>{completed.has(current)?completed.delete(current):completed.add(current);persist();renderNavigation();const button=$('[data-learning-done]');button.setAttribute('aria-pressed',String(completed.has(current)));button.textContent=completed.has(current)?say('✓ Изучено · снять отметку','✓ Studied · unmark'):say('Отметить изученным','Mark as studied');};
 d.addEventListener('close',()=>{d.remove();if(previousFocus?.isConnected)previousFocus.focus();},{once:true});
 document.body.append(d);render();d.showModal();$('[data-learning-close]').focus();return d;
}

function diagramFor(id,lang){
 const label=lang==='ru'?'Октава от C4 до C5: белые и чёрные клавиши, MIDI-номера':'C4 to C5 octave: white and black keys, MIDI numbers';
 if(['names','intervals','major-minor','triads'].includes(id)){
  const whites=[[0,'C4',60],[1,'D',62],[2,'E',64],[3,'F',65],[4,'G',67],[5,'A',69],[6,'B',71],[7,'C5',72]],blacks=[[0,'C♯',61],[1,'D♯',63],[3,'F♯',66],[4,'G♯',68],[5,'A♯',70]];
  return `<figure class="learning-diagram"><svg viewBox="0 0 480 150" role="img" aria-label="${label}">${whites.map(([i,name,midi])=>`<rect x="${i*60+1}" y="1" width="58" height="138" rx="3" fill="#f4f4ec" stroke="#555"/><text x="${i*60+30}" y="108" text-anchor="middle" fill="#111">${name}</text><text x="${i*60+30}" y="128" text-anchor="middle" fill="#555" font-size="12">${midi}</text>`).join('')}${blacks.map(([i,name,midi])=>`<rect x="${i*60+40}" y="1" width="38" height="83" rx="3" fill="#222" stroke="#777"/><text x="${i*60+59}" y="57" text-anchor="middle" fill="white" font-size="12">${name}</text><text x="${i*60+59}" y="74" text-anchor="middle" fill="#ccc" font-size="11">${midi}</text>`).join('')}</svg><figcaption>${label}</figcaption></figure>`;
 }
 if(id==='notation'){
  const title=lang==='ru'?'Скрипичный стан: C4 на добавочной линии, E4 на первой линии, G4 на второй':'Treble staff: C4 on a ledger line, E4 on the first line, G4 on the second';
  return `<figure class="learning-diagram"><svg viewBox="0 0 480 150" role="img" aria-label="${title}">${[35,50,65,80,95].map(y=>`<line x1="35" y1="${y}" x2="450" y2="${y}" stroke="currentColor"/>`).join('')}<text x="40" y="25" fill="currentColor" font-size="13">${lang==='ru'?'Скрипичный ключ (G)':'Treble clef (G)'}</text><line x1="111" y1="110" x2="149" y2="110" stroke="currentColor"/>${[[130,110,'C4'],[230,95,'E4'],[330,80,'G4']].map(([x,y,name])=>`<ellipse cx="${x}" cy="${y}" rx="10" ry="6" fill="currentColor"/><line x1="${x+9}" y1="${y}" x2="${x+9}" y2="${y-35}" stroke="currentColor"/><text x="${x}" y="140" text-anchor="middle" fill="currentColor" font-size="14">${name}</text>`).join('')}</svg><figcaption>${title}</figcaption></figure>`;
 }
 return '';
}
