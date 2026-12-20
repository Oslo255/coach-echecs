'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html'),source=read('app.js'),css=read('interface.css');
const section=id=>html.slice(html.indexOf('<section id="'+id+'"'),html.indexOf('</section>',html.indexOf('<section id="'+id+'"')));
test('V5.4 : cinq onglets stables, toutes les activités accessibles depuis Pratique',()=>{
 const nav=html.match(/<nav class="tabs"[\s\S]*?<\/nav>/)[0];
 const routes=x=>[...x.matchAll(/data-v="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(routes(nav),['home','train','coach','progress','account']);
 assert.deepEqual(routes(section('v-train')),['open','academy','puz','end','ana']);
 assert.match(section('v-train'),/id="portalPlay"/);
 for(const id of ['open','puz','end','ana','academy'])assert.match(html,new RegExp('id="v-'+id+'"'));
 assert.match(source,/\$\('portalPlay'\).onclick = \$\('quickPlay'\).onclick = playOrResume/);
 assert.match(source,/if \(!ana.vs\) \$\('anaVs'\).click\(\);/);
});
test('V5.4 : onglet actuel ou groupe actuel, sans sélection simultanée',()=>{
 const buttons=['home','train','coach','progress','account'].map(v=>({dataset:{v},setAttribute(k,x){this[k]=x;}}));
 const ctx=vm.createContext({document:{querySelectorAll:s=>{assert.equal(s,'#tabs button');return buttons;}}});
 const code=source.slice(source.indexOf('function updateNav('),source.indexOf("addEventListener('resize',()=>updateNav())"));
 vm.runInContext(code,ctx);
 for(const route of ['home','train','coach','progress','account','open','puz','end','ana','academy']){
  ctx.updateNav(route);const expected=['open','puz','end','ana','academy'].includes(route)?'train':route;
  assert.equal(buttons.filter(b=>b['aria-current']!=='false').length,1);
  assert.equal(buttons.find(b=>b['aria-current']!=='false').dataset.v,expected);
  assert.equal(buttons.find(b=>b.dataset.v===expected)['aria-current'],route===expected?'page':'location');
 }
});
test('V5.4 : accueil léger et options détaillées repliées, identifiants essentiels conservés',()=>{
 const home=section('v-home'),account=section('v-account');
 assert.ok(home.indexOf('id="dailyStart"')<home.indexOf('id="dailyTasks"'));
 for(const id of ['homeDetails','dailyDetail','opOptions','tcMenu','ciDiagnosticDetails','ciProfileDetails']){
  const tag=html.match(new RegExp('<details[^>]*id="'+id+'"[^>]*>'))?.[0];
  assert.ok(tag,id);assert.doesNotMatch(tag,/\sopen(?:\s|>|=)/);
 }
 for(const id of ['homeImport','homeDisplay','accountSettings'])assert.ok(account.includes('id="'+id+'"'));
 assert.match(account,/href="amis.html"/);assert.match(account,/href="confidentialite.html"/);
 assert.match(css,/grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
 assert.match(css,/\.portal-links\{grid-template-columns:1fr\}/);
});
