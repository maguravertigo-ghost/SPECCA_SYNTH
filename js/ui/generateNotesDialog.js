import {readPhraseLibrary} from '../core/phraseLibraryStore.js';
import {openPhraseLibrary} from './phraseLibrary.js';
import { TONICS, DRUM_GROOVES, DRUM_SECTIONS, MELODIC_SECTIONS, MUSIC_PRESETS } from '../editor/noteGenerator.js';

export async function chooseGeneratedNotes({ isDrum, hasNotes, defaults = {} }) {
    let library={sources:[],phrases:[]},libraryError='';
    try{library=await readPhraseLibrary();}catch(error){libraryError=error.message;}
    return new Promise(resolve => {
        const dialog = document.createElement('dialog');
        dialog.className = 'arr-dialog-box app-dialog';
        dialog.setAttribute('aria-label', 'Generate notes');
        dialog.innerHTML = `<form method="dialog">
            <h2 class="arr-dialog-title">Generate ${isDrum ? 'drum groove' : 'notes'}</h2>
            <div class="arr-dialog-body">
                <label class="arr-field"><span>Source</span><select name="source"><option value="rules">Built-in rules</option><option value="library">Library phrase</option></select></label>
                <fieldset data-library hidden><legend>Pattern library</legend>
                    <label class="arr-field"><span>Collection</span><select name="collection" aria-label="Phrase collection"></select></label>
                    <label class="arr-field"><span>Role</span><select name="role" aria-label="Library role"></select></label>
                    <label class="arr-field"><span>Phrase</span><select name="phrase" aria-label="Library phrase"></select></label>
                    ${isDrum?'':'<label class="arr-field"><span>Pitch</span><select name="pitch"><option value="original">Original pitches</option><option value="transpose">Transpose to selected tonic</option></select></label>'}
                    <p class="muted" data-phrase-info></p><button type="button" class="btn" data-manage>Manage / add MIDI…</button>
                    <p class="muted">Repeats shorter phrases and clips longer ones to the current pattern. Preserves rhythm and velocity. May quote the original.</p>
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
        const libraryBox=dialog.querySelector('[data-library]'),info=dialog.querySelector('[data-phrase-info]');
        const eligible=()=>library.phrases.filter(p=>isDrum?p.role==='drums':p.role!=='drums');
        function refreshPhrases(){
            const old=fields.phrase.value,sourceIds=new Set(library.sources.filter(s=>!fields.collection.value||s.collection===fields.collection.value).map(s=>s.id));
            const phrases=eligible().filter(p=>sourceIds.has(p.sourceId)&&(!fields.role.value||p.role===fields.role.value));
            fields.phrase.replaceChildren(...phrases.map(p=>new Option(`${p.name} · ${library.sources.find(s=>s.id===p.sourceId)?.name}`,p.id)));
            if(phrases.some(p=>p.id===old))fields.phrase.value=old;
            const phrase=phrases.find(p=>p.id===fields.phrase.value);
            info.textContent=libraryError||(phrase?`${phrase.bars} bars × ${phrase.beatsPerBar} beats · ${phrase.notes.length} notes · ${phrase.role} · ${TONICS[phrase.tonic]} ${phrase.mode}`:'No compatible phrases. Add MIDI via Manage / add MIDI… or select another collection/role.');
            dialog.querySelector('[value="generate"]').disabled=fields.source.value==='library'&&!phrase;
        }
        function refreshCollections(){
            const old=fields.collection.value;fields.collection.replaceChildren(new Option('All collections',''),...[...new Set(library.sources.map(s=>s.collection))].sort().map(c=>new Option(c,c)));
            if([...fields.collection.options].some(o=>o.value===old))fields.collection.value=old;
            refreshPhrases();
        }
        fields.role.replaceChildren(new Option('All compatible roles',''),...(isDrum?['drums']:['lead','bass','chords']).map(r=>new Option(r,r)));
        fields.collection.onchange=refreshPhrases;fields.role.onchange=refreshPhrases;fields.phrase.onchange=refreshPhrases;
        fields.source.onchange=()=>{
            const useLibrary=fields.source.value==='library';libraryBox.hidden=!useLibrary;
            for(const name of ['mode','style','preset','section'])if(fields[name])fields[name].closest('label').hidden=useLibrary;
            refreshPhrases();
        };
        dialog.querySelector('[data-manage]').onclick=async()=>{await openPhraseLibrary();try{library=await readPhraseLibrary();libraryError='';}catch(error){libraryError=error.message;}if(dialog.open)refreshCollections();};
        form.addEventListener('submit',e=>{if(e.submitter?.value==='generate'&&fields.source.value==='library'&&!library.phrases.some(p=>p.id===fields.phrase.value))e.preventDefault();});
        refreshCollections();
        dialog.addEventListener('close', () => {
            const result = dialog.returnValue === 'generate' ? {
                style: fields.style.value, section: fields.section?.value, preset: fields.preset?.value, tonic: Number(fields.tonic?.value ?? 0), mode: fields.mode?.value,
                replace: !hasNotes || fields.operation?.value === 'replace',
                source: fields.source.value, phrase: fields.source.value==='library'?library.phrases.find(p=>p.id===fields.phrase.value):null, pitch:fields.pitch?.value,
            } : null;
            dialog.remove(); resolve(result);
        }, { once: true });
        document.body.append(dialog); dialog.showModal();
        (fields.tonic ?? fields.style).focus();
    });
}
