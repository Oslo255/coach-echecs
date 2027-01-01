/* Chess Coach — écran d’entrée et authentification persistante. */
(function(){
'use strict';
const $=id=>document.getElementById(id),root=document.documentElement;
let persistentStorage=null,flowStorage=null,authClient=null,started=false,checking=false,busy=false;
let retryAt=0;
function callback(){
 const url=new URL(location.href),hash=new URLSearchParams(url.hash.slice(1));
 const code=url.searchParams.get('code'),error=url.searchParams.has('error')||hash.has('error'),tokens=hash.has('access_token')||hash.has('refresh_token');
 if(!code&&!error&&!tokens)return null;
 history.replaceState(null,'',url.pathname);
 if(error)return {message:'Ce lien a expiré ou a déjà servi. Demande un nouvel e-mail.'};
 if(tokens||!code)return {message:hash.get('type')==='signup'?'Adresse confirmée. Connecte-toi avec ton mot de passe.':'Reprends la connexion ou demande un nouveau lien de récupération.'};
 return {code};
}
let pending=location.href?callback():null;
try{persistentStorage=localStorage;}catch{}
try{flowStorage=sessionStorage;}catch{}
if(!persistentStorage)persistentStorage=flowStorage;

function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function tryNow(){
 const a=el('a','Essayer sans compte','try-first');a.href='jouer.html';return a;
}
function languagePicker(){const box=el('div');box.dataset.languageSlot='login';return box;}
function setAuthStatus(message='',error=false){const n=$('entryAuthStatus');if(n){n.textContent=message;n.dataset.error=String(error);}}
function failure(message){
 delete root.dataset.coachEntry;
 $('entryGate')?.classList.remove('access-screen');
 const gate=$('entryGate');if(!gate)return;
 gate.replaceChildren();
 const img=el('img');img.src='knights.svg';img.alt='';img.width=54;img.height=54;
 const title=el('h1','Chess Coach'),copy=el('p',message),retry=el('button','Réessayer');
 retry.type='button';retry.onclick=check;
 gate.append(img,title,copy,languagePicker(),tryNow(),retry);
}
function authMessage(e,mode){
 const code=String(e?.code||'').toLowerCase();
 if(e?.message==='invalid_email')return 'Vérifie ton adresse e-mail.';
 if(e?.message==='secure_storage_required')return 'Autorise le stockage du navigateur pour continuer.';
 if(e?.message==='invalid_recovery')return 'Redemande un lien et ouvre-le dans le même navigateur.';
 if(code==='same_password')return 'Choisis un mot de passe différent de l’ancien.';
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
 for(const id of ['entryEmail','entryPassword','entryShow','entryModeLogin','entryModeNew','entrySignIn','entrySignUp','entryGoogle','entryRecover','entryResend','entryNew','entryRepeat','entrySave']){
  const n=$(id);if(n)n.disabled=on;
 }
}
async function helpEmail(mode){
 const email=$('entryEmail');
 if(busy||!email.reportValidity())return;
 if(Date.now()<retryAt){setAuthStatus('Attends '+Math.ceil((retryAt-Date.now())/1000)+' s avant de demander un autre e-mail.');return;}
 setBusy(true);setAuthStatus('Demande en cours…');
 try{
  await authClient[mode](email.value,new URL('./',location.href).href);
  retryAt=Date.now()+60000;
  setAuthStatus(mode==='recover'?'Si ce compte existe, un lien de récupération est en route. Ouvre-le dans ce navigateur et vérifie aussi les spams.':'Si cette adresse reste à confirmer, un nouveau lien a été demandé. Vérifie aussi les spams.');
 }catch(e){setAuthStatus(e?.status===429?'Envois temporairement limités. Réessaie plus tard ou utilise Google.':authMessage(e,'email'),true);}
 finally{setBusy(false);}
}
function entryStyle(){
 return el('style', '#entryGate .entry-auth{display:grid;gap:8px;margin:18px 0;text-align:left}#entryGate .entry-auth label{font-weight:600}#entryGate .entry-auth input{width:100%;font-size:16px;color:var(--ink);box-sizing:border-box;margin:0;padding:12px;border:1px solid var(--line);border-radius:8px;background:var(--panel)}#entryGate .entry-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}#entryGate .entry-actions button{margin:0;padding:10px 8px}#entryGate #entryAuthStatus[data-error=true]{color:var(--acc)}#entryGate .entry-help{display:flex;flex-flow:row wrap;justify-content:center;gap:4px}#entryGate .entry-help button{font-size:.92em;min-height:44px;background:transparent;color:var(--pri);border:none;margin:0;padding:6px 9px;text-decoration:underline}#entryGate #entryAuthStatus:empty{display:none}#entryGate #entryGoogle{display:block;width:100%;margin:12px auto}#entryGate a{padding:10px 6px;font-size:.88rem;margin:0 3px;border:0;background:none;text-decoration:underline}');
}
function recoveryForm(client){
 root.dataset.coachEntry='login';
 $('entryGate')?.classList.remove('access-screen');
 const gate=$('entryGate'),form=el('form'),title=el('h1','Nouveau mot de passe');
 form.className='entry-auth';
 const fields=['Nouveau mot de passe','Confirmer le mot de passe'].map((prompt,i)=>{
  const label=el('label',prompt),field=el('input');field.type='password';field.id=i?'entryRepeat':'entryNew';
  field.minLength=8;field.maxLength=1024;field.autocomplete='new-password';field.required=true;label.htmlFor=field.id;
  form.append(label,field);return field;
 });
 const save=el('button','Enregistrer'),back=el('a','Retour à la connexion'),status=el('p');
 save.id='entrySave';save.type='submit';back.href='./';status.id='entryAuthStatus';status.setAttribute('role','status');
 form.append(save,status);gate.replaceChildren(entryStyle(),languagePicker(),title,el('p','Choisis au moins 8 caractères.'),form,back);
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  if(fields[0].value!==fields[1].value){setAuthStatus('Les mots de passe diffèrent.',true);return;}
  setBusy(true);setAuthStatus('Enregistrement…');
  try{await client.updatePassword(fields[0].value);showAuth(client,'Mot de passe modifié. Tu peux te reconnecter.');}
  catch(err){setAuthStatus(err.status===401?'Le lien a expiré. Demande un nouveau lien.':authMessage(err,'signup'),true);}
  finally{setBusy(false);}
 };
 fields[0].focus();
}
function showAuth(client,message=''){
 root.dataset.coachEntry='login';
 const gate=$('entryGate');if(!gate)return;
 gate.replaceChildren();
 const style=entryStyle();
 const img=el('img');img.src='knights.svg';img.alt='';img.width=54;img.height=54;
 const title=el('h1','Chess Coach'),intro=el('p','Retrouve tes cours et tes parties.');
 const brand=el('div',undefined,'entry-brand'),copy=el('div');
 copy.append(title,intro);brand.append(img,copy);
 const modes=el('div',undefined,'entry-modes');
 modes.setAttribute('role','group');modes.setAttribute('aria-label','Accès à Chess Coach');
 const login=el('button','Connexion'),create=el('button','Créer un compte');
 login.id='entryModeLogin';create.id='entryModeNew';login.type=create.type='button';
 modes.append(login,create);
 const panel=el('div',undefined,'entry-panel');
 const form=document.createElement('form');form.className='entry-auth';
 const emailLabel=el('label','Adresse e-mail');emailLabel.htmlFor='entryEmail';
 const email=document.createElement('input');email.id='entryEmail';email.type='email';email.autocomplete='username';email.inputMode='email';email.required=true;email.maxLength=320;email.placeholder='ton@email.fr';
 const passLabel=el('label','Mot de passe');passLabel.htmlFor='entryPassword';
 const password=document.createElement('input');password.id='entryPassword';password.type='password';password.autocomplete='current-password';password.required=true;password.maxLength=1024;password.placeholder='8 caractères minimum pour un compte';
 const field=el('div',undefined,'entry-secret'),eye=el('button','Voir');
 eye.id='entryShow';eye.type='button';eye.setAttribute('aria-controls',password.id);
 eye.setAttribute('aria-label','Afficher le mot de passe');eye.setAttribute('aria-pressed','false');
 eye.onclick=()=>{
  const visible=password.type==='password';password.type=visible?'text':'password';
  eye.textContent=visible?'Masquer':'Voir';eye.setAttribute('aria-pressed',String(visible));
  eye.setAttribute('aria-label',visible?'Masquer le mot de passe':'Afficher le mot de passe');
 };
 field.append(password,eye);
 const actions=el('div',undefined,'entry-actions');
 const signIn=el('button','Me connecter');signIn.id='entrySignIn';signIn.type='submit';
 const signUp=el('button','Créer mon compte');signUp.id='entrySignUp';signUp.type='button';
 actions.append(signIn,signUp);
 const status=el('p',message);status.id='entryAuthStatus';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const google=el('button','Continuer avec Google');google.id='entryGoogle';google.type='button';google.setAttribute('aria-label','Continuer avec Google');
 const privacy=el('a','Confidentialité');privacy.href='confidentialite.html';
 const update=el('a','Vérifier la mise à jour');update.href='mise-a-jour.html?v=21.0.0';
 let mode='signin';
 function selectMode(next){
  const signup=next==='signup';mode=next;
  login.setAttribute('aria-pressed',String(!signup));create.setAttribute('aria-pressed',String(signup));
  password.autocomplete=signup?'new-password':'current-password';
  password.placeholder=signup?'8 caractères minimum':'Ton mot de passe';
  password.minLength=signup?8:1;
  if(password.type==='text')eye.onclick();
  signUp.hidden=!signup;signIn.hidden=signup;
  signUp.type=signup?'submit':'button';signIn.type=signup?'button':'submit';
  intro.textContent=signup?'Crée ton espace d’entraînement.':'Retrouve tes cours et tes parties.';
  forgot.hidden=signup;
 }
 login.onclick=()=>{if(mode!=='signin'&&!busy){selectMode('signin');setAuthStatus('');}};
 create.onclick=()=>{if(mode!=='signup'&&!busy){selectMode('signup');setAuthStatus('');}};
 form.append(emailLabel,email,passLabel,field,actions);
 form.addEventListener('submit',e=>{e.preventDefault();authenticate(mode,()=>selectMode('signin'));});
 google.onclick=async()=>{
  if(busy)return;setBusy(true);setAuthStatus('Ouverture de Google…');
  try{const hash=location.hash,allowed=/^#(home(?:\/(?:week|dashboard))?|train|open|puz|end|ana|academy|coach(?:\/(?:strategy|report|lab|prof))?|progress(?:\/(?:games|goals|awards|path))?|account)$/.test(hash)?hash:'#home';flowStorage?.setItem('coach_login_entry_v1','1');flowStorage?.setItem('coach_login_return_v1',allowed);const target=await client.startGoogle(new URL('amis.html',location.href).href);location.assign(target);}
  catch(e){setAuthStatus(authMessage(e,'signin'),true);setBusy(false);}
 };
 const help=el('div',undefined,'entry-help'),forgot=el('button','Mot de passe oublié ?'),again=el('button','Renvoyer la confirmation');
 forgot.id='entryRecover';again.id='entryResend';forgot.type=again.type='button';
 forgot.onclick=()=>helpEmail('recover');again.onclick=()=>helpEmail('resend');help.append(forgot,again);
 const divider=el('p','ou par e-mail','entry-divider'),links=el('div',undefined,'entry-links');
 links.append(privacy,update);
 // Les deux modes utilisent le même formulaire et les mêmes contrôles de validation.
 selectMode('signin');
 panel.append(tryNow(),modes,google,divider,form,status,help,links);
 gate.classList.add('access-screen');
 panel.insertBefore?.(languagePicker(),panel.firstChild);
 gate.append(style,brand,panel);
}
async function authenticate(mode,afterSignup){
 if(busy||!authClient)return;
 const email=$('entryEmail'),password=$('entryPassword');
 if(!email.reportValidity()||!password.reportValidity())return;
 setBusy(true);setAuthStatus(mode==='signup'?'Création du compte…':'Connexion…');
 try{
  if(mode==='signup'){
   const result=await authClient.signUp(email.value,password.value);
   if(result.confirmationRequired){afterSignup?.();setAuthStatus('Compte créé. Confirme ton adresse e-mail depuis le message reçu, puis connecte-toi ici.');password.value='';password.autocomplete='current-password';return;}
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
 globalThis.chessArenaRpc=body=>client.rpc('arena',{p_body:body});
 globalThis.chessCoachLocalId=client.localPlayerId?.()||null;
 window.addEventListener('storage',e=>{if(e.key===client.sessionKey&&!client.sameLogin(e.newValue))location.reload();});
 if(globalThis.CHESS_COACH_PRIVATE_BACKUPS===true)globalThis.privateBackupRpc=args=>client.rpc('backup',args);
 const script=document.createElement('script');script.src='app.js?v=21.0.0';script.onerror=()=>{started=false;failure('Impossible de charger l’entraînement. Réessaie.');};
 script.onload=()=>{const ai=document.createElement('script');ai.src='coach-ai.js?v=21.0.0';ai.onerror=()=>console.warn('Coach IA indisponible.');document.body.append(ai);};
 document.body.append(script);
}
async function check(){
 if(checking||started)return;checking=true;
 try{
  const c=globalThis.CoachSocial?.createClient(globalThis.COACH_SOCIAL_CONFIG,{storage:persistentStorage,flowStorage});
  if(!c){failure('La connexion à Chess Coach est indisponible. Réessaie.');return;}
  authClient=c;
  if(pending){
   const ret=pending;pending=null;
   if(ret.message){showAuth(c,ret.message);return;}
   try{await c.finishRecovery(ret.code);recoveryForm(c);}
   catch{showAuth(c,'Lien indisponible. Pour réinitialiser ton mot de passe, ouvre le dernier lien dans le navigateur qui l’a demandé. Tu peux aussi demander un nouveau lien.');}
   return;
  }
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