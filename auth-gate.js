/* Chess Coach — écran d’entrée et authentification persistante. */
(function(){
'use strict';
const $=id=>document.getElementById(id),root=document.documentElement;
let persistentStorage=null,flowStorage=null,authClient=null,started=false,checking=false,busy=false;
try{persistentStorage=localStorage;}catch{}
try{flowStorage=sessionStorage;}catch{}
if(!persistentStorage)persistentStorage=flowStorage;

function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function setAuthStatus(message='',error=false){const n=$('entryAuthStatus');if(n){n.textContent=message;n.dataset.error=String(error);}}
function failure(message){
 delete root.dataset.coachEntry;
 const gate=$('entryGate');if(!gate)return;
 gate.replaceChildren();
 const style=el('style', '#entryGate .entry-auth{display:grid;gap:8px;margin:18px 0;text-align:left}#entryGate .entry-auth label{font-weight:600}#entryGate .entry-auth input{width:100%;margin:0;padding:12px;border:1px solid var(--line);border-radius:8px;background:var(--panel)}#entryGate .entry-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}#entryGate .entry-actions button{margin:0;padding:10px 8px}#entryGate #entryAuthStatus[data-error=true]{color:#b42318}#entryGate #entryGoogle{margin-top:10px}');
 const img=el('img');img.src='knights.svg';img.alt='';img.width=54;img.height=54;
 const title=el('h1','Chess Coach'),copy=el('p',message),retry=el('button','Réessayer');
 retry.type='button';retry.onclick=check;
 gate.append(img,title,copy,retry);
}
function authMessage(e,mode){
 const code=String(e?.code||'').toLowerCase();
 if(e?.status===429)return'Trop de tentatives. Attends un peu avant de réessayer.';
 if(/email_not_confirmed|email not confirmed|not confirmed/.test(code))return'Confirme ton adresse e-mail depuis le message reçu, puis connecte-toi.';
 if(/invalid login|invalid credentials|invalid_credentials/.test(code))return mode==='signup'?'Vérifie ton adresse e-mail et choisis un mot de passe d’au moins 8 caractères.':'E-mail ou mot de passe incorrect.';
 if(/already registered|already exists|user_already_exists/.test(code))return'Cette adresse a déjà un compte. Choisis « Me connecter ».';
 if(/password/.test(code))return'Le mot de passe doit contenir au moins 8 caractères.';
 if(e?.status===400)return mode==='signup'?'Vérifie ton adresse e-mail et choisis un mot de passe d’au moins 8 caractères.':'E-mail ou mot de passe incorrect.';
 if(navigator.onLine===false)return'Connexion internet indisponible. Réessaie une fois en ligne.';
 return'Impossible de terminer cette action. Vérifie ta connexion puis réessaie.';
}
function setBusy(on){
 busy=on;
 for(const id of ['entryEmail','entryPassword','entrySignIn','entrySignUp','entryGoogle']){
  const n=$(id);if(n)n.disabled=on;
 }
}
function showAuth(client,message=''){
 root.dataset.coachEntry='login';
 const gate=$('entryGate');if(!gate)return;
 gate.replaceChildren();
 const style=el('style', '#entryGate .entry-auth{display:grid;gap:8px;margin:18px 0;text-align:left}#entryGate .entry-auth label{font-weight:600}#entryGate .entry-auth input{width:100%;margin:0;padding:12px;border:1px solid var(--line);border-radius:8px;background:var(--panel)}#entryGate .entry-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}#entryGate .entry-actions button{margin:0;padding:10px 8px}#entryGate #entryAuthStatus[data-error=true]{color:#b42318}#entryGate #entryGoogle{margin-top:10px}');
 const img=el('img');img.src='knights.svg';img.alt='';img.width=54;img.height=54;
 const title=el('h1','Chess Coach'),intro=el('p','Crée ton compte ou connecte-toi pour retrouver ton entraînement.');
 const form=document.createElement('form');form.className='entry-auth';
 const emailLabel=el('label','Adresse e-mail');emailLabel.htmlFor='entryEmail';
 const email=document.createElement('input');email.id='entryEmail';email.type='email';email.autocomplete='username';email.inputMode='email';email.required=true;email.maxLength=320;email.placeholder='ton@email.fr';
 const passLabel=el('label','Mot de passe');passLabel.htmlFor='entryPassword';
 const password=document.createElement('input');password.id='entryPassword';password.type='password';password.autocomplete='current-password';password.required=true;password.maxLength=1024;password.placeholder='8 caractères minimum pour un compte';
 const actions=el('div',undefined,'entry-actions');
 const signIn=el('button','Me connecter');signIn.id='entrySignIn';signIn.type='submit';
 const signUp=el('button','Créer mon compte');signUp.id='entrySignUp';signUp.type='button';
 actions.append(signIn,signUp);
 const status=el('p',message);status.id='entryAuthStatus';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const google=el('button','Continuer avec Google');google.id='entryGoogle';google.type='button';
 const privacy=el('a','Confidentialité');privacy.href='confidentialite.html';
 form.append(emailLabel,email,passLabel,password,actions);
 form.addEventListener('submit',e=>{e.preventDefault();authenticate('signin');});
 signUp.onclick=()=>authenticate('signup');
 google.onclick=async()=>{
  if(busy)return;setBusy(true);setAuthStatus('Ouverture de Google…');
  try{const hash=location.hash,allowed=/^#(home(?:\/(?:week|dashboard))?|train|open|puz|end|ana|academy|coach(?:\/(?:strategy|report))?|progress(?:\/(?:games|goals|awards|path))?|account)$/.test(hash)?hash:'#home';flowStorage?.setItem('coach_login_entry_v1','1');flowStorage?.setItem('coach_login_return_v1',allowed);const target=await client.startGoogle(new URL('amis.html',location.href).href);location.assign(target);}
  catch(e){setAuthStatus(authMessage(e,'signin'),true);setBusy(false);}
 };
 gate.append(style,img,title,intro,form,status,google,privacy);
}
async function authenticate(mode){
 if(busy||!authClient)return;
 const email=$('entryEmail'),password=$('entryPassword');
 if(!email.reportValidity()||!password.reportValidity())return;
 setBusy(true);setAuthStatus(mode==='signup'?'Création du compte…':'Connexion…');
 try{
  if(mode==='signup'){
   const result=await authClient.signUp(email.value,password.value);
   if(result.confirmationRequired){setAuthStatus('Compte créé. Confirme ton adresse e-mail depuis le message reçu, puis connecte-toi ici.');password.value='';password.autocomplete='current-password';return;}
  }else await authClient.signIn(email.value,password.value);
  setAuthStatus('Vérification du compte…');
  await authClient.rpc('snapshot');
  authClient.markVerified();
  launch(authClient);
 }catch(e){setAuthStatus(authMessage(e,mode),true);}
 finally{setBusy(false);}
}
function launch(client){
 if(started)return;started=true;root.dataset.coachEntry='ready';
 if(globalThis.CHESS_COACH_PRIVATE_BACKUPS===true)globalThis.privateBackupRpc=args=>client.rpc('backup',args);
 const script=document.createElement('script');script.src='app.js';script.onerror=()=>{started=false;failure('Impossible de charger l’entraînement. Réessaie.');};
 script.onload=()=>{const ai=document.createElement('script');ai.src='coach-ai.js';ai.onerror=()=>console.warn('Coach IA indisponible.');document.body.append(ai);};
 document.body.append(script);
}
async function check(){
 if(checking||started)return;checking=true;
 try{
  const c=globalThis.CoachSocial?.createClient(globalThis.COACH_SOCIAL_CONFIG,{storage:persistentStorage,flowStorage});
  if(!c){failure('La connexion à Chess Coach est indisponible. Réessaie.');return;}
  authClient=c;
  if(!c.hasSession()){showAuth(c,navigator.onLine===false?'Connecte-toi à Internet pour créer ou ouvrir ton compte.':'');return;}
  if(navigator.onLine===false){
   if(c.hasVerifiedSession()){launch(c);return;}
   failure('Connecte-toi à Internet pour vérifier ton compte.');return;
  }
  await c.rpc('snapshot');c.markVerified();launch(c);
 }catch(e){
  if(authClient&&!authClient.hasSession())showAuth(authClient,'Connexion impossible. Vérifie ta connexion puis réessaie.');
  else failure('La vérification de ton compte a échoué. Vérifie ta connexion puis réessaie.');
 }finally{checking=false;}
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
check();
})();