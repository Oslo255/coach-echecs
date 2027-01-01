/* Entrée indépendante de la partie. Le contrôle porte sur les ressources
   effectivement servies par ce navigateur, y compris son ancien cache. */
(function(){
'use strict';
const byId=id=>document.getElementById(id);
const panel=byId('check'),action=byId('action'),open=byId('open');
const root=new URL('./',location.href).href,workerURL=new URL('sw.js',root).href;
const discover=location.hash==='#decouverte';
const grades=location.hash==='#progress';
const prof=location.hash==='#coach/prof';
const academy=location.hash==='#academy';
const analysis=location.hash==='#ana';
const home=!analysis&&location.hash!=='#open';
const release='21.0.0',entry='./?v='+release;
open.href=entry+(grades?'#progress':prof?'#coach/prof':academy?'#academy':analysis?'#ana':home?'#home':'#open');
if(discover)open.href='jouer.html?v='+release;
let checking=false,requested=false;

// L'exemple du cavalier est accessible avant la connexion et ne lit aucune partie du compte.
const V=globalThis.ChessVoice,listen=byId('demoVoice');
if(listen&&typeof Audio==='function'){
 const status=byId('demoStatus');
 let clip=null;
 function stopClip(){
  if(clip){clip.pause();clip=null;}
  listen.textContent='Écouter l’enregistrement';status.textContent='';
 }
 function recording(){
  if(globalThis.CoachLang?.lang&&globalThis.CoachLang.lang!=='fr'){
   listen.textContent='Écouter l’exemple';status.textContent='Lecture vocale indisponible.';return;
  }
  stopClip();
  status.textContent='La lecture des coups est indisponible ici. Tu peux écouter cet exemple enregistré.';
  listen.onclick=()=>{
   if(clip)return stopClip();
   const track=clip=new Audio('./voix-fr/cavalier.mp3');
   listen.textContent='Arrêter la voix';status.textContent='Exemple enregistré · Cavalier en f3';
   track.onended=()=>{if(track===clip)stopClip();};
   track.play().catch(()=>{
    if(track!==clip)return;
    stopClip();status.textContent='Impossible de lire l’enregistrement. Vérifie ta connexion et réessaie.';
   });
  };
 }
 listen.hidden=false;
 const demo=V?.available(globalThis)&&V.player(globalThis,()=>'calm',s=>{
  if(s.message)return recording();
  listen.textContent=s.playing?'Arrêter la voix':'Écouter l’exemple';
  status.textContent=s.line?(s.local?'Voix intégrée · ':'')+s.line:'';
 });
 const playDemo=()=>{
  if(demo.active())return demo.stop();
  const intro=V.announce({piece:'n',color:'w',from:'g1',to:'f3'});
  demo.start(intro+' Il attaque le pion e5 et libère la case g1 pour le petit roque. Il contrôle aussi d4.');
 };
 if(demo)listen.onclick=playDemo;else recording();
 const silence=()=>{if(demo&&demo.active())demo.stop();if(clip)stopClip();};
 window.addEventListener('pagehide',silence);
 window.addEventListener('coachlanguagechanging',silence);
 window.addEventListener('coachlanguagechange',()=>{
  status.textContent='';
  if(demo){listen.onclick=playDemo;listen.textContent='Écouter l’exemple';}
  else if(globalThis.CoachLang.lang==='fr')recording();
  else{listen.onclick=null;listen.textContent='Lecture vocale indisponible.';}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();});
}

function show(state,label,title,message,button,handle){
 panel.dataset.state=state;
 byId('status').textContent=label;
 byId('title').textContent=title;
 byId('message').textContent=message;
 action.hidden=!button;
 action.textContent=button||'';
 action.onclick=handle||null;
 open.textContent=discover?'Essayer sans compte':state==='waiting'?'Plus tard, ouvrir Chess Coach':grades?'Voir mes notes':prof?'Ouvrir mon cours particulier':analysis?'Ouvrir l’analyse':home?'Ouvrir Chess Coach':'Ouvrir mon échiquier';
}
function retry(){
 show('retry','Vérification incomplète','Réessaie dans un instant',
  'Vérifie ta connexion. Si une mise à jour est déjà en cours, laisse-la se terminer.',
  'Vérifier à nouveau',check);
}
function available(){
 if(discover)return show('ready','À jour','Chess Coach '+release+' est prêt','Premiers pas · Séance express · Défi du jour');
 if(grades)return show('ready','À jour','Chess Coach '+release+' est prêt',
  'Dans Progrès, touche une note sur 10 pour travailler avec le prof. Si une nouvelle partie apparaît, touche Analyser pour y retrouver tes erreurs.');
 if(analysis)return show('ready','À jour','Chess Coach '+release+' est prêt',
  'Dans Analyse, joue ou sélectionne un coup et touche « Écouter ce coup ». Pour suivre tous les coups, choisis « Partie commentée ».');
 if(home)return show('ready','À jour','Chess Coach '+release+' est prêt',
  prof?'Touche « Écouter le prof » pour entendre une explication. Dans Voix, tu peux activer la lecture automatique et choisir sa vitesse.':'Retrouve tes quatre notes sur 10 dans Progrès. Avec ton pseudo Chess.com, tes parties sont recherchées à chaque retour.');
 show('ready','Disponible ici','Les explications sont prêtes',
  'Dans « Mon ouverture », touche « Pourquoi ce coup ? » sous l’échiquier. Alterne entre « Avant » et « Après » pour voir ce qui change.');
}

async function hasGuide(signal){
 // La page principale est servie par le cache actif tant qu’il contrôle cet onglet.
 const read=async file=>{
  const r=await fetch(new URL(file,root).href,{cache:'no-store',credentials:'omit',mode:'same-origin',signal});
  if(!r.ok||r.redirected)throw Error('Ressource indisponible');
  return r.text();
 };
 const html=await read(entry);
 if(!html.includes('name="chess-coach-version" content="'+release+'"')||!html.includes('id="homeDuel"'))return false;
 if(!['playerGrades','gradeAnalyze','gradeSyncStatus','gradeLesson','gradeStart','profReplay','profFind'].every(id=>html.includes('id="'+id+'"')))return false;
 if(!['anaTalkListen','coachTalkListen','anaTalkGame'].every(id=>html.includes('id="'+id+'"'))||!html.includes('voice-coach.js?v='+release+'"'))return false;
 if(!html.includes('id="fiveHome"')||!html.includes('dialogue.js?v='+release))return false;
 if(!html.includes('i18n.js?v='+release)||!html.includes('data-language-slot="account"'))return false;
 if(!html.includes('id="profRoom"')||!html.includes('id="homeProf"')||!['professor.js','professor-view.js','professor.css'].every(p=>html.includes(p+'?v='+release+'"')))return false;
 if(!html.includes('id="labHub"')||!html.includes('id="arenaShow"')||!['arena.js','training-view.js','training-lab.js','training-lab.css'].every(p=>html.includes(p+'?v='+release+'"')))return false;
 if(!html.includes('id="homeResume"')||!html.includes('id="thumbMenu"')||!html.includes('id="workMeter"'))return false;
 if(!html.includes('id="trainResume"')||!html.includes('id="homeAnalyse"')||!html.includes('id="acScene"')||!html.includes('src="academy-deep.js?v='+release+'"'))return false;
 if(!html.includes('id="uiSearch"')||!html.includes('href="navigation.css?v='+release+'"'))return false;
 if(!html.includes('id="anaWhatIf"')||!html.includes('id="ogWhyDiagram"')||!html.includes('src="move-guide.js"'))return false;
 const [guide,auth,prof,screen,style,app,core,css,voice]=await Promise.all([read('move-guide.js'),read('auth-gate.js?v='+release),
  read('professor.js?v='+release),read('professor-view.js?v='+release),read('professor.css?v='+release),
  read('app.js?v='+release),read('core.js?v='+release),read('navigation.css?v='+release),read('voice-coach.js?v='+release)]);
 if(!voice.includes('function readGame(')||!voice.includes('function spoken(')||!app.includes('ChessVoice.mount(')||!css.includes('.talk-panel'))return false;
 if(!app.includes('function checkRecentGames(')||!core.includes('function playerGrades(')||!css.includes('#gradeRows'))return false;
 if(!prof.includes('createProfessor=')||!screen.includes('createProfessorView=')||!style.includes('#profRoom'))return false;
 if(!app.includes('function renderGradeLesson(')||!core.includes('function skillAt(')||!css.includes('#gradeLesson'))return false;
 if(!prof.includes('function gradePlan(')||!screen.includes('function showLine(')||!style.includes('#profReplay'))return false;
 return guide.includes('function explainMistake(')&&auth.includes('entryModeNew')&&auth.includes('entryRecover')&&auth.includes('entryResend');
}
const ours=r=>r?.scope===root&&(!r.active||r.active.scriptURL===workerURL);
function offer(reg){
 const waiting=reg.waiting;
 if(!ours(reg)||waiting?.scriptURL!==workerURL||waiting.state!=='installed')return retry();
 show('waiting','Mise à jour disponible','Installer la nouvelle interface',
  'Termine ta partie ou ton exercice et ferme les autres onglets Chess Coach avant d’installer la mise à jour.',
  'Installer la mise à jour',()=>{
   if(checking)return;
   if(!ours(reg)||reg.waiting!==waiting||waiting.state!=='installed')return check();
   requested=true;
   // Même protocole que le bandeau du jeu. Aucun rechargement d’un autre onglet.
   try{waiting.postMessage({type:'UPDATE_NOW'});}catch{requested=false;return retry();}
   check();
  });
}

async function verify(signal){
 const sw=navigator.serviceWorker;
 const reg=sw?.getRegistration?await sw.getRegistration(root):undefined;
 if(signal.aborted)return;
 if(reg&&!ours(reg))return retry();
 if(!reg&&sw?.controller)return retry();
 if(!reg){
  const ready=await hasGuide(signal);
  if(!signal.aborted)ready?available():retry();
  return;
 }
 if(!requested&&reg.active?.state==='activated'&&sw.controller===reg.active){
  if(await hasGuide(signal)){if(!signal.aborted)available();return;}
  if(signal.aborted)return;
  if(!reg.installing&&!reg.waiting)await reg.update();
 }
 if(signal.aborted)return;
 if(reg.installing||requested||reg.active?.state==='activating'){
  show('checking','Mise à jour',requested?'Installation en cours…':'Préparation en cours…',
    'Garde cette page ouverte quelques instants.');
  while(!signal.aborted&&(reg.installing||reg.active?.state==='activating'||(requested&&reg.waiting))){
   await new Promise(resolve=>setTimeout(resolve,200));
  }
 }
 if(signal.aborted)return;
 if(reg.waiting)return offer(reg);
 if(!reg.active||reg.active.scriptURL!==workerURL||reg.active.state!=='activated')return retry();
 if(sw.controller!==reg.active){
  show('reload','Vérification','Rouvre cette page',
    'Recharge uniquement cette page pour vérifier la version utilisée dans ce navigateur.',
    'Recharger cette page',()=>location.reload());
  return;
 }
 if(await hasGuide(signal)){if(!signal.aborted)available();return;}
 if(!signal.aborted)retry();
}
async function check(){
 if(checking)return;
 checking=true;
 const ctl=new AbortController();
 const stop=setTimeout(()=>ctl.abort(),30000);
 show('checking','Mise à jour',requested?'Installation en cours…':'Vérification en cours…',
  'Garde cette page ouverte quelques instants.');
 try{
  await Promise.race([verify(ctl.signal),new Promise((resolve,reject)=>{
   ctl.signal.addEventListener('abort',()=>reject(Error('Délai dépassé')),{once:true});
  })]);
 }catch{retry();}
 finally{clearTimeout(stop);requested=false;checking=false;}
}
window.addEventListener('pageshow',event=>{if(event.persisted)check();});
check();
})();
