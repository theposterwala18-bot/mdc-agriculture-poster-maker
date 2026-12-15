// Wedding customer orders only. Separate bindings, database and explicit live flag.
// No production routing or credentials are part of this change.
const ORIGIN="https://theposterwala.in";
const AUTH="https://the-poster-wala-payment-api.theposterwala18.workers.dev/auth/session";
const GATEWAY="https://api.razorpay.com/v1";
const ID=/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
const HASH=/^[a-f\d]{64}$/;
const ORD=/^order_[A-Za-z0-9]+$/;
const PAY=/^pay_[A-Za-z0-9]+$/;
const H={"Cache-Control":"no-store","Content-Type":"application/json","Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"Authorization, Content-Type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin","X-Content-Type-Options":"nosniff"};
const ans=(status,v)=>new Response(JSON.stringify(v),{status,headers:H});
const err=(status,error)=>ans(status,{success:false,error});
const stripQuote=(x)=>({amountPaise:x.amount_paise,revision:x.price_revision,currency:"INR"});
const exactPrice=x=>x?.success===true&&x.currency==="INR"&&Number.isSafeInteger(x.amountPaise)&&x.amountPaise>=100&&x.amountPaise<=1000000&&Number.isSafeInteger(x.revision)&&x.revision>=0;
async function boundedBody(req){
 if(!/^application\/json(?:;|$)/i.test(req.headers.get("Content-Type")??"")||!req.body)return null;
 const reader=req.body.getReader(),d=new TextDecoder();let raw="",size=0;
 for(;;){const r=await reader.read();if(r.done)break;size+=r.value.byteLength;if(size>512){await reader.cancel();return null;}raw+=d.decode(r.value,{stream:true});}
 try{return JSON.parse(raw+d.decode());}catch{return null;}
}
export function capturedPayment(items,row){
 if (!Array.isArray(items)) return null;
 const matches=items.filter(p=>PAY.test(p?.id??"") && p.order_id===row.gateway_order &&
   p.amount===row.amount_paise && p.currency==="INR" && p.status==="captured" && p.captured===true);
 return matches.length===1 ? matches[0].id : null;
}

export function makeWeddingCustomerLive(net=fetch){
 async function call(url,opts={}){
  const r=await net(url,{redirect:"error",signal:AbortSignal.timeout(8000),...opts});
  if(!r.ok)throw Error("Dependency not available");
  return r.json();
 }
 async function currentPrice(env){
  const p=await env.PRICE_DB.prepare("SELECT amount_paise,revision FROM wedding_video_quote_price WHERE singleton=1").first();
  return p?{success:true,amountPaise:p.amount_paise,revision:p.revision,currency:"INR"}:null;
 }
 async function gateway(env,endpoint,data){
  const headers={Authorization:"Basic "+btoa(env.LIVE_KEY_ID+":"+env.LIVE_KEY_SECRET),"Content-Type":"application/json"};
  const r=await net(GATEWAY+endpoint,{method:data?"POST":"GET",headers,...(data?{body:JSON.stringify(data)}:{}),signal:AbortSignal.timeout(11000)});
  if(!r.ok)throw Error("Razorpay order unavailable (HTTP "+r.status+").");
  return r.json();
 }
 function status(row,env,paid){return ans(200,{success:true,mode:"live",...stripQuote(row),
  keyId:env.LIVE_KEY_ID,job:row.job,orderId:row.gateway_order,paid,...(paid?{entitlement:row.entitlement}:{})});}
 return {async fetch(req,env){
  const op=new URL(req.url).pathname;
  if(req.headers.get("Origin")!==ORIGIN)return err(403,"Origin not allowed.");
  if(!["/quote","/order","/resume"].includes(op))return err(404,"Not found.");
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:H});
  if(req.method!=="POST")return err(405,"Method not allowed.");
  if(env.WEDDING_LIVE_ENABLED!=="enabled"||!/^rzp_live_[A-Za-z0-9]+$/.test(env.LIVE_KEY_ID??"")||
      !env.LIVE_KEY_SECRET||!env.ORDERS_DB||!env.PRICE_DB||!env.AUTH_API)return err(503,"Wedding checkout is not available.");
  try{
   if(op==="/quote"){const q=await currentPrice(env);if(!exactPrice(q))return err(503,"Price cannot be confirmed.");return ans(200,{success:true,mode:"live",amountPaise:q.amountPaise,revision:q.revision,currency:"INR"});}
   const Authorization=req.headers.get("Authorization")??"";
   if(!/^Bearer [A-Za-z0-9._-]{80,4500}$/.test(Authorization))return err(401,"Google sign-in required.");
   const session=await env.AUTH_API.fetch(new Request(AUTH,{method:"POST",headers:{Origin:ORIGIN,Authorization,"Content-Type":"application/json"},body:"{}"}));
   if(!session.ok)return err(session.status===401||session.status===403?401:503,"Google sign-in could not be verified.");
   const user=await session.json();
   if(user?.success!==true||!user.user?.uid||user.isOwner!==false)return err(403,"Sign in with your customer account.");
   const input=await boundedBody(req);if(!ID.test(input?.job??"")||!HASH.test(input?.draftHash??""))return err(400,"Invalid draft.");
   const uid=user.user.uid,db=env.ORDERS_DB;
   const find=()=>db.prepare("SELECT * FROM wedding_live_customer_order WHERE uid=? AND job=?").bind(uid,input.job).first();
   let row=await find();
   if(!row&&op==="/order"){
    const q=await currentPrice(env);
    if(!exactPrice(q))return err(503,"Price cannot be confirmed.");
    if(input.expectedAmountPaise!==q.amountPaise||input.expectedRevision!==q.revision)return err(409,"The price changed. Review the current quote before paying.");
    const claim=await db.prepare("INSERT OR IGNORE INTO wedding_live_customer_order(uid,job,draft_hash,amount_paise,price_revision,state) VALUES(?,?,?,?,?,'creating')").bind(uid,input.job,input.draftHash,q.amountPaise,q.revision).run();
    if(claim.meta?.changes===1){
     try{
      const o=await gateway(env,"/orders",{amount:q.amountPaise,currency:"INR",receipt:input.job,partial_payment:false,notes:{product:"wedding_video",mode:"customer_live"}});
      if(!ORD.test(o?.id??"")||o.amount!==q.amountPaise||o.currency!=="INR"||(o.receipt!=null&&o.receipt!==input.job))throw Error("Unexpected gateway order");
      const saved=await db.prepare("UPDATE wedding_live_customer_order SET gateway_order=?,state='awaiting' WHERE uid=? AND job=? AND state='creating'").bind(o.id,uid,input.job).run();
      if(saved.meta?.changes!==1)throw Error("Could not attach gateway order");
     }catch{
      await db.prepare("UPDATE wedding_live_customer_order SET state='create_unknown' WHERE uid=? AND job=? AND state='creating'").bind(uid,input.job).run();
      return err(503,"The order needs review. Do not start another payment.");
     }
    }
    row=await find();if(!row)return err(409,"Resume your existing unpaid Wedding order instead of starting a new one.");
   }
   if(!row||row.draft_hash!==input.draftHash)return err(404,"That order is not attached to this draft.");

   if(row.state==="create_unknown"&&!row.gateway_order){
    const list=await gateway(env,"/orders?count=10&receipt="+encodeURIComponent(row.job));
    const matches=(list?.items??[]).filter(o=>o.receipt===row.job&&ORD.test(o.id??"")&&o.amount===row.amount_paise&&o.currency==="INR");
    if(matches.length===1){
     await db.prepare("UPDATE wedding_live_customer_order SET gateway_order=?,state='awaiting' WHERE uid=? AND job=? AND state='create_unknown' AND gateway_order IS NULL").bind(matches[0].id,uid,row.job).run();
     row=await find();
    }
   }
   if(!ORD.test(row?.gateway_order??""))return err(409,"The order is still being checked. Do not pay again.");
   if(row.state==="paid"){
    if(!row.entitlement)return err(503,"The saved download needs review.");
    return status(row,env,true);
   }
   const p=await gateway(env,"/orders/"+row.gateway_order+"/payments");
   if(!Array.isArray(p?.items))return err(503,"Cannot verify the last payment. Do not pay again.");
   const captured=capturedPayment(p.items,row);
   if(!captured){
    if(p.items.length>=10||p.items.some(x=>x?.status==="captured"||x?.status==="authorized"))return err(409,"A payment may be pending. Do not pay again.");
    // Resume is read-only unless a captured payment is recorded. It never opens another checkout.
    return status(row,env,false);
   }
   const e=crypto.randomUUID();
   await db.prepare("UPDATE wedding_live_customer_order SET state='paid',gateway_payment=?,entitlement=? WHERE uid=? AND job=? AND state='awaiting'").bind(captured,e,uid,input.job).run();
   const saved=await find();
   if(saved?.state!=="paid"||saved.gateway_payment!==captured||!saved.entitlement)return err(409,"Payment is being reconciled. Do not pay again.");
   return status(saved,env,true);
  }catch{return err(503,"Cannot verify checkout currently. Keep this draft and do not pay again if you were charged.");}
 }};
}
export default makeWeddingCustomerLive();
