import {preflight,exportMP4} from './wedding-device-media.js?v=2';
const API='https://tpw-wedding-owner-live-pilot.theposterwala18.workers.dev/wedding/customer';
const ONE_HOUR=3600000, DRAFT_LIFETIME=86400000;
const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(n/100);
const deadline=(work,message,ms=15000)=>{
 let t;
 return Promise.race([work,new Promise((_,reject)=>{t=setTimeout(()=>reject(Error(message)),ms);})]).finally(()=>clearTimeout(t));
};
function saved(uid,update){
 return new Promise((resolve,reject)=>{
  let db,tx,finished=false,value;
  const end=(e)=>{if(finished)return;finished=true;clearTimeout(timer);db?.close();e?reject(e):resolve(value);};
  const timer=setTimeout(()=>{try{tx?.abort();}catch{}end(Error('Browser storage is busy. Close other Wedding Studio tabs and retry here.'));},8000);
  const req=indexedDB.open('tpw-wedding-customer-live-v1',1);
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

const safePrice=q=>q?.success===true&&q.mode==='live'&&q.currency==='INR'&&Number.isSafeInteger(q.amountPaise)&&q.amountPaise>=100&&q.amountPaise<=1000000&&Number.isSafeInteger(q.revision)&&q.revision>=0;
const validOrder=(r,record)=>safePrice(r)&&r.job===record.job&&r.amountPaise===record.amountPaise&&r.revision===record.revision&&
 /^order_[A-Za-z0-9]+$/.test(r.orderId??'')&&/^rzp_live_[A-Za-z0-9]+$/.test(r.keyId??'')&&
 (r.paid===false||(r.paid===true&&/^[a-f0-9-]{36}$/i.test(r.entitlement??'')));
async function call(endpoint,body,auth){
 const headers={'Content-Type':'application/json'};
 if(auth){const token=await deadline(auth.getIdToken(),'Google sign-in timed out.');if(!token)throw Error('Sign in with Google to continue.');headers.Authorization='Bearer '+token;}
 const r=await fetch(API+'/'+endpoint,{method:'POST',headers,cache:'no-store',body:JSON.stringify(body??{}),signal:AbortSignal.timeout(18000)});
 const x=await r.json().catch(()=>null);
 if(!r.ok||!x?.success)throw Object.assign(Error(x?.error||'Could not reach Wedding checkout. If you paid, do not pay again.'),{status:r.status});
 return x;
}
function checkout(order){
 return new Promise((resolve,reject)=>{
  const modal=new window.Razorpay({key:order.keyId,order_id:order.orderId,amount:order.amountPaise,currency:'INR',
   name:'The Poster Wala',description:'Wedding HD Video',handler:()=>resolve(),
   modal:{ondismiss:()=>reject(Error('Checkout closed. Tap Check payment to check the same order.'))}});
  modal.open();
 });
}
export function verifiedWeddingOwner(session,user){
 return session?.success===true&&session.isOwner===true&&!!user?.uid&&session.user?.uid===user.uid;
}
export async function attachWeddingLive({isReviewed,snapshot,render,schedule,duration,fonts,loadArt,stop}){
 const q=s=>[...document.querySelectorAll(s)],wrap=q('[data-wedding-live]'),btn=q('[data-wedding-live-buy]'),
   resume=q('[data-wedding-live-resume]'),save=q('[data-wedding-live-save]'),logs=q('[data-wedding-live-status]'),bars=q('[data-wedding-live-progress]');
 if(!wrap.length)return;
 const say=s=>logs.forEach(n=>{n.textContent=s;});
 let price,auth,busy=false,url=null,timer=null,authWork;
 // Closed server configuration must not show any payment controls to visitors.
 try {price=await call('quote');if(!safePrice(price))return;}catch{return;}
 wrap.forEach(e=>e.hidden=false);
 q('[data-wedding-sales-en]').forEach(e=>e.textContent='Personalise your invitation and preview it free. Pay only when you download the HD MP4.');
 q('[data-wedding-sales-pa]').forEach(e=>e.textContent='ਆਪਣੀ ਵੀਡੀਓ ਦੀ ਝਲਕ ਮੁਫ਼ਤ ਵੇਖੋ। HD ਵੀਡੀਓ ਡਾਊਨਲੋਡ ਕਰਨ ਵੇਲੇ ਹੀ ਭੁਗਤਾਨ ਕਰੋ।');
 function label(){
  const free=verifiedWeddingOwner(auth?.getServerSession(),auth?.getCurrentUser());
  btn.forEach(n=>n.textContent=free?'Download HD Video · Free for Owner':'Download HD Video · '+money(price.amountPaise));
  resume.forEach(n=>n.hidden=free);
  q('[data-wedding-live-resume-help]').forEach(n=>n.hidden=free);
 }
 label();
 const reset=()=>{clearTimeout(timer);if(url)URL.revokeObjectURL(url);url=null;save.forEach(a=>{a.hidden=true;a.removeAttribute('href');});bars.forEach(b=>b.hidden=true);};
 function ensureAuth(){
  if(!authWork)authWork=import('./auth.js?v=5.6.6').then(async()=>{auth=window.ThePosterWalaAuth;if(!auth)throw Error('Google Login could not load.');await deadline(auth.ready,'Wait for Google Login and try again.');label();return auth;}).catch(e=>{authWork=null;throw e;});
  return authWork;
 }
 // Warm auth before a click so Google can open on a normal user gesture in Safari.
 ensureAuth().catch(()=>{});
 window.addEventListener('tpw-auth-changed',()=>{reset();say('');label();});
 window.addEventListener('tpw-server-session',()=>label());
 window.addEventListener('pagehide',reset);
 const state=(n)=>{bars.forEach(b=>{b.hidden=false;b.value=n;});say('Preparing your HD video… '+n+'%');};
 function give(record,uid,ownerFree=false){
  reset();url=URL.createObjectURL(record.file);
  save.forEach(a=>{a.href=url;a.hidden=false;a.download='The-Poster-Wala-Wedding.mp4';});
  save[0]?.click();
  timer=setTimeout(()=>{
   reset();
   if(!ownerFree)saved(uid,o=>{if(!o||o.job!==record.job||o.fileUntil>Date.now())return o??null;const {file,...rest}=o;return rest;}).catch(()=>{});
   say('The one-hour Save MP4 link ended. A copy already saved to your phone or PC is unchanged.');
  },Math.max(0,record.fileUntil-Date.now()));
  say('100% · Your video is ready. Tap Save MP4 if it did not save automatically.');
 }
 async function action(resumeOnly){
  if(busy)return;
  if(!auth){say('Getting Google Login ready. Tap again in a moment.');ensureAuth().catch(e=>say(e.message));return;}
  if(!auth.getCurrentUser()){auth.signIn();say('Sign in with Google, then tap Download HD Video.');return;}
  const uid=auth.getCurrentUser().uid,same=()=>auth.getCurrentUser()?.uid===uid;
  busy=true;[...btn,...resume].forEach(x=>x.disabled=true);reset();say('Checking your Wedding order…');
  try{
   let session=auth.getServerSession();
   if(!session)session=await deadline(auth.syncServerSession(),'Google verification timed out. No payment was requested.');
   if(!same())return;
   if(session?.success!==true||session.user?.uid!==uid)throw Error('Could not verify this Google account. No payment was requested.');
   if(verifiedWeddingOwner(session,auth.getCurrentUser())){
    if(!isReviewed())throw Error('Play your personalised preview first.');
    stop();say('Preparing your free Owner download…');
    const draft=await deadline(snapshot(),'Could not prepare this preview. No payment was requested.');
    await deadline(preflight(draft.state.sound,draft.choice),'MP4 is not available in this browser. No payment was requested.');
    delete draft.choice;
    if(!same())return;
    state(0);await fonts;await loadArt(draft.state.style);
    const file=await exportMP4(draft,{render,schedule,duration,progress:n=>{if(same())state(n);}});
    if(!same())return;
    if(!verifiedWeddingOwner(auth.getServerSession(),auth.getCurrentUser()))throw Error('Owner access could not be verified. No payment was requested.');
    if(!(file instanceof Blob)||file.type!=='video/mp4'||file.size<1024)throw Error('The MP4 could not be saved. No payment was requested.');
    give({file,fileUntil:Date.now()+ONE_HOUR},uid,true);
    return;
   }
   let record=await saved(uid,o=>{
    if(!o)return null;
    if(Date.now()>=o.draftUntil){const {draft,file,...rest}=o;return rest;}
    if(o.file&&Date.now()>=o.fileUntil){const {file,...rest}=o;return rest;}
    return o;
   });
   if(!same())return;
   if(record?.file&&record.fileUntil>Date.now()){give(record,uid);return;}
   if(record&&!record.draft)throw Error('This saved draft expired. If you paid, contact support with your receipt. Do not pay again.');
   if(resumeOnly&&!record)throw Error('No saved Wedding order in this browser. If you paid, contact support with your receipt.');
   if(!record){
    if(!isReviewed())throw Error('Play your personalised preview first.');
    stop(); const draft=await deadline(snapshot(),'Could not save the preview.');
    await deadline(preflight(draft.state.sound,draft.choice),'This browser could not prepare the MP4. No payment was requested.');
    delete draft.choice;
    const n={job:crypto.randomUUID(),hash:await draftHash(draft),draft,amountPaise:price.amountPaise,revision:price.revision,draftUntil:Date.now()+DRAFT_LIFETIME};
    record=await saved(uid,o=>o??n);
   }
   const args={job:record.job,draftHash:record.hash,expectedAmountPaise:record.amountPaise,expectedRevision:record.revision};
   const route=resumeOnly||record.opened?'resume':'order';
   let order;
   try{order=await call(route,args,auth);}catch(e){
    if(route==='order'&&e.status===409&&e.message.includes('price changed')){
     const fresh=await call('quote');if(safePrice(fresh)){
      price=fresh;label();await saved(uid,o=>o?.job===record.job&&!o.opened?{...o,amountPaise:price.amountPaise,revision:price.revision}:o??null);
      throw Error('Price updated to '+money(price.amountPaise)+'. Review it and tap Download again if you agree.');
     }
    }
    throw e;
   }
   if(!same())return;
   if(!validOrder(order,record))throw Error('Unable to verify your order. Do not pay again.');
   if(!order.paid){
    if(resumeOnly){say('No completed payment is confirmed for this order. If money was deducted, do not pay again; check this same order later or contact support.');return;}
    if(record.opened&&!record.closed){say('You already opened payment for this order. Tap Check payment. If you were charged, do not pay again.');return;}
    await loadCheckout();if(!same())return;
    await saved(uid,o=>o?.job===record.job?{...o,opened:true,closed:false}:o??null);
    try{await checkout(order);}catch(e){
     await saved(uid,o=>o?.job===record.job?{...o,closed:true}:o??null);throw e;
    }
    if(!same())return;
    say('Confirming your payment…');
    order=await call('resume',args,auth);
   }
   if(!validOrder(order,record)||!order.paid||!same())throw Error('Payment has not been confirmed yet. Tap Check payment; do not pay again if money was deducted.');
   stop();state(0);await fonts;await loadArt(record.draft.state.style);
   const file=await exportMP4(record.draft,{render,schedule,duration,progress:n=>{if(same())state(n);}});
   if(!same())return;
   if(!(file instanceof Blob)||file.type!=='video/mp4'||file.size<1024)throw Error('Could not save the video. Tap Check payment to retry the same download without paying again.');
   const next=await saved(uid,o=>o?.job===record.job?{...o,file,fileUntil:Date.now()+ONE_HOUR}:o??null);
   if(next?.file&&same())give(next,uid);
  }catch(e){if(same())say(e.message||'Could not finish. If you paid, do not pay again.');}
  finally{busy=false;[...btn,...resume].forEach(n=>n.disabled=false);}
 }
 btn.forEach(n=>n.onclick=()=>action(false));resume.forEach(n=>n.onclick=()=>action(true));
}
