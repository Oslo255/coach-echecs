/* Coach IA local — Stockfish + explications Chess Coach. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const Chess=globalThis.Chess,C=globalThis.CoachCore;
if(!Chess||!C||!globalThis.CoachMoveGuide)return;
const G=globalThis.CoachMoveGuide(Chess,C,globalThis.CoachAcademyDeep);
let requestId=0,engineSeq=0,activeCancel=null,lastFen='',card=null;

function install(){
 if($('coachAiCard'))return $('coachAiCard');
 const anchor=$('anaCoachCard');if(!anchor)return null;
 card=document.createElement('section');
 card.id='coachAiCard';card.className='card coach-detail';
 card.setAttribute('aria-labelledby','coachAiTitle');
 card.innerHTML=[
  '<h3 class="panel-title" id="coachAiTitle">Coach IA Chess Coach</h3>',
  '<p class="small mut">Stockfish analyse la position et le coach l’explique. Le calcul se fait sur ton appareil.</p>',
  '<div class="row" style="gap:6px;flex-wrap:wrap" aria-label="Questions rapides au coach">',
   '<button type="button" class="btn sm sec" data-coach-ai="best">Meilleur coup</button>',
   '<button type="button" class="btn sm sec" data-coach-ai="mistake">Expliquer mon coup</button>',
   '<button type="button" class="btn sm sec" data-coach-ai="opening">Plan d’ouverture</button>',
  '</div>',
  '<form id="coachAiForm" style="display:grid;gap:8px;margin-top:12px">',
   '<label for="coachAiQuestion" class="small">Pose une question sur la position affichée</label>',
   '<input id="coachAiQuestion" type="text" maxlength="180" placeholder="Ex. Pourquoi ce coup est-il mauvais ?">',
   '<button type="submit" class="btn sm">Demander au coach</button>',
  '</form>',
  '<p id="coachAiStatus" class="small mut" role="status" aria-live="polite" style="margin:10px 0 0">Choisis une question ou écris la tienne.</p>',
  '<p id="coachAiReply" class="small" role="status" aria-live="polite" style="white-space:pre-line;margin:8px 0 0"></p>'
 ].join('');
 anchor.after(card);
 bind();
 observe();
 return card;
}
function currentFen(){
 const fen=$('anaFen')?.textContent?.trim()||'';
 return C.safeFen(Chess,fen)?fen:null;
}
function sanInEnglish(san){
 return String(san||'').replace(/[RDTFC]/g,p=>({R:'K',D:'Q',T:'R',F:'B',C:'N'})[p]);
}
function sanFromButton(button){
 const text=button?.firstChild?.nodeValue?.trim()||'';
 return sanInEnglish(text);
}
function selectedContext(fen){
 const selected=document.querySelector('#anaMoves button.cur');
 const ply=Number(selected?.dataset?.i);
 if(!Number.isInteger(ply)||ply<1)return {fen};
 const buttons=Array.from(document.querySelectorAll('#anaMoves button[data-i]')).sort((a,b)=>Number(a.dataset.i)-Number(b.dataset.i));
 const game=new Chess(C.START);let previous=null,played=null;
 for(const button of buttons){
  const n=Number(button.dataset.i);if(n>ply)break;
  if(n===ply)previous=new Chess(game.fen());
  const move=game.move(sanFromButton(button));
  if(!move)return {fen};
  if(n===ply)played=move;
 }
 if(game.fen()!==fen||!previous||!played)return {fen};
 return {fen,previousFen:previous.fen(),move:played};
}
function intentFor(question,forced){
 if(forced&&forced!=='auto')return forced;
 const q=String(question||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 if(/ouverture|developp|centre|roque/.test(q))return 'opening';
 if(/meilleur|best|quoi jouer|quel coup|prochain coup|conseil/.test(q))return 'best';
 if(/pourquoi|erreur|gaffe|mauvais|explique|comprendre|coup joue/.test(q))return 'mistake';
 return 'unknown';
}
function setAnswer(status,answer){
 if(!$('coachAiStatus'))return;
 $('coachAiStatus').textContent=status||'';
 $('coachAiReply').textContent=answer||'';
 card?.setAttribute('aria-busy',status==='Le coach analyse la position…'?'true':'false');
}
function cancelEngine(){
 if(activeCancel){const cancel=activeCancel;activeCancel=null;cancel();}
}
function engineAnalysis(fen,depth=16){
 cancelEngine();
 const id=++engineSeq,sources=['stockfish-18-lite-single.js','stockfish.js','stockfish.asm.js'];
 return new Promise(resolve=>{
  let sourceIndex=0,worker=null,timer=null,phase='start',info=null,done=false;
  const finish=value=>{
   if(done)return;done=true;clearTimeout(timer);
   try{worker?.terminate();}catch{}
   if(activeCancel===cancel)activeCancel=null;
   resolve(value);
  };
  const cancel=()=>finish(null);activeCancel=cancel;
  const failAttempt=()=>{
   clearTimeout(timer);
   try{worker?.terminate();}catch{}
   worker=null;phase='start';info=null;
   if(done||id!==engineSeq){finish(null);return;}
   attempt();
  };
  const attempt=()=>{
   if(done||id!==engineSeq){finish(null);return;}
   if(sourceIndex>=sources.length){finish(null);return;}
   const source=sources[sourceIndex++];
   try{worker=new Worker(new URL(source,document.baseURI));}catch{attempt();return;}
   phase='uci';
   timer=setTimeout(()=>phase==='search'?finish(null):failAttempt(),32000);
   worker.onerror=failAttempt;
   worker.onmessage=e=>{
    for(const raw of String(e.data).split(/\r?\n/)){
     const line=raw.trim();
     if(line==='uciok'&&phase==='uci'){
      phase='ready';worker.postMessage('setoption name Hash value 16');worker.postMessage('isready');
     }else if(line==='readyok'&&phase==='ready'){
      phase='search';worker.postMessage('position fen '+fen);worker.postMessage('go depth '+depth);
     }else if(line.startsWith('info')&&line.includes(' pv ')&&line.includes(' depth ')){
      const d=Number(line.match(/\bdepth (\d+)\b/)?.[1]||0);
      const pv=line.split(' pv ')[1]?.trim().split(/\s+/)||[];
      if(d>=depth&&pv.length&&pv.every(C.validUci))info={best:pv[0],pv,depth:d};
     }else if(line.startsWith('bestmove')){
      const best=line.split(/\s+/)[1];
      if(!C.validUci(best)){finish(null);return;}
      finish(info?.best===best?info:{best,pv:[best],depth:info?.depth||depth});return;
     }
    }
   };
   try{worker.postMessage('uci');}catch{failAttempt();}
  };
  attempt();
 });
}
function noteText(note){
 return note?[note.lead,note.extra].filter(Boolean).join(' '):'';
}
function askError(context,id){
 if(!context.previousFen||!context.move){
  const existing=$('anaLesson')?.textContent?.trim();
  setAnswer(existing?'Le départ de cette partie ne peut pas être reconstruit ici. Voici l’explication de la position affichée :':'Sélectionne un coup d’une partie démarrée depuis la position initiale pour expliquer l’erreur.',
   existing?existing.slice(0,900):'');
  return;
 }
 setAnswer('Le coach analyse le coup…','');
 engineAnalysis(context.previousFen,16).then(result=>{
  if(id!==requestId)return;
  if(!result){setAnswer('Analyse Stockfish indisponible.','Vérifie que le moteur est prêt, puis réessaie.');return;}
  const played=context.move,playedUci=played.from+played.to+(played.promotion||'');
  const playedNote=G.describe(context.previousFen,played);
  const c=new Chess(context.previousFen),best=c.move(C.uciObj(result.best));
  if(!best){setAnswer('Coup conseillé indisponible.','');return;}
  const bestNote=G.describe(context.previousFen,result.best,C.phaseOf(context.previousFen));
  let answer;
  if(playedUci===result.best){
   answer='Stockfish retrouve '+C.frenchSan(played.san)+' parmi les meilleurs coups à la profondeur '+result.depth+'.';
   if(noteText(playedNote))answer+='\n\n'+noteText(playedNote);
  }else{
   const parts=['Tu as joué '+C.frenchSan(played.san)+'. '+(noteText(playedNote)||'') ,
    'Stockfish préfère '+C.frenchSan(best.san)+' à la profondeur '+result.depth+'. '+(noteText(bestNote)||'')];
   answer=parts.filter(Boolean).join('\n\n');
   const line=result.pv.length>1?pvText(context.previousFen,result.pv,3):'';
   if(line)answer+='\n\nSuite calculée : '+line;
  }
  setAnswer('Explication du coup '+C.frenchSan(played.san)+'.',answer);
 });
}
function pvText(fen,pv,max=4){
 const c=new Chess(fen),out=[];let n=Number(fen.split(' ')[5])||1,turn=fen.split(' ')[1];
 for(const u of pv.slice(0,max)){
  const m=c.move(C.uciObj(u));if(!m)break;
  out.push((turn==='w'?n+'. ':(out.length===0?n+'… ':''))+C.frenchSan(m.san));
  if(turn==='b')n++;turn=turn==='w'?'b':'w';
 }
 return out.join(' ');
}
async function ask(forced='auto',question=''){
 const id=++requestId;
 cancelEngine();
 const fen=currentFen();
 if(!fen){setAnswer('Position indisponible.','Affiche une position dans l’analyse, puis réessaie.');return;}
 const intent=intentFor(question,forced);
 if(intent==='unknown'){setAnswer('','Je peux t’aider sur le meilleur coup, une erreur ou une ouverture. Essaie une de ces questions.');return;}
 const context=selectedContext(fen);
 if(intent==='mistake'){askError(context,id);return;}
 const game=new Chess(fen);
 if(game.game_over()){setAnswer('Position terminée.','Cette position est déjà en échec et mat ou nulle.');return;}
 setAnswer('Le coach analyse la position…','');
 const result=await engineAnalysis(fen,16);
 if(id!==requestId)return;
 if(!result){setAnswer('Analyse Stockfish indisponible.','Vérifie que le moteur est prêt, puis réessaie.');return;}
 const board=new Chess(fen),best=board.move(C.uciObj(result.best));
 if(!best){setAnswer('Coup conseillé indisponible.','');return;}
 const note=G.describe(fen,result.best,C.phaseOf(fen));
 const side=fen.split(' ')[1]==='w'?'les Blancs':'les Noirs';
 const parts=[];
 if(intent==='opening'){
  if(C.phaseOf(fen)!=='op')parts.push('La position affichée a déjà dépassé l’ouverture.');
  if(context.move&&context.previousFen&&C.phaseOf(context.previousFen)==='op'){
   const played=G.describe(context.previousFen,context.move);
   if(played)parts.push('Ton dernier coup, '+C.frenchSan(context.move.san)+' : '+noteText(played));
  }
  parts.push('Pour continuer, Stockfish recommande '+C.frenchSan(best.san)+'.');
 }else parts.push('Au trait, '+side+' jouent. Stockfish recommande '+C.frenchSan(best.san)+'.');
 if(noteText(note))parts.push(noteText(note));
 if(result.pv.length>1)parts.push('Suite calculée : '+pvText(fen,result.pv,4));
 setAnswer('Analyse terminée · profondeur '+result.depth+'.',parts.join('\n\n'));
}
function bind(){
 $('coachAiForm')?.addEventListener('submit',e=>{
  e.preventDefault();ask('auto',$('coachAiQuestion')?.value||'');
 });
 card?.querySelectorAll('[data-coach-ai]').forEach(button=>button.addEventListener('click',()=>ask(button.dataset.coachAi)));
}
function observe(){
 const fenNode=$('anaFen'),baseCard=$('anaCoachCard');
 const sync=()=>{
  const now=currentFen();
  if(now&&lastFen&&now!==lastFen){
   requestId++;cancelEngine();
   setAnswer('La position a changé. Pose une nouvelle question pour celle affichée.','');
  }
  if(now)lastFen=now;
  card?.classList.toggle('hide',!!baseCard?.classList.contains('hide'));
 };
 sync();
 if(fenNode)new MutationObserver(sync).observe(fenNode,{childList:true,characterData:true,subtree:true});
 if(baseCard)new MutationObserver(sync).observe(baseCard,{attributes:true,attributeFilter:['class']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();