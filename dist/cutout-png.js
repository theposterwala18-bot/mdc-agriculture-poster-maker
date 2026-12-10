const MAGIC=Uint8Array.of(137,80,78,71,13,10,26,10);
const table=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
const be=(n)=>{const a=new Uint8Array(4);new DataView(a.buffer).setUint32(0,n);return a;};
function chunk(name,data){
 const tag=Uint8Array.from(name,c=>c.charCodeAt(0));let crc=0xffffffff;
 for(const b of tag)crc=table[(crc^b)&255]^(crc>>>8);
 for(const b of data)crc=table[(crc^b)&255]^(crc>>>8);
 return [be(data.length),tag,data,be((crc^0xffffffff)>>>0)];
}
export function targetSize(width,height,edge,square=false){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1)throw Error("Invalid photo size.");
 if(![0,3840,7680,15360].includes(edge))throw Error("Select a supported output size.");
 const factor=edge?edge/Math.max(width,height):1;
 const w=Math.max(1,Math.round(width*factor)),h=Math.max(1,Math.round(height*factor)),side=Math.max(w,h);
 return {width:square?side:w,height:square?side:h,photoWidth:w,photoHeight:h,dx:square?Math.floor((side-w)/2):0,dy:square?Math.floor((side-h)/2):0};
}
export function stripeRows(width){return Math.max(1,Math.min(96,Math.floor(2_000_000/(4*width+1))));}
export function subFilter(rgba,width,rows){
 const stride=width*4,out=new Uint8Array(rows*(stride+1));
 for(let y=0;y<rows;y++){
  const src=y*stride,dst=y*(stride+1)+1;out[dst-1]=1;
  for(let i=0;i<stride;i++)out[dst+i]=rgba[src+i]-(i>=4?rgba[src+i-4]:0);
 }
 return out;
}
export async function encodeLargePng(width,height,makeStripe,{onProgress=()=>{},signal,maxBytes=88*1024*1024}={}){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>15360||height>15360)throw Error("Output is outside the supported size.");
 if(typeof CompressionStream!=="function")throw Error("This browser does not support large PNG export. Try 4K or a newer browser.");
 const ihdr=new Uint8Array(13);ihdr.set(be(width));ihdr.set(be(height),4);ihdr.set([8,6,0,0,0],8);
 const parts=[MAGIC,...chunk("IHDR",ihdr)];let y=0,size=33,n=0;
 const raw=new ReadableStream({
  async pull(controller){
   if(signal?.aborted){controller.error(Error("Export cancelled."));return;}
   if(y>=height){controller.close();return;}
   const rows=Math.min(stripeRows(width),height-y);
   const bytes=await makeStripe(y,rows);
   if(bytes.length!==4*width*rows){controller.error(Error("Incomplete image data."));return;}
   controller.enqueue(subFilter(bytes,width,rows));y+=rows;
   if(n++%4===0||y===height){onProgress(y/height);await new Promise(r=>setTimeout(r,0));}
  }
 });
 const reader=raw.pipeThrough(new CompressionStream("deflate")).getReader();
 try{
  for(;;){const next=await reader.read();if(next.done)break;
   size+=next.value.byteLength+12;
   if(size>maxBytes){await reader.cancel();throw Error("The PNG is too large for this device. Choose a smaller output size.");}
   parts.push(...chunk("IDAT",next.value));
  }
 }finally{reader.releaseLock();}
 return new Blob([...parts,...chunk("IEND",new Uint8Array())],{type:"image/png"});
}
