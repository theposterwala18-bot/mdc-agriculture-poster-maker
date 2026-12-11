const specs=[
 [
  "kashi",
  "Kashi Dawn",
  "ਕਾਸ਼ੀ ਦੀ ਸਵੇਰ",
  "Gouache river ghats and a dawn reflection; a painted light wipe opens the invitation.",
  "#4e384d",
  "#d89463",
  "#f6dcab",
  "river",
  "none",
  "center",
  710,
  "#fff6e0",
  ""
 ],
 [
  "jaipur",
  "Jaipur Fresco",
  "ਜੈਪੁਰ ਦੀ ਨੱਕਾਸ਼ੀ",
  "Rajasthani pink palace fresco with pearl strings and slowly opening carved doors.",
  "#53243a",
  "#b75f79",
  "#ffd099",
  "pearls",
  "gatefold",
  "center",
  500,
  "#fff8e5",
  ""
 ],
 [
  "malligai",
  "Malligai Morning",
  "ਮੱਲਿਗਈ ਦੀ ਸਵੇਰ",
  "Tamil-inspired jasmine, banana leaves and bronze lamps in an airy ivory edition.",
  "#314538",
  "#dcd0aa",
  "#756036",
  "jasmine",
  "none",
  "left",
  480,
  "#273b31",
  "Muhoortham"
 ],
 [
  "pattachitra",
  "Alpana Courtyard",
  "ਅਲਪਨਾ ਵਿਹੜਾ",
  "A Bengali terracotta courtyard with an alpana flourish that draws itself into view.",
  "#531c26",
  "#b04b3d",
  "#ffd0aa",
  "alpana",
  "envelope",
  "center",
  515,
  "#fff8e9",
  "Gaye Holud"
 ],
 [
  "paithani",
  "Paithani Loom",
  "ਪੈਠਣੀ ਬੁਣਾਈ",
  "Maharashtrian silk brocade lit by traveling embroidery, with a white Antarpat scene.",
  "#252651",
  "#9d3b69",
  "#ffd69b",
  "loom",
  "gatefold",
  "left",
  595,
  "#fff5ea",
  "Halad"
 ],
 [
  "chinar",
  "Chinar Vows",
  "ਚਿਨਾਰ ਦੇ ਵਚਨ",
  "Lacquered Kashmiri miniature with tumbling chinar leaves and a twilight lakeside finale.",
  "#26293c",
  "#765047",
  "#ffc38b",
  "leaves",
  "none",
  "right",
  420,
  "#fff1d9",
  ""
 ],
 [
  "tanjore",
  "Temple Brass",
  "ਮੰਦਰ ਦੀ ਸੁਨਹਿਰੀ ਝਲਕ",
  "Tanjore-inspired gilded columns, sequenced oil-lamp glow and a brushed-gold reveal.",
  "#4c1b26",
  "#96714d",
  "#ffe1a8",
  "brass",
  "gatefold",
  "center",
  580,
  "#fff3d5",
  ""
 ],
 [
  "lotuspond",
  "Lotus Watercolour",
  "ਕਮਲ ਦੀ ਜਲਰੰਗੀ ਝੀਲ",
  "Airy watercolours with lotus ripples and floating pigments, printed directly on paper texture.",
  "#385663",
  "#dfc5c3",
  "#68445f",
  "lotus",
  "none",
  "center",
  460,
  "#24363e",
  ""
 ],
 [
  "sheesh",
  "Mirror Palace",
  "ਸ਼ੀਸ਼ ਮਹਿਲ",
  "A cinematic silver-and-teal palace where shards of light sweep across mirrored stone.",
  "#142c3b",
  "#447584",
  "#cbf7f4",
  "prism",
  "gatefold",
  "right",
  595,
  "#efffff",
  "Mehndi"
 ]
];
export const hinduPremium=specs.map(([id,title,pa,hint,bg,tone,gold,motion,opening,align,textY,ink,regional])=>{
 const sceneArt=Object.fromEntries(["cover","jaggo","main","reception"].map(k=>[k,`hp-${id}-${k}.webp`]));
 return {id,title,pa,hint,category:"hindu",layout:"hindu-premium",art:sceneArt.cover,sceneArt,bg,tone,ink,accent:tone,gold,motion,opening,align,textY,regional};
});


// Optional localized editor starters, never overwrite edits on a design change.
const ceremonyStarters={
 jaipur:{en:{jaggoTitle:"Mehndi"},pa:{jaggoTitle:"ਮਹਿੰਦੀ"}},
 malligai:{en:{mainTitle:"Muhoortham",jaggoTitle:"Pre-Wedding Blessings"},pa:{mainTitle:"ਵਿਆਹ ਦਾ ਮੁਹੂਰਤ",jaggoTitle:"ਵਿਆਹ ਤੋਂ ਪਹਿਲਾਂ ਅਸੀਸਾਂ"}},
 pattachitra:{en:{jaggoTitle:"Gaye Holud"},pa:{jaggoTitle:"ਗਾਏ ਹੋਲੁਦ"}},
 paithani:{en:{jaggoTitle:"Halad"},pa:{jaggoTitle:"ਹਲਦ"}},
 chinar:{en:{jaggoTitle:"Family Celebration"},pa:{jaggoTitle:"ਪਰਿਵਾਰਕ ਸਮਾਗਮ"}},
 tanjore:{en:{jaggoTitle:"Family Blessings"},pa:{jaggoTitle:"ਪਰਿਵਾਰ ਦੀਆਂ ਅਸੀਸਾਂ"}},
 sheesh:{en:{jaggoTitle:"Mehndi"},pa:{jaggoTitle:"ਮਹਿੰਦੀ"}},
};
for(const p of hinduPremium)if(ceremonyStarters[p.id])p.defaultCopy=ceremonyStarters[p.id];
