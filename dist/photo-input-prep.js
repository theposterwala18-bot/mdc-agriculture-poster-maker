// Private photo preparation. Only decoder code is fetched; photo bytes stay local.
export const MAX_INPUT_BYTES=50*1024*1024,MAX_DECODE_PIXELS=105_000_000;
export const PHOTO_ACCEPT="image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif,.hif";
const brands=new Set(["heic","heix","hevc","hevx","heim","heis","hevm","hevs","mif1","msf1","tmap"]);
const ascii=(b,o,n=4)=>String.fromCharCode(...b.subarray(o,o+n));
export function photoHeader(buffer){
 const b=new Uint8Array(buffer),v=new DataView(b.buffer,b.byteOffset,b.byteLength);
 if(b.length>=24&&b[0]===137&&ascii(b,1,3)==="PNG"&&ascii(b,12)==="IHDR")return {mime:"image/png",width:v.getUint32(16),height:v.getUint32(20)};
 if(b.length>=12&&ascii(b,0)==="RIFF"&&ascii(b,8)==="WEBP"){
  if(b.length>=30&&ascii(b,12)==="VP8X")return {mime:"image/webp",width:1+b[24]+(b[25]<<8)+(b[26]<<16),height:1+b[27]+(b[28]<<8)+(b[29]<<16)};
  if(b.length>=25&&ascii(b,12)==="VP8L"&&b[20]===0x2f){const bits=v.getUint32(21,true);return {mime:"image/webp",width:1+(bits&0x3fff),height:1+((bits>>>14)&0x3fff)}}
  if(b.length>=30&&ascii(b,12)==="VP8 "&&b[23]===0x9d&&b[24]===1&&b[25]===0x2a)return {mime:"image/webp",width:v.getUint16(26,true)&0x3fff,height:v.getUint16(28,true)&0x3fff};
  return {mime:"image/webp"};
 }
 if(b.length>=16&&ascii(b,4)==="ftyp"){
  const size=v.getUint32(0),list=[ascii(b,8)];for(let i=16;i+4<=Math.min(size,b.length);i+=4)list.push(ascii(b,i));
  if(size>=16&&!list.includes("avif")&&!list.includes("avis")&&list.some(x=>brands.has(x)))return {mime:"image/heic"};
 }
 if(b.length>=4&&b[0]===255&&b[1]===216){
  // Read JPEG SOF without allocating a full-resolution surface.
  let o=2;
  while(o+4<b.length){
   if(b[o]!==255)break;while(o<b.length&&b[o]===255)o++;const marker=b[o++];if(marker===0xda||marker===0xd9)break;
   if(marker===1||marker>=0xd0&&marker<=0xd7)continue;
   if(o+2>b.length)break;const length=v.getUint16(o);if(length<2||o+length>b.length)break;
   if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)&&length>=7)return {mime:"image/jpeg",width:v.getUint16(o+5),height:v.getUint16(o+3)};
   o+=length;
  }
  return {mime:"image/jpeg"};
 }
 return null;
}
export function fitPhoto(w,h,maxEdge,maxPixels){
 if(!Number.isFinite(w)||!Number.isFinite(h)||w<1||h<1)throw Error("Photo dimensions could not be read.");
 const scale=Math.min(1,maxEdge/Math.max(w,h),Math.sqrt(maxPixels/(w*h)));
 return {width:Math.max(1,Math.floor(w*scale)),height:Math.max(1,Math.floor(h*scale))};
}
const dims=im=>({w:im.naturalWidth||im.width,h:im.naturalHeight||im.height});
const abortCheck=signal=>{if(signal?.aborted)throw Error("Cancelled.")};
function sourceImage(blob){
 return new Promise((resolve,reject)=>{const url=URL.createObjectURL(blob),im=new Image();let done=false;
 const end=ok=>{if(done)return;done=true;clearTimeout(timer);im.onload=im.onerror=null;URL.revokeObjectURL(url);if(ok)resolve(im);else{im.removeAttribute("src");reject(Error("This browser could not decode the photo."))}};
 const timer=setTimeout(()=>end(false),25000);im.onload=()=>end(true);im.onerror=()=>end(false);im.src=url});
}
let decoderPromise;
function loadHeif(){
 if(!decoderPromise)decoderPromise=new Promise((resolve,reject)=>{
  const s=document.createElement("script"),fail=()=>{clearTimeout(timer);s.remove();reject(Error("HEIC decoder could not load. Check your connection."))};
  const timer=setTimeout(fail,25000);
  s.src="https://cdn.jsdelivr.net/npm/heic-to@1.6.7/dist/iife/heic-to.js";s.integrity="sha384-f0j56i/85T2+bZ9Y5sSaw7lvxHImEr3LuncAm2tNkfvJdhfcNBPj7ES//QWvXCYC";s.crossOrigin="anonymous";
  s.onload=()=>{clearTimeout(timer);typeof window.HeicTo==="function"?resolve(window.HeicTo):fail()};s.onerror=fail;document.head.append(s);
 }).catch(e=>{decoderPromise=null;throw e});
 return decoderPromise;
}
async function heicBitmap(file){
 const decoder=await loadHeif();return new Promise((resolve,reject)=>{
 let expired=false;const timer=setTimeout(()=>{expired=true;reject(Error("HEIC decoding took too long. Try again on a device with more memory."))},60000);
 Promise.resolve().then(()=>decoder({blob:file,type:"bitmap"})).then(im=>{clearTimeout(timer);if(expired){im?.close?.();return}if(!im?.width||!im?.height)reject(Error("This HEIC does not contain a readable photo."));else resolve(im)},()=>{clearTimeout(timer);if(!expired)reject(Error("This HEIC could not be opened."))});
 });
}
async function nativeBitmap(file,header,target){
 // One resize dimension preserves aspect ratio even for EXIF-rotated photos.
 if(typeof createImageBitmap==="function"){
  try{
   if(target){const landscape=header.width>=header.height;return await createImageBitmap(file,{imageOrientation:"from-image",resizeQuality:"high",...(landscape?{resizeWidth:target.width}:{resizeHeight:target.height})})}
   return await createImageBitmap(file,{imageOrientation:"from-image"});
  }catch{/* Older Safari or unsupported format: bounded canvas is still used below. */}
 }
 try{return await sourceImage(file)}catch(e){if(header.mime==="image/heic")return heicBitmap(file);throw e}
}
function release(im){if(typeof im?.close==="function")im.close();else if(im instanceof HTMLImageElement)im.removeAttribute("src")}
function blobOf(canvas,mime,quality){return new Promise(resolve=>canvas.toBlob(resolve,mime,quality))}
export async function preparePhoto(file,{maxEdge=2048,maxPixels=2048*2048,maxBytes=8_000_000,resizeEdge=maxEdge,resizePixels=maxPixels,onStatus=()=>{},signal}={}){
 if(!file||file.size<1||file.size>MAX_INPUT_BYTES)throw Error("Choose a camera photo under 50 MB.");
 abortCheck(signal);
 const header=photoHeader(await file.slice(0,2*1024*1024).arrayBuffer());
 if(!header)throw Error("Choose JPG, PNG, WebP or HEIC/HEIF. RAW files are not supported.");
 if(header.width&&header.height&&header.width*header.height>MAX_DECODE_PIXELS)throw Error("This photo exceeds the safe 105 MP decoding limit.");
 const nativeFile=file.type===header.mime?file:new File([file],file.name,{type:header.mime,lastModified:file.lastModified});
 const expected=header.width&&header.height?fitPhoto(header.width,header.height,maxEdge,maxPixels):null;
 const headerLarge=expected&&(expected.width<header.width||expected.height<header.height);
 const target=headerLarge?fitPhoto(header.width,header.height,resizeEdge,resizePixels):null;
 onStatus(header.mime==="image/heic"?"Opening iPhone HEIC photo on your device…":"Preparing photo on your device…");
 let im;
 try{
  im=await nativeBitmap(nativeFile,header,target);abortCheck(signal);const {w,h}=dims(im);
  if(!w||!h||w*h>MAX_DECODE_PIXELS)throw Error("This photo is too large to decode safely on this device.");
  const large=headerLarge||w>maxEdge||h>maxEdge||w*h>maxPixels;
  const compatible=header.mime!=="image/heic";
  if(!large&&compatible&&nativeFile.size<=maxBytes)return {file:nativeFile,width:w,height:h,optimized:false,converted:false};
  const fit=fitPhoto(w,h,resizeEdge,resizePixels);let tw=fit.width,th=fit.height;
  // JPEG camera images are opaque; PNG/WebP/HEIC may contain alpha.
  // Use lossless PNG for potentially transparent sources; never flatten PNG cutouts.
  let mime=header.mime==="image/jpeg"?"image/jpeg":"image/png";
  onStatus("Optimizing photo for safe local editing…");
  for(let i=0;i<10;i++){
   abortCheck(signal);const c=document.createElement("canvas");c.width=tw;c.height=th;
   try{
    const g=c.getContext("2d",{willReadFrequently:header.mime==="image/heic"});if(!g)throw Error("This device could not allocate a working photo.");
    g.imageSmoothingQuality="high";g.drawImage(im,0,0,tw,th);
    // HEIC camera photos are usually opaque. Preserve actual alpha if present.
    if(header.mime==="image/heic"&&i===0){const pixels=g.getImageData(0,0,tw,th).data;let opaque=true;for(let j=3;j<pixels.length;j+=4)if(pixels[j]<255){opaque=false;break}mime=opaque?"image/jpeg":"image/png"}
    const b=await blobOf(c,mime,.94);abortCheck(signal);
    if(b&&b.size<=maxBytes){
     const ext=mime==="image/jpeg"?"jpg":"png";return {file:new File([b],file.name.replace(/\.[^.]+$/,"")+"-prepared."+ext,{type:mime,lastModified:file.lastModified}),width:tw,height:th,optimized:true,converted:header.mime==="image/heic"};
    }
   }finally{c.width=c.height=1}
   tw=Math.max(1,Math.floor(tw*.8));th=Math.max(1,Math.floor(th*.8));
  }
  throw Error("This device could not prepare the photo. Try another camera format.");
 }finally{if(im)release(im)}
}
