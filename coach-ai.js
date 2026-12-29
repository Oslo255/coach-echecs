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
   '<button type="button" class="btn sm sec" data-coach-ai="threat">Menaces</button>',
   '<button type="button" class="btn sm sec" data-coach-ai="plan">Plan de jeu</button>',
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
 const game=new Chess(C.START);let previous=null,played=null;const moves=[];
 for(const button of buttons){
  const n=Number(button.dataset.i);if(n>ply)break;
  if(n===ply)previous=new Chess(game.fen());
  const move=game.move(sanFromButton(button));
  if(!move)return {fen};
  moves.push(move.san);
  if(n===ply)played=move;
 }
 if(game.fen()!==fen||!previous||!played)return {fen};
 return {fen,previousFen:previous.fen(),move:played,moves};
}
function personalOpeningLine(context,fen){
 const moves=context?.moves;
 if(!Array.isArray(moves)||!moves.length)return null;
 const side=fen.split(' ')[1],key=side==='w'?'w':moves[0]==='e4'?'be4':moves[0]==='d4'?'bd4':null;
 if(!key)return null;
 let state=null;
 try{state=C.createStore(localStorage).get('state',null);}catch{}
 const lines=state?.myRep?.[key]?.lines||[];
 for(const entry of lines){
  const line=String(entry?.[1]||'').trim().split(/\s+/).filter(Boolean);
  if(line.length<=moves.length||!moves.every((san,i)=>line[i]===san))continue;
  const c=new Chess(fen),uci=[];
  for(const san of line.slice(moves.length,moves.length+4)){
   const move=c.move(san);if(!move)break;
   uci.push(move.from+move.to+(move.promotion||''));
  }
  if(uci.length)return {uci};
 }
 return null;
}
function intentFor(question,forced){
 if(forced&&forced!=='auto')return forced;
 const q=String(question||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 if(/ouverture|developp|centre|roque/.test(q))return 'opening';
 if(/meilleur|best|quoi jouer|que jouer|quel coup|coup a jouer|prochain coup|jouer maintenant|conseil|aide moi/.test(q))return 'best';
 if(/pourquoi|erreur|gaffe|mauvais|explique|comprendre|coup joue|mon coup/.test(q))return 'mistake';
 if(/finale|endgame|promotion/.test(q))return 'ending';
 if(/menace|tactique|attaque|danger|capture|prendre|prise|defendre|proteger|protege|piece en prise/.test(q))return 'threat';
 if(/plan|strategie|pression|ameliorer|comment jouer|que jouer|jouer maintenant|aide moi/.test(q))return 'plan';
 return 'unknown';
}
function setAnswer(status,answer){
 if(!$('coachAiStatus'))return;
 $('coachAiStatus').textContent=status||'';
 $('coachAiReply').textContent=answer||'';
 card?.setAttribute('aria-busy',/analyse|comparaison/i.test(status||'')?'true':'false');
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
      const score=line.match(/\bscore (cp|mate) (-?\d+)\b/);
      if(d>=depth&&score&&!/\b(?:lowerbound|upperbound)\b/.test(line)&&pv.length&&pv.every(C.validUci)){
       const sign=fen.split(' ')[1]==='w'?1:-1,value=sign*Number(score[2]);
       info={best:pv[0],pv,depth:d,score:score[1]==='cp'?{cp:value}:{mate:value}};
      }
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
 if(!note)return '';
 return [note.lead,note.extra,note.risk?'À surveiller : '+note.risk:''].filter(Boolean).join(' ');
}
function askError(context,id){
 if(!context.previousFen||!context.move){
  const existing=$('anaLesson')?.textContent?.trim();
  setAnswer(existing?'Le départ de cette partie ne peut pas être reconstruit ici. Voici l’explication de la position affichée :':'Sélectionne un coup d’une partie démarrée depuis la position initiale pour expliquer l’erreur.',
   existing?existing.slice(0,900):'');
  return;
 }
 setAnswer('Comparaison Stockfish…','Le coach mesure la différence entre le coup joué et la position obtenue.');
 engineAnalysis(context.previousFen,15).then(async result=>{
  if(id!==requestId)return;
  if(!result){setAnswer('Analyse Stockfish indisponible.','Vérifie que le moteur est prêt, puis réessaie.');return;}
  const played=context.move,playedUci=played.from+played.to+(played.promotion||'');
  const playedNote=G.describe(context.previousFen,played);
  const c=new Chess(context.previousFen),best=c.move(C.uciObj(result.best));
  if(!best){setAnswer('Coup conseillé indisponible.','');return;}
  const afterResult=await engineAnalysis(context.fen,15);
  if(id!==requestId)return;
  const before=Number.isFinite(result.score?.cp)||Number.isFinite(result.score?.mate)?C.evalIndex(result.score,played.color):null;
  const after=afterResult&&(Number.isFinite(afterResult.score?.cp)||Number.isFinite(afterResult.score?.mate))?C.evalIndex(afterResult.score,played.color):null;
  const bestNote=G.describe(context.previousFen,result.best,C.phaseOf(context.previousFen));
  let loss=null,kind='unknown',explanation=null;
  if(Number.isFinite(before)&&Number.isFinite(after)){
   loss=Math.max(0,before-after);
   kind=playedUci===result.best?'best':loss>=25?'blunder':loss>=12?'mistake':loss>=5?'inacc':'ok';
   if(['blunder','mistake','inacc'].includes(kind)){
    const p=C.phaseOf(context.previousFen),phase=p==='op'?'opening':p==='end'?'ending':'middlegame';
    explanation=G.explainMistake({fen:context.previousFen,move:played,x:{k:kind,best:result.best,phase,before,after,loss},
     pv:result.pv||[],reply:afterResult?.best,replyPv:afterResult?.pv||[]});
   }
  }
  const line=result.pv.length>1?pvText(context.previousFen,result.pv,4):'';
  if(explanation){
   const answer=[
    'Pourquoi : '+explanation.why,
    explanation.remedy?'Meilleur coup : '+C.frenchSan(best.san)+'. '+explanation.remedy:'',
    loss!==null?'Écart estimé dans cette comparaison : '+Math.round(loss)+' points de position.':'',
    explanation.habit?'À retenir : '+explanation.habit:'',
    line?'Suite calculée : '+line:''
   ].filter(Boolean).join('\n\n');
   setAnswer('Explication · profondeur '+result.depth+'.',answer);return;
  }
  let answer;
  if(playedUci===result.best||kind==='best'){
   answer='Stockfish classe '+C.frenchSan(played.san)+' comme meilleur coup dans cette analyse.';
   if(noteText(playedNote))answer+='\n\n'+noteText(playedNote);
  }else if(kind==='ok'){
   answer='Ton coup reste proche du meilleur selon cette comparaison. Stockfish préfère '+C.frenchSan(best.san)+'.';
   if(loss!==null)answer+=' Écart estimé : '+Math.round(loss)+' points de position.';
   if(noteText(bestNote))answer+='\n\n'+noteText(bestNote);
  }else{
   const parts=['Tu as joué '+C.frenchSan(played.san)+'. '+(noteText(playedNote)||''),
    'Stockfish préfère '+C.frenchSan(best.san)+'. '+(noteText(bestNote)||'')];
   answer=parts.filter(Boolean).join('\n\n');
   if(loss!==null)answer+='\n\nÉcart estimé : '+Math.round(loss)+' points de position.';
  }
  if(line&&kind!=='ok')answer+='\n\nSuite calculée : '+line;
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
 if(intent==='unknown'){setAnswer('','Je peux t’aider sur le meilleur coup, une erreur, une ouverture, une menace ou un plan. Essaie une de ces questions.');return;}
 const context=selectedContext(fen);
 if(intent==='mistake'){askError(context,id);return;}
 const game=new Chess(fen);
 if(game.game_over()){setAnswer('Position terminée.','Cette position est déjà en échec et mat ou nulle.');return;}
 setAnswer('Le coach analyse la position…','');
 const result=await engineAnalysis(fen,16);
 if(id!==requestId)return;
 if(!result){setAnswer('Analyse Stockfish indisponible.','Vérifie que le moteur est prêt, puis réessaie.');return;}
 const phase=C.phaseOf(fen),learned=intent==='opening'&&phase==='op'?personalOpeningLine(context,fen):null;
 const line=learned?.uci?.length?learned.uci:result.pv;
 const chosenUci=line?.[0]||result.best,board=new Chess(fen),best=board.move(C.uciObj(chosenUci));
 if(!best){setAnswer('Coup conseillé indisponible.','');return;}
 const note=G.describe(fen,chosenUci,phase);
 const side=fen.split(' ')[1]==='w'?'les Blancs':'les Noirs';
 const facts=C.coachMoveFacts(Chess,fen,chosenUci,chosenUci,line?.[1]||null,phase);
 const parts=[];
 if(intent==='opening'){
  if(phase!=='op')parts.push('La position affichée a déjà dépassé l’ouverture.');
  if(context.move&&context.previousFen&&C.phaseOf(context.previousFen)==='op'){
   const played=G.describe(context.previousFen,context.move);
   if(played)parts.push('Ton dernier coup, '+C.frenchSan(context.move.san)+' : '+noteText(played));
  }
  parts.push(learned?'Ta ligne personnelle correspond aux coups joués. Je te recommande '+C.frenchSan(best.san)+'.':
   'Pour continuer, Stockfish recommande '+C.frenchSan(best.san)+'.');
 }else if(intent==='threat'){
  parts.push('Au trait, '+side+' jouent. Le coup conseillé est '+C.frenchSan(best.san)+'.');
  const threats=[...(facts?.threats||[]),note?.risk].filter(Boolean);
  parts.push(threats.length?'Après ce coup, surveille : '+threats.join(' '):
   'Après ce coup, je ne repère pas de menace tactique immédiate dans la ligne calculée.');
 }else if(intent==='ending'){
  parts.push(phase==='end'?'En finale, le coup conseillé est '+C.frenchSan(best.san)+'.':
   'La position n’est pas encore classée en finale. Le coup conseillé est '+C.frenchSan(best.san)+'.');
 }else if(intent==='plan'){
  parts.push('Plan proposé : jouer '+C.frenchSan(best.san)+' puis suivre la suite calculée.');
 }else parts.push('Au trait, '+side+' jouent. Stockfish recommande '+C.frenchSan(best.san)+'.');
 if(noteText(note))parts.push(noteText(note));
 if(line?.length>1)parts.push((learned?'Suite de ton répertoire : ':'Suite calculée : ')+pvText(fen,line,4));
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