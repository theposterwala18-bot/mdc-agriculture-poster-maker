// Non-owner Wedding checkout acceptance test only. Refuses live keys.
const ORIGIN = "https://theposterwala.in";
const SESSION = "https://the-poster-wala-payment-api.theposterwala18.workers.dev/auth/session";
const GATEWAY = "https://api.razorpay.com/v1";
const PRICE = 14900;
const ID = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
const HASH = /^[a-f\d]{64}$/;
const ORD = /^order_[A-Za-z0-9]+$/;
const PAY = /^pay_[A-Za-z0-9]+$/;
const HEADERS = {"Cache-Control":"no-store","Content-Type":"application/json","Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"Authorization, Content-Type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const answer = (status, body) => new Response(JSON.stringify(body), {status,headers:HEADERS});
const fail = (status,error) => answer(status,{success:false,error});
const offer = r => ({success:true, testMode:true, amountPaise:r?.amount_paise ?? PRICE, currency:"INR"});
export function capturedPayment(items,row){
 if (!Array.isArray(items)) return null;
 const matches=items.filter(p=>PAY.test(p?.id??"") && p.order_id===row.gateway_order &&
   p.amount===row.amount_paise && p.currency==="INR" && p.status==="captured" && p.captured===true);
 return matches.length===1 ? matches[0].id : null;
}
export function createWeddingAcceptanceWorker(net=fetch){
 async function gateway(env,path,data){
  const headers={Authorization:"Basic "+btoa(env.TEST_KEY_ID+":"+env.TEST_KEY_SECRET)};
  if(data)headers["Content-Type"]="application/json";
  const r=await net(GATEWAY+path,{method:data?"POST":"GET",headers,body:data?JSON.stringify(data):undefined,redirect:"error",signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw Error("Gateway unavailable");
  return r.json();
 }
 return {async fetch(req,env){
  if(req.headers.get("Origin")!==ORIGIN)return fail(403,"Origin not allowed.");
  const op=new URL(req.url).pathname;
  if(!["/quote","/order","/resume","/device-access"].includes(op))return fail(404,"Not found.");
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:HEADERS});
  if(req.method!=="POST")return fail(405,"Unsupported method.");
  const deviceOnly=op==="/device-access";
  if(deviceOnly&&(env.WEDDING_DEVICE_PREVIEW!=="enabled"||!env.TESTER_EMAIL))return fail(503,"Device preview not available.");
  if(!deviceOnly&&(env.WEDDING_ACCEPTANCE_ENABLED!=="test" || !/^rzp_test_[a-z\d]+$/i.test(env.TEST_KEY_ID??"") ||
     !env.TEST_KEY_SECRET || !env.TESTER_EMAIL || !env.ACCEPTANCE_DB))return fail(503,"Acceptance test disabled.");
  try{
   const token=req.headers.get("Authorization")??"";
   if(!/^Bearer [A-Za-z0-9._-]{80,4500}$/.test(token))return fail(401,"Google sign-in required.");
   const sr=await net(SESSION,{method:"POST",headers:{Origin:ORIGIN,Authorization:token,"Content-Type":"application/json"},body:"{}",redirect:"error",signal:AbortSignal.timeout(7000)});
   if(!sr.ok)return fail(sr.status===401||sr.status===403?403:503,"Could not verify this test account.");
   const session=await sr.json();
   if(session?.success!==true||session.isOwner!==false||!session.user?.uid||String(session.user?.email??'').trim().toLowerCase()!==String(env.TESTER_EMAIL).trim().toLowerCase())return fail(403,"Only the allowed non-owner test account can use this test.");
   if(deviceOnly)return answer(200,{success:true,deviceOnly:true,charged:false});
   if(op==="/quote")return answer(200,offer());
   if(!/^application\/json(?:;|$)/i.test(req.headers.get("Content-Type")??"") || !req.body)return fail(400,"Invalid request.");
   const reader=req.body.getReader(),decoder=new TextDecoder();let raw="",size=0;
   for(;;){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>512){await reader.cancel();return fail(400,"Invalid request.");}raw+=decoder.decode(part.value,{stream:true});}
   let body;try{body=JSON.parse(raw+decoder.decode());}catch{return fail(400,"Invalid request.");}
   if(!ID.test(body?.job??"") || !HASH.test(body?.draftHash??""))return fail(400,"Invalid saved draft.");
   const uid=session.user.uid, db=env.ACCEPTANCE_DB;
   const find=()=>db.prepare("SELECT * FROM wedding_customer_acceptance WHERE uid=?").bind(uid).first();
   let row=await find();
   if(!row&&op==="/order"){
    if(body.expectedAmountPaise!==PRICE)return fail(409,"Price did not match. Refresh your quote.");
    const claim=await db.prepare("INSERT OR IGNORE INTO wedding_customer_acceptance(uid,job,draft_hash,amount_paise,state) VALUES(?,?,?,?,'creating')").bind(uid,body.job,body.draftHash,PRICE).run();
    if(claim.meta?.changes===1){
     try{
      const o=await gateway(env,"/orders",{amount:PRICE,currency:"INR",receipt:body.job,partial_payment:false});
      if(!ORD.test(o?.id??"")||o.amount!==PRICE||o.currency!=="INR"||o.receipt!==body.job)throw Error("Invalid order");
      const saved=await db.prepare("UPDATE wedding_customer_acceptance SET gateway_order=?,state='awaiting' WHERE uid=? AND job=? AND state='creating'").bind(o.id,uid,body.job).run();
      if(saved.meta?.changes!==1)throw Error("Order not saved");
     }catch{
      await db.prepare("UPDATE wedding_customer_acceptance SET state='create_unknown' WHERE uid=? AND job=? AND state='creating'").bind(uid,body.job).run();
      return fail(503,"Order creation needs review. Do not start or pay for another order.");
     }
    }
    row=await find();
   }
   if(!row)return fail(404,"No order for this draft.");
   if(row.job!==body.job||row.draft_hash!==body.draftHash)return fail(409,"Resume the original saved draft; no new order was made.");
   if(!ORD.test(row.gateway_order??""))return fail(409,"Original order is being checked. Do not open another order.");
   const base={...offer(row),keyId:env.TEST_KEY_ID,job:row.job,gatewayOrder:row.gateway_order};
   if(row.state==="paid")return answer(200,{...base,paid:true,entitlement:row.entitlement});
   // Always reconcile with Razorpay before offering an existing checkout again.
   // No client payment callback or claimed amount is trusted.
   const found=await gateway(env,"/orders/"+row.gateway_order+"/payments");
   if(!Array.isArray(found?.items))return fail(503,"Unable to verify the original order. Do not pay again yet.");
   const payment=capturedPayment(found.items,row);
   if(!payment){
    if(found.items.some(p=>p?.status==="captured"||p?.status==="authorized"))return fail(409,"Payment verification is pending. Do not pay again.");
    return answer(200,{...base,paid:false});
   }
   const entitlement=crypto.randomUUID();
   await db.prepare("UPDATE wedding_customer_acceptance SET state='paid',gateway_payment=?,entitlement=? WHERE uid=? AND job=? AND state='awaiting'").bind(payment,entitlement,uid,body.job).run();
   const paid=await find();
   if(paid?.state!=="paid" || paid.gateway_payment!==payment || !paid.entitlement)return fail(409,"Payment is being reconciled. Do not pay again.");
   return answer(200,{...base,paid:true,entitlement:paid.entitlement});
  }catch{return fail(503,"Could not check Wedding payment right now. Resume this same draft.");}
 }};
}
export default createWeddingAcceptanceWorker();
