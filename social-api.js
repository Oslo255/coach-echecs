/* Persistent Supabase Auth REST and a narrow RPC allow-list. No passwords or admin keys. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CoachSocial=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const RPC=new Set(['profile','snapshot','request','friend','share','rotate_code','delete_account','backup','arena']);
function config(raw){
 try{const u=new URL(raw?.url);if(u.protocol!=='https:'||!/^([a-z0-9-]+)\.supabase\.co$/.test(u.hostname)||u.port||u.username||u.password||u.pathname!=='/'||u.search||u.hash||!/^sb_publishable_[A-Za-z0-9_-]{10,}$/.test(raw.publishableKey))return null;
 return {url:u.origin,key:raw.publishableKey};}catch{return null;}
}
function safeInt(n,max){return Number.isFinite(n)?Math.min(max,Math.max(0,Math.round(n))):0;}
function summary(C,A,state,now=new Date()){
 const s=Object.assign(C.defaults(),state||{}),r=s.ccStats?.rapid;
 return {lessons:safeInt(A.lessons.filter(l=>s.academy?.[l.id]?.best===3).length,100000),
 trophies:safeInt(C.trophySummary(s).items.length,100000),streak:safeInt(C.streak(s,now),100000),
 tactical_elo:safeInt(s.pzElo,10000),active_days:safeInt(C.dailyWeekSummary(s,now).active,7),
 rapid_elo:Number.isFinite(r)&&r>=100&&r<=5000?Math.round(r):null};
}
function validSession(s){return !!s&&typeof s.access_token==='string'&&s.access_token.length>20&&typeof s.refresh_token==='string'&&s.refresh_token.length>10&&Number.isFinite(s.expires_at);}
function createClient(raw,{fetcher=globalThis.fetch,storage=null,flowStorage=storage,clock=()=>Date.now(),cryptoImpl=globalThis.crypto}={}){
 const c=config(raw);if(!c)throw Error('configuration');
 const key='coach_social_session_v1:'+c.url,pkceKey='coach_social_pkce_v1:'+c.url,verifiedKey='coach_social_verified_v1:'+c.url;const recoverKey='coach_social_recovery_v1:'+c.url;
 let session=null,refreshing=null,epoch=0,recovery=null;
 try{let saved=JSON.parse(storage?.getItem(key)||'null');if(!validSession(saved))saved=JSON.parse(flowStorage?.getItem(key)||'null');if(validSession(saved)){session=saved;try{storage?.setItem(key,JSON.stringify(saved));if(flowStorage!==storage)flowStorage?.removeItem(key);}catch{}}}catch{}
 let persisted=!!session&&!!stored();
 function persist(s){session=s;try{if(s)storage?.setItem(key,JSON.stringify(s));else storage?.removeItem(key);}catch{}persisted=!!s&&stored()?.refresh_token===s.refresh_token;}
 function cancelGoogle(){try{flowStorage?.removeItem(pkceKey);}catch{}}
 function unverify(){try{storage?.removeItem(verifiedKey);flowStorage?.removeItem(verifiedKey);}catch{}}
 function clear(){epoch++;persist(null);cancelGoogle();unverify();recovery=null;try{flowStorage?.removeItem(key);storage?.removeItem(recoverKey);}catch{}}
 function stored(){
  try{return JSON.parse(storage?.getItem(key)||'null');}catch{return null;}
 }
 function ensureCurrent(){
  if(!session)return;
  const latest=stored();
  if(latest?.refresh_token===session.refresh_token)return;
  if(validSession(latest)&&latest.uid&&latest.uid===session.uid){session=latest;return;}
  if(storage&&persisted){session=null;epoch++;throw Error('session_changed');}
 }
 async function challengeFor(target,place){
  if(!place||!cryptoImpl?.subtle)throw Error('secure_storage_required');
  const bytes=cryptoImpl.getRandomValues(new Uint8Array(32)),hex=arr=>Array.from(arr,b=>b.toString(16).padStart(2,'0')).join(''),verifier=hex(bytes);
  const digest=new Uint8Array(await cryptoImpl.subtle.digest('SHA-256',new TextEncoder().encode(verifier)));
  const challenge=btoa(String.fromCharCode(...digest)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const pending=JSON.stringify({verifier,created_at:clock()});place.setItem(target,pending);if(place.getItem(target)!==pending)throw Error('secure_storage_required');
  return challenge;
 }
 function addressOf(email){
  const address=String(email||'').trim().toLowerCase();
  if(address.length>320||!/^\S+@\S+\.\S+$/.test(address))throw Error('invalid_email');
  return address;
 }
 async function sendEmail(email,mode,redirect){
  const address=addressOf(email);
  const url=new URL(redirect);
  if(url.protocol!=='https:'||url.search||url.hash||url.username||url.password||url.origin!==globalThis.location?.origin||url.href!==new URL('./',globalThis.location.href).href)throw Error('invalid_redirect');
  const recoveryMode=mode==='recover';
  const payload=recoveryMode?{email:address,code_challenge:await challengeFor(recoverKey,storage),code_challenge_method:'s256'}:{email:address,type:'signup'};
  await call('/auth/v1/'+(recoveryMode?'recover':'resend')+'?redirect_to='+encodeURIComponent(url.href),payload);
 }

 async function call(path,body,access=null,method='POST'){
  const headers={'apikey':c.key,'Content-Type':'application/json','Accept':'application/json'};if(access)headers.Authorization='Bearer '+access;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{const r=await fetcher(c.url+path,{method,headers,body:JSON.stringify(body),cache:'no-store',credentials:'omit',signal:controller.signal});
   const text=await r.text();let data=null;try{data=text?JSON.parse(text):null;}catch{}
   if(!r.ok){const e=Error('request_failed');e.status=r.status;e.code=data?.message==='missing_profile'?'missing_profile':String(data?.error_code||data?.code||data?.msg||data?.message||'').slice(0,160);throw e;}return data;
  }finally{clearTimeout(timer);}
 }
 function sessionFrom(r){const s={uid:typeof r?.user?.id==='string'?r.user.id:undefined,access_token:r?.access_token,refresh_token:r?.refresh_token,expires_at:Number.isFinite(r?.expires_at)?r.expires_at:clock()/1000+Number(r?.expires_in)};if(!validSession(s))throw Error('invalid_session');return s;}
 async function token(){
  ensureCurrent();
  if(!session)throw Error('not_authenticated');if(session.expires_at>clock()/1000+60)return session.access_token;
  if(!refreshing){
   const e=epoch;
   const refresh=async()=>{
    ensureCurrent();
    if(e!==epoch||!session)throw Error('session_changed');
    if(session.expires_at>clock()/1000+60)return session.access_token;
    const prev=session;
    try{
     const r=await call('/auth/v1/token?grant_type=refresh_token',{refresh_token:prev.refresh_token});
     if(e!==epoch)throw Error('session_changed');
     ensureCurrent();if(session!==prev)return session.access_token;
     const s=sessionFrom(r);if(!s.uid)s.uid=prev.uid;
     const verified=storage?.getItem(verifiedKey)===String(prev.expires_at);
     persist(s);if(verified)try{storage?.setItem(verifiedKey,String(s.expires_at));}catch{}
     return s.access_token;
    }catch(err){
     if(e===epoch&&[400,401,403].includes(err.status)){
      ensureCurrent();if(session!==prev)return session.access_token;clear();
     }
     throw err;
    }
   };
   const locks=globalThis.navigator?.locks;
   refreshing=(locks?.request?locks.request(key,refresh):refresh()).finally(()=>{refreshing=null;});
  }
  return refreshing;
 }
 return {hasSession:()=>!!session,localPlayerId:()=>session?.uid||null,
  sessionKey:key,
  sameLogin(raw){
   try{const s=JSON.parse(raw);return validSession(s)&&!!session&&(s.refresh_token===session.refresh_token||!!session.uid&&s.uid===session.uid);}catch{return false;}
  },
  resend:(email,redirect)=>sendEmail(email,'signup',redirect),
  recover:(email,redirect)=>sendEmail(email,'recover',redirect),
  async finishRecovery(code){
   let p;try{p=JSON.parse(storage?.getItem(recoverKey)||'null');}catch{}
   if(typeof code!=='string'||!code||code.length>1024||!p||!/^[a-f0-9]{64}$/.test(p.verifier)||!Number.isFinite(p.created_at)||clock()<p.created_at||clock()-p.created_at>3600000)throw Error('invalid_recovery');
   const e=epoch,r=await call('/auth/v1/token?grant_type=pkce',{auth_code:code,code_verifier:p.verifier});
   if(e!==epoch)throw Error('session_changed');
   recovery=sessionFrom(r);storage?.removeItem(recoverKey);
  },
  async updatePassword(password){
   if(!recovery||recovery.expires_at<=clock()/1000)throw Error('invalid_recovery');
   if(typeof password!=='string'||password.length<8||password.length>1024)throw Error('weak_password');
   const e=epoch;
   await call('/auth/v1/user',{password},recovery.access_token,'PUT');
   if(e!==epoch||!recovery)throw Error('session_changed');
   const done=recovery;recovery=null;try{await call('/auth/v1/logout?scope=local',{},done.access_token);}catch{}
  },
  async signUp(email,password){
   unverify();if(typeof email!=='string'||typeof password!=='string')throw Error('invalid_credentials');
   const address=email.trim().toLowerCase();if(address.length>320||!address.includes('@')||password.length<8||password.length>1024)throw Error('invalid_credentials');
   const redirect=globalThis.location?.href?new URL('./',globalThis.location.href).href:'';const endpoint='/auth/v1/signup'+(redirect?'?redirect_to='+encodeURIComponent(redirect):'');const e=epoch,r=await call(endpoint,{email:address,password});if(e!==epoch)throw Error('session_changed');
   if(r?.access_token&&r?.refresh_token){persist(sessionFrom(r));return {confirmationRequired:false};}
   return {confirmationRequired:true};
  },
  async signIn(email,password){
   unverify();if(typeof email!=='string'||typeof password!=='string')throw Error('invalid_credentials');
   const address=email.trim().toLowerCase();if(address.length>320||!address.includes('@')||!password||password.length>1024)throw Error('invalid_credentials');
   const e=epoch,r=await call('/auth/v1/token?grant_type=password',{email:address,password});if(e!==epoch)throw Error('session_changed');persist(sessionFrom(r));return true;
  },
  markVerified(){if(validSession(session))try{storage?.setItem(verifiedKey,String(session.expires_at));}catch{}},
  hasVerifiedSession(){try{return validSession(session)&&session.expires_at>clock()/1000&&storage?.getItem(verifiedKey)===String(session.expires_at);}catch{return false;}},
  async startGoogle(redirect){
   unverify();
   const u=new URL(redirect);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!u.pathname.endsWith('/amis.html'))throw Error('invalid_redirect');
   const challenge=await challengeFor(pkceKey,flowStorage);
   const auth=new URL(c.url+'/auth/v1/authorize');
   auth.search=new URLSearchParams({provider:'google',redirect_to:u.href,code_challenge:challenge,code_challenge_method:'s256',prompt:'select_account'}).toString();return auth.href;
  },
  async finishGoogle(code){
   let pending;try{pending=JSON.parse(flowStorage?.getItem(pkceKey)||'null');}catch{}cancelGoogle();
   if(typeof code!=='string'||!code||code.length>1024||!pending||!(/^[a-f0-9]{64}$/).test(pending.verifier)||!Number.isFinite(pending.created_at)||clock()-pending.created_at>600000||clock()<pending.created_at)throw Error('invalid_oauth_callback');
   const e=epoch,r=await call('/auth/v1/token?grant_type=pkce',{auth_code:code,code_verifier:pending.verifier});if(e!==epoch)throw Error('session_changed');persist(sessionFrom(r));
  },
  cancelGoogle,
  async rpc(name,args={}){if(!RPC.has(name))throw Error('invalid_rpc');const e=epoch,t=await token();if(e!==epoch)throw Error('session_changed');try{const result=await call('/rest/v1/rpc/coach_social_'+name,args,t);if(e!==epoch)throw Error('session_changed');return result;}catch(err){if(e===epoch&&err.status===401){ensureCurrent();if(session?.access_token===t)clear();}throw err;}},
  async logout(){const access=session?.access_token;clear();if(access)try{await call('/auth/v1/logout?scope=local',{},access);}catch{}},
  clear
 };
}
return {config,summary,createClient};
});
