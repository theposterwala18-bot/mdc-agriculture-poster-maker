import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import fs from "node:fs";
import {galleryTemplates} from "../dist/catalog-v9-data.js";
import {premiumDesigns} from "../dist/premium-v9-data.js";
import {weddingTemplates} from "../dist/wedding-templates.js";
import {pathInvitations} from "../dist/path-invitations.js";
import {announcementExamples} from "../dist/ref-announcement.js";
import {sikhPremium} from "../dist/sikh-premium.js";
import {hinduPremium} from "../dist/hindu-premium.js";
import {libraryStyles} from "../dist/wedding-library.js";
const part=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const sale=vm.runInNewContext(part(fs.readFileSync("dist/general-sale.js","utf8"),"const templates =","const defaultState =")+"\ntemplates");
const bhog=vm.runInNewContext(part(fs.readFileSync("dist/death-bhog.js","utf8"),"const templates =","const defaultState =")+"\ntemplates");
const agri=vm.runInNewContext(part(fs.readFileSync("dist/app.js","utf8"),"const themes =","const moduleGroups =")+"\ntemplates");
const generic=vm.runInNewContext(part(fs.readFileSync("dist/universal-poster.js","utf8"),"const templates =","const referenceGroups=")+"\ntemplates");
const vc=fs.readFileSync("dist/wedding-collection.js","utf8");const video=vm.runInNewContext(part(vc,"const latestEntries=","export const traditionFor").replace("export const styles=","const styles=")+"\nstyles",{sikhPremium,hinduPremium,libraryStyles});
test("every one of 302 gallery routes points at an actual template/style in its native editor, not a default fallback",()=>{
 const byCat={wedding:weddingTemplates,birthday:[...generic,...premiumDesigns.filter(t=>t.cat==="birthday")],bhog,path:pathInvitations,sale,agri,notice:[...announcementExamples,...premiumDesigns.filter(t=>t.cat==="notice")]};
 const sets={};for(const [cat,list] of Object.entries(byCat))sets[cat]=new Set(list.map(t=>t.id));
 for(const t of galleryTemplates.filter(t=>!new URL(t.href,"https://theposterwala.in").searchParams.has("rich"))){
  const u=new URL(t.href,"https://theposterwala.in"),id=Number(u.searchParams.get("template"));
  if(t.cat==="video")assert(Object.hasOwn(video,u.searchParams.get("style")),t.id);
  else assert(sets[t.cat].has(id),t.id+" native template "+id+" missing");
 }
 assert.equal(weddingTemplates.length,139);assert.equal(Object.keys(video).length,60);assert.equal(sale.length,18);assert.equal(agri.length,28);assert.equal(bhog.length,20);
});
