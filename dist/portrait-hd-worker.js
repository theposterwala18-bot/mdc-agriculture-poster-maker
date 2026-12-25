// Dedicated worker: only model weights and runtime are fetched; photo pixels never leave this worker.
importScripts("https://cdn.jsdelivr.net/npm/onnxruntime-web@1.27.0/dist/ort.wasm.min.js");
ort.env.wasm.wasmPaths="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.27.0/dist/";
ort.env.wasm.numThreads=1;
ort.env.wasm.proxy=false;
const models=import("./portrait-hd-models.js?v=1");
const helpers=import("./cutout-models.js?v=1");
let active=null,session=null;
const download=import("./photo-model-download.js?v=1");
self.onmessage=async({data})=>{
 let input,outputs;
 try{
  const {HD_MODELS}=await models,{rgbTensor,alphaPixels}=await helpers;
  const s=HD_MODELS[data.mode];if(!s||data.width!==s.edge||data.height!==s.edge||data.rgba?.length!==s.edge*s.edge*4)throw Error("Invalid AI input.");
  if(active!==data.mode||!session){
   if(session)await session.release();
   session=null;active=null;self.postMessage({status:"Preparing photo…",progress:10});
   const res=await fetch(s.url,{credentials:"omit",cache:"force-cache"});if(!res.ok)throw Error("Model download failed. Check your connection.");
   const {readModelBytes}=await download;
   const raw=await readModelBytes(res,s.bytes,progress=>self.postMessage({status:"Preparing photo…",progress}));
   self.postMessage({status:"Preparing photo…",progress:64});
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",raw)),x=>x.toString(16).padStart(2,"0")).join("");
   if(hash!==s.sha)throw Error("AI model integrity check failed.");
   self.postMessage({status:"Preparing photo…",progress:68});
   session=await ort.InferenceSession.create(raw,{executionProviders:["wasm"],graphOptimizationLevel:"basic"});active=data.mode;
  }
  self.postMessage({status:"Processing photo…",progress:76});
  input=new ort.Tensor("float32",rgbTensor(data.rgba,s.edge,s.edge,{center:[.485,.456,.406],std:[.229,.224,.225]}),[1,3,s.edge,s.edge]);
  outputs=await session.run({[session.inputNames[0]]:input});
  const out=outputs[session.outputNames[0]];
  if(out.dims.at(-1)!==s.edge||out.dims.at(-2)!==s.edge||out.data.length!==s.edge*s.edge)throw Error("Unexpected AI mask.");
  const rgba=alphaPixels(out.data,true);self.postMessage({result:rgba,width:s.edge,height:s.edge},[rgba.buffer]);
 }catch(e){self.postMessage({error:e.message||"AI could not run on this device."});}
 finally{input?.dispose?.();Object.values(outputs||{}).forEach(o=>o.dispose?.());}
};
