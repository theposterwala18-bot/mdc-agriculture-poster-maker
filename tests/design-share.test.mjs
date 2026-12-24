import assert from "node:assert/strict";
import test from "node:test";
import {publicGalleryTemplates} from "../dist/catalog-v9-core.js";
import {publicDesignUrl,shareOptions} from "../dist/design-share.js";
test("all 258 public cards share exactly their existing editor URL with no session data",()=>{
 assert.equal(publicGalleryTemplates.length,258);
 for(const t of publicGalleryTemplates){
  const d=shareOptions(t.href,t.name);
  assert.equal(d.url,new URL(t.href,"https://theposterwala.in/").href);
  assert.equal(new URL(d.whatsapp).searchParams.get("text"),d.message);
  assert.equal(new URL(d.facebook).searchParams.get("u"),d.url);
  assert.equal(new URL(d.email).searchParams.get("body"),d.message);
  assert.equal(decodeURIComponent(d.sms.split("body=")[1]),d.message);
  assert.equal(decodeURIComponent(shareOptions(t.href,t.name,true).sms.split("body=")[1]),d.message);
 }
});
test("unsafe external, payment, ambiguous, and private URLs fail closed",()=>{
 for(const x of ["https://example.com/wedding-video.html?style=a","//evil.example/index.html?template=2","/owner-dashboard.html","/wedding-video.html?style=a&orderId=sensitive","/universal-poster.html?module=wedding&template=1&template=2","/wedding-video.html?style=a#private","/universal-poster.html?module=wedding","/index.html?template=1&rich=x","javascript:alert(1)","/general-sale.html?template="])
  assert.throws(()=>publicDesignUrl(x));
});
