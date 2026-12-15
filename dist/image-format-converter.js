import {zipFiles,safeFilename,bytesLabel} from "./smart-image-engine.js?v=1.0.1";
const $=id=>document.getElementById(id);
let urls=[];const report=(message,failed=false)=>{$("formatStatus").textContent=message;$("formatStatus").classList.toggle("error",failed)};
const fileTypes=new Set(["image/jpeg","image/png","image/webp"]);
function clear(){
 for(const url of urls)URL.revokeObjectURL(url);
 urls=[];$("formatZip").hidden=true;$("formatZip").removeAttribute("href");$("formatResults").replaceChildren();
}
const heifNames=/\.(?:heic|heif|hif)$/i;
const heifTypes=new Set(["image/heic","image/heif","image/heic-sequence","image/heif-sequence"]);
const heifBrands=new Set(["heic","heix","hevc","hevx","heim","heis","hevm","hevs","mif1","msf1","tmap"]);
const DECODE_URL="https://cdn.jsdelivr.net/npm/heic-to@1.6.7/dist/iife/heic-to.js";
const DECODE_INTEGRITY="sha384-f0j56i/85T2+bZ9Y5sSaw7lvxHImEr3LuncAm2tNkfvJdhfcNBPj7ES//QWvXCYC";
export function hasHeifHeader(raw){
 const bytes=new Uint8Array(raw);
 const ascii=o=>String.fromCharCode(...bytes.subarray(o,o+4));
 if(bytes.length<16||ascii(4)!=="ftyp")return false;
 const size=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0);
 if(size<16)return false;
 const brands=[ascii(8)];
 for(let i=16;i+4<=Math.min(size,bytes.length);i+=4)brands.push(ascii(i));
 if(brands.includes("avif")||brands.includes("avis"))return false;
 return brands.some(x=>heifBrands.has(x));
}
async function isHeic(file){
 return heifNames.test(file.name)||heifTypes.has(file.type)||hasHeifHeader(await file.slice(0,128).arrayBuffer());
}
let decoderPromise;
function loadHeif(){
 if(!decoderPromise){
  decoderPromise=new Promise((resolve,reject)=>{
   const script=document.createElement("script");
   const fail=()=>{clearTimeout(timer);script.remove();reject(Error("Could not load the HEIC decoder. Check your connection and try again."));};
   const timer=setTimeout(fail,18000);
   script.src=DECODE_URL;script.integrity=DECODE_INTEGRITY;script.crossOrigin="anonymous";script.async=true;
   script.onload=()=>{clearTimeout(timer);if(typeof window.HeicTo==="function")resolve(window.HeicTo);else fail();};
   script.onerror=fail;document.head.append(script);
  }).catch(e=>{decoderPromise=null;throw e;});
 }
 return decoderPromise;
}
function sourceImage(file){
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(file),image=new Image();
  const done=(ok)=>{clearTimeout(timer);URL.revokeObjectURL(url);image.onload=image.onerror=null;ok?resolve(image):reject(Error("This browser cannot decode this image"));};
  const timer=setTimeout(()=>{done(false);image.removeAttribute("src");},10000);
  image.onload=()=>done(true);image.onerror=()=>done(false);image.src=url;
 });
}
async function fromHeif(file){
 try{return await sourceImage(file);}catch{}
 const decoder=await loadHeif();
 return new Promise((resolve,reject)=>{
  let expired=false;
  const timer=setTimeout(()=>{expired=true;reject(Error("This HEIC took too long to decode. Try one photo at a time or a desktop browser."));},45000);
  Promise.resolve().then(()=>decoder({blob:file,type:"bitmap"})).then(img=>{
   clearTimeout(timer);if(expired){img?.close?.();return;}if(!img||!img.width||!img.height){reject(Error("This HEIC has no readable photo."));return;}resolve(img);
  },()=>{clearTimeout(timer);if(!expired)reject(Error("Could not decode this HEIC. Try the original photo exported from the camera as HEIC or JPG."));});
 });
}
async function convert(file,mime,quality){
 const heic=await isHeic(file);
 const rasterFallback=(!file.type||file.type==="application/octet-stream")&&/\.(?:jpe?g|png|webp)$/i.test(file.name);
 if(!heic&&!fileTypes.has(file.type)&&!rasterFallback)throw Error("Unsupported image format");
 const img=heic?await fromHeif(file):await sourceImage(file);
 try{
  const width=img.naturalWidth??img.width,height=img.naturalHeight??img.height;
  if(!width||!height)throw Error("Image has no readable pixels");
  if(width*height>32e6)throw Error("Image exceeds 32 megapixels");
  const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext("2d");if(!ctx)throw Error("Canvas unavailable");
  if(mime==="image/jpeg"){ctx.fillStyle="#fff";ctx.fillRect(0,0,width,height);}
  ctx.drawImage(img,0,0);
  return await new Promise((resolve,reject)=>{
   canvas.toBlob(blob=>blob&&blob.type===mime?resolve(blob):reject(Error("Output format not supported on this browser")),mime,quality);
  });
 }finally{img.close?.();}
}
const inputIds=["formatFiles","outputFormat","formatQuality"];
function resetFormat(){clear();report("Ready to convert photos.")}
$("formatFiles").addEventListener("change",resetFormat);
$("outputFormat").addEventListener("change",resetFormat);
$("formatQuality").addEventListener("input",()=>{$("formatQualityValue").textContent=$("formatQuality").value+"%";resetFormat()});
$("convertFormat").addEventListener("click",async()=>{
 const files=Array.from($("formatFiles").files||[]);
 if(!files.length||files.length>15){report("Select 1 to 15 photos",true);return}
 if(files.some(file=>!file.size||file.size>35*1048576)){report("Each photo must be under 35 MB",true);return}
 const button=$("convertFormat");button.disabled=true;for(const id of inputIds)$(id).disabled=true;clear();
 try{
 const mime=$("outputFormat").value,q=Number($("formatQuality").value)/100;
 const ext=mime==="image/png"?"png":mime==="image/webp"?"webp":"jpg";
 const result=[];let failures=0;
 for(let i=0;i<files.length;i++){
  const file=files[i];report("Converting "+(i+1)+"/"+files.length+"...");
  const row=document.createElement("div");row.style.cssText="padding:12px;border-bottom:1px solid #e1e9e4;display:flex;align-items:center;gap:10px;flex-wrap:wrap";
  try{
   const blob=await convert(file,mime,q),name=safeFilename(file.name)+"."+ext;
   const url=URL.createObjectURL(blob);urls.push(url);
   const text=document.createElement("span");text.style.flex="1";text.textContent=name+" • "+bytesLabel(blob.size);
   const link=document.createElement("a");link.href=url;link.download=name;link.className="tool-btn alt";link.textContent="Download";
   row.append(text,link);result.push({name,blob});
  }catch(error){failures++;row.textContent=file.name+": "+error.message}
  $("formatResults").append(row);
 }
 if(result.length>1){
  try{const zip=await zipFiles(result),url=URL.createObjectURL(zip);urls.push(url);$("formatZip").href=url;$("formatZip").hidden=false}
  catch(error){report("ZIP creation failed: "+error.message,true)}
 }
 report(result.length+" files converted"+(failures?" • "+failures+" failed":""),failures>0);
 }finally{button.disabled=false;for(const id of inputIds)$(id).disabled=false}
});
window.addEventListener("pagehide",clear);
