import {styles,hdPrice} from "./wedding-collection.js?v=10";
const url=new URL(location.href);
if(url.searchParams.get("service")==="wedding-video"){
 const type=document.getElementById("quoteType"),message=document.getElementById("quoteMessage");
 type.value="Wedding / Invitation";
 const key=url.searchParams.get("style"),style=Object.hasOwn(styles,key)?styles[key]:null;
 const price=hdPrice(style);
 if(!message.value)message.value="HD Wedding Video Invitation ("+price+")"+(style?"\nPreferred design: "+style.title:"")+"\n";
 const intro=document.querySelector(".quote-intro");
 intro.querySelector("h1").textContent="Request an HD Wedding Invitation • "+price;
 intro.querySelector("p").textContent="Send your request. Our team will confirm your details before payment. No charge is taken here.";
 intro.querySelector("[lang=pa]").textContent="ਵੀਡੀਓ ਲਈ ਬੇਨਤੀ ਭੇਜੋ। ਇਸ ਫਾਰਮ ’ਤੇ ਭੁਗਤਾਨ ਨਹੀਂ ਹੁੰਦਾ।";
}
