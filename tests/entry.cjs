const {test}=require('node:test');
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const gate=read('auth-gate.js');
async function simulate({session=true,profile=true,online=true,verified=false,deny=false,hash='#open'}={}){
 const calls=[],store=new Map(),nodes={},root={dataset:{}},client={
  hasSession:()=>session,
  hasVerifiedSession:()=>verified,
  rpc:async(name)=>{calls.push('rpc:'+name);if(deny){session=false;throw Object.assign(Error('401'),{status:401});}return {profile:profile?{nickname:'Test'}:null};},
  markVerified:()=>calls.push('verified')
 };
 const child=()=>({dataset:{},children:[],classList:{add(){},remove(){}},textContent:'',append(...els){this.children.push(...els);for(const n of els)if(n.id)nodes[n.id]=n;},replaceChildren(...els){this.children=[];this.append(...els)},addEventListener(){},setAttribute(){}});
 const el=id=>nodes[id]??(nodes[id]=child());
 const sandbox={document:{documentElement:root,getElementById:el,createElement:child,body:{append:s=>calls.push('load:'+s.src)}},location:{hash,replace:u=>calls.push('redirect:'+u),reload:()=>calls.push('reload')},navigator:{onLine:online},sessionStorage:{setItem:(k,v)=>store.set(k,v)},CoachSocial:{createClient:()=>client},COACH_SOCIAL_CONFIG:{},window:{addEventListener:(name,cb)=>{if(name==='pageshow')sandbox.pageShow=cb;}}};
 vm.runInNewContext(gate,sandbox);await new Promise(r=>setImmediate(r));return {calls,store,root,nodes,sandbox};
}
test('Visiteur et session rejetée ouvrent le formulaire de connexion sans charger les parties',async()=>{
 for(const option of [{session:false},{deny:true}]){
  const x=await simulate(option);assert.equal(x.root.dataset.coachEntry,'login');assert.ok(x.nodes.entryRecover&&x.nodes.entryResend&&x.nodes.entryGoogle);assert.ok(!x.calls.some(call=>call.startsWith('load:app.js?v=19.0.0')));
 }
});
test('Compte valide : RPC avant lancement du programme',async()=>{
 const x=await simulate();assert.deepEqual(x.calls,['rpc:snapshot','verified','load:app.js?v=19.0.0']);assert.equal(x.root.dataset.coachEntry,'ready');x.sandbox.pageShow({persisted:true});assert.equal(x.calls.at(-1),'reload');
});
test('Le pseudo social reste facultatif pour entrer dans le coach',async()=>{
 const x=await simulate({profile:false});assert.deepEqual(x.calls,['rpc:snapshot','verified','load:app.js?v=19.0.0']);
});
test('Hors ligne, seule une session vérifiée non expirée donne accès au coach',async()=>{
 const x=await simulate({online:false,verified:true});assert.deepEqual(x.calls,['load:app.js?v=19.0.0']);
 const y=await simulate({online:false,verified:false});assert.deepEqual(y.calls,[]);assert.ok(y.nodes.entryGate.children.some(n=>n.textContent.includes('Internet')));
});
test('HTML : interface fermée par défaut, app.js non exécuté avant validation, callback Google inchangé',()=>{
 const html=read('index.html'),social=read('social-ui.js'),sw=read('sw.js');
 assert.match(html,/html:not\(\[data-coach-entry="ready"\]\) body> :not\(#entryGate\)/);
 assert.ok(!html.includes('<script src="app.js"></script>'));
 assert.match(html,/<script src="auth-gate.js\?v=19\.0\.0"><\/script>/);
 assert.match(social,/flowStorage\?\.setItem\(entryKey,'1'\)/);
 assert.match(social,/location\.replace\('\.\/'\+hash\)/);
 assert.match(social,/new URL\(location.pathname,location.origin\)/);
 assert.ok(sw.includes("'auth-gate.js'"));
});
const social=require('../social-api.js');
test('Marqueur hors-ligne : session expirée ou déconnexion ne donnent plus accès',()=>{
 const raw={url:'https://testabc.supabase.co',publishableKey:'sb_publishable_testabcdefghijk'};
 const key='coach_social_session_v1:'+raw.url,verified='coach_social_verified_v1:'+raw.url;
 const m=new Map([[key,JSON.stringify({access_token:'access_token_abcdefghijklmnopqrstuvwxyz',refresh_token:'refresh_token_123456',expires_at:2000})]]);
 const storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};let time=1000000;
 const c=social.createClient(raw,{storage,clock:()=>time});assert.equal(c.hasVerifiedSession(),false);c.markVerified();assert.equal(c.hasVerifiedSession(),true);time=2000001;assert.equal(c.hasVerifiedSession(),false);c.clear();assert.equal(m.has(verified),false);assert.equal(c.hasSession(),false);
});

test('Le navigateur et le cache hors connexion utilisent tous deux la même version du coach',async()=>{
 const handlers={},paths=[],seen=[];
 const root='https://example.test/coach/',ctx={URL,Request,location:{origin:new URL(root).origin},self:{registration:{scope:root},addEventListener:(k,fn)=>handlers[k]=fn},
  caches:{open:async()=>({addAll:async requests=>paths.push(...requests.map(x=>x.url)),match:async key=>{seen.push(key);return paths.includes(key)?{ok:true}:null;}})}};
 vm.runInNewContext(read('sw.js'),ctx);
 let pending;handlers.install({waitUntil:p=>pending=p});await pending;
 const version='?v=19.0.0';
 const assets=['voice-coach.js','professor.js','professor-view.js','professor.css','training-lab.css','training-lab.js','training-view.js','arena.js','academy.js','academy-deep.js','app.js','coach-ai.js','coach-ai.css','core.js','auth-gate.js','social-config.js','social-api.js','backup.js','social-ui.js','navigation.css','social.css'];
 const files=['index.html','amis.html','auth-gate.js','coach-ai.js'].map(read).join('\n');
 for(const name of assets){
  assert.ok(files.includes(name+version),name);
  assert.ok(paths.includes(root+name+version),name);
  let response;handlers.fetch({request:new Request(root+name+version),respondWith:p=>response=p});
  assert.equal((await response).ok,true);assert.equal(seen.at(-1),root+name+version);
 }
 let stale=false;handlers.fetch({request:new Request(root+'app.js?v=other'),respondWith:()=>stale=true});assert.equal(stale,false);
});
test('Le formulaire distingue connexion et inscription et masque de nouveau le mot de passe à chaque changement',async()=>{
 const {nodes:n}=await simulate({session:false});
 assert.equal(n.entrySignIn.type,'submit');assert.equal(n.entrySignUp.hidden,true);
 n.entryShow.onclick();assert.equal(n.entryPassword.type,'text');
 n.entryModeNew.onclick();assert.equal(n.entryPassword.type,'password');
 assert.equal(n.entryPassword.autocomplete,'new-password');assert.equal(n.entryPassword.minLength,8);
 assert.equal(n.entrySignIn.hidden,true);assert.equal(n.entrySignUp.type,'submit');assert.equal(n.entrySignUp.hidden,false);
 assert.equal(n.entryRecover.hidden,true);assert.ok(n.entryResend);
 n.entryModeLogin.onclick();assert.equal(n.entryPassword.autocomplete,'current-password');
 assert.equal(n.entrySignIn.hidden,false);assert.equal(n.entrySignUp.hidden,true);
 assert.equal(n.entryRecover.hidden,false);
});
test('Connexion Google · retour au cours ou aux conseils et rejet des destinations non reconnues',async()=>{
 for(const hash of ['#coach/prof','#coach/lab','#coach/strategy','#coach/prof-extra','#https://unknown.example']){
  const x=await simulate({session:false,hash});
  await x.nodes.entryGoogle.onclick();
  assert.equal(x.store.get('coach_login_return_v1'),['#coach/prof','#coach/lab','#coach/strategy'].includes(hash)?hash:'#home');
  const allow=read('social-ui.js').match(/const saved=.*?if\((\/\^#.*?\$\/)\.test/)[1];
  assert.equal(vm.runInNewContext(allow).test(hash),x.store.get('coach_login_return_v1')===hash);
 }
});
