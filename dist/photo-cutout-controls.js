import {openCutout} from "./photo-cutout-dialog.js?v=3";
const rules={
 "index.html":"#leftLogoInput,#rightLogoInput,#itemsEditor input[data-item-file],input[id$=BackgroundInput]",
 "universal-poster.html":"#primaryPhotoInput,#secondaryPhotoInput,#universalLogoInput,[data-rich-photo],#weddingPngFile,input[id$=BackgroundInput]",
 "death-bhog.html":"#bhogPortraitInput,#bhogVenueInput,input[id$=BackgroundInput]",
 "general-sale.html":"#gsLogoInput,#gsProductInput,#gsModelInput,#gsBackgroundInput,input[id$=BackgroundInput]",
 "wedding-video.html":"[data-photo-stage]",
 "resume-maker.html":"#cvPhoto",
 "passport-photo.html":"#passportInput",
 "image-format-converter.html":"#formatFiles"
};
const route=location.pathname.split("/").pop()||"index.html",selector=rules[route];
const installed=new WeakMap(),originals=new WeakMap();
function add(input){
 // Agricultural item rows use their native BG Remove control and preserve Original mode.
 if(input.matches("[data-item-file]"))return;
 if(installed.has(input))return;
 const anchor=input.closest("label")||input;
 const b=document.createElement("button");b.type="button";b.className="tpw-photo-cutout";b.textContent="✂ Remove Background";b.setAttribute("aria-label","Remove background from "+(input.getAttribute("aria-label")||anchor.textContent.trim()||"photo"));
 if(anchor.matches(".universal-file-card,.logo-upload")&&anchor.parentElement.matches(".universal-upload-grid,.logo-upload-grid")){
  const wrap=document.createElement("div");wrap.className="tpw-cutout-slot";anchor.before(wrap);wrap.append(anchor,b);
 }else anchor.insertAdjacentElement("afterend",b);
 installed.set(input,b);
 b.onclick=()=>{
  if(input.disabled||!input.isConnected)return;
  const stored=originals.get(input),current=input.files?.[0],existing=(!input.multiple||input.id==="formatFiles"&&input.files.length===1)?(stored&&stored.output===current?stored.source:current):null, product=/product|logo/i.test(input.id), maxBytes=input.id==="cvPhoto"?5*1024*1024:8000000;
  openCutout({file:existing,product,maxBytes,apply:async (file,source,selectedFile)=>{
   if(!input.isConnected||input.disabled)throw Error("Photo slot changed. Open Remove Background again.");
   // Use existing editor upload handlers, never bypass its normal validation or payment.
   if(file.size>maxBytes||input.id==="weddingPngFile"&&!/image\/(png|webp)/.test(file.type))throw Error("Use the cutout PNG or choose a compatible original photo.");
   const dt=new DataTransfer();
   if(input.id==="formatFiles"){
    const before=Array.from(input.files||[]);const index=before.indexOf(current);
    if(before.length===1&&index===0&&existing===selectedFile)before[0]=file;
    else{if(before.length>=15)throw Error("Maximum 15 files. Remove a file before adding the cutout.");before.push(file)}
    for(const f of before)dt.items.add(f);
   }else dt.items.add(file);input.files=dt.files;originals.set(input,{source,output:input.files[0]});input.dispatchEvent(new Event("change",{bubbles:true}));
  }});
 };
}
if(selector){
 const sync=()=>{for(const input of document.querySelectorAll(selector)){
  add(input);const b=installed.get(input);if(b){if(b.disabled!==input.disabled)b.disabled=input.disabled;const hidden=Boolean(input.closest("label")?.hidden||input.hidden);if(b.hidden!==hidden)b.hidden=hidden;const wrap=b.closest(".tpw-cutout-slot");if(wrap&&wrap.hidden!==hidden)wrap.hidden=hidden}
 }};
 sync();let scheduled=false;
 new MutationObserver(()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;sync()})}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","disabled"]});
}
