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
// Approved rich artwork: separate immutable pack, verify exact bytes before use.
const richManifest=JSON.parse(fs.readFileSync(path.join(packs,'rich-v94-manifest.json'),'utf8'));
const richBytes=Buffer.concat(richManifest.parts.map(p=>{
 if(!/^rich-v94-\d{2}\.part$/.test(p.file))throw Error('Invalid rich pack name');
 const b=fs.readFileSync(path.join(packs,p.file));if(hash(b)!==p.sha256)throw Error('Rich pack integrity check failed: '+p.file);return b;
}));
if(hash(richBytes)!==richManifest.sha256)throw Error('Rich archive integrity check failed');
const richRecords=JSON.parse(gunzipSync(richBytes,{maxOutputLength:10000000}).toString('utf8'));
if(!Array.isArray(richRecords)||richRecords.length!==richManifest.count||new Set(richRecords.map(r=>r.name)).size!==richRecords.length)throw Error('Invalid rich assets list');
const richPending=richRecords.map(r=>{
 if(!/^tpw-20261223-rich-[a-z0-9-]+\.(svg|webp)$/.test(r.name))throw Error('Invalid rich asset name');
 const b=Buffer.from(r.data,'base64');
 const valid=r.name.endsWith('.svg')?b.toString('utf8').includes('<svg'):b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP';
 if(hash(b)!==r.sha256||!valid)throw Error('Invalid rich asset: '+r.name);
 const f=path.join(dest,'rich-approved',r.name);
 if(fs.existsSync(f)&&hash(fs.readFileSync(f))!==r.sha256)throw Error('Refusing to overwrite changed rich artwork '+r.name);
 return {f,b};
});
for(const {f,b} of richPending)if(!fs.existsSync(f)){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b,{flag:'wx'});}
console.log('Verified rich approved assets: '+richPending.length);

// Separate owner-approved 24 Dec pack.
const newManifest=JSON.parse(fs.readFileSync(path.join(packs,'rich-v95-manifest.json'),'utf8'));
const newBytes=Buffer.concat(newManifest.parts.map(p=>{
 if(!/^rich-v95-\d{2}\.part$/.test(p.file))throw Error('Invalid rich pack name');
 const b=fs.readFileSync(path.join(packs,p.file));if(hash(b)!==p.sha256)throw Error('Rich pack integrity check failed: '+p.file);return b;
}));
if(hash(newBytes)!==newManifest.sha256)throw Error('Rich archive integrity check failed');
const newRecords=JSON.parse(gunzipSync(newBytes,{maxOutputLength:10000000}).toString('utf8'));
if(!Array.isArray(newRecords)||newRecords.length!==newManifest.count||new Set(newRecords.map(r=>r.name)).size!==newRecords.length)throw Error('Invalid rich assets list');
const newPending=newRecords.map(r=>{
 if(!/^tpw-20261224-rich-[a-z0-9-]+\.(svg|webp)$/.test(r.name))throw Error('Invalid rich asset name');
 const b=Buffer.from(r.data,'base64');
 const valid=r.name.endsWith('.svg')?b.toString('utf8').includes('<svg'):b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP';
 if(hash(b)!==r.sha256||!valid)throw Error('Invalid rich asset: '+r.name);
 const f=path.join(dest,'rich-approved',r.name);
 if(fs.existsSync(f)&&hash(fs.readFileSync(f))!==r.sha256)throw Error('Refusing to overwrite changed rich artwork '+r.name);
 return {f,b};
});
for(const {f,b} of newPending)if(!fs.existsSync(f)){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b,{flag:'wx'});}
console.log('Verified 24 Dec approved assets: '+newPending.length);

// Exact revised selection, approved on 30 Dec.
const dec30Manifest=JSON.parse(fs.readFileSync(path.join(packs,'rich-20261230-manifest.json'),'utf8'));
const dec30Ids=new Set(["tpw-20261225-01","tpw-20261225-02","tpw-20261225-03","tpw-20261225-04","tpw-20261225-08","tpw-20261225-09","tpw-20261225-11","tpw-20261225-12","tpw-20261226-01","tpw-20261226-02","tpw-20261226-04","tpw-20261226-05","tpw-20261226-06","tpw-20261226-11","tpw-20261226-12","tpw-20261226-13","tpw-20261227-01","tpw-20261227-02","tpw-20261227-03","tpw-20261227-04","tpw-20261227-09","tpw-20261227-10","tpw-20261227-12"]);
const dec30Bytes=Buffer.concat(dec30Manifest.parts.map(p=>{
 if(!/^rich-20261230-\d{2}\.part$/.test(p.file))throw Error('Invalid 30 Dec pack filename');
 const b=fs.readFileSync(path.join(packs,p.file));if(hash(b)!==p.sha256)throw Error('30 Dec asset pack integrity failure');return b;
}));
if(hash(dec30Bytes)!==dec30Manifest.sha256)throw Error('30 Dec archive integrity failed');
const dec30Records=JSON.parse(gunzipSync(dec30Bytes,{maxOutputLength:70000000}).toString('utf8'));
if(!Array.isArray(dec30Records)||dec30Records.length!==46||dec30Records.length!==dec30Manifest.count||new Set(dec30Records.map(r=>r.name)).size!==46)throw Error('Invalid revised asset set');
const dec30Pending=dec30Records.map(r=>{
 const match=/^(tpw-202612(?:25|26|27)-\d{2})\.(svg|webp)$/.exec(r.name);
 if(!match||!dec30Ids.has(match[1]))throw Error('Unapproved asset '+r.name);
 const b=Buffer.from(r.data,'base64'), valid=match[2]==='svg'?b.toString('utf8').includes('<svg'):b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP';
 if(!valid||hash(b)!==r.sha256)throw Error('Invalid approved artwork '+r.name);
 const f=path.join(dest,'rich-approved',r.name);
 if(fs.existsSync(f)&&hash(fs.readFileSync(f))!==r.sha256)throw Error('Refusing changed artwork '+r.name);
 return {f,b};
});
for(const {f,b} of dec30Pending)if(!fs.existsSync(f)){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b,{flag:'wx'});}
console.log('Verified 23 newly approved posters (46 files).');
