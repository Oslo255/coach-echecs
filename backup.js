/* Aucune copie en ligne sans action explicite. L’activation est limitée à la page ouverte. */
(function(root){
'use strict';
function controller({rpc,readLocal,owner,notify,delay=1800}){
 let info=null,active=false,busy=false,dirty=false,timer=null,localOwner=null,needsProfile=false;
 const state=()=>({info,active,busy,dirty,needsProfile});
 function stop(){
  clearTimeout(timer);active=false;dirty=false;localOwner=null;
 }
 function changed(){
  if(!active)return;
  dirty=true;clearTimeout(timer);notify(state(),'Modifications en attente…');
  timer=setTimeout(()=>{if(active&&dirty&&!busy)request('write');},delay);
 }
 async function run(action){
  if(busy)return;
  if(action==='stop'){stop();return;}
  if(action!=='info'&&!info)return;
  if(action==='write'&&!active)return;
  if(action!=='write')stop();
  busy=true;
  notify(state(),'Vérification en cours…');
  try{
   const args={p_action:action,p_expected:info?.revision||null};
   if(action==='write'){
    if(owner()!==localOwner)throw Error('profile');
    dirty=false;
    const payload=readLocal();
    if(new Blob([JSON.stringify(payload)]).size>5000000)throw Error('size');
    args.p_payload=payload;
   }
   const result=await rpc(args);
   if(result?.conflict)throw Error('conflict');
   if(action==='read'){
    if(!result?.payload)throw Error('invalid');
    return result.payload;
   }
   if(!result?.nickname||!Object.hasOwn(result,'revision')||(action==='write'&&!result.revision))throw Error('unavailable');
   info=result;needsProfile=false;
   if(active&&dirty)changed();
  }catch(err){
   stop();info=null;
   needsProfile=err?.code==='missing_profile';
   if(needsProfile)return 'Choisis d’abord un pseudo dans Mes amis, puis reviens ici pour activer ta copie privée.';
   const messages={
    conflict:'Un autre appareil a modifié la copie. Vérifie la dernière version avant de continuer.',
    profile:'Le profil local a changé. Sauvegarde automatique suspendue.',
    size:'La copie dépasse 5 Mo. Utilise le transfert par fichier.',
    invalid:'Copie illisible. Ta progression locale est conservée.'
   };
   return messages[err?.message]||'Sauvegarde en ligne indisponible. Tu peux transférer un fichier.';
  }finally{busy=false;}
 }
 async function request(action){
  if(busy)return;
  if(action==='start'){
   if(!info)return;
   localOwner=owner();active=true;action='write';
  }
  const value=await run(action);
  const message=typeof value==='string'?value:action==='delete'?'Copie en ligne supprimée.':action==='stop'?'Sauvegarde automatique désactivée.':'';
  notify(state(),message);
  return action==='read'&&value&&typeof value==='object'?value:null;
 }
 function flush(){if(active&&dirty&&!busy){clearTimeout(timer);return request('write');}}
 return {request,changed,stop,state,flush};
}
if(typeof module==='object'&&module.exports)module.exports=controller;
else root.ChessCoachBackup=controller;
})(globalThis);
