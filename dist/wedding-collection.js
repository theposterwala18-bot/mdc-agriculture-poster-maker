import {sikhPremium} from "./sikh-premium.js?v=1";
import {hinduPremium} from "./hindu-premium.js?v=1";
import {libraryStyles} from "./wedding-library.js?v=1";
const latestEntries=Object.fromEntries([...sikhPremium,...hinduPremium].map((raw,i)=>{
 const {id,...rest}=raw;
 return [id,Object.freeze({...rest,layout:"premium",newest:100+18-i})];
}));
export const styles=Object.freeze({
 ...latestEntries,
 phulkari:{title:"Phulkari Viah",pa:"ਫੁਲਕਾਰੀ ਵਿਆਹ",hint:"Soft watercolor and a classic paper reveal",art:"karaj-watercolor.webp",layout:"original",accent:"#824565",gold:"#b18b50"},
 haveli:{title:"Royal Haveli",pa:"ਸ਼ਾਹੀ ਹਵੇਲੀ",hint:"Carved arches and maroon-gold stationery",art:"haveli.webp",layout:"arch",bg:"#fff1d9",tone:"#ecd0a6",ink:"#551f2e",accent:"#772b44",gold:"#a47541"},
 sarson:{title:"Sarson De Khet",pa:"ਸਰ੍ਹੋਂ ਦੇ ਖੇਤ",hint:"Golden morning fields and storybook lettering",art:"sarson.webp",layout:"story",bg:"#fff2c9",tone:"#e8dea5",ink:"#3f4223",accent:"#3f5848",gold:"#987333"},
 chann:{title:"Chann Di Raat",pa:"ਚੰਨ ਦੀ ਰਾਤ",hint:"An indigo night with warm lanterns",art:"chann.webp",layout:"night",bg:"#17253b",tone:"#0d1828",ink:"#fff3d7",accent:"#273c56",gold:"#e8bf78"},
 baagh:{title:"Gulabi Baagh",pa:"ਗੁਲਾਬੀ ਬਾਗ਼",hint:"Blush blossoms and a portrait medallion",art:"baagh.webp",layout:"medallion",bg:"#fff3ed",tone:"#e8cfd8",ink:"#583a55",accent:"#815366",gold:"#b58662"},
 marigold:{title:"Marigold Mandap",pa:"ਮੈਰੀਗੋਲਡ ਮੰਡਪ",hint:"Hindu wedding · marigold garlands and a lit mandap",art:"marigold-mandap.svg",layout:"arch",category:"hindu",bg:"#fff5df",tone:"#e8c69a",ink:"#702834",accent:"#8a412e",gold:"#ae7738"},
 gulzar:{title:"Gulzar Viah",pa:"ਗੁਲਜ਼ਾਰ ਵਿਆਹ",hint:"Anand Karaj · watercolor florals, gold arch and a thank-you card",art:"gulzar-couple-original.webp",layout:"watercolor",bg:"#edf7f6",tone:"#c7dfdc",ink:"#294644",accent:"#793f56",gold:"#a67b40"},
 lotus:{title:"Golden Lotus Anand Karaj",pa:"ਸੁਨਹਿਰੀ ਕਮਲ ਅਨੰਦ ਕਾਰਜ",hint:"Original illustrated couple, wedding details and family invitation pages",art:"lotus-couple.webp",layout:"lotus",bg:"#fff9ee",tone:"#cadbd6",ink:"#242e38",accent:"#624b66",gold:"#ab8351"},
 mehfil:{title:"Mehfil Mandap",pa:"ਮਹਿਫ਼ਲ ਮੰਡਪ",hint:"Hindu wedding · four new artwork styles",art:"mehfil-cover.webp",layout:"arch",category:"hindu",bg:"#fff1e7",tone:"#ecc2a3",ink:"#663248",accent:"#8d4450",gold:"#ad7943"},
 ivory:{title:"Ivory Aisle",pa:"ਆਈਵਰੀ ਆਇਲ",hint:"Christian wedding · heritage church, white lilies and vows",art:"ivory-church-cover.webp",layout:"arch",category:"christian",bg:"#fcf8ed",tone:"#cfded3",ink:"#354d4a",accent:"#4f6e62",gold:"#9a8356"},
 emerald:{title:"Emerald Nikah",pa:"ਐਮਰਲਡ ਨਿਕਾਹ",hint:"Muslim wedding · emerald arches, Nikah and optional Walima",art:"emerald-nikah-cover.webp",layout:"night",category:"muslim",bg:"#183e34",tone:"#0d2923",ink:"#fff3d7",accent:"#315748",gold:"#ebcb87"},
 raunak:{title:"Raunak Mandap",newest:1,pa:"ਰੌਣਕ ਮੰਡਪ",hint:"Hindu wedding · animated flower strings, petals and flickering diyas",category:"hindu",art:"raunak-cover.webp",layout:"raunak",bg:"#fff0d7",tone:"#e5be9b",ink:"#5b2435",accent:"#833854",gold:"#e3b87a"},
 light:{title:"Phulkari Light",newest:2,pa:"ਫੁਲਕਾਰੀ ਦੀ ਲੋਅ",hint:"Sikh wedding · stitched textiles, Jaggo lights, and a calm Anand Karaj",category:"sikh",art:"phulkari-light-cover.webp",layout:"virsa",bg:"#e5eeea",tone:"#8cabac",ink:"#173542",accent:"#356675",gold:"#e4bf78"},
 ...libraryStyles,
});
export const traditionFor=id=>styles[id]?.category??"sikh";
export const traditionLabels={
 sikh:{title:"Sikh / Punjabi",main:"Anand Karaj",pre:"Jaggo",post:"Reception",pa:"ਅਨੰਦ ਕਾਰਜ ਅਤੇ ਜਾਗੋ"},
 hindu:{title:"Hindu",main:"Wedding Ceremony",pre:"Haldi",post:"Reception",pa:"ਹਲਦੀ ਅਤੇ ਵਿਆਹ ਦੇ ਫੇਰੇ"},
 christian:{title:"Christian",main:"Wedding Ceremony",pre:"Engagement",post:"Reception",pa:"ਵਿਆਹ ਦੀ ਰਸਮ ਅਤੇ ਰਿਸੈਪਸ਼ਨ"},
 muslim:{title:"Muslim",main:"Nikah",pre:"Mehndi",post:"Walima",pa:"ਨਿਕਾਹ ਅਤੇ ਵਲੀਮਾ"}
};


export const hdPrice=style=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format((style?.pricePaise??14900)/100);
export function designThumb(style){
 if(style.artTile){
  const el=document.createElement("div"),{grid,x,y}=style.artTile;
  el.className="design-thumb tile-thumb";el.setAttribute("aria-hidden","true");
  el.style.backgroundImage=`url("./video-art/${style.art}")`;
  el.style.backgroundSize=`${grid*100}% ${grid*100}%`;
  el.style.backgroundPosition=`${x*100/(grid-1)}% ${y*100/(grid-1)}%`;
  return el;
 }
 const img=document.createElement("img");img.className="design-thumb";
 const hasReviewThumb=style.layout==="premium"||["virsa","raunak"].includes(style.layout);
 img.src="./video-art/"+(hasReviewThumb?"thumb-"+style.art:style.art);
 if(hasReviewThumb)img.addEventListener("error",()=>{img.src="./video-art/"+style.art;},{once:true});img.alt="";img.loading="lazy";img.width=450;img.height=300;
 return img;
}
