import {PRESETS,compressImage,enhanceImage,bytesLabel,safeFilename,zipFiles,uniqueOutputName,rotateSize,paintImage} from "./smart-image-engine.js?v=1.1.0";
const $=id=>document.getElementById(id);
const state={files:[],results:[],mode:"compress",busy:false,selected:0,urls:[],zipUrl:null};
const message=(s,bad=false)=>{$("status").textContent=s;$("status").classList.toggle("error",bad)};
const readOptions=()=>{
 const preset=$("preset").value,entry=PRESETS[preset];
 const kb=preset==="custom"?Number($("customKB").value):entry.kb;
 const maxEdge=Number($("maxEdge").value)||entry?.maxEdge||6000;
 return {kb,maxEdge,mime:$("format").value,stripMetadata:$("stripMetadata").checked};
};
function setMode(mode){
 state.mode=mode;
 for(const btn of document.querySelectorAll("[data-mode]")){btn.classList.toggle("active",btn.dataset.mode===mode);btn.setAttribute("aria-pressed",String(btn.dataset.mode===mode));}
 $("compressOptions").hidden=mode!=="compress";
 $("enhanceOptions").hidden=mode!=="enhance";
 if(!state.busy)message(mode==="compress"?"Select target KB and process.":"Move sliders to see the live preview before exporting.");
 if(state.files.length)invalidateOutput();else if(mode!=="enhance"){++liveToken;enhanceCanvasVisible(false)}
}
// Preview and final export share the image engine, without relying on CSS filters.
let liveImage=null,liveToken=0,liveFrame=0;
function enhanceCanvasVisible(value){
 const canvas=$("liveEnhanceCanvas"),picture=$("afterImage");
 canvas.hidden=!value;
 picture.hidden=value;
}
function previewSettings(){
 return {brightness:Number($("brightness").value),contrast:Number($("contrast").value),
   saturation:Number($("saturation").value),sharpness:Number($("sharpness").value),
   rotation:Number($("rotation").value),zoom:Number($("zoom").value),mime:$("enhanceFormat").value};
}
function setupLivePreview(file){
 const token=++liveToken;liveImage=null;
 if(liveFrame)cancelAnimationFrame(liveFrame);
 enhanceCanvasVisible(false);
 if(!file||state.mode!=="enhance"||state.busy)return;
 const source=URL.createObjectURL(file),image=new Image();
 image.onload=()=>{
  URL.revokeObjectURL(source);
  if(token!==liveToken)return;
  liveImage=image;scheduleLivePreview();
 };
 image.onerror=()=>{URL.revokeObjectURL(source);if(token===liveToken)message("Could not preview this photo. Try converting it to JPG first.",true)};
 image.src=source;
}
function scheduleLivePreview(){
 if(state.mode!=="enhance"||!liveImage||state.busy)return;
 const options=previewSettings(), token=liveToken;
 if(liveFrame)cancelAnimationFrame(liveFrame);
 liveFrame=requestAnimationFrame(()=>{
  liveFrame=0;
  if(token!==liveToken||state.busy||!liveImage)return;
  try{
   const image=liveImage, factor=Math.min(1,750/Math.max(image.naturalWidth,image.naturalHeight));
   const dims=rotateSize(Math.max(1,Math.round(image.naturalWidth*factor)),Math.max(1,Math.round(image.naturalHeight*factor)),options.rotation);
   paintImage($("liveEnhanceCanvas"),image,dims.width,dims.height,{...options,background:options.mime==="image/jpeg"?"#fff":"transparent"});
   $("afterMeta").textContent="Live preview • Process Photos to export";
   enhanceCanvasVisible(true);
  }catch{
   enhanceCanvasVisible(false);
   $("afterMeta").textContent="Live preview unavailable. Try a smaller image.";
  }
 });
}
function fileLabel(name){return name.length>28?name.slice(0,25)+"…":name}
function dropUrls(){
 for(const url of state.urls)URL.revokeObjectURL(url);
 state.urls=[];state.previewUrl=null;
 state.zipUrl=null;
}
function urlFor(blob){const url=URL.createObjectURL(blob);state.urls.push(url);return url}
function emptyResults(){
 dropUrls();state.results=[];
 $("resultRows").replaceChildren();
 const tr=document.createElement("tr"),td=document.createElement("td");
 td.colSpan=5;td.className="empty";td.textContent="Your results will appear here.";tr.append(td);
 $("resultRows").append(tr);
 $("beforeImage").removeAttribute("src");$("afterImage").removeAttribute("src");
 $("afterImage").style.filter="none";
 $("beforeMeta").textContent="Choose a photo";$("afterMeta").textContent="Not processed";
 $("downloadZip").disabled=true;
 $("downloadZip").removeAttribute("title");
}
function pickPhoto(index){
 const file=state.files[index];if(!file)return;
 state.selected=index;
 if($("photoPreview").value!==String(index))$("photoPreview").value=String(index);
 const saved=state.results.findIndex(item=>item.fileIndex===index);
 if(saved>=0){showResult(saved);return;}
 if(state.previewUrl){
  URL.revokeObjectURL(state.previewUrl);
  state.urls=state.urls.filter(url=>url!==state.previewUrl);
 }
 enhanceCanvasVisible(false);
 $("afterImage").removeAttribute("src");$("afterMeta").textContent="Not processed";
 state.previewUrl=urlFor(file);
 $("beforeImage").src=state.previewUrl;
 $("beforeMeta").textContent=`${fileLabel(file.name)} • ${bytesLabel(file.size)}`;
 setupLivePreview(file);
}
function invalidateOutput(){
 if(state.busy||!state.files.length)return;
 if(state.results.length){emptyResults();message("Options changed. Process Photos again to download the new result.");}
 pickPhoto(state.selected);
}
function loadFiles(list){
 if(state.busy)return;
 const input=Array.from(list||[]);
 if(input.length>20){message("Maximum 20 photos at a time. Choose fewer files.",true);return}
 if(!input.length)return;
 const files=input.filter(file=>["image/jpeg","image/png","image/webp"].includes(file.type)&&file.size<=35*1048576&&file.size>0);
 const skipped=input.length-files.length;
 if(!files.length){message("Choose JPG, PNG or WebP up to 35 MB. For HEIC, use the JPG converter.",true);return;}
 state.files=files;state.selected=0;emptyResults();
 $("photoPreview").replaceChildren(...files.map((f,i)=>new Option(`${i+1}. ${fileLabel(f.name)}`,String(i))));
 $("photoPreviewRow").hidden=files.length<=1;
 $("processBtn").disabled=false;
 pickPhoto(0);
 message(`${files.length} photo(s) ready${skipped?"; "+skipped+" unsupported or oversized file(s) skipped":""}. Adjust options and click Process Photos.`,Boolean(skipped));
}
function showResult(index){
 const record=state.results[index];if(!record)return;
 ++liveToken;liveImage=null;
 if(liveFrame)cancelAnimationFrame(liveFrame);
 state.selected=record.fileIndex;$("photoPreview").value=String(record.fileIndex);
 enhanceCanvasVisible(false); // Exact processed output after export; sliders return to live preview.
 $("afterImage").style.filter="none";
 $("beforeImage").src=record.originalUrl;$("afterImage").src=record.processedUrl;
 $("beforeMeta").textContent=`${fileLabel(record.file.name)} • ${bytesLabel(record.file.size)}`;
 $("afterMeta").textContent=`${bytesLabel(record.result.blob.size)} • ${record.result.width} × ${record.result.height} px`;
 for(const row of $("resultRows").querySelectorAll("[data-index]"))row.classList.toggle("selected",Number(row.dataset.index)===index);
}
function makeCell(tr,content){
 const td=document.createElement("td");td.textContent=content;tr.append(td);return td;
}
function resultRow(record,index){
 const tr=document.createElement("tr");tr.dataset.index=index;
 makeCell(tr,fileLabel(record.file.name));
 makeCell(tr,bytesLabel(record.file.size));
 makeCell(tr,bytesLabel(record.result.blob.size));
 const status=makeCell(tr,record.result.met===false?"Over target":record.result.warning||"Ready");
 status.className=record.result.met===false||record.result.warning?"flag-warn":"flag-ok";
 const td=document.createElement("td");
 const link=document.createElement("a");link.setAttribute("aria-label","Download "+record.file.name);link.className="save-file";link.textContent="Download";link.href=record.processedUrl;link.download=record.filename;
 link.addEventListener("click",event=>event.stopPropagation());
 td.append(link);tr.append(td);
 tr.addEventListener("click",()=>showResult(index));
 return tr;
}
async function process(){
 if(state.busy||!state.files.length)return;
 const mode=state.mode;
 const options=mode==="compress"?readOptions():previewSettings();
 if(state.mode==="compress" && (!Number.isFinite(options.kb)||options.kb<10||options.kb>10240)){
  message("Target size must be 10 to 10240 KB.",true);return;
 }
 state.busy=true;++liveToken;liveImage=null;
 if(liveFrame)cancelAnimationFrame(liveFrame);
 enhanceCanvasVisible(false);
 const locked=[...document.querySelectorAll(".controls input,.controls select,.controls button")].filter(x=>!x.disabled);
 locked.forEach(x=>x.disabled=true);
 $("resultRows").setAttribute("aria-busy","true");
 const usedNames=new Set();
 let zipWarning="";
 try{
 emptyResults();
 const tbody=$("resultRows");tbody.replaceChildren();
 let errorCount=0,oversized=0;
 for(let i=0;i<state.files.length;i++){
  const file=state.files[i];
  message(`Processing ${i+1}/${state.files.length}: ${fileLabel(file.name)}`);
  try{
   const result=mode==="compress"
     ?await compressImage(file,options,notice=>message(`${i+1}/${state.files.length}: ${notice}`))
     :await enhanceImage(file,options);
   if(result.met===false)oversized++;
   const extension=result.blob.type==="image/png"?"png":result.blob.type==="image/webp"?"webp":"jpg";
   const name=uniqueOutputName(safeFilename(file.name)+"-"+(mode==="compress"?"compressed":"enhanced")+"."+extension,usedNames);
   const originalUrl=urlFor(file),processedUrl=urlFor(result.blob);
   const entry={file,fileIndex:i,result,filename:name,originalUrl,processedUrl};
   state.results.push(entry);tbody.append(resultRow(entry,state.results.length-1));
  }catch(error){
   errorCount++;
   const row=document.createElement("tr");
   makeCell(row,fileLabel(file.name));makeCell(row,bytesLabel(file.size));makeCell(row,"—");
   makeCell(row,error?.message||"Failed").className="flag-warn";makeCell(row,"—");
   tbody.append(row);
  }
 }
 if(state.results.length){const preferred=state.results.findIndex(record=>record.fileIndex===state.selected);showResult(Math.max(0,preferred));}
 const summary=`${state.results.length} completed${errorCount?" • "+errorCount+" failed":""}${oversized?" • "+oversized+" over target (check warnings)":""}.`;
 message(summary,Boolean(errorCount||oversized));
 if(state.results.length>1){
  try{
   message("Preparing Batch ZIP…");
   const blob=await zipFiles(state.results.map(x=>({name:x.filename,blob:x.result.blob})));
   state.zipUrl=urlFor(blob);
   const button=$("downloadZip");button.disabled=false;
   // Prebuilt ZIP: user gesture is synchronous to retain browser download support.
   button.dataset.ready="1";
   button.title=`Batch ZIP • ${bytesLabel(blob.size)}`;
  }catch(e){zipWarning=" "+e.message;}
 }
 message(summary+zipWarning,Boolean(errorCount||oversized||zipWarning));
 }finally{
  state.busy=false;
  locked.forEach(x=>x.disabled=false);
  $("resultRows").removeAttribute("aria-busy");
 }
}
$("studioFiles").addEventListener("change",e=>{loadFiles(e.target.files);e.target.value="";});
for(const btn of document.querySelectorAll("[data-mode]"))btn.addEventListener("click",()=>{if(!state.busy)setMode(btn.dataset.mode)});
$("preset").addEventListener("change",()=>{$("customRow").hidden=$("preset").value!=="custom";invalidateOutput()});
$("photoPreview").addEventListener("change",e=>pickPhoto(Number(e.target.value)));
for(const id of ["format","maxEdge","customKB","stripMetadata","zoom","rotation","enhanceFormat"])$(id).addEventListener("change",invalidateOutput);
$("neutralBtn").addEventListener("click",()=>{
 for(const [key,value] of Object.entries({brightness:100,contrast:100,saturation:100,sharpness:0})){
  $(key).value=value;$(key+"Value").textContent=value+"%";
 }
 $("rotation").value="0";$("zoom").value="1";invalidateOutput();
});
for(const id of ["brightness","contrast","saturation","sharpness"]){
 $(id).addEventListener("input",()=>{$(id+"Value").textContent=$(id).value+"%";if(state.results.length)invalidateOutput();else scheduleLivePreview()});
}
$("processBtn").addEventListener("click",process);
$("downloadZip").addEventListener("click",()=>{
 if(!state.zipUrl)return;
 const link=document.createElement("a");link.href=state.zipUrl;link.download="ThePosterWala-ImageStudio-Batch.zip";
 document.body.append(link);link.click();link.remove();
});
$("resetBtn").addEventListener("click",()=>{
 if(state.busy)return;
 ++liveToken;liveImage=null;if(liveFrame)cancelAnimationFrame(liveFrame);enhanceCanvasVisible(false);
 $("photoPreviewRow").hidden=true;$("photoPreview").replaceChildren();
 state.files=[];$("studioFiles").value="";emptyResults();
 $("processBtn").disabled=true;message("Files cleared. Nothing has been uploaded.");
});
const drop=$("dropZone");
for(const type of ["dragenter","dragover"])drop.addEventListener(type,e=>{e.preventDefault();drop.classList.add("drag-over")});
for(const type of ["dragleave","drop"])drop.addEventListener(type,e=>{e.preventDefault();drop.classList.remove("drag-over")});
drop.addEventListener("drop",e=>loadFiles(e.dataTransfer?.files));
window.addEventListener("pagehide",event=>{if(!event.persisted)dropUrls();});
emptyResults();
