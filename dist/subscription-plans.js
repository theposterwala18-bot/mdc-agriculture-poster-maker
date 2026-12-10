const API="https://the-poster-wala-payment-api.theposterwala18.workers.dev";
const modal=document.getElementById("plansModal");
const list=document.getElementById("plansList");
const status=document.getElementById("plansStatus");
const money=paise=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(paise)/100);
const homeFreeMessage=document.getElementById("homeFreeMessage");
const homePlanOffer=document.getElementById("homePlanOffer");
const homePosterPrice=document.getElementById("homePosterPrice");

const freeMessages=[
  "Create & download 1 poster PNG FREE every day.",
  "ਹਰ ਰੋਜ਼ 1 ਪੋਸਟਰ PNG ਮੁਫ਼ਤ ਬਣਾਓ ਅਤੇ ਡਾਊਨਲੋਡ ਕਰੋ।",
  "हर दिन 1 पोस्टर PNG मुफ़्त बनाएं और डाउनलोड करें।"
];
let publicConfigPromise;
let freeMessageIndex=0;

function checkoutScript(){return new Promise((resolve,reject)=>{if(window.Razorpay)return resolve();const script=document.createElement("script");script.src="https://checkout.razorpay.com/v1/checkout.js";script.onload=resolve;script.onerror=()=>reject(new Error("Payment window load ਨਹੀਂ ਹੋਈ"));document.head.append(script);});}
function activeAmount(plan){const offer=plan.offer_price_paise!=null&&(!plan.offer_ends_at||new Date(plan.offer_ends_at)>new Date());return Number(offer?plan.offer_price_paise:plan.price_paise);}
async function api(path,body,auth=false){const headers={"Content-Type":"application/json"};if(auth){const token=await window.ThePosterWalaAuth?.getIdToken();if(!token)throw new Error("ਪਹਿਲਾਂ Google Login ਕਰੋ।");headers.Authorization="Bearer "+token;}const response=await fetch(API+path,{method:"POST",headers,body:JSON.stringify(body||{})});const data=await response.json().catch(()=>null);if(!response.ok||!data?.success)throw new Error(data?.error||"Request complete ਨਹੀਂ ਹੋਈ");return data;}
function loadPublicConfig(){if(!publicConfigPromise)publicConfigPromise=api("/public/config",{}).catch(error=>{publicConfigPromise=null;throw error;});return publicConfigPromise;}
function planCards(plans,enabled=true){return plans.map(plan=>`<article class="plan-card"><h3>${plan.display_name}</h3><strong>${money(activeAmount(plan))}</strong>${plan.offer_price_paise!=null?`<del>${money(plan.price_paise)}</del>`:""}<p>${plan.duration_days} days • ${plan.download_limit==null?"Unlimited downloads":plan.download_limit+" downloads"}</p><button type="button" data-plan="${plan.id}"${enabled?"":" disabled"}>${enabled?"Choose Plan":"Service reconnect required"}</button></article>`).join("");}
async function loadPlans(){try{const data=await loadPublicConfig();list.innerHTML=data.plans?.length?planCards(data.plans.filter(p=>Number(p.is_enabled)!==0)):"<p>ਕੋਈ plan active ਨਹੀਂ ਹੈ।</p>";status.textContent="";status.className="plans-status";}catch(_error){list.textContent="ਮੌਜੂਦਾ ਕੀਮਤ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀ। ਕੁਝ ਸਮੇਂ ਬਾਅਦ Retry ਕਰੋ।";status.textContent="Plan service connect ਨਹੀਂ ਹੋਈ। Page refresh ਕਰਕੇ ਦੁਬਾਰਾ try ਕਰੋ।";status.className="plans-status error";}}
function showFreeMessage(){if(!homeFreeMessage)return;homeFreeMessage.classList.add("is-changing");window.setTimeout(()=>{homeFreeMessage.textContent=freeMessages[freeMessageIndex];homeFreeMessage.lang=["en","pa","hi"][freeMessageIndex];homeFreeMessage.classList.remove("is-changing");freeMessageIndex=(freeMessageIndex+1)%freeMessages.length;},180);}
function posterPriceFromConfig(data){
  const direct=Number(data?.settings?.defaultPricePaise??data?.settings?.default_price_paise??data?.defaultPricePaise??data?.default_price_paise);
  if(Number.isFinite(direct)&&direct>0)return direct;
  const prices=(data?.modules||[]).filter(m=>Number(m.is_enabled)!==0&&Number(m.is_free)!==1).map(m=>{
    const offer=m.offer_price_paise==null?null:Number(m.offer_price_paise);
    const price=Number(m.price_paise);
    return Number.isFinite(offer)&&offer>0?offer:price;
  }).filter(v=>Number.isFinite(v)&&v>0);
  return prices.length?Math.min(...prices):null;
}
function showPosterPrice(data){
  if(!homePosterPrice)return;
  const value=posterPriceFromConfig(data);
  homePosterPrice.textContent=value===null?"ਮੌਜੂਦਾ ਕੀਮਤ ਉਪਲਬਧ ਨਹੀਂ":money(value);
  homePosterPrice.setAttribute("aria-busy","false");
}
function showPlanOffers(plans){
  if(!homePlanOffer)return;
  homePlanOffer.replaceChildren();
  for(const plan of plans.slice(0,3)){
    const amount=activeAmount(plan);
    if(!Number.isFinite(amount)||amount<=0)continue;
    const row=document.createElement("div");row.className="home-plan-offer";
    const title=document.createElement("strong");title.textContent=plan.short_name||plan.display_name.replace(/ Unlimited$/i,"");
    const value=document.createElement("b");value.textContent=money(amount);
    row.append(title,value);homePlanOffer.append(row);
  }
  if(!homePlanOffer.childElementCount)homePlanOffer.textContent="ਮੌਜੂਦਾ Plans ਉਪਲਬਧ ਨਹੀਂ ਹਨ।";
  homePlanOffer.setAttribute("aria-busy","false");
}
async function startHomeOffers(){
  if(!homeFreeMessage||!homePlanOffer)return;
  showFreeMessage();window.setInterval(showFreeMessage,3600);
  homePlanOffer.setAttribute("aria-busy","true");
  try{
    const data=await loadPublicConfig();
    showPosterPrice(data);
    const plans=(data.plans||[]).filter(p=>Number(p.is_enabled)!==0);
    showPlanOffers(plans);
  }catch(_error){
    homePosterPrice.textContent="ਕੀਮਤ ਹਾਲੇ ਉਪਲਬਧ ਨਹੀਂ";
    homePosterPrice.setAttribute("aria-busy","false");
    homePlanOffer.textContent="Plans ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੇ — ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ।";
    homePlanOffer.setAttribute("aria-busy","false");
  }
}
function openPlans(){modal.classList.add("open");modal.setAttribute("aria-hidden","false");loadPlans();}
async function buyPlan(planId){status.textContent="Payment ਤਿਆਰ ਹੋ ਰਹੀ ਹੈ…";try{const auth=window.ThePosterWalaAuth;if(!auth)throw new Error("Login service ready ਨਹੀਂ ਹੈ");let user=auth.getCurrentUser();if(!user){await auth.signIn();user=auth.getCurrentUser();if(!user)throw new Error("Google Login ਪੂਰਾ ਕਰਕੇ Plan ਦੁਬਾਰਾ ਚੁਣੋ।");}const order=await api("/subscription/create-order",{planId},true);await checkoutScript();const checkout=new window.Razorpay({key:order.keyId,amount:order.amount,currency:order.currency,name:order.businessName,description:order.description,order_id:order.orderId,prefill:{name:user.displayName||"",email:user.email||""},theme:{color:"#0c5a41"},handler:async payment=>{status.textContent="Payment verify ਹੋ ਰਹੀ ਹੈ…";try{await api("/subscription/verify-payment",payment,true);status.textContent="✓ Plan active ਹੋ ਗਿਆ";status.className="plans-status success";}catch(error){status.textContent=error.message;status.className="plans-status error";}}});checkout.open();status.textContent="";}catch(error){status.textContent=error.message;status.className="plans-status error";}}
document.getElementById("plansButton")?.addEventListener("click",openPlans);
document.getElementById("homeOfferPlansButton")?.addEventListener("click",openPlans);
document.getElementById("plansClose")?.addEventListener("click",()=>{modal.classList.remove("open");modal.setAttribute("aria-hidden","true");});
list?.addEventListener("click",event=>{const button=event.target.closest("[data-plan]");if(button)buyPlan(Number(button.dataset.plan));});
startHomeOffers();
