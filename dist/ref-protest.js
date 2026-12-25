import {queueManualPhoto} from "./photo-placement.js?v=1";
import {hasPhotoAlpha,drawTransparentPhoto} from "./photo-alpha.js?v=1";
// Five original editable civic-notice styles. No organizations, dates or photographs are built into the art.
const rows=[
 [621,"Harvest Forum","Green co-op landscape · three numbered issues and a logistics strip",["#173e2a","#356947","#eef2dd","#dca943"],
  ["ਖੇਤੀ ਸਹਿਕਾਰ ਮੰਚ","ਸਾਂਝੀ ਪਿੰਡ ਸਭਾ","ਪਿੰਡ ਦੇ ਸਾਂਝੇ ਮਸਲਿਆਂ ਬਾਰੇ ਸ਼ਾਂਤਮਈ ਵਿਚਾਰ-ਵਟਾਂਦਰਾ","ਵਿਚਾਰ ਲਈ ਤਿੰਨ ਮੁੱਦੇ","ਸਮੇਂ ਸਿਰ ਫ਼ਸਲ ਦੀ ਖ਼ਰੀਦ\nਖ਼ਰੀਦ ਕੇਂਦਰਾਂ ਵਿੱਚ ਬੁਨਿਆਦੀ ਸਹੂਲਤਾਂ\nਸਹਿਕਾਰੀ ਸੇਵਾਵਾਂ ਬਾਰੇ ਸਾਫ਼ ਜਾਣਕਾਰੀ","ਮਿਤੀ ਦਰਜ ਕਰੋ","ਸਮਾਂ ਦਰਜ ਕਰੋ","ਪਿੰਡ ਦਾ ਸਾਂਝਾ ਹਾਲ","ਪ੍ਰਬੰਧ: ਸਥਾਨਕ ਮੈਂਬਰ ਮੰਚ",""]],
 [622,"Public Voice","Red editorial megaphone · crowd, date card and paired callouts",["#281f27","#ab2339","#fff1eb","#ffd587"],
  ["ਸਮੁਦਾਇਕ ਗੱਲਬਾਤ ਮੰਚ","ਜਨਤਕ ਰੋਸ ਸਭਾ","ਜਨਤਕ ਸੇਵਾਵਾਂ ਬਾਰੇ ਸਾਂਝੀ ਤੇ ਸ਼ਾਂਤਮਈ ਗੱਲਬਾਤ","ਸਾਂਝੀ ਆਵਾਜ਼","ਜ਼ਰੂਰੀ ਸੇਵਾਵਾਂ ਬਾਰੇ ਲਿਖਤੀ ਜਵਾਬ\nਨਿਵਾਸੀਆਂ ਨਾਲ ਖੁੱਲ੍ਹਾ ਵਿਚਾਰ-ਵਟਾਂਦਰਾ","ਮਿਤੀ ਦਰਜ ਕਰੋ","ਸਮਾਂ ਦਰਜ ਕਰੋ","ਸਮੁਦਾਇਕ ਹਾਲ","ਪ੍ਰਬੰਧ: ਮੰਚ ਦੇ ਸੇਵਾਦਾਰ",""]],
 [623,"Solidarity Bulletin","Cinematic navy hero image · yellow and red information bands",["#12213a","#a62a42","#ecf2f8","#ffdb72"],
  ["ਸਾਂਝੀ ਕਰਮਚਾਰੀ ਸੂਚਨਾ","ਇਕਜੁੱਟਤਾ ਦਿਵਸ","ਕੇਂਦਰ ਦੇ ਕੰਮਕਾਜ ਵਿੱਚ ਇੱਕ ਦਿਨ ਦੀ ਤਬਦੀਲੀ","ਸੇਵਾ ਸਮੇਂ ਵਿੱਚ ਤਬਦੀਲੀ","ਜ਼ਰੂਰੀ ਸੇਵਾਵਾਂ ਪਹਿਲਾਂ ਵਾਂਗ ਉਪਲਬਧ ਰਹਿਣਗੀਆਂ।\nਬਾਕੀ ਸੇਵਾਵਾਂ ਲਈ ਅਗਲੀ ਸੂਚਨਾ ਵੇਖੋ।","ਮਿਤੀ ਦਰਜ ਕਰੋ","ਸਮਾਂ ਦਰਜ ਕਰੋ","ਮੁੱਖ ਸੇਵਾ ਕੇਂਦਰ","ਪ੍ਰਬੰਧ: ਕਰਮਚਾਰੀ ਮੰਚ",""]],
 [624,"Dairy Workers' Forum","Cream, green and saffron · paired photo areas and optional logo",["#173e34","#277457","#fff5df","#ef9a3e"],
  ["ਡੇਅਰੀ ਕਰਮਚਾਰੀ ਸੰਵਾਦ","ਕਰਮਚਾਰੀ ਇਕਜੁੱਟਤਾ ਸਭਾ","ਡੇਅਰੀ ਸੇਵਾਵਾਂ ਅਤੇ ਕੰਮਕਾਜੀ ਸਹੂਲਤਾਂ ਬਾਰੇ ਗੱਲਬਾਤ","ਸਾਂਝੇ ਵਿਚਾਰ • ਸਾਂਝੀ ਜ਼ਿੰਮੇਵਾਰੀ","ਕੰਮ ਦੀਆਂ ਸੁਰੱਖਿਅਤ ਸਥਿਤੀਆਂ\nਕਰਮਚਾਰੀਆਂ ਨਾਲ ਨਿਯਮਤ ਗੱਲਬਾਤ","ਮਿਤੀ ਦਰਜ ਕਰੋ","ਸਮਾਂ ਦਰਜ ਕਰੋ","ਸਥਾਨਕ ਸਾਂਝਾ ਹਾਲ","ਪ੍ਰਬੰਧ: ਡੇਅਰੀ ਸੰਵਾਦ ਮੰਚ",""]],
 [625,"Town Hall Editorial","Newspaper-style illustrated panels · contrasting date and venue block",["#252939","#354964","#f6eee0","#dbab65"],
  ["ਸਥਾਨਕ ਮੁੱਦੇ • ਜਨਤਕ ਸੰਵਾਦ","ਖੁੱਲ੍ਹੀ ਜਨਤਕ ਸਭਾ","ਸਥਾਨਕ ਸਹੂਲਤਾਂ ਬਾਰੇ ਖੁੱਲ੍ਹੀ ਸੁਣਵਾਈ","ਅੱਜ ਦੇ ਵਿਚਾਰ","ਪਾਣੀ ਅਤੇ ਸਫ਼ਾਈ ਦੀਆਂ ਸੇਵਾਵਾਂ\nਜਨਤਕ ਥਾਵਾਂ ਦੀ ਸੰਭਾਲ","ਮਿਤੀ ਦਰਜ ਕਰੋ","ਸਮਾਂ ਦਰਜ ਕਰੋ","ਵਾਰਡ ਦਾ ਸਾਂਝਾ ਹਾਲ","ਪ੍ਰਬੰਧ: ਨਿਵਾਸੀ ਸੰਵਾਦ ਮੰਚ",""]],
];
const keys=["heading","title","subtitle","highlight","body","date","time","venue","footer","contact"];
export const protestExamples=rows.map(([id,name,note,[dark,accent,soft,gold],d])=>({
 id,name,note,look:"bold",modules:["protest"],reference:true,
 palette:{dark,accent,soft,gold,ink:dark},defaults:Object.fromEntries(keys.map((k,i)=>[k,d[i]]))
}));
const T=Math.PI*2, CREAM="#fff7e8", WHITE="#ffffff";
const font='"Noto Sans Gurmukhi","TPW Invitation Punjabi","Noto Sans",system-ui,sans-serif';
const str=v=>String(v??"").trim();
const rgba=(col,a)=>`rgba(${parseInt(col.slice(1,3),16)},${parseInt(col.slice(3,5),16)},${parseInt(col.slice(5,7),16)},${a})`;
const h=n=>{let r=Math.sin(n*21.763+8.73)*48981.47;return r-Math.floor(r);};
function rect(c,x,y,w,d,fill){c.fillStyle=fill;c.fillRect(x,y,w,d);}
function path(c,points,fill,stroke,lw=3){c.beginPath();c.moveTo(...points[0]);for(const v of points.slice(1))c.lineTo(...v);if(fill){c.closePath();c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function line(c,x,y,x1,y1,col,w=2){path(c,[[x,y],[x1,y1]],null,col,w);}
function oval(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,T);c.fillStyle=fill;c.fill();}
function box(c,x,y,w,d,r,fill,stroke,lw=2){
 c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+d-r);c.quadraticCurveTo(x+w,y+d,x+w-r,y+d);c.lineTo(x+r,y+d);c.quadraticCurveTo(x,y+d,x,y+d-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);
 if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}
}
function gradient(c,x,y,x1,y1,colors){const g=c.createLinearGradient(x,y,x1,y1);colors.forEach((z,i)=>g.addColorStop(i/(colors.length-1),z));return g;}
let seg;try{seg=new Intl.Segmenter(undefined,{granularity:"grapheme"});}catch{}
const glyphs=s=>seg?[...seg.segment(s)].map(x=>x.segment):[...s];
function wrap(c,s,w){
 const lines=[];
 for(const raw of str(s).split(/\n+/)){
  let current="";
  for(const word of raw.split(/\s+/).filter(Boolean)){
   if(c.measureText(word).width>w){
    if(current){lines.push(current);current="";}
    for(const v of glyphs(word)){if(current&&c.measureText(current+v).width>w){lines.push(current);current=v;}else current+=v;}
    continue;
   }
   const next=current?current+" "+word:word;
   if(current&&c.measureText(next).width>w){lines.push(current);current=word;}else current=next;
  }if(current)lines.push(current);
 }return lines;
}
function type(c,value,x,y,w,size,ink,opt={}){
 if(!str(value))return;
 const {align="center",lines=1,min=Math.max(17,Math.floor(size*.55)),weight=750,leading=1.29}=opt;
 c.save();c.fillStyle=ink;c.textAlign=align;c.textBaseline="middle";
 let result=[],px=size;
 for(;px>=min;px--){c.font=`${weight} ${px}px ${font}`;result=wrap(c,value,w);if(result.length<=lines)break;}
 if(result.length>lines){result=result.slice(0,lines);const last=glyphs(result[lines-1]);while(last.length&&c.measureText(last.join("")+"…").width>w)last.pop();result[lines-1]=last.join("")+"…";}
 px=Math.max(px,min);
 for(const [i,r] of result.entries())c.fillText(r,x,y+(i-(result.length-1)*.5)*px*leading);
 c.restore();
}
const issues=s=>str(s).split(/\n+/).map(z=>z.trim()).filter(Boolean);
const tail=s=>[str(s.footer),str(s.contact)].filter(Boolean).join(" • ");
const imgW=i=>i?.naturalWidth||i?.width||0,imgH=i=>i?.naturalHeight||i?.height||0;
function asset(c,i,x,y,w,d,options={}){
 const iw=imgW(i),ih=imgH(i);if(!iw||!ih)return false;
 if(queueManualPhoto(c,i,x,y,w,d))return true;
 const {contain=false,zoom=1,dx=0,dy=0,r=0}=options;
 if(hasPhotoAlpha(i)){drawTransparentPhoto(c,i,x,y,w,d,Math.max(.25,Number(zoom)||1),Number(dx)||0,Number(dy)||0);return true;}
 const k=(contain?Math.min:Math.max)(w/iw,d/ih)*Math.max(.25,Number(zoom)||1);
 c.save();box(c,x,y,w,d,r,null);c.clip();c.drawImage(i,x+(w-iw*k)/2+(Number(dx)||0),y+(d-ih*k)/2+(Number(dy)||0),iw*k,ih*k);c.restore();
 return true;
}
function emblem(c,s,x,y,size,p){
 if(!imgW(s.logo))return false;
 if(!hasPhotoAlpha(s.logo))box(c,x-6,y-6,size+12,size+12,15,CREAM,rgba(p.gold,.6),2);
 return asset(c,s.logo,x,y,size,size,{contain:true,zoom:Math.min(Number(s.logoScale)||1,1.12),r:9});
}
function field(c,name,value,x,y,w,light,ink,col){
 type(c,name,x,y,w,20,col,{weight:900});
 type(c,value,x,y+50,w,33,light?ink:CREAM,{lines:2,min:17,weight:800});
}
function tick(c,x,y,col){
 path(c,[[x-7,y],[x-1,y+7],[x+11,y-8]],null,col,4);
}
function hills(c,W,H,theme){
 const p={green:["#deebd7","#b3cba0","#81ac72","#3d8155","#28593c"],navy:["#203553","#344d65","#24354c","#1f3145","#10203c"]}[theme];
 rect(c,0,0,W,H,gradient(c,0,0,0,H,[p[0],p[1]]));
 oval(c,.76*W,.28*H,.106*H,.106*H,theme==="green"?"#e8cb79":"#bfa97a");
 for(let j=0;j<3;j++){
  const y=H*(.54+j*.15);
  c.fillStyle=p[j+2];c.beginPath();c.moveTo(0,y);c.bezierCurveTo(W*.21,y-H*.25,W*.38,y+H*.12,W*.64,y-H*.09);c.bezierCurveTo(W*.78,y-H*.22,W*.9,y-H*.13,W,y+H*.02);c.lineTo(W,H);c.lineTo(0,H);c.fill();
 }
 c.save();c.globalAlpha=.62;
 for(let j=0;j<11;j++){
  const y=H*(.88+j*.022),x=W*.69+j*.021*W;
  c.beginPath();c.moveTo(x,H*.65);c.quadraticCurveTo(x-W*.27,H*.82,x-W*.63,y);c.strokeStyle=j%2?p[2]:p[1];c.lineWidth=theme==="green"?2.3:1.2;c.stroke();
 }
 if(theme==="green")for(let i=0;i<11;i++){
  const x=W*(.07+i*.023),y=H*(.66+.06*h(i)),r=5+h(i+12)*6;
  line(c,x,y-2,x,y+11,p[4],3);oval(c,x,y-r*.5,r,r*1.35,p[4]);
 }
 c.restore();
}
function silhouettes(c,W,Y,H,colors,n=39,signs=false){
 for(let i=0;i<n;i++){
  const x=(i+.5)*W/n,y=Y+H*(.14+.57*h(i+1)),r=Math.max(W/n*.33,W/n*(.3+.17*h(i+34)));
  const fill=colors[i%colors.length];
  oval(c,x,y,r,r*1.05,fill);oval(c,x,Y+H,r*1.9,H*.50,fill);
  if(signs&&i%5===0){
   const gx=x+r*1.18,gy=y-H*.60,ww=r*3.6;
   c.save();c.translate(gx,gy);c.rotate((h(i+80)-.5)*.35);
   line(c,0,0,0,H*.78,fill,3);rect(c,-ww/2,-ww*.37,ww,ww*.72,i%2?"#f3bd79":"#ce6976");line(c,-ww*.22,0,ww*.23,0,rgba(fill,.65),2);c.restore();
  }
 }
}
function speck(c,x,y,w,d,col,n){
 c.save();
 for(let i=0;i<n;i++)oval(c,x+h(i*3+5)*w,y+h(i*3+15)*d,1.2+h(i+77)*2.8,1.2+h(i+78)*2.6,col);
 c.restore();
}
function megaphone(c,x,y,s){
 c.save();c.translate(x,y);c.rotate(-.36);c.scale(s,s);
 path(c,[[-96,22],[-49,30],[-55,111],[-99,93]],"#691d30");
 box(c,-145,-32,77,83,16,"#ffbd97");
 path(c,[[-82,-29],[109,-107],[109,116],[-82,49]],"#fff2df");
 path(c,[[-82,13],[109,42],[109,116],[-82,49]],"#e5a286");
 oval(c,111,4,25,114,"#702235");oval(c,113,4,16,85,"#3a1830");
 box(c,-147,-32,17,83,6,"#d95d66");
 for(let i=0;i<3;i++)line(c,153,-49+i*53,187+i%2*17,-69+i*70,"#ffcb89",8);
 c.restore();
}
function printHeader(c,W,s,p,light=false){
 const ink=light?p.dark:CREAM;
 if(emblem(c,s,W-135,57,76,p))type(c,s.heading,(W-128)/2,91,W-267,31,ink,{weight:850});
 else type(c,s.heading,W/2,91,W-132,31,ink,{weight:850});
}
function layoutHarvest(c,s,p,W,H){
 const wide=W>H;
 const maxW=W-126,gap=13;
 rect(c,0,0,W,H,p.soft);rect(c,0,0,W,14,p.gold);
 const sky=wide?486:641;
 c.save();rect(c,0,14,W,sky,"#d8e4c9");c.beginPath();c.rect(0,14,W,sky);c.clip();
 hills(c,W,sky,"green");
 if(imgW(s.primaryPhoto)){
  asset(c,s.primaryPhoto,0,0,W,sky,{zoom:s.primaryScale,dx:s.primaryX,dy:s.primaryY});
  rect(c,0,0,W,sky,gradient(c,0,0,0,sky,["#e4ebdbe8","#e4ebdbf2","#14342666"]));
 }
 c.restore();
 type(c,s.heading,W*.5,wide?71:98,maxW-44,wide?30:32,p.dark,{weight:850});
 emblem(c,s,W-114,42,64,p);
 line(c,W*.38,wide?108:139,W*.62,wide?108:139,p.accent,2);
 type(c,s.title,W*.5,wide?212:243,maxW,wide?94:96,p.dark,{lines:2,min:47,weight:900});
 const subY=wide?331:399;
 if(str(s.subtitle)){
  box(c,W*.10,subY-46,W*.80,92,15,"#ecf0e2f5",rgba(p.accent,.34),2);
  type(c,s.subtitle,W*.5,subY,W*.80-36,wide?31:34,p.dark,{lines:2,weight:680});
 }
 const y=sky-32,cardH=wide?115:147,cell=(W-100-gap*2)/3;
 for(const [i,[l,v]] of [["ਮਿਤੀ",s.date],["ਸਮਾਂ",s.time],["ਸਥਾਨ",s.venue]].entries()){
  const x=50+i*(cell+gap);
  box(c,x,y,cell,cardH,16,p.dark,p.gold,2);
  field(c,l,v,x+cell/2,y+(wide?24:31),cell-29,false,p.dark,p.gold);
 }
 const d=issues(s.body), head=y+cardH+(wide?65:104);
 type(c,s.highlight,W/2,head,maxW,wide?35:48,p.dark,{lines:2,weight:900});
 line(c,W*.42,head+(wide?32:47),W*.58,head+(wide?32:47),p.accent,3);
 const start=head+(wide?59:94),available=H-start-(wide?78:184);
 for(const [i,v] of d.slice(0,3).entries()){
  const height=wide?Math.min(75,Math.max(52,available/3-10)):117;
  const rowY=start+i*(height+12);
  box(c,54,rowY,W-108,height,15,"#ffffff",rgba(p.accent,.26),2);
  oval(c,92,rowY+height*.5,21,21,p.accent);
  type(c,String(i+1),92,rowY+height*.5+2,35,25,CREAM);
  type(c,v,135,rowY+height*.52,W-217,wide?29:34,p.dark,{align:"left",lines:2,min:17,weight:760});
 }
 rect(c,0,H-(wide?58:100),W,wide?58:100,p.dark);
 type(c,tail(s),W/2,H-(wide?28:46),W-100,wide?26:30,CREAM,{lines:2,min:16});
}
function layoutVoice(c,s,p){
 const W=1080,H=1620;rect(c,0,0,W,H,p.soft);
 rect(c,0,0,W,702,gradient(c,0,0,960,690,["#831e36","#aa243c","#cd3b4a"]));
 speck(c,0,0,W,681,"#984358",400);
 path(c,[[0,536],[1080,393],[1080,739],[0,739]],"#751e32");
 c.save();c.beginPath();c.rect(0,515,W,200);c.clip();
 if(imgW(s.primaryPhoto)){
  asset(c,s.primaryPhoto,0,511,W,213,{zoom:s.primaryScale,dx:s.primaryX,dy:s.primaryY});
  rect(c,0,510,W,225,"#671c35b0");
 }else silhouettes(c,W,567,149,["#40192c","#67223b","#692942"],48,true);
 c.restore();
 printHeader(c,W,s,p);
 type(c,s.title,575,285,805,95,CREAM,{weight:900,lines:2,min:45});
 type(c,s.subtitle,638,425,717,34,CREAM,{lines:2,weight:680});
 megaphone(c,138,430,.85);
 // Raised date card on the seam between the illustrated and typographic areas.
 box(c,63,677,954,250,23,"#fffafa","#e0b5bb",3);
 rect(c,64,738,8,126,p.accent);
 field(c,"ਮਿਤੀ",s.date,223,747,270,true,p.dark,p.accent);
 line(c,381,720,381,874,"#e9cccc",2);
 field(c,"ਸਮਾਂ",s.time,532,747,266,true,p.dark,p.accent);
 line(c,681,720,681,874,"#e9cccc",2);
 field(c,"ਸਥਾਨ",s.venue,838,747,266,true,p.dark,p.accent);
 type(c,s.highlight,540,1012,950,46,p.dark,{lines:2,weight:900});
 const values=issues(s.body),n=Math.min(values.length,2);
 for(let i=0;i<n;i++){
  const x=n===1?72:65+i*482,w=n===1?936:468;
  box(c,x,1090,w,295,22,i?"#edc7cc":"#a1243e");
  oval(c,x+52,1142,20,20,i?"#a1243e":"#ffdda0");tick(c,x+52,1142,i?WHITE:p.dark);
  type(c,i===1&&values.length>2?values.slice(1).join(" • "):values[i],x+w/2,1258,w-64,43,i?p.dark:CREAM,{lines:3,weight:800,min:20});
 }
 rect(c,0,1502,W,118,"#431c30");rect(c,0,1495,W,7,p.accent);
 type(c,tail(s),540,1560,952,30,CREAM,{lines:2});
}
function layoutBulletin(c,s,p){
 const W=1080,H=1620;
 rect(c,0,0,W,H,p.dark);
 c.save(); c.beginPath();c.rect(0,0,W,815);c.clip();
 if(!asset(c,s.primaryPhoto,0,0,W,815,{zoom:s.primaryScale,dx:s.primaryX,dy:s.primaryY})){
  hills(c,W,820,"navy");
  const g=gradient(c,0,552,0,816,["#45718a","#132842"]);
  rect(c,0,550,W,266,g);
  silhouettes(c,W,681,150,["#1f384d","#142237","#233d53"],42,true);
  for(let i=0;i<6;i++)path(c,[[60+i*200,0],[128+i*168,0],[956-i*136,744],[886-i*116,744]],"#dce9f009");
 }
 rect(c,0,0,W,817,gradient(c,0,0,0,820,["#112139ed","#16233c72","#112139fd"]));
 c.restore();
 rect(c,0,0,W,13,p.gold);
 printHeader(c,W,s,p);
 rect(c,68,149,131,5,p.gold);
 type(c,s.title,64,369,936,110,CREAM,{align:"left",lines:2,min:48,weight:900,leading:1.15});
 type(c,s.subtitle,68,587,924,40,"#edf5fe",{align:"left",lines:3,weight:690});
 // Diagonal seam, compact yellow message plate, then red logistics band.
 path(c,[[0,782],[1080,732],[1080,934],[0,934]],p.gold);
 type(c,s.highlight,540,846,951,53,p.dark,{lines:2,min:30,weight:900});
 rect(c,0,934,W,204,p.accent);
 field(c,"ਮਿਤੀ",s.date,196,985,272,false,p.dark,p.gold);
 line(c,354,966,354,1104,"#f3e6e477",2);
 field(c,"ਸਮਾਂ",s.time,524,985,277,false,p.dark,p.gold);
 line(c,695,966,695,1104,"#f3e6e477",2);
 field(c,"ਸਥਾਨ",s.venue,869,985,289,false,p.dark,p.gold);
 const vals=issues(s.body);
 if(vals.length) type(c,vals.join("\n"),78,1290,924,36,"#edf5fe",{align:"left",lines:5,min:21,weight:650});
 line(c,68,1457,1012,1457,"#688099",2);
 type(c,tail(s),540,1532,948,31,CREAM,{lines:2});
}
function decorative(c,x,y,w,d,kind,p,variant=0){
 c.save();c.beginPath();c.rect(x,y,w,d);c.clip();c.translate(x,y);
 if(kind==="dairy"){
  rect(c,0,0,w,d,gradient(c,0,0,w,d,variant?["#eec577","#e49765"]:["#d2e4bb","#83ae85"]));
  const fill=variant?"#895649":"#275342",tone=variant?"#f5e3a6":"#e3edd5";
  if(variant){
   for(let i=0;i<5;i++)path(c,[[0,d*.76+i*17],[w*.50,d*.56+i*21],[w,d*.67+i*23],[w,d],[0,d]],i%2?"#ba744a":"#aa674b");
   path(c,[[w*.15,d*.38],[w*.41,d*.13],[w*.75,d*.35],[w*.75,d*.84],[w*.15,d*.84]],fill);
   rect(c,w*.38,d*.47,w*.15,d*.37,tone);rect(c,w*.58,d*.52,w*.09,d*.14,tone);
  }else{
   for(let i=0;i<3;i++){
    const xx=w*(.28+i*.22),yy=d*(.47+i*.075),r=d*.22;
    box(c,xx-r*.75,yy-r*.38,r*1.5,r*1.7,12,fill);
    box(c,xx-r*.31,yy-r*.79,r*.62,r*.52,7,tone,fill,3);
    oval(c,xx,yy+r*.51,r*.42,r*.37,tone);
   }
  }
 }else{
  rect(c,0,0,w,d,variant?"#dee6e6":"#ead5b2");
  speck(c,0,0,w,d,variant?"#bccbd280":"#91664d3a",210);
  const ink=variant?"#33566d":"#65455a",mid=variant?"#537484":"#946f66";
  if(!variant){
   path(c,[[w*.43,d*.16],[w*.72,d*.16],[w*.83,d*.28],[w*.83,d*.84],[w*.43,d*.84]],"#f5ead0",ink,4);
   path(c,[[w*.71,d*.16],[w*.71,d*.29],[w*.83,d*.29]],null,ink,4);
   for(let i=0;i<6;i++)line(c,w*.48,d*(.35+i*.074),w*.76,d*(.35+i*.074),mid,3);
   megaphone(c,w*.23,d*.74,.42);
  }else{
   path(c,[[w*.16,d*.44],[w*.51,d*.17],[w*.84,d*.44]],ink);
   for(let i=0;i<4;i++)rect(c,w*(.24+i*.146),d*.49,w*.063,d*.27,ink);
   rect(c,w*.14,d*.78,w*.72,d*.068,ink);rect(c,w*.09,d*.87,w*.82,d*.052,mid);
  }
 }
 c.restore();
}
function photos(c,s,p,kind,y,h){
 for(let i=0;i<2;i++){
  const x=63+i*486,w=468;
  const image=i?s.secondaryPhoto:s.primaryPhoto;
  if(queueManualPhoto(c,image,x,y,w,h))continue;
  if(hasPhotoAlpha(image)){asset(c,image,x,y,w,h,i?{}:{zoom:s.primaryScale,dx:s.primaryX,dy:s.primaryY});continue;}
  c.save();box(c,x,y,w,h,17,null);c.clip();
  const opt=i?{}:{zoom:s.primaryScale,dx:s.primaryX,dy:s.primaryY};
  if(!asset(c,image,x,y,w,h,opt))decorative(c,x,y,w,h,kind,p,i);
  c.restore();box(c,x,y,w,h,17,null,p.accent,3);
 }
}
function layoutDairy(c,s,p){
 const W=1080,H=1620;rect(c,0,0,W,H,p.soft);
 // Harmony palette rather than a built-in organization's flag or mark.
 rect(c,0,0,W,17,p.gold);rect(c,0,17,W,111,"#fffdf7");rect(c,0,128,W,13,p.accent);
 if(emblem(c,s,73,35,71,p))type(c,s.heading,593,80,831,32,p.dark,{weight:850});
 else type(c,s.heading,540,80,930,33,p.dark,{weight:850});
 path(c,[[0,142],[253,142],[0,552]],"#e9a25340");
 path(c,[[1080,137],[1080,570],[840,137]],"#76b49238");
 type(c,s.title,540,341,952,92,p.dark,{lines:2,min:44,weight:900});
 type(c,s.subtitle,540,492,907,35,p.dark,{lines:2,weight:680});
 box(c,124,570,832,96,43,p.accent);
 type(c,s.highlight,540,621,767,38,WHITE,{lines:2,weight:850});
 rect(c,0,721,W,163,"#f6d6a2");
 field(c,"ਮਿਤੀ",s.date,208,753,275,true,p.dark,"#793d26");
 field(c,"ਸਮਾਂ",s.time,540,753,285,true,p.dark,"#793d26");
 field(c,"ਸਥਾਨ",s.venue,868,753,284,true,p.dark,"#793d26");
 line(c,365,743,365,860,"#dfaf70",2);line(c,704,743,704,860,"#dfaf70",2);
 type(c,issues(s.body).join("\n"),540,977,931,32,p.dark,{lines:3,weight:720});
 photos(c,s,p,"dairy",1077,374);
 rect(c,0,1514,W,106,p.dark);rect(c,0,1506,W,8,p.gold);
 type(c,tail(s),540,1568,954,30,CREAM,{lines:2});
}
function layoutEditorial(c,s,p){
 const W=1080,H=1620;rect(c,0,0,W,H,p.soft);
 rect(c,62,49,956,8,p.dark);
 if(emblem(c,s,939,76,60,p))type(c,s.heading,487,118,841,29,p.dark,{weight:830});
 else type(c,s.heading,540,118,951,29,p.dark,{weight:830});
 line(c,63,163,1018,163,p.dark,2);
 type(c,s.title,64,300,949,92,p.dark,{align:"left",lines:2,min:48,weight:900});
 type(c,s.subtitle,67,452,946,36,p.dark,{align:"left",lines:2,weight:680});
 photos(c,s,p,"issue",551,365);
 line(c,540,566,540,901,"#b6a48c",2);
 rect(c,62,962,957,390,p.accent);
 rect(c,62,962,353,390,"#eabf78");
 type(c,"ਮਿਤੀ / ਸਮਾਂ",238,1028,303,25,"#422b27",{weight:900});
 type(c,s.date,238,1094,304,41,p.dark,{lines:2,min:19});
 type(c,s.time,238,1196,300,32,p.dark,{lines:2,min:17});
 type(c,"ਸਥਾਨ",466,1030,483,25,"#ffd489",{align:"left",weight:900});
 type(c,s.venue,465,1100,501,45,CREAM,{align:"left",lines:2,min:26});
 line(c,465,1175,956,1175,"#8091a6",2);
 type(c,s.highlight,465,1237,502,31,CREAM,{align:"left",lines:2,min:20,weight:850});
 type(c,issues(s.body).join("  •  "),64,1418,954,33,p.dark,{align:"left",lines:2,min:20,weight:680});
 line(c,63,1499,1018,1499,p.dark,2);
 type(c,tail(s),540,1552,947,29,p.dark,{lines:2,min:18});
}
export function drawProtestExample(ctx,state,t,W=1080,H=1620){
 if(!t||!protestExamples.some(d=>d.id===Number(t.id)))return false;
 const example=protestExamples.find(d=>d.id===Number(t.id)),s={...example.defaults,...state},p={...example.palette,...t.palette};
 const nativeID=example.id;
 const landscape=nativeID===621&&W>H;
 ctx.save();ctx.scale(W/(landscape?1620:1080),H/(landscape?1080:1620));ctx.lineCap="round";ctx.lineJoin="round";
 try{
  if(nativeID===621)layoutHarvest(ctx,s,p,landscape?1620:1080,landscape?1080:1620);
  else if(nativeID===622)layoutVoice(ctx,s,p);
  else if(nativeID===623)layoutBulletin(ctx,s,p);
  else if(nativeID===624)layoutDairy(ctx,s,p);
  else layoutEditorial(ctx,s,p);
 }finally{ctx.restore();}
 return true;
}
