import {hasPhotoAlpha,drawTransparentPhoto} from "./photo-alpha.js?v=1";
import {renderSikhPremium} from "./sikh-premium-motion.js?v=2";
import {renderHinduPremium} from "./hindu-premium-motion.js?v=2";
import {virsaArt,renderVirsa} from "./virsa-motion.js?v=2";
import {raunakArt,renderRaunak} from "./raunak-motion.js?v=3";
import {styles,traditionFor} from "./wedding-collection.js?v=11";
export const W=720,H=1280;
export const samples={
 pa:{familyOne:"ਸੰਧੂ ਪਰਿਵਾਰ ਵੱਲੋਂ",familyTwo:"ਗਿੱਲ ਪਰਿਵਾਰ ਵੱਲੋਂ",thankLine:"ਤੁਹਾਡੀ ਹਾਜ਼ਰੀ ਨੇ ਸਾਡੀ ਖ਼ੁਸ਼ੀ ਦੁੱਗਣੀ ਕਰ ਦਿੱਤੀ।",coverTitle:"ਵਿਆਹ ਦਾ ਸੱਦਾ",jaggoTitle:"ਜਾਗੋ",mainTitle:"ਅਨੰਦ ਕਾਰਜ",receptionTitle:"ਰਿਸੈਪਸ਼ਨ",closingLine:"ਆਪ ਜੀ ਦੀ ਹਾਜ਼ਰੀ ਸਾਡੀ ਖ਼ੁਸ਼ੀ",first:"ਅਮਨਦੀਪ ਸਿੰਘ",second:"ਸਿਮਰਨ ਕੌਰ",host:"ਸਮੂਹ ਪਰਿਵਾਰ ਵੱਲੋਂ ਸੱਦਾ",jaggoWhen:"ਸ਼ੁੱਕਰਵਾਰ, 5 ਫ਼ਰਵਰੀ • ਸ਼ਾਮ 7:00 ਵਜੇ",jaggoWhere:"ਪਰਿਵਾਰ ਦਾ ਘਰ\nਮਾਨਸਾ, ਪੰਜਾਬ",mainWhen:"ਸ਼ਨੀਵਾਰ, 6 ਫ਼ਰਵਰੀ • ਸਵੇਰੇ 10:00 ਵਜੇ",mainWhere:"ਗੁਰਦੁਆਰਾ ਸਾਹਿਬ\nਮਾਨਸਾ, ਪੰਜਾਬ",receptionWhen:"ਸ਼ਨੀਵਾਰ, 6 ਫ਼ਰਵਰੀ • ਦੁਪਹਿਰ 1:30 ਵਜੇ",receptionWhere:"ਫੁਲਕਾਰੀ ਗਾਰਡਨ\nਮਾਨਸਾ, ਪੰਜਾਬ"},
 en:{familyOne:"The Sandhu family",familyTwo:"The Gill family",thankLine:"Thank you for sharing this special day with us.",coverTitle:"Wedding Invitation",jaggoTitle:"Jaggo",mainTitle:"Anand Karaj",receptionTitle:"Reception",closingLine:"We would love to celebrate with you",first:"Amandeep Singh",second:"Simran Kaur",host:"Together with our families",jaggoWhen:"Friday, 5 February • 7:00 PM",jaggoWhere:"Family Residence\nMansa, Punjab",mainWhen:"Saturday, 6 February • 10:00 AM",mainWhere:"Gurdwara Sahib\nMansa, Punjab",receptionWhen:"Saturday, 6 February • 1:30 PM",receptionWhere:"Phulkari Garden\nMansa, Punjab"}
};
export const hinduSamples={
 pa:{...samples.pa,first:"ਆਰਵ ਸ਼ਰਮਾ",second:"ਅਨੰਨਿਆ ਮਹਿਤਾ",jaggoTitle:"ਹਲਦੀ",mainTitle:"ਵਿਆਹ ਦੇ ਫੇਰੇ",jaggoWhen:"ਸ਼ੁੱਕਰਵਾਰ • ਸ਼ਾਮ 5:00 ਵਜੇ",mainWhen:"ਸ਼ਨੀਵਾਰ • ਸ਼ਾਮ 7:00 ਵਜੇ",mainWhere:"ਮੈਰੀਗੋਲਡ ਪੈਲੇਸ\nਪਟਿਆਲਾ, ਪੰਜਾਬ"},
 en:{...samples.en,first:"Aarav Sharma",second:"Ananya Mehta",jaggoTitle:"Haldi",mainTitle:"Wedding Ceremony",jaggoWhen:"Friday • 5:00 PM",mainWhen:"Saturday • 7:00 PM",mainWhere:"Marigold Palace\nPatiala, Punjab"}
};
export const christianSamples={
 pa:{...samples.pa,first:"ਡੈਨਿਅਲ ਡਿਸੂਜ਼ਾ",second:"ਮਾਰੀਆ ਫਰਨਾਂਡਿਸ",jaggoTitle:"ਮੰਗਣੀ",mainTitle:"ਵਿਆਹ ਦੀ ਰਸਮ",mainWhere:"ਆਈਵਰੀ ਚੈਪਲ\nਗੋਆ",jaggoWhere:"ਪਰਿਵਾਰ ਦਾ ਘਰ\nਗੋਆ",receptionWhere:"ਗਾਰਡਨ ਹਾਲ\nਗੋਆ"},
 en:{...samples.en,first:"Daniel D’Souza",second:"Maria Fernandes",jaggoTitle:"Engagement",mainTitle:"Wedding Ceremony",mainWhere:"Ivory Chapel\nGoa",jaggoWhere:"Family Residence\nGoa",receptionWhere:"Garden Hall\nGoa"}
};
export const muslimSamples={
 pa:{...samples.pa,first:"ਜ਼ੈਨ ਖ਼ਾਨ",second:"ਆਇਸ਼ਾ ਅਹਿਮਦ",jaggoTitle:"ਮਹਿੰਦੀ",mainTitle:"ਨਿਕਾਹ",receptionTitle:"ਵਲੀਮਾ",mainWhere:"ਐਮਰਲਡ ਹਾਲ\nਲਖਨਊ",jaggoWhere:"ਪਰਿਵਾਰ ਦਾ ਘਰ\nਲਖਨਊ",receptionWhere:"ਗਾਰਡਨ ਹਾਲ\nਲਖਨਊ"},
 en:{...samples.en,first:"Zain Khan",second:"Ayesha Ahmad",jaggoTitle:"Mehndi",mainTitle:"Nikah",receptionTitle:"Walima",mainWhere:"Emerald Hall\nLucknow",jaggoWhere:"Family Residence\nLucknow",receptionWhere:"Garden Hall\nLucknow"}
};
export const sampleBanks={sikh:samples,hindu:hinduSamples,christian:christianSamples,muslim:muslimSamples};
const copy={pa:{cover:"ਵਿਆਹ ਦਾ ਸੱਦਾ",opening:"ਤੁਹਾਨੂੰ ਸਪਰਿਵਾਰ ਜੀ ਆਇਆਂ ਨੂੰ",jaggo:"ਜਾਗੋ",main:"ਅਨੰਦ ਕਾਰਜ",reception:"ਰਿਸੈਪਸ਼ਨ",blessing:"ਆਪ ਜੀ ਦੀ ਹਾਜ਼ਰੀ ਸਾਡੀ ਖ਼ੁਸ਼ੀ",and:"ਅਤੇ"},en:{cover:"Wedding Invitation",opening:"With love, you are invited",jaggo:"Jaggo",main:"Anand Karaj",reception:"Reception",blessing:"We would love to celebrate with you",and:"and"}};
const pal={
 cover:["#fff8e6","#e9d9d7","#6e3650","#bf8b56","#557066","#e59f9f","#d3b0b9"],
 jaggo:["#ffedda","#ead0c5","#773c47","#b78047","#646551","#d97770","#e9aa8a"],
 main:["#fff9ea","#dce8e1","#345d5c","#b58a53","#667d65","#d69ca8","#b8cdd1"],
 reception:["#fff5e7","#e8dce9","#534061","#ae8858","#65806b","#c994b3","#c8b2da"]
};
const gallery={}, pending={}, recentPremium=[];
const mehfilPictures={cover:"mehfil-cover.webp",jaggo:"mehfil-haldi.webp",main:"mehfil-pheras.webp",reception:"mehfil-reception.webp"};
const editorialPictures={
 ivory:{cover:"ivory-church-cover.webp",main:"ivory-church-ceremony.webp",reception:"mehfil-reception.webp"},
 emerald:{cover:"emerald-nikah-cover.webp",main:"emerald-nikah-ceremony.webp",reception:"mehfil-reception.webp"}
};
const hinduPictures={cover:"mandap-cover.svg",jaggo:"mandap-haldi.svg",main:"marigold-mandap.svg",reception:"mandap-reception.svg"};
function loadPicture(id,url){
 return pending[id]??=(async()=>{
  try{const img=new Image();img.src=new URL("./video-art/"+url,import.meta.url);await img.decode();gallery[id]={img,layer:document.createElement("canvas")};}
  catch{ /* Local vector render is kept as a fallback. */ }
 })();
}
async function loadLibraryTile(id,url,tile){
 return pending[id]??=(async()=>{
  const sheet="sheet:"+url;
  await loadPicture(sheet,url);
  const img=gallery[sheet]?.img;
  if(!img?.width)throw Error("Template art is unavailable. Reload and try again.");
  const {grid,x,y}=tile,w=img.width/grid,h=img.height/grid;
  const crop=document.createElement("canvas");
  const mx=w*.032,my=h*.032;
  crop.width=Math.floor(w-2*mx);crop.height=Math.floor(h-2*my);
  crop.getContext("2d").drawImage(img,x*w+mx,y*h+my,w-2*mx,h-2*my,0,0,crop.width,crop.height);
  gallery[id]={img:crop};
 })().catch(e=>{delete pending[id];delete pending["sheet:"+url];throw e;});
}
export async function loadArt(style="phulkari"){
 const look=styles[style];
 if(look?.layout==="premium"){
  const scenes=Object.entries(look.sceneArt);
  await Promise.all(scenes.map(([scene,file])=>loadPicture(style+"-"+scene,file)));
  if(scenes.some(([scene])=>!gallery[style+"-"+scene]?.img)){
   for(const [scene] of scenes)if(!gallery[style+"-"+scene]?.img)delete pending[style+"-"+scene];
   throw Error("Could not load this design’s artwork. Reload and try again.");
  }
  const prev=recentPremium.indexOf(style);if(prev>=0)recentPremium.splice(prev,1);
  recentPremium.push(style);
  while(recentPremium.length>3){
   const oldest=recentPremium.shift();
   for(const scene of Object.keys(styles[oldest].sceneArt)){delete gallery[oldest+"-"+scene];delete pending[oldest+"-"+scene];}
  }
  return;
 }
 if(look?.layout==="virsa"){
  await Promise.all(Object.entries(virsaArt).map(([scene,file])=>loadPicture(style+"-"+scene,file)));
  if(Object.keys(virsaArt).some(scene=>!gallery[style+"-"+scene]?.img))throw Error("Could not load the Phulkari Light scene.");
  return;
 }
 if(look?.layout==="raunak"){
  await Promise.all(Object.entries(raunakArt).map(([scene,file])=>loadPicture(style+"-"+scene,file)));
  if(Object.keys(raunakArt).some(scene=>!gallery[style+"-"+scene]?.img))throw Error("Could not load the animated background.");
  return;
 }
 if(look?.layout==="library"){
  await Promise.all([loadLibraryTile(style+"-cover",look.art,look.artTile),loadLibraryTile(style+"-main",look.ceremony,look.ceremonyTile)]);
  return;
 }
 if(editorialPictures[style]){await Promise.all(Object.entries(editorialPictures[style]).map(([scene,art])=>loadPicture(style+"-"+scene,art)));return;}
 if(style==="lotus")await loadPicture("lotus-venue","lotus-venue.webp");
 if(style==="gulzar")await loadPicture("gulzar-venue","gulzar-venue.svg");
 if(look?.category==="hindu"){
  await Promise.all(Object.entries(style==="mehfil"?mehfilPictures:hinduPictures).map(([scene,art])=>loadPicture(style+"-"+scene,art)));
  return;
 }
 await Promise.all([loadPicture("karaj","karaj-watercolor.webp"),loadPicture("jaggo","jaggo-watercolor.webp"),loadPicture("reception","reception-watercolor.webp"),...(look?.layout!=="original"&&look?[loadPicture(style,look.art)]:[])]);
}
function artwork(c,scene,y,h,t,pos){
 const entry=gallery[(scene==="cover"||scene==="main")?"karaj":scene];if(!entry)return false;
 const {layer,img}=entry,w=630;
 if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;}
 const g=layer.getContext("2d");g.clearRect(0,0,w,h);
 const jitter=Math.sin(t*.22)*5, zoom=1+.025*smooth(pos.t/pos.d);
 if(scene==="cover")g.drawImage(img,img.width*.195,img.height*.322,img.width*.60,img.height*.54,-jitter-(zoom-1)*w/2,-(zoom-1)*h/2,w*zoom,h*zoom);
 else g.drawImage(img,-jitter-(zoom-1)*w/2,-(zoom-1)*h/2,w*zoom,h*zoom);
 g.globalCompositeOperation="destination-in";
 g.save();g.translate(w*.5,h*.53);g.scale(1,h/w);
 const fade=g.createRadialGradient(0,0,w*.32,0,0,w*.52);
 fade.addColorStop(0,"white");fade.addColorStop(.76,"#ffffffbc");fade.addColorStop(1,"#ffffff00");
 g.fillStyle=fade;g.fillRect(-w,-w,2*w,2*w);g.restore();g.globalCompositeOperation="source-over";
 c.drawImage(layer,(720-w)/2,y);return true;
}
function revealEnvelope(c,t,p){
 const a=1-smooth((t-.1)/1.07);
 if(a<=0)return;
 c.save();c.translate(0,365*a);
 c.globalAlpha=a*.9;
 const grad=c.createLinearGradient(0,390,0,H);
 grad.addColorStop(0,"#f6dfbc");grad.addColorStop(1,"#d6b080");
 c.fillStyle=grad;c.beginPath();c.moveTo(0,475);c.lineTo(360,685);c.lineTo(720,475);c.lineTo(720,1280);c.lineTo(0,1280);c.closePath();c.fill();
 c.strokeStyle=p[3];c.lineWidth=2;c.stroke();oval(c,360,674,40,40,p[2]);motif(c,360,674,26,"#f7d99e");c.restore();
}
const smooth=x=>{const t=Math.min(1,Math.max(0,x));return t*t*(3-2*t)};
export function openingFor(state){
 const choice=state.opening||"auto";
 if(choice==="envelope"||choice==="gatefold"||choice==="none")return choice;
 if(state.style==="raunak"||state.style==="light")return "gatefold";
 const look=styles[state.style];if(look?.layout==="premium")return look.opening??"gatefold";
 const variant=look?.form;
 if(variant)return ["gateway","facets","garden"].includes(variant)?"gatefold":
  ["editorial","cinema","panorama"].includes(variant)?"none":"envelope";
 return (state.style==="haveli"||state.style==="emerald")?"gatefold":(state.style==="baagh"||state.style==="marigold"||state.style==="mehfil"||state.style==="ivory"||state.style==="gulzar"||state.style==="lotus")?"envelope":"none";
}
export function schedule(state){return [...(openingFor(state)!=="none"?[{id:"intro",d:2.8}]:[]),{id:"cover",d:5.6},...(state.style==="lotus"?[{id:"family",d:4.6}]:[]),...(state.jaggo?[{id:"jaggo",d:6.2}]:[]),{id:"main",d:8.2},...(state.photos?.venue?[{id:"venue",d:4.8}]:[]),...(state.reception?[{id:"reception",d:6.8}]:[]),...((state.style==="gulzar"||state.style==="lotus")?[{id:"thanks",d:4}]:[]),{id:"brand",d:3}];}
export const duration=state=>Math.round(schedule(state).reduce((a,b)=>a+b.d,0)*10)/10;
export function sceneAt(t,state){const arr=schedule(state);let elapsed=0;for(const a of arr){if(t<elapsed+a.d)return {id:a.id,t:t-elapsed,d:a.d};elapsed+=a.d;}const f=arr.at(-1);return {id:f.id,t:f.d,d:f.d};}
function oval(c,x,y,rx,ry,col,angle=0){c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fillStyle=col;c.fill();}
function leaf(c,x,y,r,rot,col){
 c.save();c.translate(x,y);c.rotate(rot);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.42,r*.27,-r*.38,r*.8,0,r);c.bezierCurveTo(r*.36,r*.73,r*.37,r*.25,0,0);c.fillStyle=col;c.fill();c.strokeStyle="#ffffff55";c.lineWidth=.8;c.beginPath();c.moveTo(0,3);c.lineTo(0,r*.84);c.stroke();c.restore();
}
function flower(c,x,y,r,color,rot=0){
 c.save();c.translate(x,y);c.rotate(rot);
 for(let i=0;i<7;i++){
  c.rotate(Math.PI*2/7);
  const g=c.createRadialGradient(0,-r*.41,0,0,-r*.55,r*.77);g.addColorStop(0,color);g.addColorStop(1,color+"35");
  oval(c,0,-r*.56,r*.36,r*.67,g);
 }
 oval(c,0,0,r*.26,r*.26,"#c59b58");oval(c,-r*.03,-r*.05,r*.12,r*.12,"#f8dca0");c.restore();
}
function bough(c,x,y,flip,s,t,p){
 c.save();c.translate(x,y);c.scale(flip*s,s);c.rotate(Math.sin(t*.9+x)*.022);
 const vine=c.createLinearGradient(0,0,200,210);vine.addColorStop(0,p[4]);vine.addColorStop(1,p[4]+"11");
 c.beginPath();c.moveTo(-20,-14);c.bezierCurveTo(47,8,145,95,152,206);c.strokeStyle=vine;c.lineWidth=2;c.stroke();
 const leaves=[[10,1,59,1.4],[37,30,55,-.85],[65,46,47,1.3],[90,75,58,-.28],[120,116,39,1.05],[135,155,43,-.4],[144,177,35,.65],[9,45,44,-.7]];
 leaves.forEach(([a,b,r,o],i)=>leaf(c,a,b,r,o,i%2?p[4]+"88":p[4]+"ac"));
 flower(c,14,20,41,p[5],.2);flower(c,65,51,37,p[6],.75);flower(c,108,104,26,p[5],.11);flower(c,141,150,18,p[6],.44);
 c.restore();
}
function arch(c,y,x,w,h,stroke,fill,line=2){
 c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+117);c.bezierCurveTo(x,y+62,x+w*.31,y+59,x+w*.5,y);c.bezierCurveTo(x+w*.69,y+59,x+w,y+62,x+w,y+117);c.lineTo(x+w,y+h);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
}
function motif(c,x,y,size,color){
 c.save();c.translate(x,y);c.rotate(Math.PI/4);c.strokeStyle=color;c.lineWidth=1.2;c.strokeRect(-size/2,-size/2,size,size);
 c.fillStyle=color;c.fillRect(-size*.2,-size*.2,size*.4,size*.4);c.restore();
}
function divider(c,y,p){c.strokeStyle=p[3]+"a0";c.lineWidth=1;c.beginPath();c.moveTo(142,y);c.lineTo(317,y);c.moveTo(403,y);c.lineTo(578,y);c.stroke();[329,346,360,374,391].forEach((x,i)=>motif(c,x,y,i===2?13:6,p[3]));}
function backdrop(c,p,t,scene){
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,p[0]);g.addColorStop(.68,"#fff9eb");g.addColorStop(1,p[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
 c.save();c.globalAlpha=.22;for(let k=0;k<25;k++){const x=((k*177)%700)+12,y=((k*291)%1280);oval(c,x,y,105+(k%5)*21,70+(k%7)*22,k%2?p[6]+"24":p[5]+"1d",.2*(k%7));}c.restore();
 arch(c,75,49,622,1094,p[3]+"90","#fffaf0a8",2.1);arch(c,91,64,592,1060,p[3]+"71",null,1);
 for(let i=0;i<9;i++){motif(c,70+i*72,1154,6,p[3]+"82");}
 bough(c,54,72,1,1.05,t,p);bough(c,666,72,-1,1.05,t,p);c.save();c.translate(0,H);c.scale(1,-1);
 bough(c,42,51,1,.92,-t,p);bough(c,678,51,-1,.92,-t,p);c.restore();
 for(let i=0;i<11;i++){
  const x=(i*121+29)%700+10,y=195+((i*167+t*(5+i%3))%873);
  oval(c,x,y,1.2+i%3*.32,1.2+i%3*.32,p[3]+"58");
 }
 if(scene==="main"){c.save();c.globalAlpha=.22;c.fillStyle="#accfce";c.beginPath();c.ellipse(360,890,300,35,0,0,Math.PI*2);c.fill();c.restore();}
}
function lantern(c,x,y,r,p){
 c.strokeStyle=p[3];c.lineWidth=2;c.beginPath();c.moveTo(x,y-r-58);c.lineTo(x,y-r);c.stroke();
 oval(c,x,y,r*.78,r,p[5]);oval(c,x,y,r*.55,r*.93,"#f4ba7c");c.strokeStyle=p[3];c.beginPath();c.ellipse(x,y,r*.51,r*.97,0,0,2*Math.PI);c.stroke();
 c.fillStyle=p[3];c.fillRect(x-r*.47,y-r-3,r*.94,6);c.fillRect(x-r*.47,y+r-3,r*.94,6);
}
function roof(c,x,y,w,h,col){
 c.fillStyle=col;c.beginPath();c.moveTo(x-w/2,y+h);c.bezierCurveTo(x-w/2,y+h*.45,x-w*.18,y+h*.64,x,y);c.bezierCurveTo(x+w*.18,y+h*.64,x+w/2,y+h*.45,x+w/2,y+h);c.closePath();c.fill();
 oval(c,x,y-5,3,6,col);
}
function architecture(c,p,kind,t){
 c.save();c.translate(360,785);
 if(kind==="main"){
  const gold=p[3],jade=p[2];
  oval(c,0,38,185,23,"#a3c2bd70");
  for(let i=-3;i<=3;i++){const x=i*39;c.fillStyle="#d5ad7565";c.fillRect(x-14,-76,28,110);arch(c,-63,x-9,18,74,jade+"52","#edf0df",.8);roof(c,x,-105,34,26,gold+"a0");}
  roof(c,0,-170,105,70,gold);c.fillStyle=gold;c.fillRect(-52,-103,104,24);
  c.fillStyle="#ecdbb4";c.fillRect(-40,-93,80,130);arch(c,-64,-25,50,99,gold,jade+"b5",2);
  for(const x of[-130,130]){c.fillStyle="#e9c68f";c.fillRect(x-11,-101,22,141);roof(c,x,-137,37,37,gold);}
 } else if(kind==="jaggo"){
  lantern(c,-148,-55+Math.sin(t)*4,22,p);lantern(c,146,-28+Math.sin(t+.9)*4,18,p);
  for(let k=0;k<3;k++){const r=64-k*12;oval(c,0,25-k*36,r,27-k*3,k===1?p[3]:p[2]);oval(c,0,25-k*36,r-7,20-k*3,p[5]);}
  for(const x of[-35,-17,0,17,35]){oval(c,x,-79-Math.sin(t*4+x)*2,4,10,"#efb755");}
 }else{
  const gold=p[3];arch(c,-158,-138,276,204,gold,"#efd7e046",2);arch(c,-149,-121,242,193,gold+"9a",null,1);
  for(const x of[-116,116]){c.fillStyle=gold+"80";c.fillRect(x-3,-36,6,80);}
  if(kind==="reception"){lantern(c,-94,-42+Math.sin(t)*3,16,p);lantern(c,92,-28+Math.sin(t+1)*3,15,p);}
  couple(c,p);
 }
 c.restore();
}
function couple(c,p){
 c.save();c.translate(0,1);
 const red="#ab5569",blue="#567e8d",gold=p[3];
 c.beginPath();c.moveTo(-40,-65);c.quadraticCurveTo(-78,-33,-87,42);c.quadraticCurveTo(-44,53,2,40);c.lineTo(-13,-45);c.closePath();c.fillStyle=red;c.fill();
 c.beginPath();c.moveTo(-60,-77);c.quadraticCurveTo(-58,-109,-25,-108);c.quadraticCurveTo(-3,-93,-14,-65);c.lineTo(-26,-27);c.quadraticCurveTo(-73,0,-74,25);c.lineTo(-83,15);c.quadraticCurveTo(-82,-18,-60,-77);c.fillStyle="#c77a87";c.fill();c.strokeStyle="#e7bf82";c.lineWidth=2;c.stroke();
 oval(c,-30,-86,14,18,"#d6a382",.14);c.beginPath();c.moveTo(-45,-94);c.quadraticCurveTo(-32,-111,-18,-99);c.strokeStyle="#89535c";c.lineWidth=8;c.stroke();
 c.beginPath();c.moveTo(14,-61);c.quadraticCurveTo(22,-75,49,-61);c.quadraticCurveTo(59,-24,60,38);c.lineTo(7,38);c.lineTo(10,-12);c.closePath();c.fillStyle=blue;c.fill();
 oval(c,29,-86,16,21,"#d2a380",-.09);oval(c,28,-101,24,15,"#3d526c",-.23);c.beginPath();c.moveTo(7,-96);c.lineTo(34,-107);c.moveTo(13,-91);c.lineTo(41,-104);c.strokeStyle="#8d9cb0";c.lineWidth=1.8;c.stroke();
 c.beginPath();c.moveTo(21,-63);c.lineTo(17,32);c.strokeStyle=gold;c.lineWidth=2;c.stroke();
 c.beginPath();c.moveTo(-76,38);c.quadraticCurveTo(-52,47,-4,36);c.strokeStyle="#e6bc84";c.lineWidth=3;c.stroke();
 for(let i=0;i<6;i++)motif(c,-68+i*11,28+(i%2)*5,4,"#e7c18c");
 c.restore();
}
function text(c,s,y,size,color,bold=false,fam="serif"){c.font=(bold?"700 ":"400 ")+size+'px '+fam;c.textAlign="center";c.textBaseline="middle";c.fillStyle=color;c.fillText(s,W/2,y);}
function measure(c,size,bold,fam){c.font=(bold?"700 ":"400 ")+size+'px '+fam;}
function lines(c,value,size,bold,fam,max){
 measure(c,size,bold,fam);const result=[];
 for(const p of String(value||"").split(/\n/)){
  let line="";
  for(const token of p.trim().split(/\s+/).filter(Boolean)){
   const next=line?line+" "+token:token;
   if(line && c.measureText(next).width>max){result.push(line);line="";}
   if(c.measureText(token).width>max){
    const parts=typeof Intl.Segmenter==="function"?Array.from(new Intl.Segmenter("pa",{granularity:"grapheme"}).segment(token),x=>x.segment):Array.from(token);
    for(const ch of parts){if(line&&c.measureText(line+ch).width>max){result.push(line);line="";}line+=ch;}
   }else line=line?line+" "+token:token;
  }
  if(line)result.push(line);
 }
 return result;
}
function para(c,value,y,large,minimum,maxLines,p,bold,fam){
 let size=large,l=[];
 while(size>=minimum){l=lines(c,value,size,bold,fam,494);if(l.length<=maxLines)break;size--;}
 if(l.length>maxLines)return false;
 for(let i=0;i<l.length;i++)text(c,l[i],y+(i-(l.length-1)/2)*size*1.37,size,p,bold,fam);
 return true;
}
export function checkCopy(c,state){
 const fam=nativeFont(state.language);
 for(const [key,value] of Object.entries(state)){
  if(!["first","second","host","mainWhen","mainWhere","jaggoWhen","jaggoWhere","receptionWhen","receptionWhere","coverTitle","mainTitle","jaggoTitle","receptionTitle","closingLine","thankLine","familyOne","familyTwo"].includes(key))continue;
  if(key.startsWith("jaggo")&&!state.jaggo||key.startsWith("reception")&&!state.reception)continue;
  if(key==="thankLine"&&state.style!=="gulzar"&&state.style!=="lotus")continue;
  if(key.startsWith("family")&&state.style!=="lotus")continue;
  if(!String(value).trim()){if(key.endsWith("Title")||key==="closingLine"||key==="thankLine"||key.startsWith("family"))continue;return {key,reason:"missing"};}
  const max=key==="thankLine"?3:key.includes("Where")?4:key.includes("When")?2:1;
  if(lines(c,value,25,key.endsWith("Title"),fam,494).length>max)return {key,reason:"too long"};
 }
 return null;
}
export function render(c,t,state){
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);
 c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0);
 const shot=sceneAt(t,state);if(shot.id==="venue"){renderVenuePhoto(c,state,shot);return;}
 if(state.style==="light"&&(shot.id!=="intro"||!state.opening||state.opening==="auto")){
  const pictures=Object.fromEntries(Object.keys(virsaArt).map(k=>[k,(shot.id===k?state.photos?.[k]:null)??gallery["light-"+k]?.img]));
  return renderVirsa(c,t,state,shot,pictures,samples[state.language==="pa"?"pa":"en"]);
 }
 if(state.style==="raunak"&&(shot.id!=="intro"||!state.opening||state.opening==="auto")){
  const pictures=Object.fromEntries(Object.keys(raunakArt).map(k=>[k,(shot.id===k?state.photos?.[k]:null)??gallery["raunak-"+k]?.img]));
  return renderRaunak(c,t,state,shot,pictures,hinduSamples[state.language==="pa"?"pa":"en"]);
 }
 const look=styles[state.style];
 if(look?.layout==="premium"&&(shot.id!=="intro"||!state.opening||state.opening==="auto")){
  const pictures=Object.fromEntries(Object.keys(look.sceneArt).map(k=>[k,(shot.id===k?state.photos?.[k]:null)??gallery[state.style+"-"+k]?.img]));
  const fallback=sampleBanks[look.category][state.language==="pa"?"pa":"en"];
  const paint=look.category==="sikh"?renderSikhPremium:renderHinduPremium;
  return paint(c,t,state,shot,pictures,fallback,look);
 }
 if(shot.id==="intro"){renderOpening(c,state,shot);return;}if(shot.id==="brand"){renderBrand(c,shot.t,styles[state.style]||styles.phulkari);return;}
 if(styles[state.style]?.layout==="library"){renderWeddingLibrary(c,t,state,shot,styles[state.style]);return;}
 if(state.style==="gulzar"){renderGulzar(c,t,state,shot);return;}
 if(state.style==="lotus"){renderLotus(c,t,state,shot);return;}
 if(state.style&&styles[state.style]&&styles[state.style].layout!=="original"){renderCollection(c,t,state,styles[state.style]);return;}
 const pos=sceneAt(t,state),p=pal[pos.id],lang=state.language==="en"?"en":"pa",d=copy[lang],f=lang==="pa"?'"Invite Punjabi", Georgia, serif':'Georgia, serif';
 backdrop(c,p,t,pos.id);
 c.save();c.globalAlpha=smooth(pos.t/.48);c.translate(0,11*(1-smooth(pos.t/.72)));
 text(c,"PHULKARI  ·  VIAH",251,18,p[3],true,'Georgia, serif');
 if(pos.id==="cover"){
  para(c,state.coverTitle||d.cover,340,53,24,1,p[2],true,f);divider(c,395,p);
  para(c,state.first,463,55,25,1,p[2],true,f);text(c,d.and,526,29,p[3],false,f);
  para(c,state.second,590,55,25,1,p[2],true,f);
  if(state.photos?.cover)drawPanel(c,state.photos.cover,{gold:p[3],tone:p[1]},55,634,610,365,t,"arch");
  else if(!artwork(c,"cover",634,365,t,pos)){c.save();c.translate(0,95);architecture(c,p,"cover",t);c.restore();}
  para(c,state.host,1031,35,25,1,p[2],false,f);
 }else{
  if(pos.id==="main")text(c,"ੴ",315,30,p[2],true,'"Invite Punjabi", serif');
  para(c,state[pos.id+"Title"]||d[pos.id],pos.id==="main"?396:375,55,24,1,p[2],true,f);divider(c,451,p);
  para(c,state[pos.id+"When"],514,34,25,2,p[2],true,f);
  para(c,state[pos.id+"Where"],962,35,25,4,p[2],false,f);
  if(state.photos?.[pos.id])drawPanel(c,state.photos[pos.id],{gold:p[3],tone:p[1]},55,544,610,375,t,"arch");
  else if(!artwork(c,pos.id,544,375,t,pos))architecture(c,p,pos.id,t);
  if(pos.id==="main")para(c,state.closingLine||d.blessing,1125,26,21,1,p[3],true,f);
 }
 c.restore();
 if(pos.id==="cover"&&(state.opening===undefined||state.opening==="auto")&&openingFor(state)==="none")revealEnvelope(c,pos.t,p);
 if(duration(state)-t>pos.d-pos.t+.04){const fade=smooth((pos.t-pos.d+.23)/.23);if(fade>0){c.fillStyle="#fff8e8"+Math.round(fade*160).toString(16).padStart(2,"0");c.fillRect(0,0,W,H);}}
}
function box(c,x,y,w,h,r,col,stroke){
 const a=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+a,y);c.lineTo(x+w-a,y);
 c.quadraticCurveTo(x+w,y,x+w,y+a);c.lineTo(x+w,y+h-a);c.quadraticCurveTo(x+w,y+h,x+w-a,y+h);
 c.lineTo(x+a,y+h);c.quadraticCurveTo(x,y+h,x,y+h-a);c.lineTo(x,y+a);c.quadraticCurveTo(x,y,x+a,y);
 c.closePath();if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}
}
function cropCover(c,img,x,y,w,h,t){
 const scale=Math.max(w/img.width,h/img.height)*(1.012+.033*smooth(t/7)),iw=img.width*scale,ih=img.height*scale;
 c.drawImage(img,x+(w-iw)/2+Math.sin(t*.6)*3,y+(h-ih)/2,iw,ih);
}
function halo(c,night,t,p){
 for(let i=0;i<24;i++){
  const x=45+(i*151)%630,y=81+((i*173+3*t)%1123),r=.8+((i%4)+1)*.4;
  oval(c,x,y,r,r,(night?p.gold:"#a88358")+((i%3)?"88":"33"));
 }
}
function containPhoto(c,img,x,y,w,h,gold){
 if(hasPhotoAlpha(img)){drawTransparentPhoto(c,img,x,y,w,h);return;}
 const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
 const scale=Math.min(w/iw,h/ih),dw=iw*scale,dh=ih*scale;
 const left=x+(w-dw)/2,top=y+(h-dh)/2;
 c.save();c.shadowColor="#26202944";c.shadowBlur=12;c.shadowOffsetY=3;
 c.strokeStyle=gold;c.lineWidth=4;c.strokeRect(left-2,top-2,dw+4,dh+4);c.restore();
 c.drawImage(img,left,top,dw,dh);
}
function renderVenuePhoto(c,state,shot){
 const p=styles[state.style]||styles.phulkari,lang=state.language==="pa"?"pa":"en",f=nativeFont(lang);
 const dark=p.ink&&p.ink.toLowerCase().startsWith("#ff");
 const ink=dark?"#fff7e8":"#35252c",light=dark?(p.bg||"#382843"):"#fff7eb",bottom=dark?(p.tone||"#261927"):"#e6d9d9",gold=p.gold||"#a37846";
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,light);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(0,0,W,H);
 box(c,40,56,640,1168,25,null,gold);halo(c,dark,shot.t,p);
 c.save();c.globalAlpha=smooth(shot.t/.52);
 para(c,lang==="pa"?"ਵਿਆਹ ਦੀ ਥਾਂ":"Wedding Venue",234,55,24,1,ink,true,f);
 divider(c,310,[0,0,0,gold]);
 containPhoto(c,state.photos.venue,68,359,584,540,gold);
 para(c,state.mainWhere,1035,37,25,4,ink,false,f);
 c.restore();
}
function drawPanel(c,img,p,x,y,w,h,t,shape){
 if(img?.dataset?.photoName){containPhoto(c,img,x+6,y+6,w-12,h-12,p.gold);return;}
 c.save();
 if(shape==="arch"){arch(c,y,x,w,h,p.gold,null,3);c.clip();}
 else if(shape==="oval"){c.beginPath();c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,2*Math.PI);c.clip();}
 else {box(c,x,y,w,h,shape==="night"?20:12);c.clip();}
 if(img)cropCover(c,img,x,y,w,h,t);else {c.fillStyle=p.tone;c.fillRect(x,y,w,h);}
 if(shape==="night"){
  const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,"#17253b08");g.addColorStop(.8,"#17253b32");g.addColorStop(1,"#17253b88");
  c.fillStyle=g;c.fillRect(x,y,w,h);
 }
 c.restore();
 if(shape==="arch")arch(c,y,x,w,h,p.gold,null,2);
 else if(shape==="oval"){c.beginPath();c.ellipse(x+w/2,y+h/2,w/2+7,h/2+7,0,0,2*Math.PI);c.strokeStyle=p.gold;c.lineWidth=2;c.stroke();}
 else box(c,x,y,w,h,shape==="night"?20:12,null,p.gold+"a1");
}
function renderCollection(c,t,state,p){
 const q=sceneAt(t,state),l=state.language==="en"?"en":"pa", culture=traditionFor(state.style),h=culture!=="sikh",preset=sampleBanks[culture][l],d=h?{...copy[l],jaggo:preset.jaggoTitle,main:preset.mainTitle,reception:preset.receptionTitle}:copy[l],fam=l==="pa"?'"Invite Punjabi", Georgia, serif':'Georgia, serif';
 const hero=gallery[state.style]?.img,scenePic=gallery[q.id]?.img??hero;
 const main=state.photos?.[q.id]??(h?gallery[state.style+"-"+q.id]?.img:(q.id==="cover"||q.id==="main"?hero:scenePic));
 const night=p.layout==="night",cover=q.id==="cover";
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,p.bg);g.addColorStop(1,p.tone);c.fillStyle=g;c.fillRect(0,0,W,H);
 halo(c,night,t,p);
 const line=night?p.gold:"#a1814b",muted=night?"#e9c790":p.accent;
 if(p.layout==="arch"){
  arch(c,52,36,648,1158,p.gold,null,4);arch(c,68,55,610,1123,p.gold+"88",null,1);
  const branch=[p.bg,p.tone,p.ink,p.gold,"#647054","#b97479","#d3ad90"];
  bough(c,55,65,1,.88,t,branch);bough(c,665,65,-1,.88,t,branch);
  drawPanel(c,main,p,96,cover?541:505,528,cover?483:469,t,"arch");
  if(!main&&h){
   arch(c,542,123,474,395,p.gold+"aa",p.bg,1.7);halo(c,false,t,p);motif(c,360,689,38,p.gold);divider(c,798,[0,0,0,p.gold]);bough(c,137,565,1,.73,t,branch);bough(c,583,565,-1,.73,t,branch);
  }
 }else if(p.layout==="story"){
  box(c,41,59,638,1152,21,"#fffaf0",p.gold+"80");
  drawPanel(c,main,p,55,76,610,cover?527:495,t,"story");
  c.save();c.translate(54,660);c.rotate(-.4);leaf(c,0,0,97,.45,"#69794c75");flower(c,1,94,28,"#e8bb55",.5);c.restore();
  c.save();c.translate(666,1116);c.scale(-1,-1);leaf(c,0,0,86,.5,"#69794c68");flower(c,3,83,26,"#e4b446",.4);c.restore();
 }else if(night){
  box(c,43,52,634,1174,35,null,p.gold+"b7");
  drawPanel(c,main,p,72,cover?415:396,576,cover?484:504,t,"night");
  if(!main&&h){box(c,87,415,546,467,16,p.bg,p.gold+"88");motif(c,360,601,41,p.gold);divider(c,725,[0,0,0,p.gold]);}

  for(let i=0;i<18;i++){
   const x=84+i*32,y=375+Math.sin(i*.37)*14;
   const light=.55+.40*Math.sin(t*3+i*.61);c.save();c.globalAlpha=light;
   oval(c,x,y,3.6,5,"#f9c578");c.restore();
  }
 }else{
  box(c,45,55,630,1166,74,"#fff8f080",p.gold);
  const petal=[p.bg,p.tone,p.ink,p.gold,"#738564","#c487a2","#d8b4ce"];
  bough(c,62,67,1,1.05,t,petal);bough(c,658,67,-1,1.05,t,petal);
  c.save();c.translate(0,H);c.scale(1,-1);bough(c,51,43,1,.76,-t,petal);bough(c,669,43,-1,.76,-t,petal);c.restore();
  drawPanel(c,main,p,107,cover?472:502,506,cover?525:454,t,"oval");
 }
 c.save();c.globalAlpha=smooth(q.t/.58);
 const textTitle=l==="pa"?p.pa:p.title.toUpperCase();
 const coverTitle=state.coverTitle||d.cover;
 if(p.layout==="story"){
  text(c,textTitle,625,22,muted,true,fam);if(cover)para(c,coverTitle,667,30,24,1,p.ink,true,fam);else divider(c,685,[0,0,0,line]);
  if(cover){
   para(c,state.first,746,55,25,1,p.ink,true,fam);text(c,d.and,808,26,muted,false,fam);para(c,state.second,870,55,25,1,p.ink,true,fam);
   para(c,state.host,1031,32,25,1,p.ink,false,fam);
  }else{
   if(q.id==="main"&&!h)text(c,"ੴ",718,24,muted,true,'"Invite Punjabi", serif');
   para(c,state[q.id+"Title"]||d[q.id],q.id==="main"?775:765,57,24,1,p.ink,true,fam);
   para(c,state[q.id+"When"],877,35,25,2,p.ink,true,fam);
   para(c,state[q.id+"Where"],1062,31,25,4,p.ink,false,fam);
  }
 }else if(night){
  text(c,textTitle,132,24,muted,true,fam);if(cover)para(c,coverTitle,190,33,24,1,p.ink,true,fam);else divider(c,183,[0,0,0,line]);
  if(cover){
   para(c,state.first,250,53,25,1,p.ink,true,fam);text(c,d.and,297,24,muted,false,fam);para(c,state.second,347,53,25,1,p.ink,true,fam);
   para(c,state.host,1027,32,25,1,p.ink,false,fam);
  }else{
   if(q.id==="main"&&!h)text(c,"ੴ",229,24,muted,true,'"Invite Punjabi", serif');
   para(c,state[q.id+"Title"]||d[q.id],q.id==="main"?300:284,57,24,1,p.ink,true,fam);
   para(c,state[q.id+"When"],959,34,25,2,p.ink,true,fam);
   para(c,state[q.id+"Where"],1098,29,25,4,p.ink,false,fam);
  }
 }else{
  const ovalLook=p.layout==="medallion";
  text(c,textTitle,176,23,muted,true,fam);if(cover)para(c,coverTitle,233,33,24,1,p.ink,true,fam);else divider(c,234,[0,0,0,line]);
  if(cover){
   para(c,state.first,308,54,25,1,p.ink,true,fam);text(c,d.and,362,24,muted,false,fam);para(c,state.second,420,54,25,1,p.ink,true,fam);
   para(c,state.host,ovalLook?1055:1104,32,25,1,p.ink,false,fam);
  }else{
   if(q.id==="main"){if(h)motif(c,360,278,14,p.gold);else text(c,"ੴ",277,24,muted,true,'"Invite Punjabi", serif');}
   para(c,state[q.id+"Title"]||d[q.id],q.id==="main"?347:326,56,24,1,p.ink,true,fam);
   para(c,state[q.id+"When"],435,34,25,2,p.ink,true,fam);
   para(c,state[q.id+"Where"],1089,31,25,4,p.ink,false,fam);
  }
 }
 if(q.id==="main")para(c,state.closingLine||d.blessing,1186,25,23,1,muted,true,fam);
 c.restore();
 const fade=q.t<.35?1-smooth(q.t/.35):(duration(state)-t>q.d-q.t+.04?smooth((q.t-q.d+.24)/.24):0);
 if(fade>0){c.fillStyle=p.bg+Math.round(fade*140).toString(16).padStart(2,"0");c.fillRect(0,0,W,H);}
}

