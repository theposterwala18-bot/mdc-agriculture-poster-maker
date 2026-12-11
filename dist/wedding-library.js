// Index follows the corresponding row-major image tiles. Designs intentionally
// combine different compositions, movements, custom border motifs and photographs.
const definitions={
 sikh:[
  ["virsa-scrapbook","Virsa Scrapbook","ਵਿਰਸਾ ਐਲਬਮ","Torn paper, film frames and family memories","scrapbook","#f8ecd9","#d8af8f","#482918","#9b4c35","#ac7946"],
  ["sheesh-mahal","Sheesh Mahal","ਸ਼ੀਸ਼ ਮਹਿਲ","Mirrored hall and prismatic palace facets","facets","#171b31","#30294b","#fff1dc","#775460","#e4bb79"],
  ["punjabi-minimal","Punjabi Minimal","ਸਾਦਾ ਪੰਜਾਬੀ ਸੱਦਾ","Ivory stationery and left-aligned editorial typography","editorial","#fbfaf3","#e1e7ce","#21342b","#52704a","#997e4a"]
 ],
 hindu:[
  ["lotus-courtyard","Lotus Courtyard","ਕਮਲ ਵਿਹੜਾ","Watercolor lotus basin and radial petal reveal","radial","#fbedef","#ebc0cd","#572c43","#a44a6f","#ac7547"],
  ["jaipur-jharokha","Jaipur Jharokha","ਜੈਪੁਰ ਝਰੋਖਾ","Jaali shutters and pink-sandstone gateways","gateway","#ffe0c5","#e4a57f","#622f25","#a95745","#ad774a"],
  ["diya-evening","Diya Evening","ਦੀਵਿਆਂ ਦੀ ਸ਼ਾਮ","Lamp-lit steps and a dark cinematic timeline","cinema","#2a1622","#49212f","#fff0dd","#d8a06c","#f4c890"],
  ["mehndi-garden","Mehndi Garden","ਮਹਿੰਦੀ ਬਾਗ਼","Hand-drawn henna and trailing garden vines","garden","#edf2dc","#c9dfaa","#2b4329","#68833e","#8b7041"],
  ["silk-scroll","Silk Scroll","ਰੇਸ਼ਮੀ ਪੱਤਰ","Brocade textures and an unrolling central sheet","scroll","#fff2d9","#e7c18d","#4c2630","#98463d","#b98b42"],
  ["festive-3d","Festive 3D Mandap","3D ਮੰਡਪ","Miniature marigold wedding diorama in sculpted 3D","diorama","#fff4e4","#f1c5a0","#603823","#ad6040","#b98a49"],
  ["riverside-pheras","Riverside Pheras","ਦਰਿਆ ਕੰਢੇ ਫੇਰੇ","Wide waterside watercolor and ripple reveal","panorama","#e8f1ef","#b5d2cb","#27464a","#558083","#a8754d"],
  ["modern-rose-vows","Modern Rose Vows","ਮਾਡਰਨ ਗੁਲਾਬੀ ਫੇਰੇ","Modern couple photography and editorial margins","portrait","#fbf2ef","#eeccd5","#483342","#934f73","#b38158"]
 ],
 christian:[
  ["stained-glass-dawn","Stained Glass Dawn","ਰੰਗੀਨ ਸ਼ੀਸ਼ਿਆਂ ਦੀ ਸਵੇਰ","Prismatic stained-glass light in a stone aisle","facets","#e9edf6","#b5c5e1","#30394d","#68648a","#916d4b"],
  ["garden-vows","Garden Vows","ਬਾਗ਼ ਵਿੱਚ ਵਿਆਹ","Open garden arch and soft botanical panels","garden","#f1f4e8","#c4d9bc","#2b493b","#49755a","#a58058"],
  ["white-lily-chapel","White Lily Chapel","ਚਿੱਟੀ ਲਿੱਲੀ ਚੈਪਲ","Watercolor lilies, chapel stone and framed details","gateway","#f7f6ed","#dcd8c5","#36433d","#64695a","#9a8258"],
  ["sunday-best","Sunday Best","ਸੰਡੇ ਬੈਸਟ","Fine-line family portraits and a postcard layout","scrapbook","#fff5eb","#eacaab","#4a3637","#885977","#a87a53"],
  ["coastal-chapel","Coastal Chapel","ਸਮੁੰਦਰੀ ਚੈਪਲ","Blue-hour chapel horizon, wide cinematic image","panorama","#def0f4","#a5c3d7","#2a475b","#526b96","#9c7957"],
  ["soft-linen","Soft Linen","ਸਾਫ਼ਟ ਲਿਨਨ","Texture-led stationery and asymmetric type","editorial","#fbf8ed","#dedbc5","#4a5145","#6a755e","#987c55"],
  ["candlelight-chapel","Candlelight Chapel","ਮੋਮਬੱਤੀ ਚੈਪਲ","Low-lit church aisle in rich amber","cinema","#261b26","#493043","#fff2e6","#d3a377","#eab76b"],
  ["glasshouse-reception","Glasshouse Reception","ਗਲਾਸਹਾਊਸ ਰਿਸੈਪਸ਼ਨ","Glass pavilion and green reception architecture","diorama","#eff4df","#c5d9ab","#324b35","#5e8057","#ac8455"],
  ["monogram-bloom","Monogram in Bloom","ਫੁੱਲਾਂ ਵਾਲਾ ਮੋਨੋਗ੍ਰਾਮ","Floral wreath, wax seal and central medallion","radial","#fcf0ec","#e6bec5","#58384d","#a3647d","#a98351"]
 ],
 muslim:[
  ["pearl-lantern","Pearl Lantern","ਪਰਲ ਲਾਲਟੈਨ","Ivory cut-paper lanterns and jasmine shadows","radial","#fcf7e7","#e8dec6","#4b5545","#7e8761","#a57b47"],
  ["indigo-jali","Indigo Jali","ਨੀਲੀ ਜਾਲੀ","Cyan lattice shadows and prismatic framing","facets","#151e3e","#263859","#eef9ff","#638dad","#dfb86b"],
  ["rose-courtyard","Rose Courtyard","ਗੁਲਾਬੀ ਵਿਹੜਾ","Blush courtyard watercolor and drifting petals","garden","#fff1ea","#e7bdc6","#63394c","#9d5b76","#bc8c60"],
  ["sandstone-nikah","Sandstone Nikah","ਸੈਂਡਸਟੋਨ ਨਿਕਾਹ","Carved sandstone and a two-panel entry","gateway","#fff1dc","#ddb48b","#674838","#a06e53","#bc8d59"],
  ["midnight-walima","Midnight Walima","ਮਿਡਨਾਈਟ ਵਲੀਮਾ","Cobalt skyline and cinematic rooftop banquet","cinema","#141a38","#262e56","#f0f0f1","#87a0c6","#e8b882"],
  ["fern-brass","Fern and Brass","ਫਰਨ ਤੇ ਪਿੱਤਲ","Botanical still life and an asymmetric editorial layout","editorial","#f7f5e5","#d0dec1","#33493a","#54745e","#9f7b49"],
  ["marble-jasmine","Marble and Jasmine","ਸੰਗਮਰਮਰ ਤੇ ਚਮੇਲੀ","Ivory marble layers and a long ornamental frame","scroll","#faf8e9","#dbe3ce","#4b584b","#748762","#aa8c56"],
  ["mehndi-lantern-garden","Mehndi Lantern Garden","ਮਹਿੰਦੀ ਲਾਲਟੈਨ ਬਾਗ਼","Saffron and teal lanterns in layered scene art","diorama","#f8e9d9","#edc39b","#453943","#975875","#bf8552"],
  ["desert-glass","Desert Glass","ਡੈਜ਼ਰਟ ਗਲਾਸ","Teal and sand with frosted architectural layers","panorama","#e6f2eb","#aacbc1","#26474a","#597e79","#aa8861"]
 ]
};
const pict={sikh:2,hindu:3,christian:3,muslim:3};
export const libraryStyles=Object.fromEntries(Object.entries(definitions).flatMap(([family,rows])=>rows.map(([id,title,pa,hint,form,bg,tone,ink,accent,gold],index)=>{
 const grid=pict[family],x=index%grid,y=Math.floor(index/grid);
 const art=`library-${family}-covers.webp`,ceremony=`library-${family}-ceremonies.webp`;
 return [id,{title,pa,hint,layout:"library",category:family,form,art,artTile:{x,y,grid},ceremony,ceremonyTile:{x,y,grid},bg,tone,ink,accent,gold,pricePaise:14900}];
})));
