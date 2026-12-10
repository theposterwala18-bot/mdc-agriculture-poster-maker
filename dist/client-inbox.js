import "./auth.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import { collection, doc, getDoc, getFirestore, limit, onSnapshot, orderBy,
  query, serverTimestamp, setDoc, startAfter, writeBatch } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
import { messageData, visibleMessage } from "./client-inbox-core.js";

const auth = window.ThePosterWalaAuth;
const db = getFirestore(auth.auth.app);
const $ = id => document.getElementById(id);
const status = text => { $("inboxStatus").textContent = text; };
const generic = "ਕੰਮ ਪੂਰਾ ਨਹੀਂ ਹੋਇਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।";
const threadCol = collection(db, "tpwThreads");
let user, owner = false, active = "", generation = 0, threadUnsub, messagesUnsub, hiddenUnsub;
let threads = [], latest = [], hidden = new Set(), tail, pageStarts = [], exhausted = false, viewGeneration = 0;
const threadRef = uid => doc(threadCol, uid);
const viewRef = uid => doc(db, "tpwChatViews", user.uid, "threads", uid);

function el(tag, text, appendTo) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  appendTo?.append(item);
  return item;
}
function button(label, parent, run) {
  const item = el("button",label,parent);
  item.type = "button";
  item.onclick = async () => {
    item.disabled = true;
    try { await run(); } catch { status(generic); }
    finally { item.disabled = false; }
  };
  return item;
}
function stopActive() {
  ++viewGeneration;
  messagesUnsub?.(); messagesUnsub = undefined;
  hiddenUnsub?.(); hiddenUnsub = undefined;
  active = ""; latest = []; hidden = new Set(); tail = undefined; pageStarts = []; exhausted = false;
  $("inboxConversation").hidden = true;
  $("inboxMessages").replaceChildren();

}
function resetComposer() { $("inboxCompose").reset(); $("inboxSend").disabled = false; }
async function refreshThreads() {
  const g = ++generation;
  const sources = threads;
  const rows = owner ? await Promise.all(sources.map(async t => {
    const v = (await getDoc(viewRef(t.id))).data();
    return { ...t, archived: v?.archived === true, removed: v?.removed === true };
  })) : sources;
  if (g !== generation || !user) return;
  const mode = $("inboxFilter").value, list = $("inboxThreads");
  list.replaceChildren();
  for (const row of rows.filter(t => !owner || (t.removed ? "removed" : t.archived ? "archived" : "active") === mode)) {
    const li = el("li", "", list);
    button(owner ? row.name || "ਗਾਹਕ" : "The Poster Wala", li, () => selectThread(row));
  }
  if (!list.children.length) el("li",mode === "removed" ? "ਕੋਈ ਹਟਾਈ ਹੋਈ ਚੈਟ ਨਹੀਂ।" : mode === "archived" ? "ਕੋਈ archive ਨਹੀਂ।" : "ਕੋਈ ਚੈਟ ਨਹੀਂ।",list);
}
function paint(snapToBottom = false) {
  const list = $("inboxMessages");
  const sorted = [...latest].sort((a,b) =>
    (a.data().createdAt?.toMillis() ?? Number.MAX_SAFE_INTEGER) - (b.data().createdAt?.toMillis() ?? Number.MAX_SAFE_INTEGER) || a.id.localeCompare(b.id));
  const scroll = list.scrollTop, nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 90;
  list.replaceChildren();
  const uid = active, me = user.uid;
  for (const item of sorted) {
    const m = item.data();
    if (!visibleMessage(m,hidden.has(item.id) && !$("inboxShowHidden").checked)) continue;
    const mine = m.sender === me, li = el("li","",list);
    if (mine) li.classList.add("mine");
    el("small",mine ? "ਤੁਸੀਂ" : (owner ? "ਗਾਹਕ" : "The Poster Wala"),li);
    el("p",m.state === "unsent" ? "ਸੁਨੇਹਾ ਵਾਪਸ ਲਿਆ ਗਿਆ।" : m.text,li);
    const wasHidden = hidden.has(item.id);
    if (owner) button(wasHidden ? "ਮੇਰੇ ਲਈ ਵਾਪਸ ਵੇਖਾਓ" : "ਮੇਰੇ ਲਈ ਲੁਕਾਓ",li,async () => {
      if (user?.uid !== me || active !== uid) return;
      await setDoc(doc(viewRef(uid),"hidden",item.id),{hidden:!wasHidden});
    });

  }
  $("inboxOlder").hidden = !tail || exhausted;
  $("inboxNewer").hidden = pageStarts.length <= 1;
  list.scrollTop = snapToBottom && nearBottom ? list.scrollHeight : scroll;
}
async function selectThread(row) {
  stopActive(); resetComposer();
  active = row.id;
  const vg = viewGeneration, same = () => vg === viewGeneration && active === row.id;
  $("inboxConversation").hidden = false;
  $("inboxClient").textContent = owner ? row.name || "ਗਾਹਕ" : "The Poster Wala";
  $("inboxOwnerActions").hidden = !owner;
  $("inboxOwnerHidden").hidden = !owner;
  $("inboxShowHidden").checked = false;
  if (owner) {
    const archive = $("inboxArchive"), remove = $("inboxRemove");
    archive.hidden = row.removed;
    archive.textContent = row.archived ? "Archive ਤੋਂ ਵਾਪਸ ਲਵੋ" : "ਚੈਟ Archive ਕਰੋ";
    remove.textContent = row.removed ? "Inbox ਵਿੱਚ ਵਾਪਸ ਲਿਆਓ" : "ਮੇਰੇ Inbox ਤੋਂ ਚੈਟ ਹਟਾਓ";
    const change = async (button, data) => {
      if (!owner || !same()) return;
      button.disabled = true;
      try {
        await setDoc(viewRef(row.id),data);
        if (same()) { stopActive(); await refreshThreads(); }
      } catch { status(generic); } finally { button.disabled=false; }
    };
    archive.onclick = () => change(archive,{archived:!row.archived,removed:false});
    remove.onclick = () => {
      if (!row.removed && !confirm("ਚੈਟ ਸਿਰਫ਼ ਤੁਹਾਡੇ Inbox ਤੋਂ ਹਟੇਗੀ। ਸੁਨੇਹੇ ਸੁਰੱਖਿਅਤ ਰਹਿਣਗੇ। ਚੈਟ ਹਟਾਉਣੀ ਹੈ?")) return;
      return change(remove,{archived:false,removed:!row.removed});
    };
  }
  const msg = collection(threadRef(row.id),"messages"), history = [orderBy("createdAt","desc")];
  pageStarts = [null];
  let pageGeneration = 0;
  const watchPage = () => {
    messagesUnsub?.();
    const pg = ++pageGeneration;
    const start = pageStarts.at(-1);
    const boundaries = start ? [startAfter(start)] : [];
    latest = []; tail = undefined; exhausted = false;
    paint();
    messagesUnsub = onSnapshot(query(msg,...history,...boundaries,limit(50)),snap => {
      if (!same() || pg !== pageGeneration) return;
      latest = snap.docs;
      tail = snap.docs.at(-1);
      exhausted = snap.size < 50;
      paint(true);
    }, () => { if (same()) status(generic); });
  };
  $("inboxOlder").onclick = () => {
    if (!tail || exhausted) return;
    pageStarts.push(tail); watchPage();
  };
  $("inboxNewer").onclick = () => {
    if (pageStarts.length <= 1) return;
    pageStarts.pop(); watchPage();
  };
  watchPage();
  if (owner) hiddenUnsub = onSnapshot(collection(viewRef(row.id),"hidden"),snap => {
    if (!same()) return;
    hidden = new Set(snap.docs.filter(d=>d.data().hidden).map(d=>d.id));
    paint();
  }, () => { if (same()) status(generic); });

}
$("inboxShowHidden").onchange = () => { if (active && user) paint(); };
$("inboxFilter").onchange = () => { if (!owner) return; stopActive(); refreshThreads().catch(()=>status(generic)); };
$("inboxLogin").onclick = () => auth.signIn();
$("inboxLogout").onclick = () => auth.signOut();
$("inboxCompose").onsubmit = async event => {
  event.preventDefault();
  const uid = active, me = user?.uid, vg = viewGeneration, send = $("inboxSend");
  const box = $("inboxText");
  let data;
  if (!uid || !me || send.disabled) return;
  try { data = messageData(me,box.value,serverTimestamp()); }
  catch { status("1 ਤੋਂ 4,000 ਅੱਖਰਾਂ ਦਾ ਸੁਨੇਹਾ ਲਿਖੋ।"); return; }
  send.disabled = true;
  const out = doc(collection(threadRef(uid),"messages"));
  try {
    const writes = writeBatch(db);
    writes.set(out,data);
    writes.update(threadRef(uid),{updatedAt:serverTimestamp()});
    await writes.commit();
    if (vg === viewGeneration) { resetComposer(); status("ਸੁਨੇਹਾ ਭੇਜਿਆ ਗਿਆ।"); }
  } catch {
    if (vg === viewGeneration) status("ਸੁਨੇਹਾ ਨਹੀਂ ਭੇਜਿਆ ਗਿਆ। ਵੇਰਵਾ ਮੁੜ ਵਰਤ ਸਕਦੇ ਹੋ।");
  } finally { if(vg===viewGeneration) send.disabled=false; }
};
onAuthStateChanged(auth.auth, async current => {
  ++generation; threadUnsub?.(); threadUnsub = undefined; stopActive();
  user = current; owner = false; threads=[]; $("inbox").hidden=true; $("inboxOwnerFilters").hidden=true; $("inboxFilter").value="active";
  $("inboxLogin").hidden=Boolean(current); $("inboxLogout").hidden=!current;
  if (!current) { status("ਆਪਣੀ ਨਿੱਜੀ ਚੈਟ ਲਈ Login ਕਰੋ।"); return; }
  try {
    const claims = (await current.getIdTokenResult()).claims;
    const verifiedGoogle = claims.email_verified === true && claims.firebase?.sign_in_provider === "google.com";
    if (!verifiedGoogle) {
      if (current.uid === user?.uid) status("ਚੈਟ ਲਈ ਤਸਦੀਕਸ਼ੁਦਾ Google ਖਾਤੇ ਨਾਲ Login ਕਰੋ।");
      return;
    }
    const role = current.uid === "1mj2gQD8bCX5oBpRiOE4MflhJQs1" && claims.email === "theposterwala18@gmail.com";
    if (current.uid !== user?.uid) return;
    owner = role;
    $("inboxOwnerFilters").hidden=!role;
    $("inbox").hidden=false;
    if (role) {
      threadUnsub = onSnapshot(query(threadCol,orderBy("updatedAt","desc"),limit(100)), snap => {
        if (current.uid !== user?.uid) return;
        threads = snap.docs.map(d=>({id:d.id,...d.data()}));
        refreshThreads().catch(()=>status(generic));
      },()=>status(generic));
    } else {
      const tr = threadRef(current.uid), snap = await getDoc(tr);
      if (!snap.exists()) {
        try { await setDoc(tr,{name:String(current.displayName || "ਗਾਹਕ").slice(0,80),createdAt:serverTimestamp(),updatedAt:serverTimestamp()}); }
        catch (err) { if (!(await getDoc(tr)).exists()) throw err; }
      }
      if (current.uid !== user?.uid) return;
      const row = {id:current.uid};
      if (current.uid !== user?.uid) return;
      threads=[row]; await refreshThreads();
      if (current.uid===user?.uid) await selectThread(row);
    }
    if (current.uid===user?.uid) status("ਚੈਟ ਸਿਰਫ਼ ਤੁਹਾਨੂੰ ਤੇ The Poster Wala ਨੂੰ ਦਿਖਦੀ ਹੈ।");
  } catch { if (current.uid===user?.uid) status("ਚੈਟ ਹਾਲੇ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀ। ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ ਜਾਂ ਸਾਈਟ ਦੇ ਸੰਪਰਕ ਪੇਜ ਦੀ ਵਰਤੋਂ ਕਰੋ।"); }
});
