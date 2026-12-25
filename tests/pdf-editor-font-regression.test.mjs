import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {groupText,fontFamily,replaceText,boundsForText,insidePage} from "../dist/pdf-editor-geometry.js";
const script=await readFile(new URL("../dist/pdf-text-editor.js",import.meta.url),"utf8");
const viewport={width:600,height:800,transform:[1,0,0,1,0,0]};
const style={f:{fontFamily:"sans-serif",ascent:.82,descent:-.2}};
const item=(str,x,y,w,font="f",hasEOL=false)=>({str,width:w,fontName:font,transform:[12,0,0,12,x,y],hasEOL});
test("groups nearby same-line compatible text fragments, not separate columns, fonts or rotated runs",()=>{
 const input=[item("Sample",20,40,42),item("Heading",66,40,45),item("Column",300,40,40),item("Second",20,70,40,"g"),{...item("Rotated",50,100,50),transform:[0,12,-12,0,50,100]}];
 const r=groupText(input,style,viewport,(_,m)=>m);
 assert.equal(r.items[0].text,"Sample Heading");assert.equal(r.items[0].coverRects.length,2);assert.equal(r.items.length,3);assert.equal(r.skipped,1);assert.equal(r.items[0].baseline,40);
});
test("replace spans adjacent fragments, current text case rules and empty replacement",()=>{
 assert.deepEqual(replaceText("Sample Heading Sample","sample","New",false),{text:"New Heading New",count:2});
 assert.deepEqual(replaceText("Sample Sample","Sample",""),{text:" ",count:2});
 assert.equal(replaceText("ABC","abc","new",true).count,0);
});
test("auto font correctly distinguishes sans serif and serif, and refuses off-page text",()=>{
 assert.equal(fontFamily("auto","sans-serif"),"Arial, sans-serif");
 assert.match(fontFamily("auto","serif"),/Times New Roman/);
 assert.match(fontFamily("auto","monospace"),/Courier New/);
 const p={x:530,baseline:40,boxWidth:50,text:"Long text",format:{size:12,align:"left"}};
 assert.equal(insidePage(boundsForText(p,()=>100),600,800),false);
});
test("font controls update a noncommitted preview; no silent text shrink; export blocked while dirty",()=>{
 for(const id of ["editText","editFontSize","editFont","editColor","coverColor","editAlign","editBold","editX","editY"])assert.ok(script.includes('"'+id+'"'),id);
 assert.match(script,/addEventListener\("input",updateLiveDraft\)/);
 assert.match(script,/state\.dirty=true/);
 assert.match(script,/ctx\.fillText\(lines\[i\],bx,baseline\)/);
 assert.doesNotMatch(script,/Math\.max\(\.45,maxW/);
 assert.match(script,/saveEditedPdf"\).disabled=!r\|\|state\.dirty/);
});
test("existing replacement can be edited again; remove retains original cover and restore is separate",()=>{
 assert.match(script,/sourceItemId===item\.id/);
 assert.match(script,/if\(existing\)\{selectPatch\(existing\.id\)/);
 assert.match(script,/p\.text="";p\.type="cover"/);
 assert.match(script,/restoreText"\).onclick=.*deletePatch/);
 assert.match(script,/for\(const r of p\.coverRects\|\|\[\]\)ctx\.fillRect/);
});
test("file stays local and untouched pages are copied; modified pages use lossless PNG",()=>{
 assert.doesNotMatch(script,/\bfetch\s*\(/);assert.match(script,/PDFDocument\.load/);assert.match(script,/dest\.embedPng/);assert.match(script,/copyPages\(original/);
});
