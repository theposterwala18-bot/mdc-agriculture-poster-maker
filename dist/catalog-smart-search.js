// Search only public template metadata, never customer details. Normalization is
// deliberately lexical, not a transliterator: unrelated lookalike words must
// not be treated as aliases. Keep equivalences in one shared dictionary.
const norm=value=>String(value??"").normalize("NFKC").toLowerCase().replace(/[\u200b-\u200d\ufeff]/gu,"").replace(/[^\p{L}\p{M}\p{N}]+/gu," ").trim().replace(/\s+/gu," ");
const groups=[
 ["wedding","ਵਿਆਹ","ਵਿਵਾਹ","viah","viyah","vyah","viahh","shaadi","shadi","marriage","ਸ਼ਾਦੀ"],
 ["birthday","ਜਨਮ ਦਿਨ","ਜਨਮਦਿਨ","janam din","janamdin","janmdin"],
 ["haldi","ਹਲਦੀ","haldee"],["mehndi","ਮਹਿੰਦੀ","ਮੇਹੰਦੀ","ਮਹੇਂਦੀ","mehandi","mehendi","henna"],
 ["jaggo","ਜਾਗੋ","jago"],["engagement","ਸਗਾਈ","sagai","ring ceremony"],
 ["reception","ਰਿਸੈਪਸ਼ਨ","ਰਿਸੈਪਸ਼ਨ"],
 ["tractor","ਟਰੈਕਟਰ","ਟ੍ਰੈਕਟਰ","trector","tractors"],
 ["agri","agriculture","ਖੇਤੀਬਾੜੀ","ਖੇਤੀ ਬਾੜੀ","ਖੇਤੀ","kheti","farm equipment","ਖੇਤੀ ਸੰਦ","ਖੇਤੀਬਾੜੀ ਸੰਦ","agri implement"],
 ["sukhmani","ਸੁਖਮਨੀ ਸਾਹਿਬ","ਸੁਖਮਨੀ","sukhmani sahib","sukhmani saheb"],
 ["akhand path","ਅਖੰਡ ਪਾਠ","ਅਖੰਡਪਾਠ","akhand paath","akhandpath","akhand paath sahib","akhand path sahib"],
 ["path","ਪਾਠ","paath"],["bhog","ਭੋਗ","antim ardas","ਅੰਤਿਮ ਅਰਦਾਸ","ਅੰਤਿਮਅਰਦਾਸ","antim ardaas","funeral","memorial","death","ਮੌਤ","maut"],
 ["grand opening","ਉਦਘਾਟਨ","ਉਦਘਾਟਨ ਸਮਾਰੋਹ","ਉਦਘਾਟਨ ਸਮਾਗਮ","udghatan","opening ceremony","shop opening","ਦੁਕਾਨ ਉਦਘਾਟਨ","inauguration"],
 ["notice","ਸੂਚਨਾ","ਜਨਤਕ ਸੂਚਨਾ","public notice","janatak suchna","suchna","announcement"],
 ["sale","ਸੇਲ","ਵਿਕਰੀ","vechna","vikri"],["video","ਵੀਡੀਓ","animation","animated"],
 ["invitation","ਸੱਦਾ","sadda","sada"],["missing","ਗੁੰਮਸ਼ੁਦਾ","ਗੁੰਮਸ਼ੁਦਾ","gummshuda","missing person"],
 ["animal","ਜਾਨਵਰ","ਪਸ਼ੂ","ਪਸ਼ੂ","pashu","janwar","livestock"],["dog","ਕੁੱਤਾ","ਕੁੱਤੇ","kutta","pet"],
 ["gurdwara","ਗੁਰਦੁਆਰਾ","gurudwara"],["sikh","ਸਿੱਖ"],["hindu","ਹਿੰਦੂ"],["muslim","ਮੁਸਲਿਮ"],["christian","ਈਸਾਈ"]
];
const aliases=groups.flatMap(([meaning,...variants])=>[meaning,...variants].map(word=>[norm(word),meaning])).sort((a,b)=>b[0].length-a[0].length);
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const lookup=new Map(aliases);
const re=new RegExp("(^| )("+aliases.map(([a])=>escape(a)).join("|")+")(?=$| )","gu");
export const normalizeSearch=value=>norm(value).replace(re,(_match,prefix,phrase)=>prefix+(lookup.get(phrase)||phrase));
export function matchesCatalogSearch(query,fields){
 const q=normalizeSearch(query);if(!q)return true;
 const raw=norm(query), rawText=norm(fields.join(" ")), text=normalizeSearch(fields.join(" "));
 // Existing substring search stays available for partial labels. Use all
 // normalized words for mixed-language/multi-word queries.
 if(rawText.includes(raw)||text.includes(q))return true;
 return q.split(" ").every(word=>text.includes(word));
}
export function templateSearchFields(t,category){
 let terms=t.terms||"";
 // Prior generated metadata blanket tagged all wedding formats with every
 // ceremony, so Haldi and Mehndi returned almost an entire catalogue. Strip
 // only that known repeated prefix, retaining the actual name and description.
 if(t.cat==="wedding")terms=terms.replace(/^wedding viah shadi marriage engagement haldi jaggo mehndi reception /i,"wedding viah shadi marriage ");
 // Path cards support editable details but generic old keywords misclassified
 // every format. Preserve specific title/description and generic path intent.
 if(t.cat==="path")terms=terms.replace(/^path paath akhand sukhmani khushi gurdwara ਪਾਠ ਅਖੰਡ ਸੁਖਮਨੀ ਖੁਸ਼ੀ /i,"path paath khushi gurdwara ਪਾਠ ਖੁਸ਼ੀ ");
 const labels=t.cat==="path"?["Path", "ਪਾਠ"]:category?.slice(1)||[];
 const extra=[];
 if(t.cat==="notice"&&(/\b(?:launch|opening)\b/i.test(t.name+" "+terms)))extra.push("Grand Opening");
 if(t.cat==="path"&&/sukhmani|ਸੁਖਮਨੀ/i.test(t.name+" "+terms))extra.push("Sukhmani Sahib");
 // A broad "Akhand Path" category label on each new Sukhmani design is a
 // billing/category label, not necessarily the ceremony.
 if(t.cat==="path"&&extra.includes("Sukhmani Sahib"))terms=terms.replace(/^Akhand Path path /i,"path ");
 return [t.name,terms,t.cat,t.faith,...labels,...extra];
}
