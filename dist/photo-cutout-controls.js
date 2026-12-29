// Route-independent enhancement on opted-in creative pages. The static controls
// do not disappear if a dependency fails or Safari resolves a different URL.
(function(){
const selector='#leftLogoInput,#rightLogoInput,#primaryPhotoInput,#secondaryPhotoInput,#universalLogoInput,#bhogPortraitInput,#bhogVenueInput,#gsLogoInput,#gsProductInput,#gsModelInput,#gsBackgroundInput,[data-rich-photo],#weddingPngFile,input[id$=BackgroundInput],[data-photo-stage],#cvPhoto,#passportInput,#formatFiles';
let loading=false;
const installed=new WeakMap(),originals=new WeakMap();
function add(input){
 // Agricultural item rows use their native BG Remove control and preserve Original mode.
 if(input.matches("[data-item-file]"))return;
 if(installed.has(input))return;
 const anchor=input.closest("label")||input;
 const key=input.id||(input.dataset.photoStage?'stage:'+input.dataset.photoStage:'');
 const staticButton=key&&Array.from(document.querySelectorAll('[data-cutout-input]')).find(el=>el.dataset.cutoutInput===key);
 const b=staticButton||document.createElement("button");b.type="button";b.className="tpw-photo-cutout";b.textContent="✂ AI Remove Background";b.setAttribute("aria-label","Remove background from "+(input.getAttribute("aria-label")||anchor.textContent.trim()||"photo"));
 if(!staticButton&&anchor.matches(".universal-file-card,.logo-upload")&&anchor.parentElement.matches(".universal-upload-grid,.logo-upload-grid")){
  const wrap=document.createElement("div");wrap.className="tpw-cutout-slot";anchor.before(wrap);wrap.append(anchor,b);
 }else if(!staticButton)anchor.insertAdjacentElement("afterend",b);
 installed.set(input,b);b.dataset.cutoutReady='true';
 b.onclick=async()=>{
  if(input.disabled||!input.isConnected||loading)return;
  loading=true;b.setAttribute('aria-busy','true');b.textContent='Opening AI Photo Tool…';
  let openCutout;try{({openCutout}=await import("./photo-cutout-dialog.js?v=3"))}
  catch{alert("AI Photo Tool could not open. Please reopen the page and try again. Your original photo is unchanged.");return}
  finally{loading=false;b.removeAttribute('aria-busy');b.textContent='✂ AI Remove Background'}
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
if(document.body){
 const sync=()=>{for(const input of document.querySelectorAll(selector)){
  add(input);const b=installed.get(input);if(b){if(b.disabled!==input.disabled)b.disabled=input.disabled;const hidden=Boolean(input.hidden||input.closest("label")?.hidden);if(b.hidden!==hidden)b.hidden=hidden;const wrap=b.closest(".tpw-cutout-slot");if(wrap&&wrap.hidden!==hidden)wrap.hidden=hidden}
 }};
 sync();let scheduled=false;
 new MutationObserver(()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;sync()})}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","disabled"]});
}

})();
