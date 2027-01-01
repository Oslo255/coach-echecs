/* Suivi local pour un enseignant. Aucun carnet d'adresses, pas de publication de résultats. */
(function(host){
'use strict';
const Path=host.CoachPath;
const rosterLimit=60;
function mount({$,local,owner,profile,showGen,Chess,lessons}){
 const key=()=>JSON.stringify(['coach_class_v1',owner,profile()]);
 function read(){
  try{
   const cached=JSON.parse(local.getItem(key()));
   return Array.isArray(cached)?cached.filter(x=>x&&typeof x.name==='string'&&Array.isArray(x.rows)).slice(0,rosterLimit):[];
  }catch{return [];}
 }
 function show(){
  const pupils=read(),start=key();
  showGen('Mon club','<div class="new-panel">'+
   '<p class="small mut">Utilise des pseudonymes. Le suivi reste sur cet appareil.</p>'+
   '<fieldset><legend>1 · Mes élèves</legend><label>Pseudo<input type="text" id="clAlias" maxlength="24" autocomplete="off"></label>'+
   '<button class="btn sec" id="clAdd">Ajouter</button><select id="clPupil" aria-label="Mes élèves"></select></fieldset>'+
   '<fieldset><legend>2 · Donner un exercice</legend><select aria-label="Cours" id="clLesson"></select>'+
   '<button class="btn" id="clShare">Partager le défi</button><input id="clUrl" readonly dir="ltr" hidden translate="no"></fieldset>'+
   '<fieldset><legend>3 · Suivi des élèves</legend>'+
   '<p class="small mut">Demande le code obtenu à la fin du défi. Sélectionne l’élève et colle le code.</p>'+
   '<label>Code de résultat<input id="clCode" type="text" maxlength="110" dir="ltr" autocomplete="off" translate="no"></label>'+
   '<button class="btn sec" id="clCheck">Enregistrer</button>'+
   '<p role="status" id="clStatus"></p><div id="clRows"></div>'+
   '<button class="text-action" id="clRemove">Retirer cet élève</button></fieldset></div>');
  const selected=$('clPupil'),exercise=$('clLesson'),status=$('clStatus');
  function option(label,id){const el=new Option(label,id);return el;}
  lessons.forEach(l=>exercise.add(option(l.title,l.id)));
  function display(){
   const pupil=pupils[+selected.value];
   $('clRows').replaceChildren();selected.hidden=$('clRemove').hidden=$('clCheck').disabled=!pupil;
   if(!pupil)return;
   const byLesson=new Set();
   for(const row of pupil.rows.slice().reverse()){
    const item=lessons.find(l=>l.id===row?.id);
    if(!item||byLesson.has(item.id)||!Number.isFinite(row.at))continue;
    byLesson.add(item.id);
    const el=document.createElement('p'),label=document.createElement('b'),date=document.createElement('small');
    label.textContent=item.title;date.className='mut';date.textContent=new Date(row.at).toLocaleDateString(host.CoachLang?.locale||'fr');
    el.append(label,document.createElement('br'),date,' · ',row.help?'Avec aide':'Sans aide');
    $('clRows').append(el);
   }
   $('clRows').prepend(document.createTextNode(byLesson.size+' / '+lessons.length));
  }
  function options(n){
   selected.replaceChildren();
   pupils.forEach((p,i)=>{const o=option(p.name,String(i));o.translate=false;selected.add(o);});
   selected.selectedIndex=n;display();
  }
  function save(list){
   try{
    if(start!==key())throw Error();
    local.setItem(start,JSON.stringify(list));pupils.splice(0,pupils.length,...list);return true;
   }catch{status.textContent='Enregistrement impossible sur cet appareil.';return false;}
  }
  options(0);
  selected.onchange=()=>{status.textContent='';display();};
  $('clAdd').onclick=()=>{
   const value=$('clAlias').value.trim().normalize('NFC');
   if(!value||pupils.length>=rosterLimit||pupils.some(p=>p.name.toLowerCase()===value.toLowerCase())){
    $('clAlias').focus();status.textContent='Choisis un pseudo unique (60 élèves maximum).';return;
   }
   if(save([...pupils,{name:value,rows:[]}])){
    $('clAlias').value='';options(pupils.length-1);status.textContent='Enregistré.';
   }
  };
  $('clShare').onclick=async()=>{
   const url=Path.challenge(location.href,exercise.value,lessons);
   const input=$('clUrl');input.value=url;input.hidden=false;
   if(navigator.share){try{await navigator.share({title:'Chess Coach',url});return;}catch(e){if(e.name==='AbortError')return;}}
   try{await navigator.clipboard.writeText(url);status.textContent='Copié !';}catch{input.select();status.textContent='Copie ce texte.';}
  };
  exercise.onchange=()=>{$('clUrl').hidden=true;};
  $('clCheck').onclick=()=>{
   const n=selected.selectedIndex,pupil=pupils[n],record=Path.verify($('clCode').value,lessons,Chess);
   if(!pupil||!record){status.textContent='Code invalide.';return;}
   const next=pupils.slice();
   next[n]={name:pupil.name,rows:[...pupil.rows.filter(r=>r.id!==record.id),{id:record.id,at:Date.now(),help:record.help}]};
   if(save(next)){$('clCode').value='';status.textContent='Enregistré.';display();}
  };
  $('clRemove').onclick=()=>{
   const n=selected.selectedIndex;
   if(n<0||!confirm(host.CoachLang.t('Supprimer cet élève et son historique local ?')))return;
   if(save(pupils.filter((_,i)=>i!==n))){options(0);status.textContent='';}
  };
 }
 $('clubSettings').onclick=show;
}
// Le style pilote les coups candidats de Stockfish. Le niveau proposé évolue
// uniquement à partir des parties terminées du joueur contre ce style.
function rivals({$,skill,history,describe}){
 const picks=$('botPicks');if(!picks)return;
 const records=[
  ['auto','Noa','Adapté à mon niveau'],
  ['attack','Nora','Attaque'],
  ['defense','Eli','Défense'],
  ['plan','Sami','Stratégie']
 ];
 const list=[];
 function highlight(){
  for(const [b,key]of list)b.setAttribute('aria-pressed',String($('vsStyle').value===key));
 }
 for(const [style,name,label]of records){
  const b=document.createElement('button'),title=document.createElement('strong'),tag=document.createElement('span');
  b.type='button';b.className='btn sec';b.dataset.rival=style;
  title.textContent=name;title.translate=false;tag.textContent=label;b.append(title,document.createElement('br'),tag);
  b.onclick=()=>{
   $('vsStyle').value=style;$('vsDifficulty').value=String(Path.botLevel(skill,history,style));describe();highlight();
  };
  list.push([b,style]);picks.append(b);
 }
 $('vsStyle').addEventListener('change',highlight);highlight();
}
host.CoachClub={mount,rivals};
})(globalThis);
