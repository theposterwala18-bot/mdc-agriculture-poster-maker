// Inspect decoded pixels, not the filename: a PNG can be fully opaque.
// Cache each immutable image so animation frames do not repeatedly read pixels.
const cache=new WeakMap();
export function hasPhotoAlpha(img){
 if(!img||typeof img!=="object")return false;
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
 if(!w||!h)return false;
 const src=img.currentSrc||img.src||"",old=cache.get(img);
 if(old&&old.src===src&&old.w===w&&old.h===h)return old.alpha;
 let alpha=false;
 try{
  const cv=document.createElement("canvas"),ratio=Math.min(1,384/Math.max(w,h));
  cv.width=Math.max(1,Math.round(w*ratio));cv.height=Math.max(1,Math.round(h*ratio));
  const ctx=cv.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(img,0,0,cv.width,cv.height);
  const pixels=ctx.getImageData(0,0,cv.width,cv.height).data;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]<250){alpha=true;break;}
  cv.width=cv.height=0;
 }catch{/* Existing opaque behavior for unreadable cross-origin artwork. */}
 cache.set(img,{src,w,h,alpha});return alpha;
}
// A transparent subject is contained in its allocated photo area, with no
// plate, border, recoloring or crop-to-fill. User scale/position still applies.
export function drawTransparentPhoto(ctx,img,x,y,w,h,zoom=1,dx=0,dy=0){
 const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
 if(!iw||!ih)return;
 const k=Math.min(w/iw,h/ih)*zoom,dw=iw*k,dh=ih*k;
 ctx.drawImage(img,x+(w-dw)/2+dx,y+(h-dh)/2+dy,dw,dh);
}
// Payment snapshots retain PNG alpha and upload identity when reconstructed.
export async function snapshotPhotoBlob(image){
 const tmp=document.createElement("canvas"),scale=Math.min(1,1920/Math.max(image.naturalWidth,image.naturalHeight));
 tmp.width=Math.max(1,Math.round(image.naturalWidth*scale));tmp.height=Math.max(1,Math.round(image.naturalHeight*scale));
 tmp.getContext("2d").drawImage(image,0,0,tmp.width,tmp.height);
 const preserveAlpha=hasPhotoAlpha(image)||/image\/(png|webp)/i.test(image.dataset?.photoMime||"")||/\.(png|webp)$/i.test(image.dataset?.photoName||"");
 const blob=await new Promise(ok=>tmp.toBlob(ok,preserveAlpha?'image/png':'image/jpeg',.88));
 tmp.width=tmp.height=0;
 if(!blob)throw Error("This photo could not be prepared.");
 return blob;
}
export async function decodeSnapshotPhoto(key,file){
 const url=URL.createObjectURL(file);
 try{const img=new Image();img.src=url;await img.decode();img.dataset.photoName=key;img.dataset.photoMime=file.type||"";return img;}
 finally{URL.revokeObjectURL(url);}
}
