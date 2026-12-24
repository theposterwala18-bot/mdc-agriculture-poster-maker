import test from "node:test";
import assert from "node:assert/strict";
import {galleryTemplates} from "../dist/catalog-v9-data.js";
import {normalizeCuration,orderedTemplates,homeFeatured,changeFeatured,byId,clone,isPublicTemplate,publicGalleryTemplates,publicCategoryCover} from "../dist/catalog-v9-core.js";

test("Retire only the 75 reviewed old wedding frames from public browsing, not their IDs or editor routes",()=>{
 const hidden=galleryTemplates.filter(t=>!isPublicTemplate(t));
 assert.equal(hidden.length,75);
 assert(hidden.every(t=>t.cat==="wedding"&&t.faith==="classic"&&byId.get(t.id)?.href===t.href&&new URL(t.href,"https://theposterwala.in").searchParams.get("template")===t.id.slice(1)));
 assert.equal(galleryTemplates.length,333);
 assert.equal(publicGalleryTemplates.length,258);
 const c=normalizeCuration(null);
 const rows=orderedTemplates({cat:"wedding",sort:"all"},c);
 assert.equal(rows.length,65);
 for(const faith of ["sikh","hindu","muslim","christian"])assert(orderedTemplates({cat:"wedding",sort:"all",faith},c).length>=15);
 assert.equal(orderedTemplates({cat:"wedding",sort:"all",query:"Maroon Gold"},c).length,0);
 assert.equal(orderedTemplates({cat:"wedding",sort:"all",query:"Royal Lantern Wedding with Couple"},c).length,0);
 assert(rows.some(t=>t.id==="w401")&&rows.some(t=>t.id==="w575"));
 assert.equal(orderedTemplates({cat:"video",sort:"all"},c).length,60);
 assert(orderedTemplates({cat:"all",sort:"all"},c).every(isPublicTemplate));
});

test("Keep saved owner archive selections/cover metadata intact; show only public choices",()=>{
 const initial=normalizeCuration(null);
 const fixture=clone(initial);
 fixture.featured.wedding=["w209","w502","w503","w210","w505"];
 fixture.cover.wedding="w209";
 fixture.revision=17;
 const saved=normalizeCuration(fixture);
 assert.deepEqual(saved,fixture);
 assert.equal(publicCategoryCover(saved,"wedding").id,"w502");
 assert.deepEqual(orderedTemplates({cat:"wedding",sort:"featured"},saved).map(t=>t.id),["w502","w503","w505"]);
 assert.deepEqual(homeFeatured(saved).filter(t=>t.cat==="wedding").map(t=>t.id),["w502","w503","w505"]);
 assert(!changeFeatured(saved,"wedding","w211","toggle"));
 assert(!changeFeatured(saved,"wedding","w210","cover"));
 assert.deepEqual(saved,fixture);
 // Explicit owner action can still remove an archived selection or choose a visible cover.
 assert(changeFeatured(saved,"wedding","w209","toggle"));
 assert(changeFeatured(saved,"wedding","w503","cover"));
 assert.equal(saved.cover.wedding,"w503");
});
