import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {messageData, unsendData, visibleMessage} from "../dist/client-inbox-core.js";
test("text messages are trimmed and bounded, with no storage metadata",()=>{
 const now={};
 assert.deepEqual(messageData("client"," ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ",now),{sender:"client",text:"ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ",state:"sent",createdAt:now});
 assert.throws(()=>messageData("client","   ",now));
 assert.throws(()=>messageData("client","f".repeat(4001),now));
});
test("per-person hiding differs from withdrawing for both",()=>{
 assert.equal(visibleMessage({state:"sent"},true),false);
 assert.equal(visibleMessage(unsendData,false),true);
 assert.equal(visibleMessage({state:"pending"},false),false);
 assert.deepEqual(unsendData,{text:"",state:"unsent"});
});
test("client inbox loads Firestore but no file picker or Storage dependency",async()=>{
 const read=f=>readFile(new URL("../"+f,import.meta.url),"utf8");
 const [html,js,rules,conf]=await Promise.all(["dist/client-inbox.html","dist/client-inbox.js","firestore.inbox.rules","firebase.inbox-emulator.json"].map(read));
 assert.match(html,/role="status" aria-live="polite"/);
 assert.match(html,/robots" content="noindex"/);
 assert.doesNotMatch(html,/type="file"/);
 assert.doesNotMatch(js,/firebase-storage|getStorage|uploadBytes|innerHTML/);
 assert.doesNotMatch(rules,/fileName|avatar|pending/);
 assert.equal(JSON.parse(conf).storage,undefined);
});

test("Inbox binds Firestore to the existing poster Google Auth app",async()=>{
 const read=f=>readFile(new URL("../"+f,import.meta.url),"utf8");
 const [auth, inbox]=await Promise.all([read("dist/auth.js"),read("dist/client-inbox.js")]);
 assert.match(inbox,/import "\.\/auth\.js"/);
 assert.match(inbox,/const auth = window\.ThePosterWalaAuth/);
 assert.match(inbox,/getFirestore\(auth\.auth\.app\)/);
 assert.match(inbox,/onAuthStateChanged\(auth\.auth/);
 assert.doesNotMatch(inbox,/initializeApp|signInWithPopup|signInWithRedirect|localStorage|sessionStorage/);
 assert.match(auth,/setPersistence\(auth, browserLocalPersistence\)/);
 for(const page of ["index","universal-poster","death-bhog","general-sale"]){
   const html=await read("dist/"+page+".html");
   assert.match(html,/href="\.\/client-inbox\.html"/);
   assert.match(html,/src="auth\.js\?/);
 }
});


test("Only owner gets archive and trash; author cannot withdraw their message",async()=>{
 const read=f=>readFile(new URL("../"+f,import.meta.url),"utf8");
 const [html,js,rules]=await Promise.all([read("dist/client-inbox.html"),read("dist/client-inbox.js"),read("firestore.inbox.rules")]);
 assert.match(html,/id="inboxOwnerFilters" hidden/);
 assert.match(js,/inboxOwnerActions"\)\.hidden = !owner/);
 assert.match(js,/if \(owner\) button\(wasHidden/);
 assert.doesNotMatch(js,/unsendData|ਦੋਵਾਂ ਲਈ ਵਾਪਸ ਲਵੋ/);
 assert.match(rules,/allow create, update: if owner\(\) && ownView\(\)/);
 assert.match(rules,/allow update: if false/);
});
