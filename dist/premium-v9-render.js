import {queueManualPhoto} from "./photo-placement.js?v=1";
import {hasPhotoAlpha,drawTransparentPhoto} from "./photo-alpha.js?v=1";
function renderV8(cv,t,f,opt={}){
 const ctx=cv.getContext('2d'),W=720,H=1080,[bg,metal,ink]=t.scheme,accent=opt.accent||metal;
 const im=opt.photo?.naturalWidth?opt.photo:opt.sample,style=t.style,sc=(opt.scale||100)/100;
 ctx.save();ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);ctx.clearRect(0,0,W,H);
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function line(x,y,X,Y,c=accent,l=2){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=c;ctx.lineWidth=l;ctx.stroke()}
 function grad(x,y,X,Y,colors){const g=ctx.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 const foil=grad(0,0,W,H,['#94621f','#fff0b5',accent,'#825423','#f9e6a9']);
 function text(s,y,size,max=620,c=ink,weight='700',font='Georgia',x=360,align='center'){
  s=String(s||'');let n=Math.max(18,size*sc);ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=c;
  let face=/[਀-੿]/.test(s)?'"Noto Sans Gurmukhi", sans-serif':font==='Georgia'?'Georgia, serif':'Arial, sans-serif';
  while(n>17){ctx.font=weight+' '+n+'px '+face;if(ctx.measureText(s).width<=max)break;n--;}
  ctx.fillText(s,x,y,max);
 }
 function photo(x,y,w,h,kind='rect'){
  if(queueManualPhoto(ctx,im,x,y,w,h))return;
  if(opt.photo?.naturalWidth&&hasPhotoAlpha(im)){drawTransparentPhoto(ctx,im,x,y,w,h,Math.max(.6,opt.photoScale||1),opt.photoX||0,opt.photoY||0);return;}
  ctx.save();ctx.beginPath();
  if(kind==='arch'){ctx.moveTo(x,y+h);ctx.lineTo(x,y+w/2);ctx.arc(x+w/2,y+w/2,w/2,Math.PI,0);ctx.lineTo(x+w,y+h);ctx.closePath()}
  else if(kind==='oval'){ctx.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2)}
  else ctx.roundRect(x,y,w,h,kind==='round'?28:0);
  ctx.clip();rect(x,y,w,h,bg);if(im?.naturalWidth){let k=Math.max(w/im.naturalWidth,h/im.naturalHeight)*(opt.photo?.naturalWidth?Math.max(.6,opt.photoScale||1):1);ctx.drawImage(im,x+(w-im.naturalWidth*k)/2+(opt.photo?.naturalWidth?(opt.photoX||0):0),y+(h-im.naturalHeight*k)/2+(opt.photo?.naturalWidth?(opt.photoY||0):0),im.naturalWidth*k,im.naturalHeight*k)}ctx.restore();
  ctx.strokeStyle=foil;ctx.lineWidth=4;ctx.stroke()
 }
 function filigree(){for(const [x,y,rot] of [[49,49,0],[671,49,Math.PI/2],[671,1031,Math.PI],[49,1031,Math.PI*1.5]]){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.strokeStyle=foil;ctx.lineWidth=2;for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(0,k*12);ctx.bezierCurveTo(25,5,36,42,78+k*8,25+k*7);ctx.stroke();ctx.beginPath();ctx.ellipse(30+k*8,12+k*8,9,4,.7,0,Math.PI*2);ctx.stroke()}ctx.restore()}}
 function flecks(n=90){for(let i=0;i<n;i++){let x=(i*137.507+37)%W,y=(i*233.37+19)%H;if(x>70&&x<W-70&&y>90&&y<H-100)continue;ctx.fillStyle=i%3===0?'#fff2bf':accent;ctx.globalAlpha=.24+(i%5)/12;ctx.beginPath();ctx.arc(x,y,1.5+i%3,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1}
 function frame(c=foil){ctx.strokeStyle=c;ctx.lineWidth=3;ctx.strokeRect(23,23,674,1034);ctx.lineWidth=1;ctx.strokeRect(31,31,658,1018)}
 function label(s,y,c=accent){text(s,y,25,620,c,'700','sans')}
 function footer(y=980,c=ink){text(f.venue,y-44,28,620,c,'500','sans');text(f.message,y,23,620,c,'400','sans')}
 rect(0,0,W,H,bg);
 if(t.cat==='birthday'){
  if(style==='arch'){
   rect(0,0,W,H,grad(0,0,W,H,['#08090d',bg,'#352510']));frame();filigree();flecks();
   label(t.title,107,'#efd28c');text(f.name,180,63);photo(145,246,430,555,'arch');line(202,836,518,836,foil,3);text(f.date,884,35,600,accent,'700','sans');footer(1000);
  }else if(style==='split'){
   rect(0,0,W,H,grad(0,0,W,H,['#fff9ef',bg,'#e2c296']));
   photo(340,27,352,778);rect(0,0,340,805,bg);line(27,40,27,775,accent,3);
   text('CELEBRATE',103,23,285,accent,'700','sans',48,'left');text(t.title,242,44,280,ink,'700','Georgia',48,'left');text(f.name,346,47,282,ink,'700','Georgia',48,'left');line(49,420,278,420,accent,3);text(f.date,480,25,282,ink,'500','sans',48,'left');
   rect(0,805,W,275,ink);text(f.venue,900,30,625,'#fff7e9','500','sans');text(f.message,968,25,625,'#fff7e9','400','sans');line(275,1019,445,1019,'#e8c691',2)
  }else if(style==='medallion'){
   rect(0,0,W,H,grad(0,0,W,H,['#041d1a',bg,'#173c2c']));frame();filigree();flecks();
   for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(360,462,223+i*8,259+i*8,0,0,Math.PI*2);ctx.strokeStyle=i%2?accent:foil;ctx.lineWidth=1.5;ctx.stroke()}
   label(t.title,100,'#f1d394');photo(150,214,420,492,'oval');text(f.name,797,65,610);text(f.date,864,30,620,accent,'700','sans');footer(1001)
  }else if(style==='playful'){
   rect(0,0,W,H,grad(0,0,W,H,['#fff5e8',bg,'#f6b8d1']));
   for(let i=0;i<12;i++){const x=32+(i%2)*648,y=60+Math.floor(i/2)*182;ctx.beginPath();ctx.ellipse(x,y,28,42,0,0,Math.PI*2);ctx.fillStyle=['#e984a8','#edbb75','#c09ae8'][i%3];ctx.fill();line(x,y+42,x-8,y+84,'#9a6f82',1)}
   label('A LITTLE CELEBRATION',83);text(t.title,146,48);photo(153,227,414,458,'round');text(f.name,767,74);text(f.date,852,30,610,ink,'700','sans');footer(988)
  }else if(style==='full'){
   photo(0,0,W,770);rect(0,485,W,595,grad(0,485,0,1080,['#16121f00',bg,bg]));frame();label(t.title,760,'#ebca8e');text(f.name,831,69);line(225,890,495,890,foil);text(f.date,928,27,600,accent,'500','sans');footer(1020)
  }else{
   frame(accent);label(t.title,125);photo(84,205,552,500,'rect');rect(95,712,530,5,foil);text(f.name,798,72);text(f.date,866,28,590,accent,'500','sans');footer(1000)
  }
 }else if(t.cat==='sale'){
  if(style==='flash'){
   rect(0,0,W,H,grad(0,0,W,H,['#65051e',bg,'#da1b39']));rect(0,0,W,90,'#fcdf45');label(t.title,46,'#531124');text(f.name,177,85,650,'#fff5d8','900','sans');photo(48,269,624,498,'round');rect(40,785,640,79,'#ffdf55');text(f.date,823,32,600,'#5c1325','800','sans');footer(990)
  }else if(style==='editorial'){
   photo(0,0,W,643);rect(0,643,W,437,bg);line(42,670,678,670,accent);label(t.title,716);text(f.name,795,68);text(f.date,858,28,620,ink,'600','sans');footer(1018)
  }else if(style==='tech'){
   rect(0,0,W,H,grad(0,0,W,H,['#060d21',bg,'#143777']));for(let i=0;i<5;i++)line(30+i*20,30,30+i*20,220,'#56d6f2',1);
   label(t.title,95,accent);text(f.name,183,81,650,ink,'900','sans');photo(70,270,580,505,'round');text(f.date,836,30,600,accent,'800','sans');line(80,888,640,888,accent);footer(1000)
  }else if(style==='food'){
   rect(0,0,W,H,grad(0,0,W,H,['#4c1607',bg,'#b1340b']));label(t.title,93,'#ffd365');text(f.name,170,80,620,ink,'900','sans');photo(30,235,660,570,'round');rect(0,811,W,68,'#ffca44');text(f.date,845,29,600,'#742311','800','sans');footer(1000)
  }else if(style==='arch-sale'){
   frame();filigree();label(t.title,105);photo(110,169,500,548,'arch');text(f.name,795,60);text(f.date,863,28,620,accent,'700','sans');footer(1000)
  }else{
   rect(24,24,W-48,1032,'#fffef9');label(t.title,101,accent);text(f.name,185,75,640,ink,'800','sans');photo(98,270,524,500,'round');line(70,800,650,800,accent,4);text(f.date,852,29,620,ink,'700','sans');footer(996)
  }
 }else if(t.cat==='notice'){
  if(style==='opening'){frame();filigree();flecks();line(185,220,535,220,foil,3);label('YOU ARE CORDIALLY INVITED',177);text(t.title,343,80,640,'#fff0b5');text(f.name,465,60);line(200,554,520,554,foil,3);text(f.date,656,39,620,accent,'700','sans');footer(851)}
  else if(style==='hiring'){rect(0,0,W,360,grad(0,0,W,360,['#10324c','#226b8e']));rect(34,40,112,13,accent);label('CAREERS',128);text(t.title,236,75,635,ink,'900','sans');rect(0,360,W,720,'#f8f6ee');text(f.name,458,54,620,'#17394e','700','sans');rect(55,555,610,76,'#f7cb56');text(f.date,594,31,600,'#17394e','800','sans');text(f.venue,780,32,620,'#17394e','500','sans');text(f.message,900,28,620,'#17394e','600','sans')}
  else{frame(accent);text(t.title,265,80,620,accent,'900','sans');line(90,348,630,348,accent,6);text(f.name,466,59,620,ink);text(f.date,605,35,625,accent,'700','sans');footer(837)}
 }else{
  if(style==='agri2'){rect(22,22,W-44,H-44,'#fcfaf2');label(t.title,92,accent);text(f.name,177,57,640,ink,'800','sans');photo(55,258,610,516,'round');text(f.date,840,32,620,ink,'700','sans');footer(995)}
  else{rect(0,0,W,H,grad(0,0,W,H,['#09291f',bg,'#244d2a']));label(t.title,100,accent);text(f.name,184,78,640,ink,'800','sans');photo(46,269,628,485,'round');rect(38,787,644,78,accent);text(f.date,826,31,620,'#173a2a','800','sans');footer(1000)}
 }
 ctx.restore();
}

