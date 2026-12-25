// The expected, pinned model byte length bounds the allocation; no double buffer for streamed responses.
export async function readModelBytes(response,expected,onProgress=()=>{}){
 if(!response.body?.getReader){
  const bytes=new Uint8Array(await response.arrayBuffer());
  if(bytes.length!==expected)throw Error("Incomplete model download.");
  onProgress(60);return bytes;
 }
 const out=new Uint8Array(expected),reader=response.body.getReader();
 let offset=0,last=-1;
 try{
  while(true){
   const {value,done}=await reader.read();if(done)break;
   if(offset+value.byteLength>expected)throw Error("Incomplete model download.");
   out.set(value,offset);offset+=value.byteLength;
   const step=10+Math.floor(50*offset/expected);
   if(step!==last){last=step;onProgress(step)}
  }
  if(offset!==expected)throw Error("Incomplete model download.");
  onProgress(60);return out;
 }catch(e){try{await reader.cancel()}catch{}throw e}
 finally{reader.releaseLock()}
}
