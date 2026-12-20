const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const api=require('../social-api.js'),C=require('../core.js'),A=require('../academy.js');
const {webcrypto,createHash}=require('node:crypto');
const callback='https://oslo255.github.io/coach-echecs/amis.html';
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const raw={url:'https://testabc.supabase.co',publishableKey:'sb_publishable_testabcdefghijk'};
function store(){let m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),map:m};}
function response(data,status=200){return {ok:status>=200&&status<300,status,text:async()=>data==null?'':JSON.stringify(data)};}
test('Configuration: uniquement HTTPS Supabase et clé publiable; aucun secret ni domaine arbitraire',()=>{
 assert.ok(api.config(raw));for(const bad of [{...raw,url:'https://evil.example'},{...raw,url:'https://testabc.supabase.co.evil.example'},{...raw,url:'http://testabc.supabase.co'},{...raw,url:'https://user:test@testabc.supabase.co'},{...raw,url:'https://testabc.supabase.co/path'},{...raw,publishableKey:'sb_secret_not_allowed'}])assert.equal(api.config(bad),null);
 assert.match(read('social-config.js'),/url:'https:\/\/nvsibpamvqzqmrlfonsy\.supabase\.co',publishableKey:'sb_publishable_[A-Za-z0-9_-]+'/);assert.ok(!read('social-config.js').includes('sb_secret_'));
});
test('Résumé: liste fermée de six chiffres, aucun pseudo, jeu, position ou email',()=>{
 const s=C.defaults();s.ccStats={rapid:1516,blitz:1300};s.academy.centre={best:3};s.pzElo=1620;s.mine=[{secret:'partie privée'}];s.email='private@test.example';const data=api.summary(C,A,s,new Date(2026,11,19,12));
 assert.deepEqual(Object.keys(data).sort(),['active_days','lessons','rapid_elo','streak','tactical_elo','trophies'].sort());assert.equal(data.lessons,1);assert.equal(data.rapid_elo,1516);assert.equal(data.tactical_elo,1620);assert.ok(!JSON.stringify(data).includes('private'));
 assert.equal(api.summary(C,A,C.defaults()).rapid_elo,null);
});
test('Google PKCE, RPC authentifié, partage explicite / retrait et déconnexion',async()=>{
 const calls=[],ss=store();let clock=1000000;const access='access_token_long_enough_12345',refresh='refresh_token_long_enough';
 const client=api.createClient(raw,{storage:ss,clock:()=>clock,cryptoImpl:webcrypto,fetcher:async(url,opt)=>{calls.push({url,opt,body:JSON.parse(opt.body)});if(url.includes('grant_type=pkce'))return response({access_token:access,refresh_token:refresh,expires_in:3600});if(url.includes('snapshot'))return response({profile:null,friends:[]});return response(null);}});
 await assert.rejects(client.rpc('snapshot'),/not_authenticated/);assert.equal(calls.length,0);
 const auth=new URL(await client.startGoogle(callback));assert.equal(auth.origin,raw.url);assert.equal(auth.pathname,'/auth/v1/authorize');assert.equal(auth.searchParams.get('provider'),'google');assert.equal(auth.searchParams.get('redirect_to'),callback);assert.equal(auth.searchParams.get('code_challenge_method'),'s256');
 const pending=JSON.parse([...ss.map.values()][0]);assert.equal(auth.searchParams.get('code_challenge'),createHash('sha256').update(pending.verifier).digest('base64url'));
 const next=api.createClient(raw,{storage:ss,clock:()=>clock,cryptoImpl:webcrypto,fetcher:async(url,opt)=>{calls.push({url,opt,body:JSON.parse(opt.body)});return response({access_token:access,refresh_token:refresh,expires_in:3600});}});
 await next.finishGoogle('auth-code');assert.equal(calls[0].opt.headers.Authorization,undefined);assert.deepEqual(calls[0].body,{auth_code:'auth-code',code_verifier:pending.verifier});await assert.rejects(next.finishGoogle('auth-code'),/invalid_oauth_callback/);
 const restored=api.createClient(raw,{storage:ss,clock:()=>clock,fetcher:async(url,opt)=>{calls.push({url,opt,body:JSON.parse(opt.body)});return response(null);}});
 assert.ok(restored.hasSession());assert.equal(ss.map.size,1);assert.ok(![...ss.map.values()][0].includes('a@example.test'));
 await restored.rpc('snapshot');assert.equal(calls.at(-1).opt.headers.Authorization,'Bearer '+access);assert.ok(calls.at(-1).url.endsWith('coach_social_snapshot'));
 const resume=api.createClient(raw,{storage:ss,clock:()=>clock,cryptoImpl:webcrypto,fetcher:async()=>response(null)});assert.ok(resume.hasSession());
 await restored.rpc('share',{p_summary:{lessons:1}});assert.deepEqual(calls.at(-1).body,{p_summary:{lessons:1}});
 await restored.rpc('share',{p_summary:null});assert.deepEqual(calls.at(-1).body,{p_summary:null});
 await assert.rejects(restored.rpc('admin'),/invalid_rpc/);await restored.logout();assert.equal(ss.map.size,0);assert.equal(restored.hasSession(),false);
});
test('Renouvellement partagé, pas de réutilisation après déconnexion, erreurs authentification effacent la session',async()=>{
 let time=1000000,count=0,mode='ok';const ss=store(),access='access_token_long_enough_12345',refresh='refresh_token_long_enough';
 const fetcher=async(url)=>{if(url.includes('grant_type=pkce'))return response({access_token:access,refresh_token:refresh,expires_in:1});if(url.includes('refresh_token')){count++;return response({access_token:access+'new',refresh_token:refresh+'new',expires_in:3600});}if(mode==='401')return response({},401);return response({});};
 const client=api.createClient(raw,{storage:ss,clock:()=>time,cryptoImpl:webcrypto,fetcher});await client.startGoogle(callback);await client.finishGoogle('auth-code');await Promise.all([client.rpc('snapshot'),client.rpc('snapshot')]);assert.equal(count,1);
 mode='401';await assert.rejects(client.rpc('snapshot'),e=>e.status===401);assert.equal(client.hasSession(),false);assert.equal(ss.map.size,0);
});
test('SQL et interface: tables privées, RLS, RPC authentifiés, secrets non présents, cache hors ligne',()=>{
 const sql=read('supabase/social-v52.sql'),html=read('amis.html'),js=read('social-ui.js'),sw=read('sw.js');
 for(const table of ['profiles','friendships'])assert.match(sql,new RegExp('alter table coach_social\\.'+table+' enable row level security'));
 assert.match(sql,/revoke all on all tables in schema coach_social from public, anon, authenticated/);
 assert.match(sql,/grant execute on function[\s\S]+to authenticated;/);
 assert.match(sql,/case when f.status='accepted' then other.summary else null end/);
 assert.match(sql,/status='pending' and requester=p_other/);
 assert.match(sql,/delete from auth.users where id=me/);
 assert.ok(!js.includes('innerHTML'));assert.match(html,/id="shareConsent"/);assert.match(js,/if\(!\$\('shareConsent'\)\.checked\)/);
 for(const p of ['amis.html','social.css','social-config.js','social-api.js','social-ui.js'])assert.ok(sw.includes("'"+p+"'"));
 assert.match(read('index.html'),/href="amis.html"/);
});

test('Callback Google sans initiateur, expiré ou annulé : aucun échange réseau',async()=>{let time=1000000;let count=0;const ss=store();const c=api.createClient(raw,{storage:ss,clock:()=>time,cryptoImpl:webcrypto,fetcher:async()=>{count++;throw Error('network');}});await assert.rejects(c.finishGoogle('code'),/invalid_oauth_callback/);await c.startGoogle(callback);time+=600001;await assert.rejects(c.finishGoogle('code'),/invalid_oauth_callback/);await c.startGoogle(callback);c.cancelGoogle();await assert.rejects(c.finishGoogle('code'),/invalid_oauth_callback/);assert.equal(count,0);await assert.rejects(c.startGoogle('http://example.test/amis.html'),/invalid_redirect/);});
