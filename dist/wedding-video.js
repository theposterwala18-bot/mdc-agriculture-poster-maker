import {onWeddingPriceUpdate} from "./wedding-live-price.js?v=1";
import {openWeddingAudio,startWeddingPreview,stopWeddingPreview,createWeddingRecording,clearWeddingSoundCache,clipRange} from "./wedding-custom-audio.js?v=1";
import {samples,sampleBanks,schedule,duration,sceneAt,checkCopy,render,loadArt} from "./wedding-scenes.js?v=19";
import {styles,traditionFor,traditionLabels,designThumb,hdPrice} from "./wedding-collection.js?v=11";
const $=id=>document.getElementById(id);
const canvas=$("preview"), c=canvas.getContext("2d");
const keys=Object.keys(samples.pa);
let style=Object.hasOwn(styles,new URLSearchParams(location.search).get("style"))?new URLSearchParams(location.search).get("style"):"phulkari";
for(const [id,preset] of Object.entries(styles).sort((a,b)=>(b[1].newest??0)-(a[1].newest??0))){
 const button=document.createElement("button");button.type="button";button.dataset.style=id;
 button.setAttribute("aria-pressed",String(style===id));
 const art=designThumb(preset);
 const label=document.createElement("strong");label.textContent=preset.title;
 const pa=document.createElement("small");pa.lang="pa";pa.textContent=preset.pa;
 const price=document.createElement("small");price.className="style-price";price.textContent=hdPrice(preset)+" HD";button.append(art,label,pa,price);$("collection").append(button);
 button.onclick=async()=>{
  if(rendering||style===id||canvas.dataset.styleReady==="loading")return;
  stop();clearDownload();
  const previous=traditionFor(style),prevStyle=style;if(previous!==traditionFor(id)){snapshots.set(previous,snapshot());}
  style=id;t=0;if(previous!==traditionFor(id)){restoreCategory();}
  else {
   const lang=$("language").value,before=bank(prevStyle)[lang],after=bank()[lang];
   for(const key of keys)if($(key).value===before[key])$(key).value=after[key];
  }
  setupLabels();refreshPhotoControls(true);
  for(const el of $("collection").querySelectorAll("button"))el.setAttribute("aria-pressed",String(el.dataset.style===id));
  canvas.dataset.styleReady="loading";
  try{await loadArt(id);if(style===id&&!rendering){canvas.dataset.styleReady=id;report("Design ready. Edit your details or play the preview.");update(read());}}
  catch(e){if(style===id){canvas.dataset.styleReady="error";report(e.message||"Could not load this design.");}}
 };
}

