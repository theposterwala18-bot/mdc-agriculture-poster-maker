import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {richApproved,byRichId} from '../dist/rich-approved-data.js';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
const expected=[
'wed-marigold-atelier','bday-blush-pop','bday-ruby-party','bday-pink-keepsake','bday-emerald-spotlight',
'bhog-pearl-memorial','path-pearl-jaal','path-sage-folio','sale-couture-drop','sale-electric-blue','sale-warm-table','sale-monochrome-market','sale-violet-studio',
'agri-fieldpro','agri-sunset-harvest','agri-graphite-specs','notice-red-carpet','notice-champagne-gala','notice-midnight-gold','notice-ironline-gym','notice-saffron-kitchen',
'missing-clear-alert','animal-pet-home','animal-green-farm'].map(x=>'tpw-20261223-rich-'+x);
const newIds=["tpw-20261224-rich-path-amrit-dawn","tpw-20261224-rich-notice-olive-atelier","tpw-20261224-rich-notice-rose-quartz","tpw-20261224-rich-notice-fresh-care","tpw-20261224-rich-bhog-quiet-sky","tpw-20261224-rich-sale-grid-luxe","tpw-20261224-rich-sale-sonic-slice"];
test('rich editor contains exactly the explicitly approved 63 stable IDs',()=>{
  assert.deepEqual(richApproved.map(x=>x.id),[...[1,2,3,4,5,6,7,11,12].map(n=>"tpw-20261228-"+String(n).padStart(2,"0")),...[27,26,25].flatMap(day=>({27:[1,2,3,4,9,10,12],26:[1,2,4,5,6,11,12,13],25:[1,2,3,4,8,9,11,12]})[day].map(n=>"tpw-202612"+day+"-"+String(n).padStart(2,"0"))),...newIds,...expected]);assert.equal(byRichId.size,63);
  for(const t of richApproved){
    const mapped={'agri-sale':'index.html',death:'death-bhog.html','general-sale':'general-sale.html'}[t.nativeModule]||t.nativeModule;
    assert.equal(t.billingModule,mapped);
    assert.equal(t.source,'./assets/rich-approved/'+t.id+'.svg');
    assert.equal(t.thumb,'./assets/rich-approved/'+t.id+'.webp');
    const svg=read(t.source);assert.match(svg,/width="1080" height="1620" viewBox="0 0 1080 1620"/);
    const fields=[...svg.matchAll(/data-field="([^"]+)"/g)].map(x=>x[1]),photos=[...svg.matchAll(/data-photo="([^"]+)"/g)].map(x=>x[1]);
    assert.deepEqual(fields,t.fields.map(f=>f.id));assert.deepEqual(photos,t.photos.map(f=>f.id));
    const thumb=fs.readFileSync(new URL('../dist/'+t.thumb,import.meta.url));assert.equal(thumb.subarray(8,12).toString(),'WEBP');
  }
});
test('legacy dispatch retains original editor and invalid rich query never reaches adapter',()=>{
  const entry=read('universal-poster-entry.js'),html=read('universal-poster.html');
  assert.match(entry,/if\(!params.has\("rich"\)\)\{\s*await import\("\.\/universal-poster\.js\?v=5\.13\.4"\)/);
  assert.match(entry,/params.getAll\("module"\).length!==1\|\|params.get\("module"\)!==design.billingModule/);
  assert.match(entry,/document.body.dataset.richState="error"/);
  assert.match(html,/src="universal-poster-entry-20261230.js"/);
  assert.doesNotMatch(html,/src="universal-poster.js/);
});
test('approved editor uses only existing gated PNG/PDF controller and blocks stale renders',()=>{
  const adapter=read('rich-approved-adapter.js');
  assert.match(adapter,/import \{createPosterExportController\} from "\.\/poster-export\.js\?v=5\.9\.2"/);
  assert.match(adapter,/params.get\("module"\)!==design.billingModule/);
  assert.match(adapter,/if\(version!==renderVersion\|\|pendingUploads.size\)return/);
  assert.match(adapter,/const block=!ready\|\|busy\|\|pendingUploads.size>0/);
  assert.match(adapter,/if\(pdf\)pdf.disabled=block/);
  assert.match(adapter,/if\(mode==="pdf"\)await controller.downloadPDF\(\);else await controller.downloadPNG\(\)/);
  assert.doesNotMatch(adapter,/\.download\s*=|downloadBlob|record-download|create-order|Razorpay|makeOutputCanvas\(/);
  assert.match(adapter,/ready=false;renderError=false;renderVersion\+\+;clearTimeout\(timer\);clearCanvas\(canvas\)/);
});
