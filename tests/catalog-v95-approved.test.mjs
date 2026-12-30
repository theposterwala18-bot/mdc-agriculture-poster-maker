import assert from "node:assert/strict";
import test from "node:test";
import {approvedGalleryV95} from "../dist/catalog-v95-approved.js";
import {richApprovedV95} from "../dist/rich-approved-v95-data.js";
import {orderedTemplates,normalizeCuration,homeFeatured,publicGalleryTemplates,changeFeatured} from "../dist/catalog-v9-core.js";
import {validateConfig} from "../backend/featured-gallery.worker.mjs";
import {templateIds} from "../backend/gallery-v9-ids.mjs";
import {shareOptions} from "../dist/design-share.js";
const ids=["path-amrit-dawn","notice-olive-atelier","notice-rose-quartz","notice-fresh-care","bhog-quiet-sky","sale-grid-luxe","sale-sonic-slice"].map(x=>"tpw-20261224-rich-"+x);
const billing={path:"path",notice:"announcement",bhog:"death-bhog.html",sale:"general-sale.html"};
test("Only seven 24 Dec approved IDs added; preserved featured, newest order, real billing and exact share",()=>{
 assert.deepEqual(approvedGalleryV95.map(x=>x.id),ids);
 assert.deepEqual(richApprovedV95.map(x=>x.id),ids);
 const cur=normalizeCuration(null),latest=orderedTemplates({cat:"all",sort:"latest"},cur);
 assert.deepEqual(latest.slice(32,39).map(x=>x.id),ids);
 assert.equal(latest.length,90);assert.equal(homeFeatured(cur).length,17);
 for(const row of approvedGalleryV95){
  const d=richApprovedV95.find(x=>x.id===row.id),u=new URL(shareOptions(row.href,row.name).editorUrl);
  assert.equal(u.searchParams.get("rich"),row.id);assert.equal(d.billingModule,billing[row.cat]);
  assert.equal(u.searchParams.get("module"),d.billingModule);assert.equal(row.thumb,d.thumb.replace("./",""));
  assert(templateIds[row.cat].includes(row.id));
  const c=structuredClone(cur);assert(changeFeatured(c,row.cat,row.id,"toggle"));assert.deepEqual(validateConfig(c),c);
 }
 assert.equal(publicGalleryTemplates.length,290);
 assert(!publicGalleryTemplates.some(x=>/20261224-rich-(path-aangan|path-indigo|path-lotus|bhog-ivory|bhog-sandstone)/.test(x.id)));
});
