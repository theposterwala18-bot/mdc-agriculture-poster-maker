import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';

const read = (name) => readFile(new URL('../dist/' + name, import.meta.url), 'utf8');
const [auth, exporter, page, studio] = await Promise.all(
  ['auth.js', 'poster-export.js', 'universal-poster.html', 'universal-poster.js'].map(read)
);
const runCode = exporter.slice(exporter.indexOf('  let weddingExportInProgress'), exporter.indexOf('  select.addEventListener("change"'));
function fixture({user = null, ready = Promise.resolve(), activate = true, allowed = true, wedding = true, login} = {}) {
  const select = {disabled:false}, calls = [];
  const authApi = {
    ready, getCurrentUser: () => user,
    signInInWeddingEditor: async () => {
      calls.push('Google');
      user = await (login ? login() : {uid:'synthetic'});
      return user;
    }
  };
  const scope = vm.createContext({
    select, window:{ThePosterWalaAuth:authApi}, navigator:{userActivation:{isActive:activate}},
    opts:{keepWeddingEditorOpen:wedding}, showToast: (text) => calls.push(text),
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

test('the older non-Wedding path is unchanged and Wedding assets are versioned',async () => {
  const f=fixture({wedding:false});
  await f.downloadPNG();
  assert.deepEqual(f.calls,['access:social','PNG']);
  assert.match(page,/auth\.js\?v=5\.6\.7/);
  assert.match(page,/universal-poster\.js\?v=5\.12\.2/);
  assert.match(studio,/poster-export\.js\?v=5\.9\.1/);
  assert.match(studio,/keepWeddingEditorOpen: moduleId === "wedding"/);
  const weddingSignIn=auth.slice(auth.indexOf('function signInInWeddingEditor'),auth.indexOf('async function login'));
  assert.match(weddingSignIn,/signInWithPopup/);
  assert.match(weddingSignIn,/requestAccessToken/);
  assert.doesNotMatch(weddingSignIn,/signInWithRedirect/);
});

function authFixture(platform) {
  const state={currentUser:null,useDeviceLanguage(){}}, window={}, user={uid:'customer'};
  const calls=[];
  let tokenConfig, callback, popup;
  class Provider {setCustomParameters(){} static credential(){return {};}}
  const script={};
  const scope=vm.createContext({
    window, location:{pathname:'/universal-poster.html',search:'?module=wedding'}, navigator:{userAgent:platform},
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
  const attempt=f.api.signInInWeddingEditor();
  assert.equal(attempt,f.api.signInInWeddingEditor());
  assert.deepEqual(f.calls,['popup']);
  f.finishPopup();
  assert.equal(await attempt,f.user);
  assert.equal(await f.api.requireUser(),f.user);
  assert.equal(f.api.getCurrentUser(),f.user);
  assert.deepEqual(f.calls,['popup']);
});
test('iPhone waits for the Google callback; closing the popup allows a fresh attempt', async () => {
  const f=authFixture('iPhone');
  const cancelled=f.api.signInInWeddingEditor();
  f.token().error_callback({type:'popup_closed'});
  assert.equal(await cancelled,null);
  const attempt=f.api.signInInWeddingEditor();
  assert.deepEqual(f.calls,['GIS','GIS']);
  await f.token().callback({access_token:'synthetic'});
  assert.equal(await attempt,f.user);
});
