import {queueManualPhoto} from "./photo-placement.js?v=1";
import {hasPhotoAlpha,drawTransparentPhoto} from "./photo-alpha.js?v=1";
// Original vector design based on the owner's visual reference. No reference photo, names, or telephone numbers embedded.
export const missingExamples=[{
 id:611, name:"Urgent Missing Person", note:"Large photo, clear contact and last-seen details",look:"bold",reference:true,modules:["missing"],
 palette:{dark:"#10294f",accent:"#bb1420",soft:"#fffaf0",gold:"#ffda42",ink:"#10294f"},
 defaults:{heading:"ਗੁੰਮਸ਼ੁਦਾ ਦੀ ਭਾਲ",title:"ਵਿਅਕਤੀ ਦਾ ਨਾਮ",subtitle:"ਉਮਰ ਅਤੇ ਪਛਾਣ ਲਿਖੋ",highlight:"ਕੀ ਤੁਸੀਂ ਇਹਨਾਂ ਨੂੰ ਵੇਖਿਆ ਹੈ?",body:"ਜੇ ਤੁਹਾਡੇ ਕੋਲ ਕੋਈ ਜਾਣਕਾਰੀ ਹੈ ਤਾਂ ਕਿਰਪਾ ਕਰਕੇ ਹੇਠਾਂ ਦਿੱਤੇ ਸੰਪਰਕ ’ਤੇ ਸੂਚਿਤ ਕਰੋ।",date:"ਮਿਤੀ ਲਿਖੋ",time:"ਸਮਾਂ ਲਿਖੋ",venue:"ਥਾਂ ਲਿਖੋ",footer:"ਕਿਰਪਾ ਕਰਕੇ ਇਹ ਸੂਚਨਾ ਅੱਗੇ ਸਾਂਝੀ ਕਰੋ।",contact:""}
}];
export function drawMissingExample(ctx,s,t){
 const W=1080,H=1620,p=t.palette;
 const family='"TPW Invitation Punjabi","Noto Sans Gurmukhi",Arial,sans-serif';
 const rect=(x,y,w,h,fill,r=0,edge=null)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(edge){ctx.strokeStyle=edge;ctx.lineWidth=3;ctx.stroke();}};
 const clean=x=>String(x??"").trim();
 function type(value,x,y,{w=900,h=100,sz=39,color=p.ink,weight=700,align="center",rows=2}={}){
  if(!clean(value))return;const str=clean(value);
  ctx.save();ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillStyle=color;
  let a=[],n=sz;
  for(;n>=15;n--){
   ctx.font=weight+" "+n+"px "+family; a=[];
   for(const para of str.split(/\n+/)){let line="";for(const word of para.split(/\s+/)){let next=line?line+" "+word:word;if(line&&ctx.measureText(next).width>w){a.push(line);line=word;}else{line=next;}}if(line)a.push(line);}
   if(a.length<=rows&&a.length*n*1.34<=h&&a.every(v=>ctx.measureText(v).width<=w))break;
  }
  a.slice(0,rows).forEach((line,i)=>{if(i===rows-1&&a.length>rows)line+="…";ctx.fillText(line,x,y+(i-(Math.min(a.length,rows)-1)/2)*Math.max(15,n)*1.34,w);});ctx.restore();
 }
 function fit(img,x,y,w,h,bg,r=18,zoom=1,dx=0,dy=0,cover=false){
  if(hasPhotoAlpha(img)){drawTransparentPhoto(ctx,img,x,y,w,h,zoom,dx,dy);return;}
  rect(x,y,w,h,bg,r);if(!img?.naturalWidth)return;ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.clip();
  const fn=cover?Math.max:Math.min,k=fn(w/img.naturalWidth,h/img.naturalHeight)*zoom;
  ctx.drawImage(img,x+(w-img.naturalWidth*k)/2+dx,y+(h-img.naturalHeight*k)/2+dy,img.naturalWidth*k,img.naturalHeight*k);ctx.restore();
 }
 function alertSign(x,y){ctx.save();ctx.translate(x,y);ctx.fillStyle=p.gold;ctx.beginPath();ctx.moveTo(0,-52);ctx.lineTo(49,38);ctx.quadraticCurveTo(53,45,43,45);ctx.lineTo(-43,45);ctx.quadraticCurveTo(-53,45,-49,38);ctx.closePath();ctx.fill();rect(-4,-20,8,29,p.dark,4);rect(-5,19,10,10,p.dark,5);ctx.restore();}
 ctx.save();
 rect(0,0,W,H,p.soft);rect(19,19,1042,1582,"#fffdf9",35,p.dark);
 rect(34,38,1012,186,p.accent,24);
 ctx.fillStyle="#ffffff2e";ctx.beginPath();ctx.moveTo(55,197);ctx.lineTo(1019,209);ctx.lineTo(946,214);ctx.lineTo(62,209);ctx.closePath();ctx.fill();
 alertSign(110,125);
 if(s.logo?.naturalWidth)fit(s.logo,921,78,96,96,"#fffdf9",13); else alertSign(970,125);
 type(s.heading,540,128,{w:722,h:148,sz:89,color:"#fff",rows:2});
 const photoBG="#e7edf2";
 const manual=queueManualPhoto(ctx,s.primaryPhoto,48,252,474,705);
 if(!manual)fit(s.primaryPhoto,48,252,474,705,photoBG,25,Math.max(.25,Number(s.primaryScale)||1),Number(s.primaryX)||0,Number(s.primaryY)||0,false);
 if(!s.primaryPhoto?.naturalWidth){
  rect(214,436,145,115,"#bdd0dc",22);ctx.fillStyle="#8ba6b9";ctx.beginPath();ctx.arc(286,478,23,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(286,527,42,24,0,0,Math.PI*2);ctx.fill();
  type("ਵਿਅਕਤੀ ਦੀ ਫੋਟੋ ਇੱਥੇ ਜੋੜੋ",285,600,{w:375,sz:27,rows:2});
 }
 if(s.secondaryPhoto?.naturalWidth){if(!hasPhotoAlpha(s.secondaryPhoto))rect(342,747,168,195,"#fff",18);fit(s.secondaryPhoto,350,755,152,179,photoBG,12);}
 if(!manual&&!hasPhotoAlpha(s.primaryPhoto))rect(48,252,474,705,"#ffffff00",25,p.accent);
 rect(544,252,488,135,p.gold,22);
 type(s.highlight,788,318,{w:445,h:115,sz:43,color:p.dark,rows:2});
 type(s.title,788,470,{w:446,h:140,sz:60,color:p.accent,rows:2});
 type(s.subtitle,788,563,{w:430,h:78,sz:30,rows:2});
 rect(568,612,436,4,"#e7c978",2);
 type(s.body,788,735,{w:426,h:211,sz:34,rows:5,weight:650});
 rect(551,864,473,93,"#eaf0f4",14);
 type(s.venue,788,909,{w:418,h:78,sz:34,rows:2});
 const when=[clean(s.date),clean(s.time)].filter(Boolean).join(" • ");
 rect(49,978,983,103,"#f6eddb",14);
 type(when,540,1028,{w:947,h:85,sz:39,rows:2});
 rect(48,1106,984,252,"#fff",30,p.accent);rect(62,1121,137,221,p.accent,22);
 ctx.save();ctx.translate(130,1231);ctx.rotate(-.45);rect(-12,-57,24,114,"#fff",12);rect(-25,-59,50,27,"#fff",9);rect(-25,32,50,27,"#fff",9);ctx.restore();
 type("ਸੰਪਰਕ ਨੰਬਰ",613,1164,{w:775,h:62,sz:40,color:p.accent,rows:1});
 type(clean(s.contact)||"ਸੰਪਰਕ ਨੰਬਰ ਲਿਖੋ",613,1257,{w:745,h:131,sz:50,color:p.dark,rows:2});
 rect(49,1390,983,130,p.dark,24);
 type(s.footer,540,1454,{w:910,h:104,sz:34,color:"#fff",rows:3});
 ctx.restore();
}
