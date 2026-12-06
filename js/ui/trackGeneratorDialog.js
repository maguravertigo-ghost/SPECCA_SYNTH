import {LOCAL_PRESETS,generateLocalMelody} from '../editor/localMelody.js';
import {rememberDialogControls} from './dialogSession.js';
import {readPhraseLibrary} from '../core/phraseLibraryStore.js';
import {openPhraseLibrary} from './phraseLibrary.js';
import { importMidi } from '../editor/importMidi.js';
import { TONICS, DRUM_GROOVES } from '../editor/noteGenerator.js';
import { generateTrack, TRACK_STYLES } from '../editor/trackGenerator.js';

const MODES = {
    compose: { title: 'Compose a track', help: 'Create a melody, chords, bass and drums. Optionally borrow a melodic shape or rhythm from a MIDI. A borrowed drum pattern takes priority over the groove preset.' },
    variation: { title: 'MIDI variation', help: 'Keep the instruments, clip layout and tempo. Vary the phrasing or rhythm without changing the original pitch classes.' },
    recompose: { title: 'Recompose MIDI · keep arrangement', help: 'Replace ALL melodic parts and harmony in an imported MIDI. Preserve its instruments, clip positions and lengths, tempo changes and original drums. Unlike Phrase ensemble, this does not build a new five-part arrangement from one phrase.' },
};

