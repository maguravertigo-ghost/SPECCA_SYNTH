import {channelColor} from '../editor/channelColors.js';
import {patternOptions} from '../editor/patternNames.js';
import {FORMS,generateForm} from '../editor/arrangementForm.js';
import {confirmAction} from './dialogs.js';
export function openArrangementForm({sequence,onEdit,isCurrent=()=>true,onGenerate}){
    const dialog=document.createElement('dialog');dialog.className='app-dialog arr-dialog-box pattern-generator';dialog.setAttribute('aria-label','Arrangement form');
    const draft=structuredClone(sequence.arrangementForm??{form:'ABBA',assignments:{}});
    dialog.innerHTML='<form method="dialog"><h2 class="arr-dialog-title">Форма аранжировки · A–B–C</h2><div class="arr-dialog-body"><label class="arr-field"><span>Форма</span><select name="form"></select></label><p class="muted">A, B, C, D — разделы (например, куплет/припев). Выберите по одному паттерну на канал для каждого раздела; один паттерн можно назначить нескольким буквам. Длина раздела — самый длинный назначенный паттерн, округлённый до такта. Каждый паттерн показан один раз; повторения A/B задаются формой наверху, а не строками. Разные копии паттерна остаются отдельными строками. Короткие паттерны не зацикливаются. WAV и маркеры остаются на своих местах.</p><div data-matrix style="overflow:auto"></div><button type="button" class="btn" data-clear>Очистить назначения</button><output role="status"></output></div><footer class="arr-dialog-footer"><button value="cancel" class="btn">Cancel</button><button type="button" data-save class="btn">Сохранить назначения</button><button type="button" data-generate class="btn btn-primary">Generate</button></footer></form>';
    const select=dialog.querySelector('select');select.replaceChildren(...FORMS.map(f=>new Option([...f].join('–'),f)));select.value=draft.form;select.onchange=()=>draft.form=select.value;
    const table=document.createElement('table');table.className='form-matrix';const header=table.createTHead().insertRow();for(const text of ['Канал / паттерн','A','B','C','D']){const th=document.createElement('th');th.textContent=text;header.append(th);}
    const body=table.createTBody();
    for(const channel of sequence.orderedChannels()){
        if(['audio','comment'].includes(channel.kind))continue;
        const color=channelColor(channel),patterns=[...new Map(sequence.patterns.filter(p=>p.channel===channel.channel).map(p=>[p.id,p])).values()],labels=new Map(patternOptions(patterns).map(p=>[p.id,p.label]));
        const row=body.insertRow(),heading=document.createElement('th');row.className='form-channel-row';row.style.setProperty('--channel-color',color);heading.colSpan=5;
        const swatch=document.createElement('span');swatch.className='form-channel-swatch';swatch.style.backgroundColor=color;
        const caption=document.createElement('strong');caption.textContent=`Ch ${channel.channel+1} · ${channel.name||(channel.isDrum?'Drums':'Channel')}`;
        const count=document.createElement('small');count.textContent=` · ${patterns.length} паттерн(ов)`;heading.append(swatch,caption,count);row.append(heading);
        for(const pattern of patterns){
            const row=body.insertRow();row.className='form-pattern-row';row.dataset.pattern=pattern.id;row.style.setProperty('--channel-color',color);
            const cell=row.insertCell(),name=document.createElement('span');name.className='form-pattern-name';name.textContent=labels.get(pattern.id);name.title=`${pattern.name} · ID ${pattern.id}`;
            const details=document.createElement('small');const uses=sequence.arrangement.filter(c=>c.patternId===pattern.id).length;
            details.textContent=`${Number((pattern.lengthTicks/sequence.ticksPerBar).toFixed(2))} такт. · ${pattern.notes.length} нот · ${uses} размещ.`;
            cell.append(name,details);

            for(const letter of 'ABCD'){const input=document.createElement('input');input.type='checkbox';input.setAttribute('aria-label',`${pattern.name} · ${letter}`);input.dataset.pattern=pattern.id;input.dataset.section=letter;input.checked=(draft.assignments[pattern.id]??[]).includes(letter);input.onchange=()=>{if(input.checked){for(const peer of body.querySelectorAll(`input[data-section="${letter}"]`)){const p=sequence.getPattern(peer.dataset.pattern);if(p.channel===pattern.channel&&p.id!==pattern.id){peer.checked=false;draft.assignments[p.id]=(draft.assignments[p.id]??[]).filter(l=>l!==letter);}}}draft.assignments[pattern.id]=[...row.querySelectorAll('input:checked')].map(e=>e.dataset.section);};row.insertCell().append(input);}
        }
    }
    dialog.querySelector('[data-matrix]').append(table);
    dialog.querySelector('[data-clear]').onclick=()=>{draft.assignments={};for(const input of body.querySelectorAll('input'))input.checked=false;};
    const save=()=>{if(!isCurrent())throw new Error('Project changed. Reopen this window.');sequence.arrangementForm=structuredClone(draft);onEdit();};
    const status=dialog.querySelector('output');
    dialog.querySelector('[data-save]').onclick=()=>{try{save();dialog.close();}catch(e){status.textContent=e.message;}};
    dialog.querySelector('[data-generate]').onclick=async()=>{
        try{const clips=generateForm(sequence,draft.form,draft.assignments);if(sequence.arrangement.length&&!await confirmAction('Replace arrangement?', 'Все размещения MIDI/Comment-паттернов будут удалены и заменены выбранной формой. Сами паттерны и ноты сохранятся. WAV остаются. Продолжить?', 'Заменить'))return;if(!isCurrent())return;sequence.arrangement=clips;save();onGenerate?.();dialog.close();}catch(e){status.textContent=e.message;}
    };
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);dialog.showModal();
}
