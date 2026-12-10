import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {adjustChannels,rotateSize,candidateEdges,uniqueOutputName,paintImage,compressImage,enhanceImage,zipFiles,MAX_ZIP_BYTES} from "../dist/smart-image-engine.js";

test("portable brightness, contrast and saturation preserve alpha and handle neutral values",()=>{
 const original=new Uint8ClampedArray([100,30,200,72]);
 adjustChannels(original,{brightness:120,contrast:100,saturation:100});
 assert.deepEqual([...original],[120,36,240,72]);
 adjustChannels(original,{brightness:100,contrast:100,saturation:0});
 assert.deepEqual([...original],[69,69,69,72]);
 const copy=[...original];adjustChannels(original,{});assert.deepEqual([...original],copy);
});
test("tiny sources still get one encoding attempt, while larger sources reach 160px",()=>{
 assert.deepEqual(candidateEdges(90),[90]);
 const attempts=candidateEdges(1200);
 assert.equal(attempts[0],1200);
 assert.equal(attempts.at(-1),160);
 assert.ok(attempts.every((n,i)=>!i||n<attempts[i-1]));
});
test("90 degree rotation swaps dimensions; invalid angle does not rotate",()=>{
 assert.deepEqual(rotateSize(90,60,90),{width:60,height:90,angle:90});
 assert.deepEqual(rotateSize(90,60,270),{width:60,height:90,angle:270});
 assert.deepEqual(rotateSize(90,60,35),{width:90,height:60,angle:0});
});
function logCanvas(){
 const events=[],canvas={width:0,height:0,events,getContext(){return {
  fillRect(){events.push("fill")}, save(){},restore(){},translate(){},
  rotate(x){events.push(["rotate",x])},drawImage(...x){events.push(["draw",...x.slice(1)])},
  getImageData(_x,_y,w,h){events.push("read");return {data:new Uint8ClampedArray(w*h*4)}},
  putImageData(){events.push("write")}
 }},toBlob(cb,mime){cb(new Blob([Uint8Array.from([11,21,31])],{type:mime}))}};
 return canvas;
}
test("canvas without CSS-filter support still applies color; transparent output is not flattened",()=>{
 const canvas=logCanvas(); const apply=paintImage(canvas,{},8,5,{brightness:110,rotation:90,background:"transparent",sharpness:0});
 assert.equal(apply,true);
 assert.ok(!canvas.events.includes("fill"));
 assert.ok(canvas.events.includes("write"));
 assert.deepEqual(canvas.events.find(item=>Array.isArray(item)&&item[0]==="draw"),["draw",-2.5,-4,5,8]);
 const neutral=logCanvas();paintImage(neutral,{},8,5,{sharpness:0});
 assert.ok(!neutral.events.includes("read"));
});
test("mock browser roundtrip covers tiny conversion, metadata option, saved format and zero sharpening",async()=>{
 const oldMake=globalThis.createImageBitmap,oldDoc=globalThis.document;let canvas;
 globalThis.createImageBitmap=async()=>({width:90,height:60,close(){}});
 globalThis.document={createElement:()=>canvas=logCanvas()};
 try{
  const file=new Blob(["synthetic fixture"],{type:"image/png"});
  const converted=await compressImage(file,{kb:45,mime:"image/jpeg"});
  assert.equal(converted.blob.type,"image/jpeg"); assert.equal(converted.met,true);
  assert.deepEqual([converted.width,converted.height],[90,60]);
  const unchanged=await compressImage(file,{kb:45,mime:"image/png"});
  assert.equal(unchanged.blob,file);
  const cleaned=await compressImage(file,{kb:45,mime:"image/png",stripMetadata:true});
  assert.notEqual(cleaned.blob,file);
  const enhanced=await enhanceImage(file,{rotation:90,mime:"image/png",sharpness:0,zoom:2});
  assert.equal(enhanced.blob.type,"image/png");
  assert.deepEqual([enhanced.width,enhanced.height],[120,180]);
  assert.ok(!canvas.events.includes("fill"));assert.ok(!canvas.events.includes("read"));
 }finally{
  if(oldMake===undefined)delete globalThis.createImageBitmap;else globalThis.createImageBitmap=oldMake;
  if(oldDoc===undefined)delete globalThis.document;else globalThis.document=oldDoc;
 }
});
test("duplicate names stay distinct, and ZIP marks Unicode and rejects oversized batches before reading",async()=>{
 const used=new Set();
 assert.equal(uniqueOutputName("ਪੋਸਟਰ.jpg",used),"ਪੋਸਟਰ.jpg");
 assert.equal(uniqueOutputName("ਪੋਸਟਰ.JPG",used),"ਪੋਸਟਰ-2.JPG");
 const blob=await zipFiles([{name:"ਪੋਸਟਰ.jpg",blob:new Blob(["fixture"])}]);
 const bytes=await blob.arrayBuffer();
 assert.equal(new DataView(bytes).getUint16(6,true),0x0800);
 await assert.rejects(()=>zipFiles([{name:"too-large.jpg",blob:{size:MAX_ZIP_BYTES+1}}]),/too large/);
});
test("controls for selecting a photo, output, rotation and metadata are present",async()=>{
 const html=await readFile(new URL("../dist/smart-image-studio.html",import.meta.url),"utf8");
 for(const id of ["photoPreview","enhanceFormat","rotation","stripMetadata","neutralBtn"]) assert.match(html,new RegExp('id="'+id+'"'));
 assert.match(html,/<html lang="en">/);
 assert.match(html,/lang="pa"/);
});
