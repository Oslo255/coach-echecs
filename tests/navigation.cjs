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

test('Accueil · accès direct aux six activités, barre de lecture juste après le plateau',()=>{
 const quick=section('v-home').split('class="quick-grid"')[1].split('</div>')[0];
 assert.deepEqual([...quick.matchAll(/data-route="([^"]+)"/g)].map(m=>m[1]).sort(),['academy','ana','end','open','puz']);
 assert.equal((quick.match(/id="quickPlay"/g)||[]).length,1);
 const analysis=section('v-ana');
 assert.ok(analysis.indexOf('id="anaBoard"')<analysis.indexOf('id="anaFirst"'));
 assert.ok(analysis.indexOf('id="anaFirst"')<analysis.indexOf('id="anaGrade"'));
 assert.equal((html.match(/id="anaPaste"/g)||[]).length,1);
 assert.ok(analysis.indexOf('id="anaPaste"')<analysis.indexOf('id="anaBoard"'));
 for(const path of ['navigation.css','knight.webp','social.css']){
  assert.ok(read('sw.js').includes("'"+path+"'"));
  assert.ok(read(path).length>0);
 }
});
test('Recherche locale · six favoris, 103 cours, saisie sans accents, mots inversés, ordre et absence de résultats',()=>{
 const A=require('../academy.js'),starts=[];
 const context=vm.createContext({A,ana:{},ac:null,AC_LEVELS:['','Débutant','Intermédiaire','Avancé'],
  playOrResume(){},navigate(id){starts.push(id);},acStart(id){starts.push(id);},$(){return {};}});
 const activityList=source.slice(source.indexOf('const activities ='),source.indexOf('const routes ='));
 const code=source.slice(source.indexOf('function findText('),source.indexOf('function openFinder('));
 vm.runInContext(activityList+code,context);
 const entries=context.searchEntries(),results=q=>context.findResults(entries,q);
 assert.equal(results('').length,6);
 assert.equal(entries.filter(x=>x.detail.startsWith('Cours · ')).length,A.lessons.length);
 assert.equal(results('eChIqUiER')[0].label,'Échiquier et son');
 assert.equal(results('texte taille')[0].label,'Lecture et affichage');
 assert.equal(results('annalyse')[0].label,'Analyse');
 assert.equal(results('  COURS   roque débutant ')[0].label,'Protéger le roi par le roque');
 assert.equal(results('gfhwer')[0],undefined);
 assert.equal(results('<b>!#==%').some(x=>x.label.includes('<b>')),false);
 for(const l of A.lessons)assert.ok(results(l.title).some(x=>x.label===l.title),l.title);
 results('roque')[0].run();
 assert.deepEqual(starts,['academy',A.lessons.find(l=>l.title==='Protéger le roi par le roque').id]);
});
test('Sélecteur de finales · une liste à la fois et le mode actif annoncé',()=>{
 const hidden={},pressed={};
 const ctx=vm.createContext({$:id=>({classList:{remove(){},toggle(_,h){hidden[id]=h;}},setAttribute(k,x){if(k==='aria-pressed')pressed[id]=x;}})});
 vm.runInContext(source.slice(source.indexOf('let classicFinals='),source.indexOf('function efRender(')),ctx);
 for(const classic of [false,true,false]){
  ctx.selectFinals(classic);
  assert.equal(hidden.efHome,classic);assert.equal(hidden.egList,!classic);
  assert.equal(pressed.endGuided,String(!classic));assert.equal(pressed.endClassics,String(classic));
 }
});
test('Mise à jour · l’ancien écran sans recherche reste à actualiser',async()=>{
 for(const old of [true,false]){
  const get=id=>nodes[id]??={dataset:{}},nodes={},root='https://example.test/coach/';
  vm.runInNewContext(read('mise-a-jour.js'),{document:{getElementById:get},location:{href:root+'mise-a-jour.html#home',hash:'#home'},
   window:{addEventListener(){}},navigator:{},AbortController,URL,setTimeout,clearTimeout,
   fetch:async url=>({ok:true,text:async()=>url===root+'?v=14.0.0'?old?html.replace('id="uiSearch"',''):html:url.includes('auth-gate.js')?read('auth-gate.js'):read('move-guide.js')})});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(get('check').dataset.state,old?'retry':'ready');
  assert.equal(get('open').href,'./?v=14.0.0#home');
 }
});
