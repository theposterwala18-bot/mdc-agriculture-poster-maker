import assert from "node:assert/strict";
import test from "node:test";
import {approvedGalleryTemplates as approved} from "../dist/catalog-v94-approved.js";
import {richApproved} from "../dist/rich-approved-data.js";
import {galleryTemplates} from "../dist/catalog-v9-data.js";
import {categories,browseCategories,normalizeCuration,orderedTemplates,homeFeatured,publicCategoryCover,changeFeatured} from "../dist/catalog-v9-core.js";
import {initialGalleryCuration} from "../dist/catalog-v9-default.js";
import {templateIds} from "../backend/gallery-v9-ids.mjs";
import {validateConfig} from "../backend/featured-gallery.worker.mjs";

const approvedSuffixes=[
 "wed-marigold-atelier","bday-blush-pop","bday-ruby-party","bday-pink-keepsake","bday-emerald-spotlight","bhog-pearl-memorial","path-pearl-jaal","path-sage-folio","sale-couture-drop","sale-electric-blue","sale-warm-table","sale-monochrome-market","sale-violet-studio","agri-fieldpro","agri-sunset-harvest","agri-graphite-specs","notice-red-carpet","notice-champagne-gala","notice-midnight-gold","notice-ironline-gym","notice-saffron-kitchen","missing-clear-alert","animal-pet-home","animal-green-farm"
];
const billing={wedding:"wedding",birthday:"general-invite",bhog:"death-bhog.html",path:"path",sale:"general-sale.html",agri:"index.html",notice:"announcement",missing:"missing","animal-sale":"animal-sale"};
const clone=o=>JSON.parse(JSON.stringify(o));
test("Only the 24 expressly approved designs, stable order, actual billing IDs and thumbnail routes",()=>{
 assert.deepEqual(approved.map(t=>t.id),approvedSuffixes.map(x=>"tpw-20261223-rich-"+x));
 assert.equal(new Set(galleryTemplates.map(t=>t.id)).size,333);
 assert.deepEqual(richApproved.filter(t=>t.id.startsWith("tpw-20261223-rich-")).map(t=>t.id),approved.map(t=>t.id));
 for(const t of approved){
  const u=new URL(t.href,"https://theposterwala.in");
  assert.equal(u.pathname,"/universal-poster.html");
  assert.equal(u.searchParams.get("module"),billing[t.cat]);
  const editor=richApproved.find(x=>x.id===t.id);
  assert.equal(u.searchParams.get("module"),editor.billingModule);
  assert.equal(t.thumb,editor.thumb.replace(/^.\//,""));
  assert.equal(u.searchParams.get("rich"),t.id);
  assert.equal(t.thumb,"assets/rich-approved/"+t.id+".webp");
  assert.equal(t.batch.slice(0,10),"2026-12-23");
  assert.equal(u.searchParams.has("template"),false);
 }
 const c=normalizeCuration(null),latest=orderedTemplates({cat:"all",sort:"latest"},c);
 assert.equal(latest.length,58);
 assert.deepEqual(latest.slice(7,31).map(t=>t.id),approved.map(t=>t.id));
});
test("Revision-1 saved preferences and default 18 featured designs remain unchanged; Worker extends allowlist without schema migration",()=>{
 const current={...clone(initialGalleryCuration),revision:1};
 current.featured.wedding.reverse();current.cover.wedding=current.featured.wedding[0];
 current.featured.birthday.reverse();current.cover.birthday=current.featured.birthday[0];
 assert.deepEqual(validateConfig(current),current);
 assert.deepEqual(normalizeCuration(current),current);
 const defaults=normalizeCuration(null);
 assert.equal(homeFeatured(defaults).length,18);
 assert.equal(homeFeatured(current).length,18);
 assert(homeFeatured(current).every(t=>!approved.some(a=>a.id===t.id)));
 for(const [cat] of categories)assert.equal(publicCategoryCover(current,cat).id,current.cover[cat]);
 assert.equal(Object.keys(templateIds).length,8);
 for(const t of approved.filter(x=>Object.hasOwn(templateIds,x.cat))){
  assert(templateIds[t.cat].includes(t.id));
  const changed=clone(current);
  assert(changeFeatured(changed,t.cat,t.id,"toggle"));
  assert(changeFeatured(changed,t.cat,t.id,"cover"));
  assert.deepEqual(validateConfig(changed),changed);
 }
});
test("Missing and animal designs appear in Latest, All, search and category filters but are browsable only; unrelated owner control unaffected",()=>{
 const c=normalizeCuration(null);
 for(const [cat,count] of [["missing",1],["animal-sale",2]]){
  assert(browseCategories.some(x=>x[0]===cat));assert(!categories.some(x=>x[0]===cat));assert(!Object.hasOwn(templateIds,cat));
  const rows=orderedTemplates({cat,sort:"all"},c);assert.equal(rows.length,count);
  assert.equal(orderedTemplates({cat,sort:"latest"},c).length,count);
  assert.equal(orderedTemplates({cat,sort:"all",query:rows[0].name},c).length,1);
  assert.equal(changeFeatured(c,cat,rows[0].id,"toggle"),false);
  const bad=clone(c);bad.featured[cat]=[rows[0].id];bad.cover[cat]=rows[0].id;
  assert.equal(validateConfig(bad),null);assert.equal(Object.keys(normalizeCuration(bad).featured).length,8);
 }
});
