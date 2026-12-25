import {hasPhotoAlpha,drawTransparentPhoto} from "./photo-alpha.js?v=1";
// Sikh/Punjabi-specific scene art and hand-painted textile motion.
const W=720,H=1280,T=Math.PI*2;
const cap=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=cap(x);return x*x*(3-2*x);};
const theme={
 intro:{gold:"#f3c484",silk:"#264852",green:"#284a4a",ink:"#102e38",thread:["#f0ba70","#9ac9b8","#fff2bb"]},
 cover:{gold:"#edc586",silk:"#244e58",green:"#375b50",ink:"#102939",thread:["#f3af6b","#fad891","#9ec7b1"]},
 jaggo:{gold:"#ffcd88",silk:"#653651",green:"#503655",ink:"#261d3b",thread:["#f19162","#ffbd59","#e595a2"]},
 main:{gold:"#eac991",silk:"#316372",green:"#4f7776",ink:"#173542",thread:["#c2d8c5","#efc993","#f5e9c0"]},
 reception:{gold:"#efc17e",silk:"#36395a",green:"#3b4667",ink:"#141d31",thread:["#df9f6d","#f5cf8d","#c8a6aa"]},
 brand:{gold:"#f3cd87",silk:"#3b4365",green:"#293d59",ink:"#131d32",thread:["#efae7c","#d0ad9d","#a8c9c6"]}
};
const glyphs=new Map();
function dot(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=col;c.fill();}
function sprite(color,shape){
 const key=color+shape;if(glyphs.has(key))return glyphs.get(key);
 const cv=document.createElement("canvas");cv.width=66;cv.height=66;const c=cv.getContext("2d");c.translate(33,33);
 c.lineCap="round";c.strokeStyle=color;c.lineWidth=1.5;
 if(shape==="diamond"){
  for(let i=1;i<=5;i++){
   const d=6+i*4;c.beginPath();c.moveTo(0,-d);c.lineTo(d*.75,0);c.lineTo(0,d);c.lineTo(-d*.75,0);c.closePath();c.stroke();
  }
  dot(c,0,0,2.3,color);
 }else{
  for(let j=0;j<8;j++){
   c.save();c.rotate(j*T/8);c.beginPath();c.moveTo(0,-27);c.lineTo(-6,-16);c.lineTo(0,-5);c.lineTo(6,-16);c.closePath();c.stroke();c.restore();
  }
  dot(c,0,0,3.2,color);
 }
 glyphs.set(key,cv);return cv;
}
function emblem(c,x,y,n,col,rot=0,shape="diamond"){
 c.save();c.translate(x,y);c.rotate(rot);c.drawImage(sprite(col,shape),-n,-n,2*n,2*n);c.restore();
}
function drawBackdrop(c,img,t){
 if(!img?.width)return;
 if(img.dataset?.photoName&&hasPhotoAlpha(img)){drawTransparentPhoto(c,img,76,118,568,475);return;}
 const scale=Math.max(W/img.width,H/img.height)*(1.05+.028*smooth(t/8)),ow=img.width*scale,oh=img.height*scale;
 c.drawImage(img,(W-ow)/2+Math.sin(t*.34)*7,(H-oh)/2+Math.cos(t*.35)*4,ow,oh);
}
function textileSides(c,t,p,id){
 const reserved=id==="main",wide=id==="jaggo"?69:id==="reception"?54:66;
 for(const dir of [1,-1]){
  c.save();if(dir===-1){c.translate(W,0);c.scale(-1,1);}
  const swing=Math.sin(t*.99+(dir===1?.1:.75))*(reserved?3.2:8);
  const g=c.createLinearGradient(0,0,wide,0);
  g.addColorStop(0,p.ink+"f3");g.addColorStop(.53,p.silk+"c7");g.addColorStop(1,p.green+"28");
  c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(wide+14,0);c.bezierCurveTo(wide*.49+swing,364,wide*.54+swing,834,wide+7,1280);c.lineTo(0,H);c.closePath();c.fill();
  c.strokeStyle=p.gold+"98";c.lineWidth=1.9;c.stroke();
  for(let j=0;j<18;j++){
   const y=34+j*71,x=22+Math.sin(j*.51+t*.85)*(reserved?2:6);
   c.globalAlpha=.55+.37*Math.sin(j*.88+t*.94)**2;
   emblem(c,x,y,12+(j%3===0?3:0),p.thread[j%3],Math.sin(t*.6+j*.4)*.15,j%3?"diamond":"sun");
  }
  c.restore();
 }
}
function stitchToran(c,t,p,id){
 const count=id==="main"?5:9;
 c.save();
 for(let j=0;j<count;j++){
  const x=(j+.55)*W/count,i=(j+.5)/count,len=29+56*Math.sin(Math.PI*i)+(j%2)*13;
  const swing=Math.sin(t*1.7+j*.68)*(id==="main"?4:8);
  c.strokeStyle=p.gold+"9c";c.lineWidth=1.4;c.beginPath();c.moveTo(x,12);c.quadraticCurveTo(x+swing*.25,len*.61,x+swing,len);c.stroke();
  for(let k=1;k<=3;k++)dot(c,x+swing*(k/4)**2,12+(len-12)*k/4,1.9,p.thread[(j+k)%3]);
  emblem(c,x+swing,len,18+(j%3)*2,p.thread[j%3],swing*.024,j%2?"diamond":"sun");
 }
 c.restore();
}
function ambient(c,t,p,id){
 const reserved=id==="main";
 c.save();
 for(let i=0;i<(reserved?17:42);i++){
  const x=43+(i*103)%632, y=123+(i*197)%982, flick=(.5+.5*Math.cos(t*(1.3+i%7*.1)+i*.53));
  c.globalAlpha=(reserved?.24:.51)*flick;
  const r=reserved?1.3:1.8+(i%3)*.53;
  dot(c,x+Math.sin(t*.72+i)*4,y-Math.sin(t*.46+i)*7,r,p.thread[i%3]);
 }
 c.restore();
 if(reserved){
  c.save();c.strokeStyle="#e6dcc28b";c.lineWidth=1.6;
  for(let j=0;j<6;j++){
   const z=(t*.22+j/6)%1;c.globalAlpha=(1-z)*.45;
   c.beginPath();c.ellipse(353+j*9,886+j*10,18+z*54,2.2+z*4,0,0,T);c.stroke();
  }c.restore();
 }
}
function silkOpen(c,t,p){
 const f=smooth((t-.12)/2.24);
 if(f>.998)return;
 for(const side of [1,-1]){
  c.save();if(side===-1){c.translate(W,0);c.scale(-1,1);}
  const v=370*(1-f),g=c.createLinearGradient(0,0,Math.max(v,11),0);
  g.addColorStop(0,p.ink);g.addColorStop(.58,p.silk);g.addColorStop(.82,p.green);g.addColorStop(1,p.ink);
  c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(v,0);c.bezierCurveTo(v*.83,280,v*.92,830,v+14,H);c.lineTo(0,H);c.closePath();c.fill();
  c.lineWidth=2.8;c.strokeStyle=p.gold;c.stroke();c.clip();
  for(let row=0;row<14;row++)for(let col=0;col<5;col++)emblem(c,20+col*68+(row%2)*24,48+row*93,26,p.thread[(row+col)%3],.13,col%2?"diamond":"sun");
  c.restore();
 }
}
function words(c,value,y,size,color,l,lines=1,width=520,weight=700){
 const ff=l==="pa"?'"Invite Punjabi", Georgia, serif':'Georgia,"Invite Punjabi",serif';
 c.save();c.textAlign="center";c.textBaseline="middle";c.fillStyle=color;
 c.shadowColor="#0c202ded";c.shadowBlur=11;c.shadowOffsetY=2;
 const para=String(value??"").trim().split(/\n/).filter(Boolean);
 for(let px=size;px>=18;px--){
  const rows=[];c.font=`${weight} ${px}px ${ff}`;
  for(const p of para){
   let line="";
   for(const w of p.split(/\s+/)){const n=line?line+" "+w:w;if(line&&c.measureText(n).width>width){rows.push(line);line=w;}else line=n;}
   if(line)rows.push(line);
  }
  if(rows.length>lines||rows.some(z=>c.measureText(z).width>width))continue;
  for(const [i,z] of rows.entries())c.fillText(z,360,y+(i-(rows.length-1)*.5)*px*1.31);
  break;
 }
 c.restore();
}
function rule(c,y,p,age){
 c.save();c.strokeStyle=p.gold;c.lineWidth=1.3;c.beginPath();
 c.moveTo(150,y);c.lineTo(325,y);c.moveTo(395,y);c.lineTo(570,y);c.stroke();
 emblem(c,360,y,16,p.gold,.06*Math.sin(age));c.restore();
}
export const virsaArt={cover:"phulkari-light-cover.webp",jaggo:"phulkari-light-jaggo.webp",main:"phulkari-light-karaj.webp",reception:"phulkari-light-reception.webp"};
export function renderVirsa(c,t,state,shot,images,fallback){
 const id=shot.id,p=theme[id]??theme.cover,slot=id==="intro"?"cover":id==="brand"?"reception":id,l=state.language==="pa"?"pa":"en";
 const ivory="#fff7de",gold="#f8df9e";
 c.fillStyle=p.ink;c.fillRect(0,0,W,H);drawBackdrop(c,images[slot],t);
 if(id!=="intro"){
  const g=c.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#13273e0c");g.addColorStop(.36,"#13273e08");g.addColorStop(.52,p.ink+"56");g.addColorStop(.71,p.ink+"bd");g.addColorStop(.91,p.ink+"b5");g.addColorStop(1,p.ink+"75");
  c.fillStyle=g;c.fillRect(0,0,W,H);
 }else silkOpen(c,shot.t,p);
 textileSides(c,t,p,id);stitchToran(c,t,p,id);ambient(c,t,p,id);
 if(id==="intro")return;
 c.save();c.globalAlpha=smooth(shot.t/.64);c.translate(0,16*(1-c.globalAlpha));
 if(id==="brand"){
  words(c,"CREATED BY",719,22,gold,"en");
  words(c,"The Poster Wala",803,58,ivory,"en");
  rule(c,872,p,t);words(c,"theposterwala.in",925,33,gold,"en");
 }else if(id==="cover"){
  words(c,l==="pa"?"ਫੁਲਕਾਰੀ ਦੀ ਲੋਅ":"PHULKARI LIGHT",615,22,gold,l);
  words(c,state.coverTitle||fallback.coverTitle,686,38,ivory,l);
  rule(c,734,p,t);
  words(c,state.first,798,59,ivory,l);words(c,l==="pa"?"ਅਤੇ":"&",860,27,gold,l);
  words(c,state.second,924,59,ivory,l);words(c,state.host,1037,28,ivory,l,2,505,400);
 }else{
  if(id==="main")words(c,"ੴ",606,25,gold,"pa",1,480);
  words(c,state[id+"Title"]||fallback[id+"Title"],716,58,ivory,l);
  rule(c,784,p,t);
  words(c,state[id+"When"],850,32,gold,l,2,495);
  words(c,state[id+"Where"],973,31,ivory,l,4,493,400);
  if(id==="main")words(c,state.closingLine||fallback.closingLine,1105,23,gold,l,2,511,400);
 }
 c.restore();
}
