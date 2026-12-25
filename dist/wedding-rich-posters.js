import {queueManualPhoto} from "./photo-placement.js?v=1";
import {hasPhotoAlpha,drawTransparentPhoto} from "./photo-alpha.js?v=1";
import { illustratedWeddingSets } from "./wedding-faith-static-catalog.js?v=1";
// Original illustrated artwork with editable canvas type. Wedding module only.
const specs=[
 [401,"Ivory Garden Anand Karaj","garden-anand","#fbf4e8","#4b302b","#8f6638","#943f44","Garden flowers with antique-gold trim"],
 [402,"Blush Silk Anand Karaj","ivory-arches","#fff5eb","#543235","#99663e","#97516b","Carved arches, silk drapes and a soft rose palette"],
 [403,"Burgundy Heritage Anand Karaj","burgundy-courtyard","#fdf2e4","#4e2529","#997041","#8b2940","Burgundy roses and a hand-painted golden courtyard"],
 [404,"Lotus Pavilion Anand Karaj","lotus-pavilion","#f5f1e6","#223d34","#866634","#496b54","Watercolour lotus garden with a quiet palatial setting"],
];
const dir="./assets/wedding-rich/";
const previousRichWeddingPosters=specs.map(([id,name,art,soft,dark,gold,accent,note])=>({
 id,name,note:"New • "+note,category:"wedding-anand-karaj",wedding:true,modules:["wedding"],look:"card",layout:"rich",richArt:dir+art+".webp",richThumbnail:dir+art+"-thumb.webp",
 palette:{soft,dark,gold,accent},pinToTop:true,tradition:"sikh"
}));
const faithStart={sikh:501,hindu:521,muslim:541,christian:561};
// Match the editable column to the hand-illustrated opening, not the canvas bounds.
const openings={
 "cathedral-of-light":[.76,72],"bougainvillea-chapel":[.79,39],"velvet-candlelight":[.75,48],
 "champagne-deco":[.80,29],"kerala-jasmine":[.84,35],"wisteria-chapel":[.80,35],
 "lily-letterpress":[.81,37],"evergreen-vows":[.81,50],"midnight-aisle":[.75,54],
 "linen-wildflowers":[.87,35],"gilded-doves":[.89,28],"parish-hollyhocks":[.88,17],
 "emerald-rose-window":[.81,35],"goan-marigolds":[.84,35],"olive-toile":[.84,29],
 "emerald-mihrab":[.83,85],"riwaq-columns":[.69,123],"jade-zellige":[.91,48],
 "olive-and-plaster":[.78,72],"indigo-jali":[.83,52],"pearl-marble":[.70,263],
 "rose-lantern":[.82,53],"midnight-walima":[.80,43],"moroccan-lanterns":[.74,328],
 "rose-courtyard":[.84,44],"jasmine-veranda":[.82,50],"sandstone-nikah":[.81,74],
 "lunar-silver":[.83,85],"pomegranate-bronze":[.73,117],"mosaic-hall":[.79,82],
};
const collection=Object.entries(illustratedWeddingSets).flatMap(([tradition,list])=>list.map((item,index)=>({
 ...item,id:faithStart[tradition]+index,tradition,category:"wedding-anand-karaj",wedding:true,modules:["wedding"],look:"card",layout:"rich",
 richArt:`./assets/wedding-rich/${tradition}/${item.slug}.webp`,richThumbnail:`./assets/wedding-rich/${tradition}/${item.slug}-thumb.webp`,
 palette:{soft:item.soft,dark:item.dark,gold:item.gold,accent:item.accent},pinToTop:true,newCollection:true,
 widthScale:openings[item.slug]?.[0]??item.widthScale??1,yOffset:openings[item.slug]?.[1]??item.yOffset??0,
 note:"New • "+item.note
})));
export const richWeddingPosters=[...collection,...previousRichWeddingPosters];
const cache=new Map();
export function richPosterStatus(t,refresh){
 if(!t?.richArt)return {status:"ready"};
 let row=cache.get(t.id);
 if(row)return row;
 const image=new Image();
 row={image,status:"loading"};
 cache.set(t.id,row);
 image.onload=()=>{row.status="ready";refresh?.();};
 image.onerror=()=>{row.status="error";refresh?.();};image.src=t.richArt;return row;
}
function stretchedParchment(ctx,img,W,H){
 const s=img.naturalWidth,w=img.naturalHeight,scale=W/s,fit=w*scale;
 if(fit>H-3){const k=Math.max(scale,H/w);ctx.drawImage(img,(W-s*k)/2,(H-w*k)/2,s*k,w*k);return;}
 // Only the blank area is stretched. Original borders, lower illustrations, people and plants keep scale.
 const a=Math.round(w*.30),b=Math.round(w*.52),ya=Math.round(a*scale),yb=Math.round(H-(w-b)*scale);
 ctx.drawImage(img,0,0,s,a,0,0,W,ya);
 ctx.drawImage(img,0,a,s,b-a,0,ya,W,yb-ya);
 ctx.drawImage(img,0,b,s,w-b,0,yb,W,H-yb);
}
function round(ctx,x,y,w,h,r){
 ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
}
function drawFit(ctx,img,x,y,w,h,zoom=1,dx=0,dy=0){
 const iw=img.naturalWidth,ih=img.naturalHeight,scale=Math.min(w/iw,h/ih)*zoom;
 ctx.drawImage(img,x+(w-iw*scale)/2+dx,y+(h-ih*scale)/2+dy,iw*scale,ih*scale);
}
const PA=/[\u0a00-\u0a7f]/,HI=/[\u0900-\u097f]/;
const serif='"TPW Invitation Punjabi","Noto Sans Gurmukhi","Noto Sans Devanagari",Georgia,serif';
const latin='Georgia,"TPW Invitation Punjabi","Noto Sans Devanagari",serif';
const sans='"TPW Invitation Punjabi","Noto Sans Devanagari",system-ui,sans-serif';
const normalized=v=>String(v??"").trim();
let segmenter;
try{segmenter=new Intl.Segmenter(undefined,{granularity:"grapheme"});}catch{}
function pieces(s){return segmenter?Array.from(segmenter.segment(s),e=>e.segment):Array.from(s);}
function wrap(ctx,text,width){
 const plan=[];
 for(const para of text.split(/\n+/)){
  let row="";
  for(const word of para.trim().split(/\s+/)){
   if(!word)continue;
   if(ctx.measureText(word).width>width){
    if(row){plan.push(row);row="";}
    for(const c of pieces(word)){if(row&&ctx.measureText(row+c).width>width){plan.push(row);row=c;}else row+=c;}
   }else{
    const x=row?row+" "+word:word;
    if(row&&ctx.measureText(x).width>width){plan.push(row);row=word;}else row=x;
   }
  }
  if(row)plan.push(row);
 }
 return plan;
}
function type(ctx,s,y,{x=540,w=750,size=35,min=22,max=1,ink="#4b302b",weight=400,italic=false,font}={}){
 const raw=normalized(s);if(!raw)return 0;
 ctx.save();ctx.fillStyle=ink;ctx.textAlign="center";ctx.textBaseline="middle";
 const layoutFont=font||(PA.test(raw)||HI.test(raw)?serif:latin);
 const useItalic=italic&&!PA.test(raw)&&!HI.test(raw);
 let rows=[],p=size;
 for(;p>=min;p--){
  ctx.font=(useItalic?"italic ":"")+weight+" "+p+"px "+layoutFont;
  rows=wrap(ctx,raw,w);
  if(rows.length<=max)break;
 }
 if(rows.length>max){
  rows=rows.slice(0,max);
  let tail=rows.at(-1);
  const run=pieces(tail);
  while(run.length>0&&ctx.measureText(run.join("")+"…").width>w)run.pop();
  rows[max-1]=run.join("")+"…";
 }
 const lineHeight=Math.max(min,p)*1.28;
 rows.forEach((text,i)=>ctx.fillText(text,x,y+(i-(rows.length-1)/2)*lineHeight));
 ctx.restore();return rows.length;
}
function coupleNames(ctx, value, y, options){
 const names=normalized(value).replace(/\s*\n\s*/g," ");
 if(!names)return;
 ctx.save();
 let found=0;
 for(let n=options.size;n>=51;n--){
  const family=PA.test(names)||HI.test(names)?serif:latin;
  ctx.font=((options.italic&&!PA.test(names)&&!HI.test(names))?"italic ":"")+options.weight+" "+n+"px "+family;
  if(ctx.measureText(names).width<=options.w){found=n;break;}
 }
 ctx.restore();
 if(found){type(ctx,names,y,{...options,size:found,min:found,max:1});return;}
 const match=names.match(/^(.+?)\s+(&|ਅਤੇ|और|and|♡)\s+(.+)$/iu);
 const balanced=match?match[1]+"\n"+match[2]+" "+match[3]:names;
 type(ctx,balanced,y,{...options,max:2});
}
function divider(ctx,x,y,w,ink,rosette=false){
 ctx.save();ctx.lineWidth=2;ctx.strokeStyle=ink;ctx.globalAlpha=.53;
 ctx.beginPath();ctx.moveTo(x-w/2,y);ctx.lineTo(x-16,y);ctx.moveTo(x+16,y);ctx.lineTo(x+w/2,y);ctx.stroke();
 ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.fillStyle=ink;ctx.fillRect(-4,-4,8,8);
 if(rosette){ctx.strokeRect(-8,-8,16,16);}
 ctx.restore();
}
export function drawRichWeddingPoster(ctx,state,t,customBackground,refresh,drawPngLayers){
 const W=1080,H=1620,p=t.palette;
 const row=richPosterStatus(t,refresh);
 ctx.save();ctx.fillStyle=p.soft;ctx.fillRect(0,0,W,H);
 if(customBackground?.naturalWidth){
  const k=Math.max(W/customBackground.naturalWidth,H/customBackground.naturalHeight),iw=customBackground.naturalWidth*k,ih=customBackground.naturalHeight*k;
  ctx.drawImage(customBackground,(W-iw)/2,(H-ih)/2,iw,ih);
  const v=ctx.createRadialGradient(540,545,185,540,545,710);
  v.addColorStop(0,p.soft+"ef");v.addColorStop(.57,p.soft+"e0");v.addColorStop(1,p.soft+"00");ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
 }else if(row.status==="ready"){stretchedParchment(ctx,row.image,W,H);}
 else{
  const grad=ctx.createLinearGradient(0,0,W,H);grad.addColorStop(0,p.soft);grad.addColorStop(.55,"#fffaf0");grad.addColorStop(1,p.accent+"42");
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 }
 if(queueManualPhoto(ctx,state.primaryPhoto,306,1055,468,455)){/* Manual layer is painted last. */}
 else if(state.primaryPhoto?.naturalWidth&&hasPhotoAlpha(state.primaryPhoto)){
  drawTransparentPhoto(ctx,state.primaryPhoto,306,1055,468,455,Number(state.primaryScale)||1,Number(state.primaryX)||0,Number(state.primaryY)||0);
 }else if(state.primaryPhoto?.naturalWidth){
  const plate=ctx.createRadialGradient(540,1316,145,540,1316,370);
  plate.addColorStop(0,p.soft);plate.addColorStop(.65,p.soft+"ed");plate.addColorStop(1,p.soft+"00");
  ctx.fillStyle=plate;ctx.fillRect(170,982,740,630);
  ctx.save();round(ctx,301,1050,478,465,64);ctx.fillStyle=p.soft;ctx.fill();ctx.clip();
  drawFit(ctx,state.primaryPhoto,306,1055,468,455,Number(state.primaryScale)||1,Number(state.primaryX)||0,Number(state.primaryY)||0);ctx.restore();
  round(ctx,301,1050,478,465,64);ctx.strokeStyle=p.gold;ctx.lineWidth=4;ctx.stroke();
 }
 if(state.secondaryPhoto?.naturalWidth&&hasPhotoAlpha(state.secondaryPhoto)){
  drawTransparentPhoto(ctx,state.secondaryPhoto,750,1366,203,154);
 }else if(state.secondaryPhoto?.naturalWidth){
  ctx.save();round(ctx,744,1360,215,166,31);ctx.fillStyle=p.soft;ctx.fill();ctx.clip();drawFit(ctx,state.secondaryPhoto,750,1366,203,154);ctx.restore();
  round(ctx,744,1360,215,166,31);ctx.strokeStyle=p.gold;ctx.lineWidth=3;ctx.stroke();
 }
 if(state.logo?.naturalWidth){drawFit(ctx,state.logo,911,76,102,103,Math.min(1.3,Number(state.logoScale)||1));}
 if(drawPngLayers)drawPngLayers(ctx,W,H);
 const silk=t.id===402 || t.typography==="romantic",strong=t.id===403 || t.typography==="heritage",lotus=t.id===404 || t.typography==="botanical",base= t.newCollection ? (t.yOffset || 0) : (silk?12:lotus?16:0);
 const ink=p.dark,accent=p.accent,gold=p.gold;
 const compact=base>200;
 const shift=(legacy,revised,factor,tight)=>!t.newCollection?legacy+base:compact?tight+base:revised+Math.round(base*factor);
 const usable=w=>Math.round(w*(t.widthScale||1));
 // Background remains visible through the entire clean text zone; no boxes behind copy.
 if(t.tradition==="sikh")type(ctx,"ੴ",120+base,{size:62,min:52,w:110,ink:gold});
 type(ctx,state.heading,197+base,{size:28,min:18,w:usable(750),ink,weight:650,font:sans});
 type(ctx,state.highlight,(compact?252:266)+base,{size:44,min:25,w:usable(755),max:1,ink,weight:750});
 divider(ctx,540,(compact?287:310)+base,strong?382:285,gold,strong);
 coupleNames(ctx,state.title,(compact?359:398)+base,{size:silk?77:70,min:29,w:usable(777),ink:accent,weight:750,italic:!strong});
 type(ctx,state.subtitle,shift(525,521,0.9,468),{size:30,min:18,max:2,w:usable(740),ink,font:sans});
 const when=[normalized(state.date),normalized(state.time)].filter(Boolean).join(t.newCollection&&usable(760)<650?"\n":"  ·  ");
 type(ctx,when,shift(618,610,0.8,568),{size:37,min:24,max:2,w:usable(760),ink,weight:700});
 type(ctx,state.venue,shift(710,693,0.74,655),{size:31,min:20,max:2,w:usable(725),ink,weight:600,font:sans});
 divider(ctx,540,shift(768,748,0.72,707),245,gold,lotus);
 type(ctx,state.body,shift(838,815,0.65,772),{size:26,min:17,max:3,w:usable(712),ink,font:sans});
 type(ctx,state.footer,shift(939,912,0.6,861),{size:26,min:16,max:1,w:usable(760),ink,weight:650,font:sans});
 type(ctx,state.contact,shift(986,965,0.6,909),{size:21,min:15,w:usable(650),ink,font:sans});
 ctx.restore();
}
