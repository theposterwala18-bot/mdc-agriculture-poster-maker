import {styles} from "./wedding-collection.js?v=11";
import {currentWeddingPrice,onWeddingPriceUpdate,refreshWeddingPrice} from "./wedding-live-price.js?v=1";
const url=new URL(location.href);
if(url.searchParams.get("service")==="wedding-video"){
 const type=document.getElementById("quoteType"),message=document.getElementById("quoteMessage"),intro=document.querySelector(".quote-intro");
 const key=url.searchParams.get("style"),style=Object.hasOwn(styles,key)?styles[key]:null;
 type.value="Wedding / Invitation";
 const title=intro.querySelector("h1"),descriptions=intro.querySelectorAll("p");
 descriptions[0].textContent="Request your finished wedding video. Preview and editing are free. Our team confirms the current price before you pay; no payment is collected on this form.";
 if(descriptions[1])descriptions[1].textContent="ਵੀਡੀਓ ਦੀ ਝਲਕ ਮੁਫ਼ਤ ਹੈ। ਇਸ ਫਾਰਮ ’ਤੇ ਭੁਗਤਾਨ ਨਹੀਂ ਹੁੰਦਾ।";
 const format=p=>"HD Wedding Video Invitation"+(p?" ("+p+")":"")+(style?"\nPreferred design: "+style.title:"")+"\n";
 let supplied="";
 const update=()=>{
  const price=currentWeddingPrice();
  title.textContent="Request an HD Wedding Invitation"+(price?" • "+price:"");
  if(!message.value||message.value===supplied){supplied=format(price);message.value=supplied;}
 };
 onWeddingPriceUpdate(update);update();void refreshWeddingPrice();
}
