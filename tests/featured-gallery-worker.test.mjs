import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import fs from "node:fs";
import {createGalleryWorker,verifyOwner,validateConfig} from "../backend/featured-gallery.worker.mjs";
import {initialGalleryCuration} from "../dist/catalog-v9-default.js";
const base="https://unit.test/gallery",origin="https://theposterwala.in";
const fixture=()=>{const db=new DatabaseSync(":memory:");db.exec(fs.readFileSync("backend/featured-gallery.sql","utf8"));return {GALLERY_DB:{prepare(sql){return{first:async()=>db.prepare(sql).get()||null,bind(...args){return {run:async()=>({success:true,meta:{changes:db.prepare(sql).run(...args).changes}})}}}}}}};
const initial=()=>({...JSON.parse(JSON.stringify(initialGalleryCuration)),revision:0});
const request=(method="GET",body,auth=false,o=origin)=>new Request(base,{method,headers:{Origin:o,...(body?{"Content-Type":"application/json"}:{}),...(auth?{Authorization:"Bearer authorized"}:{})},...(body?{body:JSON.stringify(body)}:{})});
const worker=createGalleryWorker(async r=>r.headers.get("Authorization")==="Bearer authorized");
test("Public GET, unauthorized/non-owner PUT, origin separation and no writes",async()=>{
 const env=fixture();const get=await worker.fetch(request(),env);assert.equal(get.status,200);assert.deepEqual((await get.json()).config,initial());
 assert.equal((await worker.fetch(request("PUT",initial()),env)).status,403);
 assert.equal((await worker.fetch(request("PUT",initial(),true,"https://other.example"),env)).status,403);
 assert.equal((await worker.fetch(request(),env)).status,200);assert.equal((await env.GALLERY_DB.prepare("SELECT * FROM gallery_config").first()),null);
});
test("Authorized save, revision and readback; stale save rejected",async()=>{
 const env=fixture(),c=initial();c.cover.birthday=c.featured.birthday[1];
 let res=await worker.fetch(request("PUT",c,true),env);assert.equal(res.status,200);let data=await res.json();assert.equal(data.config.cover.birthday,c.cover.birthday);assert.equal(data.config.revision,1);
 assert.equal((await worker.fetch(request("PUT",c,true),env)).status,409);
 c.revision=1;c.cover.birthday=c.featured.birthday[0];res=await worker.fetch(request("PUT",c,true),env);assert.equal(res.status,200);data=await res.json();assert.equal(data.config.revision,2);
 assert.deepEqual((await (await worker.fetch(request(),env)).json()).config,data.config);
});
test("Invalid ID, cross module, duplicate/star cap, hidden unknown fields fail validation",async()=>{
 for(const mut of [c=>c.cover.birthday="w502",c=>c.featured.birthday.push("bad"),c=>c.featured.birthday.push(c.featured.birthday[0]),c=>c.featured.sale=[],c=>c.extra="unsafe",c=>c.revision=-1]){const c=initial();mut(c);assert.equal(validateConfig(c),null);assert.equal((await worker.fetch(request("PUT",c,true),fixture())).status,400)}
});
test("Real cryptographic verification synthetic key: owner vs non-owner, wrong project, expired, forged signature",async()=>{
 const pair=await crypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["sign","verify"]);
 const jwk=await crypto.subtle.exportKey("jwk",pair.publicKey);jwk.kid="unit";
 const enc=o=>Buffer.from(JSON.stringify(o)).toString("base64url");
 const now=Math.floor(Date.now()/1000),env={OWNER_UID:"owner-test",OWNER_EMAIL:"owner@example.test",FIREBASE_PROJECT_ID:"test-project"};
 const claims={sub:env.OWNER_UID,email:env.OWNER_EMAIL,email_verified:true,aud:env.FIREBASE_PROJECT_ID,iss:"https://securetoken.google.com/"+env.FIREBASE_PROJECT_ID,iat:now-1,auth_time:now-10,exp:now+600,firebase:{sign_in_provider:"google.com"}};
 const token=async(c,h={alg:"RS256",kid:"unit"})=>{const input=enc(h)+"."+enc(c);const sig=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",pair.privateKey,new TextEncoder().encode(input));return input+"."+Buffer.from(sig).toString("base64url")};
 const req=t=>new Request(base,{headers:{Authorization:"Bearer "+t}}),fetchKeys=async()=>new Response(JSON.stringify({keys:[jwk]}));
 assert(await verifyOwner(req(await token(claims)),env,fetchKeys));
 for(const p of [{sub:"other"},{email:"other@example.test"},{email_verified:false},{aud:"wrong"},{exp:now-1},{firebase:{sign_in_provider:"password"}}])assert.equal(await verifyOwner(req(await token({...claims,...p})),env,fetchKeys),false);
 const genuine=await token(claims);assert.equal(await verifyOwner(req(genuine.split(".").slice(0,2).join(".")+".YQ"),env,fetchKeys),false);
 assert.equal(await verifyOwner(req(await token(claims,{alg:"none",kid:"unit"})),env,fetchKeys),false);
});
