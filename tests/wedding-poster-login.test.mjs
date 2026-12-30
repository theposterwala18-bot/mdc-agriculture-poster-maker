import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';

const read = (name) => readFile(new URL('../dist/' + name, import.meta.url), 'utf8');
const [auth, exporter] = await Promise.all(
  ['auth.js', 'poster-export.js'].map(read)
);
const runCode = exporter.slice(exporter.indexOf('  let exportInProgress'), exporter.indexOf('  select.addEventListener("change"'));
function fixture({user = null, ready = Promise.resolve(), activate = true, allowed = true, login} = {}) {
  const select = {disabled:false}, calls = [];
  const authApi = {
    ready, getCurrentUser: () => user,
    signInInPosterEditor: async () => {
      calls.push('Google');
      user = await (login ? login() : {uid:'synthetic'});
      return user;
    }
  };
  const scope = vm.createContext({
    select, window:{ThePosterWalaAuth:authApi}, navigator:{userActivation:{isActive:activate}},
    showToast: (text) => calls.push(text),
    ensurePosterPayment:async (_,format) => {calls.push('access:' + format);return allowed;},
    getPricing:() => ({}), selected:'social',
    performDownloadPNG:async () => calls.push('PNG'),
    performDownloadPDF:async () => calls.push('PDF')
  });
  const handlers = vm.runInContext(runCode + '\n({downloadPNG,downloadPDF})', scope);
  return {...handlers, calls, select, authApi, setUser:(next) => {user=next;}};
}

test('restoring an existing login waits, then exports without opening Google', async () => {
  let restore;
  const f = fixture({ready:new Promise(resolve => {restore=resolve;})});
  const pending = f.downloadPNG();
  assert.deepEqual(f.calls, []);
  assert.equal(f.select.disabled, true);
  f.setUser({uid:'restored'}); restore(); await pending;
  assert.deepEqual(f.calls, ['access:social','PNG']);
  assert.equal(f.select.disabled, false);
});

test('existing Google sign-in goes directly to the access check', async () => {
  const f=fixture({user:{uid:'signed-in'}});
  await f.downloadPNG();
  assert.deepEqual(f.calls,['access:social','PNG']);
});

test('signed-out double tap opens Google once and resumes the original export once',async () => {
  let finish;
  const f=fixture({login:()=>new Promise(resolve => {finish=resolve;})});
  const first=f.downloadPNG();
  await f.downloadPNG();
  assert.deepEqual(f.calls,['Google']);
  finish({uid:'new'}); await first;
  assert.deepEqual(f.calls,['Google','access:social','PNG']);
});

test('sign-in cancellation does not check payment or export and allows retry',async () => {
  const f=fixture({login:()=>null});
  await f.downloadPNG();
  assert.deepEqual(f.calls,['Google']);
  assert.equal(f.select.disabled,false);
  await f.downloadPNG();
  assert.deepEqual(f.calls,['Google','Google']);
});

test('a lack of popup permission never triggers an automatic redirect or checkout',async () => {
  const f=fixture({activate:false});
  await f.downloadPNG();
  assert.equal(f.calls.length,1);
  assert.match(f.calls[0],/Google/);
  assert.notEqual(f.calls[0],'Google');
});

test('access must allow the output; PDF follows the same sign-in gate',async () => {
  const f=fixture({allowed:false});
  await f.downloadPDF();
  assert.deepEqual(f.calls,['Google','access:a4-pdf']);
});

const posterPages = [
  ['index.html','app.js','5.10.6'],
  ['universal-poster.html','universal-poster.js','5.13.4'],
  ['general-sale.html','general-sale.js','5.10.3'],
  ['death-bhog.html','death-bhog.js','5.10.3']
];

