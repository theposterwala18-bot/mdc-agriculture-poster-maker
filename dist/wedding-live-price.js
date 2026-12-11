export const weddingPriceAPI="https://the-poster-wala-wedding-price.theposterwala18.workers.dev";
const format=new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",minimumFractionDigits:0,maximumFractionDigits:2});
export const weddingMoney=n=>format.format(n/100);
export async function priceRequest(path="/price",params={}){
 const r=await fetch(weddingPriceAPI+path,{...params,cache:"no-store",signal:AbortSignal.timeout(6500)});
 const j=await r.json().catch(()=>null);
 if(!r.ok||!j?.success||!Number.isInteger(j.amountPaise)||j.amountPaise<100||j.currency!=="INR"||!Number.isSafeInteger(j.revision)){
  throw Object.assign(new Error(j?.error||"Could not verify the current Wedding HD price."),{status:r.status});
 }
 return j;
}
let amount=null, checkedAt=0, job=null;
const listeners=new Set();
export function currentWeddingPrice(){return amount===null?null:weddingMoney(amount);}
export function onWeddingPriceUpdate(fn){listeners.add(fn);return ()=>listeners.delete(fn);}
function print(){
 for(const e of document.querySelectorAll("[data-wedding-price]"))e.textContent=currentWeddingPrice()??"Confirm price";
 for(const fn of listeners)fn();
}
export function refreshWeddingPrice(force=false){
 if(job)return job;
 if(!force&&checkedAt&&Date.now()-checkedAt<30000)return Promise.resolve(currentWeddingPrice());
 job=priceRequest().then(x=>{amount=x.amountPaise;checkedAt=Date.now();return currentWeddingPrice();}).catch(()=>{amount=null;checkedAt=0;return null;}).finally(()=>{job=null;print();});
 return job;
}
if(typeof document!=="undefined"){
 void refreshWeddingPrice();
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)void refreshWeddingPrice();});
}
