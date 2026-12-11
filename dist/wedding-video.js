import {samples,sampleBanks,schedule,duration,sceneAt,checkCopy,render,loadArt} from "./wedding-scenes.js?v=13";
import {styles,traditionFor,traditionLabels,designThumb,hdPrice} from "./wedding-collection.js?v=7";
const $=id=>document.getElementById(id);
const canvas=$("preview"), c=canvas.getContext("2d");
const keys=Object.keys(samples.pa);
let style=Object.hasOwn(styles,new URLSearchParams(location.search).get("style"))?new URLSearchParams(location.search).get("style"):"phulkari";
for(const [id,preset] of Object.entries(styles)){
 const button=document.createElement("button");button.type="button";button.dataset.style=id;
 button.setAttribute("aria-pressed",String(style===id));
 const art=designThumb(preset);
 const label=document.createElement("strong");label.textContent=preset.title;
 const pa=document.createElement("small");pa.lang="pa";pa.textContent=preset.pa;
 const price=document.createElement("small");price.className="style-price";price.textContent=hdPrice(preset)+" HD";button.append(art,label,pa,price);$("collection").append(button);
 button.onclick=async()=>{
  if(rendering||style===id)return;
  stop();clearDownload();
  const previous=traditionFor(style);if(previous!==traditionFor(id)){snapshots.set(previous,snapshot());}
  style=id;t=0;if(previous!==traditionFor(id)){restoreCategory();refreshPhotoControls();}setupLabels();
  for(const el of $("collection").querySelectorAll("button"))el.setAttribute("aria-pressed",String(el.dataset.style===id));
  canvas.dataset.styleReady="loading";update(read());
  try{await loadArt(id);if(style===id&&!rendering){canvas.dataset.styleReady=id;report("Design ready. Edit your details or play the preview.");update(read());}}
  catch(e){if(style===id){canvas.dataset.styleReady="error";report(e.message||"Could not load this design.");}}
 };
}

