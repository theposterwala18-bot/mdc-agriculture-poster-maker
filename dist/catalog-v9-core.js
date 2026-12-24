import {matchesCatalogSearch,templateSearchFields,normalizeSearch} from "./catalog-smart-search.js?v=1";
import {galleryTemplates} from "./catalog-v9-data.js?v=3";
import {initialGalleryCuration} from "./catalog-v9-default.js";
export const categories=[
 ["wedding","Wedding","ਵਿਆਹ"],["birthday","Birthday","ਜਨਮ ਦਿਨ"],["bhog","Death / Bhog","ਭੋਗ / ਅੰਤਿਮ ਅਰਦਾਸ"],["path","Akhand Path / Sukhmani Sahib","ਖੁਸ਼ੀ / ਅਖੰਡ ਪਾਠ"],["sale","General Item Sale","ਜਨਰਲ ਆਈਟਮ ਸੇਲ"],["agri","Agri Implement Sale","ਖੇਤੀਬਾੜੀ ਸੰਦ"],["notice","Public Notice","ਜਨਤਕ ਸੂਚਨਾ"],["video","Wedding Video","ਵੀਡੀਓ ਸੱਦਾ"]
];
// Additional modules are visible for filters/search but never persisted as
// new curation keys. Keep the existing eight-category Worker schema intact.
export const browseCategories=[...categories,
 ["missing","Missing Person","ਗੁੰਮਸ਼ੁਦਾ ਵਿਅਕਤੀ"],["animal-sale","Dog / Animal Sale","ਪਸ਼ੂ / ਜਾਨਵਰ ਸੇਲ"]
];
export const byId=new Map(galleryTemplates.map(t=>[t.id,t]));
// The old wedding families are near-identical plain frames. Keep their stable
// IDs, editor routes, and existing owner curation intact, but retire them from
// the public catalogue. Rich w401–404 and w501–575 remain visible.
export function isPublicTemplate(t){
 if(t?.cat!=="wedding")return Boolean(t);
 const match=/^w(\d+)$/.exec(t.id);
 const n=match?Number(match[1]):NaN;
 return !((n>=101&&n<=120)||(n>=201&&n<=252)||(n>=301&&n<=303));
}
export const publicGalleryTemplates=galleryTemplates.filter(isPublicTemplate);
export function publicCategoryCover(c,cat){
 const choice=byId.get(c.cover[cat]);
 return choice?.cat===cat&&isPublicTemplate(choice)?choice:(c.featured[cat]||[]).map(id=>byId.get(id)).find(isPublicTemplate)||publicGalleryTemplates.find(t=>t.cat===cat);
}
export const clone=v=>JSON.parse(JSON.stringify(v));
export function normalizeCuration(value){
 const out=clone(initialGalleryCuration);out.revision=Number.isInteger(value?.revision)&&value.revision>=0?value.revision:0;
 for(const [cat] of categories){
  const rows=Array.isArray(value?.featured?.[cat])?[...new Set(value.featured[cat])].filter(id=>byId.get(id)?.cat===cat).slice(0,20):[];
  if(rows.length){out.featured[cat]=rows;out.cover[cat]=rows.includes(value.cover?.[cat])?value.cover[cat]:rows[0]}
 }
 return out;
}
export function orderedTemplates(state,curation,all=galleryTemplates){
 const q=normalizeSearch(state.query);
 const rows=all.filter(t=>isPublicTemplate(t)&&(state.cat==="all"?state.sort==="latest"||Boolean(q)||t.cat!=="video":state.cat===t.cat)&&(!state.faith||state.faith==="all"||t.faith===state.faith)&&(!q||matchesCatalogSearch(state.query,templateSearchFields(t,browseCategories.find(c=>c[0]===t.cat)))));
 const rank=t=>{const i=curation.featured[t.cat]?.indexOf(t.id)??-1;return i<0?10000:i};
 if(state.sort==="latest")return rows.filter(t=>!!t.batch).sort((a,b)=>String(b.batch).localeCompare(String(a.batch)));
 if(state.sort==="featured"&&!q)return rows.filter(t=>rank(t)<10000).sort((a,b)=>rank(a)-rank(b));
 return rows.sort((a,b)=>rank(a)-rank(b));
}
export function changeFeatured(c,cat,id,action){
 if(byId.get(id)?.cat!==cat)return false;
 const list=c.featured[cat];if(!Array.isArray(list))return false;const i=list.indexOf(id);
 if(action==="toggle"){
  if(i>=0){if(list.length===1)return false;list.splice(i,1);if(c.cover[cat]===id)c.cover[cat]=list[0];return true}
  if(list.length>=20||!isPublicTemplate(byId.get(id)))return false;list.push(id);return true;
 }
 if(action==="cover"){if(i<0||!isPublicTemplate(byId.get(id)))return false;c.cover[cat]=id;return true}
 const delta=action==="up"?-1:action==="down"?1:0,to=i+delta;
 if(!delta||i<0||to<0||to>=list.length)return false;[list[i],list[to]]=[list[to],list[i]];return true
}
export function homeFeatured(c){
 const budget={wedding:4,birthday:3,bhog:3,path:2,sale:3,agri:2,notice:1};
 return Object.entries(budget).flatMap(([cat,n])=>c.featured[cat].map(id=>byId.get(id)).filter(isPublicTemplate).slice(0,n));
}
