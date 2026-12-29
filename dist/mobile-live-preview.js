/* Mirror the actual render buffer, not the template thumbnail or a second renderer.
   No source canvas, save/export, authentication or payment changes. */
const routes=[
 ['#universalCanvas','.universal-editor','.universal-preview','#universalZoomButton'],
 ['#bhogPosterCanvas','.bhog-editor','.bhog-preview-panel','#bhogZoomButton'],
 ['#gsPosterCanvas','.gs-editor','.gs-preview-panel','#gsZoomButton'],
 ['#posterCanvas','#posterWorkspace .editor-panel','#posterWorkspace .preview-panel','#zoomButton'],
 ['#preview','form#details','.layout .preview',null]
];
const find=s=>document.querySelector(s);
const route=routes.find(([s])=>find(s));
if(route) {
 const [sourceSel,editorSel,previewSel,zoomSel]=route;
 const source=find(sourceSel),editor=find(editorSel),original=find(previewSel);
 const phone=matchMedia('(max-width:760px)');
 if(source&&editor&&original){
  const dock=document.createElement('aside');dock.className='tpw-live-dock';dock.hidden=true;dock.dataset.size='large';dock.setAttribute('aria-label','Live poster preview while editing');
  const mirror=document.createElement('canvas');mirror.setAttribute('aria-label','Live preview of your actual design');mirror.setAttribute('role','img');
  const copy=document.createElement('div');copy.className='tpw-live-dock-copy';
  const heading=document.createElement('strong');heading.textContent='● Live Preview';
  const note=document.createElement('small');note.textContent='ਲਿਖੋ, ਨਾਲੋ-ਨਾਲ ਵੇਖੋ';
  const controls=document.createElement('div');controls.className='tpw-live-dock-controls';
  const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);controls.append(b);return b};
  let mode='large', prior='large', frame=0, last=0, rafPending=false, focusTimer=0;
  const ctx=mirror.getContext('2d');
  const currentCanvas=()=>original.querySelector('canvas.format-preview-canvas:not([hidden])')||source;
  const resize=button('Smaller',()=>{mode=mode==='large'?'compact':'large';updateMode();schedule();});
  const hide=button('Hide',()=>{if(mode==='hidden'){mode=prior;}else{prior=mode;mode='hidden';}updateMode();schedule();});
  const full=button('Full view',()=>{const z=zoomSel&&find(zoomSel);if(z&&!z.disabled){z.click();}else{original.scrollIntoView({block:'start',behavior:'smooth'});}schedule();});
  copy.append(heading,note,controls);dock.append(mirror,copy);document.body.append(dock);
  const visible=()=>{const vv=window.visualViewport;return {top:Math.max(0,vv?.offsetTop||0),height:vv?.height||innerHeight,left:Math.max(0,vv?.offsetLeft||0),width:vv?.width||innerWidth};};
  function updateMode(){dock.dataset.size=mode;mirror.hidden=resize.hidden=full.hidden=mode==='hidden';hide.textContent=mode==='hidden'?'Show preview':'Hide';resize.textContent=mode==='large'?'Smaller':'Larger';hide.setAttribute('aria-expanded',String(mode!=='hidden'));}
  function copyFrame(ts){
   if(dock.hidden||mode==='hidden'||document.hidden||!ctx){frame=0;return;}
   const image=currentCanvas();
   if(ts-last>=83&&image.width>0&&image.height>0){last=ts;const scale=Math.min(1,420/Math.max(image.width,image.height));const w=Math.max(1,Math.round(image.width*scale)),h=Math.max(1,Math.round(image.height*scale));if(mirror.width!==w||mirror.height!==h){mirror.width=w;mirror.height=h;}ctx.clearRect(0,0,w,h);ctx.drawImage(image,0,0,w,h);}
   frame=requestAnimationFrame(copyFrame);
  }
  function modalOpen(){return !!document.querySelector('.modal.open,[role=dialog][aria-modal=true]:not([hidden]),dialog[open]');}
  function update(){
   rafPending=false;const v=visible(),er=editor.getBoundingClientRect(),image=currentCanvas(),sr=image.getBoundingClientRect();
   const overlap=Math.max(0,Math.min(sr.bottom,v.top+v.height)-Math.max(sr.top,v.top));
   const show=phone.matches&&v.height>=180&&editor.getClientRects().length>0&&image.getClientRects().length>0&&er.bottom>v.top+70&&er.top<v.top+v.height-70&&overlap<Math.min(90,sr.height*.45)&&!modalOpen();
   dock.hidden=!show;
   dock.style.setProperty('--tpw-vv-top',v.top+'px');dock.style.setProperty('--tpw-vv-left',v.left+'px');dock.style.setProperty('--tpw-vv-width',v.width+'px');
   document.body.classList.toggle('tpw-live-dock-active',show&&mode!=='hidden');
   document.body.style.setProperty('--tpw-dock-height',show&&mode!=='hidden'?dock.offsetHeight+'px':'0px');
   if(show&&mode!=='hidden'&&!frame)frame=requestAnimationFrame(copyFrame);
   else if((!show||mode==='hidden')&&frame){cancelAnimationFrame(frame);frame=0;}
  }
  function schedule(){if(!rafPending){rafPending=true;requestAnimationFrame(update);}}
  // Keep the focused field below the dock after a mobile keyboard changes the visual viewport.
  function keepFocused(){clearTimeout(focusTimer);focusTimer=setTimeout(()=>{if(dock.hidden||mode==='hidden')return;const f=document.activeElement;if(!editor.contains(f)||!f.matches('input,textarea,select'))return;const r=f.getBoundingClientRect(),d=dock.getBoundingClientRect(),v=visible();if(r.top<d.bottom+8&&r.bottom>v.top){window.scrollBy(0,r.top-d.bottom-12);}else if(r.bottom>v.top+v.height-10&&r.height<v.height-d.height-30){window.scrollBy(0,r.bottom-(v.top+v.height)+16);}},180);}
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',()=>{schedule();keepFocused();},{passive:true});
  window.visualViewport?.addEventListener('resize',()=>{schedule();keepFocused();},{passive:true});window.visualViewport?.addEventListener('scroll',schedule,{passive:true});
  phone.addEventListener('change',schedule);document.addEventListener('visibilitychange',schedule);
  editor.addEventListener('focusin',()=>{schedule();keepFocused();});editor.addEventListener('input',schedule);
  new ResizeObserver(schedule).observe(editor);new ResizeObserver(schedule).observe(original);
  new MutationObserver(schedule).observe(original,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']});
  new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});
  for(const modal of document.querySelectorAll('.modal'))new MutationObserver(schedule).observe(modal,{attributes:true,attributeFilter:['class','aria-hidden']});
  // On initial mobile load, tuck away the long paste helper; the action stays available.
  if(phone.matches){const paste=editor.querySelector('details.smart-paste');if(paste)paste.open=false;}
  updateMode();schedule();
 }
}
