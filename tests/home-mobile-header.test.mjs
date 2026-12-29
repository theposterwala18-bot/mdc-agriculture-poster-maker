import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const get=f=>readFileSync('dist/'+f,'utf8');
test('home mobile header is scoped to public homepage, retaining every original account and pricing action',()=>{
 const css=get('home-mobile-header.css'),page=get('index.html');
 assert.match(css,/@media\(max-width:760px\)/);
 assert.match(css,/\.professional-home:not\(\.gallery-agri-open\)/);
 assert.match(css,/\.topbar>\.topbar-actions\{display:contents\}/);
 assert.match(css,/\.tpw-user-controls:has\(\.tpw-owner-link\)/);
 assert.doesNotMatch(css,/tpw-owner-link[^\{]*\{[^}]*display:none/);
 assert.match(css,/\.header-counter:not\(\[hidden\]\)/);
 assert.match(page,/id="plansButton" type="button" aria-haspopup="dialog" aria-controls="plansModal"/);
 assert.match(page,/id="siteMenuButton"[^>]*aria-controls="tpwMainDrawer"/);
 assert.match(page,/public-counters header-counter" hidden/);
 assert.match(page,/home-mobile-header\.css\?v=1/);
 assert.match(get('auth.js'),/if \(result\.isOwner && shell/);
 for(const route of ['universal-poster','death-bhog','general-sale','owner-dashboard','custom-service'])assert.doesNotMatch(get(route+'.html'),/home-mobile-header\.css/);
});
