importScripts("https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/ort.wasm.min.js");
ort.env.wasm.wasmPaths="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/";
ort.env.wasm.numThreads=1;
ort.env.wasm.proxy=false;
const specs=import("./cutout-models.js?v=1");
const download=import("./photo-model-download.js?v=1");
self.onmessage=async({data})=>{
 let session, input;
 try{
  const {MODEL_SPECS,modelURL,rgbTensor,alphaPixels}=await specs;
  const s=MODEL_SPECS[data.mode];if(!s)throw Error("Unknown model.");
  const w=data.width,h=data.height;
  if(!(w>0&&h>0&&w<=512&&h<=512&&data.rgba?.length===w*h*4))throw Error("Unsupported model input.");
  self.postMessage({status:"Preparing photo…",progress:10});
  const res=await fetch(modelURL(s),{credentials:"omit"});if(!res.ok)throw Error("The model could not download. Check your connection.");
  const {readModelBytes}=await download;
  const model=await readModelBytes(res,s.bytes,progress=>self.postMessage({status:"Preparing photo…",progress}));
  self.postMessage({status:"Preparing photo…",progress:64});
  const hash=[...new Uint8Array(await crypto.subtle.digest("SHA-256",model))].map(b=>b.toString(16).padStart(2,"0")).join("");
  if(hash!==s.sha)throw Error("The model failed its integrity check.");
  self.postMessage({status:"Preparing photo…",progress:68});
  session=await ort.InferenceSession.create(model,{executionProviders:["wasm"],graphOptimizationLevel:"basic"});
  self.postMessage({status:"Processing photo…",progress:76});
  input=new ort.Tensor("float32",rgbTensor(data.rgba,w,h,s),[1,3,h,w]);
  const outputs=await session.run({[session.inputNames[0]]:input});
  const o=outputs[session.outputNames[0]],outH=o.dims.at(-2),outW=o.dims.at(-1);
  if(data.mode==="sr"){
   if(outW!==w*2||outH!==h*2||o.data.length!==3*outW*outH)throw Error("Unexpected AI upscale shape.");
   const n=outW*outH,rgba=new Uint8ClampedArray(n*4);
   for(let i=0;i<n;i++){for(let c=0;c<3;c++)rgba[i*4+c]=255*o.data[i+n*c];rgba[i*4+3]=255;}
   self.postMessage({result:rgba,width:outW,height:outH},[rgba.buffer]);
  }else{
   if(outW!==w||outH!==h||o.data.length!==outW*outH)throw Error("Unexpected mask shape.");
   const rgba=alphaPixels(o.data,s.logits);
   self.postMessage({result:rgba,width:outW,height:outH},[rgba.buffer]);
  }
  Object.values(outputs).forEach(o=>o.dispose?.());
 }catch(e){self.postMessage({error:e.message||"This device could not run the model."});}
 finally{input?.dispose?.();await session?.release?.();}
};
