import {hasPhotoAlpha,drawTransparentPhoto} from "./photo-alpha.js?v=1";
const W=720,H=1280,TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const smooth=x=>{const p=clamp(x);return p*p*(3-2*p);};
const fraction=x=>x-Math.floor(x);
const rnd=(n,s=0)=>fraction(Math.sin(n*17.17+s*137.1+17.6)*43217.654);
const palette=(style)=>style.paperLight||style.motion==='jasmine'||style.motion==='lotus';
function arc(c,x,y,rx,ry,hue,a=0,start=0,end=TAU,stroke=false){
 c.beginPath();c.ellipse(x,y,Math.max(.02,rx),Math.max(.02,ry),a,start,end);
 if(stroke){c.strokeStyle=hue;c.stroke()}else{c.fillStyle=hue;c.fill()}
}
function line(c,x1,y1,x2,y2,hue,w=1){
 c.strokeStyle=hue;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function paint(c,img,key,p,t,index){
 c.fillStyle=p.bg;c.fillRect(0,0,W,H);
 if(!img?.width)return;
 if(img.dataset?.photoName&&hasPhotoAlpha(img)){drawTransparentPhoto(c,img,50,50,620,1180);return;}
 const offsets={river:[1,0],pearls:[0,1],jasmine:[-.35,-.5],alpana:[0,-1],loom:[1,1],leaves:[-1,0],brass:[-.5,.9],lotus:[.55,-.5],prism:[-1,-1]};
 const [dx,dy]=offsets[p.motion]||[0,0];
 const zs={cover:1,jaggo:.98,main:1.01,reception:1.04,intro:1.03,brand:1.09};
 const base=Math.max(W/img.width,H/img.height),zoom=base*(1.035+.04*smooth(t/8)+(zs[key]??1)-1);
 const w=img.width*zoom,h=img.height*zoom;
 c.drawImage(img,clamp((W-w)*(.49+dx*.19)+dx*t*1.1,W-w,0),clamp((H-h)*(.49+dy*.22)+dy*t*.7,H-h,0),w,h);
 const ed=c.createLinearGradient(0,0,0,H);
 const dark=palette(p)? '#303329':'#170d20';
 ed.addColorStop(0,dark+'31');ed.addColorStop(.23,dark+'00');ed.addColorStop(.78,dark+'00');ed.addColorStop(1,dark+'49');
 c.fillStyle=ed;c.fillRect(0,0,W,H);
}
function grade(c,p,key,y){
 // Feathered full-art photographic burn/dodge; nothing has a visible card edge.
 const light=palette(p)&&key!=='brand', x=p.align==='left'?239:p.align==='right'?482:360;
 c.save();c.translate(x,y+77);c.scale(1,1.19);
 const g=c.createRadialGradient(0,0,38,0,0,478);
 const shade=light?'#fff7e1':'#140a1b';
 const river=light&&p.motion==='river';
 g.addColorStop(0,shade+(river?'e6':light?'c6':'cb'));g.addColorStop(.34,shade+(river?'ca':light?'a6':'b7'));g.addColorStop(.66,shade+(river?'8a':light?'4b':'65'));g.addColorStop(1,shade+'00');
 c.fillStyle=g;c.fillRect(-W,-650,2*W,1300);c.restore();
}
function tassels(c,t,p,index){
 c.save();
 for(let k=0;k<14;k++){
  const x=13+k*53,len=42+75*rnd(k,7)+(k<3||k>10?42:0);
  const move=Math.sin(t*1.25+k*.65)*13;
  c.strokeStyle=p.gold+'80';c.lineWidth=1;c.beginPath();c.moveTo(x,-3);c.quadraticCurveTo(x+move*.25,len*.46,x+move,len);c.stroke();
  for(let y=12;y<len;y+=14){
   arc(c,x+move*(y/len)**2,y,2+(y%3),3.3,y%7?'#fff4df':'#ffd4a3');
  }
  arc(c,x+move,len+7,5.6,9,p.gold);
  arc(c,x+move-1.1,len+4,1.6,2.1,'#fff9e4');
 }
 c.restore();
}
function river(c,t,p,index){
 c.save();c.globalCompositeOperation='screen';
 const n=index===1?12:27;
 for(let i=0;i<n;i++){
  const y=875+rnd(i,1)*382, x=29+rnd(i,3)*668, amp=15+rnd(i,2)*61, r=amp*(.85+.3*Math.sin(t*.95+i));
  const alpha=.09+.17*(.5+.5*Math.sin(t*1.5+i*.92));
  c.globalAlpha=alpha;
  const g=c.createLinearGradient(x-r,y,x+r,y);
  g.addColorStop(0,p.gold+'00');g.addColorStop(.5,p.gold);g.addColorStop(1,p.gold+'00');
  c.lineWidth=1+(i%4)*.52;c.strokeStyle=g;c.beginPath();
  c.moveTo(x-r,y+Math.sin(t+i)*3);c.quadraticCurveTo(x,y+5*Math.sin(t*1.2+i),x+r,y+Math.sin(t+i)*2);c.stroke();
 }
 glow(c,570-25*Math.sin(t*.58),955,100,'#dfa46532');c.restore();
}
function jasmine(c,t,p,index){
 c.save();
 for(let i=0;i<10;i++){
  const left=i<5,side=left?1:-1,x=left?18+i*24:W-(18+(i-5)*24),yy=83+178*rnd(i,7);
  const h=69+93*rnd(i,5),d=7*Math.sin(t*1.22+i*.66)+Math.sin(t*.44)*3;
  c.strokeStyle='#42553aab';c.lineWidth=2;c.beginPath();c.moveTo(x,yy-h);c.quadraticCurveTo(x+side*12,yy-h*.3,x+d,yy);c.stroke();
  for(let j=0;j<8;j++){
   const f=(j+1)/8,px=x+side*9*Math.sin(f*Math.PI)+d*f*f,py=yy-h+h*f;
   for(let k=0;k<4;k++){
    const a=k*TAU/4+Math.sin(j*2.6);
    arc(c,px+Math.cos(a)*3.5,py+Math.sin(a)*3.5,2.6,4.3,k%2?'#fff1d2':'#fffde9',a+.75);
   }
   arc(c,px,py,1.8,2.5,'#cfaf6f');
  }
 }
 for(const x of [77,648])glow(c,x,1100,79,'#ffce8240');
 c.restore();
}
function alpana(c,t,p,index,local=t){
 c.save();
 for(let k=0;k<3;k++){
  const [x,y,z]=[[.16,.855,1],[.86,.922,.8],[.93,.15,.64]][k];
  c.save();c.translate(x*W,y*H);c.scale(z,z);c.rotate(k*.42+Math.sin(t*.47)*.055);
  const m=smooth((local-k*.12)/1.75);
  for(let j=0;j<6;j++){
   const end=TAU*clamp(m*1.53-j*.1);if(end<.02)continue;
   c.lineWidth=j%2?1:1.7;c.strokeStyle=j%2?'#fff5df7d':'#fff5dfbd';c.beginPath();
   for(let s=0;s<=96;s++){
    const a=end*s/96, r=17+j*11.5+(j%2?2.4:6)*Math.sin(a*(j<2?8:12)+j);
    const v=Math.cos(a)*r,w=Math.sin(a)*r*.64;
    s?c.lineTo(v,w):c.moveTo(v,w);
   }c.stroke();
  }c.restore();
 }
 c.restore();
}
function loom(c,t,p,index){
 c.save();c.globalCompositeOperation='screen';
 const step=28, progress=(t*70)%W;
 for(let s=0;s<2;s++)for(let i=0;i<27;i++){
  const x=1+i*step,y=s?1229:56,shift=6*Math.sin(t*.9+i*.47);
  const dist=Math.abs(x-progress);c.globalAlpha=.18+.72*Math.max(0,1-dist/162);
  c.strokeStyle=s?'#de96d2':p.gold;c.lineWidth=1.4;
  c.beginPath();c.moveTo(x-11,y);c.lineTo(x,y+11+shift);c.lineTo(x+11,y);c.lineTo(x,y-11+shift);c.closePath();c.stroke();
  line(c,x-4,y,x+4,y,p.gold,.7);arc(c,x,y+shift,1.7,1.7,p.gold);
 }
 if(index===2){
  const x=140+Math.sin(t*.77)*35;
  const strip=c.createLinearGradient(x,0,x+420,0);
  strip.addColorStop(0,'#fffbea00');strip.addColorStop(.57,'#fffbea22');strip.addColorStop(1,'#fffbea00');
  c.fillStyle=strip;c.fillRect(x,628,420,424);
 }
 c.restore();
}
function leaves(c,t,p,index){
 c.save();
 const tones=['#b4452b','#d27634','#e5a85e','#f5cb89','#c06041'];
 for(let i=0;i<21;i++){
  const seed=rnd(i,index+5), ribbon=i%2, v=26+37*seed,x=(ribbon?594:105)+(rnd(i,9)-.5)*145+Math.sin(t*.6+i)*29; 
  const y=(rnd(i,7)*H+t*v)%1340-38, r=7+13*rnd(i,10);
  c.save();c.translate(x,y);c.rotate(t*(.4+seed*.45)+i);c.scale(.46+.54*Math.abs(Math.cos(t*1.68+i)),1);
  c.globalAlpha=.56+seed*.29;c.fillStyle=tones[i%tones.length];
  c.beginPath();c.moveTo(0,-r);c.lineTo(.29*r,-.42*r);c.lineTo(.71*r,-.60*r);c.lineTo(.54*r,-.02*r);c.lineTo(.92*r,.2*r);c.lineTo(.25*r,.61*r);c.lineTo(0,.85*r);c.lineTo(-.25*r,.61*r);c.lineTo(-.92*r,.2*r);c.lineTo(-.54*r,-.02*r);c.lineTo(-.71*r,-.60*r);c.lineTo(-.29*r,-.42*r);c.closePath();c.fill();
  line(c,0,-r*.8,0,r*.96,'#ffe5ab8c',.45);c.restore();
 }
 c.restore();
}
function brass(c,t,p,index){
 c.save();
 for(let i=0;i<7;i++){
  const x=[46,106,170,550,640,686,80][i],y=[1150,1104,1190,1186,1085,1155,968][i];
  const a=.6+.39*Math.sin(t*7+i*.8)*Math.sin(t*2.32+i*.37);c.globalAlpha=a;
  glow(c,x,y,34,'#f0a65764');arc(c,x,y-2,3.2,10,'#f8ab50',.11*Math.cos(t*5+i));
  arc(c,x,y+2,1.7,5.3,'#fff3ba',.1);arc(c,x,y+12,8,3.1,'#ddad573f');
 }
 c.globalAlpha=1;c.globalCompositeOperation='screen';
 for(const x of [36,681]){
  const y=120+((t*130+(x%2)*580+index*97)%1110);
  glow(c,x,y,43,'#f4c582b8');
  line(c,x-12,y,x+12,y,'#fff2ca',1.6);line(c,x,y-15,x,y+15,'#fff2ca',1);
 }
 c.restore();
}
function lotus(c,t,p,index){
 c.save();
 for(let i=0;i<11;i++){
  const x=35+rnd(i,2)*652,y=908+rnd(i,9)*310,r=28+44*rnd(i,3);
  const u=(t*.19+rnd(i,8))%1;c.globalAlpha=(1-u)*.46;
  c.lineWidth=1.1;arc(c,x,y,r*u+4,8*u+1,'#fbfaf6',0,0,TAU,true);
  if(i%3===0){arc(c,x,y,r*u*.68+1,5*u+1,'#3b6e7d',0,0,TAU,true);}
 }
 for(const a of [[152,180,116],[676,940,92],[29,770,76]]){
  const [x,y,r]=a,move=Math.sin(t*.73+x)*26;
  glow(c,x+move,y,r,'#e7a8c529');
 }
 c.restore();
}
function prism(c,t,p,index){
 c.save();c.globalCompositeOperation='screen';
 for (let i=0;i<26;i++){
  const x=rnd(i,2)*W,y=rnd(i,6)*H;if(x>156&&x<565&&y>220&&y<1060)continue;
  const size=Math.max(0,Math.sin(t*1.88+i*1.57))**6*(3+13*rnd(i,8));
  if(size<.4)continue;
  glow(c,x,y,size*2+6,'#d1feff52');line(c,x-size,y,x+size,y,'#e2ffff9e',1);line(c,x,y-size,x,y+size,'#f7ffffb3',1);
  if(i%3===0)line(c,x-size*.48,y-size*.48,x+size*.48,y+size*.48,'#bdfdfc76',.8);
 }
 c.translate((t*170)%950-150,0);c.rotate(.16);
 const grad=c.createLinearGradient(-53,0,125,0);
 grad.addColorStop(0,'#daf7ff00');grad.addColorStop(.52,'#daf7ff29');grad.addColorStop(1,'#daf7ff00');
 c.fillStyle=grad;c.fillRect(-53,-260,178,1440);
 c.restore();
}
const effects={river,pearls:tassels,jasmine,alpana,loom,leaves,brass,lotus,prism};
function diamond(c,x,y,z,color){
 c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillStyle=color;c.fillRect(-z/2,-z/2,z,z);c.restore();
}
function trim(c,p,d){
 const center=p.align==='center';
 const x=p.align==='left'?104:p.align==='right'?616:360;
 c.save();c.lineCap='round';c.lineJoin='round';
 switch(p.motion){
  case 'river':
   for(let j=0;j<3;j++){c.strokeStyle=p.gold+'bf';c.lineWidth=.9;c.beginPath();c.moveTo(275,d-4+j*4);c.bezierCurveTo(352,d-11+j*4,371,d+9+j*4,445,d-3+j*4);c.stroke();}break;
  case 'pearls':
   line(c,204,d,319,d,p.gold);line(c,401,d,516,d,p.gold);for(let i=0;i<7;i++)arc(c,329+i*10,d,2+(i===3?2:0),2+(i===3?2:0),p.gold);break;
  case 'jasmine':
   line(c,x,d,x+113,d,p.gold);for(let i=0;i<5;i++)arc(c,x+122+i*7,d,1.75,2.4,p.gold);break;
  case 'alpana':
   arc(c,360,d,17,7,p.gold,0,0,TAU,true);for(let i=1;i<5;i++){arc(c,360-i*14,d,1.6+i*.3,1.4,p.gold);arc(c,360+i*14,d,1.6+i*.3,1.4,p.gold);}break;
  case 'loom':
   for(let i=0;i<13;i++){diamond(c,x+i*11,d,i%3===0?5:2.5,p.gold);if(i%3===0)line(c,x+i*11,d-8,x+i*11,d+8,p.gold+'88',.8)}break;
  case 'leaves':
   line(c,x-104,d,x,d,p.gold);for(let i=0;i<5;i++)arc(c,x-i*16-8,d-4,2.8,6,p.gold,-.59);break;
  case 'brass':
   line(c,206,d-2,513,d-2,p.gold,.75);line(c,206,d+5,513,d+5,p.gold,.65);diamond(c,360,d+1,8,p.gold);break;
  case 'lotus':
   for(let i=-2;i<=2;i++)arc(c,360+i*8,d,2.6,10,p.gold,i*.2);break;
  case 'prism':
   line(c,x-125,d-4,x-7,d-4,p.gold,.65); line(c,x-85,d+3,x-7,d+3,p.gold,.5);diamond(c,x,d,7,p.gold);break;
  default:if(center)line(c,249,d,471,d,p.gold);break;
 }
 c.restore();
}
function paper(c,t,p,state){
 const type=state.opening&&state.opening!=='auto'?state.opening:p.opening;
 if(type==='none')return;
 const show=1-smooth((t-.2)/1.98);if(show<=.003)return;
 c.save();
 if(type==='envelope'){
  c.translate(0,800*(1-show));const g=c.createLinearGradient(0,340,W,H);
  g.addColorStop(0,p.tone);g.addColorStop(1,p.bg);c.fillStyle=g;
  c.beginPath();c.moveTo(0,240);c.lineTo(360,548);c.lineTo(720,240);c.lineTo(720,H);c.lineTo(0,H);c.closePath();c.fill();
  c.strokeStyle=p.gold;c.lineWidth=2;c.stroke();diamond(c,360,565,24,p.gold);diamond(c,360,565,11,p.bg);
 }else for (let i=0;i<2;i++){
  c.save();if(i){c.translate(W,0);c.scale(-1,1);}
  const x=369*show, g=c.createLinearGradient(0,0,Math.max(x,4),0);
  g.addColorStop(0,p.bg);g.addColorStop(.7,p.tone);g.addColorStop(1,p.bg);c.fillStyle=g;
  c.fillRect(0,0,x,H);c.fillStyle=p.gold;c.fillRect(x-3,0,1.5,H);
  c.beginPath();c.rect(0,0,x,H);c.clip();
  if(p.motion==='pearls')for(let j=-1;j<16;j++)for(let k=0;k<5;k++){
   const dx=x-38-k*66,y=j*87+k%2*38;c.lineWidth=1;c.strokeStyle=p.gold+'b3';
   arc(c,dx,y,32,41,p.gold+'b3',0,0,TAU,true);diamond(c,dx,y,9,p.gold+'bd');
  }else for(let j=0;j<16;j++)for(let k=0;k<7;k++){
   const dx=x-24-k*49,y=j*92+k%2*40;
   if(p.motion==='prism'){c.globalAlpha=.4;line(c,dx-18,y+38,dx+28,y-29,p.gold);diamond(c,dx,y,7,p.gold);}
   else if(p.motion==='brass'){c.globalAlpha=.59;line(c,dx-8,0,dx-8,H,p.gold,1.15);line(c,dx+2,0,dx+2,H,p.gold,.55);}
   else{c.globalAlpha=.62;diamond(c,dx,y,11,p.gold);diamond(c,dx+18,y+13,5,p.gold);}
  }
  c.restore();
 }
 c.restore();
}
const fonts={river:'Georgia, serif',pearls:'Georgia, serif',jasmine:'Georgia, serif',alpana:'Georgia, serif',loom:'Georgia, serif',leaves:'Georgia, serif',brass:'Georgia, serif',lotus:'Georgia, serif',prism:'Georgia, serif'};
function measureLines(c,value,maxWidth){
 const all=[];
 for(const segment of String(value??'').split(/\r?\n/)){
  const ws=segment.trim().split(/\s+/);let line='';
  for(const w of ws){if(line&&c.measureText(line+' '+w).width>maxWidth){all.push(line);line=w;}else line=line?line+' '+w:w;}
  all.push(line);
 }
 return all;
}
function write(c,value,x,y,size,p,l,{max=1,small=false,signal=false,italic=false,brand=false}={}){
 if(!String(value??'').trim())return;
 const align=brand?'center':p.align, width=align==='center'?548:502, ink=brand?'#fff7e6':p.ink;
 const font=l==='pa'?'"Invite Punjabi", Georgia, serif':small?'system-ui, sans-serif':fonts[p.motion];
 const weight=small?520:p.motion==='lotus'||p.motion==='jasmine'?400:600;
 const style=italic&&l==='en'&&!small?'italic ':'';
 let arr;
 for(let i=size;i>=13;i--){
  c.font=style+weight+' '+i+'px '+font;arr=measureLines(c,value,width);
  if(arr.length<=max&&arr.every(a=>c.measureText(a).width<=width)){size=i;break;}
  size=i;
 }
 c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
 const light=palette(p)&&!brand;
 for(let k=0;k<Math.min(max,arr.length);k++){
  const yy=y+(k-(Math.min(max,arr.length)-1)/2)*size*1.33;
  c.shadowColor=light?'#fff9ecb0':'#100a15c0';c.shadowBlur=light?8:9;c.shadowOffsetY=light?0:1.6;
  c.fillStyle=signal&&!brand?p.gold:ink;c.fillText(arr[k],x,yy,width);
 }
 c.shadowBlur=0;c.shadowOffsetY=0;
}
export function renderHinduPremium(c,t,state,shot,images,fallback,p){
 const key=shot.id;
 if(p.motion==='river')p={...p,ink:'#412739',gold:'#754b32',paperLight:true};
 // The saffron Halad silk and ivory Antarpat use dark editorial lettering.
 if(p.motion==='loom'&&(key==='jaggo'||key==='main'))p={...p,ink:'#402133',gold:'#65512a',paperLight:true};
 const i={intro:0,cover:0,jaggo:1,main:2,reception:3,brand:3}[key]??0;
 const source=key==='intro'?'cover':key==='brand'?'reception':key;
 const y=key==='brand'?605:clamp(p.textY+(key==='cover'?0:25),350,735);
 const x=key==='brand'?360:p.align==='left'?104:p.align==='right'?616:360;
 const l=state.language==='pa'?'pa':'en';
 paint(c,images[source]??images.cover,key,p,shot.t,i);
 effects[p.motion]?.(c,t,p,i,shot.t);
 if(key==='intro'){paper(c,shot.t,p,state);return;}
 grade(c,p,key,y);
 // Echo each material in the text entrance without impairing the read time.
 const enter={river:[0,23,.92],pearls:[0,-15,.83],jasmine:[-16,2,.88],
  alpana:[0,4,.69],loom:[-22,0,.78],leaves:[18,-6,.87],
  brass:[0,12,.81],lotus:[0,9,1.13],prism:[17,0,.59]};
 const [dx,dy,d]=(enter[p.motion]||[0,16,.76]);
 const a=smooth(shot.t/d),ease=1-a;
 c.save();c.globalAlpha=a;c.translate(dx*ease,dy*ease);
 if(p.motion==='alpana'||p.motion==='brass'){
  c.translate(x,y);c.scale(1-.022*ease,1-.022*ease);c.translate(-x,-y);
 }
 const tx=(v,yy,s,opts={})=>write(c,v,x,yy,s,p,l,opts);
 if(key==='brand'){
  tx('CREATED BY',y-40,21,{small:true,brand:true});
  tx('The Poster Wala',y+25,60,{brand:true});
  line(c,286,y+76,434,y+76,p.gold,1);
  tx('theposterwala.in',y+126,32,{small:true,brand:true});
 }else if(key==='cover'){
  const leftRight=p.align!=='center', arranged=p.motion==='lotus'||p.motion==='river';
  tx(l==='pa'?p.pa:p.title.toUpperCase(),y-105,20,{small:true,signal:true});
  tx(state.coverTitle||fallback?.coverTitle,y-57,38,{italic:arranged});
  trim(c,p,y-12);
  tx(state.first,y+43,leftRight?54:60);
  tx(l==='pa'?'ਅਤੇ':'&',y+95,27,{signal:true,italic:true});
  tx(state.second,y+153,leftRight?54:60);
  tx(state.host,y+225,26,{max:2,italic:arranged});
 }else{
  tx(l==='pa'?'ਵਿਆਹ ਦੇ ਸਮਾਗਮ':'WEDDING CELEBRATIONS',y-69,20,{small:true,signal:true});
  tx(state[key+'Title']||fallback?.[key+'Title'],y-8,p.align==='center'?56:49);
  trim(c,p,y+44);
  tx(state[key+'When'],y+96,34,{max:2});
  tx(state[key+'Where'],y+200,32,{max:4});
  if(key==='main'&&state.closingLine)tx(state.closingLine,y+319,23,{max:2,italic:true});
 }
 c.restore();
}
