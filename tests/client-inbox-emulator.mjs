/* Run only under the local Firebase emulators, never in a live project. */
import { createRequire } from "node:module";
import assert from "node:assert/strict";
if (!process.env.FIRESTORE_EMULATOR_HOST) throw Error("Local Firestore emulator required");
for (const address of [process.env.FIRESTORE_EMULATOR_HOST]) {
  if (!/^(127\.0\.0\.1|localhost):\d+$/.test(address)) throw Error("Local emulators only");
}
if (!process.env.TPW_EMULATOR_TOOLROOT) throw Error("Set TPW_EMULATOR_TOOLROOT to folder containing dev-only test packages");
const require = createRequire(process.env.TPW_EMULATOR_TOOLROOT + "/package.json");
const { initializeTestEnvironment, assertSucceeds, assertFails } = require("@firebase/rules-unit-testing");
const { doc, collection, setDoc, getDoc, getDocs, query, limit, serverTimestamp, updateDoc, deleteDoc } = require("firebase/firestore");
const env = await initializeTestEnvironment({projectId:"demo-tpw-inbox"});
try {
  const google = email => ({email, email_verified:true, firebase:{sign_in_provider:"google.com"}});
  const ownerUID = "1mj2gQD8bCX5oBpRiOE4MflhJQs1";
  const a = env.authenticatedContext("alice",google("alice@example.test")), b = env.authenticatedContext("bob",google("bob@example.test")), o = env.authenticatedContext(ownerUID,google("theposterwala18@gmail.com")), anon=env.unauthenticatedContext();
  const ad=a.firestore(), bd=b.firestore(), od=o.firestore();
  const thread=db=>doc(db,"tpwThreads","alice"), message=(db,id)=>doc(db,"tpwThreads","alice","messages",id);
  const m=(sender,state="sent",text="Hi")=>({sender,text,state,createdAt:serverTimestamp()});
  await assertSucceeds(setDoc(thread(ad),{name:"Alice",createdAt:serverTimestamp(),updatedAt:serverTimestamp()}));
  await assertFails(getDoc(thread(bd)));
  await assertFails(getDoc(thread(anon.firestore())));
  await assertFails(getDocs(query(collection(ad,"tpwThreads"),limit(100))));
  await assertSucceeds(getDocs(query(collection(od,"tpwThreads"),limit(100))));
  await assertSucceeds(setDoc(message(ad,"one"),m("alice")));
  await assertSucceeds(getDoc(message(od,"one")));
  await assertFails(getDoc(message(bd,"one")));
  await assertFails(setDoc(message(bd,"two"),m("bob")));
  await assertSucceeds(setDoc(message(od,"two"),m(ownerUID)));
  await assertFails(updateDoc(message(ad,"two"),{state:"unsent",text:""}));
  await assertFails(deleteDoc(message(ad,"one")));
  await assertFails(setDoc(message(ad,"bad"),m("alice","pending","private draft")));
  await assertFails(setDoc(message(ad,"file"),{...m("alice"),fileName:"demo.jpg"}));
  await assertFails(setDoc(message(ad,"blank"),m("alice","sent","")));
  await assertFails(setDoc(message(ad,"fake-owner"),m(ownerUID)));
  await assertFails(updateDoc(message(ad,"one"),{state:"unsent",text:""}));
  assert.equal((await getDoc(message(od,"one"))).data().text,"Hi");
  const ownView=db=>doc(db,"tpwChatViews","alice","threads","alice");
  await assertFails(setDoc(ownView(ad),{archived:true}));
  await assertFails(getDoc(ownView(od)));
  const ownerView=doc(od,"tpwChatViews",ownerUID,"threads","alice");
  await assertSucceeds(setDoc(ownerView,{archived:true,removed:false}));
  await assertSucceeds(setDoc(ownerView,{archived:false,removed:true}));
  await assertSucceeds(setDoc(ownerView,{archived:false,removed:false}));
  const hideDB=collection(ownView(ad),"hidden");
  await assertFails(setDoc(doc(hideDB,"one"),{hidden:true}));
  await assertSucceeds(getDocs(hideDB));
  await assertSucceeds(setDoc(doc(collection(ownerView,"hidden"),"one"),{hidden:true}));
  console.log("Firebase emulator: private text, forged attachment rejection, visibility, and unsend assertions passed.");
} finally { await env.cleanup(); }
