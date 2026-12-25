import {HD_MODELS} from "./portrait-hd-models.js?v=1";
export function makeCanvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
const ctx=c=>c.getContext("2d",{willReadFrequently:true});
export function decodePhoto(file){
 if(!file||file.size<1||file.size>20*1024*1024||!(/image\/(jpeg|png|webp)$/i.test(file.type)||(!file.type&&/\.(jpe?g|png|webp)$/i.test(file.name))))return Promise.reject(Error("Choose JPG, PNG or WebP under 20 MB."));
 return new Promise((res,rej)=>{const image=new Image(),url=URL.createObjectURL(file);image.onload=()=>{URL.revokeObjectURL(url);if(!image.naturalWidth||image.naturalWidth*image.naturalHeight>24000000)rej(Error("Choose a smaller photo (up to 24 MP)."));else res(image)};image.onerror=()=>{URL.revokeObjectURL(url);rej(Error("Could not open this photo."))};image.src=url});
}
export function hdInput(image,mode){const edge=HD_MODELS[mode]?.edge;if(!edge)throw Error("Unknown model.");const c=makeCanvas(edge,edge),g=ctx(c);g.fillStyle="#fff";g.fillRect(0,0,edge,edge);g.drawImage(image,0,0,edge,edge);return {w:edge,h:edge,x:0,y:0,rw:edge,rh:edge,rgba:g.getImageData(0,0,edge,edge).data}}
let current=null;
export function requestMask(mode,obj,onStatus=()=>{},signal){
 if(current)return Promise.reject(Error("Another background removal is already running."));
 return new Promise((resolve,reject)=>{
  let worker,timer,done=false;
  const end=(fn,arg)=>{if(done)return;done=true;clearTimeout(timer);signal?.removeEventListener("abort",abort);worker?.terminate();current=null;fn(arg)};
  const abort=()=>end(reject,Error("Cancelled."));
  if(signal?.aborted){abort();return}
  try{worker=new Worker(new URL("./portrait-hd-worker.js?v=2",import.meta.url))}catch(e){end(reject,e);return}
  current=worker;signal?.addEventListener("abort",abort,{once:true});
  timer=setTimeout(()=>end(reject,Error("AI took too long. Try Mobile quality or use the original photo.")),240000);
  worker.onerror=()=>end(reject,Error("AI could not load. Check your connection or use the original photo."));
  worker.onmessage=({data})=>{if(data.status)onStatus(data.status,data.progress);else if(data.error)end(reject,Error(data.error));else if(data.result)end(resolve,data)};
  worker.postMessage({mode,width:obj.w,height:obj.h,rgba:obj.rgba},[obj.rgba.buffer]);
 });
}
export async function cutoutPhoto(file,mode,onStatus,signal,maxBytes=8000000){
 const image=await decodePhoto(file);if(signal?.aborted)throw Error("Cancelled.");
 const r=await requestMask(mode,hdInput(image,mode),onStatus,signal);
 onStatus?.("Finishing photo…",94);
 const mask=makeCanvas(r.width,r.height);ctx(mask).putImageData(new ImageData(r.result,r.width,r.height),0,0);
 // Limit editor memory without cropping; fit within upload limits (original retained on disk).
 let scale=Math.min(1,2048/Math.max(image.naturalWidth,image.naturalHeight));
 for(let i=0;i<7;i++){
  const c=makeCanvas(Math.max(1,Math.round(image.naturalWidth*scale)),Math.max(1,Math.round(image.naturalHeight*scale))),g=ctx(c);
  g.imageSmoothingQuality="high";g.drawImage(image,0,0,c.width,c.height);g.globalCompositeOperation="destination-in";g.drawImage(mask,0,0,c.width,c.height);
  if(signal?.aborted)throw Error("Cancelled.");
  const b=await new Promise(resolve=>c.toBlob(resolve,"image/png"));c.width=c.height=1;
  if(b&&b.size<=maxBytes){mask.width=mask.height=1;return new File([b],file.name.replace(/\.[^.]+$/,"")+"-cutout.png",{type:"image/png"})}scale*=.78;
 }
 throw Error("Output is too large. Try a smaller photo.");
}
