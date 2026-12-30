import {publicGalleryTemplates} from "./catalog-v9-core-20261230.js";
// Share public template routes only, never the user's edited text, photos, order,
// login state, or current URL. All sharing destinations require an explicit click.
const origin="https://theposterwala.in";
const routes=new Map([
 ["/universal-poster.html",new Set(["module","template","rich","occasion"])],
 ["/index.html",new Set(["module","template"])],
 ["/death-bhog.html",new Set(["template"])],
 ["/general-sale.html",new Set(["template"])],
 ["/wedding-video.html",new Set(["style"])]
]);
export function publicDesignUrl(href){
 const u=new URL(href,origin+"/");
 const keys=routes.get(u.pathname);
 if(u.origin!==origin||u.username||u.password||u.hash||!keys)throw Error("Not a public design route");
 for(const k of u.searchParams.keys())if(!keys.has(k)||u.searchParams.getAll(k).length!==1||!u.searchParams.get(k))throw Error("Invalid design route");
 if(u.pathname==="/wedding-video.html"?!u.searchParams.has("style"):!(u.searchParams.has("template")||u.searchParams.has("rich")))throw Error("Missing design identifier");
 if(u.searchParams.has("template")&&u.searchParams.has("rich"))throw Error("Ambiguous design identifier");
 return u.href;
}
const publicByRoute=new Map(publicGalleryTemplates.map(t=>[publicDesignUrl(t.href),t]));
export function publicShareUrl(href){
 const editor=publicDesignUrl(href),template=publicByRoute.get(editor);
 if(!template||!/^[a-z0-9][a-z0-9_-]*$/i.test(template.id))throw Error("Unknown public design");
 return origin+"/share/"+template.id+".html";
}
export function shareOptions(href,name,ios=false){
 const editorUrl=publicDesignUrl(href),url=publicShareUrl(href),title=String(name)+" · The Poster Wala";
 const message=title+"\n"+url;
 return {url,editorUrl,title,message,whatsapp:"https://wa.me/?text="+encodeURIComponent(message),
 facebook:"https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(url),
 sms:"sms:"+(ios?"&":"?")+"body="+encodeURIComponent(message),
 email:"mailto:?subject="+encodeURIComponent(title)+"&body="+encodeURIComponent(message)};
}
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
let dialog,activeTrigger;
function getDialog(){
 if(dialog)return dialog;
 dialog=el("dialog","tpw-share-dialog");dialog.setAttribute("aria-labelledby","tpw-share-heading");
 const heading=el("h2","","Share design · ਸਾਂਝਾ ਕਰੋ");heading.id="tpw-share-heading";
 const label=el("p","tpw-share-name");label.id="tpw-share-name";
 const close=el("button","tpw-share-close","✕");close.type="button";close.setAttribute("aria-label","Close share menu");close.onclick=()=>dialog.close();
 const links=el("div","tpw-share-options");links.id="tpw-share-options";
 const input=el("input","tpw-share-url");input.id="tpw-share-url";input.readOnly=true;input.type="url";input.setAttribute("aria-label","Public design link");input.addEventListener("focus",()=>input.select());
 const status=el("p","tpw-share-status");status.id="tpw-share-status";status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 dialog.append(close,heading,label,links,input,status);document.body.append(dialog);
 dialog.addEventListener("close",()=>{if(activeTrigger?.isConnected)activeTrigger.focus({preventScroll:true});activeTrigger=null;});
 dialog.addEventListener("click",event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
 return dialog;
}
function showDesignShare(design,trigger){
 const opts=shareOptions(design.href,design.name,/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1));
 getDialog();activeTrigger=trigger;
 const $=id=>dialog.querySelector("#"+id), list=$("tpw-share-options"), input=$("tpw-share-url"), status=$("tpw-share-status");
 $("tpw-share-name").textContent=design.name;input.value=opts.url;status.textContent="";list.replaceChildren();
 const copy=el("button","tpw-share-option","Copy link");copy.type="button";
 copy.onclick=async()=>{
  try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(opts.url);status.textContent="Link copied · ਲਿੰਕ ਕਾਪੀ ਹੋ ਗਿਆ";}
  catch{input.focus();input.select();try{if(document.execCommand("copy")){status.textContent="Link copied · ਲਿੰਕ ਕਾਪੀ ਹੋ ਗਿਆ";return;}}catch{}status.textContent="Select and copy the link above.";}
 };
 list.append(copy);
 for(const [label,url,newTab] of [["WhatsApp",opts.whatsapp,true],["Messages / SMS",opts.sms,false],["Facebook",opts.facebook,true],["Email",opts.email,false]]){
  const a=el("a","tpw-share-option",label);a.href=url;
  if(newTab){a.target="_blank";a.rel="noopener noreferrer";}
  list.append(a);
 }
 if(typeof navigator.share==="function"){
  const more=el("button","tpw-share-option","More apps…");more.type="button";
  more.onclick=async()=>{try{await navigator.share({title:opts.title,url:opts.url});}catch(e){if(e?.name!=="AbortError")status.textContent="Use Copy link or one of the other options.";}};
  list.append(more);
 }
 dialog.showModal();copy.focus();
}
export function createDesignShareButton(design){
 // Validate at creation, before rendering any potentially unsafe share route.
 publicShareUrl(design.href);
 const button=el("button","tpw-design-share-button");button.type="button";
 button.setAttribute("aria-label","Share "+design.name);
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");svg.setAttribute("width","17");svg.setAttribute("height","17");
 const p=document.createElementNS(svg.namespaceURI,"path");p.setAttribute("d","M12 16V3m-5 5 5-5 5 5M5 12H4v8h16v-8h-1");p.setAttribute("fill","none");p.setAttribute("stroke","currentColor");p.setAttribute("stroke-width","1.8");p.setAttribute("stroke-linecap","round");p.setAttribute("stroke-linejoin","round");svg.append(p);
 button.append(svg,document.createTextNode("Share"));button.onclick=()=>showDesignShare(design,button);return button;
}
