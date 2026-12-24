import assert from "node:assert/strict";
import test from "node:test";
import {publicGalleryTemplates} from "../dist/catalog-v9-core.js";
import {publicDesignUrl,publicShareUrl,shareOptions} from "../dist/design-share.js";
test("all 258 public cards share their unique preview URL and retain the exact editor URL with no session data",()=>{
 assert.equal(publicGalleryTemplates.length,258);
 for(const t of publicGalleryTemplates){
  const d=shareOptions(t.href,t.name);
  assert.equal(d.editorUrl,new URL(t.href,"https://theposterwala.in/").href);
  assert.equal(d.url,"https://theposterwala.in/share/"+t.id+".html");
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

test("unknown or unpublished public editor routes cannot create share pages",()=>{
 for(const x of ["/universal-poster.html?module=wedding&template=99999999","/universal-poster.html?module=wedding&template=101","/wedding-video.html?style=unknown","/index.html?template=99999"]) assert.throws(()=>publicShareUrl(x));
});
