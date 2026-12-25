import {HD_MODELS,defaultHD} from "./portrait-hd-models.js?v=1";
import {preparePhoto,PHOTO_ACCEPT} from "./photo-input-prep.js?v=1";
import {hdInput,requestMask} from "./photo-cutout-engine.js?v=2";
import {targetSize,encodeLargePng} from "./cutout-png.js?v=1";
import {processingProgress,progressPhase,friendlyProcessingError} from "./photo-processing-progress.js?v=1";
const $=id=>document.getElementById(id);
const progress=processingProgress($("status"));
const state={original:null,source:null,mask:null,modified:false,busy:false,name:"photo",strokes:[],stroke:null,download:null,display:null,background:null};
const read=id=>$(id).value;
$("model").value=defaultHD();$("photo").accept=PHOTO_ACCEPT;$("backFile").accept=PHOTO_ACCEPT;
function flag(text,bad=false){$("status").textContent=text;$("status").classList.toggle("error",bad);}
function lock(b){
 state.busy=b;
 for(const id of ["photo","model","resolution","background","color","backFile","brush","radius","undo","square"])$(id).disabled=b;
 $("cut").disabled=b||!state.source;$("ai").disabled=b||!state.source;$("export").disabled=b||!state.source;
}
function clearDownload(){
 if(state.download)URL.revokeObjectURL(state.download);
 state.download=null;$("save").hidden=true;$("save").removeAttribute("href");
}
function canvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c;}
function context(c){const ctx=c.getContext("2d",{willReadFrequently:true});if(!ctx)throw Error("This device cannot allocate the image preview.");return ctx;}
function fromPixels(w,h,rgba){const c=canvas(w,h);context(c).putImageData(new ImageData(rgba,w,h),0,0);return c;}
async function load(file){
 const p=await preparePhoto(file,{maxEdge:10000,maxPixels:24_000_000,maxBytes:20*1024*1024,resizeEdge:4096,resizePixels:12_000_000,onStatus:flag});
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(p.file),im=new Image();
  im.onload=()=>resolve({im,url,w:im.naturalWidth,h:im.naturalHeight,optimized:p.optimized});
  im.onerror=()=>{URL.revokeObjectURL(url);reject(Error("This prepared photo could not be opened."));};im.src=url;
 });
}
function input(mode){
 const {source:s}=state;
 if(HD_MODELS[mode])return hdInput(s.im,mode);
 if(mode==="sr"&&(Math.max(s.w,s.h)>384||Math.min(s.w,s.h)<8))throw Error("For AI 2×, choose a photo between 8 and 384 px per side. 4K/16K export still works without AI 2×.");
 const w=mode==="sr"?Math.ceil(s.w/8)*8:512,h=mode==="sr"?Math.ceil(s.h/8)*8:512;
 // Letterbox portrait inference to preserve face proportions. General model uses a square input.
 const ratio=mode==="portrait"?Math.min(w/s.w,h/s.h):1;
 const rw=mode==="portrait"?Math.max(1,Math.round(s.w*ratio)):mode==="sr"?s.w:w;
 const rh=mode==="portrait"?Math.max(1,Math.round(s.h*ratio)):mode==="sr"?s.h:h;
 const x=mode==="portrait"?Math.floor((w-rw)/2):0,y=mode==="portrait"?Math.floor((h-rh)/2):0;
 const c=canvas(w,h),ctx=context(c);
 ctx.fillStyle=mode==="portrait"?"#808080":"#fff";ctx.fillRect(0,0,w,h);ctx.drawImage(s.im,x,y,rw,rh);
 if(mode==="sr"){
  if(w>rw)ctx.drawImage(c,rw-1,0,1,rh,rw,0,w-rw,rh);
  if(h>rh)ctx.drawImage(c,0,rh-1,w,1,0,rh,w,h-rh);
 }
 return {w,h,x,y,rw,rh,rgba:ctx.getImageData(0,0,w,h).data};
}
function reportProgress(message,n){const step=progressPhase(message,n);progress.step(step.value,step.label)}
function predict(mode,obj){
 if(HD_MODELS[mode])return requestMask(mode,obj,reportProgress);
 return new Promise((resolve,reject)=>{
  const worker=new Worker("./cutout-worker.js?v=2");
  const end=(fn,arg)=>{clearTimeout(timer);worker.terminate();fn(arg);};
  const timer=setTimeout(()=>end(reject,Error("AI processing took too long. Try the smaller Portrait model or export without AI.")),180000);
  worker.onerror=()=>end(reject,Error("The AI engine did not load. Try reloading the page or use export without AI."));
  worker.onmessage=({data})=>{
   if(data.status)reportProgress(data.status,data.progress);
   else if(data.error)end(reject,Error(data.error));
   else if(data.result)end(resolve,data);
  };
  worker.postMessage({mode,width:obj.w,height:obj.h,rgba:obj.rgba},[obj.rgba.buffer]);
 });
}
function dimensions(){return targetSize(state.source.w,state.source.h,Number(read("resolution")),$("square").checked);}
function cover(ctx,img,w,h,x,y){
 const r=Math.max(w/img.w,h/img.h),iw=img.w*r,ih=img.h*r;
 ctx.drawImage(img.im,(w-iw)/2-x,(h-ih)/2-y,iw,ih);
}
function brushMask(){
 if(!state.mask)return null;
 const m=canvas(state.mask.width,state.mask.height),ctx=context(m);
 ctx.drawImage(state.mask,0,0);
 for(const stroke of [...state.strokes,...(state.stroke?[state.stroke]:[])]){
  ctx.globalCompositeOperation=stroke.mode==="erase"?"destination-out":"source-over";
  ctx.strokeStyle="white";ctx.fillStyle="white";ctx.lineWidth=stroke.radius*Math.max(m.width,m.height);
  ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();
  const [x,y]=stroke.points[0];ctx.moveTo(x*m.width,y*m.height);
  for(const [a,b] of stroke.points)ctx.lineTo(a*m.width,b*m.height);
  ctx.stroke();ctx.beginPath();ctx.arc(x*m.width,y*m.height,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();
 }
 return m;
}
function paint(ctx,c,d,x,y,mask){
 ctx.clearRect(0,0,c.width,c.height);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
 ctx.globalCompositeOperation="source-over";
 ctx.drawImage(state.source.im,d.dx-x,d.dy-y,d.photoWidth,d.photoHeight);
 if(mask){
  ctx.globalCompositeOperation="destination-in";ctx.drawImage(mask,d.dx-x,d.dy-y,d.photoWidth,d.photoHeight);
 }
 ctx.globalCompositeOperation="destination-over";
 if(read("background")==="solid"){ctx.fillStyle=read("color");ctx.fillRect(0,0,c.width,c.height);}
 else if(read("background")==="image"&&state.background)cover(ctx,state.background,d.width,d.height,x,y);
 ctx.globalCompositeOperation="source-over";
}
function render(){
 if(!state.source)return;
 const d=dimensions();$("size").textContent=`Output: ${d.width.toLocaleString()} × ${d.height.toLocaleString()} px · PNG`;
 const p=$("preview"),r=Math.min(1,800/Math.max(d.width,d.height));
 p.width=Math.max(1,Math.round(d.width*r));p.height=Math.max(1,Math.round(d.height*r));
 const prev={width:p.width,height:p.height,photoWidth:Math.max(1,Math.round(d.photoWidth*r)),photoHeight:Math.max(1,Math.round(d.photoHeight*r)),dx:Math.round(d.dx*r),dy:Math.round(d.dy*r)};
 state.display=prev;paint(context(p),p,prev,0,0,brushMask());
 p.classList.toggle("paint",Boolean(state.mask&&read("brush")));
}
$("photo").onchange=async e=>{
 const f=e.target.files?.[0];if(!f||state.busy)return;
 progress.reset();clearDownload();lock(true);
 try{
  const photo=await load(f);
  clearDownload();if(state.original?.url)URL.revokeObjectURL(state.original.url);
  state.original=photo;state.source=photo;$("resolution").querySelector('option[value="0"]').textContent=photo.optimized?"Prepared photo dimensions":"Original dimensions";state.name=f.name.replace(/\.[^.]+$/,"").replace(/[^\p{L}\p{N}_. -]/gu,"_").slice(0,70)||"photo";
  state.mask=null;state.strokes=[];state.stroke=null;$("refine").hidden=true;
  $("original").src=photo.url;$("original").hidden=false;
  render();flag(photo.optimized?("Photo optimized automatically to "+photo.w+" × "+photo.h+" px. Original file unchanged."): "Photo ready. Edit it or choose an export size.");
 }catch(err){flag(err.message+(state.source?" Previous photo kept.":""),true);}
 finally{lock(false);e.target.value="";}
};
$("cut").onclick=async()=>{
 lock(true);clearDownload();progress.start();flag("Please keep this page open.");
 try{
  const mode=read("model"),obj=input(mode),r=await predict(mode,obj),full=fromPixels(r.width,r.height,r.result);
  const m=canvas(obj.rw,obj.rh),c=context(m);c.drawImage(full,obj.x,obj.y,obj.rw,obj.rh,0,0,obj.rw,obj.rh);
  progress.step(94,"Finishing photo…");state.mask=m;state.strokes=[];state.stroke=null;$("refine").hidden=false;
  render();progress.complete();flag("Cutout ready. Check the edges before exporting.");
 }catch(e){progress.reset();flag(friendlyProcessingError(e.message),true);}finally{lock(false);}
};
$("ai").onclick=async()=>{
 lock(true);clearDownload();progress.start();flag("Please keep this page open.");
 try{
  const obj=input("sr"),r=await predict("sr",obj),image=fromPixels(r.width,r.height,r.result);
  const width=obj.rw*2,height=obj.rh*2,up=canvas(width,height),ctx=context(up);
  ctx.drawImage(image,0,0);ctx.globalCompositeOperation="destination-in";
  ctx.drawImage(state.source.im,0,0,width,height);
  state.source={im:up,w:width,h:height};state.mask=null;state.strokes=[];$("refine").hidden=true;
  progress.step(94,"Finishing photo…");render();progress.complete();flag(`AI 2× ready: ${width} × ${height} px. Larger export settings resize this result.`);
 }catch(e){progress.reset();flag(friendlyProcessingError(e.message),true);}finally{lock(false);}
};
for(const id of ["resolution","background","color","brush","square"]){
 $(id).onchange=()=>{
  progress.reset();$("colorRow").hidden=read("background")!=="solid";$("imageRow").hidden=read("background")!=="image";
  clearDownload();if(state.source)render();
 };
}
$("backFile").onchange=async e=>{
 try{const f=e.target.files?.[0];if(!f)return;
  const background=await load(f);if(state.background?.url)URL.revokeObjectURL(state.background.url);
  state.background=background;clearDownload();if(state.source)render();}
 catch(err){flag(err.message,true);}
};
$("undo").onclick=()=>{state.strokes.pop();clearDownload();render();};
function relative(e){
 const box=$("preview").getBoundingClientRect(),p=$("preview"),d=state.display;
 if(!d||!box.width||!box.height)return null;
 const x=((e.clientX-box.left)*p.width/box.width-d.dx)/d.photoWidth;
 const y=((e.clientY-box.top)*p.height/box.height-d.dy)/d.photoHeight;
 return x>=0&&x<=1&&y>=0&&y<=1?[x,y]:null;
}
$("preview").onpointerdown=e=>{
 if(state.busy||!state.mask||!read("brush")||state.strokes.length>=60)return;
 const at=relative(e);if(!at)return;
 clearDownload();$("preview").setPointerCapture(e.pointerId);
 state.stroke={mode:read("brush"),radius:Number(read("radius"))/620,points:[at]};render();
};
let frame=0;
$("preview").onpointermove=e=>{
 if(!state.stroke||state.stroke.points.length>=240)return;
 const at=relative(e);if(!at)return;state.stroke.points.push(at);
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;render();});
};
for(const type of ["pointerup","pointercancel"]){
 $("preview").addEventListener(type,()=>{if(state.stroke){state.strokes.push(state.stroke);state.stroke=null;render();}});
}
function formatPng(c){return new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error("This device could not prepare the PNG.")),"image/png"));}
$("export").onclick=async()=>{
 if(!state.source||state.busy)return;
 progress.reset();lock(true);clearDownload();
 try{
  if(read("background")==="image"&&!state.background)throw Error("Choose a background photo first.");
  const d=dimensions(),mask=brushMask();flag("Preparing PNG…");
  let blob;
  if(d.width<=4096&&d.height<=4096&&d.width*d.height<=12_000_000){
   const c=canvas(d.width,d.height);paint(context(c),c,d,0,0,mask);blob=await formatPng(c);
  }else{
   const tile=canvas(1024,1),ctx=context(tile);
   blob=await encodeLargePng(d.width,d.height,(y,h)=>{
    const stripe=new Uint8Array(d.width*h*4);
    if(tile.height!==h)tile.height=h;
    for(let x=0;x<d.width;x+=1024){
     const w=Math.min(1024,d.width-x);
     paint(ctx,tile,d,x,y,mask);
     const bytes=ctx.getImageData(0,0,w,h).data;
     for(let row=0;row<h;row++)stripe.set(bytes.subarray(row*w*4,(row+1)*w*4),(row*d.width+x)*4);
    }
    return stripe;
   },{onProgress:f=>flag(`Preparing large PNG… ${Math.round(f*100)}%`)});
  }
  state.download=URL.createObjectURL(blob);
  const save=$("save");save.href=state.download;save.download=`${state.name}-${d.width}x${d.height}.png`;save.hidden=false;
  flag("PNG ready. Tap Save PNG.");
 }catch(err){flag(err.message,true);}finally{lock(false);}
};
