/* All remote values are rendered using textContent. No remote HTML injection. */
(function(){
'use strict';
const confirmChoice=message=>confirm(globalThis.CoachLang?.t(message)??message);
const $=id=>document.getElementById(id),C=globalThis.CoachCore,A=globalThis.CoachAcademy,api=globalThis.CoachSocial;
const show=(id,on)=>$(id).classList.toggle('hidden',!on);
function status(message='',error=false){$('socialStatus').textContent=message;$('socialStatus').dataset.error=String(error);}
$('retryConfig').onclick=()=>location.reload();
const conf=api.config(globalThis.COACH_SOCIAL_CONFIG);if(!conf){show('notConfigured',true);return;}
let storage=null,flowStorage=null;try{storage=localStorage;}catch{}try{flowStorage=sessionStorage;}catch{}if(!storage)storage=flowStorage;
try{
 const pref=C.validPref(C.createStore(storage,()=>{}).get('pref',{}));
 document.documentElement.style.fontSize=pref.textSize+'%';
}catch{}
const client=api.createClient(globalThis.COACH_SOCIAL_CONFIG,{storage,flowStorage});
const entryKey='coach_login_entry_v1',returnKey='coach_login_return_v1';
let entryMode=false;
try{if(new URL(location.href).searchParams.get('entry')==='1')flowStorage?.setItem(entryKey,'1');entryMode=flowStorage?.getItem(entryKey)==='1';}catch{}
if(entryMode){
 $('socialTitle').textContent="Chess Coach";
 $('loginTitle').textContent="Bienvenue !";
 $('loginDescription').textContent="Retrouve tes cours, tes parties et ta séance du jour.";
 show('backHome',false);document.body.classList.add('entry-mode');
}
function enterCoach(){
 let hash='#home';try{const saved=flowStorage?.getItem(returnKey);if(/^#(home(?:\/(?:week|dashboard))?|train|open|puz|end|ana|academy|coach(?:\/(?:strategy|report|lab|prof))?|progress(?:\/(?:games|goals|awards|path))?|account)$/.test(saved||''))hash=saved;flowStorage?.removeItem(entryKey);flowStorage?.removeItem(returnKey);}catch{}
 location.replace('./'+hash);
}
let busy=false,snapshot=null,local=null;
function locked(on){busy=on;document.querySelectorAll('button').forEach(b=>b.disabled=on);}
function safeText(value,max=100){return String(value??'').slice(0,max);}
function el(tag,content,cls){const node=document.createElement(tag);if(cls)node.className=cls;if(content!==undefined)node.textContent=content;return node;}
const labels=[['rapid_elo','Elo rapide Chess.com'],['tactical_elo','Elo tactique interne'],['lessons','Cours validés'],['trophies','Trophées'],['streak','Jours consécutifs'],['active_days','Jours actifs cette semaine']];
function stats(node,data){node.replaceChildren();if(!data){node.append(el('p','Statistiques non partagées.','muted'));return;}
for(const [k,label] of labels){const d=el('div',undefined,'stat');const n=data[k];d.append(el('b',Number.isFinite(n)?String(n):'—'),el('span',label));node.append(d);}}
function button(text,action,cls='secondary'){const b=el('button',text,cls);b.type='button';b.onclick=()=>run(action);return b;}
function localSummary(){
 let failed=false;try{const store=C.createStore(localStorage,()=>{failed=true;});const s=store.get('state',null),profile=store.get('profile',null);
 if(failed||!s)return null;return {data:api.summary(C,A,s),name:profile?.user?'Profil local : '+safeText(profile.user,100):'Profil local sans pseudo Chess.com'};}catch{return null;}
}
// Une personne peut contribuer trois jours au plus. Un ancien bilan ne compte pas.
function sharedGoal(profile,friends,now=new Date()){
 const start=new Date(now);start.setHours(0,0,0,0);start.setDate(start.getDate()-(start.getDay()+6)%7);
 const contribution=p=>{
  const time=Date.parse(p?.shared_at),active=p?.summary?.active_days;
  return time>=+start&&time<=+now&&Number.isInteger(active)&&active>=0&&active<=7?Math.min(3,active):null;
 };
 const mine=contribution(profile);
 const values=(friends||[]).filter(f=>f.status==='accepted').map(contribution).filter(n=>n!==null);
 const total=(mine||0)+values.reduce((n,x)=>n+x,0),target=(1+values.length)*3;
 return {mine,count:values.length,total,target,complete:values.length>0&&total===target};
}
function renderFriendChallenge(profile,friends){
 const g=sharedGoal(profile,friends);
 $('duelGroup').textContent=!g.count?'À chacun de jouer trois jours cette semaine.':g.complete?'Objectif atteint ensemble !':g.total+' / '+g.target+' jours cumulés entre toi et '+g.count+' ami'+(g.count>1?'s':'')+'.';
 $('duelContribution').textContent=(g.mine===null?'Ton bilan de cette semaine n’est pas partagé.':'Ta contribution publiée est de '+g.mine+' / 3 jours.')+
  ' Seuls les bilans partagés depuis lundi par toi et tes amis acceptés comptent. Chacun apporte jusqu’à trois jours. Le partage reste facultatif.';
}
// Le classement se limite aux bilans publiés par des amis acceptés.
function renderRanking(){
 const panel=$('friendRanking'),summary=$('rankingSummary'),list=$('rankingList');
 list.replaceChildren();
 const profile=snapshot?.profile;
 if(!profile){panel.classList.add('hidden');return;}
 renderFriendChallenge(profile,snapshot.friends);
 const peers=(snapshot.friends||[]).filter(f=>f.status==='accepted'&&f.summary);
 panel.classList.toggle('hidden',!peers.length);
 if(!peers.length)return;
 const key=$('rankingMetric').value,weekly=key==='active_days';
 const now=new Date(),start=new Date(now);
 start.setHours(0,0,0,0);start.setDate(start.getDate()-(start.getDay()+6)%7);
 const rows=[...peers,{...profile,me:true}].filter(p=>{
  const time=Date.parse(p.shared_at);
  return Number.isFinite(p.summary?.[key])&&(!weekly||time>=start.getTime()&&time<=now.getTime());
 }).sort((a,b)=>b.summary[key]-a.summary[key]||a.nickname.localeCompare(b.nickname,'fr'));
 summary.textContent=weekly?'Défi de la semaine · Entraîne-toi trois jours différents. Seuls les bilans publiés depuis lundi sont comparés.':'Les derniers bilans partagés sont comparés. Les chiffres peuvent dater de jours différents.';
 if(!rows.length)list.append(el('li','Aucun bilan pour cette période.','muted'));
 let rank=0;
 rows.forEach((p,i)=>{
  const score=p.summary[key];
  if(!i||score!==rows[i-1].summary[key])rank=i+1;
  const row=el('li',undefined,p.me?'ranking-self':'');
  row.append(el('span',String(rank)),el('b',safeText(p.nickname,32)+(p.me?' (toi)':'')),el('strong',weekly?score+' / 7 j'+(score>=3?' ✓':''):String(score)));
  if(p.shared_at)row.append(el('small','Bilan du '+new Date(p.shared_at).toLocaleDateString(globalThis.CoachLang?.locale||'fr-FR'),'muted'));
  list.append(row);
 });
}
$('rankingMetric').onchange=renderRanking;


function render(){
 renderRanking();
 const p=snapshot?.profile;
 show('loginPanel',!client.hasSession());show('profileSetup',client.hasSession()&&!p&&snapshot!==null);show('sessionRetry',client.hasSession()&&snapshot===null);show('socialDashboard',client.hasSession()&&!!p);show('accountActions',client.hasSession());
 if(!p){$('friends').replaceChildren();$('requests').replaceChildren();$('inviteCode').textContent='';return;}
 $('myNickname').textContent=safeText(p.nickname,32);$('inviteCode').textContent=safeText(p.invite_code,32);
 local=localSummary();$('localProfile').textContent=local?.name||'Aucune progression locale lisible.';stats($('localStats'),local?.data);
 $('sharingState').textContent=p.shared_at?'Dernier partage : '+new Date(p.shared_at).toLocaleString(globalThis.CoachLang?.locale||'fr-FR'):'Partage désactivé.';
 $('shareConsent').checked=false;
 if(location.hash==='#defi'&&!$('defi').dataset.seen){$('defi').dataset.seen='1';$('defi').scrollIntoView?.({block:'start'});}
 const requests=$('requests'),friends=$('friends');requests.replaceChildren();friends.replaceChildren();
 for(const f of Array.isArray(snapshot.friends)?snapshot.friends:[]){
  const name=safeText(f.nickname,32),card=el('article',undefined,'person');card.append(el('h3',name));const actions=el('div',undefined,'row');
  if(f.status==='pending'){card.append(el('p',f.incoming?'Demande reçue':'Demande envoyée','muted'));if(f.incoming)actions.append(button('Accepter',async()=>{await client.rpc('friend',{p_other:f.id,p_action:'accept'});await refresh();},''));actions.append(button(f.incoming?'Refuser':'Annuler',async()=>{await client.rpc('friend',{p_other:f.id,p_action:'remove'});await refresh();}));card.append(actions);requests.append(card);}
  else if(f.status==='accepted'){if(f.summary){const grid=el('div',undefined,'stats');stats(grid,f.summary);card.append(grid,el('p',f.shared_at?'Mis à jour le '+new Date(f.shared_at).toLocaleString(globalThis.CoachLang?.locale||'fr-FR'):'','muted'));}
  else card.append(el('p','Cet ami ne partage pas encore sa progression.','muted'));
  actions.append(button('Retirer cet ami',async()=>{if(confirmChoice('Retirer '+name+' de tes amis ?')){await client.rpc('friend',{p_other:f.id,p_action:'remove'});await refresh();}}));card.append(actions);friends.append(card);}
 }
 if(!requests.children.length)requests.append(el('p','Aucune demande en attente.','muted'));
 if(!friends.children.length)friends.append(el('p','Ajoute un ami grâce à son code d’invitation.','muted'));
}
async function refresh(){snapshot=await client.rpc('snapshot');client.markVerified();if(entryMode){enterCoach();return;}render();}
window.addEventListener('storage',e=>{if(e.key===client.sessionKey&&!client.sameLogin(e.newValue))location.reload();});
async function run(action){if(busy)return;locked(true);status('');try{await action();}catch(e){if(!client.hasSession()){snapshot=null;render();}status(e?.status===429?'Trop de tentatives. Réessaie plus tard.':!navigator.onLine?'Connexion internet indisponible.':'Impossible de terminer cette action. Vérifie la connexion ou réessaie.',true);}finally{locked(false);}}
function authFailureMessage(e,mode){const code=String(e?.code||'').toLowerCase();if(e?.status===429)return'Trop de tentatives. Réessaie plus tard.';if(/email_not_confirmed|email not confirmed|not confirmed/.test(code))return'Confirme ton adresse e-mail depuis le message reçu, puis connecte-toi.';if(/invalid login|invalid credentials|invalid_credentials/.test(code))return mode==='signup'?'Vérifie ton adresse e-mail et utilise un mot de passe d’au moins 8 caractères.':'E-mail ou mot de passe incorrect.';if(/already registered|already exists|user_already_exists/.test(code))return'Cette adresse a déjà un compte. Choisis « Me connecter ». ';if(/password/.test(code)||e?.status===400&&mode==='signup')return'Vérifie ton adresse e-mail et utilise un mot de passe d’au moins 8 caractères.';return!navigator.onLine?'Connexion internet indisponible.':'Impossible de terminer cette action. Vérifie ta connexion ou réessaie.';}
async function authenticate(mode){const form=$('accountAuthForm');if(busy||!form.reportValidity())return;const email=$('accountEmail').value,password=$('accountPassword').value;locked(true);status(mode==='signup'?'Création du compte…':'Connexion…');try{if(mode==='signup'){const result=await client.signUp(email,password);if(result.confirmationRequired){$('accountPassword').value='';status('Compte créé. Confirme ton adresse e-mail depuis le message reçu, puis connecte-toi ici.');return;}}else await client.signIn(email,password);await refresh();if(snapshot?.profile)status(mode==='signup'?'Compte créé et connecté.':'Connexion réussie.');}catch(e){if(!client.hasSession()){snapshot=null;render();}status(authFailureMessage(e,mode),true);}finally{locked(false);}}
$('googleLogin').onclick=()=>run(async()=>{const redirect=new URL(location.pathname,location.origin).href;const target=await client.startGoogle(redirect);location.assign(target);});
$('accountAuthForm').onsubmit=e=>{e.preventDefault();authenticate('signin');};
$('emailSignUp').onclick=()=>authenticate('signup');
$('nicknameForm').onsubmit=e=>{e.preventDefault();run(async()=>{await client.rpc('profile',{p_nickname:$('nickname').value.trim()});$('nickname').value='';await refresh();});};
$('sessionRetry').onclick=()=>run(refresh);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
$('refresh').onclick=()=>run(async()=>{await refresh();status('Données actualisées.');});
$('copyCode').onclick=()=>run(async()=>{await navigator.clipboard.writeText(snapshot.profile.invite_code);status('Code copié.');});
$('rotateCode').onclick=()=>run(async()=>{if(confirmChoice('Changer ton code ? L’ancien ne permettra plus de t’ajouter.')){await client.rpc('rotate_code');await refresh();}});
$('friendForm').onsubmit=e=>{e.preventDefault();run(async()=>{const code=$('friendCode').value.trim().toLowerCase();if(!/^[a-f0-9]{32}$/.test(code)){status('Le code doit contenir 32 caractères hexadécimaux.',true);return;}await client.rpc('request',{p_code:code});$('friendCode').value='';await refresh();status('Demande envoyée ou déjà existante.');});};
$('publishStats').onclick=()=>run(async()=>{if(!$('shareConsent').checked){status('Coche la case pour confirmer le partage.',true);return;}const current=localSummary();if(!current){status('Aucune progression locale lisible.',true);return;}if(JSON.stringify(current)!==JSON.stringify(local)){local=current;render();status('La progression locale a changé : vérifie-la puis confirme à nouveau.');return;}await client.rpc('share',{p_summary:current.data});await refresh();status('Progression partagée avec tes amis acceptés.');});
$('stopSharing').onclick=()=>run(async()=>{await client.rpc('share',{p_summary:null});await refresh();status('Partage désactivé.');});
$('logout').onclick=()=>run(async()=>{await client.logout();snapshot=null;location.replace('./');});
$('deleteAccount').onclick=()=>run(async()=>{if(!confirmChoice('Supprimer définitivement ton compte en ligne ? Cette action est irréversible.'))return;await client.rpc('delete_account');client.clear();snapshot=null;location.replace('./');});
const incoming=new URL(location.href),authCode=incoming.searchParams.get('code'),authError=incoming.searchParams.has('error')||incoming.hash.includes('error='),unexpectedTokens=incoming.hash.includes('access_token=');
if(authCode||authError||unexpectedTokens){
 history.replaceState(null,'',incoming.pathname);
 render();
 if(authCode&&!authError&&!unexpectedTokens)run(async()=>{await client.finishGoogle(authCode);await refresh();status('Connexion Google réussie.');});
 else{client.cancelGoogle();status('Connexion Google annulée ou indisponible. Réessaie.',true);}
}else{render();if(client.hasSession())run(refresh);}
})();
