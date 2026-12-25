import {hasPhotoAlpha,drawTransparentPhoto} from "./photo-alpha.js?v=1";
// Deterministic in both the interactive preview and the recorded video.
const W=720,H=1280, TAU=Math.PI*2;
const clamp=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
function ellipse(c,x,y,rx,ry,color,angle=0){c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.fillStyle=color;c.fill();}
const swatches={
 intro:{flowers:["#c96371","#e6a683","#ffca76","#f8dcb2"],brass:"#f6d394",edge:"#793945",light:"#fff1d2",ink:"#612e38"},
 cover:{flowers:["#b84b68","#e08f8d","#ffbf69","#ffe1b1"],brass:"#ecbf76",edge:"#853844",light:"#fff0d7",ink:"#5b2435"},
 jaggo:{flowers:["#df7a17","#ffc74c","#f2933e","#fce2a0"],brass:"#f2bb69",edge:"#9e5736",light:"#fff3cd",ink:"#573017"},
 main:{flowers:["#aa4359","#e17d8b","#ffc875","#ffdeae"],brass:"#f3c880",edge:"#7b3446",light:"#fff1d8",ink:"#5a283b"},
 reception:{flowers:["#b85683","#f3abbd","#daba91","#ffe5d1"],brass:"#efd19e",edge:"#35254c",light:"#30243e",ink:"#fff4df"},
 brand:{flowers:["#c15876","#e091a1","#f4bd72","#ffe3b8"],brass:"#eecb91",edge:"#612e4c",light:"#fff2de",ink:"#502942"}
};
const flowerSprites=new Map();
function flowerSprite(outer){
 if(flowerSprites.has(outer))return flowerSprites.get(outer);
 const s=document.createElement("canvas");s.width=74;s.height=74;
 const c=s.getContext("2d");c.translate(37,37);
 for(let j=0;j<12;j++){
  c.save();c.rotate(j*TAU/12);
  const g=c.createLinearGradient(0,-28,0,-5);g.addColorStop(0,outer);g.addColorStop(1,"#b55b44");
  c.fillStyle=g;c.beginPath();c.moveTo(0,-6);c.bezierCurveTo(-23,-19,-4,-36,0,-28);c.bezierCurveTo(9,-37,22,-16,0,-6);c.fill();
  c.strokeStyle="#fff0cf40";c.lineWidth=.8;c.stroke();c.restore();
 }
 for(let j=0;j<9;j++){const a=j*TAU/9;ellipse(c,Math.sin(a)*9,Math.cos(a)*9,7.4,5.1,outer,a);}
 ellipse(c,0,0,7.2,7.2,"#efbe64");ellipse(c,-1,-1.2,2.5,2.5,"#fff5ce");
 flowerSprites.set(outer,s);return s;
}
function flower(c,x,y,r,color,turn=0){
 const img=flowerSprite(color);
 c.save();c.translate(x,y);c.rotate(turn);c.drawImage(img,-r,-r,r*2,r*2);c.restore();
}
function leaf(c,x,y,size,angle,color){
 c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=color;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-size*.45,-size*.5,0,-size);c.quadraticCurveTo(size*.36,-size*.62,0,0);c.fill();c.restore();
}
function cover(c,im,x,y,w,h,time=0){
 if(!im?.width)return;
 if(im.dataset?.photoName&&hasPhotoAlpha(im)){drawTransparentPhoto(c,im,76,122,568,485);return;}
 const scale=Math.max(w/im.width,h/im.height)*(1.055+.031*smooth(time/6));
 const ow=im.width*scale,oh=im.height*scale;
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 c.drawImage(im,x+(w-ow)/2+Math.sin(time*.41)*8,y+(h-oh)/2+Math.cos(time*.27)*5,ow,oh);
 c.restore();
}
function frame(c,p,night){
 c.save();
 let g=c.createLinearGradient(0,0,720,1280);
 for(const [a,k] of [[0,"#fff0bc"],[.22,p.brass],[.43,"#89533d"],[.74,"#ffdb9a"],[1,p.brass]])g.addColorStop(a,k);
 c.strokeStyle=g;c.lineWidth=2.8;c.beginPath();c.roundRect(22,24,676,1232,14);c.stroke();
 c.strokeStyle=night?"#f4d89960":"#fff2cfb0";c.lineWidth=1;c.beginPath();c.roundRect(30,32,660,1216,13);c.stroke();
 for(const [x,y,s] of [[32,34,1],[688,34,-1],[32,1246,1],[688,1246,-1]]){
  c.save();c.translate(x,y);c.scale(s,y>750?-1:1);
  c.strokeStyle=p.brass;c.lineWidth=2;
  c.beginPath();c.moveTo(0,78);c.quadraticCurveTo(14,18,81,0);c.quadraticCurveTo(57,22,42,42);c.quadraticCurveTo(29,60,0,78);c.stroke();
  ellipse(c,26,26,3.2,3.2,p.brass);c.restore();
 }
 c.restore();
}
function swags(c,t,p,index){
 const count=index===3?8:6, length=W/count, phase=t*1.58+index*.8;
 c.save();c.lineWidth=5.5;
 for(let band=0;band<count;band++){
  const x1=band*length,x2=(band+1)*length,amp=24+(band%3)*12,top=2+(index===3?11:0);
  const wobble=(j,u)=>Math.sin(Math.PI*u)*(Math.sin(phase+j*.88)*9.5);
  c.strokeStyle=p.brass;
  c.beginPath();c.moveTo(x1,top);
  for(let k=1;k<=16;k++){const u=k/16;c.lineTo(x1+length*u,top+Math.sin(Math.PI*u)*amp+wobble(band,u));}c.stroke();
  for(let k=0;k<=6;k++){
   const u=(k+.07)/6.14,x=x1+length*u,y=top+Math.sin(Math.PI*u)*amp+wobble(band,u);
   if(k%2)leaf(c,x,y+8,19,-.5+Math.cos(band+k)*.41,"#46704c");
   flower(c,x,y,14+(k%3)*2.3,p.flowers[(band+k+index)%4],phase*.07+k*.4);
  }
 }
 for(let j=0;j<10;j++){
  const x=48+j*69,len=[122,76,156,96,125][j%5],bias=j*.68,dx=Math.sin(phase*.91+bias)*12;
  c.beginPath();c.moveTo(x,10);c.quadraticCurveTo(x+dx*.27,len*.59,x+dx,len);c.strokeStyle=p.brass+"c4";c.lineWidth=1.25;c.stroke();
  for(let k=0;k<7;k++){
   const u=(k+1)/8,xp=x+dx*u*u,yp=10+(len-10)*u;
   ellipse(c,xp,yp,k%2?2.6:3.7,k%2?3.1:4.4,k%2?p.brass:"#fff5db");
  }
  flower(c,x+dx,len,17+(j%3)*2,p.flowers[(j+index)%4],phase*.09+bias);
  if(j%3===1){ellipse(c,x+dx,len+16,5,8,p.brass);ellipse(c,x+dx,len+23,2.5,3.4,"#fff0a4");}
 }
 c.restore();
}
function bouquets(c,t,p,i){
 c.save();
 for(const [x,y,side] of [[18,1070,1],[698,1070,-1],[26,72,1],[694,72,-1]]){
  for(let k=0;k<10;k++){
   const angle=k*.53,xx=x+side*(12+(k*27)%84),yy=y+6+(k*23)%85;
   const move=Math.sin(t*.92+k*.58+i)*3.8;
   leaf(c,xx,yy+17,30+k%3*6,side*(.35+Math.cos(angle)*.65)+move*.013,"#557950");
   flower(c,xx+move,yy,12+(k%3)*6,p.flowers[(k+i)%4],angle+move*.04);
  }
 }
 c.restore();
}
function petal(c,t,p,index){
 for(let n=0;n<26;n++){
  const side=n%2, seed=n*197.13+index*51.2, pace=66+(n%6)*11;
  const y=((seed+t*pace)%1375)-72;
  const x=side?650+Math.sin(n*3.77+t*.83)*48:70+Math.sin(n*3.77+t*.83)*46;
  const s=5.2+(n%6)*1.45;
  c.save();c.globalAlpha=.35+(n%4)*.125;
  c.translate(x,y);c.rotate(t*(.48+(n%3)*.09)+n*.57);
  c.fillStyle=p.flowers[(n+index)%4];c.beginPath();c.moveTo(-s,0);
  c.quadraticCurveTo(-s*.44,-s*.91,s,0);c.quadraticCurveTo(s*.1,s*.83,-s,0);c.fill();c.restore();
 }
}
function diya(c,t,p,night){
 for(let j=0;j<6;j++){
  const x=76+j*113.6,y=1132+(j%2)*17;
  const wave=.65+.22*Math.sin(t*8.2+j*.92)+.07*Math.cos(t*14+j);
  const g=c.createRadialGradient(x,y-30,0,x,y-22,49+wave*13);
  g.addColorStop(0,night?"#ffdb776c":"#ffd58560");g.addColorStop(1,"#ffbf5400");
  c.fillStyle=g;c.fillRect(x-72,y-90,144,135);
  c.fillStyle="#775033";c.beginPath();c.moveTo(x-24,y+1);c.quadraticCurveTo(x,y+31,x+24,y+1);c.fill();
  ellipse(c,x,y,24,4.3,p.brass);
  c.save();c.translate(x,y-2);c.rotate(Math.sin(t*5.1+j)*.106);
  c.fillStyle="#fbb76f";c.beginPath();c.moveTo(0,3);c.bezierCurveTo(-14,-9,-4,-17,5,-33*wave);c.bezierCurveTo(18,-10,12,4,0,3);c.fill();
  ellipse(c,1,-6,3.2,9.1*wave,"#fff5af");c.restore();
 }
}
// A feathered full-width image grade, not a plate or box.
function typeGrade(c,key){
 const night=key==="reception"||key==="brand";
 const g=c.createLinearGradient(0,0,0,H);
 const stops=night?[[0,"#1a132800"],[.38,"#1a132800"],[.54,"#1a132838"],[.72,"#150f269c"],[.90,"#150f268f"],[1,"#150f2620"]]:
  [[0,"#3d142800"],[.36,"#3d142800"],[.51,"#461d2e33"],[.67,"#3c182db9"],[.83,"#35182fb5"],[1,"#35182f20"]];
 for(const [k,v] of stops)g.addColorStop(k,v);
 c.fillStyle=g;c.fillRect(0,0,W,H);
}
function title(c,str,y,target,color,language,maxWidth=530,maxLines=1,weight=700){
 const family=language==="pa"?'"Invite Punjabi",Georgia,serif':'Georgia,"Invite Punjabi",serif';
 const paras=String(str??"").trim().split(/\n/).filter(Boolean);if(!paras.length)return;
 c.save();c.textAlign="center";c.textBaseline="middle";c.fillStyle=color;
 c.shadowColor="#150b1baf";c.shadowBlur=11;c.shadowOffsetY=2;
 for(let size=target;size>=18;size--){
  const rows=[];c.font=`${weight} ${size}px ${family}`;
  for(const seg of paras){
   let line="";
   for(const word of seg.split(/\s+/)){const next=line?(line+" "+word):word;if(line&&c.measureText(next).width>maxWidth){rows.push(line);line=word;}else line=next;}
   if(line)rows.push(line);
  }
  if(rows.length>maxLines||rows.some(row=>c.measureText(row).width>maxWidth))continue;
  rows.forEach((row,i)=>c.fillText(row,360,y+(i-(rows.length-1)/2)*size*1.31));
  break;
 }
 c.restore();
}
function divider(c,y,p){
 c.save();c.strokeStyle=p.brass;c.lineWidth=1.1;c.beginPath();c.moveTo(150,y);c.lineTo(327,y);c.moveTo(393,y);c.lineTo(570,y);c.stroke();
 for(const dx of [-12,0,12]){
  c.save();c.translate(360+dx,y);c.rotate(Math.PI/4);c.fillStyle=p.brass;c.fillRect(-2.5,-2.5,5,5);c.restore();
 }
 c.restore();
}
function curtain(c,t,p){
 const rise=smooth((t-.17)/2.25);
 if(rise>.998)return;
 for(const side of [1,-1]){
  c.save();if(side===-1){c.translate(W,0);c.scale(-1,1);}
  const x=368*(1-rise),g=c.createLinearGradient(0,0,Math.max(40,x),0);
  for(const [z,cl] of [[0,"#431f40"],[.34,"#ac6680"],[.61,"#74364f"],[.83,"#9a526c"],[1,"#5d2a43"]])g.addColorStop(z,cl);
  c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(x+10,0);c.bezierCurveTo(x*.83,290,x*.66,535,x*.77,705);c.bezierCurveTo(x*.91,865,x*.89,1072,x+9,1280);c.lineTo(0,1280);c.closePath();c.fill();
  c.strokeStyle=p.brass;c.lineWidth=3.4;c.stroke();c.clip();
  for(let j=0;j<11;j++){
   const k=j/11;c.beginPath();c.moveTo(x*k,0);c.bezierCurveTo(x*k*.75,460,x*k*.78,690,x*k,1280);c.strokeStyle=j%2?"#f5bfba3a":"#31122e35";c.lineWidth=3+(j%3);c.stroke();
  }
  c.restore();
 }
}
export const raunakArt={cover:"raunak-cover.webp",jaggo:"raunak-haldi.webp",main:"raunak-pheras.webp",reception:"raunak-reception.webp"};
export function renderRaunak(c,t,state,shot,images,fallback){
 const key=shot.id,p=swatches[key]??swatches.cover,l=state.language==="pa"?"pa":"en",night=key==="reception"||key==="brand";
 const slot=key==="intro"?"cover":key==="brand"?"reception":key;
 const i={intro:0,cover:0,jaggo:1,main:2,reception:3,brand:3}[key]??0;
 c.fillStyle=p.edge;c.fillRect(0,0,W,H);
 cover(c,images[slot],0,0,W,H,t);
 if(night){c.fillStyle=key==="brand"?"#21172e91":"#24183528";c.fillRect(0,0,W,H);}
 else {const dark=c.createLinearGradient(0,0,0,H);dark.addColorStop(0,"#44213326");dark.addColorStop(.42,"#ffffff00");dark.addColorStop(1,"#77283e65");c.fillStyle=dark;c.fillRect(0,0,W,H);}
 if(key==="intro")curtain(c,shot.t,p);
 else typeGrade(c,key);
 frame(c,p,night);swags(c,t,p,i);bouquets(c,t,p,i);petal(c,t,p,i);diya(c,t,p,night);
 if(key==="intro")return;
 const onset=smooth(shot.t/.78),lift=(1-onset)*32;
 c.save();c.globalAlpha=onset;c.translate(0,lift);
 const ivory="#fff8e8",gold="#ffe2a3";
 if(key==="brand"){
  title(c,"CREATED BY",730,24,gold,"en",460,1);
  title(c,"The Poster Wala",823,63,ivory,"en",560,1);
  divider(c,899,p);
  title(c,"theposterwala.in",956,36,ivory,"en",510,1);
 }else if(key==="cover"){
  title(c,l==="pa"?"ਰੌਣਕ ਮੰਡਪ":"RAUNAK MANDAP",633,23,gold,l,490);
  title(c,state.coverTitle||fallback.coverTitle,693,39,ivory,l,525);
  divider(c,741,p);
  title(c,state.first,801,61,ivory,l,547);
  title(c,l==="pa"?"ਅਤੇ":"&",861,27,gold,l,508);
  title(c,state.second,930,60,ivory,l,547);
  divider(c,985,p);
  title(c,state.host,1035,28,ivory,l,505,2,400);
 }else{
  const titleText=state[key+"Title"]||fallback[key+"Title"];
  title(c,l==="pa"?"ਵਿਆਹ ਦੇ ਸਮਾਗਮ":"WEDDING CELEBRATIONS",680,22,gold,l,498);
  title(c,titleText,753,54,ivory,l,550);
  divider(c,815,p);
  title(c,state[key+"When"],863,33,ivory,l,505,2);
  title(c,state[key+"Where"],978,31,ivory,l,509,4,400);
  if(key==="main"&&state.closingLine)title(c,state.closingLine,1093,23,gold,l,518,2);
 }
 c.restore();
}
