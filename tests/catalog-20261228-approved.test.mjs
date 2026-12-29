import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {approvedGallery20261228} from '../dist/catalog-20261228-approved.js';
import {richApproved20261228} from '../dist/rich-approved-20261228-data.js';
import {publicGalleryTemplates,normalizeCuration,homeFeatured,orderedTemplates,changeFeatured,byId} from '../dist/catalog-v9-core.js';
import {templateIds} from '../backend/gallery-v9-ids.mjs';
import {validateConfig} from '../backend/featured-gallery.worker.mjs';
const selected=[1,2,3,4,5,6,7,11,12].map(n=>'tpw-20261228-'+String(n).padStart(2,'0'));
const rejected=[8,9,10].map(n=>'tpw-20261228-'+String(n).padStart(2,'0'));
test('Only the nine 28 December approved IDs are public; original Featured unchanged',()=>{
 assert.deepEqual(approvedGallery20261228.map(t=>t.id),selected);
 assert.deepEqual(richApproved20261228.map(t=>t.id),selected);
 assert.equal(publicGalleryTemplates.length,267);
 for(const id of rejected){assert(!byId.has(id));assert(!Object.values(templateIds).flat().includes(id));assert(!fs.existsSync('dist/assets/rich-approved/'+id+'.svg'))}
 const c=normalizeCuration(null);
 assert.equal(homeFeatured(c).length,17);
 assert.deepEqual(orderedTemplates({cat:'all',sort:'latest'},c).slice(0,9).map(t=>t.id),selected);
 for(const row of approvedGallery20261228){
  const design=richApproved20261228.find(t=>t.id===row.id),url=new URL(row.href,'https://theposterwala.in');
  assert.equal(url.searchParams.get('module'),design.billingModule);
  assert.equal(url.searchParams.get('rich'),row.id);
  assert(templateIds[row.cat].includes(row.id));
  const next=structuredClone(c);assert(changeFeatured(next,row.cat,row.id,'toggle'));assert.deepEqual(validateConfig(next),next);
  assert(fs.existsSync('dist/share/'+row.id+'.html'));
 }
});
test('Immutable release entrypoints match the verified canonical catalogue, not a cached older import',async()=>{
 const [a,b]=await Promise.all([import('../dist/catalog-v9-core-20261228.js'),import('../dist/catalog-v9-core.js')]);
 assert.deepEqual(a.publicGalleryTemplates,b.publicGalleryTemplates);
 assert.equal(a.publicGalleryTemplates.length,267);
 assert(fs.readFileSync('dist/index.html','utf8').includes('src="catalog-v9-20261228.js"'));
 for(const [old,alias] of [['catalog-v9.js','catalog-v9-20261228.js'],['catalog-v9-core.js','catalog-v9-core-20261228.js'],['catalog-v9-data.js','catalog-v9-data-20261228.js'],['design-share.js','design-share-20261228.js']]){
  const strip=s=>s.replace(/(?:-20261228\.js|\.js\?v=\d+)/g,'.js');
  assert.equal(strip(fs.readFileSync('dist/'+old,'utf8')),strip(fs.readFileSync('dist/'+alias,'utf8')));
 }
});