const photographs={},photoEpoch={},photoBusy=new Set();
const photoSet=id=>photographs[id]??=(Object.create(null));
let t=0,active=false,frame=0,stamp=null,rendering=false,download=null,previewEpoch=0;
let customBuffer=null,waves=[],fileEpoch=0,sampleTimer=0;
const read=()=>({style,sound:$("soundtrack").value==="custom",photos:{...photoSet(style)},opening:$("opening").value,language:$("language").value,jaggo:$("jaggo").checked,reception:$("reception").checked,...Object.fromEntries(keys.map(k=>[k,$(k).value]))});
const allowPhotos=()=>true;
const regional={
 kashi:{city:["Varanasi","ਵਾਰਾਣਸੀ"],venue:["Riverside Pavilion","ਦਰਿਆ ਕਿਨਾਰੇ ਪੈਵਿਲਿਅਨ"]},
 jaipur:{city:["Jaipur","ਜੈਪੁਰ"],venue:["Fresco Courtyard","ਫ੍ਰੈਸਕੋ ਵਿਹੜਾ"]},
 chinar:{city:["Srinagar","ਸ੍ਰੀਨਗਰ"],venue:["Lakeside Pavilion","ਝੀਲ ਕਿਨਾਰੇ ਪੈਵਿਲਿਅਨ"]},
 tanjore:{city:["Thanjavur","ਤੰਜਾਵੂਰ"],venue:["Heritage Courtyard","ਵਿਰਾਸਤੀ ਵਿਹੜਾ"]},
 lotuspond:{city:["Udaipur","ਉਦੈਪੁਰ"],venue:["Lotus Garden","ਕਮਲਾਂ ਦਾ ਬਾਗ਼"]},
 malligai:{city:["Chennai","ਚੇਨਈ"],venue:["Jasmine Hall","ਚਮੇਲੀ ਹਾਲ"],main:["Muhoortham","ਮੁਹੂਰਤ"]},
 pattachitra:{city:["Kolkata","ਕੋਲਕਾਤਾ"],venue:["Alpana Courtyard","ਅਲਪਨਾ ਵਿਹੜਾ"],pre:["Gaye Holud","ਗਾਏ ਹੋਲੁਦ"]},
 paithani:{city:["Pune","ਪੁਣੇ"],venue:["Brocade Courtyard","ਰੇਸ਼ਮੀ ਵਿਹੜਾ"],pre:["Halad","ਹਲਦ"]},
 sheesh:{city:["Jodhpur","ਜੋਧਪੁਰ"],venue:["Mirror Pavilion","ਸ਼ੀਸ਼ੇ ਦਾ ਪੈਵਿਲਿਅਨ"],pre:["Mehndi","ਮਹਿੰਦੀ"]}
};
function bank(id=style){
 const base=sampleBanks[traditionFor(id)], rule=regional[id],defaults=styles[id]?.defaultCopy;
 if(!rule)return base;
 return Object.fromEntries(["en","pa"].map((lang,i)=>[lang,{...base[lang],...(rule.main?{mainTitle:rule.main[i]}:{}),...(rule.pre?{jaggoTitle:rule.pre[i]}:{}),...(rule.city?{
  mainWhere:rule.venue[i]+"\n"+rule.city[i],
  jaggoWhere:(i?"ਪਰਿਵਾਰ ਦਾ ਘਰ":"Family Residence")+"\n"+rule.city[i],
  receptionWhere:(i?"ਗਾਰਡਨ ਹਾਲ":"Garden Hall")+"\n"+rule.city[i]
 }:{} ),...defaults?.[lang]}]));
}
export {bank as invitationSamples};
function displayLabels(id=style){
 const base=traditionLabels[traditionFor(id)],r=regional[id];
 const d=styles[id]?.defaultCopy?.en;
 return {...base,main:d?.mainTitle??r?.main?.[0]??base.main,pre:d?.jaggoTitle??r?.pre?.[0]??base.pre};
}
const snapshots=new Map();
const snapshot=()=>({style,fields:Object.fromEntries(keys.map(k=>[k,$(k).value])),language:$("language").value,jaggo:$("jaggo").checked,reception:$("reception").checked,opening:$("opening").value});
function restoreCategory(){
 const family=traditionFor(style),prev=snapshots.get(family);
 $("language").value=prev?.language??(family==="sikh"?"pa":"en");
 $("jaggo").checked=prev?.jaggo??(family==="sikh"||family==="hindu");$("reception").checked=prev?.reception??true;
 $("opening").value=prev?.opening??"auto";
 if(prev){
  const lang=$("language").value,before=bank(prev.style)[lang],after=bank()[lang];
  for(const k of keys)$(k).value=prev.fields[k]===before[k]?after[k]:prev.fields[k];
 }else seed($("language").value);
}
onWeddingPriceUpdate(()=>{
 for(const p of $("collection").querySelectorAll(".style-price"))p.textContent=hdPrice()+" HD";
 $("selectedTemplate").textContent=styles[style].title+" · "+hdPrice(styles[style])+" HD";
});
function setupLabels(){
 const m=displayLabels();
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
function photoTitles(){
 const m=typeof displayLabels==="function"?displayLabels():traditionLabels[traditionFor(style)];
 return {
  cover:{base:"Cover or couple",visible:$("coverTitle").value.trim()||"Cover"},
  jaggo:{base:m.pre,visible:$("jaggoTitle").value.trim()||m.pre},
  main:{base:m.main,visible:$("mainTitle").value.trim()||m.main},
  venue:{base:"Wedding Venue",visible:$("language").value==="pa"?"ਵਿਆਹ ਦੀ ਥਾਂ":"Wedding Venue"},
  reception:{base:m.post,visible:$("receptionTitle").value.trim()||m.post},
 };
}
function refreshPhotoLabels(){
 const titles=photoTitles();
 for(const [stage,{base,visible}] of Object.entries(titles)){
  const local=/[਀-੿]/.test(visible),on=(stage!=="jaggo"||$("jaggo").checked)&&(stage!=="reception"||$("reception").checked);
  $("photo-label-"+stage).textContent=(stage==="cover"||local?base:visible)+" photo";
  const sub=$("photo-heading-"+stage);
  sub.hidden=!local;sub.lang=local?"pa":"en";sub.textContent=visible;
  $("photo-row-"+stage).hidden=!on;
 }
}
function showPhotoStage(stage,scroll=false){
 const state=read(), chapters=schedule(state), index=chapters.findIndex(ch=>ch.id===stage);
 if(!allowPhotos(style)||index<0)return;
 t=chapters.slice(0,index).reduce((a,b)=>a+b.d,0)+1.2;update(state);
 if(scroll)canvas.scrollIntoView({block:"center",behavior:"smooth"});
}
function refreshPhotoControls(resetInputs=false){
 refreshPhotoLabels();
 const id=style,active=photoSet(id);
 for(const f of document.querySelectorAll("[data-photo-stage]")){
  const scene=f.dataset.photoStage,key=id+":"+scene,has=!!active[scene],busy=photoBusy.has(key);
  if(resetInputs)f.value="";
  document.querySelector(`[data-photo-reset="${scene}"]`).hidden=!has&&!busy;
  document.querySelector(`[data-photo-view="${scene}"]`).hidden=!has||busy;
  $("photo-"+scene+"-status").textContent=busy?"Reading photo…":has?"Selected: "+active[scene].dataset.photoName:"";
 }
}
for(const field of document.querySelectorAll("[data-photo-stage]")){
 const stage=field.dataset.photoStage,info=$("photo-"+stage+"-status"),reset=document.querySelector(`[data-photo-reset="${stage}"]`),view=document.querySelector(`[data-photo-view="${stage}"]`);
 view.onclick=()=>{if(!rendering){stop();showPhotoStage(stage,true);}};
 reset.onclick=()=>{
  if(rendering)return;
  const id=style,key=id+":"+stage;
  photoEpoch[key]=(photoEpoch[key]??0)+1;
  delete photoSet(id)[stage];photoBusy.delete(key);field.value="";refreshPhotoControls();
  stop();clearDownload();if(stage==="venue")showPhotoStage("main");else showPhotoStage(stage);
 };
 field.addEventListener("change",async()=>{
  if(rendering||!field.files?.[0])return;
  const id=style,key=id+":"+stage,file=field.files[0],version=photoEpoch[key]=(photoEpoch[key]??0)+1;
  stop();clearDownload();photoBusy.add(key);refreshPhotoControls();
  let url,failure;
  try{
   if(file.size>8_000_000||!file.size)throw Error("Choose a photo under 8 MB.");
   if(!/image\/(jpeg|png|webp)$/i.test(file.type)&&!(!file.type&&/\.(jpe?g|png|webp)$/i.test(file.name)))throw Error("Use a JPG, PNG or WebP photo.");
   url=URL.createObjectURL(file);const img=new Image();img.src=url;await img.decode();
   if(photoEpoch[key]!==version)return;
   if(!img.naturalWidth||img.naturalWidth*img.naturalHeight>36_000_000)throw Error("Choose a smaller photo.");
   img.dataset.photoName=file.name;
   photoSet(id)[stage]=img;
  }catch(e){
   if(photoEpoch[key]!==version)return;
   if(style===id)field.value="";failure=(e.name==="EncodingError"?"Could not read this photo.":e.message)
     +(photoSet(id)[stage]?" Previous photo kept.":" Default art kept.");
  }finally{
   if(url)URL.revokeObjectURL(url);
   if(photoEpoch[key]===version){
    photoBusy.delete(key);
    if(style===id){
     refreshPhotoControls();if(failure)info.textContent=failure;
     if(!failure)showPhotoStage(stage);
    }
   }
  }
 });
}
function getSoundChoice(){
 const track=$("soundtrack").value;
 if(track!=="custom")throw Error("Select Add your own audio first.");
 if(!customBuffer)throw Error("Choose an audio file from your phone first.");
 const start=$("audioStart").valueAsNumber,end=$("audioEnd").valueAsNumber;
 if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end>customBuffer.duration+.001||end-start<.1){
  throw Error("Choose a valid Start and End, at least 0.1 seconds apart.");
 }
 return {track,clip:{buffer:customBuffer,start,end}};
}
function prepareWave(buffer){
 const track=buffer.getChannelData(0),count=95;
 return Array.from({length:count},(_,i)=>{
  const a=Math.floor(track.length*i/count),b=Math.floor(track.length*(i+1)/count),step=Math.max(1,Math.floor((b-a)/90));
  let peak=0;for(let j=a;j<b;j+=step)peak=Math.max(peak,Math.abs(track[j]));return peak;
 });
}
function drawWave(){
 if(!customBuffer||!waves.length)return;
 const cv=$("audioWave"),g=cv.getContext("2d"),w=cv.width,h=cv.height,d=customBuffer.duration;
 const start=Math.max(0,$("audioStart").valueAsNumber||0)/d;
 const end=Math.max(0,$("audioEnd").valueAsNumber||0)/d;
 g.clearRect(0,0,w,h);
 g.fillStyle="#e9dce6";if(end>start)g.fillRect(w*start,0,w*(end-start),h);
 for(let i=0;i<waves.length;i++){
  const b=Math.max(3,Math.min(44,44*Math.sqrt(waves[i]))),q=(i+.5)/waves.length;
  g.fillStyle=q>=start&&q<=end?"#684169":"#ae9eaf";
  g.fillRect(q*w-1.8,h/2-b,3.6,b*2);
 }
}
function clipInfo(){
 if(!customBuffer)return;
 try{
  if($("soundtrack").value!=="custom")return;
  const {clip}=getSoundChoice(), total=duration(read());
  const used=clipRange(clip.start,clip.end,customBuffer.duration,total);
  const info=`Selected: ${used.duration.toFixed(2)}s from ${used.start.toFixed(2)}s. ${used.duration<total-.05?"The rest of the invitation is silent.":"Fills this invitation."}`;
  if($("audioInfo").textContent!==info)$("audioInfo").textContent=info;
 }catch(e){if($("soundtrack").value==="custom")$("audioInfo").textContent=e.message;}
}
function syncAudio(){
 const track=$("soundtrack").value;
 $("customAudio").hidden=track!=="custom";
 $("audition").disabled=rendering||track==="off"||(track==="custom"&&!customBuffer);
 $("audition").textContent=track==="custom"?"Play selected clip":"Play sound sample";
 $("soundStatus").textContent="";
 clipInfo();
}
async function chooseFile(){
 if(rendering)return;
 stop();clearDownload();
 const ticket=++fileEpoch,file=$("audioFile").files?.[0];
 customBuffer=null;waves=[];clearWeddingSoundCache();$("trimAudio").hidden=true;syncAudio();
 if(!file){$("audioInfo").textContent="";return;}
 try{
  if(file.size>20_000_000||!file.size)throw Error("Choose a non-empty file below 20 MB.");
  const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(!Offline)throw Error("This browser cannot read local audio.");
  $("audioInfo").textContent="Reading audio on this device…";
  const buffer=await new Offline(1,1,32000).decodeAudioData(await file.arrayBuffer());
  if(ticket!==fileEpoch)return;
  if(buffer.duration<.1||buffer.duration>300)throw Error("Choose audio between 0.1 seconds and 5 minutes.");
  customBuffer=buffer;waves=prepareWave(buffer);
  const limit=(Math.floor(buffer.duration*100)/100).toFixed(2);
  for(const id of ["audioStart","audioEnd","audioIn","audioOut"])$(id).max=limit;
  $("audioStart").value="0";
  $("audioEnd").value=Math.min(Number(limit),Math.floor(duration(read())*100)/100).toFixed(2);
  $("audioIn").value=$("audioStart").value;$("audioOut").value=$("audioEnd").value;
  $("trimAudio").hidden=false;
  drawWave();syncAudio();
 }catch(e){
  if(ticket!==fileEpoch)return;
  $("audioInfo").textContent=e.name==="EncodingError"?"Could not read this audio. Try MP3, M4A or WAV.":(e.message||"Could not read this audio.");
 }
}
for(const [range,numeric] of [["audioIn","audioStart"],["audioOut","audioEnd"]]){
 $(range).addEventListener("input",()=>{$(numeric).value=Number($(range).value).toFixed(2);drawWave();});
 $(numeric).addEventListener("input",()=>{if(Number.isFinite($(numeric).valueAsNumber))$(range).value=$(numeric).value;drawWave();});
}
$("audioFile").addEventListener("change",chooseFile);
$("removeAudio").onclick=()=>{stop();$("audioFile").value="";chooseFile();clearDownload();};
$("audition").onclick=async()=>{
 const alreadyPlaying=!!sampleTimer;
 stop();if(alreadyPlaying||rendering)return;
 const attempt=++previewEpoch;
 try{
  const choice=getSoundChoice(),ctx=await openWeddingAudio();
  if(attempt!==previewEpoch||rendering)return;
  const d=clipRange(choice.clip.start,choice.clip.end,choice.clip.buffer.duration,duration(read())).duration;
  startWeddingPreview(ctx,[{id:"cover",d}],0,choice);
  $("audition").textContent="Stop sound sample";
  sampleTimer=setTimeout(()=>{stop();},d*1000);
  $("soundStatus").textContent="Playing selected clip…";
 }catch(e){$("soundStatus").textContent=e.message;}
};
const label={intro:"Card opening",cover:"Cover",jaggo:"Jaggo",main:"Anand Karaj",reception:"Reception",family:"Family Invitation",thanks:"Thank You",brand:"Created by The Poster Wala"};
const report=msg=>$("status").textContent=msg;
const initialStyle=style,fonts=Promise.all([document.fonts.load('400 36px "Invite Punjabi"'),document.fonts.load('700 54px "Invite Punjabi"')]);
function update(state){
 const total=duration(state);t=Math.min(t,total);clipInfo();
 render(c,t,state);$("seek").max=total;$("seek").value=t;
 $("clock").textContent=Math.floor(t/60)+":"+String(Math.floor(t)%60).padStart(2,"0");
 $("sceneLabel").textContent=styles[state.style].title+" • "+(photoTitles()[sceneAt(t,state).id]?.visible||label[sceneAt(t,state).id])+" • "+(Math.round(total*10)/10)+"s • 9:16";
}
function clearDownload(){
 if(download)URL.revokeObjectURL(download);download=null;
 $("save").hidden=true;$("save").removeAttribute("href");
}
function stop(){
 previewEpoch++;clearTimeout(sampleTimer);sampleTimer=0;stopWeddingPreview();syncAudio();active=false;stamp=null;cancelAnimationFrame(frame);$("play").textContent="Play preview";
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
$("sample").onclick=()=>{stop();seed($("language").value);refreshPhotoLabels();t=0;clearDownload();update(read());};
$("language").addEventListener("change",()=>{
 // Translate only fields that still contain stock sample text; preserve real entries.
 const newLang=$("language").value,oldLang=newLang==="pa"?"en":"pa";
 for(const k of keys)if($(k).value===bank()[oldLang][k])$(k).value=bank()[newLang][k];
});
$("details").addEventListener("input",()=>{if(!rendering){refreshPhotoLabels();if(active||sampleTimer)stop();clearDownload();update(read());}});
$("details").addEventListener("change",event=>{if(!rendering){refreshPhotoLabels();if(event.target.id==="opening"){stop();t=0;}clearDownload();update(read());}});
$("soundtrack").addEventListener("change",()=>{stop();clearDownload();});
$("details").addEventListener("submit",e=>e.preventDefault());
$("seek").oninput=()=>{if(!rendering){stop();t=Number($("seek").value);update(read());}};
$("play").onclick=async()=>{
 if(rendering||canvas.dataset.styleReady!==style)return;
 if(active){stop();return;}
 const attempt=++previewEpoch,state=read();
 if(t>=duration(state)-.05)t=0;
 try{
  if(state.sound){
   const audio=await openWeddingAudio();
   if(attempt!==previewEpoch||rendering)return;
   startWeddingPreview(audio,schedule(state),t,getSoundChoice());
  }
  if(attempt!==previewEpoch||rendering)return;
  active=true;stamp=null;$("play").textContent="Pause";frame=requestAnimationFrame(tick);
 }catch(e){stop();report(e.message||"Sound preview failed. Turn Sound off and try again.");}
};
function drawBetaMark(){
 c.save();c.setTransform(canvas.width/720,0,0,canvas.height/1280,0,0);
 c.fillStyle="#201c29e6";c.fillRect(221,1226,278,29);
 c.fillStyle="#fff6e9";c.font="700 15px system-ui";c.textAlign="center";c.textBaseline="middle";
 c.fillText("SAMPLE • THE POSTER WALA",360,1241);c.restore();
}
function recorderFor(stream,withAudio){
 if(!globalThis.MediaRecorder)throw Error("Test export is unavailable in this browser.");
 const safari=/Safari\//.test(navigator.userAgent)&&!/Chrome\/|Chromium\/|Edg\/|Android|CriOS|FxiOS/.test(navigator.userAgent);
 const choices=withAudio?['video/mp4;codecs="avc1.420034,mp4a.40.2"','video/mp4;codecs="avc1,mp4a.40.2"',...(safari?['video/mp4']:[]),'video/webm;codecs="vp8,opus"','video/webm']:['video/mp4;codecs=avc1.420034','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp8','video/webm'];
 for(const type of choices){
  if(!MediaRecorder.isTypeSupported(type))continue;
  try{return new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:1_400_000,...(withAudio?{audioBitsPerSecond:128_000}:{})});}catch{}
 }
 throw Error("This browser cannot record the test video.");
}
function lock(value){
 rendering=value;
 for(const e of document.querySelectorAll("#details input,#details textarea,#details select,#details button,#collection button,#play,#seek"))e.disabled=value;
 syncAudio();
}
async function validSoundMp4(file){
 const n=196608,sections=[await file.slice(0,n).arrayBuffer()];
 if(file.size>n)sections.push(await file.slice(Math.max(n,file.size-n)).arrayBuffer());
 const types=new Set();
 for(const section of sections){
  const b=new Uint8Array(section),v=new DataView(section);
  for(let i=4;i+20<=b.length;i++){
   if(b[i]!==115||b[i+1]!==116||b[i+2]!==115||b[i+3]!==100)continue; // stsd
   const size=v.getUint32(i-4),entries=v.getUint32(i+8);
   if(size<24||size>4096||i-4+size>b.length||entries!==1)continue;
   const item=v.getUint32(i+12);if(item<9||item>size-16)continue;
   types.add(String.fromCharCode(...b.subarray(i+16,i+20)));
  }
 }
 return (types.has("avc1")||types.has("avc3"))&&types.has("mp4a");
}
$("prepare").onclick=async()=>{
 if(rendering||canvas.dataset.styleReady!==style)return;
 if(Array.from(photoBusy).some(k=>k.startsWith(style+":"))){report("Wait for your photos to finish loading.");return;}
 stop();clearDownload();lock(true);
 let stream,rec,tid=0,vis,sound;
 try{
  if(!canvas.captureStream)throw Error("This browser cannot export yet. Use the preview.");
  const state=read();
  // Resume audio inside the original button gesture, before other awaits on Safari.
  const choice=state.sound?getSoundChoice():null;
  const audio=state.sound?await openWeddingAudio():null;
  await fonts;await loadArt(state.style);const bad=checkCopy(c,state);
  if(bad)throw Error(bad.reason==="missing"?"Complete the details shown on every selected page.":"Shorten the names, date or venue so it stays readable on mobile.");
  const total=duration(state);
  t=0;update(state);drawBetaMark();stream=canvas.captureStream(24);
  if(audio){
   sound=createWeddingRecording(audio,schedule(state),choice);
   if(sound.tracks.length!==1)throw Error("Could not attach an audio track. Try again or turn Sound off.");
   stream.addTrack(sound.tracks[0]);
  }
  rec=recorderFor(stream,state.sound);const chunks=[];
  const file=await new Promise((resolve,reject)=>{
   let origin=null,aborted=false;
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   rec.onerror=()=>reject(Error("Video export stopped. Keep the page open and retry."));
   rec.onstop=()=>aborted?reject(Error("Keep this tab visible during export and retry.")):resolve(new Blob(chunks,{type:rec.mimeType.split(";")[0]}));
   vis=()=>{if(document.hidden&&rec.state==="recording"){aborted=true;cancelAnimationFrame(tid);rec.stop();}};
   document.addEventListener("visibilitychange",vis);
   rec.start();
   const paint=ts=>{
    if(origin===null){origin=ts;sound?.start();}
    t=Math.min(total,(ts-origin)/1000);update(state);drawBetaMark();
    if(t>=total){rec.stop();return;}
    report("Preparing test video… "+Math.floor(t/total*100)+"%. Keep this tab open.");
    tid=requestAnimationFrame(paint);
   };
   tid=requestAnimationFrame(paint);
  });
  if(file.size<1024)throw Error("The browser returned an empty video.");
  if(state.sound&&file.type==="video/mp4"&&!await validSoundMp4(file)){
   throw Error("This browser used an MP4 format that has not been verified for sharing. Try Safari or switch Sound off.");
  }
  download=URL.createObjectURL(file);
  const ext=file.type==="video/mp4"?"mp4":"webm";
  $("save").href=download;$("save").download=styles[state.style].title.replace(/\s+/g,"-")+"-Preview."+ext;$("save").hidden=false;
  report(ext==="mp4"?(state.sound?"Sample MP4 with sound ready. Save sample video.":"Silent sample MP4 ready. Save sample video."):(state.sound?"Sample WebM with sound ready. For MP4 sharing, try Safari.":"This browser exported WebM. MP4 sharing still needs verification on this device."));
 }catch(e){report(e.message||"Could not prepare the video.");}
 finally{
  cancelAnimationFrame(tid);if(vis)document.removeEventListener("visibilitychange",vis);
  sound?.close();stream?.getTracks().forEach(track=>track.stop());lock(false);
 }
};
window.addEventListener("pagehide",()=>{stop();clearDownload();});
restoreCategory();setupLabels();refreshPhotoControls(true);syncAudio();canvas.dataset.styleReady="loading";
function finishLoading(){if(style===initialStyle){canvas.dataset.styleReady=style;t=0;update(read());}}
Promise.all([fonts,loadArt(initialStyle)]).then(finishLoading,e=>{canvas.dataset.styleReady="error";report(e.message||"Could not load this design. Reload and try again.");});
