import {queueManualPhoto} from "./photo-placement.js?v=1";
import {hasPhotoAlpha,drawTransparentPhoto} from "./photo-alpha.js?v=1";
const soft="#fff9ed";
const entries=[
 ["Rose Mahal","Blush roses and a champagne-gold arch","#642b41","#ae805d"],
 ["Sage Serenity","Sage foliage and a white gurdwara","#284c41","#758462"],
 ["Lavender Darbar","Lavender magnolias and a scalloped frame","#4d3c64","#997b9a"],
 ["Marigold Glow","Peach, marigold and a warm celestial glow","#743f24","#ab754e"],
 ["Lotus Reflection","Lotus blossoms and soft pink silk","#603c4d","#a57583"],
 ["Emerald Pavilion","Emerald botanicals and fine gilding","#284d3d","#8c7247"],
 ["Crimson Heritage","Ivory architecture and carved cranberry tones","#61283d","#ac735c"],
 ["Porcelain Blue","Blue botanical flourishes and polished gold","#274d56","#7c8d89"],
 ["Phulkari Heritage","Ivory parchment and heritage border textiles","#6d382a","#a57654"],
 ["Jasmine Courtyard","Jasmine and olive vines over soft ivory","#4c4b30","#8c8054"]
];
const defaults={
 heading:"ਸਮੂਹ ਪਰਿਵਾਰ ਵੱਲੋਂ ਨਿਮਰ ਸੱਦਾ",
 subtitle:"ਆਪ ਜੀ ਨੂੰ ਪਰਿਵਾਰ ਸਮੇਤ ਹਾਜ਼ਰੀ ਭਰਨ ਦੀ ਨਿਮਰ ਬੇਨਤੀ ਹੈ।",
 highlight:"ਪਾਠ ਅਤੇ ਕੀਰਤਨ",
 date:"ਮਿਤੀ ਲਿਖੋ",time:"ਸਮਾਂ ਲਿਖੋ",venue:"ਸਥਾਨ ਦਾ ਨਾਮ ਅਤੇ ਪਤਾ",
 footer:"ਬੇਨਤੀ ਕਰਤਾ: ਸਮੂਹ ਪਰਿਵਾਰ",contact:""
};
export const pathInvitations=entries.map(([name,note,ink,gold],i)=>{
 const sukhmani=i<5,id=711+i;
 return {id,name,note:(sukhmani?"Sukhmani Sahib · ":"Akhand Path · ")+note,newCollection:true,modules:["path"],look:"card",pathArt:"./assets/path-invitations/"+id+".webp",pathThumb:"./assets/path-invitations/"+id+"-thumb.webp",
  palette:{dark:ink,ink,accent:ink,gold,soft},
  defaults:{...defaults,title:sukhmani?"ਸ੍ਰੀ ਸੁਖਮਨੀ ਸਾਹਿਬ ਦਾ ਪਾਠ":"ਸ੍ਰੀ ਅਖੰਡ ਪਾਠ ਸਾਹਿਬ",
    highlight:sukhmani?defaults.highlight:"ਭੋਗ ਅਤੇ ਕੀਰਤਨ",
    body:sukhmani?"ਸ੍ਰੀ ਸੁਖਮਨੀ ਸਾਹਿਬ ਦਾ ਪਾਠ\nਉਪਰੰਤ ਕੀਰਤਨ ਅਤੇ ਗੁਰੂ ਕਾ ਲੰਗਰ":"ਸ੍ਰੀ ਅਖੰਡ ਪਾਠ ਸਾਹਿਬ ਦਾ ਆਰੰਭ\nਭੋਗ ਉਪਰੰਤ ਕੀਰਤਨ ਅਤੇ ਗੁਰੂ ਕਾ ਲੰਗਰ"}};
});
const cache=new Map();
export function pathArtStatus(template,onChange){
 let item=cache.get(template.id);
 if(!item){
  const image=new Image();item={status:"loading",image};cache.set(template.id,item);
  image.onload=()=>{item.status="ready";onChange?.();};
  image.onerror=()=>{item.status="error";onChange?.();};image.src=template.pathArt;
 }
 return item;
}
const FONT='"TPW Invitation Punjabi","Noto Serif Gurmukhi","Noto Sans Gurmukhi",serif';
function type(ctx,text,x,y,w,h,max,rows,color,weight=400){
 const value=String(text??"").trim();if(!value)return;
 let lines=[],size=max;
 ctx.save();ctx.fillStyle=color;ctx.textBaseline="middle";ctx.textAlign="left";
 for(;size>=17;size--){
  ctx.font=weight+" "+size+"px "+FONT;
  lines=[];
  for(const para of value.split(/\n+/)){
   let line="";
   for(const word of para.split(/\s+/)){
    const candidate=[line,word].filter(Boolean).join(" ");
    if(line&&ctx.measureText(candidate).width>w){lines.push(line);line=word;}else line=candidate;
   }
   if(line)lines.push(line);
  }
  if(lines.length<=rows&&lines.every(line=>ctx.measureText(line).width<=w)&&lines.length*size*1.36<=h)break;
 }
 if(size<17){size=17;ctx.font=weight+" 17px "+FONT;}
 const clipped=lines.length>rows;lines=lines.slice(0,rows);
 for(let i=0;i<lines.length;i++){
  let line=lines[i], more=(i===lines.length-1&&clipped)||ctx.measureText(line).width>w;
  if(more){
   const segments=typeof Intl.Segmenter==="function"?Array.from(new Intl.Segmenter("pa",{granularity:"grapheme"}).segment(line),p=>p.segment):Array.from(line);
   while(segments.length&&ctx.measureText(segments.join("")+"…").width>w)segments.pop();
   line=segments.join("")+"…";
  }
  ctx.fillText(line,x-ctx.measureText(line).width/2,y+(i-(lines.length-1)/2)*size*1.36);
 }
 ctx.restore();
}
function cover(ctx,im,x,y,w,h,zoom=1,dx=0,dy=0){
 const scale=Math.max(w/im.naturalWidth,h/im.naturalHeight)*zoom;
 const dw=im.naturalWidth*scale,dh=im.naturalHeight*scale;
 ctx.drawImage(im,x+(w-dw)/2+dx,y+(h-dh)/2+dy,dw,dh);
}
function medallion(ctx,im,x,y,w,h,line,zoom=1,dx=0,dy=0){
 if(!im?.naturalWidth)return;
 if(queueManualPhoto(ctx,im,x,y,w,h))return;
 if(hasPhotoAlpha(im)){drawTransparentPhoto(ctx,im,x,y,w,h,zoom,dx,dy);return;}
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(22,w/6));ctx.clip();cover(ctx,im,x,y,w,h,zoom,dx,dy);ctx.restore();
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(22,w/6));ctx.lineWidth=4;ctx.strokeStyle=line;ctx.stroke();ctx.restore();
}
export function drawPathInvitation(ctx,s,t,W,H,custom,onChange){
 const {ink,gold,dark}=t.palette;
 const im=custom?.naturalWidth?custom:pathArtStatus(t,onChange).image;
 ctx.save();ctx.fillStyle=soft;ctx.fillRect(0,0,W,H);
 if(im?.naturalWidth){
  if(custom?.naturalWidth)cover(ctx,im,0,0,W,H);
  else ctx.drawImage(im,0,0,W,H);
 }
 // Soft local wash protects text contrast without masking the floral frame or lower illustration.
 // Use nonuniform axes so the fade is soft at the sides and reaches all rows.
 ctx.save();ctx.translate(540,710);ctx.scale(442,560);
 const wash=ctx.createRadialGradient(0,0,0,0,0,1);
 wash.addColorStop(0,custom?"#fffaf1f5":"#fffaf1da");wash.addColorStop(.65,custom?"#fffaf1ed":"#fffaf1ab");wash.addColorStop(1,"#fffaf100");
 ctx.fillStyle=wash;ctx.fillRect(-1,-1,2,2);ctx.restore();
 const center=(val,y,h,sz,rows=1,paint=ink,weight=400,width=690)=>type(ctx,val,540,y,width,h,sz,rows,paint,weight);
 if(s.logo?.naturalWidth){const scale=Math.max(.45,Math.min(1.4,Number(s.logoScale)||1)),dim=82*scale;medallion(ctx,s.logo,540-dim/2,304-dim/2,dim,dim,gold);}
 else center("ੴ",316,90,72,1,dark,700,125);
 center(s.heading,401,58,34,2,ink,700);
 center(s.title,500,133,73,2,dark,700,728);
 ctx.fillStyle=gold;ctx.fillRect(405,575,103,2);ctx.fillRect(572,575,103,2);
 ctx.beginPath();ctx.moveTo(540,568);ctx.lineTo(547,576);ctx.lineTo(540,584);ctx.lineTo(533,576);ctx.closePath();ctx.fill();
 center(s.subtitle,640,100,38,3,ink,400);
 center(s.highlight,732,63,44,2,ink,700);
 center(s.body,829,112,30,3,ink,400);
 center([s.date,s.time].map(x=>String(x||"").trim()).filter(Boolean).join("  •  "),931,74,39,2,dark,700);
 center(s.venue,1005,78,36,2,ink,700);
 center(s.footer,1071,54,28,2,ink,400);
 center(s.contact,1117,38,29,1,ink,700);
 medallion(ctx,s.primaryPhoto,77,1290,167,172,gold,Math.max(.35,Number(s.primaryScale)||1),Number(s.primaryX)||0,Number(s.primaryY)||0);
 medallion(ctx,s.secondaryPhoto,836,1290,167,172,gold);
 ctx.restore();
}
