import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync,readdirSync} from 'node:fs';
const dist=new URL('../dist/',import.meta.url);
const names=readdirSync(dist).filter(s=>s.endsWith('.html'));
test('all 26 internal pages receive the shared final brand stylesheet; Custom Service remains excluded',()=>{
 assert.equal(names.length,27);
 for(const name of names){
  const s=readFileSync(new URL(name,dist),'utf8');
  const ref='./site-brand-v93.css?v=1';
  if(name==='custom-service.html')assert.ok(!s.includes(ref),name);
  else {assert.ok(s.includes(ref),name);assert.ok(s.indexOf(ref)<s.indexOf('</head>'),name)}
 }
});
test('drawer palette and owner theme use homepage maroon, preserving semantic statuses and print',()=>{
 const s=readFileSync(new URL('site-brand-v93.css',dist),'utf8');
 assert.match(s,/^\/\*[\s\S]*?@media screen\s*\{/);
 assert.match(s,/\.professional-home \.tpw-main-drawer\{background:var\(--tpw-brand-maroon\)/);
 assert.match(s,/--tpw-brand-maroon:#64143b;--tpw-brand-main:#8b1249/);
 assert.match(s,/\.professional-home \.header-counter \.counter-fallback\{color:#fff1f6\}/);
 assert.doesNotMatch(s,/\.status-pill\s*\{|\.settings-message.success\s*\{|\.tpw-site-notice-success\s*\{|\.flag-ok\s*\{/);
 assert.doesNotMatch(s,/\.swatch\.green\s*\{|#resumePreview\s*\{/);
 const owner=readFileSync(new URL('owner-dashboard.html',dist),'utf8');
 assert.match(owner,/data-tpw-theme="owner-dashboard"/);
 assert.match(owner,/name="robots" content="noindex,nofollow"/);
});
