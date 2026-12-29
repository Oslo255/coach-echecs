'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const api=require('../social-api.js'),backup=require('../backup.js');
const raw={url:'https://demo.supabase.co',publishableKey:'sb_publishable_fakepublickey'};
const origin='https://demo.example',base=origin+'/coach-echecs/';
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const fakeToken={access_token:'access-for-test-only-11111111',refresh_token:'refresh-11111111',expires_in:3600,user:{id:'local-user'}};
test('Renvoi et récupération même navigateur, échange à usage unique et mise à jour isolée',async()=>{
 const calls=[],storage=memory();global.location={origin,href:base+'#home'};
 const create=()=>api.createClient(raw,{storage,cryptoImpl:require('node:crypto').webcrypto,fetcher:async(url,opt)=>{
  calls.push({url,opt,body:JSON.parse(opt.body)});return {ok:true,text:async()=>JSON.stringify(url.includes('token?')?fakeToken:{})};
 }});
 try{
  const c=create();await c.resend(' TEST@example.com ',base);
  assert.deepEqual(calls[0].body,{type:'signup',email:'test@example.com'});
  await assert.rejects(c.recover('test@example.com','https://other.example/'));
  await c.recover('test@example.com',base);
  assert.equal(calls[1].body.code_challenge_method,'s256');assert.equal(calls[1].body.code_challenge.length,43);
  const c2=create();await assert.rejects(c2.updatePassword('example123'));await c2.finishRecovery('once');
  assert.equal(calls[2].body.code_verifier.length,64);assert.equal(c2.hasSession(),false);
  await assert.rejects(create().finishRecovery('once'));
  await c2.updatePassword('example123');assert.equal(calls[3].opt.method,'PUT');assert.match(calls[3].url,/auth\/v1\/user$/);
  assert.equal(c2.hasSession(),false);
  await c.signIn('a@example.com','abcdefgh');assert.ok(create().hasSession());
  assert.ok(create().hasSession());const other=create();c.clear();await assert.rejects(other.rpc('snapshot'));
 }finally{delete global.location;}
});
test('Aucun envoi sans accord, changements groupés, suspension en cas de conflit',async()=>{
 let rev=0,writes=0,conflict=false;
 const b=backup({owner:()=>'a',readLocal:()=>({app:'coach-echecs',v:2,state:{}}),notify:()=>{},rpc:async args=>{
 if(args.p_action==='write'){writes++;if(conflict)return {conflict:true};rev++;}
 return {nickname:'A',revision:rev||null};}});
 b.changed();await b.request('info');assert.equal(writes,0);await b.request('start');assert.equal(writes,1);
 b.changed();b.changed();await b.flush();assert.equal(writes,2);
 conflict=true;b.changed();await b.flush();assert.equal(b.state().active,false);
 b.changed();await b.flush();assert.equal(writes,3);
});
