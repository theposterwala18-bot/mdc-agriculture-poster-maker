let ctx,cache,preview;
const fade=(x,s)=>Math.max(0,Math.min(1,x/s));
export async function openWeddingAudio(){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)throw Error("Sound is unavailable in this browser. Turn Sound off and continue.");
 ctx??=new Audio();
 if(ctx.state!=="running"){
  let timer;
  try{
   const active=ctx.resume();
   await Promise.race([active,new Promise((_,reject)=>timer=setTimeout(()=>reject(Error("Sound was blocked. Tap Play or Prepare video again, or turn Sound off.")),2200))]);
  }finally{clearTimeout(timer);}
 }
 return ctx;
}
export function clipRange(start,end,length,capacity){
 const hi=Math.max(0,Math.min(length,Number(end)||0));
 const lo=Math.max(0,Math.min(hi,Number(start)||0));
 return {start:lo,duration:Math.max(0,Math.min(hi-lo,capacity))};
}
export function customScore(ctx,clip,total){
 const chosen=clipRange(clip.start,clip.end,clip.buffer.duration,total);
 if(chosen.duration<.1)throw Error("Choose at least 0.1 seconds of audio.");
 const sr=clip.buffer.sampleRate, n=Math.ceil(sr*total), offset=Math.floor(chosen.start*sr);
 const buf=ctx.createBuffer(Math.min(2,clip.buffer.numberOfChannels),n,sr);
 const frames=Math.floor(chosen.duration*sr);
 for(let ch=0;ch<buf.numberOfChannels;ch++){
  const src=clip.buffer.getChannelData(ch),dest=buf.getChannelData(ch);
  for(let i=0;i<frames&&i+offset<src.length;i++){
   dest[i]=src[i+offset]*.82*fade(i/sr,.085)*fade((frames-i)/sr,.32);
  }
 }
 return buf;
}
function source(ctx,chapters,destination,offset=0,choice){
 const key=JSON.stringify([chapters,choice.track,choice.clip?.start,choice.clip?.end]);
 if(!choice?.clip)throw Error("Choose a sound file from your phone first.");
 if(cache?.ctx!==ctx||cache?.key!==key||cache?.input!==choice.clip?.buffer){
  const buf=customScore(ctx,choice.clip,chapters.reduce((a,b)=>a+b.d,0));
  cache={ctx,key,buf,input:choice.clip.buffer};
 }
 const node=ctx.createBufferSource();node.buffer=cache.buf;node.connect(destination);
 const start=()=>node.start(0,Math.min(Math.max(0,offset),node.buffer.duration-.005));
 const stop=()=>{try{node.stop();}catch{}try{node.disconnect();}catch{}};
 return {start,stop};
}
export function startWeddingPreview(ctx,chapters,offset,choice){
 stopWeddingPreview();preview=source(ctx,chapters,ctx.destination,offset,choice);preview.start();
}
export function stopWeddingPreview(){preview?.stop();preview=null;}
export function createWeddingRecording(ctx,chapters,choice){
 const dest=ctx.createMediaStreamDestination(),a=source(ctx,chapters,dest,0,choice);
 return {tracks:dest.stream.getAudioTracks(),start:a.start,close:()=>{a.stop();dest.stream.getTracks().forEach(t=>t.stop());try{dest.disconnect()}catch{}}};
}

export function clearWeddingSoundCache(){cache=null;}