function renderGulzar(c,t,state,q){
 const p=styles.gulzar,l=state.language==="en"?"en":"pa",d=copy[l],fam=nativeFont(l),cream="#fffbef";
 const backdrop=c.createLinearGradient(0,0,0,1280);
 backdrop.addColorStop(0,"#e2efeb");backdrop.addColorStop(.68,"#f2eee0");backdrop.addColorStop(1,"#a5c8c7");
 c.fillStyle=backdrop;c.fillRect(0,0,720,1280);
 arch(c,49,42,636,1168,p.gold,cream,2);
 arch(c,70,61,598,1124,"#c0995d",null,1);
 for(let k=0;k<36;k++){
  c.save();c.translate(360,238);c.rotate(k*Math.PI/18);
  oval(c,0,-149,2.8,2.8,"#bd955975");c.restore();
 }
 const petals=[p.bg,p.tone,p.ink,p.gold,"#718e70","#bd7790","#eab6b0"];
 for(const [x,flip] of [[61,1],[659,-1]]){
  bough(c,x,94,flip,.91,t,petals);
  c.save();c.translate(0,1280);c.scale(1,-1);
  bough(c,x,59,flip,1.34,-t,petals);c.restore();
 }
 divider(c,221,[0,0,0,p.gold]);
 const first=q.id==="cover",thanks=q.id==="thanks";
 c.save();c.globalAlpha=smooth(q.t/.42);
 text(c,first?"GULZAR  ·  VIAH":thanks?"WITH LOVE":"WEDDING  ·  CELEBRATIONS",172,21,p.gold,true,"Georgia, serif");
 if(first){
  para(c,state.coverTitle||d.cover,300,46,23,1,p.ink,true,fam);
  para(c,state.first,376,52,25,1,p.accent,true,fam);text(c,d.and,430,26,p.gold,false,fam);
  para(c,state.second,488,52,25,1,p.accent,true,fam);
  drawPanel(c,state.photos?.cover??gallery.gulzar?.img,p,105,540,510,420,t,"arch");
  para(c,state.host,1039,33,24,1,p.ink,false,fam);
 }else if(thanks){
  motif(c,360,348,48,p.gold);
  para(c,l==="pa"?"ਸ਼ੁਕਰੀਆ":"Thank You",496,62,29,1,p.accent,true,fam);
  if(!para(c,state.thankLine||samples[l].thankLine,642,33,24,3,p.ink,false,fam))para(c,samples[l].thankLine,642,33,24,3,p.ink,false,fam);
  divider(c,751,[0,0,0,p.gold]);para(c,state.host,829,27,21,1,p.ink,false,fam);
  for(let i=0;i<9;i++)flower(c,208+i*38,1010+14*Math.sin(i*.84),14+(i%3)*4,petals[5+i%2],t*.16+i*.22);
 }else{
  if(q.id==="main")text(c,"ੴ",269,27,p.gold,true,'"Invite Punjabi", serif');
  para(c,state[q.id+"Title"]||d[q.id],q.id==="main"?333:325,54,24,1,p.accent,true,fam);
  para(c,state[q.id+"When"],419,32,24,2,p.ink,true,fam);
  const eventArt=state.photos?.[q.id]??gallery[q.id==="main"?"gulzar-venue":q.id]?.img;
  drawPanel(c,eventArt,p,107,494,506,414,t,"arch");
  para(c,state[q.id+"Where"],1012,32,25,4,p.ink,false,fam);
  if(q.id==="main")para(c,state.closingLine||d.blessing,1138,23,20,1,p.accent,true,fam);
 }
 c.restore();
 const fade=q.t<.3?1-smooth(q.t/.3):smooth((q.t-q.d+.23)/.23);
 if(fade>0){c.fillStyle="#fff9ed"+Math.round(fade*154).toString(16).padStart(2,"0");c.fillRect(0,0,720,1280);}
}
function renderLotus(c,t,state,q){
 const p=styles.lotus,l=state.language==="en"?"en":"pa",d=copy[l],f=nativeFont(l),soft="#936e48",rose="#684a5c";
 const g=c.createLinearGradient(0,0,0,1280);g.addColorStop(0,"#f7e8ce");g.addColorStop(.36,"#fffaf0");g.addColorStop(.78,"#fffaf0");g.addColorStop(1,"#d8e7e3");
 c.fillStyle=g;c.fillRect(0,0,720,1280);
 box(c,31,36,658,1204,34,null,p.gold+"9e");
 box(c,43,48,634,1180,29,null,p.gold+"72");
 arch(c,63,65,590,1138,p.gold,null,2.2);
 const menu=[p.bg,p.tone,p.ink,p.gold,"#6b967c","#b95f80","#e5a5af"];
 for(let i=0;i<=28;i++){
  const x=71+i*20.6, y=188-112*Math.sin(Math.PI*i/28);
  c.save();c.translate(x,y);c.rotate((i-14)*.076);
  motif(c,0,0,7+(i%3)*1.6,i%2?"#c59e6799":"#a2824d91");c.restore();
 }
 for(const [x,sign] of [[47,1],[673,-1]]){
  c.save();c.translate(0,1280);c.scale(1,-1);bough(c,x,62,sign,.95,-t,menu);c.restore();
 }
 for(let i=0;i<11;i++){
  const x=132+i*46,y=1194+18*Math.sin(i*1.2);
  flower(c,x,y,12+(i%3)*5,menu[5+i%2],i*.45+t*.12);
 }
 c.save();c.globalAlpha=smooth(q.t/.42);c.translate(0,8*(1-smooth(q.t/.62)));
 text(c,"GOLDEN  ·  LOTUS",220,20,soft,true,"Georgia, serif");
 if(q.id==="cover"){
  text(c,"ੴ",272,30,soft,true,'"Invite Punjabi", serif');
  para(c,state.coverTitle||d.cover,330,40,23,1,p.ink,true,f);
  drawPanel(c,state.photos?.cover??gallery.lotus?.img,p,123,378,474,358,t,"arch");
  para(c,state.first,819,52,25,1,rose,true,f);text(c,d.and,876,24,soft,false,f);
  para(c,state.second,938,52,25,1,rose,true,f);
  divider(c,1003,[0,0,0,soft]);
  para(c,state.host,1058,28,23,2,p.ink,false,f);
 }else if(q.id==="family"){
  motif(c,360,310,32,p.gold);
  para(c,l==="pa"?"ਸਪਰਿਵਾਰ ਸੱਦਾ":"Together with our families",421,43,24,2,rose,true,f);
  para(c,state.familyOne||samples[l].familyOne,550,34,24,1,p.ink,false,f);
  para(c,state.first,617,48,25,1,rose,true,f);
  text(c,d.and,701,23,soft,false,f);
  para(c,state.second,778,48,25,1,rose,true,f);
  para(c,state.familyTwo||samples[l].familyTwo,851,34,24,1,p.ink,false,f);
  divider(c,970,[0,0,0,soft]);para(c,state.host,1030,26,20,2,p.ink,false,f);
 }else if(q.id==="thanks"){
  motif(c,360,345,51,p.gold);
  para(c,l==="pa"?"ਦਿਲੋਂ ਧੰਨਵਾਦ":"Thank You",521,62,30,1,rose,true,f);
  if(!para(c,state.thankLine||samples[l].thankLine,654,35,23,3,p.ink,false,f))para(c,samples[l].thankLine,654,35,23,3,p.ink,false,f);
  divider(c,794,[0,0,0,soft]);para(c,state.host,865,28,23,2,p.ink,false,f);
 }else{
  if(q.id==="main")text(c,"ੴ",269,27,soft,true,'"Invite Punjabi", serif');
  para(c,state[q.id+"Title"]||d[q.id],q.id==="main"?341:321,52,24,1,rose,true,f);
  divider(c,387,[0,0,0,soft]);
  para(c,state[q.id+"When"],456,31,23,2,p.ink,true,f);
  const art=state.photos?.[q.id]??gallery[q.id==="main"?"lotus-venue":q.id]?.img;
  drawPanel(c,art,p,110,524,500,370,t,"arch");
  para(c,state[q.id+"Where"],991,29,24,4,p.ink,false,f);
  if(q.id==="main")para(c,state.closingLine||d.blessing,1100,25,21,1,rose,true,f);
 }
 c.restore();
 const alpha=q.t<.29?1-smooth(q.t/.29):smooth((q.t-q.d+.22)/.22);
 if(alpha>0){c.fillStyle="#fff8e9"+Math.round(alpha*140).toString(16).padStart(2,"0");c.fillRect(0,0,720,1280);}
}
const familyLayouts={
 scrapbook:[88,545,544,399,"night"],
 facets:[105,420,510,405,"arch"],
 editorial:[86,220,548,373,"night"],
 radial:[102,506,516,419,"oval"],
 gateway:[101,544,518,407,"arch"],
 cinema:[49,395,622,438,"night"],
 garden:[82,531,556,416,"arch"],
 scroll:[116,496,488,410,"arch"],
 diorama:[69,541,582,392,"night"],
 panorama:[48,223,624,356,"night"],
 portrait:[86,373,548,494,"oval"]
};
function libraryFit(c,content,x,y,size,limit,width,color,family,bold=true){
 c.save();c.translate(x-360,0);
 for(let n=size;n>=19;n-=2){
  if(lines(c,content,n,bold,family,width).length<=limit){
   const ll=lines(c,content,n,bold,family,width);
   for(let i=0;i<ll.length;i++)text(c,ll[i],y+(i-(ll.length-1)/2)*n*1.3,n,color,bold,family);
   c.restore();return;
  }
 }
 c.restore();
}
function eventIllustration(c,q,p,x,y,w,h,t,code){
 c.save();box(c,x,y,w,h,14,p.tone,p.gold+"90");c.clip();
 const at=(t*.43+code*.13), light=p.bg;
 c.globalAlpha=.75;
 for(let k=0;k<28;k++){
  const x0=x+(k*103+code*13)%Math.floor(w),y0=y+22+(k*97+code*25)%Math.floor(h-36);
  oval(c,x0,y0,1+(k%3),1+(k%3),p.gold+((k%2)?"99":"55"));
 }
 c.globalAlpha=1;
 if(q.id==="jaggo"){
  const bloom=[p.bg,p.tone,p.ink,p.gold,p.accent,p.gold,light];
  bough(c,x+22,y+29,1,.88,at,bloom);bough(c,x+w-22,y+29,-1,.88,-at,bloom);
  divider(c,y+h*.65,[0,0,0,p.gold]);motif(c,360,y+h*.47,43,p.gold);
 }else{
  for(let k=0;k<4;k++)arch(c,y+43+k*14,x+w*.13+k*13,w*.74-k*26,h*.66-k*14,p.gold+"a0",null,2);
  c.fillStyle=p.gold;
  for(const dx of [-98,-49,0,49,98]){
   const y0=y+h*.45+Math.abs(dx)*.36;
   c.fillRect(360+dx-1,y+48,2,y0-y-47);
   oval(c,360+dx,y0,7,11,p.gold);
   oval(c,360+dx,y0,2,4,light);
  }
  divider(c,y+h*.76,[0,0,0,p.gold]);
 }
 c.restore();
}
function renderWeddingLibrary(c,t,state,q,p){
 const l=state.language==="en"?"en":"pa",f=nativeFont(l);
 const group=traditionFor(state.style),d=sampleBanks[group][l],first=q.id==="cover",code=String(state.style).split("").reduce((a,b)=>a+b.charCodeAt(0),0);
 const night=/^#(?:1[0-9a-f]|2[0-9a-f])/i.test(p.bg),ink=p.ink,accent=night?p.gold:p.accent;
 const motion=smooth(q.t/.64);
 const gradient=c.createLinearGradient(0,0,720,1280);
 gradient.addColorStop(0,p.bg);gradient.addColorStop(.78,p.bg);gradient.addColorStop(1,p.tone);c.fillStyle=gradient;c.fillRect(0,0,W,H);
 halo(c,night,t,p);
 let [x,y,w,h,shape]=familyLayouts[p.form]||familyLayouts.gateway;
 const title=state[q.id+"Title"]||d[q.id+"Title"];
 if(!first){x=p.form==="editorial"?85:x;y=p.form==="panorama"?520:504;h=385;}
 c.save();c.globalAlpha=motion;
 // Separate graphic families retain structure and leave safe room for long names.
 switch(p.form){
  case "facets":
   for(let j=0;j<6;j++){c.save();c.translate(j%2?720:0,100+j*130);if(j%2)c.scale(-1,1);prism(c,[[0,-78],[125,-32],[89,55],[0,125]],p.gold+((j%2)?"39":"24"),p.gold+"99");c.restore();}
   arch(c,52,50,620,1158,p.gold+"aa",null,2);
   break;
  case "scrapbook":
   for(const [dx,dy,a] of [[-18,16,-.052],[14,-8,.045]]){
    c.save();c.translate(360+dx,y+h/2+dy);c.rotate(a);box(c,-w/2-7,-h/2-7,w+14,h+14,7,p.tone,p.gold+"90");c.restore();
   }
   break;
  case "editorial":
   c.fillStyle=p.gold;c.fillRect(54,95,3,1010);c.fillRect(54,95,97,3);c.fillRect(570,1102,94,2);
   break;
  case "garden": {
   const floral=[p.bg,p.tone,p.ink,p.gold,p.accent,"#cf7b91","#efb0bb"];
   bough(c,52,71,1,1.09,t,floral);bough(c,665,88,-1,.72,t,floral);
   c.save();c.translate(0,H);c.scale(1,-1);bough(c,660,56,-1,.78,-t,floral);c.restore();
   break;
  }
  case "gateway":
   arch(c,50,42,636,1140,p.gold, null,3);arch(c,66,61,598,1105,p.gold+"77",null,1.4);
   break;
  case "scroll":
   box(c,77,95,566,1080,25,p.bg,p.gold+"af");box(c,58,128,604,28,14,p.gold+"80",p.gold);box(c,58,1117,604,28,14,p.gold+"80",p.gold);
   break;
  case "radial":
   c.save();c.translate(360,first?625:680);
   for(let j=0;j<14;j++){c.rotate(2*Math.PI/14);oval(c,0,-271-Math.sin(j+code)*8,24,67,p.gold+"29",0);}
   c.restore();
   break;
  case "cinema":
   box(c,35,50,650,1145,22,null,p.gold+"85");for(let j=0;j<9;j++)box(c,48+j*71,1204,34,13,4,p.gold+"80");
   break;
  case "diorama":
   oval(c,360,y+h+17,280,51,p.gold+"38");box(c,47,83,626,1092,59,null,p.gold+"9c");break;
  case "panorama":
   for(let j=0;j<6;j++){c.beginPath();c.ellipse(360,1040+j*20,165+j*25,21+j*13,0,0,2*Math.PI);c.strokeStyle=p.gold+"50";c.lineWidth=1.5;c.stroke();}
   break;
  default:
   c.fillStyle=p.tone;c.fillRect(34,90,174,1086);box(c,51,73,618,1129,38,null,p.gold+"a9");
 }
 const picture=state.photos?.[q.id]??gallery[state.style+"-"+q.id]?.img;
 if(picture){
  const offset=(1-motion)*(p.form==="editorial"||p.form==="panorama"?-19:p.form==="garden"?18:0);
  drawPanel(c,picture,p,x+offset,y,w,h,t,shape);
 }else if(first||q.id==="main"){
  eventIllustration(c,q,p,x,y,w,h,t,code);
 }else eventIllustration(c,q,p,x,y,w,h,t,code);
 const textTag=(p.title.length>25)?p.title:p.title.toUpperCase();
 text(c,textTag,132,Math.min(21,480/p.title.length*1.08),accent,true,"Georgia, serif");
 if(first){
  const bottom=["editorial","panorama"].includes(p.form);
  const mid=p.form==="portrait"||p.form==="cinema"||p.form==="facets";
  const brandTitle=state.coverTitle||d.coverTitle;
  const namesY=bottom?772:mid?279:340;
  const photoTop=bottom?195:mid?188:207;
  libraryFit(c,brandTitle,360,photoTop,bottom?34:42,1,525,accent,f);
  libraryFit(c,state.first,360,namesY-53,bottom?53:49,1,554,ink,f);
  text(c,l==="pa"?"ਅਤੇ":"and",namesY+8,24,accent,false,f);
  libraryFit(c,state.second,360,namesY+65,bottom?53:49,1,554,ink,f);
  divider(c,bottom?939:1021,[0,0,0,p.gold]);
  libraryFit(c,state.host,360,bottom?1009:1090,32,2,535,ink,f,false);
 }else{
  if(group==="sikh"&&q.id==="main")text(c,"ੴ",220,29,accent,true,'"Invite Punjabi", serif');
  libraryFit(c,title,360,group==="sikh"&&q.id==="main"?315:280,53,1,570,ink,f);
  divider(c,352,[0,0,0,p.gold]);
  libraryFit(c,state[q.id+"When"],360,422,32,2,560,accent,f);
  libraryFit(c,state[q.id+"Where"],360,997,31,4,535,ink,f,false);
  if(q.id==="main")libraryFit(c,state.closingLine||d.closingLine,360,1134,25,2,536,accent,f);
 }
 c.restore();
 const alpha=q.t<.32?1-smooth(q.t/.32):smooth((q.t-q.d+.25)/.25);
 if(alpha>0){c.fillStyle=p.bg+Math.round(alpha*150).toString(16).padStart(2,"0");c.fillRect(0,0,720,1280);}
}
function renderBrand(c,t,p){
 const night=p.layout==="night",cream=p.bg||"#fff4e8",gold=p.gold||"#a88150";
 const x=night?"#fff5db":p.ink||"#4c3b57", muted=night?"#e9c792":p.accent;
 const g=c.createLinearGradient(0,0,720,1280);g.addColorStop(0,cream);g.addColorStop(1,p.tone||"#ebd9de");
 c.fillStyle=g;c.fillRect(0,0,720,1280);
 arch(c,76,60,600,1124,gold,null,2);
 halo(c,night,t,{gold});divider(c,733,[0,0,0,gold]);
 c.save();c.globalAlpha=smooth(t/.30);
 motif(c,360,428,57,gold);
 text(c,"CREATED BY",540,23,muted,true,"Georgia, serif");
 text(c,"The Poster Wala",620,58,x,true,"Georgia, serif");
 text(c,"theposterwala.in",826,40,x,true,"Georgia, serif");
 text(c,"Make your own wedding invitation",906,23,muted,false,"Georgia, serif");
 c.restore();
}
function prism(c,shape,fill,stroke=null){
 c.beginPath();for(const [i,p] of shape.entries())i?c.lineTo(...p):c.moveTo(...p);c.closePath();
 if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}
}
function wax(c,x,y,r,p,a=1){
 c.save();c.globalAlpha*=a;
 const g=c.createRadialGradient(x-r*.32,y-r*.37,r*.12,x,y,r*1.15);
 g.addColorStop(0,"#ba717a");g.addColorStop(.52,p.accent||"#8b444f");g.addColorStop(1,"#573342");
 c.beginPath();for(let i=0;i<96;i++){const t=i/96*2*Math.PI,k=r*(1+.033*Math.sin(7*t)+.025*Math.cos(11*t));const a=x+k*Math.cos(t),b=y+k*Math.sin(t);i?c.lineTo(a,b):c.moveTo(a,b);}c.closePath();c.fillStyle=g;
 c.shadowColor="#49362e88";c.shadowBlur=13;c.shadowOffsetY=7;c.fill();c.shadowBlur=0;c.shadowOffsetY=0;
 c.beginPath();c.arc(x,y,r*.76,0,2*Math.PI);c.strokeStyle="#edcd927a";c.lineWidth=1.6;c.stroke();
 motif(c,x,y,r*.63,p.gold||"#b98c50");c.restore();
}
function foldDesign(c,x,y,w,h,col,p){
 box(c,x,y,w,h,8,col,p.gold||"#b98c50");
 box(c,x+12,y+12,w-24,h-24,5,null,(p.gold||"#b98c50")+"9b");
 for(let i=0;i<8;i++)motif(c,x+w/2,y+31+i*(h-62)/7,6+(i%2)*3,(p.gold||"#b98c50")+"b3");
}
function renderOpening(c,state,pos){
 const v=styles[state.style]||styles.phulkari,gold=v.gold||"#bc935c",col=v.bg||"#fff4e8",deep=v.ink||"#553745",accent=v.accent||"#7f4658",night=v.layout==="night";
 const kind=openingFor(state),t=pos.t,f=nativeFont(state.language),p={...v,gold,accent};
 // Real, editable cover underneath the card. The opening never makes an extra copy of the invited names.
 render(c,1.53,{...state,opening:"none"});
 if(t>=2.38){
  const wipe=1-smooth((t-2.38)/.37);
  if(wipe>0){c.fillStyle="#fff5e5"+Math.round(wipe*255).toString(16).padStart(2,"0");c.fillRect(0,0,W,H);}
  return;
 }
 c.save();
 const paper=c.createLinearGradient(20,25,650,1200);
 paper.addColorStop(0,night?"#222f49":col);paper.addColorStop(1,night?"#121829":v.tone||"#e6ced5");
 c.fillStyle=paper;c.fillRect(0,0,W,H);
 const trim=[col,v.tone||"#edc4ce",deep,gold,"#667959","#d5909b","#edbfc1"];
 arch(c,60,58,604,1143,gold+"af",null,2.2);
 bough(c,52,68,1,.93,t,trim);bough(c,668,68,-1,.93,t,trim);
 halo(c,night,t,p);
 para(c,state.coverTitle||(state.language==="en"?"Wedding Invitation":"ਵਿਆਹ ਦਾ ਸੱਦਾ"),350,34,25,1,night?"#fff5d8":deep,true,f);
 divider(c,394,[0,0,0,gold]);
 const op=smooth((t-.74)/1.34),a=smooth((t-.82)/.78);
 if(kind==="envelope"){
  const X=105,Y=556,Wd=510,Hd=305,U=Y+Hd;
  box(c,X,Y,Wd,Hd,12,"#af805b",gold);
  const y=Y+31-op*142,h=244;
  c.save();c.shadowColor="#46291944";c.shadowBlur=18;c.shadowOffsetY=9;
  box(c,X+23,y,Wd-46,h,9,"#fff8e8",gold);c.restore();
  box(c,X+36,y+13,Wd-72,h-26,3,null,gold+"9e");
  para(c,state.host||(state.language==="en"?"You are invited":"ਸੱਦਾ ਪੱਤਰ"),y+73,25,18,1,deep,true,f);
  para(c,state.first,y+124,34,25,1,deep,true,f);
  para(c,state.second,y+175,34,25,1,deep,true,f);
  const front=c.createLinearGradient(0,Y,0,U);front.addColorStop(0,"#efe0c4");front.addColorStop(1,"#dfc0a4");
  prism(c,[[X,Y],[X+Wd,Y],[X+Wd,U],[X,U]],null,gold);
  prism(c,[[X,Y],[360,Y+Hd*.66],[X+Wd,Y],[X+Wd,U],[X,U]],front,gold);
  prism(c,[[X,U],[360,Y+Hd*.46],[X+Wd,U]],"#eedbc0",gold+"bc");
  const tip=Y+Hd*.66*(1-a)-116*a;
  if(a<.65){prism(c,[[X,Y],[X+Wd,Y],[360,tip]],a<.5?"#f5e3c5":"#ddbe9c",gold);wax(c,360,tip,33,p,1-a);}
  for(let i=0;i<12;i++){motif(c,X+27+(Wd-54)*i/11,U-19,5,gold);}
 }else{
  const lx=113,rx=607,y=511,h=414,cx=360;
  const opening=smooth((t-.35)/1.53),w=(cx-lx)*(1-opening);
  c.save();c.shadowColor="#301b3458";c.shadowBlur=19;c.shadowOffsetY=9;
  box(c,lx,y,rx-lx,h,12,"#fff6e9",gold);c.restore();
  box(c,lx+14,y+14,rx-lx-28,h-28,8,null,gold+"88");
  para(c,state.host||(state.language==="en"?"Together with our families":"ਪਰਿਵਾਰਾਂ ਵੱਲੋਂ ਸੱਦਾ"),y+91,26,20,1,deep,true,f);
  para(c,state.first,y+171,43,25,1,deep,true,f);
  text(c,state.language==="en"?"and":"ਅਤੇ",y+225,24,accent,false,f);
  para(c,state.second,y+279,43,25,1,deep,true,f);
  if(w>2){
   const skew=opening*52;
   prism(c,[[lx,y],[lx+w,y+skew],[lx+w,y+h-skew],[lx,y+h]],"#704255",gold);
   prism(c,[[rx,y],[rx-w,y+skew],[rx-w,y+h-skew],[rx,y+h]],"#704255",gold);
   if(w>32){
    for(let i=0;i<7;i++){motif(c,lx+w*.50,y+52+i*51,12,gold);motif(c,rx-w*.50,y+52+i*51,12,gold);}
   }
  }
  if(opening<.42)wax(c,360,y+h*.51,38,p,1-opening*2);
 }
 if(t>2.13){c.fillStyle="#fff5e5"+Math.round(smooth((t-2.13)/.25)*255).toString(16).padStart(2,"0");c.fillRect(0,0,W,H);}
 c.restore();
}
function nativeFont(l){return l==="en"?'Georgia, "Invite Punjabi", serif':'"Invite Punjabi", Georgia, serif';}
