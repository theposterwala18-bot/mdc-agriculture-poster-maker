import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {designRoute,encodeDraft,decodeDraft,matchingState} from '../dist/saved-designs.js';
const read=path=>readFile(new URL('../dist/'+path,import.meta.url),'utf8');
test('restore links use exact existing native routes, never arbitrary URLs or billing modules',()=>{
 assert.equal(designRoute('agri-sale',27),'index.html?module=agri-sale&template=27');
 assert.equal(designRoute('general-sale',19),'general-sale.html?template=19');
 assert.equal(designRoute('death',20),'death-bhog.html?template=20');
 assert.equal(designRoute('universal:wedding',501),'universal-poster.html?module=wedding&template=501');
 assert.equal(designRoute('universal:general-invite',1),'universal-poster.html?module=general-invite&template=1');
 const rich='tpw-20261224-rich-notice-olive-atelier';
 assert.equal(designRoute('rich:announcement:'+rich,rich),'universal-poster.html?module=announcement&rich='+rich);
 for(const bad of [['https://evil.test','3'],['universal:tools','1'],['universal:wedding','1&module=death'],['rich:announcement:'+rich,'tpw-wrong-template'],['death','../index.html']])assert.throws(()=>designRoute(...bad));
});
test('editable text, numbers, optional source file and nested state roundtrip without payment data',async()=>{
 const state={title:'ਵਿਆਹ ਦਾ ਸੱਦਾ',size:1.25,photos:[{name:'Demo',sourceFile:new Blob(['test'],{type:'image/png'}),image:null}],format:'social'};
 const {payload,bytes}=encodeDraft(state);assert.ok(bytes>0);
 const rehydrated=await decodeDraft(structuredClone(payload));assert.equal(rehydrated.title,state.title);assert.equal(rehydrated.size,1.25);assert.equal(await rehydrated.photos[0].sourceFile.text(),'test');
 assert.ok(!Object.hasOwn(payload,'payment'));
});
test('lossless image snapshot captures pixels, never persists the original remote/blob URL',async()=>{
 const originalDocument=globalThis.document, originalHTMLImageElement=globalThis.HTMLImageElement,originalImage=globalThis.Image;
 class FakeImage {naturalWidth=3;naturalHeight=2;set src(value){this._src=value;queueMicrotask(()=>this.onload?.())}get src(){return this._src}}
 globalThis.HTMLImageElement=globalThis.Image=FakeImage;
 const png='data:image/png;base64,AAAA';
 globalThis.document={createElement:()=>({getContext:()=>({drawImage(){}}),toDataURL:()=>png})};
 try{
  const image=new FakeImage();image.src='blob:temporary';
  const {payload}=encodeDraft({a:image,b:image});assert.equal(payload.a.data,png);assert.equal(payload.a,payload.b);assert.ok(!JSON.stringify(payload).includes('blob:temporary'));
  const result=await decodeDraft(structuredClone(payload));assert.equal(result.a.src,png);assert.equal(result.a,result.b);
  await assert.rejects(decodeDraft({kind:'image',data:'https://evil.test/pic'}));
 }finally{globalThis.document=originalDocument;globalThis.HTMLImageElement=originalHTMLImageElement;globalThis.Image=originalImage}
});
test('bad or excessive draft payload fails closed and cannot replace active editor state',async()=>{
 assert.throws(()=>encodeDraft({text:'x'.repeat(13*1024*1024)}),/too large/);
 assert.throws(()=>encodeDraft(JSON.parse('{"__proto__":{"bad":true}}')),/Invalid/);
 assert.throws(()=>matchingState({title:123},{title:''}),/Invalid/);
 assert.throws(()=>matchingState({photo:new Blob(['x'])},{photo:null}),/Invalid/);
 assert.throws(()=>matchingState({items:[]},{items:[{name:''}]}),/Invalid/);
 await assert.rejects(decodeDraft({kind:'image',data:'javascript:alert(1)'}));
 const validated=matchingState({title:'Demo',templateId:5,payment:'paid',name:'not a field'},{title:'',templateId:1});assert.deepEqual(validated,{title:'Demo',templateId:5});
});
test('shared draft hooks cover the five static editor entry points, no checkout or auth code changes required',async()=>{
 for(const script of ['app.js','general-sale.js','death-bhog.js','universal-poster.js','rich-approved-adapter.js']){
  const src=await read(script);assert.match(src,/mountDraftEditor\(/);assert.match(src,/capture:\(\)=>/);assert.match(src,/restore:(?:async)?\(data,id(?:,stillCurrent=\(\)=>true)?\)=>/);assert.match(src,/controller|Controller/);
 }
 const home=await read('app.js');assert.match(home,/mountSavedDesignsHome\(document.querySelector/);
 const draft=await read('saved-designs.js');assert.doesNotMatch(draft,/fetch\(|Razorpay|downloadPNG\(|downloadPDF\(|getIdToken\(/);
 assert.match(draft,/row.uid===uid/);assert.match(draft,/uidNow\(\)!==uid/);
 assert.match(draft,/window\.addEventListener\('tpw-auth-changed'/);
 assert.match(draft,/button.hidden=true/);
});
