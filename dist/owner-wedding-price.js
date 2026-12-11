import {priceRequest,weddingMoney} from "./wedding-live-price.js?v=1";
const $=id=>document.getElementById(id);
export function bindOwnerWeddingPrice(getIdToken){
 const form=$("weddingPriceForm"), input=$("weddingPrice"), btn=$("saveWeddingPrice"),status=$("weddingPriceStatus");
 let revision=null, live=null, working=false;
 const msg=(value,error=false)=>{status.textContent=value;status.classList.toggle("is-error",error);};
 const apply=x=>{
  revision=x.revision;live=x.amountPaise;input.value=String(x.amountPaise/100);
  $("currentWeddingPrice").textContent=weddingMoney(x.amountPaise);
 };
 async function load(){
  btn.disabled=input.disabled=true;
  try{apply(await priceRequest());msg("Loaded from the live quote price. No checkout or poster setting is changed here.");}
  catch(e){revision=null;msg(e.message,true);}
  finally{btn.disabled=input.disabled=working||revision===null;}
 }
 $("reloadWeddingPrice").onclick=()=>{if(!working)void load();};
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(working||revision===null)return;
  const v=input.value.trim();
  if(!/^\d{1,5}(?:\.\d{1,2})?$/.test(v)){msg("Enter ₹1 to ₹10,000, with up to two decimals.",true);return;}
  const paise=Math.round(Number(v)*100);
  if(paise<100||paise>1000000){msg("Enter ₹1 to ₹10,000, with up to two decimals.",true);return;}
  if(paise===live){msg("That is already the live Wedding HD price.");return;}
  working=true;input.disabled=btn.disabled=true;msg("Saving Wedding HD quote price…");
  try{
   const token=await getIdToken();
   if(!token)throw new Error("Sign in again with the owner Google account.");
   const p=await priceRequest("/owner/price",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({amountPaise:paise,expectedRevision:revision})});
   const checked=await priceRequest();apply(checked);
   if(checked.revision!==p.revision||checked.amountPaise!==p.amountPaise){msg("Another update arrived. Showing the latest saved price.",true);return;}
   msg("Saved and verified: "+weddingMoney(p.amountPaise)+" per HD video for new requests.");
  }catch(err){if(err.status===409)revision=null;msg(err.message,true);}
  finally{working=false;input.disabled=btn.disabled=revision===null;}
 });
 return load;
}
