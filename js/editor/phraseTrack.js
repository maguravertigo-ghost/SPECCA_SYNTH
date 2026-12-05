import {Sequence} from './sequence.js';
import {LOCAL_PRESETS,LOCAL_SCALES,generateLocalMelody,seededRandom} from './localMelody.js';
import {developMelody} from './developMelody.js';
import {harmonizeMelody} from './melodyHarmony.js';
import {generatePatternNotes} from './noteGenerator.js';

// All five parts share one phrase-derived harmonic timeline. No unrelated library-role picks.
export function generatePhraseTrack({preset,style='pop',tonic=0,mode='major',bars=16,bpm,seed=1,basePhrase=null,phrasePreset='hook',variation=35,evolution=true,groove='style',palette='style'}={}){
 if(!preset)throw new Error('Choose a track style.');
 const random=seededRandom(`${seed}:ensemble`),ticks=1920,span=4*ticks;
 bars=Math.max(8,Math.min(64,Math.ceil(Number(bars)/4)*4||16));
 tonic=Math.max(0,Math.min(11,Math.round(Number(tonic)||0)));
 variation=Math.max(0,Math.min(100,Number(variation)||0));
 const scale=LOCAL_SCALES[mode]??LOCAL_SCALES.major;
 let base;
 if(basePhrase){
  if(!basePhrase.notes?.length||!Number.isFinite(basePhrase.lengthTicks)||basePhrase.lengthTicks<1)throw new Error('The base phrase has no usable notes.');
  base=[];
  // Normalize source bars to 4/4. Loop short phrases, clip long ones to four bars.
  const factor=ticks/(basePhrase.ticksPerBar||ticks),length=Math.max(1,Math.round(basePhrase.lengthTicks*factor));
  if(basePhrase.notes.length*Math.ceil(span/length)>50000)throw new Error('The phrase is too dense to repeat safely.');
  for(let at=0;at<span;at+=length)for(const n of basePhrase.notes){
   const tick=at+Math.round(n.tick*factor);
   if(tick<0||tick>=span||!Number.isInteger(n.key)||n.key<0||n.key>127)continue;
   base.push({key:n.key,tick,dur:Math.max(1,Math.min(span-tick,Math.round(n.dur*factor))),vel:Math.max(1,Math.min(127,n.vel||85))});
  }
  base.sort((a,b)=>a.tick-b.tick||a.key-b.key);
 }else base=generateLocalMelody({...LOCAL_PRESETS[phrasePreset]??LOCAL_PRESETS.hook,lengthTicks:span,ticksPerBar:ticks,tonic,mode,seed});
 if(!base.length)throw new Error('No usable notes in the first four bars of the base phrase.');
 const chordClasses=degree=>[0,2,4,...(style==='jazz'?[6]:[])].map(n=>(tonic+scale[(degree+n)%scale.length])%12);
 const degrees=Array.from({length:4},(_,bar)=>{
  const notes=base.filter(n=>n.tick<(bar+1)*ticks&&n.tick+n.dur>bar*ticks);
  let best=0,score=-Infinity;
  for(let d=0;d<scale.length;d++){
   const classes=chordClasses(d);
   const value=notes.reduce((sum,n)=>sum+(classes.includes(n.key%12)?1:-.35)*Math.min(n.dur,ticks),0)+(d===0?1:0);
   if(value>score){score=value;best=d;}
  }
  return best;
 });
 const kits={piano:[0,48,32,0],electric:[4,27,33,0],synth:[81,89,38,0]},programs=kits[palette]??preset.kit;
 const roles=['Lead','Chords','Bass','Arpeggio','Drums'],channels=[0,1,2,3,9];
 const seq=new Sequence({name:`${preset.title} · Phrase ensemble`,tempo:Math.max(45,Math.min(220,Number(bpm)||preset.bpm)),patternLengthTicks:span,channels:roles.map((name,i)=>({channel:channels[i],name,program:i===3?(palette==='piano'?0:81):programs[i===4?3:i],isDrum:i===4,volume:[88,55,82,55,78][i],pan:[64,45,64,82,64][i],created:true}))});
 for(let section=0;section<bars/4;section++){
  const ending=section===bars/4-1,label=ending?'Ending':section===0?'Theme':section%2?'Verse':'Chorus';
  const chords=[],bass=[],arp=[],drums=[];
  for(let bar=0;bar<4;bar++){
   const classes=chordClasses(degrees[bar]),root=classes[0];
   const near=(pc,center)=>pc+12*Math.round((center-pc)/12);
   for(const pc of classes)chords.push({key:near(pc,60),tick:bar*ticks,dur:ticks,vel:ending?70:78});
   const bassRhythm=preset.bass??[0,8];
   bassRhythm.forEach((step,i)=>bass.push({key:near(classes[i%3===2?2:0],40),tick:bar*ticks+Math.round(step*ticks/16),dur:Math.max(1,Math.round(ticks/16*.85)),vel:90}));
   const arpSteps=['trance','techno','dnb'].includes(style)?16:8;
   for(let i=0;i<arpSteps;i++)arp.push({key:near(classes[i%classes.length],72),tick:bar*ticks+Math.round(i*ticks/arpSteps),dur:Math.max(1,Math.round(ticks/arpSteps*.7)),vel:65+Math.floor(random()*15)});
   const hits=generatePatternNotes({lengthTicks:ticks,ticksPerBar:ticks,isDrum:true,style:groove==='style'?preset.groove:groove,random});
   drums.push(...hits.map(n=>({...n,tick:n.tick+bar*ticks})));
  }
  const phrase=section&&evolution?developMelody({sourceNotes:base,lengthTicks:span,ticksPerBar:ticks,task:section%2?'variation':'answer',seed,take:section,variation,minKey:48,maxKey:96,tonic,mode}):base;
  const lead=harmonizeMelody(phrase,chords,{minKey:36,maxKey:108});
  if(!lead.length)throw new Error('The base phrase is too polyphonic for the lead harmony range. Choose a simpler melody.');
  [lead,chords,bass,arp,drums].forEach((notes,i)=>{
   const p=seq.createChannelPattern(channels[i]);p.lengthTicks=span;p.name=`${roles[i]} · ${label} ${section+1}`;
   for(const n of notes)seq.addNote(p.id,{...n,track:channels[i]});
   seq.placePattern(p.id,section*span);
  });
 }
 seq.generationInfo={kind:'phrase-ensemble',seed:String(seed),style,variation,phrasePreset:basePhrase?null:phrasePreset,source:basePhrase?.name??'Generated local phrase',degrees,mode,tonic};
 return seq;
}
