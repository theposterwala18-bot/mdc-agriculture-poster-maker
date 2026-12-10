import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorker} from '../backend/enquiries.worker.mjs';
const origin='https://theposterwala.in';
const endpoint='https://forms.theposterwala.in/api/enquiries';
const data={kind:'quote',name:'QA ਸਿੰਘ',contact:'qa@example.test',type:'Movie / Web Series Poster',note:'ਨਮੂਨਾ',token:'test'};
const request=(obj=data, headers={})=>new Request(endpoint,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...headers},body:JSON.stringify(obj)});
const spy=(action='quote',options={})=>{
 const calls=[];
 const env={TURNSTILE_SITE_KEY:'test-key',TURNSTILE_SECRET:'test-secret',LIMITER:{limit:async()=>({success:!options.limit})},EMAIL:{send:async(m)=>{calls.push(m);if(options.fail)throw Error();return options.noId?{}:{messageId:'fake-id'};}}};
 const worker=makeWorker(async(_url,init)=>{assert.equal(init.body.get('response'),'test');return Response.json({success:!options.failToken,hostname:options.host||'theposterwala.in',action});});
 return {env,worker,calls};
};
test('quotes use only studio mailbox and safe structured reply-to',async()=>{
 const {worker,env,calls}=spy();
 const res=await worker.fetch(request({...data,to:'other@example.test'}),env);
 assert.equal(res.status,202);
 assert.match((await res.json()).reference,/^[\dA-F]{8}$/);
 assert.equal(calls[0].to,'theposterwala18@gmail.com');
 assert.equal(calls[0].replyTo,'qa@example.test');
 assert.ok(calls[0].text.includes('ਨਮੂਨਾ'));
});
test('feedback goes to support; phone remains in body',async()=>{
 const {worker,env,calls}=spy('feedback');
 const res=await worker.fetch(request({...data,kind:'feedback',contact:'+91 55555 01010'}),env);
 assert.equal(res.status,202);
 assert.equal(calls[0].to,'dhaliwalballi18@gmail.com');
 assert.equal(calls[0].replyTo,undefined);
 assert.match(calls[0].text,/55555 01010/);
});
test('invalid and cross-site requests cannot send',async()=>{
 const {worker,env,calls}=spy();
 assert.equal((await worker.fetch(request(data,{Origin:'https://example.test'}),env)).status,403);
 assert.equal((await worker.fetch(request({...data,kind:'unknown'}),env)).status,400);
 assert.equal((await worker.fetch(request({...data,contact:'abc1234567'}),env)).status,400);
 assert.equal((await worker.fetch(request({...data,note:'x'.repeat(9000)}),env)).status,400);
 assert.equal((await worker.fetch(request({...data,kind:'feedback',note:''}),env)).status,400);
 assert.deepEqual(calls,[]);
});
test('rate limit and invalid challenge do not send',async()=>{
 for(const [o,status] of [[{limit:true},429],[{failToken:true},400],[{host:'example.test'},400]]){
  const {worker,env,calls}=spy('quote',o);
  assert.equal((await worker.fetch(request(),env)).status,status);
  assert.equal(calls.length,0);
 }
});
test('email failure and missing config never report success',async()=>{
 for(const o of [{fail:true},{noId:true}]){
  const {worker,env}=spy('quote',o);
  assert.equal((await worker.fetch(request(),env)).status,502);
 }
 const {worker,env}=spy(); delete env.EMAIL;
 assert.equal((await worker.fetch(request(),env)).status,503);
 assert.equal((await worker.fetch(new Request(endpoint,{headers:{Origin:origin}}),env)).status,503);
});

import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const uiSource=await readFile(new URL('../dist/direct-enquiry.js',import.meta.url),'utf8');
async function launchForm(kind,fakeStatus){
 const button={disabled:true}, status={textContent:''};
 let didReset=false, challengeResets=0, onSubmit;
 const fields={quoteName:{value:' QA Tester '},quoteContact:{value:'qa@example.test'},quoteType:{value:'Movie / Web Series Poster'},quoteMessage:{value:'Test message'}};
 const form={dataset:{enquiryKind:kind},querySelector:()=>button,addEventListener:(_n,h)=>{onSubmit=h;},reset:()=>{didReset=true;}};
 let sent;
 await runInNewContext(uiSource,{
   document:{querySelector:s=>s==='#quoteStatus'?status:form,getElementById:id=>fields[id],createElement:()=>({}),head:{append:s=>s.onload()}},
   window:{turnstile:{render:(_selector,opts)=>{assert.equal(opts.action,kind); opts.callback(); return 'widget';},getResponse:()=> 'test',reset:()=>challengeResets++}},
   AbortSignal,
   fetch:async(url,opts)=>{assert.equal(url,endpoint);if(!opts.method)return Response.json({siteKey:'test'});
    sent=JSON.parse(opts.body);return Response.json(fakeStatus===202?{reference:'ABCD1234'}:{code:'not_sent'},{status:fakeStatus});}
 });
 assert.equal(button.disabled,false);
 await onSubmit({preventDefault(){}});
 return {sent,status:status.textContent,didReset,challengeResets};
}
test('quote entry shows a reference only after accepted submission',async()=>{
 const v=await launchForm('quote',202);
 assert.equal(v.sent.name,'QA Tester');
 assert.equal(v.sent.kind,'quote');
 assert.match(v.status,/ABCD1234/);
 assert.equal(v.didReset,true);
});
test('feedback delivery error does not clear typed details',async()=>{
 const v=await launchForm('feedback',502);
 assert.equal(v.sent.kind,'feedback');
 assert.equal(v.didReset,false);
 assert.equal(v.challengeResets,1);
 assert.match(v.status,/ਪੁਸ਼ਟੀ ਨਹੀਂ/);
});

test('preflight reflects only the public site origin', async()=>{
 const {worker,env}=spy();
 const yes=await worker.fetch(new Request(endpoint,{method:'OPTIONS',headers:{Origin:origin}}),env);
 assert.equal(yes.status,204);
 assert.equal(yes.headers.get('Access-Control-Allow-Origin'),origin);
 const no=await worker.fetch(new Request(endpoint,{method:'OPTIONS',headers:{Origin:'https://other.example'}}),env);
 assert.equal(no.status,403);
 assert.equal(no.headers.get('Access-Control-Allow-Origin'),null);
});
