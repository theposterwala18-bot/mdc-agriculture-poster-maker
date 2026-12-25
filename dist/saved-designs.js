/* Local editable drafts only. This module has no checkout, entitlement, download or cloud API. */
const DB='tpw-editable-designs-v1', STORE='drafts', META='summaries', LIMIT=12, MAX_BYTES=25*1024*1024, ACCOUNT_BYTES=100*1024*1024;
const uidNow=()=>window.ThePosterWalaAuth?.getCurrentUser()?.uid||null;
const ID=/^[a-f0-9-]{36}$/i;
const MODULES=new Set(['vehicle-sale','animal-sale','wedding','path','general-invite','missing','condolence','meeting','protest','announcement','agri-sale','general-sale','death']);
const safeKey=k=>!['__proto__','constructor','prototype'].includes(k);
const media=/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
export function designRoute(scope,template){
 const id=String(template);
 if(!/^(?:[0-9]{1,6}|[a-z0-9-]{8,100})$/.test(id))throw Error('Invalid template');
 if(scope==='agri-sale'||scope==='general-sale'||scope==='death'){
  if(!/^\d+$/.test(id))throw Error('Invalid template');
  return (scope==='agri-sale'?'index.html?module=agri-sale&':scope==='general-sale'?'general-sale.html?':'death-bhog.html?')+'template='+id;
 }
 if(scope.startsWith('rich:')){
  const [,module,rich]=scope.split(':');
  if(!MODULES.has(module)||rich!==id||!id.startsWith('tpw-'))throw Error('Invalid design');
  return 'universal-poster.html?module='+module+'&rich='+id;
 }
 const module=scope.replace(/^universal:/,'');
 if(scope.startsWith('universal:')&&MODULES.has(module)&&/^\d+$/.test(id))return 'universal-poster.html?module='+module+'&template='+id;
 throw Error('Invalid editor');
}
function openDB(){return new Promise((resolve,reject)=>{
 if(!window.indexedDB)return reject(Error('Private storage is unavailable'));
 const req=indexedDB.open(DB,1);
 req.onupgradeneeded=()=>{const db=req.result;db.createObjectStore(STORE,{keyPath:'id'});db.createObjectStore(META,{keyPath:'id'});};
 req.onsuccess=()=>resolve(req.result);req.onerror=req.onblocked=()=>reject(Error('Saved designs cannot be opened'));
});}
async function transact(mode,fn){
 const db=await openDB();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction([STORE,META],mode),store=tx.objectStore(STORE),meta=tx.objectStore(META);let result;
  const fail=e=>{try{tx.abort()}catch{}reject(e)};
  tx.oncomplete=()=>{db.close();resolve(result)};
  tx.onabort=tx.onerror=()=>{db.close();reject(tx.error||Error('Could not save design'))};
  try{fn(store,v=>{result=v},fail,meta)}catch(e){fail(e)}
 });
}
const belongs=(row,uid)=>Boolean(row&&row.uid===uid&&row.version===1&&ID.test(row.id));
const ownRows=(rows,uid)=>rows.filter(r=>belongs(r,uid));
export async function listDrafts(uid){
 if(!uid)return [];
 return transact('readonly',(_store,set,_fail,meta)=>{const q=meta.getAll();q.onsuccess=()=>set(ownRows(q.result,uid).sort((a,b)=>b.savedAt-a.savedAt).map(({id,scope,template,label,savedAt})=>({id,scope,template,label,savedAt})));});
}
async function readDraft(uid,id){
 if(!uid||!ID.test(id))return null;
 return transact('readonly',(store,set)=>{const q=store.get(id);q.onsuccess=()=>set(belongs(q.result,uid)?q.result:null)});
}
async function writeDraft(record){
 return transact('readwrite',(store,set,fail,meta)=>{
  const q=meta.getAll();q.onsuccess=()=>{
   const rows=ownRows(q.result,record.uid),old=q.result.find(r=>r.id===record.id);
   if(old&&!belongs(old,record.uid))return fail(Error('Draft belongs to a different account'));
   const others=rows.filter(r=>r.id!==record.id);
   if(others.length>=LIMIT)return fail(Error('12 saved designs maximum. Remove an old draft first.'));
   if(others.reduce((sum,r)=>sum+(r.bytes||0),0)+record.bytes>ACCOUNT_BYTES)return fail(Error('Saved design storage is full. Remove an old draft first.'));
   if(uidNow()!==record.uid)return fail(Error('Account changed. Save again.'));
   const {payload,...summary}=record;store.put(record);meta.put(summary);set(true);
  };
 });
}
async function deleteDraft(uid,id){
 return transact('readwrite',(store,set,fail,meta)=>{const q=meta.get(id);q.onsuccess=()=>{if(uidNow()!==uid||!belongs(q.result,uid))return fail(Error('Draft unavailable'));store.delete(id);meta.delete(id);set(true)}});
}
// Capture readable decoded images as local lossless PNGs, never remote URLs.
// Preserve source Files for re-editing when the original editor already has them.
export function encodeDraft(value){
 let bytes=0;const seen=new WeakMap();
 function encode(v,depth){
  if(depth>12)throw Error('Draft is too complex');
  if(v===null||typeof v==='boolean')return v;
  if(typeof v==='string'){bytes+=v.length*2;if(bytes>MAX_BYTES)throw Error('Design is too large to save');return v}
  if(typeof v==='number'&&Number.isFinite(v))return v;
  if(v instanceof Blob){bytes+=v.size;if(bytes>MAX_BYTES)throw Error('Design is too large to save');return {kind:'file',blob:v}}
  if(typeof HTMLImageElement!=='undefined'&&v instanceof HTMLImageElement){
   if(seen.has(v))return seen.get(v);
   if(!v.naturalWidth||!v.naturalHeight||v.naturalWidth*v.naturalHeight>25000000)throw Error('Wait for photos to finish loading or use a smaller photo');
   const c=document.createElement('canvas');c.width=v.naturalWidth;c.height=v.naturalHeight;c.getContext('2d').drawImage(v,0,0);
   const data=c.toDataURL('image/png');c.width=c.height=1;
   if(!media.test(data))throw Error('Photo cannot be saved in this browser');
   bytes+=data.length*2;if(bytes>MAX_BYTES)throw Error('Design is too large to save');
   const result={kind:'image',data};seen.set(v,result);return result;
  }
  if(Array.isArray(v)){if(v.length>100)throw Error('Too many draft entries');return v.map(a=>encode(a,depth+1))}
  if(v&&Object.getPrototypeOf(v)===Object.prototype){
   const out={};for(const [k,x] of Object.entries(v)){if(!safeKey(k)||k==='kind')throw Error('Invalid draft field');if(x!==undefined)out[k]=encode(x,depth+1)}return out;
  }
  throw Error('Unsupported draft data');
 }
 const payload=encode(value,0);return {payload,bytes};
}
export async function decodeDraft(value){
 const seen=new WeakMap();
 async function decode(v,depth){
  if(depth>12)throw Error('Invalid draft');
  if(v===null||typeof v==='boolean'||typeof v==='string'||typeof v==='number'&&Number.isFinite(v))return v;
  if(Array.isArray(v)){if(v.length>100)throw Error('Invalid draft');return Promise.all(v.map(a=>decode(a,depth+1)))}
  if(!v||Object.getPrototypeOf(v)!==Object.prototype)throw Error('Invalid draft');
  if(v.kind==='file'&&v.blob instanceof Blob)return v.blob;
  if(v.kind==='image'){
   if(typeof v.data!=='string'||v.data.length>MAX_BYTES||!media.test(v.data))throw Error('Invalid saved photo');
   if(!seen.has(v))seen.set(v,new Promise((resolve,reject)=>{const img=new Image(),timer=setTimeout(()=>reject(Error('Saved photo failed to load')),10000);img.onload=()=>{clearTimeout(timer);resolve(img)};img.onerror=()=>{clearTimeout(timer);reject(Error('Saved photo failed to load'))};img.src=v.data;}));
   return seen.get(v);
  }
  if(Object.hasOwn(v,'kind'))throw Error('Invalid draft data');
  const out={};for(const [k,x] of Object.entries(v)){if(!safeKey(k))throw Error('Invalid draft field');out[k]=await decode(x,depth+1)}return out;
 }
 return decode(value,0);
}
export function matchingState(saved,model){
 if(saved===null||!saved||typeof saved!=='object'||Array.isArray(saved))throw Error('Invalid saved editor state');
 const validate=(v,m,k)=>{
  if(m===null){const ok=k==='sourceFile'?v instanceof Blob&&v.type.startsWith('image/'):typeof HTMLImageElement!=='undefined'&&v instanceof HTMLImageElement;if(v!==null&&!ok)throw Error('Invalid saved image');return v}
  if(Array.isArray(m)){if(!Array.isArray(v)||!v.length||v.length>10)throw Error('Invalid saved list');return v.map(x=>matchingState(x,m[0]))}
  if(typeof m!==typeof v||typeof v==='number'&&!Number.isFinite(v)||typeof v==='string'&&v.length>50000)throw Error('Invalid saved field');
  return v;
 };
 const out={};for(const [k,m] of Object.entries(model)){if(!Object.hasOwn(saved,k))throw Error('Draft editor fields changed');out[k]=validate(saved[k],m,k)}
 return out;
}
function el(tag,text,cls){const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node}
function draftId(){const id=new URLSearchParams(location.search).get('draft');return ID.test(id||'')?id:null}
function setDraftURL(id,route){
 const u=new URL(route||location.href,location.href);
 if(id)u.searchParams.set('draft',id);else u.searchParams.delete('draft');
 history.replaceState(history.state,'',u);
}
export function mountDraftEditor({anchor,scope,label,template,capture,restore,clear,canSave=()=>true}){
 if(!anchor)return;
 const box=el('section',null,'tpw-draft-editor'),button=el('button','Save Design','tpw-draft-button');
 button.type='button';const msg=el('p','Save on this device with Google Login · ਬਾਅਦ ਵਿੱਚ ਮੁੜ ਸੋਧੋ','tpw-draft-note');
 msg.setAttribute('role','status');box.append(button,msg);anchor.insertAdjacentElement('afterend',box);
 let currentId=draftId(),restoredUid=null,busy=false,editSeq=0,epoch=0,needsResume=Boolean(currentId);
 const status=t=>msg.textContent=t;
 const changed=e=>{if(!box.contains(e.target))editSeq++};
 for(const event of ['input','change','click','keydown'])document.addEventListener(event,changed,true);
 function detach(){currentId=null;restoredUid=null;needsResume=false;epoch++;setDraftURL(null);button.textContent='Save Design';status('Save on this device with Google Login · ਬਾਅਦ ਵਿੱਚ ਮੁੜ ਸੋਧੋ')}
 async function restoreSaved(){
  if(!currentId)return;const id=currentId,seq=editSeq,version=epoch;
  busy=true;button.disabled=true;status('Opening saved design…');
  try{
   await window.ThePosterWalaAuth?.ready;
   const uid=uidNow();if(!uid){button.textContent='Sign in to resume';status('Log in with the Google account used to save this design.');return}
   const row=await readDraft(uid,id);
   if(!row||row.scope!==scope)throw Error('Saved design is not available on this device.');
   const data=await decodeDraft(row.payload);
   if(uidNow()!==uid||editSeq!==seq||version!==epoch)throw Error('Design not restored because the editor or account changed.');
   const stillCurrent=()=>uidNow()===uid&&editSeq===seq&&version===epoch;
   await restore(data,row.template,stillCurrent);if(!stillCurrent())throw Error('Design not restored because the editor or account changed.');restoredUid=uid;needsResume=false;button.textContent='Save Changes';status('Saved design opened · saved details and photos are editable.');
  }catch(e){if(version===epoch){status(e.message||'Could not open saved design.');currentId=null;needsResume=false;button.textContent='Save Design';setDraftURL(null)}}
  finally{busy=false;button.disabled=false}
 }
 button.addEventListener('click',async()=>{
  if(busy)return;
  if(needsResume){
   if(!uidNow()){if(!window.ThePosterWalaAuth?.signInInPosterEditor){status('Google Login is loading. Please try again.');return}busy=true;button.disabled=true;try{await window.ThePosterWalaAuth.signInInPosterEditor()}finally{busy=false;button.disabled=false}}
   if(uidNow())await restoreSaved();return;
  }
  if(!canSave()){status('Wait until the current preview and photos are ready.');return}
  busy=true;button.disabled=true;const version=epoch;
  try{
   let uid=uidNow();if(!uid){
    if(!window.ThePosterWalaAuth?.signInInPosterEditor)throw Error('Sign in with Google, then save your design.');
    await window.ThePosterWalaAuth.signInInPosterEditor();uid=uidNow();
    if(!uid)throw Error('Sign in with Google to save your design.');
   }
   if(!canSave()||version!==epoch)throw Error('Design changed. Please save again.');
   status('Saving on this device…');
   const chosen=String(template());designRoute(scope,chosen);
   const data=encodeDraft(capture());const id=currentId||crypto.randomUUID();
   const displayLabel=String(typeof label==='function'?label():label||'Poster').trim().slice(0,120);
   await writeDraft({version:1,id,uid,scope,template:chosen,label:displayLabel,savedAt:Date.now(),...data});
   if(uidNow()!==uid||version!==epoch)return;
   currentId=id;restoredUid=uid;setDraftURL(id,designRoute(scope,chosen));button.textContent='Save Changes';status('Saved ✓ Open My Saved Designs on the homepage. Downloads still follow your plan.');
   window.dispatchEvent(new Event('tpw-drafts-changed'));
  }catch(e){status(e.message||'Could not save design. Your current edits are still here.')}
  finally{busy=false;button.disabled=false}
 });
 window.addEventListener('tpw-auth-changed',()=>{if(restoredUid&&restoredUid!==uidNow()){detach();clear();status('Account changed. Previous saved design closed.')}});
 // Auth module may still be loading when the editor starts.
 if(currentId){if(window.ThePosterWalaAuth)void restoreSaved();else window.addEventListener('tpw-auth-changed',()=>{if(currentId&&!busy&&!restoredUid)void restoreSaved()},{once:true});}
 return {detach};
}
export function mountSavedDesignsHome(anchor){
 if(!anchor)return;const button=el('button','My Saved Designs','tpw-draft-home-button');
 button.type='button';button.hidden=true;button.setAttribute('aria-expanded','false');const panel=el('section',null,'tpw-draft-home');panel.hidden=true;
 const heading=el('strong','My Saved Designs · ਇਸ ਡਿਵਾਈਸ ’ਤੇ'),desc=el('p','Your editable drafts stay in this browser. Clearing browser data removes them. Save and resume do not include paid exports.','tpw-draft-note'),rows=el('div',null,'tpw-draft-rows');
 panel.append(heading,desc,rows);anchor.append(button);anchor.insertAdjacentElement('afterend',panel);
 let seq=0,opened=false;
 async function reload(){const generation=++seq,uid=uidNow();button.hidden=true;panel.hidden=true;rows.replaceChildren();if(!uid){opened=false;return}
  try{const list=await listDrafts(uid);if(seq!==generation||uidNow()!==uid)return;
   if(!list.length){opened=false;return}
   button.textContent='My Saved Designs ('+list.length+')';button.hidden=false;panel.hidden=!opened;button.setAttribute('aria-expanded',String(opened));
   for(const row of list){let route;try{route=designRoute(row.scope,row.template)}catch{continue}
    const item=el('div',null,'tpw-draft-row'),title=el('span',row.label+' · '+new Date(row.savedAt).toLocaleString()),a=el('a','Continue Editing','tpw-draft-button'),remove=el('button','Remove','tpw-draft-remove');
    a.href=route+'&draft='+encodeURIComponent(row.id);remove.type='button';
    remove.onclick=async()=>{if(uidNow()!==uid||!confirm('Remove only this saved editable draft?'))return;try{await deleteDraft(uid,row.id);await reload()}catch{desc.textContent='Could not remove saved draft.'}};
    item.append(title,a,remove);rows.append(item);
   }
  }catch{/* no flash; storage unavailable */}
 }
 button.onclick=()=>{opened=!opened;panel.hidden=!opened;button.setAttribute('aria-expanded',String(opened))};
 window.addEventListener('tpw-auth-changed',reload);window.addEventListener('tpw-drafts-changed',reload);void reload();
}

export function restoreDraftFormat(anchor,format){
 const select=anchor.querySelector('.poster-size-control select');
 if(!select||!['social','instagram','a4'].includes(format))return;
 select.value=format;select.dispatchEvent(new Event('change',{bubbles:true}));
}
