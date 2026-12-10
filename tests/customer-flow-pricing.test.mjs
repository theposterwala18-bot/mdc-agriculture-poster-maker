import test from "node:test";
import assert from "node:assert/strict";
import {readFile,access} from "node:fs/promises";
const root=new URL("../dist/",import.meta.url),read=n=>readFile(new URL(n,root),"utf8");
test("no fake price flash while remote config loads",async()=>{
 const [home,js]=await Promise.all([read("index.html"),read("subscription-plans.js")]);
 assert.match(home,/id="homePosterPrice"[^>]*>Loading price/);
 assert.doesNotMatch(home,/id="homePosterPrice"[^>]*>₹25/);
 assert.doesNotMatch(home,/<b>₹(?:500|2,000|3,500)<\/b>/);
 assert.doesNotMatch(js,/showPlanOffers\(fallbackPlans\)/);
 assert.doesNotMatch(js,/showPosterPrice\(\{defaultPricePaise:2500\}\)/);
 assert.match(js,/loadPublicConfig\(\)/);
 assert.match(js,/homePlanOffer\.replaceChildren\(\)/);
});
test("visible pricing does not fall back to 25 rupees on missing config",async()=>{
 const js=await read("subscription-plans.js");
 assert.match(js,/return prices\.length\?Math\.min\(\.\.\.prices\):null/);
 assert.match(js,/Price unavailable/);
 assert.ok(!js.includes("const fallbackPlans="));
});
test("customer never receives local template owner action UI",async()=>{
 const [html,js]=await Promise.all([read("universal-poster.html"),read("universal-poster.js")]);
 assert.doesNotMatch(html,/Owner Template Control|hideSelectedTemplate|restoreTemplates/);
 assert.doesNotMatch(js,/getElementById\("hideSelectedTemplate"\)|getElementById\("restoreTemplates"\)/);
 assert.doesNotMatch(js,/mdc-hidden-templates/);
 assert.match(js,/function visibleTemplates\(\)/);
});
test("two clear homepage choices and actual quote form are present",async()=>{
 const [home,quote,custom,vite]=await Promise.all([read("index.html"),read("design-quote.html"),read("custom-service.html"),readFile(new URL("../vite.config.mjs",import.meta.url),"utf8")]);
 assert.match(home,/href="#moduleGroups">Browse Templates/);
 assert.match(home,/Get a Custom Quote/);
 assert.match(home,/href="design-quote\.html"/);
 assert.match(quote,/id="quickQuoteForm"/);
 for(const id of ["quoteType","quoteName","quoteContact","quoteMessage"])assert.ok(quote.includes('id="'+id+'"'));
 assert.match(quote,/mailto/);
 assert.match(custom,/href="design-quote.html"/);
 assert.match(vite,/design-quote.html/);
});
test("quote and feedback POST to same-origin without opening an email draft",async()=>{
 const [code,quote,feedback,home]=await Promise.all([read("direct-enquiry.js"),read("design-quote.html"),read("feedback.html"),read("index.html")]);
 assert.match(code,/\/api\/enquiries/);
 assert.match(code,/method:'POST'/);
 assert.doesNotMatch(code,/mailto:|location.href|razorpay/i);
 assert.match(quote,/data-enquiry-kind="quote"/);
 assert.match(feedback,/data-enquiry-kind="feedback"/);
 assert.match(home,/href="feedback\.html"/);
});
test("all newly added styles and scripts exist",async()=>{
 for(const file of ["customer-start.css","design-quote.html","direct-enquiry.js","feedback.html","index.html","universal-poster.js","subscription-plans.js"])await access(new URL(file,root));
});


test("homepage features templates before portfolio and pricing, and preserves card copy",async()=>{
 const [home,app,quote,notice]=await Promise.all([read("index.html"),read("app.js"),read("design-quote.html"),read("site-notice.js")]);
 assert.match(home,/<html lang="en">/);
 assert.equal((home.match(/data-home-preview=/g)||[]).length,4);
 assert.ok(home.indexOf('id="moduleGroups"') < home.indexOf('id="selectedWork"'));
 assert.ok(home.indexOf('id="selectedWork"') < home.indexOf('id="pricing"'));
 assert.match(app,/name: "Wedding Studio", punjabi: "ਵਿਆਹ, ਮੰਗਣੀ, ਮਹਿੰਦੀ ਤੇ ਹੋਰ ਸਮਾਗਮ"/);
 assert.match(home,/support-chat\.svg[^>]*aria-hidden="true"/);
 assert.match(quote,/Send Quote Request/);
 assert.doesNotMatch(home,/Hurry! Limited Time Offer/);
 assert.match(notice,/data-hide-resolved-payment-notice/);
 for(const page of ["assets/support-chat.svg","professional-home.css","home-preview-cards.js"])await access(new URL(page,root));
});

test("key English actions have concise Punjabi guidance without changing their routes",async()=>{
 const [home,quote,chat]=await Promise.all([read("index.html"),read("design-quote.html"),read("client-inbox.html")]);
 assert.match(home,/href="#moduleGroups">Browse Templates[\s\S]*?<small lang="pa">ਤਿਆਰ ਡਿਜ਼ਾਈਨ ਚੁਣੋ<\/small>/u);
 assert.match(home,/href="design-quote.html">Get a Custom Quote[\s\S]*?<small lang="pa">ਆਪਣੇ ਡਿਜ਼ਾਈਨ ਦੀ ਕੀਮਤ ਪੁੱਛੋ<\/small>/u);
 assert.match(home,/Support Chat<small lang="pa">ਮਦਦ ਲਈ ਚੈਟ<\/small>/u);
 assert.match(quote,/id="quoteContactHint" lang="pa"/);
 assert.match(chat,/making a poster\?[\s\S]*?<p lang="pa">/u);
 for(const html of [home,quote,chat])assert.match(html,/<html lang="en">/);
});
