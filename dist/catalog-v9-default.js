export const legacyHomeLimits={"wedding":4,"birthday":3,"bhog":3,"path":2,"sale":3,"agri":2,"notice":1,"video":0};
export const initialGalleryCuration={"featured":{"wedding":["w502","w503","w505","w510","w514","w521","w522","w523","w524","w541","w542","w543","w561","w562","w563"],"birthday":["v8-champagne","v8-emerald-gold","v8-pink-party","v8-midnight-editorial","v8-ivory-gold","birthday-rose-gala","birthday-royal-midnight","birthday-balloon-cloud","birthday-jungle-safari","birthday-celestial","birthday-butterfly-garden","birthday-candy-carnival","birthday-sapphire-celebrate","birthday-peony-parchment"],"bhog":["b19","b20","b1","b2","b3","b4","b5","b6","b7","b8","b9","b10","b11","b12","b13"],"path":["p711","p712","p713","p714","p715","p716","p717","p718","p719","p720"],"sale":["v8-red-flash","v8-fashion-editorial","v8-blue-tech","v8-food-combo","v8-black-gold","v8-minimal-catalog","s1","s2","s3","s4","s5","s6","s7","s8","s9"],"agri":["v8-field-pro","v8-machine-deal","ag1","ag2","ag3","ag4","ag5","ag6","ag7","ag8","ag9","ag10","ag11","ag12","ag13"],"notice":["v8-grand-opening","v8-hiring","v8-event","notice-631","notice-632","notice-633"],"video":["v-sp-fulmoon","v-sp-basantwind","v-sp-silkstory","v-sp-foldedivory","v-sp-lilyatelier","v-sp-inkheirloom","v-sp-glasspeacock","v-sp-paprikapress","v-sp-seharcourtyard","v-kashi","v-jaipur","v-malligai","v-pattachitra","v-paithani","v-chinar"],"missing":[],"animal-sale":[]},"cover":{"wedding":"w502","birthday":"v8-champagne","bhog":"b19","path":"p711","sale":"v8-red-flash","agri":"v8-field-pro","notice":"v8-grand-opening","video":"v-sp-fulmoon","missing":"tpw-20261223-rich-missing-clear-alert","animal-sale":"tpw-20261223-rich-animal-pet-home"},"homeLimits":{"wedding":4,"birthday":2,"bhog":3,"path":2,"sale":3,"agri":2,"notice":1,"video":0,"missing":0,"animal-sale":0}};

// Upgrade the old published configuration without mutating the stored row.
// The owner requested Royal Portrait removed from Featured only. Reduce the
// birthday home count if it occupied a visible slot rather than promoting an
// unrelated design. Preserve all other choices and permit re-adding it later.
export function upgradeLegacyCuration(value){
 const featured=JSON.parse(JSON.stringify(value.featured||{})),cover={...(value.cover||{})},homeLimits={...legacyHomeLimits,missing:0,"animal-sale":0};
 for(const cat of ["missing","animal-sale"]){featured[cat]=[];cover[cat]=initialGalleryCuration.cover[cat]}
 const birthday=featured.birthday||[],removed=birthday.indexOf("v8-royal-gold");
 if(removed>=0){if(removed<homeLimits.birthday)homeLimits.birthday--;featured.birthday=birthday.filter(id=>id!=="v8-royal-gold")}
 if(cover.birthday==="v8-royal-gold")cover.birthday=featured.birthday?.[0]||initialGalleryCuration.cover.birthday;
 return {featured,cover,homeLimits,revision:value.revision};
}