export async function openTrackGenerator(type,{project=null}={}) {
    let library={version:1,sources:[],phrases:[]},libraryError='';
    try{library=await readPhraseLibrary();}catch(error){libraryError=error.message;}
    const spec = MODES[type];
    return new Promise(resolve => {
        const dialog = document.createElement('dialog');
        dialog.className = 'arr-dialog-box app-dialog track-generator';
        dialog.setAttribute('aria-labelledby', 'trackGeneratorTitle');
        dialog.innerHTML = `<form>
            <h2 class="arr-dialog-title" id="trackGeneratorTitle">${spec.title}</h2>
            <div class="arr-dialog-body">
                <p class="muted">${spec.help} All processing is local. Exact duplicate patterns reuse one definition; editing it changes all its placements.</p>
                ${type==='compose'?`<label class="arr-field"><span>Composition</span><select name="compositionMode"><option value="classic">Classic · rule-based arrangement</option><option value="phrase">Phrase ensemble · 5 linked parts</option></select></label>
                <fieldset data-base-phrase hidden><legend>Shared base phrase</legend>
                <label class="arr-field"><span>Base phrase</span><select name="basePhrase"></select></label>
                <label class="arr-field"><span>Local preset</span><select name="phrasePreset"></select></label>
                <label class="arr-field"><span>Phrase variation</span><input name="phraseVariation" type="range" min="0" max="100" value="35"><output data-phrase-variation>35%</output></label>
                <svg data-base-preview viewBox="0 0 600 140" role="img" aria-label="Base phrase preview"></svg>
                <p class="muted" data-base-info></p><button type="button" class="btn" data-manage-base>Manage / add MIDI phrases…</button>
                <p class="muted">Lead + chords + bass + arpeggio share a phrase-derived four-bar harmony. Drums use the style/groove preset. Source bars are fitted to 4/4. Short phrases repeat; long phrases use their first four bars. Lead pitches adapt to the harmony. Development controls section variations. New editable project; no AI / network.</p>
                </fieldset>`:''}
                ${type !== 'variation' ? `<label class="arr-field"><span>Style</span><select name="style"></select></label>
                    <label class="arr-field"><span>Mood</span><select name="mood"><option value="bright">Bright</option><option value="calm">Calm</option><option value="dramatic">Dramatic</option></select></label>
                    <label class="arr-field"><span>Key</span><select name="tonic"></select></label>` : ''}
                ${type !== 'variation' ? `<label class="arr-field"><span>Development</span><select name="development"><option value="repeat">Repeat theme · same melody</option><option value="evolve">Evolving phrases · melodic variations</option></select></label><p class="muted" data-development-info></p>` : ''}
                ${type === 'compose' ? `<label class="arr-field"><span>Instruments</span><select name="palette"><option value="style">Style preset</option><option value="piano">Piano & strings</option><option value="electric">Electric keys & guitar</option><option value="synth">Synths</option></select></label>
                    <label class="arr-field"><span>Drum groove</span><select name="groove"><option value="style">Style preset</option></select></label>
                    <label class="arr-field"><span>Length</span><select name="bars"><option value="8">8 bars · sketch</option><option value="16" selected>16 bars · short track</option><option value="32">32 bars</option><option value="64">64 bars</option></select></label>
                    <label class="arr-field"><span>Tempo (BPM)</span><input type="number" name="bpm" required min="45" max="220" value="110"></label>` : ''}
                ${type === 'compose' ? `<label class="arr-field"><span>Use MIDI for</span><select name="sourceUse"><option value="none">No source</option><option value="notes">Melody shape</option><option value="rhythm">Rhythm</option></select></label>` : ''}
                ${type === 'variation' ? `<label class="arr-field"><span>Change</span><select name="sourceUse"><option value="all">Melody and rhythm</option><option value="notes">Melody phrasing</option><option value="rhythm">Rhythm and accents</option></select></label>` : ''}
                <label class="arr-field" data-midi-field><span>Source MIDI</span><input name="midi" type="file" accept=".mid,.midi,audio/midi,audio/x-midi"></label>
                ${type==='compose'?`<fieldset class="generator-library"><legend>Pattern library</legend><label class="arr-field"><span>Source</span><select name="libraryMode"><option value="rules">Built-in rules</option><option value="library">Library phrases (rules for missing roles)</option><option value="mixed">Mix library + rules</option></select></label><label class="arr-field"><span>Collection</span><select name="libraryCollection"><option value="">All collections</option></select></label><div class="generator-library-roles">${['lead','chords','bass','drums'].map(r=>`<label><input type="checkbox" name="libraryRoles" value="${r}" checked>${r}</label>`).join('')}</div><label class="arr-field"><span>Variation</span><input type="range" name="libraryVariation" min="0" max="100" value="50" aria-label="Library variation"><output data-variation>50%</output></label><button type="button" class="btn" data-manage-library>Manage / add MIDI…</button><p class="muted" data-library-summary></p><p class="muted">Example-based, not neural training. Phrases are adapted to the generated key and harmony. Only 4-beat bars are currently used; missing roles use rules. Low variation can quote the source.</p></fieldset>`:''}
                <details><summary>Repeatable variations</summary><label class="arr-field"><span>Seed</span><input type="number" name="seed" required min="0" max="4294967295"></label><p class="muted">Use the same number and settings to recreate a result.</p></details>
                <p class="track-generator-error" role="alert" hidden></p>
            </div>
            <div class="arr-dialog-footer"><button type="button" class="btn" data-cancel>Cancel</button><button class="btn btn-primary" type="submit">${type==='recompose'?'Recompose MIDI':type==='variation'?'Create MIDI variation':'Generate track'}</button></div>
        </form>`;
        const form = dialog.querySelector('form');
        const fields = form.elements;
        if (fields.style) fields.style.replaceChildren(...Object.entries(TRACK_STYLES).map(([id, p]) => new Option(p.title, id)));
        if (fields.tonic) fields.tonic.replaceChildren(...TONICS.map((name, i) => new Option(name, i)));
        if (fields.groove) fields.groove.append(...DRUM_GROOVES.map(args => new Option(...args)));
        if (fields.bpm) fields.style.addEventListener('change', () => { fields.bpm.value = TRACK_STYLES[fields.style.value].bpm; });
        const basePhrases=new Map();
        if(type==='compose'){
            for(const p of project?.patterns??[]){const ch=project.channels.find(c=>c.channel===p.channel);if(!ch||ch.isDrum||ch.kind==='audio'||ch.kind==='comment'||!p.notes.length)continue;basePhrases.set(`project:${p.id}`,{name:`Project · ${ch.name||'Channel'} · ${p.name}`,lengthTicks:p.lengthTicks,ticksPerBar:project.ticksPerBar,notes:p.notes.map(({key,tick,dur,vel})=>({key,tick,dur,vel}))});}
            fields.phrasePreset.replaceChildren(...Object.entries(LOCAL_PRESETS).map(([id,p])=>new Option(p.name,id)));
        }
        function updateBasePreview(){
            if(type!=='compose')return;
            const phrase=basePhrases.get(fields.basePhrase.value),generated=!phrase;
            fields.phrasePreset.disabled=!generated;fields.phrasePreset.title=generated?'Preset for generating the base phrase.':'Local preset is not used: the selected project/library phrase is the base.';
            const notes=phrase?.notes??generateLocalMelody({...LOCAL_PRESETS[fields.phrasePreset.value],lengthTicks:7680,ticksPerBar:1920,seed:fields.seed.value,tonic:Number(fields.tonic.value),mode:fields.mood.value==='dramatic'?'minor':'major'});
            const length=phrase?.lengthTicks??7680,svg=dialog.querySelector('[data-base-preview]');svg.replaceChildren();
            for(const n of notes.slice(0,4096)){const r=document.createElementNS('http://www.w3.org/2000/svg','rect');for(const [k,v] of Object.entries({x:n.tick/length*600,y:130-n.key/127*120,width:Math.max(1,n.dur/length*600),height:3,fill:'#79caba'}))r.setAttribute(k,v);svg.append(r);}
            dialog.querySelector('[data-base-info]').textContent=`${phrase?.name??'Generated local phrase'} · ${notes.length} notes · source preview before harmonic adaptation. ${generated?'Local preset creates this base.':'Local preset is disabled because the selected phrase is the base.'} Result: 5 editable channels.`;
            dialog.querySelector('[data-phrase-variation]').textContent=fields.phraseVariation.value+'%';
        }
        function refreshBasePhrases(){
            if(type!=='compose')return;
            for(const key of basePhrases.keys())if(key.startsWith('library:'))basePhrases.delete(key);
            for(const p of library.phrases.filter(p=>p.role!=='drums'&&p.beatsPerBar===4))basePhrases.set(`library:${p.id}`,{name:`Library · ${p.name}`,lengthTicks:p.bars*1920,ticksPerBar:1920,notes:p.notes.map(n=>({key:n.key,tick:Math.round(n.beat*480),dur:Math.max(1,Math.round(n.duration*480)),vel:n.vel??n.velocity??85}))});
            const old=fields.basePhrase.value;fields.basePhrase.replaceChildren(new Option('Generate a new local phrase',''),...[...basePhrases].map(([id,p])=>new Option(p.name,id)));
            if(basePhrases.has(old))fields.basePhrase.value=old;
            updateBasePreview();
        }
        fields.seed.value = Math.floor(Math.random() * 4294967296);
        function refreshLibrary(){if(type!=='compose')return;refreshBasePhrases();const value=fields.libraryCollection.value;fields.libraryCollection.replaceChildren(new Option('All collections',''),...[...new Set(library.sources.map(s=>s.collection))].sort().map(c=>new Option(c,c)));if([...fields.libraryCollection.options].some(o=>o.value===value))fields.libraryCollection.value=value;
            const sourceIds=new Set(library.sources.filter(s=>!fields.libraryCollection.value||s.collection===fields.libraryCollection.value).map(s=>s.id));const pool=library.phrases.filter(p=>sourceIds.has(p.sourceId)&&p.beatsPerBar===4);dialog.querySelector('[data-library-summary]').textContent=libraryError||`${library.sources.length} sources · ${library.phrases.length} phrases · ${pool.length} compatible in selection (${['lead','chords','bass','drums'].map(r=>`${r}: ${pool.filter(p=>p.role===r).length}`).join(', ')}).`;
        }
        if(type==='compose'){fields.libraryCollection.onchange=refreshLibrary;fields.libraryVariation.oninput=()=>{dialog.querySelector('[data-variation]').value=fields.libraryVariation.value+'%';};dialog.querySelector('[data-manage-library]').onclick=async()=>{await openPhraseLibrary();try{library=await readPhraseLibrary();libraryError='';}catch(error){libraryError=error.message;}if(dialog.open)refreshLibrary();};refreshLibrary();}
        const wantsMIDI = () => type !== 'compose' || (fields.compositionMode.value!=='phrase'&&fields.sourceUse.value !== 'none');
        const showMIDI = () => {
            dialog.querySelector('[data-midi-field]').hidden = !wantsMIDI();
            fields.midi.required = wantsMIDI();
        };
        fields.sourceUse?.addEventListener('change', showMIDI);
        function updateComposition(){
            if(type!=='compose')return;
            const linked=fields.compositionMode.value==='phrase';
            dialog.querySelector('[data-base-phrase]').hidden=!linked;
            fields.sourceUse.closest('label').hidden=linked;
            fields.libraryMode.closest('fieldset').hidden=linked;
            showMIDI();updateBasePreview();
        }
        if(type==='compose'){
            fields.compositionMode.addEventListener('change',updateComposition);
            dialog.querySelector('[data-manage-base]').onclick=()=>dialog.querySelector('[data-manage-library]').click();
            for(const name of ['basePhrase','phrasePreset','phraseVariation','seed','tonic','mood'])fields[name].addEventListener('input',updateBasePreview);
        }
        function updateDevelopment(){
            const evolving=fields.development?.value==='evolve';
            if(fields.phraseVariation){fields.phraseVariation.disabled=!evolving;fields.phraseVariation.title=evolving?'Probability of melodic changes in later sections.':'Choose Evolving phrases to enable melodic variation.';}
            const info=dialog.querySelector('[data-development-info]');
            if(info)info.textContent=type==='compose'&&fields.compositionMode.value==='phrase'?(evolving?'Melody varies between sections. All parts retain the same four-bar harmonic cycle; bass and chords can repeat. Identical patterns are shared, not cloned.':'Repeat theme intentionally keeps the same melody. Choose Evolving phrases for melodic variants. All parts share a repeating four-bar harmonic cycle; identical patterns are reused.'):(evolving?'Develops phrases between sections; identical results reuse one pattern.':'Repeats sections. Identical results reuse one pattern.');
        }
        fields.development?.addEventListener('change',updateDevelopment);
        fields.compositionMode?.addEventListener('change',updateDevelopment);
        showMIDI();
        rememberDialogControls(dialog,`track-generator:${type}`,[
            '[name=compositionMode]','[name=basePhrase]','[name=phrasePreset]','[name=phraseVariation]','[name=style]','[name=mood]','[name=palette]','[name=groove]','[name=tonic]','[name=bars]','[name=bpm]',
            '[name=sourceUse]','[name=development]','[name=libraryMode]','[name=libraryCollection]',
            '[name=libraryRoles]','[name=libraryVariation]','[name=seed]','details']);
        if(type==='compose')fields.libraryVariation.dispatchEvent(new Event('input',{bubbles:true}));
        if(type==='compose'){updateComposition();fields.development.dispatchEvent(new Event('change'));}
        showMIDI();updateDevelopment();
        let result = null;
        dialog.querySelector('[data-cancel]').addEventListener('click', () => dialog.close());
        const submit = form.querySelector('[type="submit"]');
        const error = dialog.querySelector('[role="alert"]');
        form.addEventListener('submit', async event => {
            event.preventDefault();
            if (submit.disabled) return;
            submit.disabled = true;
            error.hidden = true;
            const { style, mood, palette, groove, tonic, bars, bpm, seed, sourceUse, development } = Object.fromEntries(new FormData(form));
            try {
                let source = null;
                if (wantsMIDI()) {
                    const file = fields.midi.files[0];
                    if (file.size > 8 * 1024 * 1024) throw new Error('Choose a MIDI file of at most 8 MiB.');
                    const bytes = await file.arrayBuffer();
                    if (!dialog.open) return;
                    try { source = importMidi(bytes, file.name); }
                    catch { throw new Error('Could not read this MIDI file. Choose a valid .mid or .midi file.'); }
                }
                result = generateTrack({ compositionMode:fields.compositionMode?.value??'classic',basePhrase:basePhrases.get(fields.basePhrase?.value)??null,phrasePreset:fields.phrasePreset?.value,phraseVariation:Number(fields.phraseVariation?.value??35),type, source, sourceUse, style, mood, palette, groove, tonic, bars, bpm, seed, evolution: development === 'evolve',library,libraryMode:fields.libraryMode?.value??'rules',libraryCollections:fields.libraryCollection?.value?[fields.libraryCollection.value]:[],libraryRoles:[...form.querySelectorAll('[name=libraryRoles]:checked')].map(e=>e.value),libraryVariation:Number(fields.libraryVariation?.value??50)/100 });
                dialog.close();
            } catch (err) {
                error.textContent = err.message;
                error.hidden = false;
            } finally {
                submit.disabled = false;
            }
        });
        dialog.addEventListener('close', () => { dialog.remove(); resolve(result); }, { once: true });
        document.body.append(dialog);
        dialog.showModal();
    });
}
