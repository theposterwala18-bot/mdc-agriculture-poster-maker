// Public tools navigation only. Editor/download and owner logic are not involved.
const homeHref="./";
const sections=[
 {name:"Main",items:[["⌂","Home Page",homeHref],["◫","Tools Dashboard","tools.html"]]},
 {name:"Image",items:[["▣","Smart Image Studio","smart-image-studio.html"],["↗","HEIC to JPG","image-format-converter.html"],["✦","Free AI Upscale (External)","ai-upscale.html"],["▥","Passport Photo","passport-photo.html"]]},
 {name:"PDF & Printing",items:[["▤","PDF Converter","pdf-tools.html"],["✎","Edit PDF Text","pdf-text-editor.html"],["▦","ID / Card Page Maker","card-page-maker.html"],["▤","Aadhaar Original Print","aadhaar-print.html"]]},
 {name:"Information",items:[["ℹ","About Us","about.html"],["✉","Contact","contact.html"],["◈","Privacy Policy","privacy-policy.html"],["☷","Terms","terms.html"]]},
 {name:"Professional",items:[["☷","Resume Maker","resume-maker.html"]]}
];
const nav=document.createElement("nav");nav.className="tpw-tools-sidebar";nav.id="tpwToolsSidebar";nav.setAttribute("aria-label","Document and Printing Tools");
function homeLink(className,text){const a=document.createElement("a");a.className=className;a.href=homeHref;a.setAttribute("aria-label","The Poster Wala Home");const logo=document.createElement("img");logo.src="assets/app-icon.svg";logo.alt="";logo.width=30;logo.height=30;const label=document.createElement("span");label.textContent=text;a.append(logo,label);return a;}
const brand=homeLink("tpw-tools-brand","The Poster Wala");nav.append(brand);
const active=location.pathname.split("/").pop()||"index.html";
for(const group of sections){
 const h=document.createElement("h3");h.textContent=group.name;nav.append(h);
 for(const [emoji,title,href] of group.items){
  const a=document.createElement("a");a.href=href;a.className="tpw-tools-link";const icon=document.createElement("span");icon.className="tpw-tools-link-icon";icon.setAttribute("aria-hidden","true");icon.textContent=emoji;const label=document.createElement("span");label.textContent=title;a.append(icon,label);
  if(active===href || (href===homeHref&&active==="index.html"))a.setAttribute("aria-current","page");nav.append(a);
 }
}
const mobilebar=document.createElement("header");mobilebar.className="tpw-tools-mobilebar";mobilebar.setAttribute("aria-label","Tools navigation");
const button=document.createElement("button");button.type="button";button.className="tpw-tools-open";button.textContent="☰ Menu";button.setAttribute("aria-controls",nav.id);button.setAttribute("aria-expanded","false");
const mobileHome=homeLink("tpw-tools-mobile-home","Home");
mobilebar.append(button,mobileHome);
const overlay=document.createElement("div");overlay.className="tpw-tools-overlay";overlay.setAttribute("aria-hidden","true");
const mobile=matchMedia("(max-width:950px)");
function toggle(value,returnFocus=false){
 const expanded=mobile.matches&&value;document.body.classList.toggle("tpw-tools-nav-expanded",expanded);button.setAttribute("aria-expanded",String(expanded));
 nav.inert=mobile.matches&&!expanded;
 if(returnFocus&&mobile.matches)button.focus({preventScroll:true});
}
button.addEventListener("click",()=>toggle(!document.body.classList.contains("tpw-tools-nav-expanded")));
overlay.addEventListener("click",()=>toggle(false,true));
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&document.body.classList.contains("tpw-tools-nav-expanded"))toggle(false,true)});
nav.addEventListener("click",event=>{if(event.target instanceof Element&&event.target.closest("a"))toggle(false)});
if(mobile.addEventListener)mobile.addEventListener("change",()=>toggle(false));else mobile.addListener(()=>toggle(false));
document.body.classList.add("tpw-with-tools-nav");
document.body.prepend(nav,mobilebar,overlay);
toggle(false);
