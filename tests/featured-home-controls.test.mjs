import test from "node:test";
import assert from "node:assert/strict";
import {normalizeCuration,homeModuleFeatured,homeFeatured,changeFeatured,setHomeLimit,byId,orderedTemplates} from "../dist/catalog-v9-core.js";
const state=()=>normalizeCuration(null);
test("Home limit and numbered ordering work independently of cover, other categories and Latest",()=>{
 const c=state(),before=c.featured.birthday.slice(),latest=orderedTemplates({cat:"all",sort:"latest"},c).map(t=>t.id);
 assert(setHomeLimit(c,"wedding",2));assert(changeFeatured(c,"wedding","w503","position",0));assert.deepEqual(homeModuleFeatured(c,"wedding").map(t=>t.id),["w503","w502"]);
 assert(setHomeLimit(c,"birthday",4));assert.deepEqual(c.featured.birthday,before);assert.equal(homeModuleFeatured(c,"birthday").length,4);
 const cover=c.cover.wedding;assert(changeFeatured(c,"wedding","w503","cover"));assert.equal(c.cover.wedding,"w503");assert.equal(homeModuleFeatured(c,"wedding")[0].id,"w503");
 assert(changeFeatured(c,"wedding","w503","toggle"));assert.equal(c.cover.wedding,"w503");assert(!homeModuleFeatured(c,"wedding").some(t=>t.id==="w503"));
 assert.deepEqual(orderedTemplates({cat:"all",sort:"latest"},c).map(t=>t.id),latest);
 assert.equal(cover,"w502");
 assert(setHomeLimit(c,"wedding",10));assert.equal(homeModuleFeatured(c,"wedding").length,10);
 assert(setHomeLimit(c,"wedding",0));assert(!homeFeatured(c).some(t=>t.cat==="wedding"));
 for(const bad of [-1,11,1.5,"2",null])assert(!setHomeLimit(c,"wedding",bad));
 assert(!setHomeLimit(c,"unknown",2));
});
test("Crossed Royal Portrait is unfeatured, not deleted; owner may re-add later",()=>{
 const c=state();assert(!c.featured.birthday.includes("v8-royal-gold"));assert(byId.has("v8-royal-gold"));
 assert(orderedTemplates({cat:"birthday",sort:"all"},c).some(t=>t.id==="v8-royal-gold"));
 assert(changeFeatured(c,"birthday","v8-royal-gold","position",0));assert(homeModuleFeatured(c,"birthday").some(t=>t.id==="v8-royal-gold"));
});
