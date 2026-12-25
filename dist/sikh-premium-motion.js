import {hasPhotoAlpha,drawTransparentPhoto} from "./photo-alpha.js?v=1";
// Separate pencil, silk, glass, water, paper, print and stage motion vocabularies.
const W=720,H=1280,T=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>(x=clamp(x),x*x*(3-2*x));
const rand=(n,s=0)=>{let a=Math.sin(n*131.797+s*45.556+17)*47581.134;return a-Math.floor(a);};
const rgba=(s,a)=>`rgba(${parseInt(s.slice(1,3),16)},${parseInt(s.slice(3,5),16)},${parseInt(s.slice(5,7),16)},${a})`;
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,T);c.fill();}
function oval(c,x,y,a,b,rot=0){c.beginPath();c.ellipse(x,y,a,b,rot,0,T);}
function poly(c,vs,fill,stroke){c.beginPath();c.moveTo(...vs[0]);for(const v of vs.slice(1))c.lineTo(...v);c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
function line(c,vs,stroke){c.beginPath();c.moveTo(...vs[0]);for(const v of vs.slice(1))c.lineTo(...v);c.strokeStyle=stroke;c.stroke();}
function backdrop(c,img,t,p,slot){
 c.fillStyle=p.bg;c.fillRect(0,0,W,H);
 if(img?.dataset?.photoName&&hasPhotoAlpha(img)){drawTransparentPhoto(c,img,70,735,580,475);}
 else if(img?.width){
  const scale=Math.max(W/img.width,H/img.height)*(1.034+.022*Math.sin(t*.18)**2);
  const dx=Math.sin(t*.35)*8*(p.motion==="stage"?1.8:1),dy=Math.cos(t*.29+2)*8;
  c.drawImage(img,(W-img.width*scale)/2+dx,(H-img.height*scale)/2+dy,img.width*scale,img.height*scale);
 }
 if(slot==="intro")return;
 const a=p.dark?.75:.74, g=c.createLinearGradient(0,0,0,H);
 for(const [i,k] of [[0,.12],[.09,.72],[.19,a],[.50,a],[.67,.69],[.76,.20],[.88,.03],[1,0]])g.addColorStop(i,rgba(p.tint,k));
 c.fillStyle=g;c.fillRect(0,0,W,H);
 // Feather sideways too, preserving decorated edges and the lower illustration.
 const sides=c.createLinearGradient(0,0,W,0);
 for(const [i,k] of [[0,0],[.16,.06],[.34,.27],[.66,.27],[.84,.06],[1,0]])sides.addColorStop(i,rgba(p.tint,k));
 c.save();c.beginPath();c.ellipse(W*.5,H*.32,W*.50,H*.55,0,0,T);c.clip();c.fillStyle=sides;c.fillRect(0,0,W,.65*H);c.restore();
}
function effects(c,t,p,slot){
 const quiet=slot==="main", k=quiet?.32:1;
 c.save();c.lineCap="round";c.lineJoin="round";
 switch(p.motion){
 case "night":{
  for(let i=0;i<44;i++){
   let x=18+rand(i,3)*684,y=29+rand(i,4)*1230;
   if(x>140&&x<580&&y<880&&y>165)continue;
   let f=.5+.5*Math.sin(t*1.19+i*1.7);
   dot(c,x+Math.sin(t*.63+i)*7,y,1+2*f,rgba("#e7d8ad",k*(.24+.60*f)));
  }
  for(let j=0;j<=6;j++){let a=(t*.19+j/7)%1;c.lineWidth=1;c.strokeStyle=rgba("#c6d7e8",k*(1-a)*.57);oval(c,355,1012+j*29,8+a*145,a*6+t%1,0);c.stroke();}
  break;
 }
 case "wind":{
  for(let i=0;i<21;i++){
   let a=(t*(.041+.035*rand(i,5))+rand(i,6))%1,x=(i%2?W-1:1)+(i%2?-1:1)*(8+rand(i,7)*100+22*Math.sin(t*.81+i)),y=1120-a*980;
   c.save();c.translate(x,y);c.rotate(t*.4+2*i);c.scale(.72+rand(i,9)*.7,1);
   c.globalAlpha=k*(.22+.54*Math.sin(Math.PI*a));
   for(let j=0;j<5;j++){let q=j*T/5;dot(c,6*Math.cos(q),6*Math.sin(q),2.7,["#d18e23","#edbe43","#f7db70"][i%3]);}
   dot(c,0,0,2.3,"#755321");c.restore();
  }
  for(let j=0;j<8;j++){
   const x=19+j*97,y=1280,wind=Math.sin(t*1.6+j*.78)*11;
   c.strokeStyle=rgba("#60763e",k*.56);c.lineWidth=1.8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+wind,y-52,x+wind*2,y-98-(j%3)*7);c.stroke();
   dot(c,x+wind*2,y-98-(j%3)*7,3.8,rgba("#f6c752",k*.88));
  }
  break;
 }
 case "loom":{
  for(let d=0;d<=1;d++)for(let i=0;i<11;i++){
   const x=d?W-36:36,y=100+i*112;const s=15+5*Math.sin(t*1.4+i+.8*d);
   c.lineWidth=1.8;let z=d?-1:1;
   poly(c,[[x,y-s],[x+z*s,y],[x,y+s],[x-z*s,y]],null,rgba(["#f5bd81","#f09caa","#8dd4b0"][i%3],k*.8));
   for(let j=1;j<=3;j++)line(c,[[x-z*(s-j*3),y],[x,y-s+j*3],[x+z*(s-j*3),y]],rgba(p.gold,k*.45));
   dot(c,x,y,2.2,rgba(p.gold,k*.86));
  }
  for(let j=0;j<8;j++){
   const x=54+j*86,y=1222+Math.sin(t*1.2+j*.71)*8;
   c.setLineDash([3,4]);line(c,[[x-35,y],[x,y-5],[x+35,y]],rgba(p.gold,k*.85));c.setLineDash([]);
  }
  break;
 }
 case "paper":{
  for(let i=0;i<18;i++){
   let a=(t*.083+rand(i,8))%1,x=(i%2?.92:.08)*W+Math.sin(t*.7+i)*30,y=190+a*1020;
   c.save();c.translate(x,y);c.rotate(t+i*4);const f=15+7*Math.sin(i);
   c.shadowColor=rgba("#262d23",k*.35);c.shadowBlur=7;c.shadowOffsetY=3;
   poly(c,[[0,-f],[f*.72,0],[0,f],[-f*.55,0]],rgba(i%2?"#e7dfbb":"#a8bdab",k*.86));c.shadowBlur=0;
   poly(c,[[0,-f],[0,f],[-f*.55,0]],rgba("#f7f3e5",k*.62));c.restore();
  }
  break;
 }
 case "pond":{
  for(let j=0;j<9;j++){
   const x=52+j*77+Math.sin(t*.58+j)*13,y=1069+(j%3)*76+Math.sin(t*.51+j*2)*9,a=13+rand(j,8)*8;
   c.fillStyle=rgba("#85a296",k*.67);oval(c,x,y,a,3.1,.025);c.fill();
   let z=(t*.26+j/9)%1;c.lineWidth=1.05;c.strokeStyle=rgba("#dff1dc",k*(1-z)*.79);oval(c,x,y+8,8+z*49,1+z*6);c.stroke();
   if(j%3===0)for(let m=0;m<5;m++){
    c.fillStyle=rgba("#dba4ad",k*.75);oval(c,x+(m-2)*3,y-6-Math.cos(m-2)*3,2.7,4.9,(m-2)*.19);c.fill();
   }
  }
  break;
 }
 case "ink":{
  for(let j=0;j<5;j++)for(let d=0;d<=1;d++){
   let s=d?-1:1, x=d?W:0,y=73+278*j, a=.76+.23*Math.sin(t*.62+j);
   c.save();c.translate(x,y);c.scale(s,1);
   c.strokeStyle=rgba("#3f5f72",k*.61);c.lineWidth=1.3;
   c.beginPath();c.moveTo(2,2);c.bezierCurveTo(52*a,20,52*a,65,17,121);c.stroke();
   for(let i=1;i<=4;i++){
    let x=(23+Math.sin(i*.59)*14)*a,y=20+18*i;
    c.strokeStyle=rgba("#48718b",k*.51);oval(c,x,y,10,2.8,(i%2?.67:-.49)+.10*Math.sin(t+i));c.stroke();
   }c.restore();
  }
  break;
 }
 case "prism":{
  for(let j=0;j<8;j++)for(let d=0;d<=1;d++){
   const x=d?W:0,rev=d?-1:1,y=160*j,f=.5+.5*Math.cos(t*1.19-j*.91+d);
   c.lineWidth=1.7;poly(c,[[x,y],[x+rev*72,y+85],[x,y+160]],rgba(["#548497","#6b8f6d","#944b53"][j%3],k*(.10+.27*f)),rgba("#b7a275",k*(.3+.52*f)));
   const loc=(t*.34+j*.12)%1;dot(c,x+rev*72*loc,y+85*loc,1+4*f,rgba("#fff1ba",k*.53*f));
  }
  break;
 }
 case "press":{
  for(let d=0;d<2;d++)for(let i=0;i<12;i++){
   const x=d?W-30:30,y=60+i*104,shift=Math.sin(t*.81+i*.60)*4;
   for(const [u,color] of [[-shift,"#bb6445"],[shift,"#5c7181"]]){
    c.lineWidth=1.6;line(c,[[x+u-7,y],[x+u+7,y]],rgba(color,k*.82));line(c,[[x+u,y-7],[x+u,y+7]],rgba(color,k*.82));
    c.strokeStyle=rgba(color,k*.78);oval(c,x+u,y,4,4);c.stroke();
   }
  }
  break;
 }
 case "stage":{
  for(let i=0;i<11;i++){
   const x=i*72,y=1140+32*Math.sin(i*.74),f=.26+.74*Math.sin(t*1.55+i*.8)**2;
   const g=c.createRadialGradient(x,y,1,x,y,22);g.addColorStop(0,rgba("#ffe2aa",k*f));g.addColorStop(1,rgba("#ffe2aa",0));dot(c,x,y,22,g);
  }
  for(const d of [0,1]){
   const x=d?W:0,y=1010,f=(d?-1:1)*(93+44*Math.sin(t*.77+d));
   const g=c.createLinearGradient(x,y,x+f,560);
   g.addColorStop(0,rgba("#eaba83",k*.61));g.addColorStop(1,rgba("#d29b76",0));
   poly(c,[[x,y],[x+f*.71,550],[x+f*2.26,680]],g);
  }
 }
 }
 c.restore();
}
function reveal(c,t,p){
 const f=ease((t-.14)/2.33);if(f>.998)return;
 const color=p.bg,shine=rgba(p.gold,.64);
 c.save();c.lineWidth=2;
 switch(p.reveal){
 case "iris":{
  c.beginPath();c.rect(0,0,W,H);c.ellipse(W*.5,H*.54,740*f+.2,890*f+.2,0,0,T);c.fillStyle=color;c.fill("evenodd");
  c.strokeStyle=shine;oval(c,W*.5,H*.54,740*f+8,890*f+8);c.stroke();break;
 }
 case "dawn":{
  const y=H*(1-f),g=c.createLinearGradient(0,Math.max(0,y-165),0,y+48);g.addColorStop(0,color);g.addColorStop(.74,color);g.addColorStop(1,rgba(color,0));c.fillStyle=g;c.fillRect(0,0,W,y+48);dot(c,580,y+8,26+17*f,rgba("#ffc952",.45*(1-f)));break;
 }
 case "weave":{
  for(let i=0;i<16;i++){const y=i*80,a=ease(f*1.31-i*.014),x=(1-a)*W;
   if(i%2){c.save();c.translate(W,0);c.scale(-1,1);}
   poly(c,[[0,y],[x+8,y],[x-7,y+79],[0,y+79]],i%2?p.accent:color);
   c.setLineDash([3,4]);line(c,[[0,y+6],[x,y+6]],shine);c.setLineDash([]);if(i%2)c.restore();
  }break;
 }
 case "book":{
  const x=W*(1-f);poly(c,[[x*.08,0],[x,0],[x*.76,H],[x*.08,H],[0,H],[0,0]],color,shine);
  poly(c,[[x,0],[x*.76,H],[x*.60,H*.96],[x*.80,0]],rgba(p.accent,.38));
  break;
 }
 case "water":{
  const y=H*(1-f);
  c.fillStyle=color;c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,y);for(let x=W;x>=0;x-=6)c.lineTo(x,y+Math.sin(x*.023+t*5)*14*(1-f));c.lineTo(0,y);c.closePath();c.fill();
  break;
 }
 case "wash":{
  for(let i=0;i<24;i++){const y=i*55,x=(W+108)*(1-f)+38*Math.sin(i*3.95);
   if(x>0){c.fillStyle=color;c.fillRect(0,y,Math.max(0,x),56);dot(c,x-9,y+28,10+rand(i,4)*13,rgba(p.accent,.34));}
  }break;
 }
 case "mosaic":{
  for(let j=0;j<9;j++)for(let i=0;i<6;i++){
   const a=ease(f*1.45-rand(j*7+i,4)*.46);if(a>.999)continue;
   let x=120*i,y=j*144;c.globalAlpha=1-a;
   poly(c,[[x,y],[x+122,y],[x+122,y+145],[x,y+145]],j%2?color:p.accent,shine);
  }break;
 }
 case "roller":{
  const y=(1-f)*H;c.fillStyle=color;c.fillRect(0,0,W,y);
  c.fillStyle=p.accent;c.fillRect(0,y-14,W,21);
  for(let i=0;i<47;i++)dot(c,rand(i,12)*W,y+rand(i,13)*14,1+rand(i,14)*2,shine);
  break;
 }
 case "spot":{
  c.beginPath();c.rect(0,0,W,H);c.moveTo(W/2,12);c.lineTo(W/2+f*980,H);c.lineTo(W/2-f*980,H);c.closePath();c.fillStyle=color;c.fill("evenodd");
  line(c,[[W/2-f*980,H],[W/2,12],[W/2+f*980,H]],shine);
 }
 }
 c.restore();
}
function split(c,s,width){
 const lines=[];
 for(const part of String(s??"").trim().split(/\n+/)){
  let cur="";for(const word of part.split(/[ \t\r]+/)){
    const next=cur?cur+" "+word:word;if(cur&&c.measureText(next).width>width){lines.push(cur);cur=word;}else cur=next;
  }if(cur)lines.push(cur);
 }
 return lines;
}
function type(c,value,x,y,px,color,font,weight,max,width,align="center"){
 c.save();c.fillStyle=color;c.textAlign=align;c.textBaseline="middle";
 for(let n=px;n>=16;n--){
  c.font=`${weight} ${n}px ${font}`;const a=split(c,value,width);
  if(a.length>max||a.some(w=>c.measureText(w).width>width))continue;
  a.forEach((v,i)=>c.fillText(v,x,y+(i-(a.length-1)*.5)*n*1.28));break;
 }
 c.restore();
}
function ornament(c,p,x,y,t,align){
 c.save();c.strokeStyle=p.gold;c.lineWidth=1.25;
 const mid=align==="center"?x:align==="left"?x+97:x-97,r=14+Math.sin(t*.91);
 line(c,[[mid-100,y],[mid-29,y]],rgba(p.gold,.64));line(c,[[mid+29,y],[mid+100,y]],rgba(p.gold,.64));
 if(p.motion==="wind"||p.motion==="pond"||p.motion==="ink"){
  oval(c,mid,y,r,4,.32);c.stroke();oval(c,mid,y,r,4,-.32);c.stroke();
 }else if(p.motion==="paper"||p.motion==="press"){
  for(let i=-1;i<=1;i++)poly(c,[[mid+i*11,y-4],[mid+i*11+4,y],[mid+i*11,y+4],[mid+i*11-4,y]],null,p.gold);
 }else poly(c,[[mid,y-r*.68],[mid+r,y],[mid,y+r*.68],[mid-r,y]],null,p.gold);
 c.restore();
}
const sceneTitle=(id,s,f)=>s[id+"Title"]||f[id+"Title"]||({jaggo:"Jaggo",main:"Anand Karaj",reception:"Reception"}[id]);
export function renderSikhPremium(c,t,state,shot,images,fallback,look){
 const id=shot.id,slot=id==="intro"?"cover":id==="brand"?"reception":id;
 const p=look,l=state.language==="pa",font=l?'"Invite Punjabi",Georgia,serif':
  (["ink","press"].includes(p.motion)?'Georgia,"Invite Punjabi",serif':p.motion==="prism"?'Arial,"Invite Punjabi",sans-serif':'Georgia,"Invite Punjabi",serif');
 backdrop(c,images[slot],t,p,id);
 if(id==="intro"){
  reveal(c,shot.t,p);effects(c,t,p,id);
  const alpha=(1-ease((shot.t-.16)/1.45))*.93;
  c.save();c.globalAlpha=alpha;
  const yy=p.reveal==="dawn"||p.reveal==="roller"?181:p.reveal==="spot"?1025:585;
  type(c,l?p.pa:p.title.toUpperCase(),360,yy,27,p.ink,font,700,1,530);
  ornament(c,p,360,yy+47,t,"center");
  c.restore();return;
 }
 effects(c,t,p,id);
 c.save();const a=ease(shot.t/.59);c.globalAlpha=a;c.translate(0,16*(1-a));
 const align=p.motion==="ink"?"left":p.motion==="press"?"right":"center";
 const x=align==="left"?144:align==="right"?565:360;
 const shift=({night:10,wind:-24,loom:30,paper:-32,pond:-3,ink:-13,prism:22,press:1,stage:15})[p.motion];
 const word=(s,y,n,color=p.ink,w=700,m=1,width=495)=>type(c,s,x,y+shift,n,color,font,w,m,width,align);
 if(id==="brand"){
  word("CREATED BY",300,23,p.gold);
  word("The Poster Wala",401,62);ornament(c,p,x,473+shift,t,align);
  word("theposterwala.in",531,35,p.gold);
 }else if(id==="cover"){
  word(l?p.pa:p.title.toUpperCase(),180,23,p.gold);
  word(state.coverTitle||fallback.coverTitle,259,35);
  ornament(c,p,x,314+shift,t,align);
  if(p.motion==="prism"){
   type(c,state.first,225,425+shift,47,p.ink,font,700,2,227);
   type(c,l?"ਅਤੇ":"&",360,482+shift,29,p.gold,font,600,1,130);
   type(c,state.second,496,539+shift,47,p.ink,font,700,2,227);
  }else if(p.motion==="pond"){
   type(c,state.first,332,402+shift,61,p.ink,font,700,1,468);
   type(c,l?"ਅਤੇ":"&",360,477+shift,26,p.gold,font,600,1,150);
   type(c,state.second,388,554+shift,58,p.ink,font,700,1,468);
  }else if(p.motion==="paper"){
   word(state.first,390,59);word(l?"ਅਤੇ":"&",463,26,p.gold);word(state.second,522,53);
  }else{
   const size=p.motion==="stage"?72:p.motion==="press"?57:65;
   word(state.first,399,size);word(l?"ਅਤੇ":"&",470,p.motion==="ink"?23:31,p.gold);word(state.second,542,size);
  }
  word(state.host,645,28,p.ink,500,2);
 }else{
  const eyebrow=l?(id==="main"?"ਵਿਆਹ ਦਾ ਸੱਦਾ":id==="jaggo"?"ਵਿਆਹ ਦੀਆਂ ਰੌਣਕਾਂ":"ਖ਼ੁਸ਼ੀਆਂ ਦੀ ਸਾਂਝ"):
    (id==="main"?"THE CEREMONY":id==="jaggo"?"PRE-WEDDING FESTIVITIES":"THE CELEBRATION");
  word(eyebrow,172,23,p.gold);
  word(sceneTitle(id,state,fallback),280,62,p.ink,700,1);
  ornament(c,p,x,345+shift,t,align);
  word(String(state[id+"When"]??"").replace(/\b(\d{1,2}:\d{2})\s+([AP]M)\b/gi,"$1\u00a0$2"),413,33,p.gold,700,2,540);
  word(state[id+"Where"],532,34,p.ink,500,4);
  if(id==="main")word(state.closingLine||fallback.closingLine,668,27,p.gold,500,2);
 }
 c.restore();
}
