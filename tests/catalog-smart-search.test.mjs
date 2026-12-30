import test from "node:test";
import assert from "node:assert/strict";
import {normalizeSearch,matchesCatalogSearch,templateSearchFields} from "../dist/catalog-smart-search.js";
import {orderedTemplates,normalizeCuration,publicGalleryTemplates,browseCategories,homeFeatured} from "../dist/catalog-v9-core.js";
const c=normalizeCuration(null);
const rows=(query,cat="all",sort="all",faith="all")=>orderedTemplates({query,cat,sort,faith},c);
const ids=(...args)=>rows(...args).map(x=>x.id);
test("English, Punjabi and Roman Punjabi intent has equivalent non-empty results",()=>{
 for(const aliases of [
 ["ਵਿਆਹ","wedding","viah"," V I A H ".replaceAll(" ","")],
 ["ਜਨਮਦਿਨ","ਜਨਮ ਦਿਨ","  JANAM   DIN  ","birthday"],
 ["ਹਲਦੀ","haldi","haldee"],["ਮਹਿੰਦੀ","mehndi","mehandi","henna"],
 ["ਟਰੈਕਟਰ","ਟ੍ਰੈਕਟਰ","tractor","trector"],
 ["ਸੁਖਮਨੀ ਸਾਹਿਬ","ਸੁਖਮਨੀ","SUKHMANI  SAHIB","sukhmani saheb"],
 ["ਅਖੰਡ ਪਾਠ","akhand paath","ਅਖੰਡਪਾਠ"],
 ["ਉਦਘਾਟਨ","grand opening","udghatan","inauguration"],
 ["ਭੋਗ","antim ardas","ਮੌਤ","memorial"],
 ["ਗੁੰਮਸ਼ੁਦਾ","missing person"],["ਪਸ਼ੂ","animal","pashu"]
 ]){
  const expected=ids(aliases[0]);assert(expected.length,aliases[0]);
  for(const q of aliases.slice(1))assert.deepEqual(ids(q),expected,q);
 }
});
test("occasion-specific results do not inherit broad generic category tags",()=>{
 assert.deepEqual(ids("ਹਲਦੀ"),["tpw-20261223-rich-wed-marigold-atelier"]);
 assert.deepEqual(ids("ਮਹਿੰਦੀ").sort(),["v-mehndi-garden","v-mehndi-lantern-garden"].sort());
 assert.equal(rows("ਸੁਖਮਨੀ ਸਾਹਿਬ").length,10);assert.equal(rows("ਅਖੰਡ ਪਾਠ").length,12);
 assert(rows("ਉਦਘਾਟਨ").every(t=>t.cat==="notice"||["tpw-20261228-12","tpw-20261226-11"].includes(t.id)));
 assert(rows("ਟਰੈਕਟਰ").every(t=>t.cat==="agri"));
 assert(rows("ਜਨਮਦਿਨ").every(t=>t.cat==="birthday"));
 assert.equal(rows("mehndi","wedding").length,0);assert.equal(rows("mehndi","video").length,2);
});
test("existing exact labels, category filters, sort, empty-state and all public metadata",()=>{
 assert.equal(publicGalleryTemplates.length,290);
 for(const t of publicGalleryTemplates){
  assert(matchesCatalogSearch(t.name,templateSearchFields(t,browseCategories.find(c=>c[0]===t.cat))),t.id);
  assert(ids(t.name,t.cat).includes(t.id),t.id);
 }
 assert.equal(rows("").length,230);
 assert.equal(rows("","all","latest").length,90);
 assert.deepEqual(new Set(ids("","all","featured")),new Set(publicGalleryTemplates.filter(t=>t.cat!=="video"&&c.featured[t.cat]?.includes(t.id)).map(t=>t.id)));
 assert.equal(rows("zzzz qqqq").length,0);
 assert.equal(rows("wedding","birthday").length,0);
 assert(rows("ਵਿਆਹ","all","all","hindu").every(t=>t.faith==="hindu"));
 const latest=rows("ਉਦਘਾਟਨ","all","latest");assert(latest.every((x,i)=>i===0||latest[i-1].batch>=x.batch));
 assert(rows("blue ਟਰੈਕਟਰ").length>0);assert(rows("blue ਟਰੈਕਟਰ").every(t=>t.cat==="agri"));
});
