import {Sequence} from './sequence.js';
import {unpackProject} from './projectFile.js';
import {deduplicatePatterns,deduplicatePlacements} from './deduplicatePatterns.js';
const cancelled=()=>new DOMException('Project import cancelled','AbortError');
// Parse, validate and compare large note lists away from the UI/audio scheduler.
export async function importProject(file,{signal,onProgress=()=>{},workerFactory}={}){
 if(signal?.aborted)throw cancelled();
 if(workerFactory||typeof Worker!=='undefined'){
  return new Promise((resolve,reject)=>{
   let worker;
   const finish=()=>{worker?.terminate();signal?.removeEventListener('abort',abort);};
   const abort=()=>{finish();reject(cancelled());};
   try{worker=workerFactory?workerFactory():new Worker(new URL('./projectImportWorker.js',import.meta.url),{type:'module'});
    signal?.addEventListener('abort',abort,{once:true});
    worker.onmessage=({data})=>{
     if(data.type==='progress')onProgress(data.stage,{workerElapsedMs:data.elapsedMs});
     if(data.type==='error'){finish();reject(new Error(data.message));}
     if(data.type==='result'){finish();resolve({...data,sequence:new Sequence(data.sequence)});}
    };
    worker.onerror=event=>{finish();reject(new Error(`Project import worker: ${event.message||'could not start'}. Check the local files and browser version.`));};
    onProgress('worker');worker.postMessage({file});
   }catch(error){finish();reject(error);}
  });
 }
 // Explicit fallback for environments without Workers; normal browser path uses a Worker.
 onProgress('fallback');await new Promise(resolve=>setTimeout(resolve,0));
 if(signal?.aborted)throw cancelled();
 const imported=await unpackProject(file,{onProgress});
 if(signal?.aborted)throw cancelled();onProgress('deduplicate');
 const mergedPatterns=deduplicatePatterns(imported.sequence),removedPlacements=deduplicatePlacements(imported.sequence);
 return {...imported,mergedPatterns,removedPlacements};
}
