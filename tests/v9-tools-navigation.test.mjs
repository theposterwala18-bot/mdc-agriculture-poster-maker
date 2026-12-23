import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=name=>readFile(new URL('../dist/'+name,import.meta.url),'utf8');
const utilities=['tools.html','smart-image-studio.html','image-format-converter.html','passport-photo.html','pdf-tools.html','pdf-text-editor.html','aadhaar-print.html','card-page-maker.html','resume-maker.html','ai-upscale.html'];
test('all shared-tool pages expose a real standalone Home anchor and current navigation',async()=>{
 for(const file of utilities){
  const html=await read(file);
  assert.match(html,/<a[^>]*href="\.\/"[^>]*>/,file);
  assert.ok(html.includes('tools-navigation.js?v=1.3.0'),file+' JS cache version');
  assert.ok(html.includes('tools-navigation.css?v=1.1.0'),file+' CSS cache version');
  assert.equal(new URL('./','https://theposterwala.in/'+file).href,'https://theposterwala.in/');
  assert.equal(new URL('./','https://example.org/site/'+file).href,'https://example.org/site/');
 }
});
test('Home and Tools Dashboard are distinct destinations, including on mobile',async()=>{
 const js=await read('tools-navigation.js');
 assert.match(js,/const homeHref="\.\/";/);
 assert.match(js,/homeLink\("tpw-tools-brand","The Poster Wala"\)/);
 assert.match(js,/homeLink\("tpw-tools-mobile-home","Home"\)/);
 assert.match(js,/\["◫","Tools Dashboard","tools\.html"\]/);
 assert.match(js,/a\.href=homeHref/);
 assert.match(js,/nav\.inert=mobile\.matches&&!expanded/);
 assert.doesNotMatch(js,/preventDefault|location\.replace|history\./);
});
test('tool directory and utilities use V9 blush and maroon palette with visible mobile Home',async()=>{
 const [nav,pages,dir,studio]=await Promise.all(['tools-navigation.css','tools-pages.css','tools-directory.css','smart-image-studio.css'].map(read));
 assert.ok(pages.includes('#fff7fa'));assert.ok(pages.includes('#8b1249'));
 assert.ok(nav.includes('#64143b'));assert.match(nav,/max-width:950px/);
 assert.match(nav,/\.tpw-tools-mobilebar\{position:fixed[^}]+display:flex/);
 assert.match(nav,/min-height:44px/);
 assert.ok(dir.includes('#e7c2d1'));assert.ok(dir.includes('#64143b'));
 assert.ok(studio.includes('#fff7fa'));assert.ok(studio.includes('#64143b'));
});
