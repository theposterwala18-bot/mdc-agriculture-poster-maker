const records=[
 ["fulmoon","Noor of the Full Moon","ਪੂਰਨਮਾਸ਼ੀ ਦਾ ਨੂਰ","Moonlit indigo, reflected starlight and a rippling reveal","noor","#172337","#1d2a42","#f6f1e3","#2f4661","#d3c5a8","night","iris","#151e31"],
 ["basantwind","Basant Breeze","ਬਸੰਤ ਦੀ ਹਵਾ","Gouache fields, drifting mustard blooms and a rising dawn","basant","#fff3cd","#e6dbc4","#342f21","#7c632c","#644b24","wind","dawn","#fff3cd"],
 ["silkstory","Silk & Stories","ਰੇਸ਼ਮ ਦੀ ਕਹਾਣੀ","Jewel-toned Punjabi jacquard with moving embroidery","patola","#351628","#510d42","#fff7e6","#902b62","#ffd973","loom","weave","#33172c"],
 ["foldedivory","Folded Ivory","ਹਾਥੀਦੰਦ ਰੰਗੀ ਕਾਗਜ਼ ਕਲਾ","Sculpted paper, a folding reveal and levitating paper leaves","kaghaz","#f8f4e7","#e5decc","#25382c","#54715b","#70592b","paper","book","#f8f4e7"],
 ["lilyatelier","Lily Atelier","ਕੰਵਲਾਂ ਦੀ ਚਿੱਤਰਕਾਰੀ","Painterly lily pond, floating pads and slow botanical drift","pichwai","#e5eddf","#c5d5c5","#213f3c","#4b7370","#685a41","pond","water","#edf0e3"],
 ["inkheirloom","Ink Heirloom","ਵਿਰਸੇ ਦੀ ਸਿਆਹੀ","Hand-inked Punjab, growing illustration lines and a wash reveal","savera","#f5eedf","#dfd4bb","#202f47","#3a5572","#57472f","ink","wash","#f7edda"],
 ["glasspeacock","Peacock Glass","ਮੋਰ ਰੰਗੀ ਸ਼ੀਸ਼ੇ ਦੀ ਕਲਾ","Stained-glass geometry and glints that travel along foil seams","glass","#102e33","#1c454b","#f8f4e2","#347878","#f2d79e","prism","mosaic","#112e35"],
 ["paprikapress","Paprika Print House","ਸੁਰਖ਼ ਛਾਪਾਖ਼ਾਨਾ","Punjabi linocut with animated registration marks and rolling ink","mehmaan","#f4e5c9","#e4ceaa","#362c22","#7c3529","#69382b","press","roller","#f9edd0"],
 ["seharcourtyard","Sehar Courtyard","ਸਵੇਰ ਦਾ ਵਿਹੜਾ","Dimensional bronze and velvet, with sweeping beams and warm pinlights","sehar","#3e241c","#502a20","#fff8ea","#985d47","#f1c28c","stage","spot","#49291d"],
];
export const sikhPremium=records.map(([slug,title,pa,hint,kind,bg,tone,ink,accent,gold,motion,reveal,tint],i)=>{
 const prefix="sp-"+slug;
 const cover=prefix+"-cover.webp";
 return {id:prefix,title,pa,hint:"Sikh wedding · "+hint,category:"sikh",art:cover,
 sceneArt:{cover,jaggo:prefix+"-jaggo.webp",main:prefix+"-main.webp",reception:prefix+"-reception.webp"},
 layout:"sikh-premium",newest:40-2*i,bg,tone,ink,accent,gold,kind,motion,reveal,tint,opening:"gatefold",dark:[0,2,6,8].includes(i)};
});
