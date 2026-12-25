import {openWeddingAudio} from './wedding-custom-audio.js?v=1';
import {preflight,exportMP4} from './wedding-device-media.js?v=2';

export function isVerifiedWeddingOwner(session,user){
 return session?.success===true&&session.isOwner===true&&!!user?.uid&&session.user?.uid===user.uid;
}
export async function attachOwnerBrowserTest({sandbox=false,livePilot=false,read,isReviewed,snapshot,render,schedule,duration,fonts,loadArt,stop}){
 const q=s=>[...document.querySelectorAll(s)],show=q('[data-wedding-owner-entry]'),gate=q('[data-wedding-owner-gate]'),
 btn=q('[data-wedding-owner-export]'),log=q('[data-wedding-owner-msg]'),bar=q('[data-wedding-owner-progress]'),links=q('[data-wedding-owner-file]');
 const msg=s=>log.forEach(x=>x.textContent=s);
 let busy=false,result=null;
 await import('./auth.js');
 const auth=window.ThePosterWalaAuth;
 if(!auth)return;
 const sync=(s=auth.getServerSession())=>{
  const user=auth.getCurrentUser(),allowed=isVerifiedWeddingOwner(s,user);
  show.forEach(x=>x.hidden=!!user);gate.forEach(x=>x.hidden=!allowed);
  if(user&&s&&!allowed){show.forEach(x=>x.hidden=false);msg("This test is available to the verified site owner only.");}
  if(!allowed)clearResult();
 };
 const clearResult=()=>{if(result)URL.revokeObjectURL(result);result=null;links.forEach(x=>{x.hidden=true;x.removeAttribute('href');});};
 await auth.ready;sync();
 window.addEventListener('tpw-server-session',e=>sync(e.detail));
 window.addEventListener('tpw-auth-changed',()=>sync());
 if(auth.getCurrentUser()&&!auth.getServerSession())auth.syncServerSession().then(sync).catch(()=>msg("Could not verify owner access."));
 q('[data-wedding-owner-login]').forEach(b=>b.onclick=()=>auth.signIn());
 window.addEventListener('pagehide',clearResult);
 const permitted=()=>isVerifiedWeddingOwner(auth.getServerSession(),auth.getCurrentUser());
 if(sandbox||livePilot){
  btn.forEach(x=>{x.textContent=livePilot?"Download HD Video · REAL ₹5 Owner Test":"Download HD Video · Razorpay Test";x.disabled=true;});
  try{
   const m=await import('./wedding-owner-checkout-test.js?v=alpha-24');
   m.attachCheckoutSandbox({livePilot,auth,permitted,read,isReviewed,snapshot,render,schedule,duration,fonts,loadArt,stop,btn,bar,links,msg,clearResult});
   btn.forEach(x=>x.disabled=false);
  }catch{msg('Razorpay checkout did not load. No new payment was made.');}
  return;
 }
 const action=async()=>{
  if(busy||!permitted())return;
  if(!isReviewed()){msg("Play your updated preview first.");return;}
  const needsAudio=read().sound, warm=needsAudio?openWeddingAudio().catch(e=>e):null;
  busy=true;btn.forEach(x=>x.disabled=true);clearResult();bar.forEach(x=>x.hidden=true);
  try{
   if(warm){const sound=await warm;if(sound instanceof Error)throw sound;}
   stop();
   const shot=await snapshot();
   msg("Checking this device’s MP4 support. No payment.");
   await preflight(shot.state.sound,shot.choice);
   await fonts;await loadArt(shot.state.style);
   const progress=n=>{bar.forEach(b=>{b.hidden=false;b.value=n;});msg("Preparing your test video… "+n+"%");};
   const paint=(c,t,s)=>{
    render(c,t,s);
    c.save();c.setTransform(c.canvas.width/720,0,0,c.canvas.height/1280,0,0);
    c.fillStyle='#23182cdf';c.fillRect(185,1201,350,40);c.fillStyle='#ffe8c9';c.font='700 18px system-ui';
    c.textAlign='center';c.textBaseline='middle';c.fillText('OWNER TEST · THE POSTER WALA',360,1221);c.restore();
   };
   const mp4=await exportMP4(shot,{render:paint,schedule,duration,progress});
   if(!permitted())return;
   progress(100);result=URL.createObjectURL(mp4);
   links.forEach(a=>{a.href=result;a.hidden=false;});links[0].click();
   msg("100% · MP4 ready. If it did not save, tap Save MP4 and check Files. No payment was made.");
  }catch(e){msg(e.message||"This browser did not complete the MP4 test.");}
  finally{busy=false;btn.forEach(x=>x.disabled=false);}
 };
 btn.forEach(b=>b.onclick=action);
}
