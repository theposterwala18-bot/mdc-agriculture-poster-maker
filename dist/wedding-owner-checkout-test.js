import {openWeddingAudio} from './wedding-custom-audio.js?v=1';
import {preflight,exportMP4} from './wedding-device-media.js?v=2';

const sandbox=Object.freeze({mode:'test',key:/^rzp_test_[A-Za-z0-9]+$/,api:'https://tpw-wedding-razorpay-sandbox.theposterwala18.workers.dev/wedding/device/',db:'tpw-wedding-razorpay-test'});
const pilot=Object.freeze({mode:'owner-live-5',key:/^rzp_live_[A-Za-z0-9]+$/,api:'https://tpw-wedding-owner-live-pilot.theposterwala18.workers.dev/wedding/device/',db:'tpw-wedding-razorpay-owner-live'});
const AMOUNT=500;


function local(cfg,uid,data){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(cfg.db,1);
  let db,tx,done=false;
  const finish=(error,value)=>{
   if(done)return;done=true;clearTimeout(timer);if(db)db.close();
   error?reject(error):resolve(value);
  };
  const timer=setTimeout(()=>{
   if(tx)try{tx.abort();}catch{}
   finish(Error('Browser storage did not respond. Close other Wedding Video tabs, then try on this same browser.'));
  },8000);
  req.onblocked=()=>finish(Error('Another Wedding Video tab is blocking storage. Close that tab, then try again here.'));
  req.onupgradeneeded=()=>req.result.createObjectStore('orders');
  req.onerror=()=>finish(Error('This browser could not save the test draft.'));
  req.onsuccess=()=>{
   db=req.result;if(done){db.close();return;}
   try{
    db.onversionchange=()=>db.close();
    tx=db.transaction('orders',data===undefined?'readonly':'readwrite');
    const store=tx.objectStore('orders'),item=data===undefined?store.get(uid):store.put(data,uid);
    tx.oncomplete=()=>finish(null,item.result);
    tx.onabort=tx.onerror=()=>finish(Error('This browser could not save the test draft.'));
   }catch(e){finish(e);}
  };
 });
}
function bounded(promise,label,ms=15000){
 let timer;
 return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(label)),ms);})]).finally(()=>clearTimeout(timer));
}
async function request(cfg,auth,op,body){
 const token=await bounded(auth.getIdToken(),'Google sign-in did not respond. Sign in again with the Owner account.');
 if(!token)throw Error('Sign in again as the site owner.');
 const r=await fetch(cfg.api+op,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(16000)});
 const x=await r.json().catch(()=>null);
 if(!r.ok||!x?.success)throw Error(x?.error||'The test server did not answer. Try the same order again.');
 return x;
}
let script;
async function popup(){
 if(!window.Razorpay){
  if(!script)script=new Promise((yes,no)=>{
   const x=document.createElement('script');x.src='https://checkout.razorpay.com/v1/checkout.js';
   const stop=setTimeout(()=>{x.remove();no(Error('Razorpay Test popup timed out.'));},12000);
   x.onload=()=>{clearTimeout(stop);yes();};x.onerror=()=>{clearTimeout(stop);x.remove();no(Error('Razorpay Test popup did not load.'));};
   document.head.append(x);
  }).catch(e=>{script=null;throw e;});
  await script;
 }
 if(!window.Razorpay)throw Error('Razorpay Test popup is not available.');
}
function payment(cfg,order,msg){
 if(order.mode!==cfg.mode||order.amount!==AMOUNT||order.currency!=='INR'||!cfg.key.test(order.keyId)||!/^order_[A-Za-z0-9_]+$/.test(order.gateway))throw Error('Unsafe test order was blocked.');
 return new Promise((yes,no)=>{
  const box=new window.Razorpay({key:order.keyId,order_id:order.gateway,amount:AMOUNT,currency:'INR',name:cfg===pilot?'The Poster Wala':'The Poster Wala · TEST ONLY',description:cfg===pilot?'Wedding HD Video · Owner pilot · Real ₹5':'Wedding HD Video · No real charge',handler:yes,modal:{ondismiss:()=>no(Error('Test checkout closed. No video was created. Tap Download HD Video to check the same order.'))}});
  box.on('payment.failed',()=>msg('Test payment failed. Close the popup to retry the same order.'));
  box.open();
 });
}
export function acceptedTestReceipt(receipt,job,livePilot=false){
 const cfg=livePilot?pilot:sandbox;
 return receipt?.paid===true&&receipt.id===job.id&&receipt.amount===AMOUNT&&receipt.currency==='INR'&&receipt.mode===cfg.mode&&cfg.key.test(receipt.keyId);
}
export function attachCheckoutSandbox({livePilot=false,auth,permitted,read,isReviewed,snapshot,render,schedule,duration,fonts,loadArt,stop,btn,bar,links,msg,clearResult}){
 const cfg=livePilot?pilot:sandbox;
 let busy=false,url=null,expiryTimer=null;
 function clear(){
  clearTimeout(expiryTimer);if(url)URL.revokeObjectURL(url);url=null;clearResult();
 }
 function progress(n){bar.forEach(b=>{b.hidden=false;b.value=n;});msg('Preparing your test video… '+n+'%');}
 function give(file,expires){
  clear();url=URL.createObjectURL(file);
  links.forEach(a=>{a.href=url;a.hidden=false;});
  links[0].click();
  expiryTimer=setTimeout(()=>{clear();msg('Test download window ended. The saved copy is unchanged.');},Math.max(0,expires-Date.now()));
 }
 function paint(c,t,s){
  render(c,t,s);c.save();c.setTransform(c.canvas.width/720,0,0,c.canvas.height/1280,0,0);
  c.fillStyle='#23182cdf';c.fillRect(185,1201,350,40);c.fillStyle='#ffe8c9';c.font='700 18px system-ui';
  c.textAlign='center';c.textBaseline='middle';c.fillText(livePilot?'OWNER LIVE PILOT · THE POSTER WALA':'RAZORPAY TEST · NO REAL CHARGE',360,1221);c.restore();
 }
 btn.forEach(b=>b.onclick=async()=>{
  if(busy)return;
  if(!permitted()){msg('Owner sign-in needs to be verified again. Reload and sign in with the Owner Google account.');return;}
  const uid=auth.getCurrentUser().uid;
  const stillOwner=()=>permitted()&&auth.getCurrentUser()?.uid===uid;
  const warm=read().sound?openWeddingAudio().catch(e=>e):null;
  busy=true;btn.forEach(x=>x.disabled=true);bar.forEach(x=>x.hidden=true);
  msg('Checking the test draft… No payment has been made by this click.');
  try{
   let job=await local(cfg,uid);
   if(job?.file&&job.expires>Date.now()){
    if(!stillOwner())return;
    give(job.file,job.expires);msg('Test MP4 is ready again. No new payment.');return;
   }
   if(job?.file)job=null;
   if(!job){
    if(!isReviewed())throw Error('Play your updated preview first.');
    stop();
    msg('Preparing your approved preview…');
    const shot=await bounded(snapshot(),'Your preview could not be prepared. Try the example preview without extra photos or audio.');
    msg('Checking MP4 support before opening Razorpay.');
    if(shot.state.sound){const audio=await bounded(warm,'Audio did not respond. Try the example preview with No sound.');if(audio instanceof Error)throw audio;}
    await bounded(preflight(shot.state.sound,shot.choice),'MP4 support check timed out. Try current Chrome or Edge on this PC.');
    msg('Checking the ₹5 test with the server…');
    delete shot.choice;
    const quote=await request(cfg,auth,'quote',{});
    if(quote.mode!==cfg.mode||quote.amount!==AMOUNT||quote.revision!==1||quote.currency!=='INR')throw Error('Unsafe test quote was blocked.');
    job={id:crypto.randomUUID(),shot};await local(cfg,uid,job);
   }
   if(!stillOwner())return;
   msg('Opening the existing test order or preparing the only ₹5 order…');
   const order=await request(cfg,auth,'order',{id:job.id,amount:AMOUNT,revision:1});
   if(order.id!==job.id||order.mode!==cfg.mode||!stillOwner())return;
   let proof;
   if(!order.paid){
    msg(livePilot?'Opening the real ₹5 owner checkout. Approve only if you want to pay ₹5.':'Opening ₹5 Razorpay Test Mode. No real charge.');
    await popup();
    if(!stillOwner())return;
    proof=await payment(cfg,order,msg);
   }
   const receipt=await request(cfg,auth,'confirm',{id:job.id,proof});
   if(!acceptedTestReceipt(receipt,job,livePilot)||!stillOwner())throw Error('Test payment was not confirmed. No video was rendered.');
   stop();progress(0);
   await fonts;await loadArt(job.shot.state.style);
   const file=await exportMP4(job.shot,{render:paint,schedule,duration,progress});
   if(!(file instanceof Blob)||file.type!=='video/mp4'||file.size<1024)throw Error('Test video could not be saved. Retry this order without paying again.');
   if(!stillOwner())return;
   const expires=Date.now()+3600000;
   await local(cfg,uid,{id:job.id,file,expires});
   if(!stillOwner())return;
   progress(100);give(file,expires);
   msg(livePilot?'100% · Video ready after the ₹5 live payment. If it did not save, tap Save MP4. Do not pay again.':'100% · Test video ready. If it did not save, tap Save MP4. No real payment was made.');
  }catch(e){if(stillOwner())msg(e.message||'Wedding test did not complete.');}
  finally{busy=false;btn.forEach(x=>x.disabled=false);}
 });
 window.addEventListener('tpw-auth-changed',clear);
 window.addEventListener('pagehide',clear);
}
