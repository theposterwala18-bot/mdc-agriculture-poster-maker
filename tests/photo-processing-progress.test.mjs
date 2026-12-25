import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {readModelBytes} from "../dist/photo-model-download.js";
import {formatElapsed,progressPhase,friendlyProcessingError} from "../dist/photo-processing-progress.js";
const get=p=>readFileSync("dist/"+p,"utf8");
test("streaming download reports real bytes and is bounded by the pinned expected size",async()=>{
 const chunks=[Uint8Array.of(1),Uint8Array.of(2,3),Uint8Array.of(4)];
 const make=()=>new Response(new ReadableStream({start(c){for(const x of chunks)c.enqueue(x);c.close()}}));
 const values=[];assert.deepEqual(await readModelBytes(make(),4,n=>values.push(n)),Uint8Array.of(1,2,3,4));
 assert.deepEqual([...new Set(values)],[22,47,60]);assert.ok(values.every(x=>x<=60));
 await assert.rejects(readModelBytes(make(),3),/Incomplete/);
 await assert.rejects(readModelBytes(make(),5),/Incomplete/);
 assert.deepEqual(await readModelBytes({arrayBuffer:async()=>Uint8Array.of(1,2).buffer},2),Uint8Array.of(1,2));
});
test("user-facing phase and elapsed time avoid technical model-loading language",()=>{
 assert.equal(formatElapsed(125.9),"2:05");
 for(const n of [10,50,64,68,76,94])assert.doesNotMatch(progressPhase("internal",n).label,/model|download/i);
 assert.equal(progressPhase("Preparing",76).label,"Processing photo…");
 assert.equal(progressPhase("Finishing",94).label,"Finishing photo…");
 assert.doesNotMatch(friendlyProcessingError("Incomplete model download."),/model/i);
});
test("completion only after decoded preview; cancel, quality change and failure reset progress",()=>{
 const d=get("photo-cutout-dialog.js"),p=get("photo-processing-progress.js");
 assert.ok(d.indexOf('await images[1].decode()')<d.indexOf('progress.complete()'));
 assert.match(d,/clearResult\(\)\{progress.reset\(\)/);
 assert.match(d,/closed=true;\+\+epoch;progress.reset\(\)/);
 assert.match(d,/catch\(e\).*clearResult\(\)/);
 assert.match(p,/Math.min\(99,n\)/);
 assert.match(p,/complete\(label="Photo ready"\).*set\(100,label\);stop\(\)/);
 assert.match(get("cutout-studio.js"),/render\(\);progress.complete\(\)/);
});
