const hf="https://huggingface.co/";
export const MODEL_SPECS=Object.freeze({
 portrait:{repo:"Xenova/modnet",revision:"fa2fa546052fba4c08921230a26cc69a333fca12",bytes:25888640,sha:"07c308cf0fc7e6e8b2065a12ed7fc07e1de8febb7dc7839d7b7f15dd66584df9",edge:512,center:[.5,.5,.5],std:[.5,.5,.5],logits:false},
 general:{repo:"h143N/birefnet-lite-512-chunked",revision:"d0b0c299a1d10b0a57b04d0f1f6088d5c0d6ebf2",bytes:193268476,sha:"16f6a4f726ff851eb6b50b56daf54c426c836a7372f44df21b2065af2d915d23",edge:512,center:[.485,.456,.406],std:[.229,.224,.225],logits:true},
 sr:{repo:"Xenova/swin2SR-classical-sr-x2-64",revision:"71e28a83cfb61f5dc95bafdeebf2815167914f2b",bytes:54428699,sha:"6dde3fe2440543ccae7c40d175609f83c18aeaa3d8456745c4329ef97ae744bd",center:[0,0,0],std:[1,1,1]}
});
export const modelURL=s=>hf+s.repo+"/resolve/"+s.revision+"/onnx/model.onnx";
export function rgbTensor(rgba,w,h,s){
 const plane=w*h,v=new Float32Array(plane*3);
 for(let i=0;i<plane;i++)for(let c=0;c<3;c++)v[i+c*plane]=(rgba[i*4+c]/255-s.center[c])/s.std[c];
 return v;
}
export function alphaPixels(data,logits){
 const a=new Uint8ClampedArray(data.length*4);
 for(let i=0;i<data.length;i++){
  const n=data[i];if(!Number.isFinite(n))throw Error("Invalid AI result.");
  a[i*4+3]=255*(logits?1/(1+Math.exp(-Math.max(-50,Math.min(50,n)))):Math.max(0,Math.min(1,n)));
 }
 return a;
}
