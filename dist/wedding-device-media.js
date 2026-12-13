import {createWeddingRecording,openWeddingAudio} from './wedding-custom-audio.js?v=1';
export async function trackTypes(blob){
 const n=196608,parts=[await blob.slice(0,n).arrayBuffer()];
 if(blob.size>n)parts.push(await blob.slice(Math.max(n,blob.size-n)).arrayBuffer());
 const codes=new Set();
 for(const part of parts){const b=new Uint8Array(part),v=new DataView(part);
  for(let i=4;i+20<=b.length;i++){
   if(b[i]!==115||b[i+1]!==116||b[i+2]!==115||b[i+3]!==100)continue;
   const size=v.getUint32(i-4),entries=v.getUint32(i+8),item=v.getUint32(i+12);
   if(size<24||size>4096||i-4+size>b.length||entries!==1||item<9||item>size-16)continue;
   codes.add(String.fromCharCode(...b.subarray(i+16,i+20)));
  }
 }
 return codes;
}
async function record({canvas,seconds,paint,audio,progress=()=>{}}){
 if(!globalThis.MediaRecorder||!canvas.captureStream)throw Error('HD MP4 export is unavailable in this browser. You have not been charged for this check.');
 let stream,session,raf=0,visibility,timer,rec;
 try{
  paint(0);stream=canvas.captureStream(24);if(audio)for(const track of audio.tracks)stream.addTrack(track);
  const combos=audio?['video/mp4;codecs="avc1.420028,mp4a.40.2"','video/mp4;codecs="avc1,mp4a.40.2"','video/mp4']:['video/mp4;codecs="avc1.420028"','video/mp4;codecs="avc1"','video/mp4'];
  for(const type of combos){if(MediaRecorder.isTypeSupported(type))try{rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:5200000,audioBitsPerSecond:128000});break;}catch{}}
  if(!rec)throw Error('This browser cannot create a compatible HD MP4.');
  session=await new Promise((resolve,reject)=>{
   const chunks=[];let start,aborted=false;
   rec.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data);};
   rec.onerror=()=>reject(Error('The browser stopped the export.'));
   rec.onstop=()=>aborted?reject(Error('Export paused. Keep the tab open and retry the same order.')):resolve(new Blob(chunks,{type:'video/mp4'}));
   visibility=()=>{if(document.hidden&&rec.state==='recording'){aborted=true;cancelAnimationFrame(raf);rec.stop();}};
   document.addEventListener('visibilitychange',visibility);
   timer=setTimeout(()=>{cancelAnimationFrame(raf);if(rec.state==='recording'){aborted=true;rec.stop();}reject(Error('Export did not complete. You can retry this order.'));},(seconds+10)*1000);
   rec.start();
   const tick=ms=>{
    try{if(start===undefined){start=ms;audio?.start();}const now=Math.min(seconds,(ms-start)/1000);
     paint(now);progress(Math.min(99,Math.floor(now/seconds*100)));
     if(now>=seconds){rec.stop();return;}raf=requestAnimationFrame(tick);
    }catch(e){reject(e);}
   };raf=requestAnimationFrame(tick);
  });
  const codecs=await trackTypes(session);
  if(session.size<1024||(!codecs.has('avc1')&&!codecs.has('avc3'))||(audio&&!codecs.has('mp4a')))throw Error('This device did not produce H.264/AAC MP4. Check with Safari on iPhone or a supported browser.');
  return session;
 }finally{
  clearTimeout(timer);cancelAnimationFrame(raf);if(visibility)document.removeEventListener('visibilitychange',visibility);
  if(rec?.state==='recording')rec.stop();audio?.close();stream?.getTracks().forEach(t=>t.stop());
 }
}
const hdCanvas=()=>{const c=document.createElement('canvas');c.width=1080;c.height=1920;return c;};
export async function preflight(snd,choice){
 const canvas=hdCanvas(),c=canvas.getContext('2d');
 const audio=snd?createWeddingRecording(await openWeddingAudio(),[{id:'test',d:.8}],choice):null;
 return record({canvas,seconds:.8,audio,paint:t=>{c.fillStyle='#191525';c.fillRect(0,0,1080,1920);c.fillStyle='#ffc';c.fillRect(30,60,100+t*200,110);}});
}
export async function exportMP4(snapshot,{render,schedule,duration,progress}){
 const canvas=hdCanvas(),c=canvas.getContext('2d');
 const state={...snapshot.state,photos:{}};
 for(const [k,file] of Object.entries(snapshot.photos)){
  const url=URL.createObjectURL(file);
  try{const img=new Image();img.src=url;await img.decode();state.photos[k]=img;}finally{URL.revokeObjectURL(url);}
 }
 let audio;
 if(state.sound){
  const ctx=await openWeddingAudio(), src=snapshot.clip;
  const buffer=ctx.createBuffer(src.channels.length,src.channels[0].length,src.sampleRate);
  src.channels.forEach((x,i)=>buffer.copyToChannel(x,i));audio=createWeddingRecording(ctx,schedule(state),{track:'custom',clip:{buffer,start:0,end:buffer.duration}});
 }
 return record({canvas,seconds:duration(state),paint:t=>render(c,t,state),audio,progress});
}
