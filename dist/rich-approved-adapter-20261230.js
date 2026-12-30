import {validPlacement,MANUAL_LIMITS,DEFAULT_LIMITS} from "./photo-placement.js?v=1";
import {hasPhotoAlpha} from "./photo-alpha.js?v=1";
import {mountDraftEditor,matchingState,restoreDraftFormat} from "./saved-designs.js?v=2";
import {richApproved} from "./rich-approved-data-20261230.js";
import {createPosterExportController} from "./poster-export.js?v=5.9.2";
const W=1080,H=1620;
const $=id=>document.getElementById(id);
const clearCanvas=(canvas)=>{
  const ctx=canvas.getContext("2d");ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle="#fff7fa";ctx.fillRect(0,0,canvas.width,canvas.height);
};
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const svgSourceURL=svg=>"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(svg));
const transparent="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxIiBoZWlnaHQ9IjEiLz4=";
const route=t=>"universal-poster.html?module="+encodeURIComponent(t.billingModule)+"&rich="+encodeURIComponent(t.id);
const normalize=v=>String(v).toLowerCase().replace(/[\s_.()/-]+/g,"");
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
function parseApprovedSvg(text,design){
  const doc=new DOMParser().parseFromString(text,"image/svg+xml"),root=doc.documentElement;
  if(doc.querySelector("parsererror")||root.localName!=="svg"||root.getAttribute("width")!==String(W)||root.getAttribute("height")!==String(H))throw Error("Invalid design source");
  if(root.querySelector("script,foreignObject,iframe,object,embed,link"))throw Error("Unsupported design content");
  for(const node of [root,...root.querySelectorAll("*")]){
    for(const attr of [...node.attributes]){
      if(/^on/i.test(attr.name))throw Error("Unsupported design event");
      if(/(?:^|:)href$/i.test(attr.name)&&!/^data:image\/(?:png|jpeg|webp|svg\+xml);base64,/i.test(attr.value)&&!attr.value.startsWith("#"))throw Error("Unexpected external artwork");
    }
  }
  // The approved art is retained. Only the editorial watermark on the private
  // contact sheet is not part of a real customer's poster.
  for(const t of root.querySelectorAll("text"))if(t.textContent.trim()==="FICTIONAL SAMPLE · REPLACE DETAILS")t.remove();
  const fields=[...root.querySelectorAll("[data-field]")].map(e=>e.getAttribute("data-field"));
  const photos=[...root.querySelectorAll("[data-photo]")].map(e=>e.getAttribute("data-photo"));
  if(fields.length!==design.fields.length||new Set(fields).size!==fields.length||design.fields.some(f=>!fields.includes(f.id)))throw Error("Design text fields do not match");
  if(photos.length!==design.photos.length||new Set(photos).size!==photos.length||design.photos.some(p=>!photos.includes(p.id)))throw Error("Design photo slots do not match");
  return document.importNode(root,true);
}
async function decodeImage(src,timeoutMs=25000){
  const img=new Image();
  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{img.onload=img.onerror=null;reject(Error("Artwork load timed out"));},timeoutMs);
    img.onload=()=>{clearTimeout(timer);resolve()};
    img.onerror=()=>{clearTimeout(timer);reject(Error("Artwork could not load"));};
    img.src=src;
  });
  if(!img.naturalWidth||!img.naturalHeight)throw Error("Invalid image");
  return img;
}
async function fileImage(file){
  if(!file||!/^image\/(?:png|jpe?g|webp)$/i.test(file.type)||file.size>20*1024*1024)throw Error("Choose a JPG, PNG or WebP up to 20 MB.");
  const u=URL.createObjectURL(file);
  try{
    const img=await decodeImage(u);
    const ratio=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));
    const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
    canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
    return {src:canvas.toDataURL(file.type==="image/jpeg"?"image/jpeg":"image/png",.94),alpha:hasPhotoAlpha(img)};
  }finally{URL.revokeObjectURL(u);}
}
function makeElement(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
export async function startRichApproved(design){
  const params=new URLSearchParams(location.search);
  if(params.getAll("rich").length!==1||params.getAll("module").length!==1||params.get("rich")!==design.id||params.get("module")!==design.billingModule)throw Error("Design and pricing module mismatch");
  const canvas=$("universalCanvas"),modalCanvas=$("universalModalCanvas"),toolbar=document.querySelector(".universal-preview .toolbar-actions"),note=document.querySelector(".universal-preview .preview-note"),panel=document.querySelector(".universal-editor");
  const download=$("universalDownloadButton"),zoom=$("universalZoomButton"),reset=$("universalResetButton");
  const style=makeElement("link");style.rel="stylesheet";style.href="./rich-approved.css?v=1";document.head.append(style);
  document.body.classList.add("rich-approved-editor");
  document.body.dataset.richState="loading";
  download.disabled=zoom.disabled=reset.disabled=true;clearCanvas(canvas);clearCanvas(modalCanvas);
  const status=makeElement("p","rich-asset-status","Loading approved design…");status.id="richAssetStatus";status.setAttribute("role","status");note.before(status);
  const setStatus=(text,error=false)=>{status.textContent=text;status.setAttribute("role",error?"alert":"status")};
  let toastTimer;
  function showToast(text){const toast=$("universalToast");toast.textContent=text;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),3200);}
  document.title=design.name+" — The Poster Wala";
  $("moduleIcon").textContent="✦";$("modulePageTitle").textContent=design.category+" Poster Maker";$("editorModuleTitle").textContent=design.name;
  $("moduleDescription").textContent="Update the text and photos. Your approved layout stays the same.";
  $("previewTitle").textContent=design.name;
  const templateSelect=$("universalTemplateSelect"),templateButton=$("universalTemplateButton"),menu=$("universalTemplateMenu");
  const sampleNote=makeElement("p","rich-sample-note","Demo text and fictional sample photos are provided only for preview. Replace with your own event/product details and photos before downloading.");
  panel.querySelector(".panel-intro").after(sampleNote);
  function setTemplateMenu(){
    const im=makeElement("img");im.src=design.thumb;im.alt="";$("universalSelectedLook").replaceChildren(im);
    $("universalSelectedName").textContent=design.name;$("universalSelectedNote").textContent="Approved rich design · editable";
    menu.replaceChildren();
    for(const item of richApproved.filter(t=>t.category===design.category)){
      const option=makeElement("button","rich-template-option"+(item.id===design.id?" selected":""));option.type="button";option.setAttribute("role","option");option.setAttribute("aria-selected",String(item.id===design.id));
      const thumb=makeElement("img");thumb.src=item.thumb;thumb.alt="";const caption=makeElement("span");caption.append(makeElement("strong","",item.name),makeElement("small","","Approved original design"));option.append(thumb,caption);
      option.onclick=()=>{if(busy)return;if(item.id!==design.id)location.assign(route(item));else closeMenu()};
      menu.append(option);
    }
    const browse=makeElement("a","secondary-button","Browse all templates");browse.href="./#catalogV9";menu.append(browse);
  }
  function closeMenu(){templateSelect.classList.remove("open");templateButton.setAttribute("aria-expanded","false")}
  templateButton.addEventListener("click",()=>{if(busy)return;const open=templateSelect.classList.toggle("open");templateButton.setAttribute("aria-expanded",String(open))});
  document.addEventListener("click",e=>{if(!e.target.closest("#universalTemplateSelect"))closeMenu()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu()});
  // Replace only the photo fields for this design; legacy photo/logo tools
  // don't affect approved artwork that lacks those slots.
  const photoDetails=$("primaryPhotoCard").closest("details"),photoBody=photoDetails.querySelector(".details-body");
  photoDetails.querySelector("summary").lastChild.textContent=" Photos · ਆਪਣੀ Photo ਲਗਾਓ";
  const uploadHelp=makeElement("p","helper-text","Replace each sample image with your own JPG, PNG or WebP. Transparent PNG is best for portrait cutout designs.");
  const photoGrid=makeElement("div","rich-photo-grid");photoBody.replaceChildren(uploadHelp,photoGrid);
  photoDetails.hidden=!design.photos.length;
  const fields=$("dynamicFields");
  const sourceMeasure=makeElement("div","rich-source-measure");sourceMeasure.setAttribute("aria-hidden","true");document.body.append(sourceMeasure);
  const response=await fetch(design.source,{cache:"force-cache"});if(!response.ok)throw Error("Design artwork request failed");
  const original=parseApprovedSvg(await response.text(),design);
  let artwork=null,baseWidths=new Map(),fieldEls=new Map(),photoStates=new Map(),pendingUploads=new Map();
  let draftUI=null,pendingDraftFormat=null;
  let renderVersion=0,timer=null,ready=false,busy=false,controller=null,pdf=null,size=null,preview=null,renderError=false;
  function updateGate(){
    const block=!ready||busy||pendingUploads.size>0;
    download.disabled=zoom.disabled=block;
    if(pdf)pdf.disabled=block;
    if(size)size.disabled=block;
    reset.disabled=busy;
    for(const input of panel.querySelectorAll("input,textarea,button,select"))if(input!==reset)input.disabled=busy;
    document.body.dataset.richState=renderError?"error":busy?"exporting":block?"loading":"ready";
  }
  function fieldWidth(node){
    const x=Number(node.getAttribute("x"))||0,anchor=node.getAttribute("text-anchor"),cap=anchor==="middle"?Math.min(x,W-x)*2-12:anchor==="end"?x-12:W-x-12;
    const b=node.getBBox();return Math.max(1,Math.min(Math.max(b.width*1.18,80),Math.max(1,cap)));
  }
  function fitText(node,id){
    node.removeAttribute("textLength");node.removeAttribute("lengthAdjust");
    const max=baseWidths.get(id);if(!max||!node.textContent)return;
    try{const width=node.getBBox().width;if(width>max){node.setAttribute("textLength",String(max));node.setAttribute("lengthAdjust","spacingAndGlyphs");}}catch{}
  }
  function invalidate(text="Updating preview…"){
    ready=false;renderError=false;renderVersion++;clearTimeout(timer);clearCanvas(canvas);
    if(controller)controller.refreshPreview();
    setStatus(text);updateGate();
  }
  function schedule(){
    invalidate();
    if(pendingUploads.size){setStatus("Reading your photo…");return;}
    const version=renderVersion;
    timer=setTimeout(()=>void render(version),100);
  }
  async function render(version){
    if(version!==renderVersion||pendingUploads.size)return;
    try{
      // Embedded fonts and imagery are resolved by the browser before the
      // single raster draw. Stale image decodes never replace a newer edit.
      if(document.fonts?.ready)await Promise.race([document.fonts.ready,sleep(5000)]);
      if(!baseWidths.size)for(const [id,node] of fieldEls)baseWidths.set(id,fieldWidth(node));
      for(const [id,node] of fieldEls)fitText(node,id);
      const img=await decodeImage(svgSourceURL(artwork));
      if(version!==renderVersion||pendingUploads.size)return;
      if(img.naturalWidth!==W||img.naturalHeight!==H)throw Error("Artwork dimensions mismatch");
      const ctx=canvas.getContext("2d");ctx.clearRect(0,0,W,H);ctx.drawImage(img,0,0,W,H);
      // No external SVG/download path is exposed. Existing gated PNG/PDF
      // controller is installed once and receives this finished canvas only.
      if(!controller){
        controller=createPosterExportController({
          sourceCanvas:canvas,modalCanvas,toolbar,previewNote:note,
          filename:()=>design.id+".png",showToast,
          storageKey:"mdc-"+design.billingModule+"-poster-size",defaultFormat:"social"
        });
        pdf=toolbar.querySelector(".pdf-download-button");size=toolbar.querySelector(".poster-size-control select");preview=document.querySelector(".format-preview-canvas");
        if(pendingDraftFormat){restoreDraftFormat(toolbar,pendingDraftFormat);pendingDraftFormat=null;}
        pdf?.addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();void runDownload("pdf");},true);
      }
      controller.refreshPreview();ready=true;renderError=false;setStatus("Preview ready · ਤਿਆਰ");updateGate();
    }catch(error){
      if(version!==renderVersion)return;
      ready=false;renderError=true;clearCanvas(canvas);if(controller)controller.refreshPreview();
      setStatus("Artwork could not be rendered. Please refresh and retry.",true);updateGate();console.error("Approved artwork render failed",error);
    }
  }
  function applyPhotoTransform(p){
    p.refreshAppearance?.();
    const manual=p.mode==="manual",scale=manual?p.manualScale:p.scale,x=manual?p.manualX:p.x,y=manual?p.manualY:p.y;
    const b=p.base,s=scale/100,w=b.w*s,h=b.h*s,node=manual?p.overlay:p.node;
    node.setAttribute("x",String(b.x+(b.w-w)/2+x));
    node.setAttribute("y",String(b.y+(b.h-h)/2+y));
    node.setAttribute("width",String(w));node.setAttribute("height",String(h));
  }
  const manualKey=key=>"manual"+key[0].toUpperCase()+key.slice(1);
  function slider(slot,p,label,key,min,max){
    const l=makeElement("label","rich-photo-slider"),line=makeElement("span"),out=makeElement("output","",String(p[key])+(key==="scale"?"%":""));line.append(makeElement("span","",label),out);
    const input=makeElement("input");input.type="range";input.min=String(min);input.max=String(max);input.value=String(p[key]);input.setAttribute("aria-label",slot.label+" "+label);
    input.oninput=()=>{if(busy)return;const manual=p.mode==="manual",k=manual?manualKey(key):key,[lo,hi]=(manual?MANUAL_LIMITS:DEFAULT_LIMITS)[key];p[k]=clamp(Number(input.value),lo,hi);p.syncRanges();applyPhotoTransform(p);schedule()};
    l.append(line,input);return {el:l,input,out};
  }
  function buildPhotos(){
    photoGrid.replaceChildren();photoStates.clear();
    for(const slot of design.photos){
      const node=artwork.querySelector('[data-photo="'+slot.id+'"]'),bg=artwork.querySelector('[data-photo-bg="'+slot.id+'"]');
      const base={x:+node.getAttribute("x"),y:+node.getAttribute("y"),w:+node.getAttribute("width"),h:+node.getAttribute("height")};
      const p={node,bg,base,original:node.getAttribute("href"),bgOriginal:bg?.getAttribute("href"),scale:100,x:0,y:0,mode:"default",manualScale:100,manualX:0,manualY:0};photoStates.set(slot.id,p);
      const card=makeElement("div","rich-photo-slot"),head=makeElement("h3","",slot.label),input=makeElement("input");input.type="file";input.accept="image/jpeg,image/png,image/webp";input.dataset.richPhoto=slot.id;input.setAttribute("aria-label","Upload "+slot.label);
      const buttons=makeElement("div","rich-photo-actions"),restore=makeElement("button","secondary-button","Restore demo"),remove=makeElement("button","secondary-button","Remove photo");restore.type=remove.type="button";buttons.append(restore,remove);
      const ranges=[slider(slot,p,"Size","scale",60,180),slider(slot,p,"Left / Right","x",-180,180),slider(slot,p,"Up / Down","y",-180,180)];
      p.ranges=ranges;
      // Identify only photo-slot framing by exact clip geometry (not unrelated
      // decorations), plus the two known polaroid/memorial backing plates.
      const clipId=node.getAttribute("clip-path")?.match(/^url\(#([\w-]+)\)$/)?.[1];
      const clip=clipId?artwork.querySelector("#"+clipId)?.firstElementChild:null;
      const sameGeometry=(shape,ref)=>shape&&ref&&shape.localName===ref.localName&&(
        ["rect","circle","ellipse","path"].includes(ref.localName)&&
        ({rect:["x","y","width","height"],circle:["cx","cy","r"],ellipse:["cx","cy","rx","ry"],path:["d"]}[ref.localName]).every(k=>ref.localName==="path"?shape.getAttribute(k)===ref.getAttribute(k):Number(shape.getAttribute(k)||0)===Number(ref.getAttribute(k)||0)));
      const frameNodes=[node.previousElementSibling,node.nextElementSibling].filter(el=>sameGeometry(el,clip));
      if(design.id==="tpw-20261223-rich-bhog-pearl-memorial"&&node.previousElementSibling?.localName==="circle")frameNodes.push(node.previousElementSibling);
      if(design.id==="tpw-20261223-rich-bday-pink-keepsake"&&node.previousElementSibling?.localName==="rect")frameNodes.push(node.previousElementSibling);
      const initial={display:node.getAttribute("display"),clip:node.getAttribute("clip-path"),aspect:node.getAttribute("preserveAspectRatio"),bgDisplay:bg?.getAttribute("display"),frames:frameNodes.map(el=>[el,el.getAttribute("display")])};
      const attr=(el,k,v)=>{if(v==null)el.removeAttribute(k);else el.setAttribute(k,v)};
      const overlay=document.createElementNS("http://www.w3.org/2000/svg","image");overlay.setAttribute("preserveAspectRatio","xMidYMid meet");overlay.setAttribute("display","none");artwork.append(overlay);p.overlay=overlay;p.alpha=false;
      const refreshAppearance=()=>{
        const manual=p.mode==="manual",free=manual||p.alpha;
        attr(node,"display",manual?"none":initial.display);
        attr(overlay,"display",manual?null:"none");
        if(manual)overlay.setAttribute("href",node.getAttribute("href"));else overlay.removeAttribute("href");
        if(bg)attr(bg,"display",free?"none":initial.bgDisplay);
        attr(node,"clip-path",free?null:initial.clip);
        attr(node,"preserveAspectRatio",free?"xMidYMid meet":initial.aspect);
        for(const [el,display] of initial.frames)attr(el,"display",free?"none":display);
      };
      p.refreshAppearance=refreshAppearance;
      const setPhoto=(src,bgSrc=src,alpha=false)=>{
        node.setAttribute("href",src);p.alpha=alpha;
        if(bg)bg.setAttribute("href",bgSrc||src);
        refreshAppearance();
      };
      p.setPhoto=setPhoto;
      const modeRow=makeElement("div","tpw-placement-mode"),modeLabel=makeElement("label","","Photo Position"),modeSelect=makeElement("select"),modeReset=makeElement("button","secondary-button","Reset Position"),hint=makeElement("p","","Place anywhere, beyond the edges too. Zoom 10–1000%. Photo stays above the design.");
      modeSelect.id="rich-position-"+slot.id;modeLabel.htmlFor=modeSelect.id;modeSelect.add(new Option("Default · Template Fit","default"));modeSelect.add(new Option("Manual · Free Position","manual"));modeReset.type="button";modeRow.append(modeLabel,modeSelect,modeReset,hint);
      p.syncRanges=()=>{const manual=p.mode==="manual";modeSelect.value=p.mode;hint.hidden=!manual;for(const [i,key] of ["scale","x","y"].entries()){const range=ranges[i],k=manual?manualKey(key):key,[lo,hi]=(manual?MANUAL_LIMITS:DEFAULT_LIMITS)[key];range.input.min=lo;range.input.max=hi;range.input.value=String(p[k]);range.out.textContent=String(p[k])+(key==="scale"?"%":"")}};
      const resetPhoto=()=>{p.scale=100;p.x=p.y=0;p.manualScale=100;p.manualX=p.manualY=0;p.syncRanges();applyPhotoTransform(p)};
      modeSelect.onchange=()=>{if(busy)return;p.mode=modeSelect.value==="manual"?"manual":"default";p.syncRanges();applyPhotoTransform(p);schedule()};
      modeReset.onclick=()=>{if(busy)return;if(p.mode==="manual"){p.manualScale=100;p.manualX=p.manualY=0}else{p.scale=100;p.x=p.y=0}p.syncRanges();applyPhotoTransform(p);schedule()};
      p.syncRanges();
      restore.onclick=()=>{if(busy)return;pendingUploads.delete(slot.id);input.value="";setPhoto(p.original,p.bgOriginal);resetPhoto();schedule()};
      remove.onclick=()=>{if(busy)return;pendingUploads.delete(slot.id);input.value="";setPhoto(transparent);resetPhoto();schedule()};
      input.onchange=async()=>{
        if(busy||!input.files?.[0])return;
        const token=Symbol(slot.id);pendingUploads.set(slot.id,token);invalidate("Reading your photo…");
        try{const {src,alpha}=await fileImage(input.files[0]);if(pendingUploads.get(slot.id)!==token)return;setPhoto(src,src,alpha);resetPhoto();}
        catch(error){if(pendingUploads.get(slot.id)!==token)return;input.value="";showToast(error.message||"Photo could not be read");}
        finally{if(pendingUploads.get(slot.id)===token){pendingUploads.delete(slot.id);schedule();}}
      };
      card.append(head,input,buttons,modeRow,...ranges.map(r=>r.el));photoGrid.append(card);
    }
  }
  function buildFields(){
    fields.replaceChildren();fieldEls.clear();
    for(const f of design.fields){
      const node=artwork.querySelector('[data-field="'+f.id+'"]');fieldEls.set(f.id,node);
      const label=makeElement("label","rich-field"),name=makeElement("span","",f.label),input=makeElement("input");
      input.type="text";input.maxLength=160;input.value=node.textContent;input.dataset.richField=f.id;input.setAttribute("aria-label",f.label);
      input.oninput=()=>{if(busy)return;node.textContent=input.value;fitText(node,f.id);schedule()};
      label.append(name,input);fields.append(label);
    }
  }
  function replaceDraft(){
    clearTimeout(timer);pendingUploads.clear();renderVersion++;ready=false;renderError=false;baseWidths.clear();
    artwork=original.cloneNode(true);sourceMeasure.replaceChildren(artwork);buildFields();buildPhotos();schedule();
  }
  $("universalSmartText").placeholder=design.fields.map(f=>f.label+": "+f.value).join("\n");
  $("universalSmartFillButton").onclick=()=>{
    if(busy)return;
    const parsed=new Map();for(const line of $("universalSmartText").value.split(/\n+/)){
      const match=line.match(/^\s*([^:：=–—]{2,42})\s*[:：=–—]\s*(.+)$/);if(!match)continue;
      const f=design.fields.find(f=>[f.id,f.label].map(normalize).includes(normalize(match[1])));if(f)parsed.set(f.id,match[2].trim().slice(0,160));
    }
    if(!parsed.size){showToast("Use labels such as Name: … and Date: …");return;}
    for(const [id,val] of parsed){fieldEls.get(id).textContent=val;fields.querySelector('[data-rich-field="'+id+'"]').value=val;}
    schedule();showToast(parsed.size+" fields filled — please check.");
  };
  async function runDownload(mode){
    if(!ready||!controller||busy||pendingUploads.size){showToast("Please wait for the current preview.");return;}
    busy=true;updateGate();
    try{if(mode==="pdf")await controller.downloadPDF();else await controller.downloadPNG();}
    finally{busy=false;updateGate();}
  }
  download.onclick=()=>void runDownload("png");
  zoom.onclick=()=>{if(!ready||busy||pendingUploads.size||!controller)return;controller.copyToModal();$("universalModal").classList.add("open");$("universalModal").setAttribute("aria-hidden","false");};
  $("universalModalClose").onclick=()=>{$("universalModal").classList.remove("open");$("universalModal").setAttribute("aria-hidden","true");};
  reset.onclick=()=>{if(busy)return;draftUI?.detach();replaceDraft();showToast("New poster ready.")};
  setTemplateMenu();replaceDraft();
  draftUI=mountDraftEditor({anchor:toolbar,scope:"rich:"+design.billingModule+":"+design.id,label:()=>design.name+(fieldEls.size?" · "+[...fieldEls.values()][0].textContent:""),template:()=>design.id,
    canSave:()=>ready&&!busy&&!pendingUploads.size,
    capture:()=>({fields:Object.fromEntries([...fieldEls].map(([id,node])=>[id,node.textContent])),photos:[...photoStates].map(([id,p])=>({id,src:p.node.getAttribute("href")===p.original?null:p.node.getAttribute("href"),bg:p.bg&&p.bg.getAttribute("href")!==p.bgOriginal?p.bg.getAttribute("href"):null,scale:p.scale,x:p.x,y:p.y,mode:p.mode,manualScale:p.manualScale,manualX:p.manualX,manualY:p.manualY})),format:controller?.format||"social"}),
    restore:async(data,id,stillCurrent=()=>true)=>{
      if(id!==design.id||!data.fields||!Array.isArray(data.photos)||data.photos.length!==design.photos.length)throw Error("Saved design is unavailable");
      const allowed=s=>s===null||s===transparent||typeof s==="string"&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
      if(design.fields.some(f=>typeof data.fields[f.id]!=="string"||data.fields[f.id].length>160))throw Error("Saved text is invalid");
      const map=new Map(data.photos.map(p=>[p.id,p]));
      if(design.photos.some(({id})=>{const p=map.get(id);return !p||!allowed(p.src)||!allowed(p.bg)||![p.scale,p.x,p.y].every(Number.isFinite)||!validPlacement("default",p.scale,p.x,p.y)||!["default","manual"].includes(p.mode??"default")||!validPlacement("manual",p.manualScale??100,p.manualX??0,p.manualY??0)}))throw Error("Saved photo is invalid");
      // Read saved cutout pixels first; no partial mutation on invalid/resumed file.
      const alphaById=new Map(await Promise.all([...photoStates].map(async([id,p])=>{
        const saved=map.get(id);return [id,saved.src!=null&&hasPhotoAlpha(await decodeImage(saved.src))];
      })));
      if(!stillCurrent())throw Error("Design not restored because the editor or account changed.");
      for(const f of design.fields){fieldEls.get(f.id).textContent=data.fields[f.id];fields.querySelector('[data-rich-field="'+f.id+'"]').value=data.fields[f.id]}
      for(const [id,p] of photoStates){const saved=map.get(id),src=saved.src??p.original;
        const alpha=alphaById.get(id);p.setPhoto(src,saved.bg??p.bgOriginal,alpha);p.scale=saved.scale;p.x=saved.x;p.y=saved.y;p.mode=saved.mode??"default";p.manualScale=saved.manualScale??100;p.manualX=saved.manualX??0;p.manualY=saved.manualY??0;p.syncRanges();applyPhotoTransform(p);
      }
      if(controller)restoreDraftFormat(toolbar,data.format);else pendingDraftFormat=data.format; schedule();
    },
    clear:()=>{replaceDraft();showToast("Previous saved design closed.")}
  });
  window.mdcTrack?.("module_view",{selected_module:design.billingModule,template:design.id});
}
