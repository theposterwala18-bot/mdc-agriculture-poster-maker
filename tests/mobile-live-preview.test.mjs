import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=n=>readFile(new URL('../dist/'+n,import.meta.url),'utf8');
test('all native poster and video editors include the mobile-only companion, not the public tools',async()=>{
 for(const route of ['index','universal-poster','death-bhog','general-sale','wedding-video']){
  const html=await read(route+'.html');assert.match(html,/mobile-live-preview\.css\?v=2/);assert.match(html,/mobile-live-preview\.js\?v=2/);
 }
 for(const route of ['owner-dashboard','custom-service','tools'])assert.doesNotMatch(await read(route+'.html'),/mobile-live-preview\.js/);
});
test('companion mirrors actual formatted preview, including aspect ratio and credit, without writing source or using network',async()=>{
 const js=await read('mobile-live-preview.js');assert.match(js,/canvas\.format-preview-canvas:not\(\[hidden\]\)/);assert.match(js,/ctx\.drawImage\(image,0,0,w,h\)/);
 assert.doesNotMatch(js,/fetch\(|localStorage|sessionStorage|source\.(height|width)\s*=|downloadBlob|\.toDataURL\(/);
 assert.match(js,/document\.hidden/);assert.match(js,/cancelAnimationFrame/);assert.match(js,/window\.visualViewport/);
});
test('layout is phone-only; Hide, Larger and Full view are reversible UI controls',async()=>{
 const css=await read('mobile-live-preview.css'),js=await read('mobile-live-preview.js');
 assert.match(css,/\.tpw-live-dock\{display:none\}/);assert.match(css,/@media\(max-width:760px\)/);assert.match(js,/phone\.matches/);assert.match(js,/Show preview/);assert.match(js,/Full view/);assert.match(js,/keepFocused/);
});
test('gallery actions keep the canonical design link and existing share action',async()=>{
 const js=await read('catalog-v9.js'),html=await read('index.html');assert.match(js,/v9-create-action/);assert.match(js,/edit\.href=t\.href/);assert.match(js,/n\.append\(link,edit,createDesignShareButton\(t\)\)/);assert.match(html,/tpw-quick-studios/);
});
test('wedding price stays dynamic; private review is not a production pricing patch',async()=>{
 for(const route of ['wedding-catalog','wedding-video']) assert.match(await read(route+'.html'),/data-wedding-price/);
 assert.match(await read('wedding-live-price.js'),/priceRequest\(/);assert.doesNotMatch(await read('wedding-live-price.js'),/₹149 \(sample\)/);
});

test('keyboard viewport shrink keeps user-selected preview height stable; mobile text controls avoid iOS focus zoom',async()=>{
 const css=await read('mobile-live-preview.css'),js=await read('mobile-live-preview.js');
 assert.match(css,/\.tpw-live-dock canvas\{[^}]*height:170px/);
 assert.match(css,/\.tpw-live-dock\[data-size=compact\] canvas\{height:106px\}/);
 assert.doesNotMatch(css,/tpw-visible-height|dvh|svh/);
 assert.match(css,/font-size:16px!important/);assert.match(js,/offsetLeft/);assert.match(js,/vv\?\.width/);
});

test('compact three-action editor header preserves original home, support, module and reset links; background removal stays intact',async()=>{
 const css=await read('customer-ui-review.css');
 assert.match(css,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(css,/min-height:44px/);
 for(const route of ['universal-poster','death-bhog','general-sale']){
  const html=await read(route+'.html');
  assert.match(html,/customer-ui-review\.css\?v=2/);
  assert.match(html,/class="module-home-button" href="\.\/"/);
  assert.match(html,/href="\.\/client-inbox\.html"/);
  assert.match(html,/id="(?:universal|bhog|gs)ResetButton"/);
  assert.match(html,/photo-cutout-controls\.js\?v=4/);
 }
 assert.match(await read('index.html'),/href="cutout-studio.html">AI Background Remover/);
 assert.match(await read('cutout-studio.html'),/id="cut"/);
});
