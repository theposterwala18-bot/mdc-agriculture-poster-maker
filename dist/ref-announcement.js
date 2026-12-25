import {queueManualPhoto} from "./photo-placement.js?v=1";
import {hasPhotoAlpha,drawTransparentPhoto} from "./photo-alpha.js?v=1";
// Original reference-inspired public notices. Text is always supplied by the editor.
const presets=[
 [631,"Megaphone Service Notice","Red headline, cream date card and navy service panel",
  {dark:"#262e4d",accent:"#b41728",soft:"#fff4df",gold:"#f2ad54"},
  {heading:"ਨਮੂਨਾ ਸਹਿਕਾਰੀ ਸੇਵਾ ਕੇਂਦਰ",title:"ਜ਼ਰੂਰੀ ਸੂਚਨਾ",subtitle:"ਸਾਰੇ ਮੈਂਬਰਾਂ ਅਤੇ ਗਾਹਕਾਂ ਨੂੰ ਨਿਮਰ ਬੇਨਤੀ ਹੈ।",highlight:"ਸੇਵਾਵਾਂ ਬਾਰੇ ਜਾਣਕਾਰੀ",body:"ਦਫ਼ਤਰ ਦੀਆਂ ਕਾਊਂਟਰ ਸੇਵਾਵਾਂ ਦਰਸਾਏ ਸਮੇਂ ਦੌਰਾਨ ਉਪਲਬਧ ਨਹੀਂ ਹੋਣਗੀਆਂ।\nਆਪਣੇ ਕੰਮ ਲਈ ਅਗਲੇ ਕਾਰਜ ਦਿਵਸ ’ਤੇ ਸੰਪਰਕ ਕਰੋ।",date:"ਤਾਰੀਖ ਇੱਥੇ ਲਿਖੋ",time:"ਸਮਾਂ ਇੱਥੇ ਲਿਖੋ",venue:"ਮੁੱਖ ਸੇਵਾ ਕਾਊਂਟਰ",footer:"ਜਾਰੀ ਕਰਤਾ: ਪ੍ਰਬੰਧਕ ਦਫ਼ਤਰ",contact:"ਸੰਪਰਕ ਵੇਰਵਾ ਇੱਥੇ ਲਿਖੋ"}],
 [632,"Hanging Closure Board","Navy organization bar, red CLOSED board and wide date range",
  {dark:"#122646",accent:"#bf1627",soft:"#f7f4ee",gold:"#eeba69"},
  {heading:"ਨਮੂਨਾ ਸਹਿਕਾਰੀ ਬੈਂਕ",title:"ਬੰਦ ਰਹਿਣ ਦੀ ਸੂਚਨਾ",subtitle:"ਗਾਹਕਾਂ ਅਤੇ ਮੈਂਬਰਾਂ ਲਈ ਜਾਣਕਾਰੀ",highlight:"ਦਫ਼ਤਰ ਬੰਦ",body:"ਦਰਸਾਈ ਮਿਆਦ ਦੌਰਾਨ ਸ਼ਾਖਾ ਬੰਦ ਰਹੇਗੀ।\nਆਮ ਸੇਵਾਵਾਂ ਅਗਲੇ ਕਾਰਜ ਦਿਵਸ ਤੋਂ ਮੁੜ ਸ਼ੁਰੂ ਹੋਣਗੀਆਂ।",date:"ਸ਼ੁਰੂ ਮਿਤੀ ਤੋਂ ਅੰਤ ਮਿਤੀ ਤੱਕ",time:"ਸੇਵਾ ਮੁੜ ਸ਼ੁਰੂ ਹੋਣ ਦਾ ਸਮਾਂ ਲਿਖੋ",venue:"ਸਬੰਧਤ ਸ਼ਾਖਾ / ਦਫ਼ਤਰ",footer:"ਜਾਰੀ ਕਰਤਾ: ਸ਼ਾਖਾ ਪ੍ਰਬੰਧਕ",contact:"ਪੁੱਛਗਿੱਛ ਲਈ ਸੰਪਰਕ ਜੋੜੋ"}],
 [633,"Navy & Gold Public Circular","Gold megaphone, calendar banner and two-column circular",
  {dark:"#142745",accent:"#274b6b",soft:"#fbf6e8",gold:"#bc8436"},
  {heading:"ਨਮੂਨਾ ਪਿੰਡ ਪ੍ਰਬੰਧਕੀ ਕਮੇਟੀ",title:"ਜਨਤਕ ਸੂਚਨਾ",subtitle:"ਸਮੂਹ ਨਿਵਾਸੀਆਂ ਅਤੇ ਮੈਂਬਰਾਂ ਦੇ ਧਿਆਨ ਲਈ।",highlight:"ਸੇਵਾ ਅਤੇ ਸਥਾਨ",body:"ਜਿਨ੍ਹਾਂ ਕੰਮਾਂ ਲਈ ਦਫ਼ਤਰ ਆਉਣਾ ਹੈ, ਉਹਨਾਂ ਲਈ ਦਰਸਾਇਆ ਸਮਾਂ ਧਿਆਨ ਵਿੱਚ ਰੱਖੋ।\nਵਧੇਰੇ ਜਾਣਕਾਰੀ ਲਈ ਪ੍ਰਬੰਧਕੀ ਦਫ਼ਤਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",date:"ਜਾਰੀ ਕਰਨ ਦੀ ਮਿਤੀ ਲਿਖੋ",time:"ਲਾਗੂ ਹੋਣ ਦਾ ਸਮਾਂ ਲਿਖੋ",venue:"ਸਬੰਧਤ ਇਲਾਕਾ / ਦਫ਼ਤਰ",footer:"ਜਾਰੀ ਕਰਤਾ: ਸਕੱਤਰ ਦਫ਼ਤਰ",contact:"ਸੰਪਰਕ ਜਾਣਕਾਰੀ ਜੋੜੋ"}],
];
export const announcementExamples=presets.map(([id,name,note,palette,defaults])=>({
 id,name,note,look:"bold",modules:["announcement"],reference:true,palette:{...palette,ink:palette.dark},defaults,
}));
const W=1080,H=1620,TAU=6.283185307;
const FONT='"Noto Sans Gurmukhi","TPW Invitation Punjabi","Noto Sans Devanagari", "Raavi",system-ui,sans-serif';
const segmenter=typeof Intl.Segmenter==="function"?new Intl.Segmenter(undefined,{granularity:"grapheme"}):null;
const str=v=>String(v??"").trim();
const graphemes=s=>segmenter?Array.from(segmenter.segment(s),x=>x.segment):Array.from(s);
function round(c,x,y,w,h,r){
 r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);
 c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);
 c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();
}
function box(c,x,y,w,h,r,fill,stroke,lw=2){
 round(c,x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
}
function oval(c,x,y,rx,ry,fill,stroke,lw=2){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
}
function poly(c,points,fill){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();
}
function line(c,x,y,a,b,color,w=2){
 c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=w;c.lineCap="round";c.stroke();
}
function grad(c,x0,y0,x1,y1,...colors){
 const g=c.createLinearGradient(x0,y0,x1,y1);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function wrap(c,raw,w){
 const rows=[];
 for(const para of raw.split(/\r?\n/)){
  let row="";
  for(const v of para.trim().split(/\s+/).filter(Boolean)){
   if(c.measureText(v).width>w){
    if(row){rows.push(row);row=""}
    for(const ch of graphemes(v)){
     if(row&&c.measureText(row+ch).width>w){rows.push(row);row=ch}else row+=ch;
    }
   }else{
    const next=row?row+" "+v:v;
    if(row&&c.measureText(next).width>w){rows.push(row);row=v}else row=next;
   }
  }
  if(row)rows.push(row);
 }
 return rows;
}
function words(c,v,x,y,w,h,opt={}){
 const raw=str(v);if(!raw)return;
 const {size=39,min=17,max=3,align="left",ink="#183151",weight=700,lh=1.24,top=false}=opt;
 let rows,n=size;
 c.save();c.textBaseline="middle";c.textAlign=align;c.fillStyle=ink;
 for(;n>=min;n--){
  c.font=weight+" "+n+"px "+FONT;rows=wrap(c,raw,w);
  if(rows.length<=max&&rows.length*n*lh<=h&&rows.every(z=>c.measureText(z).width<=w))break;
 }
 n=Math.max(n,min);
 const capacity=Math.max(1,Math.min(max,Math.floor(h/(n*lh))));
 if(rows.length>capacity){
  rows=rows.slice(0,capacity);
  const last=graphemes(rows.at(-1));
  while(last.length&&c.measureText(last.join("")+"…").width>w)last.pop();
  rows[rows.length-1]=last.join("").trimEnd()+"…";
 }
 const center=top?y+n*lh/2:y+h/2;
 rows.forEach((r,i)=>c.fillText(r,x,center+(i-(top?0:(rows.length-1)/2))*n*lh,w));
 c.restore();
}
function sunbursts(c,cx,cy,count,a,b,ink){
 c.save();c.lineCap="round";for(let j=0;j<count;j++){
  const r=j*TAU/count;
  line(c,cx+Math.cos(r)*a,cy+Math.sin(r)*a,cx+Math.cos(r)*b,cy+Math.sin(r)*b,ink,j%3?3:6);
 }c.restore();
}
function megaphone(c,x,y,scale,ink="#fff4dc",contrast="#a21529",trim="#ffd36e"){
 c.save();c.translate(x,y);c.scale(scale,scale);
 poly(c,[[-64,-21],[-27,-21],[47,-54],[47,47],[-27,14],[-64,14]],ink);
 box(c,-74,-24,21,44,8,ink);
 oval(c,48,-3,13,52,trim);
 poly(c,[[-48,10],[-22,11],[-9,54],[-30,54]],ink);
 poly(c,[[-26,16],[-18,17],[-11,41],[-19,42]],contrast+"7a");
 line(c,-41,-10,29,-36,trim,3);
 line(c,71,-27,91,-41,trim,6);line(c,77,-3,101,-3,trim,6);line(c,71,20,92,34,trim,6);
 c.restore();
}
function calendar(c,x,y,s,ink,fill="#fff7e8",accent="#c52230"){
 c.save();c.translate(x,y);c.scale(s,s);
 box(c,-45,-42,90,89,13,fill,ink,4);
 box(c,-44,-40,88,28,10,ink);
 c.fillStyle=ink;c.fillRect(-44,-23,88,10);
 line(c,-23,-50,-23,-34,accent,6);line(c,23,-50,23,-34,accent,6);
 for(const [r,n] of [[0,3],[1,3]])for(let i=0;i<n;i++){box(c,-25+22*i,0+r*17,10,9,3,(r+i)%3?ink+"85":accent)}
 c.restore();
}
function bank(c,x,y,s,ink,trim){
 c.save();c.translate(x,y);c.scale(s,s);
 poly(c,[[-53,-27],[0,-56],[53,-27]],ink);oval(c,0,-35,7,7,trim);
 box(c,-50,-24,100,7,2,ink);
 for(const n of [-35,-12,12,35]){box(c,n-4,-14,8,40,2,ink);box(c,n-7,-15,14,4,1,ink);box(c,n-7,24,14,4,1,ink)}
 box(c,-50,30,100,7,2,ink);box(c,-57,40,114,7,2,trim);
 c.restore();
}
function lock(c,x,y,s,ink,detail){
 c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=8;c.strokeStyle=ink;
 c.beginPath();c.moveTo(-17,-3);c.lineTo(-17,-14);c.ellipse(0,-15,17,16,0,Math.PI,TAU);c.lineTo(17,-3);c.stroke();
 box(c,-28,-5,56,43,7,ink);oval(c,0,11,5,6,detail);box(c,-2.5,11,5,14,2,detail);c.restore();
}
function photo(c,img,x,y,w,h,opt={}){
 const iw=img?.naturalWidth||img?.width,ih=img?.naturalHeight||img?.height;
 if(!iw||!ih)return;
 if(queueManualPhoto(c,img,x,y,w,h))return;
 if(hasPhotoAlpha(img)){drawTransparentPhoto(c,img,x,y,w,h,Math.max(.45,Math.min(2.6,Number(opt.scale)||1)),Number(opt.dx)||0,Number(opt.dy)||0);return;}
 c.save();round(c,x,y,w,h,opt.r??13);c.clip();
 c.fillStyle="#fffaf0";c.fillRect(x,y,w,h);
 const z=Math.max(.45,Math.min(2.6,Number(opt.scale)||1)),k=Math.max(w/iw,h/ih)*z;
 const dw=iw*k,dh=ih*k,dx=Math.max(-.35*w,Math.min(.35*w,Number(opt.dx)||0)),dy=Math.max(-.35*h,Math.min(.35*h,Number(opt.dy)||0));
 c.drawImage(img,x+(w-dw)/2+dx,y+(h-dh)/2+dy,dw,dh);c.restore();
 box(c,x,y,w,h,opt.r??13,null,opt.stroke??"#bc986546",opt.lw??2);
}
function has(img){return Boolean(img&&(img.naturalWidth||img.width)&&(img.naturalHeight||img.height));}
function photoStrip(c,state,x,y,w,h,stroke){
 const photos=[["primary",state.primaryPhoto],["secondary",state.secondaryPhoto]].filter(([,v])=>has(v));
 if(!photos.length)return 0;
 const tw=Math.min(194,(w-18)/photos.length),th=Math.min(112,h),total=photos.length*tw+(photos.length-1)*12;
 photos.forEach(([kind,v],i)=>photo(c,v,x+(w-total)/2+i*(tw+12),y+h-th,tw,th,{stroke,scale:kind==="primary"?state.primaryScale:1,dx:kind==="primary"?state.primaryX:0,dy:kind==="primary"?state.primaryY:0}));
 return th+13;
}
function logo(c,state,ink="#ffffff85",x=938,y=57){
 if(!has(state.logo))return false;
 const size=Math.max(78,Math.min(104,88*(Number(state.logoScale)||1)));
 photo(c,state.logo,x+(104-size)/2,y+(104-size)/2,size,size,{stroke:ink,r:18,lw:3});return true;
}
function linesNotice(c,raw,x,y,w,h,{ink="#253956",mark="#b91a2e",size=31,max=7}={}){
 const clean=str(raw);
 if(!clean)return;
 const pieces=clean.split(/\r?\n/).map(line=>line.replace(/^[•·–-]\s*/,"").trim()).filter(Boolean);
 if(pieces.length===1){words(c,pieces[0],x,y,w,h,{size,min:18,max,ink,weight:570,top:true});return}
 words(c,pieces.map(s=>"•  "+s).join("\n"),x,y,w,h,{size,min:17,max,ink,weight:575,top:true});
 // A small colored rule marks this text group, rather than interfering with each line.
 line(c,x-15,y+5,x-15,y+35,mark,3);
}
function foot(c,state,{color,ink="#fff5e4",accent="#ffd088",top=1456}){
 c.fillStyle=color;c.fillRect(0,top,W,H-top);
 c.fillStyle=accent;c.fillRect(0,top,W,5);
 if(str(state.footer)&&str(state.contact)){
  words(c,state.footer,70,top+16,616,H-top-35,{size:31,min:19,max:2,ink});
  line(c,718,top+35,718,H-36,accent+"a1",2);
  words(c,state.contact,755,top+15,265,H-top-35,{size:27,min:17,max:3,ink,weight:590});
 }else words(c,state.footer||state.contact,540,top+13,950,H-top-26,{size:32,min:18,max:3,align:"center",ink});
}
function redNotice(c,s,p){
 c.fillStyle=grad(c,0,0,870,H,"#fff8ea",p.soft,"#f9e7c9");c.fillRect(0,0,W,H);
 c.fillStyle=grad(c,0,0,1080,350,"#761324",p.accent,"#db3540");c.fillRect(0,0,W,362);
 poly(c,[[740,0],[1080,0],[1080,362],[880,362]],"#ff6b6518");
 poly(c,[[883,0],[1080,0],[1080,362],[1047,362]],"#ffb28b1d");
 c.fillStyle="#ffd28b";c.fillRect(0,362,W,7);
 oval(c,166,198,111,111,"#750c2a63","#ee997c6e",3);
 oval(c,166,198,92,92,"#a9192e","#f8c18c",2);
 sunbursts(c,166,198,30,121,126,"#ffd7a251");
 megaphone(c,161,194,1.02);
 const img=logo(c,s);
 words(c,s.heading,302,64,img?610:711,78,{size:36,min:21,max:2,ink:"#ffe6b5",weight:670});
 words(c,s.title,302,139,709,164,{size:91,min:38,max:2,ink:"#fff9e9",weight:870,lh:1.06});
 line(c,306,311,520,311,"#ffd68f",5);
 words(c,s.subtitle,540,396,900,101,{size:35,min:19,max:3,align:"center",ink:p.dark,weight:650});
 box(c,79,521,922,235,28,"#d1945421");
 box(c,73,510,922,235,28,"#fffaf0","#e4b86c",3);
 oval(c,174,627,65,65,"#f7e5be");
 calendar(c,175,627,.91,"#a6202e","#fff8e6","#e08a37");
 line(c,265,550,265,704,"#e5c693",2);
 words(c,s.date,298,541,649,100,{size:58,min:27,max:2,ink:"#922036",weight:815});
 words(c,s.time,298,651,649,55,{size:31,min:17,max:2,ink:p.dark,weight:600});
 box(c,73,783,922,226,28,grad(c,82,798,998,1020,"#162b53","#254c75","#2d628d"));
 poly(c,[[748,783],[943,783],[848,1009],[653,1009]],"#92bdde15");
 bank(c,175,897,1.14,"#e8f3ff","#ecc672");
 line(c,265,822,265,972,"#afc4d482",2);
 words(c,s.highlight,302,810,641,95,{size:52,min:25,max:2,ink:"#fff6de",weight:820});
 words(c,s.venue,302,913,641,64,{size:28,min:17,max:2,ink:"#e3f1ff",weight:570});
 box(c,73,1044,922,367,27,"#fffdf5","#eed6a4",2);
 const py=1068,ph=312,sw=photoStrip(c,s,104,py,863,ph,"#e8c18c");
 linesNotice(c,s.body,122,py+11,825,ph-11-sw,{ink:p.dark,mark:p.accent,size:34,max:7});
 foot(c,s,{color:grad(c,0,1450,1080,H,"#86172a","#ac1d30"),accent:"#f0c172",top:1443});
}
function boardNotice(c,s,p){
 c.fillStyle=grad(c,0,0,1000,H,"#ffffff",p.soft,"#f5e9d9");c.fillRect(0,0,W,H);
 c.fillStyle=grad(c,0,0,1080,430,"#13213e","#1c3459","#233f65");c.fillRect(0,0,W,437);
 for(let i=0;i<14;i++)line(c,75*i-90,431,75*i+218,0,"#c7d6e61b",2);
 box(c,36,34,1008,370,24,null,"#d7b67370",2);
 const hasLogo=logo(c,s,"#f0c8a5a8",916,58);
 words(c,s.heading,540,60,hasLogo?703:907,95,{size:45,min:22,max:2,align:"center",ink:"#fff5de",weight:825});
 line(c,413,170,667,170,"#d6a557",3);
 words(c,s.title,540,184,911,112,{size:70,min:31,max:2,align:"center",ink:"#ffffff",weight:865,lh:1.03});
 words(c,s.subtitle,540,308,873,74,{size:31,min:17,max:2,align:"center",ink:"#e3ecf8",weight:560});
 c.fillStyle="#dbb472";c.fillRect(0,437,W,6);
 for(const x of [233,847]){
  line(c,x,404,x,487,"#e2c385",10);line(c,x+2,404,x+2,489,"#ffebbd9e",2);
  oval(c,x,401,13,13,"#111f38","#e8c990",4);
 }
 c.save();c.shadowColor="#32152736";c.shadowBlur=24;c.shadowOffsetY=18;
 box(c,92,474,896,366,32,grad(c,100,480,986,825,"#a61124",p.accent,"#e04442"));c.restore();
 box(c,109,492,862,330,24,null,"#ffc18789",2);
 box(c,126,509,828,296,20,null,"#ffd29a3e",1);
 for(const x of [233,847]){oval(c,x,501,15,15,"#701125","#ffe1a9",3);oval(c,x-4,497,3,3,"#fff3c7")}
 for(const x of [195,883]){oval(c,x,663,56,56,"#981128","#f6a9849c",2);lock(c,x,661,1.08,"#ffe3a3","#9a1c32")}
 words(c,s.highlight,540,554,572,215,{size:91,min:36,max:2,align:"center",ink:"#fff9ea",weight:880,lh:1.04});
 box(c,70,879,940,234,26,"#fcfbf7","#c9a982",3);
 box(c,88,897,144,196,17,"#163052");calendar(c,160,998,1.05,"#f6cf83","#fcf2dd","#a9293a");
 words(c,s.date,272,907,690,113,{size:60,min:26,max:2,ink:p.dark,weight:845,lh:1.12});
 words(c,s.time,272,1020,690,68,{size:32,min:17,max:2,ink:"#5e3551",weight:630});
 words(c,s.venue,540,1124,910,72,{size:34,min:18,max:2,align:"center",ink:p.dark,weight:740});
 line(c,169,1205,911,1205,"#c9ac86",2);
 const boxY=1226,boxH=193,sw=photoStrip(c,s,85,boxY,910,boxH,"#c9ac86");
 linesNotice(c,s.body,116,boxY,848,boxH-sw,{ink:p.dark,mark:"#b72231",size:31,max:5});
 foot(c,s,{color:grad(c,0,1450,1080,H,"#102240","#284d75"),accent:"#efca8b",top:1448});
}
function goldNotice(c,s,p){
 c.fillStyle=grad(c,0,40,1080,H,"#fbf6e8","#fffdfa","#f4ebd7");c.fillRect(0,0,W,H);
 box(c,28,26,1024,1565,23,null,"#d2ad74",2);
 c.fillStyle=grad(c,0,0,W,448,"#101d37",p.dark,"#244e70");c.fillRect(0,0,W,418);
 poly(c,[[0,0],[269,0],[402,418],[0,418]],"#0e182c6e");
 poly(c,[[0,0],[14,0],[91,418],[64,418]],"#c78c4260");
 poly(c,[[884,0],[1080,0],[1080,418],[996,418]],"#577e9b36");
 box(c,38,32,1004,353,19,null,"#efc67961",2);
 oval(c,171,219,107,107,"#122a46","#eac487",4);
 oval(c,171,219,91,91,"#183554","#d9aa6c6d",2);
 megaphone(c,172,214,.95,"#f0c373","#193654","#fff1bb");
 const hasLogo=logo(c,s,"#f7cc898b",916,56);
 words(c,s.heading,319,55,hasLogo?584:674,83,{size:36,min:19,max:2,ink:"#ecc98e",weight:705});
 words(c,s.title,319,138,661,147,{size:78,min:33,max:2,ink:"#ffffff",weight:880,lh:1.06});
 words(c,s.subtitle,319,291,669,78,{size:29,min:16,max:2,ink:"#d8e5f3",weight:570});
 c.fillStyle=grad(c,0,414,W,425,"#ab7428","#efd49b","#a8793a");c.fillRect(0,414,W,9);
 box(c,68,474,944,205,26,"#f7edd7","#d9b478",2);
 box(c,84,490,156,173,18,"#e7c78f");
 calendar(c,162,578,1.08,p.dark,"#fff9e8","#a87333");
 line(c,268,504,268,648,"#c99d5e",2);
 words(c,s.date,308,490,664,108,{size:56,min:26,max:2,ink:p.dark,weight:830});
 words(c,s.time,308,594,664,60,{size:28,min:17,max:2,ink:"#694931",weight:640});
 box(c,68,716,944,650,22,"#fffdf6","#d9c29d",2);
 const sw=photoStrip(c,s,106,745,869,582,"#c7a36c");
 const lower=1321-sw;
 line(c,646,753,646,lower,"#d4b886",2);
 if(str(s.body)){
  oval(c,145,792,31,31,"#e7cb96");
  line(c,134,783,157,783,p.dark,3);line(c,134,793,157,793,p.dark,3);line(c,134,802,151,802,p.dark,3);
 }
 linesNotice(c,s.body,117,849,487,lower-849,{ink:p.dark,mark:"#c78f4d",size:34,max:10});
 if(str(s.highlight)||str(s.venue)){
  oval(c,800,819,58,58,"#edf0eb","#dbc595",2);
  bank(c,800,819,.72,p.dark,"#bc8d4b");
 }
 words(c,s.highlight,813,908,260,110,{size:36,min:18,max:3,align:"center",ink:p.dark,weight:800});
 line(c,730,1039,896,1039,"#c28b43",2);
 words(c,s.venue,813,1060,268,Math.max(100,lower-1060),{size:33,min:19,max:4,align:"center",ink:"#384e62",weight:620,top:true});
 foot(c,s,{color:grad(c,0,1450,1080,H,"#18263e","#244e71"),accent:"#d7ae6e",top:1415});
}
export function drawAnnouncementExample(c,state,t){
 const entry=announcementExamples.find(p=>p.id===Number(t?.id??state?.templateId));
 if(!entry)return false;
 c.save();
 const draw=entry.id===631?redNotice:entry.id===632?boardNotice:goldNotice;
 draw(c,state||{},t?.palette??entry.palette);
 c.restore();
 return true;
}
