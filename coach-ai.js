/* Chess Coach · réponses locales sur les positions, les exercices et les bilans.
   Les variantes explorées sont rejouées sur un autre échiquier. */
(function(){
'use strict';
if(typeof globalThis.attachChessMentor!=='function')return;
globalThis.attachChessMentor(function(api){
 const {Chess,C,G}=api;
 const $=id=>document.getElementById(id);
 function node(tag,cls='',copy=''){
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(copy)n.textContent=copy;
  return n;
 }
 function button(label,action,primary=false){
  const n=node('button','btn sm'+(primary?'':' sec'),label);
  n.type='button';n.onclick=action;return n;
 }
 const compact=xs=>[...new Set(xs.filter(Boolean))].join(' ');
 const uci=m=>m.from+m.to+(m.promotion||'');
 const camp=s=>s==='w'?'Blancs':'Noirs';
 const trait=s=>s==='w'?'Aux blancs de jouer':'Aux noirs de jouer';
 const who=s=>s==='w'?'les Blancs':'les Noirs';
 const pieces={p:'le pion',n:'le cavalier',b:'le fou',r:'la tour',q:'la dame',k:'le roi'};
 const pieceCode={pion:'p',cavalier:'n',fou:'b',tour:'r',dame:'q',roi:'k'};
 const grades={best:'Premier choix',ok:'Bon coup',inacc:'Imprécision',mistake:'Erreur',blunder:'Gaffe'};
 const errorGrade=x=>['inacc','mistake','blunder'].includes(x?.k);
 const normal=t=>String(globalThis.CoachLang?.question(t||'')??(t||'')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').toLowerCase().replace(/['’]/g,' ').replace(/\s+/g,' ').trim();
 const cap=t=>t?t[0].toUpperCase()+t.slice(1):'';
 const plain=t=>t?.match(/^.*?[.!?](?=\s|$)/)?.[0]||t||'';
 const phaseLabel=p=>p==='op'?'opening':p==='end'?'ending':'middlegame';
 const moveTitle=note=>note.fen.split(' ')[5]+(note.m.color==='w'?'. ':'… ')+note.san;
 const name=t=>C.COACH_LABELS[t]||C.COACH_LABELS.calculation;
 const habit={
  mate:'Regarde les échecs possibles et compte les cases de fuite du roi.',
  material:'Avant de déplacer une pièce, regarde ce qu’elle défend et qui pourra reprendre.',
  check:'Repère le prochain échec adverse. Vérifie si tu peux prendre, bloquer ou fuir.',
  opening:'Cherche la pièce encore sur sa case de départ qui peut agir au centre.',
  ending:'Compare le chemin des deux rois vers le pion qui peut avancer.',
  calculation:'Imagine la réponse la plus gênante de ton adversaire avant de choisir ton coup.'
 };
 const challenge={
  mate:'Pour chaque échec candidat, cherche toutes les défenses légales.',
  material:'Compte les prises des deux camps jusqu’à la fin de l’échange.',
  check:'Calcule une ligne de défense où le roi reste en sécurité.',
  opening:'Compare une sortie de pièce et une poussée centrale en calculant la réponse adverse.',
  ending:'Calcule la course à la promotion en tenant compte du trait.',
  calculation:'Compare deux coups candidats et cherche une réponse qui réfute chacun.'
 };
 const topicFor=text=>{
  const q=normal(text);
  if(/\b(mat|mats|mater|matt?|echec et mat)\b/.test(q))return 'mate';
  if(/piece.*(prise|perd|donne)|materiel|fourchette|capture|reprise|prise|piece en l air/.test(q))return 'material';
  if(/securite|mon roi|defen[ds]|en echec/.test(q))return 'check';
  if(/ouvertur|debut de partie|developp|roqu|centre|repertoire/.test(q))return 'opening';
  if(/finale|fin de partie|promot|pion passe|opposition/.test(q))return 'ending';
  if(/calcul|tactique|variante|clouage|milieu de partie/.test(q))return 'calculation';
  return null;
 };
 function insight(topic,stats=api.stats(),withPractice=false){
  const d=stats.diagnostic,t=d.topics.find(x=>x.id===topic);
  const p=stats.practice.find(x=>x.id===topic);
  const notes=[];
  if(t?.recurring)notes.push('Sur tes '+d.detailed+' parties analysées, '+t.games+' présentent cette difficulté. Cela représente '+t.count+' erreurs majeures.');
  else if(withPractice&&t?.count)notes.push('Ce thème apparaît dans '+t.games+(t.games===1?' partie analysée.':' parties analysées.')+' Il est encore tôt pour parler d’une habitude.');
  if(withPractice&&p?.n)notes.push(p.n===1?(p.clean?'Tu as réussi ton dernier exercice sur ce thème sans aide.':'Tu as eu besoin d’aide pour ton dernier exercice sur ce thème.'):'Sur les '+p.n+' positions travaillées, tu en as réussi '+p.clean+' sans aide au dernier essai.');
  return notes.join(' ');
 }
 function questionForm(label,placeholder,answer){
  const form=node('form','mc-form'),field=node('input'),send=node('button','btn sm','Demander');
  field.type='text';field.maxLength=180;field.autocomplete='off';field.placeholder=placeholder;
  field.setAttribute('aria-label',label);field.enterKeyHint='send';send.type='submit';
  form.append(field,send);
  globalThis.CoachDialogue?.attach(form,async q=>{
   const page=location.hash,language=globalThis.CoachLang?.lang;
   const owner=form===dialog.form?reply:form===during.form?$('ciAnswer'):journalAnswer;
   const old=owner.firstChild;
   await answer(q);
   if(location.hash!==page||language!==globalThis.CoachLang?.lang||!form.isConnected||document.hidden)return;
   if(owner.firstChild!==old||owner===$('ciAnswer')){
    const focus=owner.querySelector?.('.mc-follow')||owner;
    const text=Array.from(focus.querySelectorAll('h4,p')).map(n=>globalThis.CoachLang.sourceText(n)).join(' ');
    api.reply?.(text||globalThis.CoachLang.sourceText(focus));
   }
  },api.quiet,field);
  form.onsubmit=e=>{
   e.preventDefault();const q=field.value.trim();
   if(!q){field.focus();return;}
   field.value='';answer(q);
  };
  return {form,field,send};
 }
 function diagram(label,steps,index=0,orientation=api.orientation()){
  if(!steps?.length)return null;
  const b=button(label,()=>api.diagram(steps,index,orientation));
  b.setAttribute('aria-haspopup','dialog');return b;
 }
 function phraseFor(fen,san){
  const m=G.describe(fen,san);
  return m?cap(pieces[m.m.piece])+' de '+m.m.from+' va en '+m.m.to+'.':'';
 }
 function shortLine(steps,limit=4){
  return steps.slice(0,limit).map((n,i)=>n.m.color==='w'||!i?moveTitle(n):n.san).join(' ');
 }
 function explanation(ctx){
  if(!ctx?.move||!errorGrade(ctx.x))return null;
  return G.explainMistake({...ctx,x:{...ctx.x,phase:phaseLabel(ctx.x.phase)}});
 }
 function concrete(ctx){
  if(!ctx?.move)return null;
  return C.coachMoveFacts(Chess,ctx.fen,uci(ctx.move),ctx.x?.best,ctx.reply,C.phaseOf(ctx.fen));
 }
 function steps(fen,line,max=5){
  const out=[],c=new Chess(fen);
  for(const u of (line||[]).slice(0,max)){
   if(c.game_over()||!C.validUci(u))break;
   const note=G.describe(c.fen(),u,C.phaseOf(c.fen()));
   if(!note||!c.move(C.uciObj(u)))break;
   out.push(note);
  }
  return out;
 }

 // Le diagnostic ne porte que sur les revues personnelles déjà enregistrées.
 const focus=node('div','mc-focus'),focusTitle=node('strong'),focusCopy=node('p','small');
 const quick=button('Travailler ce thème',()=>api.train(picked));
 focus.append(focusTitle,focusCopy,quick);
 $('ciSessionIntro').after(focus);
 let picked='calculation',lastTopic=null;
 function onSession(ses){
  focus.hidden=!!ses;
  if(ses)return;
  const choice=$('ciSessionFocus').value;
  picked=choice==='auto'?api.topic():choice;
  const stats=api.stats(),proof=insight(picked,stats,true);
  focusTitle.textContent=(choice==='auto'?'Mon conseil · ':'Objectif · ')+name(picked);
  focusCopy.textContent=compact([proof||(!stats.diagnostic.detailed&&!stats.ready?'Tes premiers exercices serviront de repères.':''),habit[picked]]);
  quick.textContent='Exercice ciblé';
 }
 $('ciSessionFocus').addEventListener('change',()=>onSession(api.session()));
 const journal=node('details','mc-journal card');
 const prompt=node('summary','','Demander conseil');
 const journalAnswer=node('div','mc-answer');
 journalAnswer.setAttribute('aria-live','polite');
 const journalActions=node('div','mc-actions');
 const prompts=node('div','mc-actions');
 const progressForm=questionForm('Question sur ton entraînement','Comment progresser en finale ?',coachAdvice);
 prompts.append(button('Ma priorité',()=>coachAdvice('Quelle est ma priorité ?')),
  button('Mes progrès',()=>coachAdvice('Mes progrès')),
  button('Une position',openAnalysis));
 journal.append(prompt,prompts,progressForm.form,journalAnswer,journalActions);
 $('ciIntroCard').after(journal);
 function coachAdvice(q){
  const words=normal(q),stats=api.stats();
  const next=api.session()?.items.find(x=>x.result===null);
  const target=topicFor(q)||(/(pourquoi|encore|apres|ce theme|exemple|ensuite|exercice|detail)/.test(words)&&lastTopic)||stats.diagnostic.priority||api.topic();
  const p=stats.practice.find(x=>x.id===target),hasData=stats.diagnostic.detailed>0||stats.ready||p?.n;
  const report=/progr|resultat|bilan|niveau|reussi|exercice/.test(words);
  const text=[];
  if(proposal(q)||/meilleur coup|pourquoi ce coup|que jouer|coup joue|position affich|jouer en|et si|menace adverse|stockfish/.test(words)||(!topicFor(q)&&/position|menace/.test(words))){
   openAnalysis(q);return;
  }
  if(!topicFor(q)&&!/habit|priori|niveau|conseil|progr|travaill|amelior|erreur|gaffe|faibl|exemple|astuce|etudier|apprendre|revis|exercice|seance|pourquoi|bilan|resultat|apres|encore|ce theme|entrain|stat|objectif|aide|faire|comprendre|ensuite|detail|elo/.test(words)){
   journalAnswer.textContent='Je peux expliquer tes erreurs récurrentes, te proposer un exercice ou commenter une position dans Analyse.';
   journalActions.replaceChildren(button('Ouvrir l’analyse',openAnalysis));return;
  }
  lastTopic=target;
  if(report&&!topicFor(q)){
   const w=api.week(),v=w.current;
   if(v.n){
    text.push('Cette semaine, tu as réussi sans aide '+v.clean+' '+(v.clean===1?'position':'positions')+' sur '+v.n+' au premier essai enregistré.');
    if(w.delta!==null)text.push('Ton taux de réussite est de '+v.rate+' %, contre '+w.previous.rate+' % sur les mêmes jours la semaine dernière.');
   }else if(!stats.practice.some(row=>row.n))text.push('Tu peux commencer par un exercice court pour mesurer tes progrès.');
   else text.push('Aucune position terminée cette semaine.');
  }
  const evidence=insight(target,stats,true);
  if(evidence)text.push(evidence);
  else if(!hasData)text.push('Je n’ai pas encore assez de résultats pour identifier une difficulté. Essaie une première position ou analyse une de tes parties.');
  else text.push('Aucune difficulté récurrente établie sur ce thème.');
  if(report&&p?.mastered)text.push(p.mastered+(p.mastered===1?' position consolidée':' positions consolidées')+' après deux réussites espacées sans aide.');
  if(stats.due&&!topicFor(q))text.push(stats.due+(stats.due===1?' correction personnelle est à revoir.':' corrections personnelles sont à revoir.'));
  if(next)text.push('Ta séance est en cours. Tu peux la reprendre avant de changer de thème.');
  text.push(api.level()==='advanced'||/ensuite|apres|detail/.test(words)?challenge[target]:habit[target]);
  journalAnswer.replaceChildren(node('strong','',name(target)),node('p','small',text.join(' ')));
  journalActions.replaceChildren(button(next?'Reprendre ma séance':'Travailler ce thème',()=>api.train(target),true),button('Bilan',()=>$('ciProgressGo').click()));
  api.speak(text.join(' '));
 }
 // Les questions pendant un exercice demandent explicitement de l’aide.
 const practiceBox=node('div','mc-practice'),practiceActions=node('div','mc-actions');
 const practiceText=node('p','small');
 practiceBox.append(practiceText,practiceActions);practiceBox.hidden=true;
 $('ciFeedback').after(practiceBox);
 const during=questionForm('Question sur cet exercice','Pourquoi mon coup ?',q=>{
  const s=api.practice();if(!s||s.lock)return;
  const words=normal(q);
  const key=/menac|danger|attaqu|repond|prendre/.test(words)?'threat':
   /echang|dames/.test(words)?'trade':/meilleur|solution|stockfish|jouer|moteur/.test(words)?'engine':
   /progr|amelior|travaill/.test(words)?'improve':/pourquoi|erreur|mon coup|explique|gaffe/.test(words)?'why':
   /plan|idee|indice|conseil|aide/.test(words)?'plan':null;
  if(key)api.ask(key);
  else $('ciAnswer').textContent='Essaie « Pourquoi mon coup ? », « Quelle menace ? » ou « Quel plan ? ».';
 });
 $('ciAnswer').before(during.form);
 function rejectedContext(s){
  const r=s.lastRejected;if(!r||!r.before||!r.after)return null;
  const board=new Chess(r.fen),move=board.move(C.uciObj(r.played));
  if(!move)return null;
  const x=C.analyseMoves({fens:[r.fen,board.fen()],mvs:[move],ev:[{s:r.before,pv:r.pv},{s:r.after,pv:r.replyPv}]})[0];
  return {fen:r.fen,move,x,pv:r.pv,reply:r.reply,replyPv:r.replyPv};
 }
 function retryTip(s){
  const ctx=rejectedContext(s);if(!ctx)return '';
  const why=explanation(ctx)?.why;
  const reply=steps(ctx.fen,[uci(ctx.move),ctx.reply])[1];
  const risk=concrete(ctx)?.threats[0];
  const answer=risk||(!ctx.x?.missesMate&&why)||(reply?'Après '+C.frenchSan(ctx.move.san)+', '+who(reply.m.color)+' peuvent jouer '+reply.san+'. '+reply.lead:habit[s.topic]);
  return answer+' Essaie un autre coup.';
 }
 function hint(s){
  const c=s.c;
  if(c.in_check())return 'Ton roi est en échec. Cherche une prise, une case de fuite ou un moyen de couper la ligne.';
  if(!s.moves&&s.p.coachEvidence){
   const e=s.p.coachEvidence,details=C.coachMoveFacts(Chess,s.p.fen,e.played,e.best);
   if(details?.topic==='mate')return 'Repère les cases de fuite de chaque roi. Lequel risque de manquer de place ?';
   if(details?.topic==='material')return 'Compare les prises possibles. Après chaque capture, quelle pièce peut reprendre ?';
  }
  return api.level()==='advanced'?challenge[s.topic]:habit[s.topic];
 }

 let lastExercise=null;
 function onTraining(s){
  if(!s)return;
  during.field.disabled=during.send.disabled=!!s.lock;
  if(s!==lastExercise){during.field.value='';lastExercise=s;}
  practiceText.textContent='';practiceActions.replaceChildren();practiceBox.hidden=true;
  const rejected=rejectedContext(s);
  if(rejected){
   const line=steps(rejected.fen,[uci(rejected.move),...rejected.replyPv],3);
   if(line.length>1){
    practiceActions.append(diagram('Voir la réponse adverse',line,1,s.side));
    practiceBox.hidden=false;
   }
  }else if(!s.lock&&!s.done&&s.history.length>=2){
   const notes=G.series(s.p.fen,s.history,'practice'),last=notes.at(-1);
   if(last?.m.color!==s.side&&last){
    practiceText.textContent='Après '+last.san+' · '+last.lead;practiceBox.hidden=false;
   }
  }
 }
 function onFinish(s,record,complete){
  const first=G.describe(s.p.fen,s.history[0]),e=s.p.coachEvidence;
  const context=e&&first?G.describe(s.p.fen,e.played):null;
  const comparison=context&&G.contrast(context,first);
  const reminder=record&&record.due>Date.now()?'À revoir le '+new Date(record.due).toLocaleString(globalThis.CoachLang?.locale||'fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+'.':'';
  practiceText.textContent=compact([first&&complete?'Avec '+first.san+' · '+(comparison||first.lead):'',habit[s.topic],reminder]);
  practiceActions.replaceChildren();practiceBox.hidden=false;
  if(first&&context&&uci(first.m)!==uci(context.m)){
   const list=[{...context,label:'Coup de la partie'},{...first,label:'Coup trouvé'}];
   practiceActions.append(diagram('Comparer les deux coups',list,0,s.side));
  }
 }
 function practiceAnswer(s,key){
  const rejected=rejectedContext(s),ctx=s.ctx||rejected;
  const lesson=explanation(ctx);
  if(key==='improve')return compact([insight(s.topic,api.stats(),true),lesson?.habit||habit[s.topic],challenge[s.topic]]);
  if(key==='why'){
   if(rejected)return retryTip(s);
   if(lesson)return compact([lesson.why,api.level()==='advanced'?lesson.trade:'',lesson.habit]);
   if(!ctx&&s.mode==='practice'){
    const notes=G.series(s.p.fen,s.history,'practice'),last=notes.at(-1);
    return last?last.san+' · '+last.lead:hint(s);
   }
  }
  if(key==='plan')return lesson?.habit||hint(s);
  if(key==='threat'&&s.mode==='practice'&&!ctx){
   if(s.done)return 'Reprends la position de départ pour chercher la menace. '+habit[s.topic];
   if(s.c.in_check())return hint(s);
   return exposure(s.c)+' '+hint(s);
  }
  if(key==='engine'){
   if(s.mode==='practice'&&s.done){
    const first=G.describe(s.p.fen,s.history[0]);
    return first?'Premier coup joué · '+first.san+'. '+first.lead:'Recommence pour retrouver la position de départ.';
   }
   const line=steps(ctx?.fen||s.c.fen(),ctx?.pv?.length?ctx.pv:s.ref?.pv,4);
   if(!line.length)return '';
   return compact([line[0].san+' · '+(lesson?.remedy||line[0].lead),api.level()==='beginner'?'':line[0].extra,
    line[1]?'Suite possible · '+shortLine(line,api.level()==='advanced'?4:2):'']);
  }
  return '';
 }

 // On compare une notation à la liste des coups légaux, jamais à une commande moteur.
 function proposal(text){
  const q=normal(text).replace(/[–—]/g,'-');
  const coords=q.match(/\b([a-h][1-8])\s*(?:-|vers|en|sur|a|x|→)?\s*([a-h][1-8])(?:=?([drtfcnqb]))?\b/);
  if(coords)return {from:coords[1],to:coords[2],prom:({d:'q',t:'r',f:'b',c:'n'})[coords[3]]||coords[3],label:coords[0]};
  const named=q.match(/\b(pion|cavalier|fou|tour|dame|roi)\s+(?:(?:en|a|sur|vers|prend)\s+)?([a-h][1-8])\b/);
  if(named)return {piece:pieceCode[named[1]],to:named[2],label:named[0]};
  const cast=q.match(/\b[0o]-[0o](?:-[0o])?\b/);
  if(cast)return {san:cast[0].replace(/0/g,'o'),label:cast[0]};
  if(/\b(grand|petit) roque\b/.test(q)&&/si |jou|pourquoi pas/.test(q))return {san:q.includes('grand')?'o-o-o':'o-o',label:'ce roque'};
  const san=q.match(/\b(?:[rcdfktqnb][a-h1-8]?x?|[a-h]x)?[a-h][1-8](?:=?[dtfcqrbn])?\b/);
  return san?{san:san[0],label:san[0]}:null;
 }
 function candidates(board,request){
  const legal=board.moves({verbose:true});
  if(request.to)return legal.filter(m=>m.to===request.to&&(!request.piece||m.piece===request.piece)&&(!request.from||m.from===request.from)&&(!request.prom||m.promotion===request.prom));
  const clean=s=>s.toLowerCase().replace(/[=+#?!]/g,'');
  const token=clean(request.san);
  const match=s=>clean(s)===token||(!token.includes('x')&&clean(s).replace('x','')===token);
  const fr=legal.filter(m=>match(C.frenchSan(m.san)));
  if(fr.length)return fr;
  // Un joueur peut oublier la colonne de départ dans « Ce3 » ou la pièce de promotion.
  const short=token.match(/^([rcdftkqnb])?(x?)([a-h][1-8])$/);
  if(short){
   const code=({r:'k',c:'n',d:'q',f:'b',t:'r',k:'k',q:'q',n:'n',b:'b'})[short[1]]||'p';
   const possible=legal.filter(m=>m.piece===code&&m.to===short[3]&&(!short[2]||m.captured)&&(code!=='p'||!m.captured));
   if(possible.length)return possible;
  }
  // En notation française R désigne toujours le roi.
  return token.startsWith('r')?[]:legal.filter(m=>match(m.san));
 }
 function intent(q){
  if(/plus simple|simplifie|plus facile|je (?:ne )?comprends? pas|en bref|debutant/.test(q))return 'easy';
  if(/detail|approfond|plus loin|precis|approfondir|niveau avance/.test(q))return 'deep';
  if(/montre|echiquier|diagramme|fleche|visualise/.test(q))return 'show';
  if(/ensuite|et apres|puis quoi|la suite|il repond|elle repond|reponse (possible|adverse)|et lui/.test(q))return 'next';
  if(/habit|recurrent|mes erreurs|mes faibless|progresser|quel theme|que travailler/.test(q))return 'habit';
  if(/(mon|dernier|ce|le) coup.*(mauvais|bon|erreur|gaffe|joue)|erreur|gaffe|imprecision|rat[eé]|a la place|j ai joue|j aurais|ai je|mon coup/.test(q))return 'mistake';
  if(/menac|danger|risqu|attaqu|en prise|protege|defend|perdre|pendu|prendre/.test(q))return 'threat';
  if(/ouvertur|roqu|developp|repertoire|centre|variante a apprendre/.test(q))return 'opening';
  if(/plan|strateg|milieu de partie|finale|promotion|endgame|comment jouer|objectif/.test(q))return 'plan';
  if(/meilleur|best|quoi (?:jouer|faire)|que jouer|quel coup|comment gagner|prochain coup|bon coup|conseil|aide|mater|echec et mat/.test(q))return 'best';
  if(/pourquoi|explique|idee|comprendre|ce coup/.test(q))return 'why';
  return 'unknown';
 }
 function parseQuestion(fen,raw){
  const pos={fen,over:new Chess(fen).game_over()},c=new Chess(fen),q=normal(raw),sq=q.match(/\b([a-h][1-8])\b/)?.[1];
  if(sq&&/qui |quelle piece|controle|protege|defend|attaque |case /.test(q)&&!/si je|jouer|je joue|prendre/.test(q)){
   const arrows=[];
   for(const f of 'abcdefgh')for(let r=1;r<=8;r++){
    const from=f+r,p=c.get(from);
    if(p&&globalThis.CoachAcademyDeep.targets(c,from).includes(sq))arrows.push({from,to:sq,color:p.color===c.turn()?'#00966b':'#c64848'});
   }
   return {square:squareAdvice(pos,sq),arrows};
  }
  if(/prendre|capture|puis je prend|je prends/.test(q)&&!/me prendre|peut il|menace|adversaire|risque/.test(q)){
   return sq?{moves:c.moves({verbose:true}).filter(m=>m.captured&&m.to===sq)}:{kind:'take'};
  }
  const req=proposal(raw);if(req)return {moves:candidates(c,req)};
  const key=intent(q);
  return {kind:({why:'last',mistake:'last',opening:'plan',next:'plan'})[key]||key};
 }
 function squareAdvice(pos,square){
  const c=new Chess(pos.fen),piece=c.get(square),from={w:[],b:[]};
  const targets=globalThis.CoachAcademyDeep.targets;
  for(const file of 'abcdefgh')for(let rank=1;rank<=8;rank++){
   const sq=file+rank,m=c.get(sq);
   if(m&&targets(c,sq).includes(square))from[m.color].push(pieces[m.type]+' en '+sq);
  }
  const lines=['w','b'].map(side=>camp(side)+' · '+(from[side].join(', ')||'aucune pièce ne vise cette case')+'.');
  const take=pos.over?[]:c.moves({verbose:true}).filter(m=>m.to===square&&m.captured);
  return {title:square+' · '+(piece?pieces[piece.type]+' ('+camp(piece.color)+')':'case vide'),
   lead:lines.join(' '),
   more:take.length?'Prises légales maintenant · '+take.slice(0,4).map(m=>C.frenchSan(m.san)).join(', ')+'.':'Une pièce peut viser cette case sans pouvoir jouer dessus, par exemple si elle est clouée.'};
 }
 function ending(board){
  if(board.in_checkmate())return 'Échec et mat. '+(board.turn()==='w'?'Les Noirs':'Les Blancs')+' gagnent.';
  if(board.in_stalemate())return 'Pat. Le roi n’est pas en échec et son camp ne peut plus jouer.';
  if(board.insufficient_material())return 'Nulle par manque de matériel pour mater.';
  return 'Partie nulle dans cette position selon les règles de l’échiquier.';
 }
 function opener(pos){
  if(C.phaseOf(pos.fen)!=='op')return null;
  const side=pos.fen.split(' ')[1],routes=api.opening(side);
  const exact=pos.fromStart&&routes.find(r=>r.moves.length>pos.idx&&pos.history.every((m,i)=>m===r.moves[i]));
  const key=f=>{
   const fields=f.split(' ').slice(0,4);
   // Une poussée de deux cases ne change les choix que si une prise en passant est légale.
   if(fields[3]!=='-'&&!new Chess(f).moves({verbose:true}).some(m=>m.flags.includes('e')))fields[3]='-';
   return fields.join(' ');
  };
  const path=(r,i)=>{
   const c=new Chess(pos.fen),pv=[];
   for(const san of r.moves.slice(i,i+5)){
    const m=c.move(san);if(!m)break;pv.push(uci(m));
   }
   return pv.length?{pv,source:r.personal?'Répertoire personnel':'Ouverture guidée',transposed:!exact}:null;
  };
  if(exact)return path(exact,pos.idx);
  // Même position avec un autre ordre de coups, droits de roque et prise en passant compris.
  const goal=key(pos.fen),prefix=new Map([['',C.START]]);
  for(const r of routes){
   let fen=C.START,id='';
   for(let i=0;i<Math.min(24,r.moves.length);i++){
    if(i>0&&key(fen)===goal)return path(r,i);
    id+=' '+r.moves[i];
    if(!prefix.has(id)){
     const c=new Chess(fen);
     if(!c.move(r.moves[i]))break;
     prefix.set(id,c.fen());
    }
    fen=prefix.get(id);
   }
  }
  return null;
 }

 const cache=new Map();
 let serial=0,thinking=false;
 const stale=Symbol('positionChanged');
 const valid=job=>{if(job!==serial)throw stale;};
 async function calculate(pos,job,candidate=null,depth=15){
  valid(job);
  if(pos.over||pos.busy)return null;
  const key=pos.position+'|'+depth+'|'+(candidate||'');
  if(cache.has(key))return cache.get(key);
  if(!pos.engine)return null;
  const result=await api.search(pos.fen,pos.position,depth,candidate);
  valid(job);
  if(!result)return null;
  if(cache.size>=36)cache.delete(cache.keys().next().value);
  cache.set(key,result);return result;
 }
 function savedLine(pos){
  const ev=pos.review?.ev?.[pos.idx];
  if(ev?.pv?.length&&ev.depth>=ev.requestedDepth&&C.legalLine(Chess,pos.fen,[ev.pv[0]],true))
   return {s:ev.s,d:ev.depth,pv:ev.pv.slice(0,5),source:'Revue'};
  return null;
 }
 function makeGrade(fen,move,first,second){
  if(!first||!second)return null;
  const after=new Chess(fen);if(!after.move(move))return null;
  const x=C.analyseMoves({fens:[fen,after.fen()],mvs:[move],ev:[first,second]})[0];
  return x?.k!=='unknown'?x:null;
 }
 function unavailable(pos){
  if(pos.busy)return 'La revue est en cours. Tu pourras poser ta question dès qu’elle sera finie.';
  if(!pos.engine)return 'Active « Moteur » sous « Meilleurs coups » pour comparer les variantes.';
  return 'Calcul incomplet. Tu peux relancer l’analyse avec le bouton Stockfish en haut de l’écran.';
 }
 function feedback(ctx,level,personal){
  const x=ctx.x,lesson=explanation(ctx),facts=concrete(ctx),move=G.describe(ctx.fen,ctx.move);
  if(!move)return null;
  const actual=lesson?.actual||steps(ctx.fen,[uci(ctx.move),...(ctx.replyPv||[])]);
  const better=lesson?.better||steps(ctx.fen,ctx.pv);
  const preferred=better[0],evaluated=x&&x.k!=='unknown',same=preferred&&uci(preferred.m)===uci(ctx.move);
  const simple=level==='beginner',advanced=level==='advanced';
  const mate=move.san.endsWith('#');
  const label=mate?'Échec et mat':x?.missesMate?'Mat manqué':x?.allowsMate?'Mat concédé':grades[x?.k]||'Coup étudié';
  const lines=lesson?[
   {title:'Après '+move.san,line:actual},
   {title:'Avec '+preferred.san,line:better,example:lesson.parade}
  ]:[{title:'Coup joué',line:actual}];
  if(!lesson&&preferred&&!same)lines.push({title:'Autre possibilité',line:better});
  const response=actual[1];
  const lead=simple?plain(lesson?.why||move.lead):lesson?.why||move.lead;
  const action=lesson?'Essaie '+preferred.san+'. '+(simple?plain(lesson.remedy):lesson.remedy):
    !same&&preferred&&!mate&&evaluated?'Stockfish préfère '+preferred.san+'. '+preferred.lead:
    response&&!simple?'Une réponse possible est '+response.san+'. '+response.lead:'';
  const proof=advanced&&evaluated?'Indice pour '+who(move.m.color)+' · '+Math.round(x.before)+' → '+Math.round(x.after)+'/100.':'';
  return {title:moveTitle(move)+' · '+label,lead,action,lines,
   extra:compact([simple&&!mate&&!lesson?phraseFor(ctx.fen,uci(move.m)):'',!simple&&!lesson?move.extra:'',
    !simple&&lesson?lesson.trade:'',advanced&&lesson?lesson.betterTrade:'',proof]),
   habit:lesson?.habit||(!mate&&errorGrade(x)?habit[facts?.topic]:''),
   insight:personal&&errorGrade(x)&&facts?insight(facts.topic):'',
   canReplay:!!lesson&&x.before>=x.after,topic:facts?.topic};
 }
 async function reviewMove(pos,job,own=false){
  if(!pos.idx)return {title:'Choisis un coup',lead:'Joue un coup ou sélectionne-le dans la liste de la partie. Je pourrai comparer la position avant et après.'};
  let i=pos.idx-1,ctx=api.context(i);
  if(own&&pos.side&&ctx?.move.color!==pos.side)ctx=i>0?api.context(--i):null;
  if(!ctx?.move)return {title:'Aucun coup de ton camp',lead:'Avance dans la partie pour retrouver ton premier coup.'};
  const source=pos.review?'Revue complète':'Analyse de la partie';
  const available=ctx.x&&ctx.x.k!=='unknown';
  if(!available){
   const before={...pos,fen:ctx.fen,position:api.history(i),over:false};
   const first=await calculate(before,job);
   if(first){
    const c=new Chess(ctx.fen);c.move(ctx.move);
    const after={...pos,fen:c.fen(),position:api.history(i+1),over:c.game_over()||(i+1===pos.idx&&pos.over)};
    const second=after.over?{s:c.in_checkmate()?{mate:0,cp:c.turn()==='w'?-10000:10000}:{cp:0},pv:[]}:await calculate(after,job);
    ctx={...ctx,x:makeGrade(ctx.fen,ctx.move,first,second),pv:first.pv,reply:second?.pv?.[0],replyPv:second?.pv||[]};
   }
  }
  valid(job);
  const known=ctx.x&&ctx.x.k!=='unknown',ours=pos.side===ctx.move.color;
  const build=level=>{
   const a=feedback(ctx,level,ours);
   if(!a)return {title:'Coup indisponible',lead:'Choisis un autre coup dans la liste.'};
   if(!known){a.action=ctx.move.san.endsWith('#')?'':unavailable(pos);a.lines=a.lines.slice(0,1);}
   a.source=camp(ctx.move.color)+' · '+(known?(available?source:'Stockfish · profondeur 15'):'Observation du plateau');
   if(a.canReplay&&(!pos.side||ours))a.replay=()=>api.replay(ctx,i);
   return a;
  };
  return {build,baseFen:ctx.fen,basePosition:api.history(i),baseIndex:i};
 }

 function branchBase(pos,old){
  if(!old?.baseFen)return pos;
  return {...pos,fen:old.baseFen,idx:old.baseIndex,position:old.basePosition,over:false};
 }
 async function compare(pos,job,request,previous){
  const c=new Chess(pos.fen),legal=candidates(c,request);
  if(!legal.length){
   const before=previous?.baseFen&&previous.baseFen!==pos.fen?branchBase(pos,previous):
    pos.idx?{...pos,fen:api.context(pos.idx-1)?.fen,idx:pos.idx-1,position:api.history(pos.idx-1),over:false}:null;
   const earlier=before?.fen&&candidates(new Chess(before.fen),request).length===1;
   return {title:'Ce coup n’est pas légal ici',lead:trait(c.turn())+'. Vérifie la case de départ et la destination.'+(c.in_check()?' Le roi est en échec.':''),
    retry:earlier?{before,request}:null};
  }
  if(legal.length>1){
   return {title:'Précise le coup',lead:'Plusieurs coups conviennent. Indique les cases et, si nécessaire, la pièce de promotion.',
    choices:legal.slice(0,6).map(m=>({label:C.frenchSan(m.san),from:m.from,to:m.to,prom:m.promotion})),choiceBase:pos};
  }
  const move=legal[0],code=uci(move),note=G.describe(pos.fen,code);
  c.move(move);
  const base=await calculate(pos,job);
  valid(job);
  const same=base?.pv[0]===code;
  const trial=same?base:await calculate(pos,job,code);
  const line=steps(pos.fen,trial?.pv||[code]),reference=base?steps(pos.fen,base.pv):[];
  // Les deux recherches partent du même camp et ont la même profondeur.
  const comparable=base&&trial?C.comparableCoachScore(base.s,trial.s,move.color):null;
  const x=makeGrade(pos.fen,move,base,trial);
  const lesson=x&&explanation({fen:pos.fen,move,x,pv:base.pv,reply:trial.pv[1],replyPv:trial.pv.slice(1)});
  const build=level=>{
   const title=c.in_checkmate()?'Échec et mat':c.in_draw()?'Nulle':x?.allowsMate?'Mat concédé':x?.missesMate?'Mat manqué':same?'Premier choix':comparable===true?'Bonne alternative':comparable===false?(x?.loss>=12?'Coup moins favorable':'Autre possibilité'):'Coup légal';
   const simple=level==='beginner';
   const verdict=simple?plain(lesson?.why||note.lead):lesson?.why||note.lead;
   const answer=line[1];
   const lead=compact([verdict,!lesson&&answer?'Réponse possible · '+answer.san+'. '+(level==='beginner'?'':answer.lead):'']);
   const remedy=lesson?.remedy||reference[0]?.lead;
   const action=c.in_checkmate()?'':!base||!trial?unavailable(pos):
    !same&&reference.length?'Stockfish préfère '+reference[0].san+'. '+(simple?plain(remedy):remedy):'';
   const proof=level==='advanced'&&x?'Indice pour '+who(move.color)+' · '+Math.round(x.before)+'/100 pour le premier choix et '+Math.round(x.after)+'/100 pour '+note.san+'.':'';
   const lines=[{title:'Ton idée',line:lesson?.actual||line}];
   if(!same&&trial&&reference.length&&!c.in_checkmate())lines.push({title:'Conseil',line:lesson?.better||reference,example:lesson?.parade});
   return {title:moveTitle(note)+' · '+title,lead,action,lines,habit:lesson?.habit,
    extra:compact([simple?(lesson?'':phraseFor(pos.fen,code)):note.extra,level==='advanced'?lesson?.trade:'',proof]),
    source:camp(move.color)+' · '+(base&&trial?'Comparaison à profondeur 15':'Observation du plateau')};
  };
  return {build,baseFen:pos.fen,basePosition:pos.position,baseIndex:pos.idx};
 }
 function exposure(board){
  const own=board.turn(),foe=own==='w'?'b':'w',targets=globalThis.CoachAcademyDeep.targets;
  const friends=[],enemies=[];
  for(const file of 'abcdefgh')for(let rank=1;rank<=8;rank++){
   const sq=file+rank,m=board.get(sq);
   if(m?.color===own&&m.type!=='k')friends.push({sq,type:m.type});
   if(m?.color===foe)enemies.push({sq,type:m.type,range:targets(board,sq)});
  }
  const value={p:1,b:3,n:3,r:5,q:9};
  for(const p of friends.sort((a,b)=>value[b.type]-value[a.type])){
   const enemy=enemies.find(m=>m.range.includes(p.sq));
   if(enemy)return cap(pieces[enemy.type])+' en '+enemy.sq+' vise '+pieces[p.type]+' en '+p.sq+'. Cette pression ne prouve pas une perte de matériel.';
  }
  return 'Je ne vois pas de pièce directement visée dans ton camp. Vérifie aussi les menaces en plusieurs coups.';
 }
 async function recommend(pos,job,kind){
  const c=new Chess(pos.fen),side=c.turn(),phase=C.phaseOf(pos.fen);
  if(pos.over)return {title:'Partie terminée',lead:ending(c)+' Reviens au coup précédent pour essayer une autre idée.'};
  const book=kind==='opening'?opener(pos):null;
  const result=book||savedLine(pos)||await calculate(pos,job,null,16);
  valid(job);
  const line=steps(pos.fen,result?.pv),[first,second,third]=line;
  const danger=kind==='threat'?C.positionThreat(Chess,pos.fen)?.text||(c.in_check()?'Le roi des '+camp(side)+' est en échec. Il faut le protéger immédiatement.':exposure(c)):'';
  if(!first)return {title:trait(side),lead:danger||unavailable(pos),action:danger?unavailable(pos):''};
  const build=level=>{
   const simple=level==='beginner',deep=level==='advanced';
   const reason=simple?plain(first.lead):first.lead;
   const lead=kind==='threat'?danger:kind==='opening'&&book?.transposed?'Tu retrouves ton ouverture par un autre ordre de coups. '+reason:reason;
   const goal=kind==='plan'||kind==='opening';
   let action='';
   if(kind==='threat')action='Stockfish propose '+first.san+'. '+first.lead;
   else if(!simple&&goal&&second&&third)action='Si '+who(second.m.color)+' jouent '+second.san+', envisage '+third.san+'. '+third.lead;
   else if(second&&!simple)action='Réponse possible · '+second.san+'. '+second.lead;
   const source=result.source||'Stockfish';
   const title=kind==='threat'?'Points à surveiller':kind==='opening'&&book?'Ton répertoire':kind==='plan'||kind==='opening'?(phase==='op'?'Plan d’ouverture':phase==='end'?'Plan de finale':'Plan de jeu'):'Coup conseillé';
   const more=compact([simple?phraseFor(pos.fen,result.pv[0]):first.extra,deep||!second?first.risk:'']);
   return {title:title+' · '+moveTitle(first),lead,action,extra:more,lines:[{title:'Suite possible',line}],
    source:trait(side)+' · '+source+(result.d?' · profondeur '+result.d:'')};
  };
  return {build,baseFen:pos.fen,basePosition:pos.position,baseIndex:pos.idx};
 }

 // Une seule discussion par position. Aucun texte saisi n'est persisté.
 const css=document.createElement('link');
 css.rel='stylesheet';css.href='coach-ai.css?v=21.0.0';document.head.append(css);
 const card=node('section','card mc-panel hide');card.id='coachAiCard';
 const header=node('div','mc-head'),title=node('h3','panel-title','Coach IA'),badge=node('span','mc-tag');
 title.id='coachAiTitle';card.setAttribute('aria-labelledby',title.id);
 const reviewAction=button('Revue complète',()=>api.reviewGame());
 header.append(title,badge,reviewAction);
 const menu=node('div','mc-menu'),message=node('p','mc-status small mut'),reply=node('div','mc-answer');
 const footer=node('div','mc-actions'),past=node('details','mc-past'),pastTitle=node('summary','','Questions précédentes');
 past.append(pastTitle);past.hidden=true;
 message.id='coachAiStatus';message.setAttribute('role','status');
 reply.id='coachAiReply';reply.setAttribute('aria-live','polite');reply.setAttribute('aria-atomic','true');
 const dialog=questionForm('Question sur la position affichée','Et si je joue Cf3 ?',q=>ask(q));
 dialog.form.id='coachAiForm';dialog.field.id='coachAiQuestion';
 const explain=button('Expliquer le coup',()=>ask('Explique ce coup','mistake'),true);
 const best=button('Meilleur coup',()=>ask('Quel est le meilleur coup ?','best'));
 const threats=button('Menaces',()=>ask('Quelles sont les menaces ?','threat'));
 const plan=button('Plan de jeu',()=>ask('Quel plan suivre ?','plan'));
 const opening=button('Ouverture',()=>ask('Quel plan d’ouverture ?','opening'));
 const predict=button('Prévoir la réponse',()=>ask('Prévoir la réponse','predict'));
 menu.append(explain,best,threats,plan,opening,predict);
 const cancel=button('Annuler le calcul',()=>pause());cancel.hidden=true;
 const brief=node('div','mc-brief');brief.hidden=true;
 card.append(header,brief,menu,dialog.form,message,cancel,reply,footer,past);
 $('anaEngineCard').before(card);
 let active=null,previous=null,shown=null,activeLevel=null,lineAt=0,stepAt=0;
 function setThinking(on){
  thinking=on;cancel.hidden=!on;
  card.setAttribute('aria-busy',String(on));
 }
 function clearConversation(){
  previous=null;shown=null;lineAt=stepAt=0;activeLevel=null;
  reply.replaceChildren();footer.replaceChildren();
  past.replaceChildren(pastTitle);past.hidden=true;
  message.textContent='';dialog.field.value='';
 }
 function pause(){
  ++serial;api.cancel();
  if(thinking)message.textContent='Calcul arrêté. Tu peux reprendre avec une nouvelle question.';
  setThinking(false);
 }
 function leave(){
  pause();active=null;clearConversation();card.classList.add('hide');
 }
 let reportGame=null,reportSide=null,point=0,report=null;
 function reviewSummary(pos){
  brief.replaceChildren();brief.hidden=true;
  const game=pos.review;
  if(!game||pos.busy){reportGame=report=null;return;}
  if(reportGame!==game||pos.side&&pos.side!==reportSide){
   reportGame=game;reportSide=pos.side||null;report=null;point=0;
  }
  if(!report)report=C.coachTurningPoints(Chess,game,reportSide);
  const {evaluated,major,firstChoice,missed,points}=report;
  brief.hidden=false;
  brief.append(node('strong','','Bilan de la partie · '+(reportSide?camp(reportSide):'Les deux camps')));
  if(!pos.side){
   const filters=node('div','mc-actions');
   for(const side of [null,'w','b']){
    const b=button(side?camp(side):'Tous',()=>{
     reportSide=side;report=null;point=0;reviewSummary(active);
    },side===reportSide);
    b.setAttribute('aria-pressed',String(side===reportSide));filters.append(b);
   }
   brief.append(filters);
  }
  if(!evaluated){brief.append(node('p','small','Aucun coup évalué pour ce camp.'));return;}
  const count=(n,label)=>n+' '+label+(n>1?'s':'');
  brief.append(node('p','small',count(evaluated,'coup')+' · '+firstChoice+(firstChoice>1?' premiers choix':' premier choix')+' · '+major+(major>1?' erreurs majeures':' erreur majeure')+' · '+missed+(missed>1?' occasions manquées':' occasion manquée')));
  if(!points.length){brief.append(node('p','small','Aucune erreur significative détectée sur les coups évalués.'));return;}
  const tabs=node('div','mc-actions');
  points.forEach(({i},n)=>{
   const m=game.mvs[i],num=game.fens[i].split(' ')[5]+(m.color==='w'?'. ':'… ');
   const b=button(num+C.frenchSan(m.san),()=>{point=n;reviewSummary(active);},point===n);
   b.setAttribute('aria-pressed',String(point===n));tabs.append(b);
  });
  const row=points[point],i=row.i,ctx=api.context(i);
  if(!ctx?.move)return;
  const facts=concrete(ctx),topic=ctx.x.missesMate||ctx.x.allowsMate?'mate':facts?.topic||'calculation';
  brief.append(node('strong','',point===0?'Moment prioritaire':'Moment '+(point+1)+' sur '+points.length),tabs);
  const phase={op:'Ouverture',mid:'Milieu de partie',end:'Finale'}[row.phase];
  brief.append(node('p','',row.reason+' · '+phase+' · '+name(topic)),node('p','small',habit[topic]));
  const proof=reportSide===pos.side&&reportSide?insight(topic):'';
  if(proof)brief.append(node('p','small mut',proof));
  const actions=node('div','mc-actions');
  if(errorGrade(ctx.x)&&ctx.x.before>=ctx.x.after)actions.append(button('Rejouer sans indice',()=>api.replay(ctx,i),true));
  actions.append(button('Comprendre',async()=>{
   api.inspect(i);await ask('Explique ce coup','mistake');
   if(active?.review===game&&active.idx===i+1)reply.scrollIntoView?.({block:'nearest'});
  }));
  brief.append(actions);
  if(point===0)brief.append(button('Travailler ce thème',()=>api.train(topic)));
 }
 function onBoard(current){
  const pos=api.position(current);
  if(!pos){leave();return;}
  const changed=!active||active.position!==pos.position||active.review!==pos.review||
    active.total!==pos.total||active.side!==pos.side||active.busy!==pos.busy||active.engine!==pos.engine;
  active=pos;card.classList.remove('hide');
  if(!changed)return;
  pause();clearConversation();
  const turn=pos.fen.split(' ')[1];
  badge.textContent=pos.over?'Partie terminée':trait(turn);
  reviewAction.hidden=!pos.total||!!pos.review&&!pos.busy;
  reviewAction.textContent=pos.busy?'Arrêter la revue':'Revue complète';
  const recent=pos.history.at(-1);
  explain.hidden=!recent;
  if(recent)explain.textContent='Expliquer '+C.frenchSan(recent);
  best.hidden=plan.hidden=threats.hidden=predict.hidden=pos.over;
  opening.hidden=pos.over||C.phaseOf(pos.fen)!=='op';
  plan.hidden=pos.over||!opening.hidden;
  for(const n of [...menu.children,dialog.field,dialog.send])n.disabled=pos.busy;
  reviewSummary(pos);
  if(pos.busy)message.textContent=unavailable(pos);
  else if(pos.over)message.textContent=ending(new Chess(pos.fen));
  else message.textContent='Propose un coup ou demande qui contrôle une case.';
 }
 function focusAnalysis(){
  onBoard();
  if(!active)return;
  card.scrollIntoView?.({block:'start'});
  title.tabIndex=-1;title.focus?.({preventScroll:true});
  if(!active.busy&&!shown&&!thinking&&active.idx)ask('Explique ce coup','mistake');
 }
 function openAnalysis(question){
  api.startAnalysis();
  if(!active){
   $('anaBoard').scrollIntoView?.({block:'center'});
   return;
  }
  card.scrollIntoView?.({block:'center'});
  if(typeof question==='string')ask(question);
  else if(!active.busy)dialog.field.focus({preventScroll:true});
 }
 function archive(){
  if(!shown||!previous)return;
  const entry=node('div','mc-old');
  entry.append(node('b','',previous.question),node('p','small',compact([shown.title,shown.lead,shown.action])));
  past.append(entry);past.hidden=false;
  while(past.children.length>5)past.children[1].remove();
 }
 function display(result,level=api.level(),speak=true){
  lineAt=stepAt=0;activeLevel=level;
  const data=result.build?result.build(level):result;
  shown=data;reply.replaceChildren();footer.replaceChildren();
  message.textContent=data.source||'';
  reply.append(node('h4','mc-title',data.title));
  for(const copy of [data.lead,data.action,data.extra])if(copy)reply.append(node('p','',copy));
  if(data.habit)reply.append(node('p','mc-key',data.habit));
  if(data.insight)reply.append(node('p','small mut',data.insight));
  const lines=data.lines?.filter(x=>x.line?.length)||[];
  for(const entry of lines){
   const row=node('div','mc-line'),caption=node('div');
   caption.append(node('small','mut',entry.title+(entry.example?' · exemple':'')),
    node('strong','',shortLine(entry.line,level==='beginner'?1:level==='advanced'?5:3)));
   const b=diagram('Voir',entry.line);
   b.setAttribute('aria-label','Voir sur l’échiquier · '+entry.title);
   row.append(caption,b);reply.append(row);
  }
  if(data.replay)footer.append(button('Rejouer la position',data.replay,true));
  if(data.prediction)footer.append(button('Prévoir à nouveau',()=>api.predict(data.prediction),true));
  if(data.train)footer.append(button('Exercice ciblé',()=>api.train(data.train),true));
  if(data.retry)footer.append(button('Essayer avant le coup',()=>ask(result.question,'candidate',data.retry)));
  for(const choice of data.choices||[])footer.append(button(choice.label,()=>ask(choice.label,'candidate',{request:choice,before:data.choiceBase})));
  if(lines[0]?.line.length>1)footer.append(button('Et après ?',()=>advance(0)));
  if(lines[1]?.line.length>1)footer.append(button('Suite de '+lines[1].line[0].san,()=>advance(1)));
  if(result.build){
   if(level!=='beginner')footer.append(button('Plus simple',()=>display(result,'beginner')));
   if(level!=='advanced')footer.append(button('Approfondir',()=>display(result,'advanced')));
  }
  if(speak)api.speak(compact([data.title,data.lead,data.action,data.habit]));
 }
 function advance(index=lineAt){
  const choice=shown?.lines?.[index];
  if(!choice?.line?.length)return;
  if(index!==lineAt){lineAt=index;stepAt=0;}
  const line=choice.line;
  if(stepAt+1>=line.length){api.diagram(line,stepAt,api.orientation());return;}
  stepAt++;
  const note=line[stepAt];
  const box=node('div','mc-follow');
  box.append(node('strong','',choice.title+' · '+moveTitle(note)),node('p','',note.lead));
  if(activeLevel==='advanced'&&note.extra)box.append(node('p','small',note.extra));
  box.append(diagram('Voir ce coup',line,stepAt));
  reply.querySelector('.mc-follow')?.remove();reply.append(box);
  api.speak(note.san+'. '+note.lead);
 }

 function afterSuggestion(pos){
  const line=shown?.lines?.[lineAt]?.line;
  if(!previous?.basePosition||!line?.[stepAt])return null;
  const played=line.slice(0,stepAt+1),fen=played.at(-1).after;
  const base=previous.basePosition;
  const position=base+(base.includes(' moves ')?' ':' moves ')+played.map(n=>uci(n.m)).join(' ');
  return {...pos,fen,position,idx:previous.baseIndex+played.length,over:new Chess(fen).game_over(),review:null};
 }
 function adviceFor(pos){
  const stats=api.stats(),topic=stats.diagnostic.priority||api.topic();
  const next=api.session()?.items.find(x=>x.result===null);
  const proof=insight(topic,stats,true);
  return {title:name(topic),lead:proof||'Je n’ai pas encore assez de parties analysées pour confirmer une habitude.',
   action:habit[topic],extra:next?'Tu as une séance à reprendre.':'',train:topic};
 }
 async function respond(pos,q,forced,options,job){
  if(!forced&&api.personal){const answer=api.personal(q);if(answer)return answer;}
  const words=normal(q),kind=forced||intent(words);
  if(!forced&&/prendre|je prends|capture/.test(words)&&!pos.over){
   const parsed=parseQuestion(pos.fen,q);
   if(parsed.kind==='take'||parsed.moves){
    const moves=parsed.moves||new Chess(pos.fen).moves({verbose:true}).filter(m=>m.captured);
    if(!moves.length)return {title:'Prise impossible',lead:'Il n’y a aucune capture légale correspondante pour le camp au trait.'};
    if(moves.length===1)return compare(pos,job,{from:moves[0].from,to:moves[0].to,prom:moves[0].promotion},previous);
    return {title:'Quelle prise veux-tu vérifier ?',lead:'Choisis une prise pour comparer ses conséquences.',choiceBase:pos,
     choices:moves.map(m=>({from:m.from,to:m.to,prom:m.promotion,label:C.frenchSan(m.san)}))};
   }
  }
  const request=options?.request||(!forced?proposal(q):null);
  const sq=words.match(/\b([a-h][1-8])\b/);
  if(!forced&&sq&&/qui |vis[eé]|control|protege|defend|attaque|menac|en prise|quelle piece|case/.test(words)&&!/si je|si (?:les|il|elle)|et si|je joue|jouer|apres/.test(words))return squareAdvice(pos,sq[1]);
  if(kind==='habit'&&!request)return adviceFor(pos);
  if(kind==='predict'||/prevoir|anticiper|deviner|teste moi|entraine moi/.test(words)&&!request){
   if(pos.over)return {title:'Partie terminée',lead:'Reviens à un coup précédent pour t’exercer.'};
   const result=savedLine(pos)||await calculate(pos,job,null,15);
   const sequence=steps(pos.fen,result?.pv);
   if(sequence.length<2)return sequence.length&&new Chess(sequence[0].after).game_over()?
    {title:'La partie se termine ici',lead:sequence[0].lead,lines:[{title:'Dernier coup',line:sequence}]}:
    {title:'Pas de réponse à prévoir',lead:result?'La variante ne contient qu’un coup. Essaie une autre position.':unavailable(pos)};
   return {title:'Après '+sequence[0].san,lead:'À toi de trouver la réponse adverse sur le deuxième échiquier.',prediction:sequence};
  }
  if(request){
   const current=pos.idx&&api.context(pos.idx-1);
   if(current&&/^(pourquoi |explique |mon coup |erreur |comment )/.test(words)&&!/pas |au lieu|a la place/.test(words)){
    const match=candidates(new Chess(current.fen),request);
    if(match.length===1&&uci(match[0])===uci(current.move))return reviewMove(pos,job);
   }
   let start=options?.before||pos;
   if(!options&&/(?:il |elle |adversaire |noirs |blancs )(?:joue|repon|font|fait)|(?:s )?il prend|en reponse/.test(words)){
    const after=afterSuggestion(pos);
    if(after&&(!/noirs /.test(words)||after.fen.split(' ')[1]==='b')&&(!/blancs /.test(words)||after.fen.split(' ')[1]==='w'))start=after;
   }else if(!options&&/a la place|au lieu|j avais joue|j aurais|avant mon coup|plutot/.test(words)&&current){
    start=previous?.baseFen&&previous.baseFen!==pos.fen?branchBase(pos,previous):{...pos,fen:current.fen,idx:pos.idx-1,position:api.history(pos.idx-1),over:false};
   }
   if(start.over)return {title:'Partie terminée',lead:'Reviens au coup précédent pour essayer une autre idée.'};
   return compare(start,job,request,previous);
  }
  if(kind==='mistake'||kind==='why')return reviewMove(pos,job,/\b(mon|ma|moi|je|j ai)\b/.test(words));
  if(['best','opening','threat','plan'].includes(kind))return recommend(pos,job,kind);
  return {title:'Précise ta question',lead:'Essaie « Pourquoi ce coup ? », « Et si je joue Cf3 ? » ou « Qui défend e4 ? ». Je peux aussi expliquer tes habitudes.'};
 }
 async function ask(question,forced=null,options=null){
  const pos=api.position();if(!pos||pos.busy)return;
  if(active?.position!==pos.position)onBoard();
  const job=++serial;api.cancel();api.quiet();
  const follow=forced?null:intent(normal(question));
  if(previous&&shown&&!proposal(question)){
   if(follow==='next'&&shown.lines?.[lineAt]?.line?.length){
    setThinking(false);
    const line=shown.lines[lineAt].line;
    if(stepAt+1<line.length){message.textContent=shown.source||'';advance();}
    else{
     const end=new Chess(line.at(-1).after);
     message.textContent=end.game_over()?ending(end):'Fin de la variante disponible. Tu peux proposer une réponse adverse ou examiner la position.';
    }
    return;
   }
   if(follow==='show'&&shown.lines?.[lineAt]?.line?.length){setThinking(false);message.textContent=shown.source||'';api.diagram(shown.lines[lineAt].line,stepAt,api.orientation());return;}
   if(['easy','deep','why'].includes(follow)&&previous.build){
    setThinking(false);
    if(follow==='why'&&stepAt){
     const n=shown.lines[lineAt].line[stepAt];
     const box=reply.querySelector('.mc-follow');
     if(box){box.replaceChildren(node('strong','',moveTitle(n)),node('p','',compact([n.lead,n.extra,n.risk])),diagram('Voir ce coup',shown.lines[lineAt].line,stepAt));api.speak(box.textContent);return;}
    }
    lineAt=stepAt=0;display(previous,follow==='easy'?'beginner':'advanced');return;
   }
  }
  setThinking(true);message.textContent='Je regarde la position…';
  try{
   const result=await respond(pos,question,forced,options,job);
   valid(job);
   if(api.position()?.position!==pos.position)return;
   archive();lineAt=stepAt=0;
   previous={...result,question};display(previous);
   if(result.prediction)api.predict(result.prediction);
  }catch(e){
   if(e!==stale&&job===serial){
    previous=shown=null;reply.replaceChildren();footer.replaceChildren();
    message.textContent='Je n’ai pas pu analyser cette position. Sélectionne un coup de la partie ou relance le moteur.';
   }
  }finally{if(job===serial)setThinking(false);}
 }
 $('anaOn').addEventListener('change',()=>onBoard());
 return {onBoard,leave,pause,onSession,onTraining,onFinish,practiceAnswer,retryTip,hint,focusAnalysis,parseQuestion,pressure:exposure};
});
})();
