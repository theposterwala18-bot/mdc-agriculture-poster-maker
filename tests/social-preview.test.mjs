import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {publicGalleryTemplates} from '../dist/catalog-v9-core.js';
import {publicShareUrl,publicDesignUrl} from '../dist/design-share.js';
import {spawnSync} from 'node:child_process';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
test('static previews are generated for every public ID only, with crawler-readable unique metadata and exact editor link',()=>{
 const entries=fs.readdirSync('dist/share');
 assert.equal(entries.length,publicGalleryTemplates.length*2);
 const seen=new Set();
 for(const t of publicGalleryTemplates){
  const url=publicShareUrl(t.href),editor=publicDesignUrl(t.href),jpg='https://theposterwala.in/share/'+t.id+'.jpg';
  const html=fs.readFileSync('dist/share/'+t.id+'.html','utf8');
  for(const [k,v] of [['og:url',url],['og:title',t.name],['og:image',jpg],['og:image:type','image/jpeg'],['og:image:width','1080'],['og:image:height','1080']])assert(html.includes('<meta property="'+k+'" content="'+esc(v)+'">'),t.id+' '+k);
  assert(html.includes('href="'+esc(url)+'"'));assert(html.includes('class="edit" href="'+esc(editor)+'"'));
  assert(html.includes('src="'+esc('https://theposterwala.in/'+t.thumb)+'"'));
  assert(!/<script|http-equiv=["']refresh|data:image|orderId|sessionToken/.test(html));
  assert(!seen.has(url));seen.add(url);
  const bytes=fs.readFileSync('dist/share/'+t.id+'.jpg');assert(bytes[0]===255&&bytes[1]===216&&bytes.at(-2)===255&&bytes.at(-1)===217);
  assert(bytes.length<450000,t.id+' oversized');
 }
});
test('every social JPEG contains its exact public thumbnail, aspect preserved and unmistakably legible',()=>{
 const rows=publicGalleryTemplates.map(t=>[t.id,t.thumb]);
 const py=`import json,sys
from PIL import Image,ImageOps,ImageChops,ImageStat
for i,path in json.load(sys.stdin):
 a=Image.open('dist/'+path).convert('RGB')
 a=ImageOps.contain(a,(1000,1000),Image.Resampling.LANCZOS)
 im=Image.open('dist/share/'+i+'.jpg');assert im.format=='JPEG' and im.size==(1080,1080),i
 x,y=(1080-a.width)//2,(1080-a.height)//2
 err=sum(ImageStat.Stat(ImageChops.difference(a,im.convert('RGB').crop((x,y,x+a.width,y+a.height)))).mean)/3
 assert err<15,(i,err)
 print(i,round(err,2))
`;
 const result=spawnSync('python3',['-c',py],{input:JSON.stringify(rows),encoding:'utf8'});
 assert.equal(result.status,0,result.stderr||result.stdout);
});
