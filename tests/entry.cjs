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
 const el=id=>nodes[id]??(nodes[id]={classList:{add(){},remove(){}},textContent:''});
 const sandbox={document:{documentElement:root,getElementById:el,createElement:()=>({}),body:{append:s=>calls.push('load:'+s.src)}},location:{hash,replace:u=>calls.push('redirect:'+u),reload:()=>calls.push('reload')},navigator:{onLine:online},sessionStorage:{setItem:(k,v)=>store.set(k,v)},CoachSocial:{createClient:()=>client},COACH_SOCIAL_CONFIG:{},window:{addEventListener:(name,cb)=>{if(name==='pageshow')sandbox.pageShow=cb;}}};
 vm.runInNewContext(gate,sandbox);await new Promise(r=>setImmediate(r));return {calls,store,root,nodes,sandbox};
}
test('Visiteur : redirection avant chargement app.js, route interne conservée',async()=>{
 const x=await simulate({session:false});assert.deepEqual(x.calls,['redirect:amis.html?entry=1']);assert.equal(x.store.get('coach_login_return_v1'),'#open');assert.equal(x.root.dataset.coachEntry,undefined);
 for(const hash of ['#train','#account','#home/week','#home/dashboard','#coach/report','#coach/strategy','#progress/path','#progress/games','#progress/goals','#progress/awards']){const q=await simulate({session:false,hash});assert.equal(q.store.get('coach_login_return_v1'),hash);}
 const y=await simulate({session:false,hash:'#https://evil.example'});assert.equal(y.store.get('coach_login_return_v1'),'#home');
});
test('Compte valide : RPC avant lancement du programme',async()=>{
 const x=await simulate();assert.deepEqual(x.calls,['rpc:snapshot','verified','load:app.js']);assert.equal(x.root.dataset.coachEntry,'ready');x.sandbox.pageShow({persisted:true});assert.equal(x.calls.at(-1),'reload');
});
test('Nouveau compte sans pseudo et session rejetée : accès fermé',async()=>{
 for(const option of [{profile:false},{deny:true}]){const x=await simulate(option);assert.deepEqual(x.calls,['rpc:snapshot','redirect:amis.html?entry=1']);assert.equal(x.root.dataset.coachEntry,undefined);}
});
test('Hors ligne : uniquement même onglet et session précédemment vérifiée',async()=>{
 const x=await simulate({online:false,verified:true});assert.deepEqual(x.calls,['load:app.js']);
 const y=await simulate({online:false,verified:false});assert.deepEqual(y.calls,[]);assert.match(y.nodes.entryMessage.textContent,/Internet/);
});
test('HTML : interface fermée par défaut, app.js non exécuté avant validation, callback Google inchangé',()=>{
 const html=read('index.html'),social=read('social-ui.js'),sw=read('sw.js');
 assert.match(html,/html:not\(\[data-coach-entry="ready"\]\) body> :not\(#entryGate\)/);
 assert.ok(!html.includes('<script src="app.js"></script>'));
 assert.match(html,/<script src="auth-gate.js"><\/script>/);
 assert.match(social,/storage\?\.setItem\(entryKey,'1'\)/);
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
