const path = '/api/enquiries';
const types = ['Movie / Web Series Poster','Song / Album Poster','YouTube Thumbnail','Wedding / Invitation','Business / Sale Poster','Other Creative Design'];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const reply = (code, body) => Response.json(body,{status:code,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const from = 'enquiries@notify.theposterwala.in';
const to = {quote:'theposterwala18@gmail.com',feedback:'dhaliwalballi18@gmail.com'};
const allowedOrigins = new Set(['https://theposterwala.in','https://www.theposterwala.in']);
async function readBody(req) {
  const reader=req.body?.getReader(); if(!reader) throw Error();
  let bytes=0; let result=''; const decoder=new TextDecoder('utf-8',{fatal:true});
  try {
    for (;;) {
      const {value,done}=await reader.read(); if(done) break;
      bytes+=value.byteLength; if(bytes>8192){await reader.cancel();return null;}
      result+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(result+decoder.decode());
  } finally {reader.releaseLock();}
}
export function makeWorker(verifyFetch=fetch) {
  return {async fetch(req,env) {
    const url=new URL(req.url);
    const origin=req.headers.get('Origin');
    const permitted=allowedOrigins.has(origin);
    const cors=permitted?{'Access-Control-Allow-Origin':origin,'Vary':'Origin'}:{'Vary':'Origin'};
    const respond=(code,body)=>{
      const out=reply(code,body);
      for(const [k,v] of Object.entries(cors))out.headers.set(k,v);
      return out;
    };
    if(url.pathname!==path) return respond(404,{code:'not_found'});
    const ready=Boolean(env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET && env.EMAIL && env.LIMITER);
    if(!permitted) return respond(403,{code:'origin'});
    if(req.method==='OPTIONS') return new Response(null,{status:204,headers:{...cors,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600'}});
    if(req.method==='GET') return ready?respond(200,{siteKey:env.TURNSTILE_SITE_KEY}):respond(503,{code:'unavailable'});
    if(req.method!=='POST') return respond(405,{code:'method'});
    if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('Content-Type')||'')) return respond(415,{code:'format'});
    if(!ready) return respond(503,{code:'unavailable'});
    const ip=req.headers.get('CF-Connecting-IP') || 'unknown';
    try { if(!(await env.LIMITER.limit({key:ip})).success) return respond(429,{code:'slow_down'}); }
    catch { return respond(503,{code:'unavailable'}); }
    let d;
    try{d=await readBody(req);}catch{return respond(400,{code:'invalid'});}
    if(!d||Array.isArray(d)||typeof d!=='object') return respond(400,{code:'invalid'});
    const field=(k)=>typeof d[k]==='string'?d[k].trim():'';
    const kind=field('kind'), type=field('type'), name=field('name'), contact=field('contact'), note=field('note'), token=field('token');
    const emailOK=emailPattern.test(contact);
    const phoneOK=/^\+?\d{7,15}$/.test(contact.replace(/[\s().-]/g,''));
    if(!Object.hasOwn(to,kind)||name.length<2||name.length>90||contact.length>120||(!emailOK&&!phoneOK)||/[\r\n]/.test(contact)||note.length>1500||!token||token.length>2048||field('website')||(kind==='quote'&&!types.includes(type))||(kind==='feedback'&&!note)) return respond(400,{code:'invalid'});
    let verified;
    try {
      const vr=await verifyFetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:token,remoteip:ip}),signal:AbortSignal.timeout(8000)});
      if(!vr.ok) return respond(503,{code:'unavailable'});
      verified=await vr.json();
    }catch{return respond(503,{code:'unavailable'});}
    if(!verified.success||verified.hostname!==new URL(origin).hostname||verified.action!==kind) return respond(400,{code:'spam_check'});
    const reference=crypto.randomUUID().slice(0,8).toUpperCase();
    const subject=kind==='quote'?'New design quote':'New website feedback';
    try{
      const accepted=await env.EMAIL.send({
        from,to:to[kind],subject:'[The Poster Wala] '+subject+' #'+reference,
        text:[subject,'Reference: '+reference,kind==='quote'?'Design type: '+type:'','Name: '+name,'Contact: '+contact,'','Message:',note||'(not supplied)'].filter((line,i)=>line||i!==2).join('\n'),
        ...(emailOK?{replyTo:contact}:{})
      });
      if(!accepted?.messageId||accepted?.permanentBounces?.length||accepted?.suppressedRecipients?.length) return respond(502,{code:'not_sent'});
    }catch{return respond(502,{code:'not_sent'});}
    return respond(202,{reference});
  }};
}
export default makeWorker();
