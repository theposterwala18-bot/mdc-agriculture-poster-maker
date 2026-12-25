import {preflight,exportMP4} from './wedding-device-media.js?v=2';
const API='https://tpw-wedding-customer-acceptance.theposterwala18.workers.dev';
const WINDOW=3600000, DRAFT_LIFETIME=86400000, PRICE=14900;
const deadline=(work,message,ms=15000)=>{
 let t;
 return Promise.race([work,new Promise((_,reject)=>{t=setTimeout(()=>reject(Error(message)),ms);})]).finally(()=>clearTimeout(t));
};
function saved(uid,update){
 return new Promise((resolve,reject)=>{
  let db,tx,finished=false,value;
  const end=(e)=>{if(finished)return;finished=true;clearTimeout(timer);db?.close();e?reject(e):resolve(value);};
  const timer=setTimeout(()=>{try{tx?.abort();}catch{}end(Error('Browser storage is busy. Close other Wedding Studio tabs and retry here.'));},8000);
  const req=indexedDB.open('tpw-wedding-customer-acceptance',1);
  req.onblocked=()=>end(Error('Close other Wedding Studio tabs to continue.'));
  req.onerror=()=>end(Error('Could not open this browser’s saved draft.'));
  req.onupgradeneeded=()=>req.result.createObjectStore('jobs');
  req.onsuccess=()=>{
   db=req.result;if(finished){db.close();return;}
   db.onversionchange=()=>db.close();
   tx=db.transaction('jobs',update?'readwrite':'readonly');const store=tx.objectStore('jobs'),item=store.get(uid);
   tx.onerror=tx.onabort=()=>end(Error('Could not save the draft. Do not pay again.'));
   tx.oncomplete=()=>end();
   item.onsuccess=()=>{
    value=item.result;
    if(update){value=update(value);if(value===null)store.delete(uid);else store.put(value,uid);}
   };
  };
 });
}
const hex=(b)=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
async function draftHash(draft){
 const parts=[JSON.stringify(draft.state)];
 for(const key of Object.keys(draft.photos).sort()){parts.push(key,hex(await crypto.subtle.digest('SHA-256',await draft.photos[key].arrayBuffer())));}
 if(draft.clip){parts.push(String(draft.clip.sampleRate));for(const c of draft.clip.channels)parts.push(hex(await crypto.subtle.digest('SHA-256',c)));}
 return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(parts))));
}
let checkoutLoader;
function loadCheckout(){
 if(window.Razorpay)return Promise.resolve();
 if(!checkoutLoader){
  let script;
  checkoutLoader=deadline(new Promise((ok,no)=>{
   script=document.createElement('script');script.src='https://checkout.razorpay.com/v1/checkout.js';
   script.onload=ok;script.onerror=()=>no(Error('Razorpay could not open. Resume this same order.'));
   document.head.append(script);
  }),'Razorpay did not load. Resume this same order.',12000).catch(e=>{script?.remove();checkoutLoader=null;throw e;});
 }
 return checkoutLoader;
}
function openTest(order){
 return new Promise((ok,no)=>{
  const p=new window.Razorpay({key:order.keyId,order_id:order.gatewayOrder,amount:PRICE,currency:'INR',
   name:'The Poster Wala | TEST MODE',description:'Wedding HD Video · ₹149 simulation · No real charge',
   handler:()=>ok(),modal:{ondismiss:()=>no(Error('Checkout closed. Use Download again to check the original test order.'))}});
  p.open();
 });
}
export async function attachWeddingCustomerAcceptance({deviceOnly=false,isReviewed,snapshot,render,schedule,duration,fonts,loadArt,stop}){
 const q=s=>[...document.querySelectorAll(s)];
 const entry=q('[data-wedding-owner-entry]'),gates=q('[data-wedding-owner-gate]'),buttons=q('[data-wedding-owner-export]'),notices=q('[data-wedding-owner-msg]'),links=q('[data-wedding-owner-file]'),bars=q('[data-wedding-owner-progress]');
 const say=(s)=>notices.forEach(n=>n.textContent=s);
 entry.forEach(e=>e.hidden=false);
 say(deviceOnly?'Private browser test · No payment collected.':'Private ₹149 TEST Mode. No real money will be charged.');
 q('[data-wedding-owner-login]').forEach(b=>b.disabled=true);
 await import('./auth.js?v=5.6.6');
 const auth=window.ThePosterWalaAuth;
 if(!auth)throw Error('Google sign-in did not load.');
 q('[data-wedding-owner-login]').forEach(b=>{b.disabled=false;b.textContent='Google sign-in for private test';b.onclick=()=>auth.signIn();});
 await deadline(auth.ready,'Google sign-in did not load.');
 let approved='',busy=false,url,expireTimer;
 const safeClear=()=>{clearTimeout(expireTimer);if(url)URL.revokeObjectURL(url);url=null;links.forEach(a=>{a.hidden=true;a.removeAttribute('href');});};
 const current=()=>auth.getCurrentUser()?.uid??'';
 function valid(x,job){
  return x?.success===true&&x.testMode===true&&x.amountPaise===PRICE&&x.currency==='INR'&&
   (!job||(x.job===job.job && /^rzp_test_[A-Za-z0-9]+$/.test(x.keyId??'') && /^order_[A-Za-z0-9]+$/.test(x.gatewayOrder??'') &&
    (x.paid===false || (x.paid===true&&/^[a-f0-9-]{36}$/i.test(x.entitlement??'')))));
 }
 async function call(op,body={}){
  const tok=await deadline(auth.getIdToken(),'Google sign-in timed out.');
  if(!tok)throw Error('Google sign-in required.');
  const r=await fetch(API+'/'+op,{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(18000)});
  const result=await r.json().catch(()=>null);
  if(!r.ok||!result?.success)throw Error(result?.error||'Cannot check the test order. Do not start a new one.');
  return result;
 }
 async function refresh(){
  approved='';safeClear();gates.forEach(n=>n.hidden=true);
  const uid=current();entry.forEach(n=>n.hidden=false);
  if(!uid){say('Use the agreed non-owner Google account. No real charge.');return;}
  say('Checking access to the private ₹149 test…');
  try{
   const access=await call(deviceOnly?'device-access':'quote');
   if(deviceOnly?access.deviceOnly!==true||access.charged!==false:!valid(access))throw Error('Private test access could not be confirmed.');
   if(uid!==current())return;
   approved=uid;entry.forEach(n=>n.hidden=true);gates.forEach(n=>n.hidden=false);
   say(deviceOnly?'Play your preview, then test the MP4 download. No payment.':'₹149 test only. Play your preview, then tap Download. No real charge.');
   if(deviceOnly)return;
   await saved(uid,old=>{
    if(!old)return null;
    if(Date.now()>=old.draftUntil){const {draft,file,...rest}=old;return rest;}
    if(old.file&&Date.now()>=old.fileUntil){const {file,...rest}=old;return rest;}
    return old;
   });
  }catch(e){if(uid===current())say(e.message);}
 }
 window.addEventListener('tpw-auth-changed',refresh);
 window.addEventListener('pagehide',safeClear);
 buttons.forEach(b=>{b.textContent=deviceOnly?'Download test MP4 · No payment':'Download HD Video · ₹149 Test Only';b.onclick=async()=>{
  if(busy)return;const uid=current();if(!uid||uid!==approved){say('Sign in with the agreed Google account again.');return;}
  const active=()=>uid===current()&&uid===approved;
  busy=true;buttons.forEach(x=>x.disabled=true);safeClear();bars.forEach(x=>x.hidden=true);
  const provide=(record)=>{
   if(!active())return;
   url=URL.createObjectURL(record.file);links.forEach(a=>{a.href=url;a.hidden=false;});
   links[0].download='The-Poster-Wala-Wedding-TEST.mp4';links[1].download=links[0].download;links[0].click();
   expireTimer=setTimeout(()=>{safeClear();if(!deviceOnly)saved(uid,old=>{if(!old||old.job!==record.job||old.fileUntil>Date.now())return old??null;const {file,...rest}=old;return rest;}).catch(()=>{});if(active())say('The one-hour Save MP4 link expired. Your saved copy is unchanged.');},Math.max(0,record.fileUntil-Date.now()));
   say('100% · Test video ready. Use Save MP4 if it did not download automatically.');
  };
  try{
   if(deviceOnly){
    if(!isReviewed())throw Error('Play your updated preview first.');
    say('Preparing a no-payment test of your preview…');
    stop();const draft=await deadline(snapshot(),'Preview could not be prepared.');
    await deadline(preflight(draft.state.sound,draft.choice),'This browser did not finish the MP4 compatibility check.');
    delete draft.choice;
    await fonts;await loadArt(draft.state.style);
    const paint=(c,t,s)=>{render(c,t,s);c.save();c.setTransform(c.canvas.width/720,0,0,c.canvas.height/1280,0,0);c.fillStyle='#251b29';c.fillRect(180,1194,360,40);c.fillStyle='#fff6e7';c.font='700 17px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('DEVICE TEST · NO PAYMENT',360,1214);c.restore();};
    const file=await exportMP4(draft,{render:paint,schedule,duration,progress:(n)=>{if(active()){bars.forEach(b=>{b.hidden=false;b.value=n;});say('Preparing test video… '+n+'%');}}});
    if(!active())return;
    if(!(file instanceof Blob)||file.type!=='video/mp4'||file.size<1024)throw Error('This browser did not create a playable MP4 file.');
    provide({file,fileUntil:Date.now()+WINDOW});
    return;
   }
   say('Checking this saved test draft…');
   let record=await saved(uid);
   if(record?.file&&record.fileUntil>Date.now()){provide(record);return;}
   if(record&&!record.draft)throw Error('This saved draft expired. Do not start a second test order.');
   if(!record){
    if(!isReviewed())throw Error('Play your updated preview first.');
    stop();const jobDraft=await deadline(snapshot(),'Preview could not be saved.');
    await deadline(preflight(jobDraft.state.sound,jobDraft.choice),'Video compatibility check timed out.');
    delete jobDraft.choice;
    const next={job:crypto.randomUUID(),hash:await draftHash(jobDraft),draft:jobDraft,draftUntil:Date.now()+DRAFT_LIFETIME};
    // A simultaneous second tab must use the first saved order, not create a new one.
    record=await saved(uid,old=>old??next);
   }
   if(!active())return;
   const post={job:record.job,draftHash:record.hash,expectedAmountPaise:PRICE};
   say('Checking the original ₹149 test order…');
   let order=await call('order',post);if(!valid(order,record)||!active())throw Error('The test order did not verify.');
   if(!order.paid){
    say('Opening Razorpay TEST Mode. Do not use real payment details.');
    await loadCheckout();if(!active())return;
    await openTest(order);
    say('Verifying the same test order with Razorpay…');
    order=await call('resume',post);
   }
   if(!valid(order,record)||!order.paid||!active())throw Error('Payment not yet confirmed. Retry this same draft without paying again.');
   const progress=(n)=>{if(active()){bars.forEach(b=>{b.hidden=false;b.value=n;});say('Preparing test video… '+n+'%');}};
   progress(0);await fonts;await loadArt(record.draft.state.style);
   const paint=(c,t,s)=>{
    render(c,t,s);c.save();c.setTransform(c.canvas.width/720,0,0,c.canvas.height/1280,0,0);
    c.fillStyle='#251b29';c.fillRect(180,1194,360,40);c.fillStyle='#fff6e7';c.font='700 17px sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillText('TEST MODE · THE POSTER WALA',360,1214);c.restore();
   };
   const file=await exportMP4(record.draft,{render:paint,schedule,duration,progress});
   if(!active())return;
   if(!(file instanceof Blob)||file.type!=='video/mp4'||file.size<1024)throw Error('MP4 did not render. You can retry the same order without paying.');
   record=await saved(uid,old=>old?.job===record.job?{...old,file,fileUntil:Date.now()+WINDOW}:old??null);
   if(record?.file)provide(record);
  }catch(e){if(active())say(e.message||'Test did not complete. Do not pay again.');}
  finally{busy=false;buttons.forEach(x=>x.disabled=false);}
 };});
 await refresh();
}
