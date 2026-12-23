import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const read=name=>fs.readFileSync(new URL("../dist/"+name,import.meta.url),"utf8");
test("compact homepage puts actual Featured gallery immediately before category covers",()=>{
 const html=read("index.html"),js=read("catalog-v9.js");
 assert(html.indexOf('id="v9Search"')<html.indexOf('id="v9FeaturedGrid"'));
 assert(html.indexOf('id="v9FeaturedGrid"')<html.indexOf('id="v9Grid"'));
 assert.match(js,/featured\.replaceChildren\(\.\.\.homeRows\.map\(card\)\)/);
 assert.match(js,/state\.sort=cat==="all"\?"featured":"all"/);
 assert.match(js,/link\.href=t\.href/);
 assert.match(js,/publicCategoryCover\(curation,cat\)/);
});
test("header Pricing and lower offers open the original dynamic checkout, with no price in the header",()=>{
 const html=read("index.html"),js=read("subscription-plans.js"),css=read("compact-home.css");
 assert.equal((html.match(/id="plansButton"/g)||[]).length,1);
 assert.match(html,/<button class="compact-price-button" id="plansButton"[^>]*>Pricing<\/button>/);
 assert.match(html,/id="homeOfferPlansButton"/);
 assert.match(js,/getElementById\("plansButton"\)\?\.addEventListener\("click",openPlans\)/);
 assert.match(js,/getElementById\("homeOfferPlansButton"\)\?\.addEventListener\("click",openPlans\)/);
 assert.match(css,/\.professional-home \.plan-card button\{\s*color:#fff;background:#8b1249/);
 assert.match(html,/id="homeWelcomeOffer"[^>]*hidden/);
});
