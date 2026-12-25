// Independent public catalog metadata service. No payment, customer, auth-session or plan tables.
import {templateIds} from "./gallery-v9-ids.mjs";
import {initialGalleryCuration,legacyHomeLimits,upgradeLegacyCuration} from "../dist/catalog-v9-default.js";
const MAX_BYTES=16000, encoder=new TextEncoder();
const allowedOrigins=new Set(["https://theposterwala.in","https://www.theposterwala.in"]);
const JWK_URL="https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const cats=Object.keys(templateIds);
const copy=x=>JSON.parse(JSON.stringify(x));
function json(request,body,status=200){
 const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Vary":"Origin","X-Content-Type-Options":"nosniff"};
 const origin=request.headers.get("Origin");
 if(allowedOrigins.has(origin)){headers["Access-Control-Allow-Origin"]=origin;headers["Access-Control-Allow-Methods"]="GET, PUT, OPTIONS";headers["Access-Control-Allow-Headers"]="Authorization, Content-Type";}
 return new Response(JSON.stringify(body),{status,headers});
}
function decode(s){if(!/^[A-Za-z0-9_-]+$/.test(s))throw Error("Bad encoding");const t=s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=");return Uint8Array.from(atob(t),c=>c.charCodeAt(0))}
const parse=s=>JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(decode(s)));
export async function verifyOwner(request,env,fetchKeys=fetch){
 if(!env.FIREBASE_PROJECT_ID||!env.OWNER_EMAIL||!env.OWNER_UID)return false;
 try{
  const token=request.headers.get("Authorization")?.match(/^Bearer ([A-Za-z0-9._-]+)$/)?.[1];
  if(!token||token.length>8192)return false;
  const parts=token.split(".");if(parts.length!==3)return false;const [a,b,s]=parts,h=parse(a),p=parse(b),now=Math.floor(Date.now()/1000);
  if(h.alg!=="RS256"||typeof h.kid!=="string"||h.kid.length>256||p.aud!==env.FIREBASE_PROJECT_ID||p.iss!=="https://securetoken.google.com/"+env.FIREBASE_PROJECT_ID||p.sub!==env.OWNER_UID||p.email_verified!==true||typeof p.email!=="string"||p.email.toLowerCase()!==env.OWNER_EMAIL.trim().toLowerCase()||p.firebase?.sign_in_provider!=="google.com"||![p.exp,p.iat,p.auth_time].every(Number.isFinite)||p.exp<=now||p.iat>now+60||p.auth_time>now+60||p.iat>p.exp||p.auth_time>p.iat+60)return false;
  const res=await fetchKeys(JWK_URL,{cf:{cacheEverything:true,cacheTtl:600}});
  if(!res.ok)return false;const jwk=(await res.json()).keys?.find(k=>k.kid===h.kid&&k.kty==="RSA");if(!jwk)return false;
  const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
  return crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,decode(s),encoder.encode(a+"."+b));
 }catch{return false}
}
function exact(obj,keys){return obj&&typeof obj==="object"&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k))}
export function validateConfig(v){
 if(!exact(v,["featured","cover","homeLimits","revision"])||!Number.isSafeInteger(v.revision)||v.revision<0||!exact(v.featured,cats)||!exact(v.cover,cats)||!exact(v.homeLimits,cats))return null;
 const clean={featured:{},cover:{},homeLimits:{},revision:v.revision};
 for(const cat of cats){
  const ids=v.featured[cat],n=v.homeLimits[cat];
  if(!Array.isArray(ids)||ids.length>20||new Set(ids).size!==ids.length||!ids.every(id=>typeof id==="string"&&templateIds[cat].includes(id))||typeof v.cover[cat]!=="string"||!templateIds[cat].includes(v.cover[cat])||!Number.isInteger(n)||n<0||n>10)return null;
  clean.featured[cat]=ids.slice();clean.cover[cat]=v.cover[cat];clean.homeLimits[cat]=n;
 }
 return clean;
}
export function validateLegacyConfig(v){
 const legacyCats=Object.keys(legacyHomeLimits);
 if(!exact(v,["featured","cover","revision"])||!Number.isSafeInteger(v.revision)||v.revision<0||!exact(v.featured,legacyCats)||!exact(v.cover,legacyCats))return null;
 for(const cat of legacyCats){const ids=v.featured[cat];if(!Array.isArray(ids)||ids.length<1||ids.length>20||new Set(ids).size!==ids.length||!ids.every(id=>typeof id==="string"&&templateIds[cat].includes(id))||!ids.includes(v.cover[cat]))return null}
 return validateConfig(upgradeLegacyCuration(v));
}
async function readConfig(env){
 const row=await env.GALLERY_DB.prepare("SELECT config_json, revision FROM gallery_config WHERE id=1").first();
 if(!row)return {...copy(initialGalleryCuration),revision:0};
 const c={...JSON.parse(row.config_json),revision:Number(row.revision)};
 // No D1 schema migration or write on GET. Legacy records are losslessly
 // interpreted with new defaults; only an explicit verified-owner save upgrades.
 return validateConfig(c)??validateLegacyConfig(c)??{...copy(initialGalleryCuration),revision:Number(row.revision)};
}
async function limitedBody(request){
 const declared=Number(request.headers.get("Content-Length")||0);if(declared>MAX_BYTES)throw Error("Body too large");
 if(!request.body)throw Error("Body required");const reader=request.body.getReader(),chunks=[];let length=0;
 try{for(;;){const {value,done}=await reader.read();if(done)break;length+=value.byteLength;if(length>MAX_BYTES){await reader.cancel();throw Error("Body too large")}chunks.push(value)}}finally{reader.releaseLock()}
 const b=new Uint8Array(length);let at=0;for(const chunk of chunks){b.set(chunk,at);at+=chunk.byteLength}return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(b));
}
export function createGalleryWorker(verify=verifyOwner){return {async fetch(request,env){
 const url=new URL(request.url),origin=request.headers.get("Origin");
 if(url.pathname!=="/gallery")return json(request,{success:false,error:"Not found"},404);
 if(origin&&!allowedOrigins.has(origin))return json(request,{success:false,error:"Origin not allowed"},403);
 if(request.method==="OPTIONS")return json(request,{success:true});
 if(!["GET","PUT"].includes(request.method))return json(request,{success:false,error:"Method not allowed"},405);
 try{
  if(request.method==="GET")return json(request,{success:true,config:await readConfig(env)});
  if(!origin||!allowedOrigins.has(origin)||!(await verify(request,env)))return json(request,{success:false,error:"Verified owner login required"},403);
  if(!request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json"))return json(request,{success:false,error:"JSON required"},415);
  let body;try{body=await limitedBody(request)}catch{return json(request,{success:false,error:"Invalid or oversized JSON"},400)}
  const proposed=validateConfig(body);if(!proposed)return json(request,{success:false,error:"Invalid template, cover, Featured order or home count. Refresh before saving."},400);
  const saved=await env.GALLERY_DB.prepare("INSERT INTO gallery_config(id,config_json,revision) SELECT 1,?,1 WHERE ?=0 ON CONFLICT(id) DO NOTHING").bind(JSON.stringify({featured:proposed.featured,cover:proposed.cover,homeLimits:proposed.homeLimits}),proposed.revision).run();
  if(!saved.success)throw Error("Insert failed");
  if(Number(saved.meta.changes)!==1){
   const update=await env.GALLERY_DB.prepare("UPDATE gallery_config SET config_json=?,revision=revision+1 WHERE id=1 AND revision=?").bind(JSON.stringify({featured:proposed.featured,cover:proposed.cover,homeLimits:proposed.homeLimits}),proposed.revision).run();
   if(!update.success)throw Error("Update failed");
   if(Number(update.meta.changes)!==1)return json(request,{success:false,error:"Order was changed elsewhere. Refresh the page before retrying."},409);
  }
  const config=await readConfig(env);
  return json(request,{success:true,config});
 }catch{return json(request,{success:false,error:"Gallery service unavailable"},503)}
}}}
export default createGalleryWorker();
