import {createDesignShareButton} from "./design-share-20261228.js";
import {galleryTemplates} from "./catalog-v9-data-20261228.js";
import {GALLERY_ENDPOINT} from "./catalog-v9-endpoint.js?v=2";
import {categories,browseCategories,byId,normalizeCuration,orderedTemplates,changeFeatured,homeFeatured,homeModuleFeatured,setHomeLimit,clone,isPublicTemplate,publicGalleryTemplates,publicCategoryCover} from "./catalog-v9-core-20261228.js";
import {startGalleryMotion,stopGalleryMotion} from "./catalog-v9-motion.js?v=1";
const $=id=>document.getElementById(id);
const root=$("catalogV9");
if(root){
 const state={cat:"all",sort:"featured",query:"",faith:"all"};
 let curation=normalizeCuration(null),ownerDraft=null,serverReady=false,saving=false;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
 function img(t){const n=el("img");n.src=t.thumb;n.alt=t.name+" template";n.loading="lazy";n.decoding="async";n.width=240;n.height=t.cat==="video"?426:360;return n}
 function title(t){return browseCategories.find(x=>x[0]===t.cat)?.[1]||t.cat}
 function card(t){
  if(t.cat==="video"){
   const n=el("article","v9-card v9-video-feature-card");n.dataset.templateId=t.id;
   const holder=el("div","v9-poster-thumb"),preview=el("canvas");preview.width=240;preview.height=426;preview.hidden=true;holder.append(img(t),preview);
   const link=el("a","v9-video-edit",t.name+" · Edit");link.href=t.href;link.setAttribute("aria-label","Edit "+t.name);
   const button=el("button","v9-video-preview","▶ Preview");button.type="button";button.setAttribute("aria-pressed","false");button.onclick=()=>startGalleryMotion(t.styleId,preview,button);
   if(matchMedia("(hover:hover) and (pointer:fine)").matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches){holder.addEventListener("mouseenter",()=>startGalleryMotion(t.styleId,preview,button));holder.addEventListener("mouseleave",stopGalleryMotion)}
   n.append(holder,link,button,createDesignShareButton(t));return n;
  }
  const n=el("article","v9-card v9-static-design");n.dataset.templateId=t.id;
  const link=el("a","v9-card-link");link.href=t.href;link.setAttribute("aria-label","Edit "+t.name);
  link.append(img(t),el("strong","",t.name),el("small","",title(t)));
  if(curation.featured[t.cat]?.includes(t.id))link.append(el("span","v9-tag","★ Featured"));else if(t.batch)link.append(el("span","v9-tag","✦ New"));
  const edit=el("a","v9-create-action","Edit & Create →");edit.href=t.href;edit.setAttribute("aria-label","Edit and create "+t.name);
  n.append(link,edit,createDesignShareButton(t));return n;
 }
 function choose(cat,scroll=true){state.cat=cat;state.sort=cat==="all"?"featured":"all";state.query="";state.faith="all";$("v9Search").value="";render();if(scroll)$("catalogV9").scrollIntoView({block:"start"});}
 function categoryCard(cat,label,pa){
  const t=publicCategoryCover(curation,cat),node=el("button","v9-card");
  node.type="button";node.dataset.cover=t.id;node.id="v9-category-"+cat;node.setAttribute("aria-label",label+" category");node.onclick=()=>choose(cat);
  node.append(img(t),el("strong","",label),el("small","",pa),el("small","",publicGalleryTemplates.filter(x=>x.cat===cat).length+" Designs · Browse →"));return node
 }
 function renderCats(){
  const b=$("v9Categories"),oldScroll=b.scrollLeft;b.replaceChildren();
  for(const [cat,label,pa] of [["all","All","ਸਾਰੇ"],...browseCategories]){
   const short={path:"Akhand Path",sale:"Item Sale",agri:"Agri Sale",notice:"Public Notice",video:"Wedding Video"};const n=el("button","",short[cat]||label);n.type="button";n.dataset.cat=cat;n.setAttribute("aria-label",label);n.setAttribute("aria-pressed",String(state.cat===cat));n.append(el("small","",({bhog:"ਅੰਤਿਮ ਅਰਦਾਸ",path:"ਅਖੰਡ ਪਾਠ",sale:"ਆਈਟਮ ਸੇਲ",agri:"ਖੇਤੀ ਸੰਦ",notice:"ਸੂਚਨਾ"})[cat]||pa));n.onclick=()=>{choose(cat,false);b.querySelector('[data-cat="'+cat+'"]')?.focus({preventScroll:true})};b.append(n);
  }
  b.scrollLeft=oldScroll;
 }
 function renderFaith(){
  const box=$("v9Faith");box.replaceChildren();box.hidden=!["wedding","video"].includes(state.cat);
  if(box.hidden)return;
  for(const [k,label] of [["all","All traditions"],["sikh","Sikh"],["hindu","Hindu"],["muslim","Muslim"],["christian","Christian"],...(state.cat==="wedding"&&publicGalleryTemplates.some(t=>t.cat==="wedding"&&t.faith==="classic")?[["classic","Classic & functions"]]:[])]){
   const b=el("button","",label);b.type="button";b.setAttribute("aria-pressed",String(state.faith===k));b.onclick=()=>{state.faith=k;render()};box.append(b);
  }
 }
 function render(){
  stopGalleryMotion();renderCats();renderFaith();
  root.querySelectorAll("[data-v9-sort]").forEach(b=>{b.setAttribute("aria-pressed",String(b.dataset.v9Sort===state.sort));b.disabled=b.dataset.v9Sort==="featured"&&state.cat!=="all"&&!categories.some(c=>c[0]===state.cat);});
  $("v9Clear").hidden=!state.query;$("v9Back").hidden=state.cat==="all"&&!state.query;
  const isHome=state.cat==="all"&&state.sort==="featured"&&!state.query;
  const grid=$("v9Grid");grid.replaceChildren();grid.classList.toggle("v9-categories",isHome);root.classList.toggle("v9-home-mode",isHome);
  $("v9HomeFeatured").hidden=!isHome;$("v9CategoryHeading").hidden=!isHome;
  if(isHome){
   const homeRows=homeFeatured(curation);$("v9Count").textContent=homeRows.length+" designs";
   for(const [cat,label,pa] of categories.filter(x=>x[0]!=="video"))grid.append(categoryCard(cat,label,pa));
   const featured=$("v9FeaturedGrid");featured.replaceChildren(...homeRows.map(card));
  }else{
   const rows=orderedTemplates(state,curation);$("v9Count").textContent=rows.length+" designs · "+(state.sort==="latest"?"Latest":state.sort==="featured"&&!state.query?"Featured":"All Designs");
   if(!rows.length)grid.append(el("p","","No designs match. Choose All Designs or try another search."));
   else for(const t of rows)grid.append(card(t));
  }
 }
 function renderVideoShelf(){const box=$("v9VideoCovers");if(!box)return;box.classList.add("v9-video-cards");box.replaceChildren(...curation.featured.video.slice(0,3).map(id=>card(byId.get(id))).filter(Boolean))}
 function eligible(){const auth=window.ThePosterWalaAuth;return Boolean(auth?.getCurrentUser?.()&&auth?.getServerSession?.()?.isOwner)}
 function syncOwner(){
  const authOK=eligible();$("v9OwnerEntry").hidden=!(authOK&&serverReady);
  if(!authOK){ownerDraft=null;$("v9OwnerPanel").hidden=true;}
 }
 function renderOwner(){
  if(!ownerDraft)return;
  const cat=$("v9OwnerModule").value||"wedding",q=$("v9OwnerSearch").value.trim().toLowerCase(),list=ownerDraft.featured[cat],homeRows=homeModuleFeatured(ownerDraft,cat),homeRank=new Map(homeRows.map((t,i)=>[t.id,i+1])),pool=galleryTemplates.filter(t=>t.cat===cat&&(isPublicTemplate(t)||list.includes(t.id))&&(!q||matchesOwnerQuery(t,q)));
  const rank=t=>list.includes(t.id)?list.indexOf(t.id):999;
  pool.sort((a,b)=>rank(a)-rank(b));
  $("v9HomeLimit").value=String(ownerDraft.homeLimits[cat]);
  $("v9HomeLimit").disabled=$("v9OwnerModule").disabled=$("v9OwnerSearch").disabled=saving;
  $("v9OwnerHomeTotal").textContent=String(homeFeatured(ownerDraft).length);
  $("v9OwnerSummary").textContent=homeRows.length+" of "+ownerDraft.homeLimits[cat]+" on homepage · "+list.length+"/20 selected · Cover: "+(byId.get(ownerDraft.cover[cat])?.name||"Default");
  const preview=$("v9OwnerHomePreview");preview.replaceChildren();
  const heading=el("strong","","Homepage order · ਪਹਿਲਾਂ ਕਿਹੜਾ ਆਵੇਗਾ");
  preview.append(heading);
  if(!homeRows.length)preview.append(el("p","v9-owner-help","No designs from this module will appear in homepage Featured. All designs remain available."));
  else{
   const tiles=el("div","v9-owner-home-tiles");
   for(const t of homeRows){const tile=el("div","v9-owner-home-tile");tile.dataset.templateId=t.id;tile.append(el("span","v9-home-rank","#"+homeRank.get(t.id)),img(t),el("span","",t.name));tiles.append(tile)}
   preview.append(tiles);
  }
  if(homeRows.length<ownerDraft.homeLimits[cat])preview.append(el("small","v9-owner-help","Select "+(ownerDraft.homeLimits[cat]-homeRows.length)+" more public design(s) to fill all requested spots."));
  const target=$("v9OwnerList");target.replaceChildren();
  function changed(){renderOwner();$("v9OwnerList").scrollTop=0;$("v9OwnerStatus").textContent="Unsaved changes · Save to publish"}
  for(const t of pool){
   const node=el("div","v9-owner-row"),body=el("div","v9-owner-row-body"),n=list.indexOf(t.id);node.dataset.templateId=t.id;
   const info=el("div","v9-owner-row-info");
   info.append(el("strong","",t.name));
   const tags=el("div","v9-owner-row-tags");
   if(homeRank.has(t.id))tags.append(el("span","v9-owner-home-tag","Home #"+homeRank.get(t.id)));
   if(ownerDraft.cover[cat]===t.id)tags.append(el("span","v9-owner-cover-tag","Category Cover"));
   if(n>=0&&!homeRank.has(t.id))tags.append(el("span","v9-owner-position-tag","Featured #"+(n+1)));
   if(n<0)tags.append(el("span","v9-owner-muted","Not featured"));
   info.append(tags);if(!isPublicTemplate(t))info.append(el("small","v9-retired-note","Legacy · hidden from public gallery"));
   body.append(info);
   const actions=el("div","v9-owner-row-actions");
   for(const [action,label,pressed,disabled] of [["toggle",n>=0?"Remove Featured":"+ Feature",n>=0,false],["cover",ownerDraft.cover[cat]===t.id?"✓ Cover":"Set Cover",ownerDraft.cover[cat]===t.id,!isPublicTemplate(t)],["up","↑",null,n<=0],["down","↓",null,n<0||n===list.length-1]]){
    const b=el("button","",label);b.type="button";b.disabled=disabled||saving;if(pressed!==null)b.setAttribute("aria-pressed",String(pressed));
    b.setAttribute("aria-label",action==="up"?"Move "+t.name+" earlier":action==="down"?"Move "+t.name+" later":label+" "+t.name);
    b.onclick=()=>{if(changeFeatured(ownerDraft,cat,t.id,action))changed();else $("v9OwnerStatus").textContent="Up to 20 selected designs per module."};actions.append(b);
   }
   if(n>=0||list.length<20&&isPublicTemplate(t)){
    const label=el("label","v9-owner-position","Position"),sel=el("select","");sel.setAttribute("aria-label","Featured position for "+t.name);sel.disabled=saving;
    if(n<0){const empty=el("option","","Choose");empty.value="";sel.append(empty)}
    for(let i=0;i<list.length+(n<0?1:0);i++){const opt=el("option","",String(i+1));opt.value=String(i+1);sel.append(opt)}sel.value=n<0?"":String(n+1);
    sel.onchange=()=>{if(sel.value&&changeFeatured(ownerDraft,cat,t.id,"position",Number(sel.value)-1))changed()};label.append(sel);actions.append(label);
   }
   body.append(actions);node.append(img(t),body);target.append(node);
  }
 }
 function matchesOwnerQuery(t,q){return [t.name,t.terms].join(" ").toLowerCase().includes(q)}
 async function loadPublished(){
  if(!GALLERY_ENDPOINT)return;
  try{const res=await fetch(GALLERY_ENDPOINT,{cache:"no-store"});if(!res.ok)throw Error("Gallery service unavailable");const data=await res.json();if(data?.success!==true)throw Error("Gallery configuration unavailable");curation=normalizeCuration(data.config);serverReady=true;render();renderVideoShelf();}
  catch{serverReady=false}
  syncOwner()
 }
 async function saveOwner(){
  if(saving||!eligible()||!ownerDraft||!serverReady)return;
  saving=true;$("v9OwnerSave").disabled=true;$("v9OwnerStatus").textContent="Saving…";renderOwner();
  try{
   const token=await window.ThePosterWalaAuth.getIdToken();if(!token||!eligible())throw Error("Owner login required");
   const result=await fetch(GALLERY_ENDPOINT,{method:"PUT",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(ownerDraft)});
   const data=await result.json();if(!result.ok||data.success!==true)throw Error(data?.error||"Save failed");
   const verify=await fetch(GALLERY_ENDPOINT,{cache:"no-store"});const check=await verify.json();
   if(!verify.ok||check?.config?.revision!==data.config.revision||JSON.stringify(check?.config?.featured)!==JSON.stringify(data.config.featured)||JSON.stringify(check?.config?.cover)!==JSON.stringify(data.config.cover)||JSON.stringify(check?.config?.homeLimits)!==JSON.stringify(data.config.homeLimits))throw Error("Save verification pending; refresh before retry.");
   curation=normalizeCuration(check.config);ownerDraft=clone(curation);$("v9OwnerStatus").textContent="Saved and verified. Customers will see the new order.";render();renderVideoShelf();
  }catch(e){$("v9OwnerStatus").textContent=e.message||"Could not save. Try again."}
  finally{saving=false;$("v9OwnerSave").disabled=false;renderOwner()}
 }
 root.querySelectorAll("[data-v9-sort]").forEach(b=>b.onclick=()=>{state.sort=b.dataset.v9Sort;render()});
 $("v9Search").addEventListener("input",()=>{state.query=$("v9Search").value;render()});
 $("v9Clear").onclick=()=>{$("v9Search").value="";state.query="";render();$("v9Search").focus()};
 $("v9Back").onclick=()=>choose("all");
 $("v9OwnerModule").replaceChildren(...categories.map(([id,label])=>{const x=el("option","",label);x.value=id;return x}));
 $("v9HomeLimit").replaceChildren(...Array.from({length:11},(_,n)=>{const o=el("option","",n===0?"0 · Hide":String(n));o.value=String(n);return o}));
 $("v9HomeLimit").onchange=()=>{if(ownerDraft&&setHomeLimit(ownerDraft,$("v9OwnerModule").value,Number($("v9HomeLimit").value))){renderOwner();$("v9OwnerStatus").textContent="Unsaved changes · Save to publish"}};
 $("v9OwnerOpen").onclick=()=>{if(!eligible()||!serverReady)return;ownerDraft=clone(curation);$("v9OwnerPanel").hidden=false;$("v9OwnerModule").value=categories.some(c=>c[0]===state.cat)?state.cat:"wedding";$("v9OwnerStatus").textContent="";renderOwner();$("v9OwnerPanel").scrollIntoView({block:"start"})};
 $("v9OwnerClose").onclick=()=>{ownerDraft=null;$("v9OwnerPanel").hidden=true};
 $("v9OwnerModule").onchange=()=>{$("v9OwnerSearch").value="";renderOwner();$("v9OwnerList").scrollTop=0};
 $("v9OwnerSearch").oninput=renderOwner;$("v9OwnerSave").onclick=saveOwner;
 window.addEventListener("tpw-server-session",syncOwner);window.addEventListener("tpw-auth-changed",syncOwner);
 function legacyAnchor(){
  const hash=location.hash;
  if(hash==="#moduleGroups"||hash.startsWith("#module-group-")){
   $("v9MoreModules").open=true;
   if(hash.startsWith("#module-group-"))requestAnimationFrame(()=>$("v9MoreModules").scrollIntoView({block:"start"}));
  }
 }
 document.querySelectorAll('a[href^="#module-group-"],a[href="#moduleGroups"]').forEach(link=>link.addEventListener("click",()=>{$("v9MoreModules").open=true}));
 window.addEventListener("hashchange",legacyAnchor);
 // A brand click on the public root can otherwise be a hash-only navigation;
 // reset in-memory category/search and bring the visitor back to the hero.
 document.querySelector(".home-brand")?.addEventListener("click",event=>{
  if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.shiftKey||event.altKey||event.metaKey||document.body.classList.contains("gallery-agri-open"))return;
  const destination=new URL(event.currentTarget.href,location.href);
  if(destination.origin!==location.origin||destination.pathname!==location.pathname||location.search)return;
  event.preventDefault();if(location.hash)history.replaceState(history.state,"",destination.pathname);
  choose("all",false);$("v9MoreModules").open=false;window.scrollTo({top:0,left:0,behavior:"instant"});
 });
 document.querySelectorAll("[data-v9-menu-cat]").forEach(link=>link.addEventListener("click",()=>{if(document.body.classList.contains("v9-catalog-ready"))choose(link.dataset.v9MenuCat)}));
 try{render();renderVideoShelf();document.body.classList.add("v9-catalog-ready");$("v9MoreModules").open=false;legacyAnchor();loadPublished();syncOwner()}catch(e){console.error("Catalog initialization failed",e);$("v9MoreModules").open=true;}
}
