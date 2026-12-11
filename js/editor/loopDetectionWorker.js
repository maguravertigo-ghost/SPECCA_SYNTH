import {detectLoop} from './loopDetection.js';
self.onmessage=({data})=>{try{self.postMessage({candidates:detectLoop(data.samples,data.rate,data.options)});}catch(e){self.postMessage({error:e.message});}};
