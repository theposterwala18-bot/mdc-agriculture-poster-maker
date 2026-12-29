import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {HD_MODELS} from '../dist/portrait-hd-models.js';
const get=p=>read('dist/'+p,'utf8');
test('all creative photo upload editors opt in; original document workflows do not',()=>{
 for(const p of ['index','universal-poster','general-sale','death-bhog','wedding-video','resume-maker','passport-photo','image-format-converter'])assert.match(get(p+'.html'),/photo-cutout-controls\.js\?v=4/);
 for(const p of ['aadhaar-print','card-page-maker','pdf-tools','pdf-text-editor','custom-service'])assert.doesNotMatch(get(p+'.html'),/photo-cutout-controls\.js/);
 assert.match(get('tools.html'),/href="cutout-studio.html"/);assert.match(get('smart-image-studio.html'),/id="studioCutout"/);
 assert.match(get('photo-cutout-controls.js'),/input\.dispatchEvent\(new Event\("change"/);
 assert.match(get('app.js'),/item\.originalImage=source;item\.image=source/);
});
test('HD engines are version pinned and checked; old standalone options retained',()=>{
 for(const s of Object.values(HD_MODELS)){assert.match(s.url,/\/resolve\/[a-f0-9]{40}\//);assert.match(s.sha,/^[a-f0-9]{64}$/);assert.ok(s.bytes>0)}
 const worker=get('portrait-hd-worker.js');assert.match(worker,/crypto\.subtle\.digest/);assert.match(worker,/credentials:"omit"/);assert.match(worker,/wasm\.numThreads=1/);
 const page=get('cutout-studio.html');for(const id of ['hd512','hd768','hd1024','product','portrait','general'])assert.match(page,new RegExp('value="'+id+'"'));
 for(const id of ['brush','undo','resolution','square','background','ai','export'])assert.match(page,new RegExp('id="'+id+'"'));
 assert.match(get('wedding-video.js'),/snapshotPhotoBlob\(image\)/);assert.match(get('photo-alpha.js'),/preserveAlpha\?'image\/png':'image\/jpeg'/);
});

test('existing image tools render the AI cutout actions before JS; route-independent enhancement and lazy-load preserve upload handlers',()=>{
 const expected={index:2,'universal-poster':3,'death-bhog':2,'general-sale':4,'wedding-video':5,'resume-maker':1,'passport-photo':1,'image-format-converter':1};
 for(const [p,n] of Object.entries(expected)){
  const html=get(p+'.html');assert.equal((html.match(/data-cutout-input=/g)||[]).length,n,p);assert.match(html,/defer src="\.\/photo-cutout-controls\.js\?v=4"/);
 }
 const script=get('photo-cutout-controls.js');assert.doesNotMatch(script,/location\.pathname/);assert.match(script,/import\("\.\/photo-cutout-dialog\.js\?v=3"\)/);assert.match(script,/staticButton/);assert.match(script,/input\.dispatchEvent\(new Event\("change"/);
});
