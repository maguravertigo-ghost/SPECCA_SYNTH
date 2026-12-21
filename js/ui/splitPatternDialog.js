export function choosePatternSplit({canApply=false}={}){
 return new Promise(resolve=>{
  const d=document.createElement('dialog');d.className='app-dialog arr-dialog-box';d.setAttribute('aria-label','Разбить паттерн');
  d.innerHTML=`<form method="dialog"><h2 class="arr-dialog-title">Разбить паттерн</h2><div class="arr-dialog-body"><label class="arr-field"><span>Количество равных частей (2–64)</span><input name="parts" type="number" min="2" max="64" step="1" value="3" required></label><label style="display:flex;gap:10px;align-items:center;margin:16px 0"><input name="apply" type="checkbox">Применить в аранжировщике к текущему клипу</label><p>С флагом: открытый клип заменяется частями на тех же позициях; затем возврат в аранжировщик. Другие копии не меняются. Без флага: только создание частей. Исходный паттерн остаётся в списке.</p><p data-hint></p></div><footer class="arr-dialog-footer"><button type="button" class="btn" data-cancel>Cancel</button><button class="btn btn-primary" value="split">Разбить</button></footer></form>`;
  const parts=d.querySelector('[name=parts]'),apply=d.querySelector('[name=apply]');apply.disabled=!canApply;
  if(!canApply)d.querySelector('[data-hint]').textContent='Для замены откройте конкретный клип из аранжировщика (двойным кликом).';
  d.querySelector('[data-cancel]').onclick=()=>d.close();
  d.addEventListener('close',()=>{const result=d.returnValue==='split'?{parts:Number(parts.value),apply:apply.checked&&canApply}:null;d.remove();resolve(result);},{once:true});
  document.body.append(d);d.showModal();parts.focus();parts.select();
 });
}
