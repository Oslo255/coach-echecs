/* Cette page ne charge pas le client d'authentification, les comptes ou les sauvegardes. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),P=CoachPath,A=CoachAcademy,V=ChessVoice;
const params=new URL(location.href).searchParams;
const byId=id=>A.lessons.find(l=>l.id===id);
const assigned=byId(params.get('defi'));
const modeIds=['first','timer','challenge','kids'];
const focus=P.categories.includes(params.get('theme'))?params.get('theme'):'';
const level=[1,2,3].includes(+params.get('niveau'))?+params.get('niveau'):3;
const pieces={p:'pion',n:'cavalier',q:'dame',b:'fou',r:'tour',k:'roi'};
const t=s=>CoachLang.t(s);
const speak=V.available(window)?V.player(window,()=>'calm',state=>{
 $('listen').textContent=state.playing?'Arrêter la voix':'Écouter';
 if(state.message)$('voiceInfo').textContent=state.message;
}):null;
$('listen').hidden=!speak;
let mode,lesson,queue,index,ply,selected,choices,board,turned,marked,waiting,completed,locked=false,points=0,help=0,played=[],round=0;
let remaining=300000,running=false,started=0,finished=false;
const guided=()=>mode==='first'||mode==='kids';
const current=()=>lesson.study.line[ply];
const prompt=()=>lesson.study.prompts[ply/2];
const key=()=>mode==='kids'?'cc_junior_1':'cc_first_1';
function medals(){
 try{const a=JSON.parse(localStorage.getItem(key()));return new Set(Array.isArray(a)?a.filter(id=>P.first.includes(id)):[]);}catch{return new Set();}
}
function progress(){
 const stars=medals();
 $('progress').textContent=mode==='kids'?'★ '+stars.size+' / '+P.first.length:guided()?(index+1)+' / '+queue.length:mode==='timer'?'★ '+points:(completed?'2':String(1+ply/2))+' / 2';
 if(mode!=='timer')$('meter').textContent=mode==='kids'?'★'.repeat(Math.floor(stars.size/4)):(guided()?'':lesson.study.ref);
}
function tick(){
 if(mode!=='timer')return;
 const left=Math.max(0,remaining-(running?performance.now()-started:0)),seconds=Math.ceil(left/1000);
 $('meter').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 if(left===0&&!finished)endTimer();
}
function pause(){
 if(!running)return;
 remaining=Math.max(0,remaining-performance.now()+started);running=false;
 $('pause').textContent='Reprendre';$('board').inert=true;document.querySelector('.guide').inert=true;
 $('promote').hidden=true;speak?.stop();CoachDialogue.cancel();
 tick();
}
function resume(){
 if(finished||running)return;
 running=true;started=performance.now();$('pause').textContent='Pause';
 $('board').inert=false;document.querySelector('.guide').inert=false;tick();
}
function startMode(next,task){
 speak?.stop();CoachDialogue.cancel();round++;waiting=null;
 mode=next;document.body.dataset.mode=mode;$('speak').hidden=mode==='kids'||!CoachDialogue.supported();points=0;remaining=300000;running=finished=false;
 $('pause').hidden=mode!=='timer';$('board').inert=false;document.querySelector('.guide').inert=false;
 for(const b of document.querySelectorAll('#modes button'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 queue=guided()?P.first.map(byId):P.playlist(A.lessons,mode==='timer'?focus:'',P.day(),mode==='timer'?level:2);
 if(task)queue=[task,...queue.filter(l=>l.id!==task.id)];
 const saved=medals();
 index=guided()?Math.max(0,queue.findIndex(l=>!saved.has(l.id))):0;
 if(mode==='timer'){resume();if(document.hidden)pause();}
 begin();
}
function begin(retry=false){
 speak?.stop();CoachDialogue.cancel();round++;
 lesson=queue[index];board=new Chess(lesson.study.fen);turned=board.turn()==='b';marked=selected=null;
 if(!retry)help=0;
 waiting=null;
 choices=[];completed=locked=false;ply=0;played=[];
 $('promote').hidden=$('returns').hidden=$('advance').hidden=$('url').hidden=true;
 $('shareInfo').textContent=$('voiceInfo').textContent=$('selection').textContent='';
 $('side').className=turned?'black':'';
 $('side').textContent=turned?'Trait aux Noirs':'Trait aux Blancs';
 $('category').textContent=guided()?pieces[board.get(current().slice(0,2)).type]:A.categories[lesson.category];
 $('goal').textContent=prompt();
 $('help').textContent=guided()?lesson.theory.split(/(?<=\.) /)[0]:lesson.study.kind;
 $('rule').textContent=lesson.method;
 $('more').open=false;$('more').hidden=false;
 $('sharing').hidden=mode==='kids'||mode==='timer';$('random').hidden=mode!=='challenge';
 $('hint').hidden=false;$('show').hidden=false;
 message('');progress();draw();
 if(guided())guide(false);
}
function message(text,state=''){
 $('feedback').textContent=text;$('feedback').dataset.state=state;
}
function picture(p){
 return '<svg aria-hidden="true" viewBox="0 0 40 40"><use href="#p-'+p.color+p.type+'"/></svg>';
}
function coord(i){
 const n=turned?63-i:i;
 return 'abcdefgh'[n%8]+(8-Math.floor(n/8));
}
function draw(){
 const focused=document.activeElement?.dataset.sq;
 const grid=$('board'),fragment=document.createDocumentFragment();
 for(let i=0;i<64;i++){
  const sq=coord(i),p=board.get(sq),b=document.createElement('button');
  b.dataset.sq=sq;
  b.classList.toggle('dark',!!((i%8+Math.floor(i/8))%2));
  if(marked?.includes(sq))b.classList.add('last');
  if(sq===selected)b.classList.add('chosen');
  if(choices.some(m=>m.to===sq))b.classList.add('legal',...(p?['take']:[]));
  b.setAttribute('aria-label',sq+(p?' · '+(p.color==='w'?'Blancs':'Noirs')+' · '+pieces[p.type]:''));
  b.setAttribute('aria-pressed',String(sq===selected));
  b.innerHTML=(p?picture(p):'')+(i%8===0?'<small class="rank">'+sq[1]+'</small>':'')+(i>=56?'<small class="file">'+sq[0]+'</small>':'');
  b.onclick=()=>tap(sq);fragment.appendChild(b);
 }
 grid.replaceChildren(fragment);
 if(focused)grid.querySelector('[data-sq="'+focused+'"]')?.focus({preventScroll:true});
 $('arrows').setAttribute('hidden','');
}
function arrow(){
 const pos=s=>{const i=Array.from({length:64},(_,i)=>i).find(i=>coord(i)===s);return [i%8*100+50,Math.floor(i/8)*100+50];};
 const [x,y]=pos(current().slice(0,2)),[a,b]=pos(current().slice(2,4)),dist=Math.hypot(a-x,b-y);
 const l=$('arrows').querySelector('line');
 for(const [k,v] of Object.entries({x1:x,y1:y,x2:a-(a-x)*26/dist,y2:b-(b-y)*26/dist}))l.setAttribute(k,v);
 l.removeAttribute('hidden');$('arrows').removeAttribute('hidden');
}
function guide(explicit=true){
 if(completed||finished||locked||mode==='timer'&&!running)return;
 if(explicit)help++;
 const code=current();
 const hint=code.slice(0,2)+' → '+code.slice(2,4);
 $('selection').dir='auto';$('selection').textContent=hint;
 if(explicit||mode==='kids'||index<2)arrow();
 if(!explicit&&index===0)message('Touche le pion e2, puis la case e4.');
}
function tap(sq){
 if(locked||completed||finished||mode==='timer'&&!running)return;
 const p=board.get(sq);
 if(p?.color===board.turn()){
  selected=selected===sq?null:sq;
  choices=selected?board.moves({square:sq,verbose:true}):[];
  draw();$('selection').textContent=selected?sq+' · '+choices.length+' '+(choices.length===1?'coup':'coups'):'';
  return;
 }
 const next=choices.filter(m=>m.to===sq);
 if(!next.length){message(selected?'Coup impossible. Essaie une case marquée.':'Choisis d’abord une de tes pièces.');return;}
 if(next.length===1){tryMove(next[0]);return;}
 const panel=$('promote');panel.replaceChildren();panel.hidden=false;
 for(const m of next){
  const b=document.createElement('button');b.innerHTML=picture({type:m.promotion,color:m.color});
  b.setAttribute('aria-label',pieces[m.promotion]);b.onclick=()=>{panel.hidden=true;tryMove(m);};panel.append(b);
 }
 panel.firstChild.focus();
}
function tryMove(m){
 if(locked||completed||finished||mode==='timer'&&!running)return;
 const u=m.from+m.to+(m.promotion||'');
 const test=new Chess(board.fen());test.move(P.asMove(current()));
 const trial=new Chess(board.fen());trial.move(m);
 const otherMate=ply===2&&trial.in_checkmate()&&test.in_checkmate();
 if(current()!==u&&!otherMate){
  help++;message('Ce coup est légal. Essaie de remplir la consigne.');
  $('selection').textContent=lesson.method;return;
 }
 speak?.stop();CoachDialogue.cancel();
 board.move(m);played.push(u);selected=null;choices=[];marked=[m.from,m.to];draw();
 message(otherMate?'Échec et mat':lesson.study.notes[ply],'right');
 $('selection').textContent='';$('hint').hidden=$('show').hidden=true;
 if(guided()||ply===2){
  completed=true;points++;
  if(guided()){
   const stars=medals();stars.add(lesson.id);
   try{localStorage.setItem(key(),JSON.stringify([...stars]));}catch{}
   $('goal').textContent=mode==='kids'?(stars.size===queue.length?'Champion des douze missions !':'★ Mission réussie !'):'Bien joué !';
   $('help').textContent=lesson.title;
  }else if(mode==='challenge'){
   $('goal').textContent='Défi réussi !';$('returns').hidden=false;
   $('result').value=P.report(lesson.id,played,help);
   $('help').textContent=help?'Avec aide':'Sans aide';
  }else $('goal').textContent='Bien joué !';
  $('advance').hidden=false;
  $('advance').textContent=guided()&&index===queue.length-1?'Recommencer':mode==='challenge'?'Autre défi':'Suivant';
  $('random').hidden=true;progress();return;
 }
 locked=true;
 const token=round;
 function reply(){
  if(token!==round||finished)return;
  if(mode==='timer'&&!running){waiting=reply;return;}
  const move=board.move(P.asMove(lesson.study.line[1]));
  marked=[move.from,move.to];ply=2;locked=false;draw();
  $('selection').textContent=lesson.study.notes[1];$('help').textContent=lesson.study.notes[0];$('goal').textContent=prompt();
  $('hint').hidden=$('show').hidden=false;
  message('');progress();
 }
 setTimeout(reply,850);
}
function endTimer(){
 finished=true;running=false;round++;document.querySelector('.guide').inert=false;CoachDialogue.cancel();speak?.stop();$('board').inert=true;
 $('speak').hidden=$('pause').hidden=$('promote').hidden=$('hint').hidden=$('more').hidden=true;
 $('goal').textContent='Séance terminée';$('help').textContent='★ '+points+' · '+t('Exercices réussis');
 $('advance').hidden=false;$('advance').textContent='Recommencer';message('');
}
function read(text){
 if(!speak)return;
 speak.stop();speak.start(text);
}
function simpler(){
 if(completed||finished){message(lesson.theory);return;}
 message(lesson.method);guide();
}
$('pause').onclick=()=>{if(running)pause();else{resume();const next=waiting;waiting=null;next?.();}};
$('advance').onclick=$('random').onclick=()=>{
 if(finished){startMode('timer');return;}
 index=(index+1)%queue.length;begin();
};
$('again').onclick=()=>{if(!completed)help++;begin(true);};
$('show').onclick=$('hint').onclick=()=>guide();
$('simple').onclick=simpler;
$('listen').onclick=()=>{if(speak.active())speak.stop();else read([$('goal'),$('feedback'),$('help'),$('selection')].map(n=>CoachLang.sourceText(n)).filter(Boolean).join(' '));};
CoachDialogue.bind($('speak'),$('voiceInfo'),q=>{
 const words=CoachLang.question(q).toLowerCase();
 if(completed||finished){read(lesson.theory);return;}
 if(/montr|indice|plus simple|aide|meilleur|solution|help|show/.test(words)){
  simpler();read(lesson.method+' '+CoachLang.sourceText($('selection')));
 }else{message(lesson.theory);read(lesson.theory+' '+prompt());}
},()=>speak?.stop());
for(const b of document.querySelectorAll('#modes button'))b.onclick=()=>{
 const link=new URL(location.href);link.search='';link.searchParams.set('mode',b.dataset.mode);
 history.replaceState(null,'',link);startMode(b.dataset.mode);
};
async function send(value,link){
 const item=link?{title:'Chess Coach',url:value}:{text:value};
 if(navigator.share){try{await navigator.share(item);return;}catch(e){if(e.name==='AbortError')return;}}
 try{await navigator.clipboard.writeText(value);$('shareInfo').textContent='Copié !';}
 catch{$('url').hidden=false;$('url').value=value;$('url').select();$('shareInfo').textContent='Copie ce texte.';}
}
$('share').onclick=()=>send(P.challenge(document.body.hasAttribute('data-offline-app')?'https://oslo255.github.io/coach-echecs/':location.href,lesson.id,A.lessons),true);
$('copyReport').onclick=()=>send($('result').value,false);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();speak?.stop();CoachDialogue.cancel();}});
window.addEventListener('pagehide',()=>{pause();speak?.stop();});
window.addEventListener('coachlanguagechanging',()=>speak?.stop());
startMode(assigned?'challenge':modeIds.includes(params.get('mode'))?params.get('mode'):'first',assigned);
setInterval(tick,250);
})();
