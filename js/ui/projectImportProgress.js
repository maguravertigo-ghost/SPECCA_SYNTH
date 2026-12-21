const STAGES={
 worker:'Запуск фонового обработчика / Starting import worker',fallback:'Совместимый режим без Worker / Importing on main thread',
 read:'Чтение файла / Reading file',parse:'Разбор JSON / Parsing JSON',validate:'Проверка структуры и нот / Validating project',
 audio:'Проверка вложенного аудио / Checking embedded audio',normalize:'Подготовка дорожек / Preparing lanes',
 deduplicate:'Поиск точных дубликатов / Comparing patterns',transfer:'Передача проекта в редактор / Transferring project',
 confirm:'Подтверждение замены проекта / Confirming project replacement',storage:'Установка аудиоресурсов / Installing audio assets',
 apply:'Подключение проекта / Applying project',render:'Отрисовка аранжировки / Drawing arrangement',complete:'Готово / Complete',error:'Ошибка / Error',cancel:'Отменено / Cancelled'
};
export function showProjectImportProgress(file){
 const controller=new AbortController(),started=performance.now(),steps=[];let finished=false,phaseStart=started,current='worker',lastPhase=null,locked=false,ended=null;
 const d=document.createElement('dialog');d.className='app-dialog arr-dialog-box project-import-progress';d.setAttribute('aria-label','Import project');
 d.innerHTML='<header class="arr-dialog-title">Import project · Импорт проекта</header><div class="arr-dialog-body"><p data-import-file></p><progress aria-label="Import in progress"></progress><p data-import-stage role="status"></p><p data-import-elapsed></p><p data-import-result></p><details><summary>Диагностика / Details</summary><p>Only local measurements; nothing is uploaded. / Только локальные замеры, без отправки.</p><textarea data-import-report readonly rows="10" aria-label="Import diagnostic timings"></textarea><button type="button" class="btn" data-import-copy>Copy details</button></details></div><footer class="arr-dialog-footer"><button type="button" class="btn" data-import-close>Cancel · Отмена</button></footer>';
 const $=s=>d.querySelector(s);$('[data-import-file]').textContent=`${file.name||'Project'} · ${(file.size/1048576).toFixed(2)} MB`;
 const environment={version:document.querySelector('.app-version')?.textContent??'',origin:location.origin,browser:navigator.userAgent,hardwareConcurrency:navigator.hardwareConcurrency??null,fileBytes:file.size};let info={};
 function report(){const now=performance.now();return JSON.stringify({...environment,...info,totalMs:Math.round((ended??now)-started),stages:[...steps,...(!finished?[{stage:current,ms:Math.round(now-phaseStart)}]:[])]},null,2);}
 function refresh(){const seconds=((ended??performance.now())-started)/1000;$('[data-import-elapsed]').textContent=`${seconds.toFixed(1)} s total · ${(((ended??performance.now())-phaseStart)/1000).toFixed(1)} s this stage`;$('[data-import-report]').value=report();}
 function stage(name,extra={}){if(finished)return;if(name==='apply'){locked=true;$('[data-import-close]').disabled=true;}const now=performance.now();if(lastPhase===name){Object.assign(info,extra);refresh();return;}if(lastPhase!==null)steps.push({stage:lastPhase,ms:Math.round(now-phaseStart)});phaseStart=now;lastPhase=current=name;Object.assign(info,extra);$('[data-import-stage]').textContent=STAGES[name]??name;refresh();}
 const timer=setInterval(refresh,250);
 function done(message,extra={},failed=false){if(finished)return;stage(failed?'error':'complete',extra);steps.push({stage:current,ms:0});ended=performance.now();finished=true;$('[data-import-close]').disabled=false;clearInterval(timer);$('[data-import-stage]').textContent=failed?STAGES.error:STAGES.complete;$('[data-import-result]').textContent=message;$('progress').value=1;$('progress').max=1;$('[data-import-close]').textContent='Close · Закрыть';refresh();}
 function cancel(){if(locked&&!finished)return;if(!finished)controller.abort();d.close();}
 $('[data-import-close]').onclick=cancel;
 d.addEventListener('cancel',event=>{if(locked&&!finished){event.preventDefault();return;}if(!finished)controller.abort();});d.addEventListener('close',()=>{clearInterval(timer);if(!finished)controller.abort();d.remove();},{once:true});
 $('[data-import-copy]').onclick=async()=>{try{await navigator.clipboard.writeText($('[data-import-report]').value);$('[data-import-copy]').textContent='Copied';}catch{$('[data-import-report]').focus();$('[data-import-report]').select();}};
 document.body.append(d);stage('worker');d.showModal();
 return {signal:controller.signal,stage,done,close:()=>d.close()};
}
// Two frames let the browser paint a status update before synchronous editor work.
export const paintImportProgress=()=>new Promise(resolve=>{const timer=setTimeout(resolve,100);requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(timer);resolve();}));});
