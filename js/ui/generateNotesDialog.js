import {rememberDialogControls} from './dialogSession.js';
import {phrasePatternNotes} from '../editor/phraseLibrary.js';
import {createNotePreview} from './notePreview.js';
import {readPhraseLibrary} from '../core/phraseLibraryStore.js';
import {openPhraseLibrary} from './phraseLibrary.js';
import { TONICS, DRUM_GROOVES, DRUM_SECTIONS, MELODIC_SECTIONS, MUSIC_PRESETS } from '../editor/noteGenerator.js';

export async function chooseGeneratedNotes({ isDrum, hasNotes, defaults = {}, preview = null }) {
    let library={sources:[],phrases:[]},libraryError='';
    try{library=await readPhraseLibrary();}catch(error){libraryError=error.message;}
    return new Promise(resolve => {
        const dialog = document.createElement('dialog');
        dialog.className = 'arr-dialog-box app-dialog pattern-generator';
        dialog.setAttribute('aria-label', 'Generate notes');
        dialog.innerHTML = `<form method="dialog">
            <h2 class="arr-dialog-title">Generate ${isDrum ? 'drum groove' : 'notes'}</h2>
            <div class="arr-dialog-body">
                <label class="arr-field"><span>Source</span><select name="source"><option value="rules">Built-in rules</option><option value="library">Library phrase</option></select></label>
                <fieldset class="generator-library" data-library hidden><legend>Pattern library</legend>
                    <label class="arr-field"><span>Collection</span><select name="collection" aria-label="Phrase collection"></select></label>
                    <label class="arr-field"><span>Role</span><select name="role" aria-label="Library role"></select></label>
                    <label class="arr-field"><span>Phrase</span><select name="phrase" aria-label="Library phrase"></select></label>
                    ${isDrum?'':'<label class="arr-field"><span>Pitch</span><select name="pitch"><option value="original">Original pitches</option><option value="transpose">Transpose to selected tonic</option></select></label>'}
                    <p class="muted" data-phrase-info></p>
                    <svg data-note-preview viewBox="0 0 600 140" role="img" aria-label="Selected phrase notes"></svg>
                    <div class="pattern-preview-controls"><button type="button" class="btn" data-listen>▶ Preview</button><button type="button" class="btn" data-stop disabled>■ Stop</button><button type="button" class="btn" data-manage>Manage / add MIDI…</button></div>
                    <output class="muted" data-preview-status role="status">Preview uses the current channel instrument and project tempo.</output>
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
        const listen=dialog.querySelector('[data-listen]'),stopButton=dialog.querySelector('[data-stop]'),previewStatus=dialog.querySelector('[data-preview-status]');
        const selectedPhrase=()=>library.phrases.find(p=>p.id===fields.phrase.value);
        const transposition=()=>!isDrum&&fields.pitch.value==='transpose'&&selectedPhrase()?((Number(fields.tonic.value)-selectedPhrase().tonic+18)%12)-6:0;
        const player=createNotePreview({prepare:()=>preview?.prepare?.(),startVoice:(...args)=>preview.startVoice(...args),silence:()=>preview?.silence?.(),onState:(state,error)=>{
            const running=state==='loading'||state==='playing';stopButton.disabled=!running;listen.disabled=running||!preview||!selectedPhrase();
            previewStatus.textContent=state==='error'?`Preview unavailable: ${error.message}`:state==='loading'?'Preparing audio…':state==='playing'?'Playing · current channel instrument / project tempo':'Preview uses the current channel instrument and project tempo.';
        }});
        function drawPreview(){
            player.stop();const svg=dialog.querySelector('[data-note-preview]'),phrase=selectedPhrase();svg.replaceChildren();
            if(!phrase)return;
            const shift=transposition(),keys=phrase.notes.map(n=>Math.max(0,Math.min(127,n.key+shift))),min=Math.min(...keys)-1,max=Math.max(...keys)+1,length=phrase.bars*phrase.beatsPerBar;
            phrase.notes.forEach((n,i)=>{const rect=document.createElementNS('http://www.w3.org/2000/svg','rect');for(const [k,v] of Object.entries({x:n.beat/length*600,y:128-(keys[i]-min)/(max-min)*116,width:Math.max(1,n.duration/length*600),height:4,fill:'#79caba'}))rect.setAttribute(k,v);svg.append(rect);});
        }
        listen.onclick=()=>{const phrase=selectedPhrase();if(!preview||!phrase)return;const lengthTicks=phrase.bars*phrase.beatsPerBar*preview.timeDivision;player.play(phrasePatternNotes(phrase,{lengthTicks,timeDivision:preview.timeDivision,transpose:transposition()}),{lengthTicks,timeDivision:preview.timeDivision,bpm:preview.bpm});};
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
        fields.source.onchange=()=>{
            const useLibrary=fields.source.value==='library';libraryBox.hidden=!useLibrary;
            for(const name of ['mode','style','preset','section'])if(fields[name])fields[name].closest('label').hidden=useLibrary;
            refreshPhrases();
        };
        dialog.querySelector('[data-manage]').onclick=async()=>{player.stop();await openPhraseLibrary();try{library=await readPhraseLibrary();libraryError='';}catch(error){libraryError=error.message;}if(dialog.open)refreshCollections();};
        form.addEventListener('submit',e=>{if(e.submitter?.value==='generate'&&fields.source.value==='library'&&!library.phrases.some(p=>p.id===fields.phrase.value))e.preventDefault();});
        refreshCollections();
        rememberDialogControls(dialog,`pattern-generator:${isDrum?'drums':'melodic'}`,[
            '[name=source]','[name=collection]','[name=role]','[name=phrase]','[name=pitch]',
            '[name=tonic]','[name=mode]','[name=style]','[name=preset]','[name=section]','[name=operation]']);
        dialog.addEventListener('cancel',()=>player.stop());
        form.addEventListener('submit',()=>player.stop());
        dialog.addEventListener('close', () => {
            player.stop();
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
