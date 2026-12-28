/* Coach d'échecs — écran d'entrée. L'authentification protège les données en ligne
   côté Supabase ; les ressources statiques restent publiquement accessibles. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
let storage;try{storage=sessionStorage;}catch{}
const root=document.documentElement;
const entryKey='coach_login_entry_v1',returnKey='coach_login_return_v1';
let started=false,checking=false;
function goLogin(){
 try{storage?.setItem(entryKey,'1');const hash=location.hash;storage?.setItem(returnKey,/^#(home(?:\/(?:week|dashboard))?|train|open|puz|end|ana|academy|coach(?:\/(?:strategy|report))?|progress(?:\/(?:games|goals|awards|path))?|account)$/.test(hash)?hash:'#home');}catch{}
 location.replace('amis.html?entry=1');
}
function failure(message){delete root.dataset.coachEntry;$('entryMessage').textContent=message;$('entryRetry').classList.remove('hide');}
function launch(client){
 if(started)return;started=true;root.dataset.coachEntry='ready';
 if(globalThis.CHESS_COACH_PRIVATE_BACKUPS===true)globalThis.privateBackupRpc=args=>client.rpc('backup',args);
 const script=document.createElement('script');script.src='app.js';script.onerror=()=>{started=false;failure("Impossible de charger l’entraînement. Réessaie.");};
 script.onload=()=>{const ai=document.createElement('script');ai.src='coach-ai.js';ai.onerror=()=>console.warn('Coach IA indisponible.');document.body.append(ai);};
 document.body.append(script);
}
async function check(){
 if(checking||started)return;checking=true;
 $('entryRetry').classList.add('hide');
 try{
  const c=globalThis.CoachSocial?.createClient(globalThis.COACH_SOCIAL_CONFIG,{storage});
  if(!c||!c.hasSession()){goLogin();return;}
  if(navigator.onLine===false){
   if(c.hasVerifiedSession()){launch(c);return;}
   failure("Connecte-toi à Internet pour vérifier ton compte.");return;
  }
  try{
   const data=await c.rpc('snapshot');
   if(!data?.profile){goLogin();return;}
   c.markVerified();launch(c);
  }catch(e){
   if(!c.hasSession()){goLogin();return;}
   failure("La vérification de ton compte a échoué. Vérifie ta connexion puis réessaie.");
  }
 }catch{failure("La connexion à Coach d’échecs est indisponible. Réessaie.");}
 finally{checking=false;}
}
$('entryRetry').onclick=check;
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
check();
})();
