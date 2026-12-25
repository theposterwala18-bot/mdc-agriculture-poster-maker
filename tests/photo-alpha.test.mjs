import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hasPhotoAlpha,drawTransparentPhoto,snapshotPhotoBlob,decodeSnapshotPhoto} from '../dist/photo-alpha.js';
const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
test('transparent pixels, not PNG file extension, select border-free fit and cache',()=>{
 let reads=0,current;
 const prev=globalThis.document;
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({
  drawImage(img){current=img},
  getImageData(){reads++;return {data:Uint8Array.from(current.alpha?[0,0,0,255,0,0,0,0]:[0,0,0,255,0,0,0,255])}}
 })})};
 try{
  const transparent={naturalWidth:190,naturalHeight:250,src:'sample.png',alpha:true};
  const opaque={naturalWidth:190,naturalHeight:250,src:'sample.png',alpha:false};
  assert.equal(hasPhotoAlpha(transparent),true);assert.equal(hasPhotoAlpha(opaque),false);
  assert.equal(hasPhotoAlpha(transparent),true);assert.equal(reads,2);
  transparent.src='other.png';transparent.alpha=false;assert.equal(hasPhotoAlpha(transparent),false);assert.equal(reads,3);
 }finally{globalThis.document=prev;}
});
test('transparent fit preserves aspect ratio, user scale and offset without drawing a plate',()=>{
 const calls=[],ctx={drawImage:(...a)=>calls.push(a)},im={naturalWidth:200,naturalHeight:400};
 drawTransparentPhoto(ctx,im,10,20,300,300,1,5,7);
 assert.deepEqual(calls,[[im,90,27,150,300]]);
});
test('photo-slot and snapshot paths share alpha logic; native document tools untouched',()=>{
 for(const file of ['wedding-scenes.js','wedding-rich-posters.js','wedding-templates.js','app.js','universal-poster.js','death-bhog.js','general-sale.js','premium-v9-render.js','ref-missing.js','ref-protest.js','ref-announcement.js','path-invitations.js','rich-approved-adapter.js'])assert.match(read(file),/hasPhotoAlpha/);
 assert.match(read('wedding-video.js'),/snapshotPhotoBlob\(image\)/);
 assert.match(read('wedding-device-media.js'),/decodeSnapshotPhoto\(k,file\)/);
 assert.match(read('photo-alpha.js'),/img\.dataset\.photoName=key/);
 assert.match(read('photo-alpha.js'),/preserveAlpha=hasPhotoAlpha\(image\)/);
 assert.match(read('rich-approved-adapter.js'),/free=manual\|\|p.alpha/);
 assert.match(read('rich-approved-adapter.js'),/attr\(bg,"display",free\?"none"/);
 assert.match(read('app.js'),/item\.bgCustom/);
});
