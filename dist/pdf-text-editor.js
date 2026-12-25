// All document processing is local. Edited pages are rasterized into new PDF pages,
// rather than leaving old text underneath an overlay. Not a certified redaction tool.
import {groupText,clamp,fontFamily,replaceText,boundsForText,insidePage} from "./pdf-editor-geometry.js?v=2";
const $=id=>document.getElementById(id),paper=$("editPaper"),canvas=$("editCanvas");
const state={pdf:null,bytes:null,task:null,source:null,base:null,page:1,items:[],skipped:0,mode:"select",patches:{},undo:[],redo:[],selection:null,draft:null,dirty:false,serial:0,docEpoch:0,renderEpoch:0,loading:false,rendering:false,exporting:false,download:null,drag:null,findIndex:-1};
const status=(m,bad=false)=>{$("editorStatus").textContent=m;$("editorStatus").classList.toggle("error",bad)};
const copy=x=>JSON.parse(JSON.stringify(x)),entries=(p=state.page)=>state.patches[p]||[];
const ready=()=>!!(state.pdf&&state.source&&state.base)&&!state.loading&&!state.rendering&&!state.exporting;
function releaseDownloads(){if(state.download)URL.revokeObjectURL(state.download);state.download=null;$("downloadEdited").hidden=true;$("downloadEdited").removeAttribute("href")}
function syncUi(){
 const r=ready(),selected=!!state.draft,busy=state.loading||state.rendering||state.exporting;
 $("editFile").disabled=state.exporting;$("editPage").disabled=!r;$("prevPage").disabled=!r||state.page<=1;$("nextPage").disabled=!r||state.page>=state.pdf?.numPages;
 $("editZoom").disabled=!r;$("showOriginal").disabled=!r;
 for(const id of ["selectMode","addMode","coverMode","findNext","findReplace","cleanSpaces"])$(id).disabled=!r;
 $("editFields").disabled=!r||!selected;$("applyText").disabled=!r||!selected||!state.dirty;
 $("removeText").disabled=!r||!selected;$("restoreText").disabled=!r||state.selection?.kind!=="patch";
 $("cancelEdit").disabled=!r||!selected;$("undoEdit").disabled=!r||!state.undo.length;$("redoEdit").disabled=!r||!state.redo.length;
 $("saveEditedPdf").disabled=!r||state.dirty;$("outputQuality").disabled=busy;
 $("removeText").textContent=state.draft?.type==="add"?"Delete Added Text":state.draft?.type==="cover"?"Remove / Cover":"Remove Text";
 $("restoreText").textContent=state.draft?.sourceItemId!=null?"Restore Original":"Delete Edit";
}
function clearSelection(){state.selection=null;state.draft=null;state.dirty=false;$("editText").value="";syncUi()}
function guardDraft(){if(!state.dirty)return true;status("Apply or Cancel Edit before changing page or selection.",true);return false}
function pageInfo(){if(!state.pdf||!state.base)return;$("editPageInfo").textContent="Page "+state.page+" / "+state.pdf.numPages+" · "+state.items.length+" selectable line(s) · "+entries().length+" applied edit(s)"+(state.skipped?" · "+state.skipped+" rotated/unsupported fragments":"")+(state.items.length?"":" · Scan: use Add Text or Cover Area")}
function history(){state.undo.push(copy(state.patches));if(state.undo.length>35)state.undo.shift();state.redo=[];releaseDownloads()}
function commit(next){history();state.patches=next;state.dirty=false;state.draft=null;pageInfo();status("Edit applied. Export a new PDF when ready.");}
function selectPatch(id){const p=entries().find(p=>p.id===id);if(!p)return;state.selection={kind:"patch",id};state.draft=copy(p);state.dirty=false;setControls(state.draft);drawEdits();syncUi()}
function putPatch(p){const next=copy(state.patches),list=next[state.page]||[];const index=list.findIndex(x=>x.id===p.id);if(index>=0)list[index]=p;else list.push(p);next[state.page]=list;commit(next);selectPatch(p.id)}
function deletePatch(id){const next=copy(state.patches);next[state.page]=(next[state.page]||[]).filter(x=>x.id!==id);commit(next);clearSelection();drawEdits();$("selectionInfo").textContent="Original restored / edit removed."}
function undo(){if(!ready()||!guardDraft()||!state.undo.length)return;state.redo.push(copy(state.patches));state.patches=state.undo.pop();releaseDownloads();clearSelection();drawEdits();pageInfo();status("Undo complete.")}
function redo(){if(!ready()||!guardDraft()||!state.redo.length)return;state.undo.push(copy(state.patches));state.patches=state.redo.pop();releaseDownloads();clearSelection();drawEdits();pageInfo();status("Redo complete.")}
$("undoEdit").onclick=undo;$("redoEdit").onclick=redo;
document.addEventListener("keydown",e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||""))return;if(e.key.toLowerCase()==="z"){e.preventDefault();e.shiftKey?redo():undo()}else if(e.key.toLowerCase()==="y"){e.preventDefault();redo()}});
function setMode(mode,force=false){if(!force&&(!ready()||!guardDraft()))return;state.mode=mode;clearSelection();$("showOriginal").checked=false;for(const k of ["select","add","cover"]){$(k+"Mode").classList.toggle("mode-active",mode===k);$(k+"Mode").setAttribute("aria-pressed",String(mode===k));paper.classList.toggle(k+"-mode",mode===k)}
 $("selectionInfo").textContent=mode==="select"?"Click a text line. Change the text, then Apply Text.":mode==="add"?"Click a point on the PDF, then enter the text.":"Drag a rectangle over the area you want to cover.";drawEdits()}
