/* Coach d'échecs — fonctions indépendantes de l'interface, version 2 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CoachCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const defaults=()=>({pzElo:1200,pzDone:{},pzRun:0,mine:[],reviewed:{},rep:{},repSel:null,egDone:{},days:{},lastDay:null,streak:0,pzReview:{},attempts:[]});
const prefDefaults=()=>({board:'bois',sound:true,anim:true,coords:true,theme:'auto'});
const isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const text=(x,max=1000)=>typeof x==='string'&&x.length<=max;
const number=(x,min=0,max=1e12)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
const dateKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const result=r=>['1-0','0-1','1/2-1/2'].includes(r);
const userKey=u=>String(u||'').trim().toLowerCase();
const validUci=u=>typeof u==='string'&&/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u);
const uciObj=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});
function streak(state,now=new Date()){const y=new Date(now);y.setDate(y.getDate()-1);return [dateKey(now),dateKey(y)].includes(state.lastDay)?state.streak||0:0;}
function legalLine(Chess,fen,moves,uci=false){try{const c=new Chess();if(!c.load(fen)||!Array.isArray(moves)||!moves.length)return false;for(const m of moves){if(typeof m!=='string'||(uci&&!validUci(m))||!c.move(uci?uciObj(m):m))return false;}return true;}catch{return false;}}
function validGame(g,Chess){return isObj(g)&&text(g.id,4000)&&text(g.w,200)&&g.w.trim()&&text(g.b,200)&&g.b.trim()&&number(g.we,0,5000)&&number(g.be,0,5000)&&['1-0','0-1','1/2-1/2','*'].includes(g.r)&&['d','t','tc','eco','on','url','term'].every(k=>text(g[k],4000))&&Array.isArray(g.m)&&g.m.length<=1500&&legalLine(Chess,START,g.m)&&(!g.ck||(Array.isArray(g.ck)&&g.ck.length===2&&g.ck.every(x=>x===null||number(x))));}
function plain(x,depth=0){if(depth>14)throw Error('structure trop profonde');if(x===null||typeof x==='boolean'||typeof x==='string'||(typeof x==='number'&&Number.isFinite(x)))return; if(!x||typeof x!=='object')throw Error('type invalide');for(const k of Object.keys(x)){if(['__proto__','constructor','prototype'].includes(k))throw Error('clé interdite');plain(x[k],depth+1);}}
function validateBackup(d,Chess){
 if(!isObj(d)||d.app!=='coach-echecs'||![1,2].includes(d.v)||!isObj(d.state))throw Error('format ou version non reconnu');
 plain(d);
 const p=d.profile;if(p!==null&&(!isObj(p)||!text(p.user,100)||!['elo','open','tac','end'].includes(p.goal)||![15,30,45,60,90,120].includes(p.time)||!(p.target==null||number(p.target,400,3000))))throw Error('profil invalide');
 const pref=Object.assign(prefDefaults(),d.pref||{});if(!['bois','noyer','vert','bleu','gris'].includes(pref.board)||!['auto','light','dark'].includes(pref.theme)||!['sound','anim','coords'].every(k=>typeof pref[k]==='boolean'))throw Error('préférences invalides');
 const state=Object.assign(defaults(),d.state), games=d.games||[];
 if(!Array.isArray(games)||games.length>10000||!games.every(g=>validGame(g,Chess)))throw Error('parties invalides');
 for(const k of ['pzElo','pzRun','streak'])if(!number(state[k]))throw Error('statistiques invalides');
 for(const k of ['pzDone','reviewed','egDone','rep','days','pzReview'])if(!isObj(state[k]))throw Error('progression invalide');
 for(const k of ['pzDone','reviewed','egDone'])if(!Object.values(state[k]).every(x=>number(x,0,2)))throw Error('progression invalide');
 if(!Object.values(state.rep).every(x=>isObj(x)&&number(x.b,0,5)&&number(x.due,-1e12)))throw Error('révisions invalides');
 if(!Object.values(state.days).every(x=>isObj(x)&&['pz','ln','eg','an'].every(k=>number(x[k]))))throw Error('activité invalide');
 if(state.repSel!==null&&(!isObj(state.repSel)||!Object.values(state.repSel).every(x=>text(x,100))))throw Error('répertoire invalide');
 if(state.lastDay!==null&&!/^\d{4}-\d{2}-\d{2}$/.test(state.lastDay))throw Error('date invalide');
 if(!Array.isArray(state.mine)||!state.mine.every(p=>isObj(p)&&text(p.id,4000)&&text(p.src,4000)&&number(p.rating,0,10000)&&text(p.fen,200)&&legalLine(Chess,p.fen,p.moves,true)&&(!p.th||(Array.isArray(p.th)&&p.th.every(t=>text(t,100))))))throw Error('exercices invalides');
 if(state.myRep!==undefined&&(!isObj(state.myRep)||Object.entries(state.myRep).some(([k,r])=>!['w','be4','bd4'].includes(k)||!isObj(r)||!text(r.name,200)||r.side!==(k==='w'?'w':'b')||!number(r.n)||!Array.isArray(r.lines)||!r.lines.length||!r.lines.every(l=>Array.isArray(l)&&text(l[0],400)&&text(l[1],4000)&&legalLine(Chess,START,l[1].split(' ')))||!Array.isArray(r.fixes)||!r.fixes.every(f=>isObj(f)&&number(f.mv)&&number(f.loss)&&text(f.played,40)&&text(f.best,40)&&['w','b'].includes(f.side)))))throw Error('répertoire personnel invalide');
 if(state.th!==undefined&&(!isObj(state.th)||!Object.values(state.th).every(x=>isObj(x)&&number(x.n)&&number(x.ok,0,x.n))))throw Error('thèmes invalides');
 if(state.phase!==undefined&&(!isObj(state.phase)||!['op','mid','end'].every(k=>isObj(state.phase[k])&&number(state.phase[k].n)&&number(state.phase[k].e,0,state.phase[k].n))))throw Error('phases invalides');
 if(state.ccStats!==undefined&&(!isObj(state.ccStats)||!Object.entries(state.ccStats).every(([k,v])=>['rapid','blitz','bullet','daily'].includes(k)&&number(v,0,5000))))throw Error('Elo invalide');
 if(state.pzHist!==undefined&&(!Array.isArray(state.pzHist)||!state.pzHist.every(x=>Array.isArray(x)&&text(x[0],10)&&number(x[1]))))throw Error('historique invalide');
 if(!Object.values(state.pzReview).every(x=>isObj(x)&&number(x.due)&&number(x.box,0,5)))throw Error('révisions tactiques invalides');
 if(!Array.isArray(state.attempts)||!state.attempts.every(x=>isObj(x)&&number(x.at)&&['clean','retry','hint','abandoned'].includes(x.kind)))throw Error('tentatives invalides');
 return {profile:p,state,pref,games};
}
function createStore(ls,onError=()=>{}){
 const KEY='cc_bundle_v2',legacy=['profile','state','pref','games'];
 function read(){const raw=ls.getItem(KEY);if(raw)return JSON.parse(raw);const out={};for(const k of legacy){const v=ls.getItem('cc_'+k);if(v!==null)out[k]=JSON.parse(v);}return out;}
 function replace(value){try{ls.setItem(KEY,JSON.stringify(value));for(const k of legacy){try{ls.removeItem('cc_'+k);}catch{}}return true;}catch(e){onError(e);return false;}}
 return {get(k,d){try{const v=read()[k];return v===undefined?d:v;}catch(e){onError(e);return d;}},set(k,v){try{return replace({...read(),[k]:v});}catch(e){onError(e);return false;}},replace,archive(user,value){try{ls.setItem('cc_archive_'+encodeURIComponent(userKey(user)),JSON.stringify(value));return true;}catch(e){onError(e);return false;}},archived(user){try{return JSON.parse(ls.getItem('cc_archive_'+encodeURIComponent(userKey(user)))||'null');}catch(e){onError(e);return null;}},reset(){try{const keys=[];for(let i=0;i<ls.length;i++)keys.push(ls.key(i));for(const k of keys)if(k===KEY||legacy.includes(k.slice(3))&&k.startsWith('cc_')||k.startsWith('cc_archive_'))ls.removeItem(k);return true;}catch(e){onError(e);return false;}}};
}
function plan(profile,state){const minutes=profile?.time||30;const w=({elo:[.25,.4,.15,.2],open:[.45,.3,.1,.15],tac:[.15,.6,.1,.15],end:[.15,.3,.4,.15]}[profile?.goal]||[.25,.4,.15,.2]).slice();const ph=state.phase||{};const options=[['op',0],['mid',1],['end',2]].filter(([k])=>ph[k]?.n>=12).sort((a,b)=>ph[b[0]].e/ph[b[0]].n-ph[a[0]].e/ph[a[0]].n);let reason='Plan selon ton objectif et ton temps disponible.';if(options.length&&ph[options[0][0]].e/ph[options[0][0]].n>=.10){w[options[0][1]]+=.16;reason='Temps renforcé : '+({op:'ouvertures',mid:'tactique et milieu de partie',end:'finales'}[options[0][0]])+' (erreurs observées dans tes analyses).';}const due=Object.values(state.pzReview||{}).filter(x=>x.due<=Date.now()).length;if(due>3){w[1]+=.12;reason+=' Des problèmes attendent une révision.';}const sum=w.reduce((a,b)=>a+b,0);const min=w.map(x=>Math.floor(x/sum*minutes));let remaining=minutes-min.reduce((a,b)=>a+b,0);for(let i=0;remaining>0;i=(i+1)%4,remaining--)min[i]++;return {ln:Math.max(1,Math.round(min[0]/2.5)),pz:Math.max(1,Math.round(min[1]/1.5)),eg:Math.max(1,Math.round(min[2]/6)),an:Math.max(1,Math.round(min[3]/12)),min,reason,due};}
function reviewSchedule(old,kind,now=Date.now()){const box=kind==='clean'?Math.min(5,(old?.box||0)+1):0;return {box,due:now+[.04,1,3,7,16,35][box]*86400000};}
return {START,defaults,prefDefaults,userKey,result,streak,legalLine,validGame,validateBackup,createStore,plan,reviewSchedule,validUci,uciObj};
});
