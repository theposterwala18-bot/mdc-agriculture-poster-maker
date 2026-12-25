const root="https://huggingface.co/FixedSeed/lattice-vision/resolve/05b78163725b64f55203468f26117cffd2d0de0b/";
const portrait=(edge,bytes,sha)=>({edge,bytes,sha,url:root+"birefnet-lite-matting-"+edge+"-fp16.onnx"});
export const HD_MODELS=Object.freeze({
 hd512:portrait(512,92402322,"bf254b3b1449f4b39d2305ca43b577f3d98f097a21c84b9de35b8aebf4293fe2"),
 hd768:portrait(768,95043507,"5cd18865d2b548c41f2202b889af4240490cce72c63439691c66252fcad01176"),
 hd1024:portrait(1024,98957678,"7e17ba063a09305b3d7864a3207307c73dfa8d3778ac625a0145f117372608f3"),
 product:{edge:512,bytes:193268476,sha:"16f6a4f726ff851eb6b50b56daf54c426c836a7372f44df21b2065af2d915d23",url:"https://huggingface.co/h143N/birefnet-lite-512-chunked/resolve/d0b0c299a1d10b0a57b04d0f1f6088d5c0d6ebf2/onnx/model.onnx"}
});
export const defaultHD=()=>matchMedia("(max-width: 830px), (pointer: coarse)").matches?"hd512":"hd768";
