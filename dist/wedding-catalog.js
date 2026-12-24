import {matchesCatalogSearch} from "./catalog-smart-search.js?v=1";
import {createDesignShareButton} from "./design-share.js?v=2";
import {onWeddingPriceUpdate} from "./wedding-live-price.js?v=1";
import {styles,traditionFor,traditionLabels,designThumb,hdPrice} from "./wedding-collection.js?v=11";
const $=id=>document.getElementById(id), count=$("catalog-count"), query=$("query"), list=$("catalog-results");
let selected="all";
const labels={all:{title:"All designs"},...traditionLabels};
for(const [id,l] of Object.entries(labels)){
 const b=document.createElement("button");b.type="button";b.textContent=l.title;
 b.dataset.tradition=id;b.setAttribute("aria-pressed",String(id==="all"));
 b.onclick=()=>{selected=id;for(const btn of $("filters").querySelectorAll("button"))btn.setAttribute("aria-pressed",String(btn===b));render();};
 $("filters").append(b);
}
function render(){
 list.replaceChildren();
 const q=query.value;
 const cards=Object.entries(styles).filter(([id,p])=>{const l=traditionLabels[traditionFor(id)];return (selected==="all"||traditionFor(id)===selected)&&matchesCatalogSearch(q,[p.title,p.pa,p.hint,l.title,l.main,l.pre,l.post,l.pa,"wedding video",traditionFor(id)]);});
 cards.sort((a,b)=>(b[1].newest??0)-(a[1].newest??0));
 for(const [id,p] of cards){
  const h=document.createElement("article");h.className="catalog-card";h.dataset.style=id;
  const img=designThumb(p);
  const body=document.createElement("div"), tag=document.createElement("strong"), title=document.createElement("h2"), hint=document.createElement("p"),link=document.createElement("a"),price=document.createElement("p");
  const family=traditionFor(id);tag.textContent=(p.newest?"NEW · ":"")+labels[family].title;title.textContent=p.title;
  hint.className="muted";hint.textContent=p.hint;link.textContent="Preview & Edit";link.href="./wedding-video.html?style="+encodeURIComponent(id);
  link.setAttribute("aria-label","Preview and edit "+p.title);price.className="catalog-price";price.textContent=hdPrice(p)+" per HD video";body.append(tag,title,hint,price,link,createDesignShareButton({name:p.title,href:"wedding-video.html?style="+encodeURIComponent(id)}));h.append(img,body);list.append(h);
 }
 count.textContent=cards.length===0?"No designs match. Try another search or tradition.":`${cards.length} ${cards.length===1?"design":"designs"} ready to preview`;
}
query.oninput=render;onWeddingPriceUpdate(render);render();