const photographs={},photoEpoch={},photoBusy=new Set();
const photoSet=family=>photographs[family]??=(Object.create(null));
let t=0,active=false,frame=0,stamp=null,rendering=false,download=null;
const read=()=>({style,photos:{...photoSet(traditionFor(style))},opening:$("opening").value,language:$("language").value,jaggo:$("jaggo").checked,reception:$("reception").checked,...Object.fromEntries(keys.map(k=>[k,$(k).value]))});
const allowPhotos=()=>true;
const bank=()=>sampleBanks[traditionFor(style)];
const snapshots=new Map();
const snapshot=()=>({fields:Object.fromEntries(keys.map(k=>[k,$(k).value])),language:$("language").value,jaggo:$("jaggo").checked,reception:$("reception").checked,opening:$("opening").value});
function restoreCategory(){
 const family=traditionFor(style),prev=snapshots.get(family);
 $("language").value=prev?.language??(family==="sikh"?"pa":"en");
 $("jaggo").checked=prev?.jaggo??(family==="sikh"||family==="hindu");$("reception").checked=prev?.reception??true;
 $("opening").value=prev?.opening??"auto";
 if(prev){for(const k of keys)$(k).value=prev.fields[k];}else seed($("language").value);
}
function setupLabels(){
 const m=traditionLabels[traditionFor(style)];
 $("selectedTemplate").textContent=styles[style].title+" · "+hdPrice(styles[style])+" HD";
 $("scenePhotos").hidden=!allowPhotos(style);
 $("thankLineWrap").hidden=style!=="gulzar"&&style!=="lotus";
 $("familyLines").hidden=style!=="lotus";
 $("ceremonyLegend").textContent=m.main;
 $("preWeddingLegend").textContent="Include "+m.pre;
 $("postWeddingLegend").textContent="Include "+m.post;
 $("ceremonyHeading").textContent=m.main+" heading";
 $("preWeddingHeading").textContent=m.pre+" heading";
 $("postWeddingHeading").textContent=m.post+" heading";
 $("videoOrder").href="design-quote.html?service=wedding-video&style="+encodeURIComponent(style);
}
function showPhotoStage(stage){
 const state=read(), chapters=schedule(state), index=chapters.findIndex(ch=>ch.id===stage);
 if(!allowPhotos(style)||index<0)return;
 t=chapters.slice(0,index).reduce((a,b)=>a+b.d,0)+.62;update(state);
}
function refreshPhotoControls(){
 const family=traditionFor(style),active=photoSet(family);
 for(const f of document.querySelectorAll("[data-photo-stage]")){
  const scene=f.dataset.photoStage,key=family+":"+scene;
  f.value="";document.querySelector(`[data-photo-reset="${scene}"]`).hidden=!active[scene]&&!photoBusy.has(key);
  $("photo-"+scene+"-status").textContent=photoBusy.has(key)?"Reading photo…":active[scene]?"Your photo is used for this scene.":"";
 }
}
for(const field of document.querySelectorAll("[data-photo-stage]")){
 const stage=field.dataset.photoStage,info=$("photo-"+stage+"-status"),reset=document.querySelector(`[data-photo-reset="${stage}"]`);
 reset.onclick=()=>{
  if(rendering)return;
  const family=traditionFor(style),key=family+":"+stage;
  photoEpoch[key]=(photoEpoch[key]??0)+1;
  delete photoSet(family)[stage];photoBusy.delete(key);refreshPhotoControls();
  stop();clearDownload();showPhotoStage(stage);
 };
 field.addEventListener("change",async()=>{
  if(rendering||!field.files?.[0])return;
  const family=traditionFor(style),key=family+":"+stage,file=field.files[0],version=photoEpoch[key]=(photoEpoch[key]??0)+1;
  stop();clearDownload();photoBusy.add(key);reset.hidden=false;info.textContent="Reading photo…";
  let url,failure;
  try{
   if(file.size>8_000_000||!file.size)throw Error("Choose a photo under 8 MB.");
   if(!/image\/(jpeg|png|webp)$/i.test(file.type)&&!(!file.type&&/\.(jpe?g|png|webp)$/i.test(file.name)))throw Error("Use a JPG, PNG or WebP photo.");
   url=URL.createObjectURL(file);const img=new Image();img.src=url;await img.decode();
   if(photoEpoch[key]!==version)return;
   if(!img.naturalWidth||img.naturalWidth*img.naturalHeight>36_000_000)throw Error("Choose a smaller photo.");
   photoSet(family)[stage]=img;
  }catch(e){
   if(photoEpoch[key]!==version)return;
   delete photoSet(family)[stage];failure=e.name==="EncodingError"?"Could not read this photo. Default artwork is used.":e.message+" Default artwork is used.";
  }finally{
   if(url)URL.revokeObjectURL(url);
   if(photoEpoch[key]===version){
    photoBusy.delete(key);
    if(traditionFor(style)===family){
     refreshPhotoControls();if(failure)info.textContent=failure;
     showPhotoStage(stage);
    }
   }
  }
 });
}
const label={intro:"Card opening",cover:"Cover",jaggo:"Jaggo",main:"Anand Karaj",reception:"Reception",family:"Family Invitation",thanks:"Thank You",brand:"Created by The Poster Wala"};
const report=msg=>$("status").textContent=msg;
const fonts=Promise.all([loadArt(style),document.fonts.load('400 36px "Invite Punjabi"'),document.fonts.load('700 54px "Invite Punjabi"')]);
function update(state){
 const total=duration(state),labels=traditionLabels[traditionFor(style)];t=Math.min(t,total);
 render(c,t,state);$("seek").max=total;$("seek").value=t;
 $("clock").textContent=Math.floor(t/60)+":"+String(Math.floor(t)%60).padStart(2,"0");
 $("sceneLabel").textContent=styles[state.style].title+" • "+({main:labels.main,jaggo:labels.pre,reception:labels.post}[sceneAt(t,state).id]||label[sceneAt(t,state).id])+" • "+(Math.round(total*10)/10)+"s • 9:16";
}
function clearDownload(){
 if(download)URL.revokeObjectURL(download);download=null;
 $("save").hidden=true;$("save").removeAttribute("href");
}
function stop(){
 active=false;stamp=null;cancelAnimationFrame(frame);$("play").textContent="Play preview";
}
function tick(ts){
 if(!active)return;
 if(stamp!==null)t+=(ts-stamp)/1000;stamp=ts;
 const s=read();if(t>=duration(s)){t=duration(s);update(s);stop();return;}
 update(s);frame=requestAnimationFrame(tick);
}
function seed(lang){
 for(const k of keys)$(k).value=bank()[lang][k];
}
$("sample").onclick=()=>{stop();seed($("language").value);t=0;clearDownload();update(read());};
$("language").addEventListener("change",()=>{
 // Translate only fields that still contain stock sample text; preserve real entries.
 const newLang=$("language").value,oldLang=newLang==="pa"?"en":"pa";
 for(const k of keys)if($(k).value===bank()[oldLang][k])$(k).value=bank()[newLang][k];
});
$("details").addEventListener("input",()=>{if(!rendering){clearDownload();update(read());}});
$("details").addEventListener("change",event=>{if(!rendering){if(event.target.id==="opening"){stop();t=0;}clearDownload();update(read());}});
$("details").addEventListener("submit",e=>e.preventDefault());
$("seek").oninput=()=>{if(!rendering){stop();t=Number($("seek").value);update(read());}};
$("play").onclick=()=>{
 if(rendering)return;
 if(active){stop();return;}
 if(t>=duration(read())-.05)t=0;
 active=true;$("play").textContent="Pause";frame=requestAnimationFrame(tick);
};
function drawBetaMark(){
 c.save();c.setTransform(canvas.width/720,0,0,canvas.height/1280,0,0);
 c.fillStyle="#201c29e6";c.fillRect(221,1226,278,29);
 c.fillStyle="#fff6e9";c.font="700 15px system-ui";c.textAlign="center";c.textBaseline="middle";
 c.fillText("SAMPLE • THE POSTER WALA",360,1241);c.restore();
}
function recorderFor(stream){
 if(!globalThis.MediaRecorder)throw Error("Test export is unavailable in this browser.");
 for(const type of ['video/mp4;codecs=avc1.420034','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp8','video/webm']){
  if(!MediaRecorder.isTypeSupported(type))continue;
  try{return new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:2_700_000});}catch{}
 }
 throw Error("This browser cannot record the test video.");
}
function lock(value){
 rendering=value;
 for(const e of document.querySelectorAll("#details input,#details textarea,#details select,#details button,#collection button,#play,#seek"))e.disabled=value;
}
$("prepare").onclick=async()=>{
 if(rendering)return;
 if(allowPhotos(style)&&Array.from(photoBusy).some(k=>k.startsWith(traditionFor(style)+":"))){report("Wait for your photos to finish loading.");return;}
 stop();clearDownload();lock(true);
 let stream,rec,tid=0,vis;
 try{
  if(!canvas.captureStream)throw Error("This browser cannot export yet. Use the preview.");
  await fonts;
  const state=read();await loadArt(state.style);const bad=checkCopy(c,state);
  if(bad)throw Error(bad.reason==="missing"?"Complete the details shown on every selected page.":"Shorten the names, date or venue so it stays readable on mobile.");
  const total=duration(state);
  t=0;update(state);drawBetaMark();stream=canvas.captureStream(24);rec=recorderFor(stream);const chunks=[];
  const file=await new Promise((resolve,reject)=>{
   let origin=null,aborted=false;
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   rec.onerror=()=>reject(Error("Video export stopped. Keep the page open and retry."));
   rec.onstop=()=>aborted?reject(Error("Keep this tab visible during export and retry.")):resolve(new Blob(chunks,{type:rec.mimeType.split(";")[0]}));
   vis=()=>{if(document.hidden&&rec.state==="recording"){aborted=true;cancelAnimationFrame(tid);rec.stop();}};
   document.addEventListener("visibilitychange",vis);
   rec.start();
   const paint=ts=>{
    if(origin===null)origin=ts;
    t=Math.min(total,(ts-origin)/1000);update(state);drawBetaMark();
    if(t>=total){rec.stop();return;}
    report("Preparing test video… "+Math.floor(t/total*100)+"%. Keep this tab open.");
    tid=requestAnimationFrame(paint);
   };
   tid=requestAnimationFrame(paint);
  });
  if(file.size<1024)throw Error("The browser returned an empty video.");
  download=URL.createObjectURL(file);
  const ext=file.type==="video/mp4"?"mp4":"webm";
  $("save").href=download;$("save").download=styles[state.style].title.replace(/\s+/g,"-")+"-Preview."+ext;$("save").hidden=false;
  report(ext==="mp4"?"Silent HD MP4 ready. Save test video.":"This browser exported WebM. MP4 sharing still needs verification on this device.");
 }catch(e){report(e.message||"Could not prepare the video.");}
 finally{
  cancelAnimationFrame(tid);if(vis)document.removeEventListener("visibilitychange",vis);
  stream?.getTracks().forEach(track=>track.stop());lock(false);
 }
};
window.addEventListener("pagehide",clearDownload);
restoreCategory();setupLabels();function finishLoading(){canvas.dataset.styleReady=style;t=0;update(read());}
fonts.then(finishLoading,e=>{canvas.dataset.styleReady="error";report(e.message||"Could not load this design. Reload and try again.");});