for(const k of ["select","add","cover"])$(k+"Mode").onclick=()=>setMode(k);
const defaultFormat=()=>({size:12,font:"auto",color:"#111111",bg:"#ffffff",align:"left",bold:false});
function controlFormat(){return {size:Number($("editFontSize").value),font:$("editFont").value,color:$("editColor").value,bg:$("coverColor").value,align:$("editAlign").value,bold:$("editBold").value==="bold"}}
function sampleColors(rect){
 const c=state.source,base=state.base;if(!c||!base)return {bg:"#ffffff",color:"#111111"};const g=c.getContext("2d",{willReadFrequently:true}),sx=c.width/base.width,sy=c.height/base.height;
 const pixel=(x,y)=>Array.from(g.getImageData(clamp(Math.floor(x*sx),0,c.width-1),clamp(Math.floor(y*sy),0,c.height-1),1,1).data).slice(0,3);
 const corners=[];for(let j=0;j<7;j++){const x=rect.x+rect.w*(j+.5)/7;corners.push(pixel(x,rect.y-1.1),pixel(x,rect.y+rect.h+1.1))}
 const median=(a)=>a.sort((a,b)=>a-b)[Math.floor(a.length/2)],bg=[0,1,2].map(i=>median(corners.map(x=>x[i]))),hex=a=>"#"+a.map(x=>x.toString(16).padStart(2,"0")).join("");
 const inside=[];for(let y=1;y<7;y++)for(let x=1;x<27;x++)inside.push(pixel(rect.x+rect.w*x/27,rect.y+rect.h*y/7));
 const diff=p=>p.reduce((sum,v,i)=>sum+Math.abs(v-bg[i]),0);inside.sort((a,b)=>diff(b)-diff(a));const ink=inside.slice(0,Math.max(1,Math.floor(inside.length*.09))),color=[0,1,2].map(i=>median(ink.map(p=>p[i])));
 return {bg:hex(bg),color:diff(color)>50?hex(color):"#111111"};
}
function fromItem(item){
 const colors=sampleColors(item.rect);return {id:++state.serial,type:"replace",sourceItemId:item.id,original:item.text,text:item.text,x:item.x,baseline:item.baseline,boxWidth:Math.max(item.end-item.x,1),coverRects:copy(item.coverRects),sourceFont:item.sourceFont,format:{...defaultFormat(),...colors,size:clamp(item.size,5,96),bold:/bold/i.test(item.sourceFont||"")}};
}
function scrollEdit(){if(innerWidth<901)$("selectionInfo").scrollIntoView({block:"start",behavior:"smooth"})}
function selectItem(item){
 if(!guardDraft())return;const existing=entries().find(p=>p.sourceItemId===item.id);
 if(existing){selectPatch(existing.id);scrollEdit();return}
 state.selection={kind:"item",id:item.id};state.draft=fromItem(item);state.dirty=false;setControls(state.draft);drawEdits();syncUi();scrollEdit();
}
function setControls(p){const f=p.format;$("editText").value=p.text||"";$("editFontSize").value=Math.round(f.size*10)/10;$("editFont").value=f.font;$("editColor").value=f.color;$("coverColor").value=f.bg;$("editAlign").value=f.align;$("editBold").value=f.bold?"bold":"normal";$("editX").value=Math.round(p.x*10)/10;$("editY").value=Math.round(p.baseline*10)/10;hint()}
function fontString(p){const family=/[\u0A00-\u0A7F]/.test(p.text||"")?'"Noto Serif Gurmukhi", '+fontFamily(p.format.font,p.sourceFont):fontFamily(p.format.font,p.sourceFont);return (p.format.bold?"bold ":"")+p.format.size+"px "+family}
const punjabiFonts=Promise.all([document.fonts.load('400 16px "Noto Serif Gurmukhi"',"ਪੰਜਾਬੀ"),document.fonts.load('700 16px "Noto Serif Gurmukhi"',"ਪੰਜਾਬੀ")]).then(()=>drawEdits()).catch(()=>{});
const measureCanvas=document.createElement("canvas"),measure=measureCanvas.getContext("2d");
function textBounds(p){measure.font=fontString(p);return boundsForText(p,s=>measure.measureText(s).width)}
function patchBounds(p){if(p.text)return textBounds(p);const list=p.coverRects||[];if(!list.length)return {x:p.x,y:p.baseline-12,w:12,h:14};const x=Math.min(...list.map(r=>r.x)),y=Math.min(...list.map(r=>r.y));return{x,y,w:Math.max(...list.map(r=>r.x+r.w))-x,h:Math.max(...list.map(r=>r.y+r.h))-y}}
function valid(p){
 if(!Number.isFinite(p.format.size)||p.format.size<5||p.format.size>96)return "Font size must be 5–96 pt.";
 if(!Number.isFinite(p.x)||!Number.isFinite(p.baseline))return "Enter a valid text position.";
 if(p.text.length>1000)return "Maximum 1,000 characters.";
 if(p.type==="add"&&!p.text.trim())return "Enter text to add.";
 if(p.text&&!insidePage(textBounds(p),state.base.width,state.base.height))return "Text extends outside this page. Move it or use shorter text.";
 return "";
}
function hint(){
 const p=state.draft;if(!p)return;const error=valid(p),source=state.selection?.kind==="item"?"Selected original text":state.selection?.kind==="new"?"New text location":"Applied edit selected";
 let overlap=false;if(!error&&p.text){const r=textBounds(p);overlap=state.items.some(i=>i.id!==p.sourceItemId&&r.x<i.rect.x+i.rect.w&&r.x+r.w>i.rect.x&&r.y<i.rect.y+i.rect.h&&r.y+r.h>i.rect.y)}
 $("selectionInfo").textContent=error||source+" · "+Math.round(p.format.size*10)/10+" pt"+(overlap?" · Text may overlap another line. Review carefully.":" · Check preview and apply.");
}
function updateLiveDraft(){
 if(!state.draft||!ready())return;const p=state.draft;p.text=$("editText").value;p.format=controlFormat();p.x=Number($("editX").value);p.baseline=Number($("editY").value);p.type=p.coverRects?.length?(p.text?"replace":"cover"):"add";state.dirty=true;releaseDownloads();hint();drawEdits();syncUi();
}
for(const id of ["editText","editFontSize","editFont","editColor","coverColor","editAlign","editBold","editX","editY"])$(id).addEventListener("input",updateLiveDraft);
document.querySelectorAll("[data-nudge]").forEach(b=>b.onclick=()=>{if(!state.draft)return;const [x,y]=b.dataset.nudge.split(",").map(Number);$("editX").value=Number($("editX").value)+x;$("editY").value=Number($("editY").value)+y;updateLiveDraft()});
$("applyText").onclick=()=>{if(!state.draft||!ready())return;const p=copy(state.draft),error=valid(p);if(error){status(error,true);return}if(p.coverRects?.length&&!p.text)p.type="cover";$("showOriginal").checked=false;putPatch(p)};
$("removeText").onclick=()=>{if(!state.draft||!ready())return;let p=copy(state.draft);if(!p.coverRects?.length){if(state.selection?.kind==="patch")deletePatch(p.id);else{clearSelection();drawEdits()}return}p.text="";p.type="cover";if(!/^#[\da-f]{6}$/i.test(p.format.bg))p.format.bg="#ffffff";$("showOriginal").checked=false;putPatch(p)};
$("restoreText").onclick=()=>{if(state.selection?.kind==="patch"&&ready())deletePatch(state.selection.id)};
$("cancelEdit").onclick=()=>{if(state.selection?.kind==="patch"){selectPatch(state.selection.id);status("Unapplied changes discarded.")}else{clearSelection();drawEdits();$("selectionInfo").textContent="Select text or choose Add Text.";status("Unapplied changes discarded.")}};
function drawPatch(ctx,p,w,h,base){
 ctx.save();ctx.scale(w/base.width,h/base.height);ctx.fillStyle=p.format.bg||"#ffffff";
 for(const r of p.coverRects||[])ctx.fillRect(r.x,r.y,r.w,r.h);
 if(p.text&&p.type!=="cover"&&Number.isFinite(p.format.size)&&p.format.size>=5&&p.format.size<=96&&Number.isFinite(p.x)&&Number.isFinite(p.baseline)){
  ctx.font=fontString(p);ctx.fillStyle=p.format.color;ctx.textBaseline="alphabetic";ctx.textAlign=p.format.align;const bx=p.x+(p.format.align==="center"?p.boxWidth/2:p.format.align==="right"?p.boxWidth:0);
  const lines=p.text.split("\n");for(let i=0;i<lines.length;i++){const baseline=p.baseline+i*p.format.size*1.2;ctx.fillText(lines[i],bx,baseline)}
 }
 ctx.restore()
}
function overlayBox(el,r){let b=state.base;el.style.cssText="left:"+(r.x/b.width*100)+"%;top:"+(r.y/b.height*100)+"%;width:"+(Math.max(.1,r.w)/b.width*100)+"%;height:"+(Math.max(.1,r.h)/b.height*100)+"%"}
function drawEdits(){
 if(!state.source||!state.base)return;const ctx=canvas.getContext("2d");ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(state.source,0,0,canvas.width,canvas.height);
 const original=$("showOriginal").checked,hit=$("editHitLayer"),ann=$("editAnnotations");hit.replaceChildren();ann.replaceChildren();
 if(original)return;
 const list=entries();for(const p of list){if(state.dirty&&state.selection?.kind==="patch"&&state.selection.id===p.id)continue;drawPatch(ctx,p,canvas.width,canvas.height,state.base)}
 if(state.dirty&&state.draft)drawPatch(ctx,state.draft,canvas.width,canvas.height,state.base);
 if(state.mode==="select"){for(const item of state.items){const el=document.createElement("button");el.type="button";el.className="pdf-edit-hit";el.title=item.text;el.setAttribute("aria-label","Edit: "+item.text.slice(0,90));overlayBox(el,item.rect);if(state.selection?.kind==="item"&&state.selection.id===item.id)el.classList.add("selected");el.onclick=()=>selectItem(item);hit.append(el)}}
 for(const p of list){const current=state.selection?.kind==="patch"&&state.selection.id===p.id,display=current&&state.dirty?state.draft:p,el=document.createElement("button");el.type="button";el.className="pdf-edit-annotation"+(current?" selected":"");el.setAttribute("aria-label","Edit applied text: "+(display.text||"covered area").slice(0,80));overlayBox(el,patchBounds(display));if(state.mode==="select"){el.style.pointerEvents="auto";el.onclick=()=>{if(guardDraft()){selectPatch(p.id);scrollEdit()}}}else el.tabIndex=-1;ann.append(el)}
 if(state.selection?.kind==="new"&&state.draft){const el=document.createElement("div");el.className="pdf-edit-annotation selected";overlayBox(el,patchBounds(state.draft));ann.append(el)}
}
function resizePaper(){if(!state.base)return;const viewport=$("pdfEditorViewport"),scale=$("editZoom").value==="fit"?Math.max(.1,(viewport.clientWidth-24)/state.base.width):Number($("editZoom").value);paper.style.width=Math.round(state.base.width*scale)+"px";paper.style.height=Math.round(state.base.height*scale)+"px"}
new ResizeObserver(resizePaper).observe($("pdfEditorViewport"));$("editZoom").onchange=resizePaper;$("showOriginal").onchange=drawEdits;
function pointer(e){const r=paper.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/r.width*state.base.width,0,state.base.width),y:clamp((e.clientY-r.top)/r.height*state.base.height,0,state.base.height)}}
paper.addEventListener("pointerdown",e=>{if(!ready()||$("showOriginal").checked||state.mode==="select"||!guardDraft())return;e.preventDefault();const p=pointer(e);
 if(state.mode==="add"){const format=defaultFormat();state.selection={kind:"new",id:++state.serial};state.draft={id:state.selection.id,type:"add",original:"",text:"",x:p.x,baseline:Math.min(state.base.height-4,p.y+format.size*.85),boxWidth:Math.min(180,state.base.width-p.x),coverRects:[],sourceFont:"Arial",format};state.dirty=false;setControls(state.draft);drawEdits();syncUi();$("editText").focus({preventScroll:true});if(innerWidth<901)$("editText").scrollIntoView({block:"center",behavior:"smooth"});return}
 state.drag={id:e.pointerId,start:p};paper.setPointerCapture(e.pointerId);$("dragPreview").hidden=false;overlayBox($("dragPreview"),{x:p.x,y:p.y,w:.1,h:.1});
});
const dragRect=(a,b)=>({x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y)});
paper.addEventListener("pointermove",e=>{if(state.drag?.id===e.pointerId)overlayBox($("dragPreview"),dragRect(state.drag.start,pointer(e)))});
paper.addEventListener("pointerup",e=>{if(state.drag?.id!==e.pointerId)return;const r=dragRect(state.drag.start,pointer(e));state.drag=null;$("dragPreview").hidden=true;if(r.w<2||r.h<2){status("Drag a slightly larger area.",true);return}const colors=sampleColors(r);putPatch({id:++state.serial,type:"cover",text:"",original:"",x:r.x,baseline:r.y+12,boxWidth:r.w,coverRects:[r],sourceFont:"Arial",format:{...defaultFormat(),...colors}})});
paper.addEventListener("pointercancel",()=>{state.drag=null;$("dragPreview").hidden=true});
async function openDocument(){
 const file=$("editFile").files?.[0];if(!file)return;const epoch=++state.docEpoch;++state.renderEpoch;
 state.loading=true;state.rendering=false;releaseDownloads();clearSelection();state.pdf=state.source=state.base=state.bytes=null;state.items=[];state.patches={};state.undo=[];state.redo=[];paper.hidden=true;$("editPlaceholder").hidden=false;$("showOriginal").checked=false;$("fileName").textContent=file.name;$("editPageInfo").textContent="Opening a new PDF…";syncUi();
 const previous=state.task;state.task=null;if($("pdfPasswordDialog").open)$("pdfPasswordDialog").close("cancel");if(previous)try{await previous.destroy()}catch{}
 try{
  if(!file.size||file.size>25*1048576||!(file.type==="application/pdf"||/\.pdf$/i.test(file.name)))throw Error("Choose a PDF under 25 MB.");
  if(!window.pdfjsLib)throw Error("PDF renderer unavailable. Check your internet connection.");
  const bytes=await file.arrayBuffer();if(epoch!==state.docEpoch)return;const lib=window.pdfjsLib;lib.GlobalWorkerOptions.workerSrc="https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
  const task=lib.getDocument({data:new Uint8Array(bytes.slice(0)),isEvalSupported:false,enableScripting:false,useSystemFonts:true,standardFontDataUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/standard_fonts/"});state.task=task;
  task.onPassword=(accept,reason)=>{
   if(epoch!==state.docEpoch){task.destroy();return}
   const dialog=$("pdfPasswordDialog"),field=$("pdfPassword");field.value="";dialog.returnValue="";
   $("pdfPasswordInfo").textContent=reason===lib.PasswordResponses.INCORRECT_PASSWORD?"Incorrect password. Try again.":"Enter the password for your authorized PDF. It stays on this device.";
   dialog.onclose=()=>{const value=field.value;field.value="";if(dialog.returnValue!=="open"||epoch!==state.docEpoch){task.destroy().catch(()=>{});return}accept(value)};
   if(!dialog.open)dialog.showModal();field.focus();
  };
  const doc=await task.promise;if(epoch!==state.docEpoch)return;if(doc.numPages>40){task.destroy();throw Error("Maximum 40 pages. Choose a smaller PDF.")}
  state.pdf=doc;state.bytes=bytes;state.page=1;$("editPage").replaceChildren();for(let n=1;n<=doc.numPages;n++){const o=document.createElement("option");o.value=n;o.textContent="Page "+n;$("editPage").append(o)}
  state.loading=false;await renderPage();if(epoch===state.docEpoch){setMode("select",true);status(doc.numPages+" page PDF loaded. Original remains unchanged.")}
 }catch(e){if(epoch===state.docEpoch){state.pdf=state.bytes=state.source=state.base=null;paper.hidden=true;$("editPlaceholder").hidden=false;status(e.message||"Could not open PDF.",true)}}
 finally{if(epoch===state.docEpoch){state.loading=false;syncUi()}}
}
$("editFile").onchange=()=>void openDocument();
async function renderPage(){
 if(!state.pdf)return;const epoch=++state.renderEpoch,doc=state.pdf,n=state.page;state.rendering=true;state.source=null;clearSelection();paper.hidden=true;$("editPlaceholder").hidden=false;syncUi();
 try{const page=await doc.getPage(n),base=page.getViewport({scale:1}),scale=Math.min(2,Math.sqrt(8500000/(base.width*base.height)));if(scale<.5)throw Error("Page is too large for preview.");
  const v=page.getViewport({scale}),source=document.createElement("canvas");source.width=Math.ceil(v.width);source.height=Math.ceil(v.height);await page.render({canvasContext:source.getContext("2d",{willReadFrequently:true}),viewport:v}).promise;
  const content=await page.getTextContent({disableNormalization:true});if(epoch!==state.renderEpoch||doc!==state.pdf)return;
  const result=groupText(content.items,content.styles||{},base,window.pdfjsLib.Util.transform);state.items=result.items;state.skipped=result.skipped;state.base=base;state.source=source;canvas.width=source.width;canvas.height=source.height;paper.hidden=false;$("editPlaceholder").hidden=true;resizePaper();drawEdits();pageInfo();$("selectionInfo").textContent=state.items.length?"Click text to edit it.":"Scanned or unsupported text: use Add Text or Cover Area.";
 }catch(e){if(epoch===state.renderEpoch){state.source=null;state.base=null;paper.hidden=true;status(e.message||"Could not render this page.",true)}}
 finally{if(epoch===state.renderEpoch){state.rendering=false;syncUi()}}
}
function goPage(n){if(!ready()||!guardDraft()){$("editPage").value=state.page;return}if(n<1||n>state.pdf.numPages||n===state.page)return;state.page=n;$("editPage").value=n;state.findIndex=-1;setMode("select",true);void renderPage()}
$("editPage").onchange=()=>goPage(Number($("editPage").value));$("prevPage").onclick=()=>goPage(state.page-1);$("nextPage").onclick=()=>goPage(state.page+1);
function editableRows(){const list=entries(),rows=state.items.map(i=>{const p=list.find(x=>x.sourceItemId===i.id);return {item:i,patch:p,text:p?p.text:i.text}});for(const p of list.filter(x=>x.sourceItemId==null&&x.text))rows.push({patch:p,text:p.text});return rows}
// PDF.js may normalize repeated whitespace into one space. For a plain,
 // compatible text line, detect an unusually wide actual gap in its raster
 // preview. Do not join columns or clean mixed/complex artwork automatically.
function visualWideSpace(item){
 if(!state.source||!state.base||!item.text.includes(" ")||item.coverRects.length<1)return false;
 const c=state.source,r=item.rect,scale=c.width/state.base.width,g=c.getContext("2d",{willReadFrequently:true});
 const x=Math.max(0,Math.floor(r.x*scale)),y=Math.max(0,Math.floor(r.y*scale)),w=Math.min(c.width-x,Math.ceil(r.w*scale)),h=Math.min(c.height-y,Math.ceil(r.h*scale));
 if(w<5||h<3)return false;
 const color=sampleColors(r).bg.slice(1).match(/../g).map(v=>parseInt(v,16)),data=g.getImageData(x,y,w,h).data;
 let last=-1,seen=false;
 for(let j=0;j<w;j++){let occupied=false;for(let i=0;i<h;i++){const k=(i*w+j)*4;if(Math.abs(data[k]-color[0])+Math.abs(data[k+1]-color[1])+Math.abs(data[k+2]-color[2])>100){occupied=true;break}}
  if(occupied){if(seen){const gap=(j-last-1)/scale;if(gap>=item.size*.72&&gap<=item.size*1.6)return true}seen=true;last=j}
 }
 return false;
}
function searchRows(clean=false){
 if(!ready()||!guardDraft())return;const needle=$("findText").value;if(!clean&&!needle){status("Enter text to find.",true);return}
 const replace=$("replaceText").value,caseSensitive=$("matchCase").checked,rows=editableRows(),next=copy(state.patches),list=next[state.page]||[];let matches=0,changed=0,skipped=0;
 for(const row of rows){const found=clean?{text:row.text.replace(/ {2,}/g," "),count:(row.text.match(/ {2,}/g)||[]).length,visual:!row.patch&&!!row.item&&visualWideSpace(row.item)}:replaceText(row.text,needle,replace,caseSensitive);if(!found.count&&!found.visual)continue;matches+=found.count||1;if(found.text===row.text&&!found.visual)continue;
  const p=row.patch?copy(row.patch):fromItem(row.item);p.text=found.text;p.type=p.coverRects?.length?(p.text?"replace":"cover"):"add";
  if(p.type==="add"&&!p.text){const k=list.findIndex(x=>x.id===p.id);if(k>=0)list.splice(k,1);changed++;continue}
  if(valid(p)){skipped++;continue}const k=list.findIndex(x=>x.id===p.id);if(k>=0)list[k]=p;else list.push(p);changed++;
 }
 if(changed){next[state.page]=list;commit(next);clearSelection();$("showOriginal").checked=false;drawEdits()}
 $("findInfo").textContent=matches+" match(es) · "+changed+" changed line(s)"+(skipped?" · "+skipped+" skipped (text would overflow or is too long)":"");status(changed?"Replacements applied. Review preview.":matches?"No safe changes to apply.":clean?"No extra spaces detected in extracted PDF text. Use Edit Text for visual spacing.":"No matching editable text on current page.",!changed);
}
$("findReplace").onclick=()=>searchRows(false);$("cleanSpaces").onclick=()=>searchRows(true);
$("findNext").onclick=()=>{if(!ready()||!guardDraft())return;const q=$("findText").value;if(!q){status("Enter text to find.",true);return}const matches=editableRows().filter(r=>replaceText(r.text,q,"",$("matchCase").checked).count>0);if(!matches.length){$("findInfo").textContent="No matching editable text.";return}state.findIndex=(state.findIndex+1)%matches.length;const r=matches[state.findIndex];setMode("select",true);$("showOriginal").checked=false;if(r.patch)selectPatch(r.patch.id);else selectItem(r.item);$("findInfo").textContent="Match "+(state.findIndex+1)+" of "+matches.length;const target=paper.querySelector(".selected");target?.scrollIntoView({block:"nearest",inline:"nearest"})};
$("findText").oninput=()=>{state.findIndex=-1};$("matchCase").onchange=()=>{state.findIndex=-1};
$("outputQuality").onchange=releaseDownloads;
$("reviewPreview").onclick=()=>$("pdfEditorViewport").scrollIntoView({block:"center",behavior:"smooth"});
const canvasBlob=c=>new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error("Image export failed")),"image/png"));
async function exportEdited(){
 if(!state.pdf||!state.bytes||state.dirty)throw Error("Apply or cancel the current edit first.");const lib=window.PDFLib;if(!lib)throw Error("PDF export engine unavailable.");
 let original;try{original=await lib.PDFDocument.load(state.bytes.slice(0),{ignoreEncryption:false})}catch{throw Error("Export requires an authorized unencrypted PDF copy.")}
 await punjabiFonts;const dest=await lib.PDFDocument.create(),dpi=Number($("outputQuality").value),total=state.pdf.numPages;let modified=0;
 for(let n=1;n<=total;n++){
  if(!entries(n).length){const [copied]=await dest.copyPages(original,[n-1]);dest.addPage(copied);continue}
  modified++;const page=await state.pdf.getPage(n),base=page.getViewport({scale:1}),scale=Math.min(dpi/72,Math.sqrt(24000000/(base.width*base.height)));if(scale<1)throw Error("Edited page is too large to export safely.");
  const v=page.getViewport({scale}),c=document.createElement("canvas");c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);await page.render({canvasContext:c.getContext("2d"),viewport:v}).promise;
  for(const p of entries(n))drawPatch(c.getContext("2d"),p,c.width,c.height,base);
  const embed=await dest.embedPng(new Uint8Array(await (await canvasBlob(c)).arrayBuffer())),out=dest.addPage([base.width,base.height]);out.drawImage(embed,{x:0,y:0,width:base.width,height:base.height});c.width=c.height=0;status("Exporting page "+n+" / "+total+" locally…");
 }
 return {blob:new Blob([await dest.save()],{type:"application/pdf"}),modified};
}
$("saveEditedPdf").onclick=async()=>{if(!ready()||state.dirty)return;state.exporting=true;releaseDownloads();syncUi();status("Preparing a new PDF…");try{const out=await exportEdited();state.download=URL.createObjectURL(out.blob);const a=$("downloadEdited");a.href=state.download;a.download=$("fileName").textContent.replace(/\.pdf$/i,"")+"-edited.pdf";a.hidden=false;status("Ready: "+out.modified+" edited page(s) flattened. Download and review the new PDF.");}catch(e){status(e.message||"PDF export failed.",true)}finally{state.exporting=false;syncUi()}};
window.addEventListener("pagehide",()=>{releaseDownloads();state.task?.destroy().catch(()=>{})});
setMode("select",true);syncUi();
