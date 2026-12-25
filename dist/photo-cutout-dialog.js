import {defaultHD} from "./portrait-hd-models.js?v=1";
import {cutoutPhoto,decodePhoto} from "./photo-cutout-engine.js?v=1";
let active=null;
export function openCutout({file=null,product=false,maxBytes=8000000,apply,label="Photo"}={}){
 if(active){active.focus();return}
 if(typeof HTMLDialogElement==="undefined"){alert("Open AI Background Remover from Photo Tools on this browser.");return}
 const d=document.createElement("dialog");d.className="tpw-cutout-dialog";d.setAttribute("aria-label","AI Background Remover");
 d.innerHTML='<div class="tpw-cutout-head"><div><strong>AI Background Remover</strong><small>Private · Free · On-device</small></div><button type="button" class="tpw-cutout-close" aria-label="Close">✕</button></div><p class="tpw-cutout-copy">Choose a photo, check the result, then apply it. Your original is not overwritten.</p><label class="tpw-cutout-field">Photo<input type="file" accept="image/jpeg,image/png,image/webp"></label><label class="tpw-cutout-field">Quality<select><option value="hd512">Portrait HD · Mobile</option><option value="hd768">Portrait HD · Balanced</option><option value="hd1024">Portrait HD · Maximum</option><option value="product">Product Cutout</option></select></label><div class="tpw-cutout-pair"><figure><figcaption>Before</figcaption><img alt="Original" hidden></figure><figure><figcaption>After</figcaption><img alt="Cutout preview" hidden></figure></div><p class="tpw-cutout-status" role="status" aria-live="polite">Choose a photo.</p><div class="tpw-cutout-actions"><button type="button" data-run disabled>Remove Background</button><button type="button" data-apply disabled>Use This Photo</button><button type="button" data-original disabled>Use Original</button><button type="button" data-cancel>Cancel</button></div>';
 document.body.append(d);active=d;
 const q=s=>d.querySelector(s),picker=q("input"),select=q("select"),run=q("[data-run]"),use=q("[data-apply]"),original=q("[data-original]"),status=q("[role=status]"),images=d.querySelectorAll("img");
 select.value=product?"product":defaultHD();
 let source=null,result=null,urls=[],controller=null,epoch=0,closed=false,applying=false;
 function say(msg,bad=false){status.textContent=msg;status.classList.toggle("bad",bad)}
 function clearResult(){result=null;use.disabled=true;images[1].hidden=true;images[1].removeAttribute("src")}
 function srcImage(im,f){const url=URL.createObjectURL(f);urls.push(url);im.src=url;im.hidden=false}
 function lock(b){picker.disabled=b;select.disabled=b;run.disabled=b||!source;use.disabled=b||!result;original.disabled=b||!source}
 async function choose(f){
  const token=++epoch;clearResult();source=null;images[0].hidden=true;run.disabled=true;original.disabled=true;
  try{await decodePhoto(f);if(closed||token!==epoch)return;source=f;srcImage(images[0],f);say("Ready. First model download can take time.");run.disabled=false;original.disabled=false}
  catch(e){if(!closed&&token===epoch)say(e.message,true)}
 }
 const close=()=>{if(d.open&&!applying)d.close()};
 d.addEventListener("cancel",e=>{if(applying)e.preventDefault()});
 d.addEventListener("close",()=>{closed=true;++epoch;controller?.abort();urls.forEach(url=>URL.revokeObjectURL(url));active=null;d.remove()},{once:true});
 q(".tpw-cutout-close").onclick=close;q("[data-cancel]").onclick=close;
 picker.onchange=()=>{if(picker.files[0])void choose(picker.files[0])};
 select.onchange=()=>{clearResult();if(source)say("Ready. Remove background with the selected quality.")};
 run.onclick=async()=>{
  if(!source||controller)return;const token=++epoch;controller=new AbortController();clearResult();lock(true);
  try{const f=await cutoutPhoto(source,select.value,m=>{if(!closed&&token===epoch)say(m)},controller.signal,maxBytes);if(closed||token!==epoch)return;result=f;srcImage(images[1],result);say("Check the edges. Use This Photo applies the cutout to "+label+".")}
  catch(e){if(!closed&&token===epoch)say(e.message,true)}
  finally{controller=null;if(!closed&&token===epoch)lock(false)}
 };
 async function commit(file){
  if(!file||controller||applying)return;applying=true;lock(true);q(".tpw-cutout-close").disabled=q("[data-cancel]").disabled=true;
  try{await apply(file,source);applying=false;close()}
  catch(e){applying=false;q(".tpw-cutout-close").disabled=q("[data-cancel]").disabled=false;say(e.message||"Could not apply the photo. Original kept.",true);lock(false)}
 }
 use.onclick=()=>void commit(result);original.onclick=()=>void commit(source);
 d.showModal();if(file)void choose(file);
}
