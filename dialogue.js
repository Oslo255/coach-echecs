/* Une question à la fois. Seul le navigateur reçoit l'audio. */
(function(host){
'use strict';
let live=null,accepted=false;
const t=s=>host.CoachLang?.t(s)??s;
const supported=()=>!host.document.body?.hasAttribute('data-offline-app')&&(host.SpeechRecognition||host.webkitSpeechRecognition);
function cancel(){
 if(live)live.end('',true);
}
function bind(button,status,answer,quiet,field){
 const Speech=supported(),doc=host.document;
 button.type='button';
 if(!Speech){button.hidden=true;return;}
 button.hidden=false;
 const update=(text,on=false)=>{
  button.textContent=on?'Arrêter':'Parler au coach';
  button.setAttribute('aria-pressed',String(on));status.textContent=text;
 };
 button.onclick=()=>{
  if(live?.button===button)return cancel();
  cancel();
  if(!accepted){
   if(!host.confirm(t('Le navigateur peut transmettre ta voix à son service de dictée. Activer le micro pour une question ?')))return;
   accepted=true;
  }
  quiet?.();
  let rec,timer;
  const job={button,end(message,abort=false){
   if(live!==job)return;
   live=null;clearTimeout(timer);
   if(rec){
    rec.onresult=rec.onend=rec.onerror=null;
    try{if(abort)rec.abort();else rec.stop();}catch{}
   }
   update(message);
  }};
  live=job;
  const unavailable='Dictée indisponible. Utilise le clavier ou les boutons.';
  try{
   rec=new Speech();rec.lang=host.CoachLang?.locale||'fr-FR';
   rec.continuous=false;rec.interimResults=false;rec.maxAlternatives=1;
   rec.onresult=event=>{
    if(live!==job)return;
    const q=String(event.results?.[event.resultIndex||0]?.[0]?.transcript||'').trim().slice(0,180);
    if(!q||!button.isConnected||doc.hidden){job.end('Réessaie.');return;}
    job.end('');
    const heard=doc.createElement('span');heard.translate=false;heard.dir='auto';heard.textContent=q;status.append(heard);
    Promise.resolve().then(()=>answer(q)).catch(()=>update('Réessaie.'));
   };
   rec.onerror=()=>job.end(unavailable,true);
   rec.onend=()=>job.end('Réessaie.');
   update('Je t’écoute…',true);
   timer=setTimeout(()=>job.end('Réessaie.',true),18000);
   rec.start();
  }catch{job.end(unavailable,true);}
 };
}
function attach(container,answer,quiet,field){
 if(!supported())return;
 const b=document.createElement('button'),status=document.createElement('span');
 b.className='btn sec sm cc-mic';b.textContent='Parler au coach';
 status.className='small mut cc-heard';status.setAttribute('role','status');
 container.append(b,status);bind(b,status,answer,quiet,field);
}
host.addEventListener('coachlanguagechanging',cancel);
host.addEventListener('pagehide',cancel);
host.addEventListener('hashchange',cancel);
host.document.addEventListener('visibilitychange',()=>{if(host.document.hidden)cancel();});
host.CoachDialogue={bind,attach,cancel,supported};
})(globalThis);
