import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {galleryTemplates} from "../dist/catalog-v9-data.js";
import {normalizeCuration,orderedTemplates,homeFeatured,changeFeatured,byId,categories,clone} from "../dist/catalog-v9-core.js";
import {premiumDesigns} from "../dist/premium-v9-data.js";
const root=path.resolve("dist");
const initial=normalizeCuration(null);
test("every gallery entry has unique stable ID, actual local art and existing module route",()=>{
 const ids=new Set();for(const t of galleryTemplates){
  assert(!ids.has(t.id),t.id);ids.add(t.id);assert(fs.statSync(path.join(root,t.thumb)).size>0,t.thumb);
  const u=new URL(t.href,"https://theposterwala.in/");assert.equal(u.origin,"https://theposterwala.in");assert(fs.existsSync(path.join(root,u.pathname)),t.href);
  if(t.cat==="video"){assert(u.searchParams.get("style"));assert.equal(u.pathname,"/wedding-video.html");}
  else if(/^tpw-202612(?:23|24)-rich-/.test(t.id)){assert.equal(u.pathname,"/universal-poster.html");assert.equal(u.searchParams.get("rich"),t.id);assert(u.searchParams.get("module"));}
  else assert(Number.isInteger(Number(u.searchParams.get("template")))&&Number(u.searchParams.get("template"))>0,t.href);
 }
 assert.equal(ids.size,333);
});
test("Featured covers, module order and home shelf are independent of Latest",()=>{
 assert.equal(initial.cover.wedding,"w502");assert.equal(initial.cover.birthday,"v8-champagne");assert.equal(homeFeatured(initial).length,17);
 for(const [cat] of categories){
  assert(initial.featured[cat].length<=20);assert.equal(byId.get(initial.cover[cat]).cat,cat);
  for(const id of initial.featured[cat])assert.equal(byId.get(id).cat,cat);
 }
 const c=clone(initial),newId="birthday-golden-cake";assert(changeFeatured(c,"birthday",newId,"toggle"));assert(changeFeatured(c,"birthday",newId,"cover"));assert.equal(c.cover.birthday,newId);
 const latest=orderedTemplates({cat:"birthday",sort:"latest"},c);
 assert.equal(latest.length,20);assert.equal(c.cover.birthday,newId);assert.equal(orderedTemplates({cat:"birthday",sort:"all"},c).length,25);
 assert.equal(orderedTemplates({cat:"wedding",sort:"latest"},c).length,1);
 const rows=[{...latest[0],id:"future-birthday",batch:"2026-12-24-v10"},...galleryTemplates];
 assert.equal(orderedTemplates({cat:"birthday",sort:"latest"},c,rows)[0].id,"future-birthday");
 assert(!orderedTemplates({cat:"birthday",sort:"featured"},c,rows).some(t=>t.id==="future-birthday"));
});
test("Owner choices cannot move nonexistent or cross-category IDs; zero through twenty selected",()=>{
 const c=clone(initial);assert(!changeFeatured(c,"birthday","w502","cover"));assert(!changeFeatured(c,"birthday","BOGUS","toggle"));
 for(const t of galleryTemplates.filter(t=>t.cat==="birthday"&&!c.featured.birthday.includes(t.id)))changeFeatured(c,"birthday",t.id,"toggle");
 assert.equal(c.featured.birthday.length,20);
 const old=c.featured.birthday[1];assert(changeFeatured(c,"birthday",old,"up"));assert.equal(c.featured.birthday[0],old);
 while(c.featured.birthday.length>1)assert(changeFeatured(c,"birthday",c.featured.birthday[0],"toggle"));
 assert(changeFeatured(c,"birthday",c.featured.birthday[0],"toggle"));
 assert.equal(c.featured.birthday.length,0);assert.equal(byId.get(c.cover.birthday).cat,"birthday");
});
test("Native new universal templates map to same payment modules and sample artwork is shipped",()=>{
 assert.equal(premiumDesigns.length,19);
 for(const t of premiumDesigns){const g=byId.get(t.galleryId),u=new URL(g.href,"https://theposterwala.in");assert.equal(Number(u.searchParams.get("template")),t.id);assert.equal(u.searchParams.get("module"),t.modules[0]);assert(["general-invite","announcement"].includes(t.modules[0]));if(t.art)assert(fs.existsSync(path.join(root,"assets/catalog-v9-art",t.art+".webp")))}
});
test("No fake hardcoded payment price or preview login is introduced",()=>{
 const index=fs.readFileSync("dist/index.html","utf8");assert(index.includes('id="homePosterPrice"'));assert(index.includes('id="homePlanOffer"'));assert(index.includes('id="plansButton"'));assert(index.includes("One welcome download for new Google accounts. Not a daily offer."));
 const src=fs.readFileSync("dist/catalog-v9.js","utf8");assert(src.includes("getServerSession?.()?.isOwner"));assert(src.includes("getIdToken()"));assert(src.includes('method:"PUT"'));assert(!src.includes("localStorage"));
});
