import test from "node:test";
import assert from "node:assert/strict";
import {photoHeader,fitPhoto,PHOTO_ACCEPT,MAX_DECODE_PIXELS} from "../dist/photo-input-prep.js";
import {readFileSync} from "node:fs";
test("48 MP iPhone camera JPEG fits without changing aspect ratio",()=>{
 const bytes=Uint8Array.from([255,216,255,192,0,17,8,23,160,31,128,3,1,17,0,2,17,0,3,17,0,255,217,0]);
 assert.deepEqual(photoHeader(bytes),{mime:"image/jpeg",width:8064,height:6048});
 assert.deepEqual(fitPhoto(8064,6048,2048,2048**2),{width:2048,height:1536});
 assert.deepEqual(fitPhoto(6048,8064,2048,2048**2),{width:1536,height:2048});
 assert.ok(MAX_DECODE_PIXELS>8064*6048);
});
test("HEIC branded camera files are accepted; AVIF is not misidentified",()=>{
 const buf=Buffer.alloc(28);buf.writeUInt32BE(28,0);buf.write("ftyp",4);buf.write("heic",8);buf.write("mif1",16);buf.write("heic",20);
 assert.equal(photoHeader(buf).mime,"image/heic");buf.write("avif",8);assert.equal(photoHeader(buf),null);assert.match(PHOTO_ACCEPT,/image\/heic/);
});
test("PNG dimensions recognized; reduce huge standalone working canvas, no crop",()=>{
 const buf=Buffer.alloc(24);buf.set([137,80,78,71,13,10,26,10]);buf.write("IHDR",12);buf.writeUInt32BE(8000,16);buf.writeUInt32BE(6000,20);
 assert.deepEqual(photoHeader(buf),{mime:"image/png",width:8000,height:6000});
 const fit=fitPhoto(8000,6000,4096,12_000_000);assert.ok(fit.width*fit.height<=12_000_000);assert.ok(Math.abs(fit.width/fit.height-4/3)<.002);
 assert.equal(photoHeader(Buffer.from("<svg>")),null);
});
test("both tool entry points prepare camera photos before preview; original file is not modified",()=>{
 const read=p=>readFileSync("dist/"+p,"utf8");
 assert.match(read("photo-cutout-dialog.js"),/await preparePhoto\(f,/);
 assert.match(read("cutout-studio.js"),/await preparePhoto\(file,/);
 assert.doesNotMatch(read("photo-cutout-dialog.js"),/up to 24 MP/);
 assert.match(read("photo-input-prep.js"),/resizeWidth:target\.width/);
 assert.match(read("photo-input-prep.js"),/script|decoderPromise/);
 assert.match(read("photo-input-prep.js"),/new File\(\[b\]/);
});