function renderPremiumBirthday(cv,t,f,opt){
 const ctx=cv.getContext("2d"),W=720,H=1080,[bg,gold,ink]=t.scheme,hasPhoto=!!opt.photo?.naturalWidth;ctx.save();ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);ctx.clearRect(0,0,W,H);ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 const im=opt.sample;if(im?.naturalWidth)ctx.drawImage(im,0,0,W,H);
 const dark=["luxury","stars","deco"].includes(t.style),sc=(opt.scale||100)/100,accent=opt.accent||gold;
 function fit(txt,y,size,max,face="Noto Sans Gurmukhi",weight=700){txt=String(txt||"");let n=Math.max(18,size*sc);ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=ink;
 const punjabi=/[਀-੿]/u.test(txt);const family=punjabi?'"Noto Sans Gurmukhi", Arial, sans-serif':face==="Noto Sans Gurmukhi"&&size>=46?'Georgia, serif':'Arial, sans-serif';
 while(n>18){ctx.font=weight+" "+n+"px "+family;if(ctx.measureText(txt).width<=max)break;n--;}ctx.fillText(txt,W/2,y,max);}

 ctx.strokeStyle=accent;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(228,268);ctx.lineTo(492,268);ctx.stroke();
 fit(t.title,224,46,510,"Noto Sans Gurmukhi",700);
 let nameY=hasPhoto?595:421;
 if(queueManualPhoto(ctx,opt.photo,244,300,232,250)){/* Manual layer is painted last. */}
 else if(hasPhoto&&hasPhotoAlpha(opt.photo)){drawTransparentPhoto(ctx,opt.photo,244,300,232,250,Math.max(.6,opt.photoScale||1),opt.photoX||0,opt.photoY||0)}
 else if(hasPhoto){ctx.save();ctx.beginPath();ctx.ellipse(360,425,116,125,0,0,Math.PI*2);ctx.clip();const ph=opt.photo,scale=Math.max(232/ph.naturalWidth,250/ph.naturalHeight)*Math.max(.6,opt.photoScale||1);ctx.drawImage(ph,360-ph.naturalWidth*scale/2+(opt.photoX||0),425-ph.naturalHeight*scale/2+(opt.photoY||0),ph.naturalWidth*scale,ph.naturalHeight*scale);ctx.restore();ctx.strokeStyle=accent;ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(360,425,116,125,0,0,Math.PI*2);ctx.stroke()}
 else{ctx.fillStyle=accent;ctx.beginPath();ctx.arc(360,338,7,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(300,338);ctx.lineTo(342,338);ctx.moveTo(378,338);ctx.lineTo(420,338);ctx.stroke()}
 fit(f.name,nameY,hasPhoto?63:82,510,"Noto Sans Gurmukhi",700);
 let base=hasPhoto?685:548;if(t.style==="cake")base=hasPhoto?654:520;
 fit(f.date,base,28,500,"Arial",700);fit(f.venue,base+46,27,500,"Arial",600);fit(f.message,base+95,25,510,"Noto Sans Gurmukhi",400);
 if(!hasPhoto&&t.style!=="cake"){ctx.strokeStyle=accent;ctx.beginPath();ctx.moveTo(298,base+136);ctx.lineTo(422,base+136);ctx.stroke();ctx.fillStyle=accent;ctx.translate(360,base+165);ctx.rotate(Math.PI/4);ctx.fillRect(-6,-6,12,12);}
 ctx.restore();
}

const cache=new Map();
export function premiumAsset(t,onReady){
 if(!t.art)return {status:"ready",image:null};
 let row=cache.get(t.art);
 if(!row){
  const image=new Image();row={status:"loading",image};cache.set(t.art,row);
  image.onload=()=>{row.status="ready";onReady?.()};
  image.onerror=()=>{row.status="error";onReady?.()};
  image.src="./assets/catalog-v9-art/"+encodeURIComponent(t.art)+".webp";
 }
 return row;
}
export function renderPremiumV9(canvas,t,state,onReady){
 const {image}=premiumAsset(t,onReady);
 const fields={name:state.title,date:[state.date,state.time].filter(Boolean).join(" · "),venue:state.venue,message:state.subtitle};
 const design={...t,title:state.heading};
 const opt={sample:image,photo:state.primaryPhoto,photoScale:state.primaryScale,photoX:state.primaryX,photoY:state.primaryY};
 if(t.layout==="premium-birthday")renderPremiumBirthday(canvas,design,fields,opt);
 else renderV8(canvas,design,fields,opt);
}
