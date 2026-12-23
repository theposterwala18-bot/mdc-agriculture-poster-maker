import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
const root=fileURLToPath(new URL('../',import.meta.url));
const packs=path.join(root,'gallery-packs');
const manifest=JSON.parse(fs.readFileSync(path.join(packs,'manifest.json'),'utf8'));
const hash=b=>createHash('sha256').update(b).digest('hex');
const bytes=Buffer.concat(manifest.parts.map(p=>{
 if(!/^gallery-v9-\d{2}\.part$/.test(p.file))throw Error('Invalid asset pack name');
 const b=fs.readFileSync(path.join(packs,p.file));if(hash(b)!==p.sha256)throw Error('Asset pack integrity check failed: '+p.file);return b;
}));
if(hash(bytes)!==manifest.sha256)throw Error('Archive integrity check failed');
const records=JSON.parse(gunzipSync(bytes,{maxOutputLength:12000000}).toString('utf8'));
if(!Array.isArray(records)||records.length!==manifest.count||new Set(records.map(r=>r.dir+"/"+r.name)).size!==records.length)throw Error('Invalid asset list');
const dest=path.join(root,'dist','assets');
const pending=records.map(r=>{
 if(!['catalog-v9','catalog-v9-art'].includes(r.dir)||!/^[A-Za-z0-9_-]+\.webp$/.test(r.name))throw Error('Invalid thumbnail name');
 const b=Buffer.from(r.data,'base64');
 if(hash(b)!==r.sha256||b.subarray(0,4).toString()!=='RIFF'||b.subarray(8,12).toString()!=='WEBP')throw Error('Invalid thumbnail: '+r.name);
 const f=path.join(dest,r.dir,r.name);
 if(fs.existsSync(f)&&hash(fs.readFileSync(f))!==r.sha256)throw Error('Refusing to overwrite changed thumbnail '+r.name);
 return {f,b};
});
for(const {f,b} of pending)if(!fs.existsSync(f)){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b,{flag:'wx'});}
console.log('Verified gallery thumbnails: '+pending.length);
