import test from 'node:test';
import assert from 'node:assert/strict';
import {beginManualPhoto,queueManualPhoto,finishManualPhoto,validPlacement} from '../dist/photo-placement.js';
import {readFileSync} from 'node:fs';
test('default is unchanged; manual can zoom from 10 to 1000 and move beyond the canvas',()=>{
 assert.ok(validPlacement('default',180,180,-180));
 assert.ok(!validPlacement('default',181,0,0));assert.ok(!validPlacement('default',100,181,0));
 assert.ok(validPlacement('manual',1000,-1200,-1800));assert.ok(validPlacement('manual',10,1200,1800));
 for(const args of [['manual',1001,0,0],['manual',10,0,1801],['manual',NaN,0,0],['bad',100,0,0]])assert.ok(!validPlacement(...args));
});
test('manual defers original image past template clip and renders full poster coordinates; preserves aspect',()=>{
 const calls=[],im={naturalWidth:400,naturalHeight:800},ctx={canvas:{width:1080,height:1620},getTransform:()=>({a:1.5,d:1.5,e:0,f:0}),save(){},restore(){},setTransform(...a){calls.push(a)},drawImage(...a){calls.push(a)}};
 beginManualPhoto(ctx,{primaryMode:'default',primaryPhoto:im});assert.equal(queueManualPhoto(ctx,im,100,200,200,400),false);
 finishManualPhoto(ctx);assert.equal(calls.length,0);
 beginManualPhoto(ctx,{primaryMode:'manual',primaryPhoto:im,manualScale:5,manualX:-400,manualY:-1000});
 assert.ok(!queueManualPhoto(ctx,{},100,200,200,400));
 assert.ok(queueManualPhoto(ctx,im,100,200,200,400));assert.equal(calls.length,0);
 finishManualPhoto(ctx);assert.deepEqual(calls[1],[im,-850,-1900,1500,3000]);
 assert.equal(queueManualPhoto(ctx,im,100,200,200,400),false);
});
test('old drafts default placement, new manual values retained, rich photos preserve independent controls',()=>{
 const native=readFileSync('dist/universal-poster.js','utf8'),rich=readFileSync('dist/rich-approved-adapter.js','utf8');
 assert.match(native,/matchingState\(\{primaryMode:"default",manualScale:1,manualX:0,manualY:0,\.\.\.data.state\}/);
 assert.match(native,/finishManualPhoto\(ctx\);[\s\S]*exportController\?\.refreshPreview/);
 assert.match(rich,/mode:p.mode,manualScale:p.manualScale,manualX:p.manualX,manualY:p.manualY/);
 assert.match(rich,/p.mode=saved.mode\?\?"default"/);
 assert.match(rich,/node,"display",manual\?"none":initial.display/);
});