for (const [page, script, version] of posterPages) {
  test(page + ' uses the shared, versioned sign-in and PNG/PDF exporter', async () => {
    const [html, js] = await Promise.all([read(page), read(script)]);
    assert.ok(html.includes('auth.js?v=5.6.8'));
    if (page === 'universal-poster.html') {
      const [entry, rich] = await Promise.all([read('universal-poster-entry.js'), read('rich-approved-adapter.js')]);
      assert.ok(html.includes('universal-poster-entry-20261230.js'));
      assert.ok(entry.includes(script + '?v=' + version));
      assert.match(entry, /!params\.has\("rich"\)/);
      assert.ok(entry.includes('rich-approved-adapter.js?v=8'));
      assert.ok(rich.includes('poster-export.js?v=5.9.2'));
      assert.match(rich, /createPosterExportController\(/);
      assert.match(rich, /controller\.downloadPNG\(/);
      assert.match(rich, /controller\.downloadPDF\(/);
    } else assert.ok(html.includes(script + '?v=' + version));
    assert.ok(js.includes('poster-export.js?v=5.9.2'));
    assert.doesNotMatch(js,/keepWeddingEditorOpen/);
  });
}

test('free utilities and the separate Wedding Video flow do not gain the poster login gate', async () => {
  for (const page of ['pdf-tools.html','image-format-converter.html','passport-photo.html','wedding-video.html']) {
    const html=await read(page);
    assert.doesNotMatch(html,/src=["']auth\.js\?v=5\.6\.8/);
  }
  const posterSignIn=auth.slice(auth.indexOf('function signInInPosterEditor'),auth.indexOf('async function login'));
  assert.match(posterSignIn,/signInWithPopup/);
  assert.match(posterSignIn,/requestAccessToken/);
  assert.doesNotMatch(posterSignIn,/signInWithRedirect/);
});

function authFixture(platform, pathname = "/universal-poster.html", search = "?module=wedding") {
  const state={currentUser:null,useDeviceLanguage(){}}, window={}, user={uid:'customer'};
  const calls=[];
  let tokenConfig, callback, popup;
  class Provider {setCustomParameters(){} static credential(){return {};}}
  const script={};
  const scope=vm.createContext({
    window, location:{pathname,search}, navigator:{userAgent:platform},
    document:{
      head:{append(node){node.onload?.();}}, body:{append(){}}, querySelector:()=>null,
      createElement(tag){return tag==='script'?script:{setAttribute(){},classList:{toggle(){},add(){},remove(){}}};}
    },
    sessionStorage:{getItem:()=>null,removeItem(){},setItem(){}}, initializeApp:()=>({}),
    getAuth:()=>state, GoogleAuthProvider:Provider, setPersistence:()=>Promise.resolve(), browserLocalPersistence:{},
    onAuthStateChanged:(_,fn)=>{callback=fn;}, getRedirectResult:()=>Promise.resolve(null),
    signInWithPopup:()=>{calls.push('popup');return new Promise(resolve=>{popup=()=>{state.currentUser=user;resolve({user});};});},
    signInWithRedirect:()=>{calls.push('redirect');}, signInWithCredential:async()=>{state.currentUser=user;return{user};},
    setTimeout(){return 1;}, clearTimeout(){}, CustomEvent:class{}, URLSearchParams, console
  });
  window.dispatchEvent=()=>{};
  window.google={accounts:{oauth2:{initTokenClient(config){tokenConfig=config;return{requestAccessToken(){calls.push('GIS');}};}}}};
  vm.runInContext(auth.replace(/^import\s[\s\S]*?from\s"[^"]+";\s*/gm,''),scope);
  return {api:window.ThePosterWalaAuth,calls,user,state,publish:()=>callback(null),
    finishPopup:()=>popup(),token:()=>tokenConfig};
}
test('Android editor login reuses one pending popup and recognizes SDK user before the badge updates', async () => {
  const f=authFixture('Android');
  f.publish();
  const attempt=f.api.signInInPosterEditor();
  assert.equal(attempt,f.api.signInInPosterEditor());
  assert.deepEqual(f.calls,['popup']);
  f.finishPopup();
  assert.equal(await attempt,f.user);
  assert.equal(await f.api.requireUser(),f.user);
  assert.equal(f.api.getCurrentUser(),f.user);
  assert.deepEqual(f.calls,['popup']);
});
test('iPhone waits for the Google callback; closing the popup allows a fresh attempt', async () => {
  const f=authFixture('iPhone');
  const cancelled=f.api.signInInPosterEditor();
  f.token().error_callback({type:'popup_closed'});
  assert.equal(await cancelled,null);
  const attempt=f.api.signInInPosterEditor();
  assert.deepEqual(f.calls,['GIS','GIS']);
  await f.token().callback({access_token:'synthetic'});
  assert.equal(await attempt,f.user);
});

test('one session works from home across poster routes; new sign-in stays in the editor', async () => {
  for (const [route, query] of [
    ['/', ''], ['/index.html', ''], ['/universal-poster.html','?module=wedding'],
    ['/universal-poster.html','?module=general-invite'], ['/universal-poster.html','?module=vehicle-sale'],
    ['/universal-poster.html','?module=missing-person'], ['/general-sale.html',''], ['/death-bhog.html','']
  ]) {
    const restored=authFixture('Android',route,query);
    restored.state.currentUser=restored.user;
    assert.equal(await restored.api.signInInPosterEditor(),restored.user);
    assert.equal(await restored.api.requireUser(),restored.user);
    assert.deepEqual(restored.calls,[]);
    const fresh=authFixture('Android',route,query);
    fresh.publish();
    const attempt=fresh.api.signInInPosterEditor();
    assert.deepEqual(fresh.calls,['popup']);
    fresh.finishPopup();
    assert.equal(await attempt,fresh.user);
  }
  assert.equal(authFixture('Android','/wedding-video.html','').api.signInInPosterEditor,undefined);
});
