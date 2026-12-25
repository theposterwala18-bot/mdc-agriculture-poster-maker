import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=n=>readFile(new URL('../dist/'+n,import.meta.url),'utf8');
test('all native poster editor routes load the shared versioned preview layout',async()=>{
 for(const html of ['index.html','universal-poster.html','death-bhog.html','general-sale.html']){
   const source=await read(html);assert.match(source,/saved-designs\.css\?v=2/);assert.match(source,/class="preview-toolbar"/);
 }
});
test('toolbar reserves independent title, save, and export regions and fits remaining preview height',async()=>{
 const css=await read('saved-designs.css');
 assert.match(css,/container-name:tpw-preview;container-type:inline-size/);
 assert.match(css,/\.preview-toolbar\{display:grid;grid-template-columns:minmax\(0,1fr\)/);
 assert.match(css,/\.preview-toolbar>div:first-child\{grid-column:1;grid-row:1\}/);
 assert.match(css,/\.tpw-draft-editor\{grid-column:2;grid-row:1\}/);
 assert.match(css,/\.toolbar-actions\{grid-column:1\/-1;grid-row:2/);
 assert.match(css,/\.format-preview-canvas\{[^}]*max-height:100%!important;object-fit:contain/);
 assert.match(css,/\.poster-stage\{flex:1 1 0;min-height:0/);
});
