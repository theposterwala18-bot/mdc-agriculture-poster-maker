import {matchesCatalogSearch,templateSearchFields,normalizeSearch} from "./catalog-smart-search.js?v=1";
import {galleryTemplates} from "./catalog-v9-data-20261228.js";
import {initialGalleryCuration,upgradeLegacyCuration} from "./catalog-v9-default.js?v=2";
export const categories=[
 ["wedding","Wedding","ਵਿਆਹ"],["birthday","Birthday","ਜਨਮ ਦਿਨ"],["bhog","Death / Bhog","ਭੋਗ / ਅੰਤਿਮ ਅਰਦਾਸ"],["path","Akhand Path / Sukhmani Sahib","ਖੁਸ਼ੀ / ਅਖੰਡ ਪਾਠ"],["sale","General Item Sale","ਜਨਰਲ ਆਈਟਮ ਸੇਲ"],["agri","Agri Implement Sale","ਖੇਤੀਬਾੜੀ ਸੰਦ"],["notice","Public Notice","ਜਨਤਕ ਸੂਚਨਾ"],["video","Wedding Video","ਵੀਡੀਓ ਸੱਦਾ"]
,
 ["missing","Missing Person","ਗੁੰਮਸ਼ੁਦਾ ਵਿਅਕਤੀ"],["animal-sale","Dog / Animal Sale","ਪਸ਼ੂ / ਜਾਨਵਰ ਸੇਲ"]
];
export const browseCategories=categories;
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
 if(value?.featured&&!value.homeLimits)value=upgradeLegacyCuration(value);
 const out=clone(initialGalleryCuration);out.revision=Number.isInteger(value?.revision)&&value.revision>=0?value.revision:0;
 for(const [cat] of categories){
  if(Array.isArray(value?.featured?.[cat]))out.featured[cat]=[...new Set(value.featured[cat])].filter(id=>byId.get(id)?.cat===cat).slice(0,20);
  if(byId.get(value?.cover?.[cat])?.cat===cat)out.cover[cat]=value.cover[cat];
  if(Number.isInteger(value?.homeLimits?.[cat])&&value.homeLimits[cat]>=0&&value.homeLimits[cat]<=10)out.homeLimits[cat]=value.homeLimits[cat];
 }
 return out;
}
export function setHomeLimit(c,cat,n){
 if(!Object.hasOwn(c.homeLimits,cat)||!Number.isInteger(n)||n<0||n>10)return false;
 c.homeLimits[cat]=n;return true;
}
export function homeModuleFeatured(c,cat){
 return (c.featured[cat]||[]).map(id=>byId.get(id)).filter(isPublicTemplate).slice(0,c.homeLimits[cat]??0);
}
export function orderedTemplates(state,curation,all=galleryTemplates){
 const q=normalizeSearch(state.query);
 const rows=all.filter(t=>isPublicTemplate(t)&&(state.cat==="all"?state.sort==="latest"||Boolean(q)||t.cat!=="video":state.cat===t.cat)&&(!state.faith||state.faith==="all"||t.faith===state.faith)&&(!q||matchesCatalogSearch(state.query,templateSearchFields(t,browseCategories.find(c=>c[0]===t.cat)))));
 const rank=t=>{const i=curation.featured[t.cat]?.indexOf(t.id)??-1;return i<0?10000:i};
 if(state.sort==="latest")return rows.filter(t=>!!t.batch).sort((a,b)=>String(b.batch).localeCompare(String(a.batch)));
 if(state.sort==="featured"&&!q)return rows.filter(t=>rank(t)<10000).sort((a,b)=>rank(a)-rank(b));
 return rows.sort((a,b)=>rank(a)-rank(b));
}
export function changeFeatured(c,cat,id,action,position){
 if(byId.get(id)?.cat!==cat)return false;
 const list=c.featured[cat];if(!Array.isArray(list))return false;const i=list.indexOf(id);
 if(action==="toggle"){
  if(i>=0){list.splice(i,1);return true}
  if(list.length>=20||!isPublicTemplate(byId.get(id)))return false;list.push(id);return true;
 }
 if(action==="cover"){if(!isPublicTemplate(byId.get(id)))return false;c.cover[cat]=id;return true}
 if(action==="position"){
  if(!Number.isInteger(position)||position<0||position>list.length||position===i)return false;
  if(i<0){if(list.length>=20||!isPublicTemplate(byId.get(id)))return false;list.splice(position,0,id);return true}
  if(position>=list.length)return false;list.splice(i,1);list.splice(position,0,id);return true;
 }
 const delta=action==="up"?-1:action==="down"?1:0,to=i+delta;
 if(!delta||i<0||to<0||to>=list.length)return false;[list[i],list[to]]=[list[to],list[i]];return true
}
export function homeFeatured(c){
 return categories.flatMap(([cat])=>homeModuleFeatured(c,cat));
}
