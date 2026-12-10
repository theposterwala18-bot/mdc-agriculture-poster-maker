const api="https://the-poster-wala-payment-api.theposterwala18.workers.dev/welcome/status";
const storageKey="tpw-welcome-notice-v1";
const seenInPage=new Set();
let currentCheck=0,noticeUser=null;
function seen(uid){
  if(seenInPage.has(uid))return true;
  try{const ids=JSON.parse(localStorage.getItem(storageKey)||"[]");return Array.isArray(ids)&&ids.includes(uid);}
  catch{return false}
}
function remember(uid){
  seenInPage.add(uid);
  try{const ids=JSON.parse(localStorage.getItem(storageKey)||"[]");localStorage.setItem(storageKey,JSON.stringify([...(Array.isArray(ids)?ids:[]),uid].slice(-20)));}
  catch{}
}
function pop(uid){
  if(seen(uid))return;
  const css=new URL("./welcome-offer.css?v=1",import.meta.url).href;
  if(!Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(link=>link.href===css)){
    const link=document.createElement("link");link.rel="stylesheet";link.href=css;document.head.append(link);
  }
  const box=document.createElement("aside");box.className="tpw-welcome-toast";box.id="tpwWelcomeToast";
  const visual=document.createElement("span");visual.textContent="🎉";visual.setAttribute("aria-hidden","true");
  const copy=document.createElement("div");copy.setAttribute("role","status");
  const title=document.createElement("strong");title.textContent="Welcome! Your first poster PNG is free.";
  const body=document.createElement("span");body.textContent="Choose a template and download one PNG free. This offer is used once.";
  const pa=document.createElement("small");pa.lang="pa";pa.textContent="ਪਹਿਲਾ ਪੋਸਟਰ PNG ਇੱਕ ਵਾਰ ਮੁਫ਼ਤ।";
  const close=document.createElement("button");close.type="button";close.textContent="×";close.setAttribute("aria-label","Dismiss welcome message");
  close.addEventListener("click",()=>box.remove());
  copy.append(title,body,pa);box.append(visual,copy,close);document.body.append(box);
  noticeUser=uid;remember(uid);
}
async function update(){
  const i=++currentCheck,auth=window.ThePosterWalaAuth;
  const user=auth?.getCurrentUser?.();
  if(noticeUser!==user?.uid){document.getElementById("tpwWelcomeToast")?.remove();noticeUser=null;}
  if(!user)return;
  if(seen(user.uid))return;
  try{
    const token=await auth.getIdToken();
    if(!token||i!==currentCheck||auth.getCurrentUser()?.uid!==user.uid)return;
    const response=await fetch(api,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:"{}"});
    const data=await response.json();
    if(response.ok&&data?.eligible===true&&i===currentCheck&&auth.getCurrentUser()?.uid===user.uid)pop(user.uid);
  }catch{ /* Optional welcome notice must never affect login or downloads. */ }
}
window.addEventListener("tpw-auth-changed",update);
update();
