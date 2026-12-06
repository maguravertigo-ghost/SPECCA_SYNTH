import {unpackProject} from './projectFile.js';
import {deduplicatePatterns,deduplicatePlacements} from './deduplicatePatterns.js';
self.onmessage=async({data})=>{
 const started=performance.now();
 const progress=stage=>self.postMessage({type:'progress',stage,elapsedMs:performance.now()-started});
 try{
  const imported=await unpackProject(data.file,{onProgress:progress});
  progress('deduplicate');
  const mergedPatterns=deduplicatePatterns(imported.sequence),removedPlacements=deduplicatePlacements(imported.sequence);
  progress('transfer');
  self.postMessage({type:'result',sequence:imported.sequence,audio:imported.audio,mergedPatterns,removedPlacements});
 }catch(error){self.postMessage({type:'error',message:error.message});}
};
