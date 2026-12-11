const origin="https://theposterwala.in";
const ownerSession="https://the-poster-wala-payment-api.theposterwala18.workers.dev/auth/session";
const initial=14900, min=100, max=1000000;
const okPrice=n=>Number.isInteger(n)&&n>=min&&n<=max;
const okRev=n=>Number.isSafeInteger(n)&&n>=0;
const comparable=(n,k)=>n===k;
function headers(req) {
 const h={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Vary":"Origin"};
 if(req.headers.get("Origin")===origin)Object.assign(h,{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Authorization, Content-Type","Access-Control-Max-Age":"600"});
 return h;
}
const res=(req,data,status=200)=>new Response(JSON.stringify(data),{status,headers:headers(req)});
async function get(db){
 const r=await db.prepare("SELECT amount_paise, revision FROM wedding_video_quote_price WHERE singleton = 1").first();
 return r?{amountPaise:Number(r.amount_paise),revision:Number(r.revision)}:{amountPaise:initial,revision:0};
}
const priceBody=(r)=>({success:true,...r,currency:"INR",previewFree:true,checkoutEnabled:false});
async function checkOwner(req){
 const authorization=req.headers.get("Authorization")||"";
 if(!/^Bearer [A-Za-z0-9._-]{80,4500}$/.test(authorization))return 401;
 const upstream=await fetch(ownerSession,{method:"POST",redirect:"error",headers:{Origin:origin,Authorization:authorization,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(5500)});
 if(!upstream.ok)return upstream.status===401||upstream.status===403?upstream.status:503;
 const v=await upstream.json();
 return v?.success===true&&v.isOwner===true?200:403;
}
async function bodySmall(req){
 if(!/^application\/json(?:;|$)/i.test(req.headers.get("Content-Type")||""))return null;
 const rd=req.body?.getReader();if(!rd)return null;
 let n=0,raw="";const dec=new TextDecoder();
 for(;;){const x=await rd.read();if(x.done)break;n+=x.value.byteLength;if(n>420){await rd.cancel();return null;}raw+=dec.decode(x.value,{stream:true});}
 try{return JSON.parse(raw+dec.decode());}catch{return null;}
}
export default {
 async fetch(req,env){
  const p=new URL(req.url).pathname;
  if(req.method==="OPTIONS"&&(p==="/price"||p==="/owner/price")){
   if(req.headers.get("Origin")!==origin)return res(req,{success:false},403);
   return new Response(null,{status:204,headers:headers(req)});
  }
  try{
   if(req.method==="GET"&&p==="/price")return res(req,priceBody(await get(env.QUOTE_DB)));
   if(req.method==="POST"&&p==="/owner/price"){
    if(req.headers.get("Origin")!==origin)return res(req,{success:false,error:"Origin not allowed."},403);
    const owner=await checkOwner(req);
    if(owner!==200)return res(req,{success:false,error:owner===503?"Owner verification unavailable. Try again without changing the price.":"Verified owner required."},owner);
    const b=await bodySmall(req);
    if(!okPrice(b?.amountPaise)||!okRev(b?.expectedRevision))return res(req,{success:false,error:"Enter a price between ₹1 and ₹10,000 with up to 2 decimals."},400);
    const old=await get(env.QUOTE_DB);
    if(!comparable(old.revision,b.expectedRevision))return res(req,{success:false,error:"Price changed in another tab. Reload the current price before saving."},409);
    if(old.amountPaise===b.amountPaise)return res(req,priceBody(old));
    const update=await env.QUOTE_DB.prepare("UPDATE wedding_video_quote_price SET amount_paise=?, revision=revision+1, last_changed_at=CURRENT_TIMESTAMP WHERE singleton=1 AND revision=?").bind(b.amountPaise,b.expectedRevision).run();
    if(update.meta?.changes!==1)return res(req,{success:false,error:"Price changed in another tab. Reload the current price before saving."},409);
    return res(req,priceBody({amountPaise:b.amountPaise,revision:b.expectedRevision+1}));
   }
   return res(req,{success:false,error:"Not found."},404);
  }catch{return res(req,{success:false,error:"Wedding video price service is temporarily unavailable."},503);}
 }
};
