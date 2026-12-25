import {onWeddingPriceUpdate} from "./wedding-live-price.js?v=1";
import {openWeddingAudio,startWeddingPreview,stopWeddingPreview,clearWeddingSoundCache,clipRange} from "./wedding-custom-audio.js?v=1";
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
  if(style===id||canvas.dataset.styleReady==="loading")return;
  stop();
  const previous=traditionFor(style),prevStyle=style;if(previous!==traditionFor(id)){snapshots.set(previous,snapshot());}
  style=id;t=0;if(previous!==traditionFor(id)){restoreCategory();}
  else {
   const lang=$("language").value,before=bank(prevStyle)[lang],after=bank()[lang];
   for(const key of keys)if($(key).value===before[key])$(key).value=after[key];
  }
  setupLabels();refreshPhotoControls(true);
  for(const el of $("collection").querySelectorAll("button"))el.setAttribute("aria-pressed",String(el.dataset.style===id));
  canvas.dataset.styleReady="loading";
  try{await loadArt(id);if(style===id){canvas.dataset.styleReady=id;report("Design ready. Edit your details or play the preview.");update(read());}}
  catch(e){if(style===id){canvas.dataset.styleReady="error";report(e.message||"Could not load this design.");}}
 };
}

const photographs={},photoEpoch={},photoBusy=new Set();
const photoSet=id=>photographs[id]??=(Object.create(null));
let t=0,active=false,frame=0,stamp=null,previewEpoch=0;
let lastOwnerPreview=null;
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
 view.onclick=()=>{{stop();showPhotoStage(stage,true);}};
 reset.onclick=()=>{

  const id=style,key=id+":"+stage;
  photoEpoch[key]=(photoEpoch[key]??0)+1;
  delete photoSet(id)[stage];photoBusy.delete(key);field.value="";refreshPhotoControls();
  stop();if(stage==="venue")showPhotoStage("main");else showPhotoStage(stage);
 };
 field.addEventListener("change",async()=>{
  if(!field.files?.[0])return;
  const id=style,key=id+":"+stage,file=field.files[0],version=photoEpoch[key]=(photoEpoch[key]??0)+1;
  stop();photoBusy.add(key);refreshPhotoControls();
  let url,failure;
  try{
   if(file.size>8_000_000||!file.size)throw Error("Choose a photo under 8 MB.");
   if(!/image\/(jpeg|png|webp)$/i.test(file.type)&&!(!file.type&&/\.(jpe?g|png|webp)$/i.test(file.name)))throw Error("Use a JPG, PNG or WebP photo.");
   url=URL.createObjectURL(file);const img=new Image();img.src=url;await img.decode();
   if(photoEpoch[key]!==version)return;
   if(!img.naturalWidth||img.naturalWidth*img.naturalHeight>36_000_000)throw Error("Choose a smaller photo.");
   img.dataset.photoName=file.name;img.dataset.photoMime=file.type;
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
 $("audition").disabled=track==="off"||(track==="custom"&&!customBuffer);
 $("audition").textContent=track==="custom"?"Play selected clip":"Play sound sample";
 $("soundStatus").textContent="";
 clipInfo();
}
async function chooseFile(){

 stop();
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
$("removeAudio").onclick=()=>{stop();$("audioFile").value="";chooseFile();};
$("audition").onclick=async()=>{
 const alreadyPlaying=!!sampleTimer;
 stop();if(alreadyPlaying)return;
 const attempt=++previewEpoch;
 try{
  const choice=getSoundChoice(),ctx=await openWeddingAudio();
  if(attempt!==previewEpoch)return;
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
 render(c,t,state);drawBetaMark();$("seek").max=total;$("seek").value=t;
 $("clock").textContent=Math.floor(t/60)+":"+String(Math.floor(t)%60).padStart(2,"0");
 $("sceneLabel").textContent=styles[state.style].title+" • "+(photoTitles()[sceneAt(t,state).id]?.visible||label[sceneAt(t,state).id])+" • "+(Math.round(total*10)/10)+"s • 9:16";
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
$("sample").onclick=()=>{stop();seed($("language").value);refreshPhotoLabels();t=0;update(read());};
$("language").addEventListener("change",()=>{
 // Translate only fields that still contain stock sample text; preserve real entries.
 const newLang=$("language").value,oldLang=newLang==="pa"?"en":"pa";
 for(const k of keys)if($(k).value===bank()[oldLang][k])$(k).value=bank()[newLang][k];
});
$("details").addEventListener("input",()=>{{refreshPhotoLabels();if(active||sampleTimer)stop();update(read());}});
$("details").addEventListener("change",event=>{{refreshPhotoLabels();if(event.target.id==="opening"){stop();t=0;}update(read());}});
$("soundtrack").addEventListener("change",()=>{stop();});
$("details").addEventListener("submit",e=>e.preventDefault());
$("seek").oninput=()=>{{stop();t=Number($("seek").value);update(read());}};
$("play").onclick=async()=>{
 if(canvas.dataset.styleReady!==style)return;
 if(active){stop();return;}
 const attempt=++previewEpoch,state=read();
 if(t>=duration(state)-.05)t=0;
 try{
  if(state.sound){
   const audio=await openWeddingAudio();
   if(attempt!==previewEpoch)return;
   startWeddingPreview(audio,schedule(state),t,getSoundChoice());
  }
  if(attempt!==previewEpoch)return;
  lastOwnerPreview=ownerFingerprint();active=true;stamp=null;$("play").textContent="Pause";frame=requestAnimationFrame(tick);
 }catch(e){stop();report(e.message||"Sound preview failed. Turn Sound off and try again.");}
};
function drawBetaMark(){
 c.save();c.setTransform(canvas.width/720,0,0,canvas.height/1280,0,0);
 c.fillStyle="#201c29e6";c.fillRect(221,1226,278,29);
 c.fillStyle="#fff6e9";c.font="700 15px system-ui";c.textAlign="center";c.textBaseline="middle";
 c.fillText("PREVIEW • THE POSTER WALA",360,1241);c.restore();
}
$("previewMine").onclick=()=>{
 if(canvas.dataset.styleReady!==style||[...photoBusy].some(key=>key.startsWith(style+":"))){report("Wait for the design and photos to finish loading.");return;}
 stop();t=0;update(read());
 $("play").focus({preventScroll:true});
 canvas.closest(".preview").scrollIntoView({block:"start"});
 $("play").click();
};
const ownerParams=new URLSearchParams(location.search);
const sandbox=ownerParams.get('ownerWeddingCheckoutTest')==='1';
const livePilot=ownerParams.get('ownerWeddingLivePilot')==='1';
const customerDeviceOnly=ownerParams.get('customerWeddingPreview')==='1';
const customerAcceptance=customerDeviceOnly||ownerParams.get('customerWeddingTest')==='1';
const ownerSmoke=customerAcceptance||livePilot||sandbox||ownerParams.get('ownerVideoTest')==='1';
const ownerFingerprint=()=>{
 const state=read();delete state.photos;
 return JSON.stringify([state,
  [...document.querySelectorAll('[data-photo-stage]')].map(f=>[f.dataset.photoStage,photoEpoch[style+':'+f.dataset.photoStage]]),
  fileEpoch,$("audioStart")?.value,$("audioEnd")?.value]);
};
async function captureApprovedDraft(){
 const state=read(),expected=lastOwnerPreview;
 if(!expected||expected!==ownerFingerprint()||canvas.dataset.styleReady!==state.style||[...photoBusy].some(k=>k.startsWith(style+":")))throw Error("Play your updated preview first.");
 if(checkCopy(c,state))throw Error("Complete the invitation details and shorten any text that does not fit.");
 const photos={};
 for(const [key,image] of Object.entries(state.photos)){
  const tmp=document.createElement('canvas'),scale=Math.min(1,1920/Math.max(image.naturalWidth,image.naturalHeight));
  tmp.width=Math.max(1,Math.round(image.naturalWidth*scale));tmp.height=Math.max(1,Math.round(image.naturalHeight*scale));
  tmp.getContext('2d').drawImage(image,0,0,tmp.width,tmp.height);
  const preserveAlpha=/image\/(png|webp)/i.test(image.dataset.photoMime||'')||/\.(png|webp)$/i.test(image.dataset.photoName||'');
  const blob=await new Promise(ok=>tmp.toBlob(ok,preserveAlpha?'image/png':'image/jpeg',.88));if(!blob)throw Error("This photo could not be prepared.");
  photos[key]=blob;
 }
 delete state.photos;let choice,clip;
 if(state.sound){
  choice=getSoundChoice();const b=choice.clip.buffer,sr=b.sampleRate;
  const a=Math.floor(choice.clip.start*sr),z=Math.min(b.length,Math.ceil((choice.clip.start+Math.min(choice.clip.end-choice.clip.start,duration(state)))*sr));
  clip={sampleRate:sr,channels:Array.from({length:Math.min(2,b.numberOfChannels)},(_,i)=>b.getChannelData(i).slice(a,z))};
 }
 if(expected!==ownerFingerprint())throw Error("The invitation changed. Play your new preview first.");
 return {state,photos,clip,choice};
}
if(customerAcceptance){
 $("status").textContent=customerDeviceOnly?"PRIVATE DEVICE TEST · MP4 download only. No payment.":"PRIVATE CUSTOMER TEST · ₹149 simulation. No real payment.";
 import('./wedding-customer-acceptance.js?v=26').then(m=>m.attachWeddingCustomerAcceptance({deviceOnly:customerDeviceOnly,isReviewed:()=>lastOwnerPreview===ownerFingerprint(),snapshot:captureApprovedDraft,render,schedule,duration,fonts,loadArt,stop})).catch(()=>report("Private customer test could not load. Normal preview still works."));
}else if(ownerSmoke){
 $("status").textContent=livePilot?"OWNER ONLY: one real ₹5 pilot. A real ₹5 charge applies if you approve it in Razorpay.":sandbox?"Owner Razorpay Test Mode. No real charge.":"Owner MP4 test: use your actual preview. No payment.";
 import("./wedding-owner-browser-test.js?v=24").then(m=>m.attachOwnerBrowserTest({
  sandbox,livePilot,read,isReviewed:()=>lastOwnerPreview===ownerFingerprint(),snapshot:captureApprovedDraft,render,schedule,duration,fonts,loadArt,stop
 })).catch(()=>report("Owner test could not load. Normal preview still works."));
}else{
 import('./wedding-customer-live.js?v=28').then(m=>m.attachWeddingLive({
  isReviewed:()=>lastOwnerPreview===ownerFingerprint(),snapshot:captureApprovedDraft,render,schedule,duration,fonts,loadArt,stop
 })).catch(()=>{ /* Keep free preview available if checkout cannot load. */ });
}
window.addEventListener("pagehide",stop);
restoreCategory();setupLabels();refreshPhotoControls(true);syncAudio();canvas.dataset.styleReady="loading";
function finishLoading(){if(style===initialStyle){canvas.dataset.styleReady=style;t=0;update(read());}}
Promise.all([fonts,loadArt(initialStyle)]).then(finishLoading,e=>{canvas.dataset.styleReady="error";report(e.message||"Could not load this design. Reload and try again.");});
