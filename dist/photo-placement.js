// Manual positioning is opt-in. Offsets are full poster pixels, not photo-slot
// pixels, and the original template crop and scale are preserved in Default.
export const MANUAL_LIMITS=Object.freeze({scale:[10,1000],x:[-1200,1200],y:[-1800,1800]});
export const DEFAULT_LIMITS=Object.freeze({scale:[60,180],x:[-180,180],y:[-180,180]});
export function validPlacement(mode,scale,x,y){
 const limits=mode==="manual"?MANUAL_LIMITS:mode==="default"?DEFAULT_LIMITS:null;
 return Boolean(limits&&[scale,x,y].every(Number.isFinite)&&[scale,x,y].every((v,i)=>{const [lo,hi]=limits[["scale","x","y"][i]];return v>=lo&&v<=hi}));
}
const layers=new WeakMap();
export function beginManualPhoto(ctx,state){
 layers.delete(ctx);
 if(state.primaryMode==="manual"&&state.primaryPhoto?.naturalWidth&&validPlacement("manual",state.manualScale*100,state.manualX,state.manualY)){
  layers.set(ctx,{image:state.primaryPhoto,zoom:state.manualScale,x:state.manualX,y:state.manualY,rect:null});
 }
}
export function queueManualPhoto(ctx,img,x,y,w,h){
 const layer=layers.get(ctx);if(!layer||layer.image!==img)return false;
 if(!layer.rect){
  const m=ctx.getTransform();
  // Native poster and premium renderer use axis-aligned canvas scaling.
  layer.rect={x:m.a*x+m.e,y:m.d*y+m.f,w:Math.abs(m.a*w),h:Math.abs(m.d*h)};
 }
 return true;
}
export function finishManualPhoto(ctx){
 const layer=layers.get(ctx);layers.delete(ctx);if(!layer)return;
 const W=ctx.canvas.width,H=ctx.canvas.height;
 const {x,y,w,h}=layer.rect||{x:W*.25,y:H*.25,w:W*.5,h:H*.5};
 const iw=layer.image.naturalWidth,ih=layer.image.naturalHeight;
 const k=Math.min(w/iw,h/ih)*layer.zoom,dw=iw*k,dh=ih*k;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
 ctx.drawImage(layer.image,x+(w-dw)/2+layer.x,y+(h-dh)/2+layer.y,dw,dh);
 ctx.restore();
}
