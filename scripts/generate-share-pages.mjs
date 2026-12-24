// Generates crawler-readable, public, static previews exclusively from the shipped
// catalogue. No client/session data, remote calls, redirect or payment integration.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {publicGalleryTemplates,browseCategories} from '../dist/catalog-v9-core.js';
import {publicDesignUrl,publicShareUrl} from '../dist/design-share.js';
const root=fileURLToPath(new URL('../',import.meta.url)),dist=path.join(root,'dist');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const output=path.join(dist,'share');
const plans=publicGalleryTemplates.map(t=>{
 if(!/^[a-z0-9][a-z0-9_-]*$/i.test(t.id))throw Error('Invalid public ID');
 const source=path.resolve(dist,t.thumb);
 if(!source.startsWith(path.join(dist,'assets')+path.sep)||!fs.existsSync(source))throw Error('Missing public thumbnail '+t.id);
 return {id:t.id,title:t.name,category:browseCategories.find(c=>c[0]===t.cat)?.[1]||t.cat,source,editor:publicDesignUrl(t.href),url:publicShareUrl(t.href),thumb:'https://theposterwala.in/'+t.thumb,image:'https://theposterwala.in/share/'+t.id+'.jpg'};
});
if(new Set(plans.map(p=>p.id)).size!==plans.length||new Set(plans.map(p=>p.url)).size!==plans.length)throw Error('Duplicate public ID');
fs.mkdirSync(output,{recursive:true});
// Generated-only directory. Stage outputs first; omit removed public IDs entirely.
const tmp=fs.mkdtempSync(path.join(dist,'.share-build-'));
try{
 const job=spawnSync('python3',[path.join(root,'scripts','generate-share-images.py'),tmp],{input:JSON.stringify(plans),encoding:'utf8',maxBuffer:1024*1024});
 if(job.status!==0)throw Error(job.stderr||job.error||'Social JPEG generation failed');
 for(const p of plans){
  const e=escape,desc='Preview and customize this '+p.category.toLowerCase()+' design on The Poster Wala. ਆਪਣੇ ਡਿਜ਼ਾਈਨ ਨੂੰ ਤਿਆਰ ਕਰੋ।';
  const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow">
<title>${e(p.title)} · The Poster Wala</title><meta name="description" content="${e(desc)}"><link rel="canonical" href="${e(p.url)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="The Poster Wala"><meta property="og:title" content="${e(p.title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${e(p.url)}"><meta property="og:image" content="${e(p.image)}"><meta property="og:image:secure_url" content="${e(p.image)}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1080"><meta property="og:image:height" content="1080"><meta property="og:image:alt" content="${e(p.title)} design preview">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(p.title)}"><meta name="twitter:description" content="${e(desc)}"><meta name="twitter:image" content="${e(p.image)}">
<style>*{box-sizing:border-box}body{margin:0;color:#301622;background:#fff5f7;font:16px/1.5 system-ui,sans-serif}header{background:#64143b;color:#fff;padding:15px clamp(16px,4vw,36px);font-weight:800}header a{color:inherit;text-decoration:none}main{max-width:680px;padding:24px;margin:auto;text-align:center}h1{font-size:clamp(23px,6vw,34px);line-height:1.2;margin:0 0 8px}p{margin:8px 0 16px}.art{display:block;width:auto;max-width:100%;max-height:54vh;margin:0 auto 16px;border-radius:10px;object-fit:contain;box-shadow:0 8px 24px #64143b25;border:1px solid #e0bdcc}.edit,.browse{display:block;max-width:420px;margin:10px auto;padding:13px 16px;border-radius:10px;font-weight:750;text-decoration:none}.edit{background:#64143b;color:white;border:1px solid #64143b}.browse{border:1px solid #64143b;color:#64143b}a:focus-visible{outline:3px solid #db9d45;outline-offset:4px}footer{padding:12px;text-align:center;font-size:13px;color:#694455}</style>
</head><body><header><a href="https://theposterwala.in/">The Poster Wala · ਪੋਸਟਰ ਵਾਲਾ</a></header><main><h1>${e(p.title)}</h1><p>${e(p.category)} · Public template preview</p><img class="art" src="${e(p.thumb)}" alt="${e(p.title)} design"><a class="edit" href="${e(p.editor)}">Edit this design · ਆਪਣਾ ਡਿਜ਼ਾਈਨ ਬਣਾਓ</a><a class="browse" href="https://theposterwala.in/#catalogV9">Browse more designs · ਹੋਰ ਡਿਜ਼ਾਈਨ</a></main><footer>Free preview. Existing download and payment terms apply.</footer></body></html>\n`;
  fs.writeFileSync(path.join(tmp,p.id+'.html'),html);
  if(!fs.statSync(path.join(tmp,p.id+'.jpg')).size)throw Error('Missing social JPEG');
 }
 fs.rmSync(output,{recursive:true,force:true});fs.renameSync(tmp,output);
 console.log('Generated '+plans.length+' static public design previews (HTML + JPEG)');
}catch(err){fs.rmSync(tmp,{recursive:true,force:true});throw err}
