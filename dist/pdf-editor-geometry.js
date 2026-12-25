// Page coordinates are PDF points in the visible viewport, not screen pixels.
// Same-line text fragments with compatible styles are joined conservatively.
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export function groupText(items,styles,viewport,transform){
 const parts=[];let skipped=0;
 for(let index=0;index<items.length;index++){
  const i=items[index];if(typeof i.str!=="string"||!i.str.trim()||!Array.isArray(i.transform))continue;
  const t=transform(viewport.transform,i.transform),size=Math.hypot(t[2],t[3]);
  if(!Number.isFinite(size)||size<1||Math.abs(t[1])>size*.06||Math.abs(t[2])>size*.06||t[0]<=0){skipped++;continue}
  const style=styles[i.fontName]||{},ascent=Number.isFinite(style.ascent)?clamp(style.ascent,.55,1.15):.83,descent=Number.isFinite(style.descent)?clamp(style.descent,-.5,-.04):-.22;
  const x=t[4],baseline=t[5],w=Math.max(.1,i.width||i.str.length*size*.5);
  if(x<-.5||baseline<0||x>=viewport.width||baseline>viewport.height+.5)continue;
  const box={x:Math.max(0,x-.4),y:Math.max(0,baseline-ascent*size-.45),w:Math.min(viewport.width-x,w+.8),h:Math.min(viewport.height-Math.max(0,baseline-ascent*size-.45),(ascent-descent)*size+.9)};
  parts.push({id:index,text:i.str,x,baseline,w,size,font:style.fontFamily||"sans-serif",fontKey:i.fontName||"",ascent,descent,box,eol:!!i.hasEOL});
 }
 const groups=[];
 for(const p of parts){
  const prev=groups.at(-1),gap=prev?p.x-prev.end:Infinity;
  const compatible=prev&&!prev.eol&&prev.fontKey===p.fontKey&&Math.abs(prev.size-p.size)<=.35&&Math.abs(prev.baseline-p.baseline)<=Math.max(.9,p.size*.12)&&gap>=-p.size*.15&&gap<=p.size*1.05;
  if(compatible){const separator=gap>p.size*.14&&!/\s$/.test(prev.text)&&!/^\s/.test(p.text)?" ":"";prev.text+=separator+p.text;prev.coverRects.push(p.box);prev.end=Math.max(prev.end,p.x+p.w);prev.eol=p.eol;prev.rect={x:prev.rect.x,y:Math.min(prev.rect.y,p.box.y),w:prev.end-prev.rect.x,h:Math.max(prev.rect.y+prev.rect.h,p.box.y+p.box.h)-Math.min(prev.rect.y,p.box.y)};}
  else groups.push({kind:"item",id:String(p.id),text:p.text,x:p.x,baseline:p.baseline,end:p.x+p.w,size:p.size,sourceFont:p.font,fontKey:p.fontKey,ascent:p.ascent,descent:p.descent,eol:p.eol,coverRects:[p.box],rect:{...p.box}});
 }
 return {items:groups,skipped};
}
export function fontFamily(name,source){
 if(name&&name!=="auto")return '"'+String(name).replace(/["\\]/g,"")+'", sans-serif';
 const f=String(source||"");if(/courier|mono/i.test(f))return '"Courier New", monospace';
 if(/sans|arial|helvetica/i.test(f))return "Arial, sans-serif";
 if(/times|serif/i.test(f))return '"Times New Roman", serif';
 return "Arial, sans-serif";
}
export function replaceText(value,needle,replacement,caseSensitive=true){
 if(!needle)return {text:value,count:0};
 let text="",offset=0,count=0;const source=caseSensitive?value:value.toLowerCase(),find=caseSensitive?needle:needle.toLowerCase();
 while(true){const i=source.indexOf(find,offset);if(i<0){text+=value.slice(offset);break}text+=value.slice(offset,i)+replacement;count++;offset=i+needle.length;}
 return {text,count};
}
export function boundsForText(patch,measure){
 const {size,align}=patch.format,lines=String(patch.text||"").split("\n"),width=Math.max(.1,...lines.map(measure)),height=(lines.length-1)*size*1.2+size*1.24;
 const anchor=patch.x+(align==="center"?patch.boxWidth/2:align==="right"?patch.boxWidth:0);
 return {x:anchor-(align==="center"?width/2:align==="right"?width:0),y:patch.baseline-size*.98,w:width,h:height};
}
export const insidePage=(r,w,h)=>r.x>=-.4&&r.y>=-.4&&r.x+r.w<=w+.4&&r.y+r.h<=h+.4;
