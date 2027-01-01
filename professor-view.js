/* Le prof réutilise le plateau, la voix et le moteur de l'application. */
(function(root){
 'use strict';
 root.createProfessorView=function(api){
const confirmChoice=message=>confirm(globalThis.CoachLang?.t(message)??message);
  const {$,C,D,A,G,Chess,eng,esc,get,go,say,toast}=api;
  const P=root.createProfessor(api),text=(id,copy)=>{$(id).textContent=copy||'';};
  const hide=(id,flag)=>{$(id).hidden=!!flag;};
  const levels=['','Pas à pas','Intermédiaire','Avancé'];
  const date=t=>new Date(t).toLocaleString(globalThis.CoachLang?.locale||'fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  const lessonName=id=>P.byId(id)?.title||'Cours particulier';
  const scope=()=>get().classroom;
  let board=null,course=null,pick=null,serial=0,busy=false,wrong=new Set(),preview=null;
  let points=null,written=false,chosen=[],replay=null;
  const active=()=>scope().active;
  const step=()=>course?.steps[active()?.step];
  const live=()=>api.routeNow()==='coach/prof'&&!!course&&!!active()&&!$('profClass').hidden;
  const canPlay=()=>live()&&!busy&&!preview&&!active().answer&&!step()?.quiz;
  function stop(){
   serial++;eng.cancel('prof');busy=false;preview=null;replay=null;hide('profReplay',true);
   board?.cancelDrag();board?.finishFlight();
  }
  function persist(a){
   get().classroom={...scope(),active:a};
   if(!api.save())toast('La reprise n’a pas pu être enregistrée sur cet appareil.');
  }
  function panel(name){
   for(const id of ['profIntro','profClass','profFinish'])hide(id,id!==name);
   hide('profBook',name==='profClass'||!Object.keys(scope().book).length);
  }
  function book(){
   const list=Object.entries(scope().book).filter(([id])=>P.byId(id)).sort((a,b)=>a[1].due-b[1].due);
   const due=list.filter(([,r])=>r.due<=Date.now()).length;
   text('profBookTitle','Mon carnet · '+list.length+' cours'+(due?' · '+due+' à revoir':''));
   $('profList').innerHTML=list.map(([id,r])=>'<button type="button" data-lesson="'+esc(id)+'"><b>'+esc(lessonName(id))+'</b><span>'+
    esc((r.helped.length?'À travailler · '+r.helped.map(k=>P.labels[k]).join(', '):r.box>=2?'Réussi à distance':'Réussi sans aide')+
    (r.due<=Date.now()?' · À revoir maintenant':' · '+date(r.due)))+'</span></button>').join('');
  }
  function home(){
   const a=active(),rec=Object.entries(scope().book).filter(([id,r])=>P.byId(id)&&r.due<=Date.now()).sort((a,b)=>a[1].due-b[1].due)[0];
   text('homeProfTitle',a?'Reprendre mon cours':rec?'Réviser avec le prof':'Mon cours particulier');
   text('homeProfHint',a?lessonName(a.id):rec?lessonName(rec[0]):'Observer, jouer, expliquer');
  }
  function recommend(p){return P.recommend(get(),api.level(),api.priority(),Date.now(),p);}
  function intro(){
   api.silence();stop();course=null;
   let a=active(),draft=a&&P.build(a,get());
   if(a&&!draft){
    toast('La position d’origine est indisponible. Ton carnet est conservé.');
    persist(null);a=null;
   }
   pick=a?{id:a.id,p:draft.p,why:'Ta place est gardée à l’étape '+(a.step+1)+' sur '+draft.steps.length+'.'}:recommend();
   const l=P.byId(pick.id),p=pick.p;
   text('profLabel',(a?'Reprise':p?'À partir de ta partie':'Cours particulier')+' · '+levels[a?.level||api.level()]);
   text('profTitle',p&&!a?'À toi de repérer le danger':l.title);
   text('profReason',pick.why);
   text('profSource',p?p.src:l.study.ref+' · Observe, joue puis explique ton coup. Je te proposerai ensuite une position différente.');
   $('profDiagram').innerHTML=api.diagram(p?.fen||l.study.fen);
   text('profCaption',p?'Avant le coup à revoir':l.study.ref);
   text('profStart',a?'Reprendre le cours':'Commencer le cours');
   $('profPick').value='auto';$('profLevel').value='auto';$('profSettings').open=false;
   book();panel('profIntro');
  }
  function route(id){
   if(id!=='coach/prof'){
    if(course)stop();course=null;
    if(id==='home')home();
    return;
   }
   intro();
  }
  function begin(id,p=null,level=api.level(),resume=false,focus=null){
   const old=active(),l=P.byId(id);
   if(!l||p&&!P.eligible(p))return toast('Cet exemple est indisponible.');
   if(old&&!resume&&!confirmChoice('Changer de cours ? La position en cours sera remplacée. Tes cours terminés resteront dans le carnet.'))return;
   const a=old&&resume?old:P.seed(get(),id,level,p,focus);
   const plan=P.build(a,get());
   if(!plan)return toast('Cette position n’est plus disponible.');
   if(api.routeNow()!=='coach/prof')go('coach/prof');
   stop();course=plan;wrong.clear();written=false;
   if(a!==old)persist(a);
   board??=api.makeBoard($('profBoard'),{canMove:canPlay,color:()=>step()?.side,onMove:move});
   panel('profClass');render(true);
  }
  function correction(p){
   if(!P.eligible(p))return toast('Choisis un coup avec une erreur évaluée.');
   const plan=recommend(p);
   begin(plan.id,p,api.level(),active()?.key===P.keyOf(p)&&(!active().origin||active().origin===P.originOf(p)));
  }
  function teach(id){begin(id,null,api.level(),active()?.id===id&&!active()?.key);}
  function planGrade(focus,data=api.grades()){
   const plan=P.gradePlan(get(),data,focus,api.level());
   if(!plan)return null;
   const {row,p,side,counter,id}=plan,a=active();
   const resume=a?.focus===focus&&a.id===id&&(p?a.origin===P.originOf(p):!a.key);
   const score=row.score===null?'À découvrir':row.score.toLocaleString(globalThis.CoachLang?.locale||'fr-FR')+' / 10'+(row.reliable?'':' · provisoire');
   const title=row.label+' · '+score;
   const total=row.n?(row.n-row.e)+' coup'+(row.n-row.e>1?'s':'')+' sans erreur majeure sur '+row.n+'. ':'';
   let detail,source;
   if(p){
    const m=new Chess(p.fen).move(C.uciObj(p.coachEvidence.played));
    detail=total+'Tu as joué '+P.san(m)+' avec les '+P.colors[side]+'. '+
     (counter?'Joue la réponse adverse, puis corrige ton coup.':'Repère le danger, puis corrige ton coup.');
    source='Position de '+p.src;
   }else{
    detail=total+(!row.n?'Aucun coup évalué pour ce thème. ':row.e?'Je ne peux pas relier cette note à une position vérifiée. ':'')+
     'Essaie une position guidée, puis retrouve le plan sur un autre échiquier.';
    source='Exemple du prof · '+lessonName(id);
   }
   return {...plan,title,detail,source,resume,label:resume?'Reprendre le cours':p?'Rejouer ce moment':'Essayer le cours'};
  }
  function studyGrade(focus){
   if(api.grading())return toast('Attends la fin de l’analyse ou arrête-la dans Progrès.');
   const plan=planGrade(focus);
   if(plan)begin(plan.id,plan.p,api.level(),plan.resume,focus);
  }
  function actualLine(){
   const p=course?.p;
   if(!p)return [];
   const game=api.games().find(g=>p.id===g.id+':'+(p.coachEvidence.ply-1));
   return P.gameLine(p,game);
  }
  function feedback(title='',body='',tone='info',voice=true){
   const box=$('profFeedback');
   box.dataset.tone=tone;
   box.innerHTML=title?'<b>'+esc(title)+'</b>'+esc(body):'';
   if(title&&voice)say(title+'. '+body);
   if(title&&!busy&&window.innerWidth<761)box.scrollIntoView?.({block:'nearest'});
  }
  function controls(){
   const a=active(),s=step(),done=!!a.answer,final=a.step===course.steps.length-1;
   const next=course.steps[a.step+1];
   hide('profNext',!done||busy);
   text('profNext',final?'Voir mon bilan':next?.skill==='fix'?'Corriger mon coup':next?.skill==='predict'?'Prévoir sa réponse':
    next?.skill==='explain'?'Expliquer mon coup':next?.skill==='apply'&&next.ply===0?'Essayer sur une autre position':
    next?.replyNote&&!s.reply?'Voir la réponse adverse':'Continuer');
   hide('profHint',done||busy||preview||a.hint>=(s.quiz?2:3));
   text('profHint',a.hint===0?'Un indice':a.hint===1&&!s.quiz?'Quelle pièce ?':'Voir la solution');
   hide('profShow',done||busy||preview||a.hint<(s.quiz?2:3));
   text('profShow',s.quiz?'Valider avec le prof':'Jouer avec le prof');
   hide('profExplain',busy||preview||replay||!done&&a.hint>0);
   text('profExplain',done?(s.played?'Comparer les suites':'Pourquoi ?'):'Je bloque');
   hide('profDesk',busy||preview);
   hide('profFind',busy||done||!s.quiz||s.skill!=='spot'||!!a.hint||new Chess(s.fen).game_over());
   text('profHelpStatus',done?'':a.helped.includes(s.skill)?'Étape accompagnée. Prends le temps de réessayer.':
    'Un indice, une question ou une correction compte comme une aide.');
  }
  function boardAt(s,answered){
   const c=new Chess(s.fen);let last=s.last;
   if(answered){
    if(s.reply)last=c.move(C.uciObj(s.reply));
    else if(!s.quiz)last=c.move(C.uciObj(active().answer));
   }
   board.flip(s.side);
   board.setChess(c,last,answered&&!s.quiz?(c.in_checkmate()?'mate':'solution'):null);
   if(answered&&s.quiz){
    const u=s.quiz.afterArrow||s.quiz.arrow;
    if(u)board.arrows([C.uciObj(u)]);
   }
  }
  function clue(s){
   const a=active();
   if(!a.hint)return;
   if(!s.quiz&&a.hint===2){board.sel=s.expected.slice(0,2);board.render();}
   if(!s.quiz&&a.hint===3)board.arrows([C.uciObj(s.expected)]);
   const title=a.hint===(s.quiz?2:3)?'On le fait ensemble':'Piste '+a.hint;
   feedback(title,P.hintFor(s,a.hint,course.l));
  }
  function solvedText(s){
   const a=active();
   if(s.quiz)return [s.quiz.choices[s.quiz.correct],s.quiz.explanation];
   const u=a.answer,m=new Chess(s.fen).move(C.uciObj(u)),name=P.san(m),idea=G.describe(s.fen,u,'exercise');
   if(s.counter){
    const actual=actualLine()[1];
    const played=actual===u?'Ton adversaire a joué ce coup.':actual?
     'Dans la partie, ton adversaire a joué '+P.san(new Chess(s.fen).move(C.uciObj(actual)))+'.':'';
    const result=m.san.endsWith('#')?'Échec et mat':u===s.expected?'Réponse trouvée':'Autre solution validée';
    return [name+' · '+result,[idea.lead,played].filter(Boolean).join(' ')];
   }
   if(s.played){
    const played=G.describe(s.fen,s.played,'exercise'),contrast=G.contrast(played,idea);
    const alt=u!==s.expected;
    return [name+(alt?' · Autre solution validée':' · Correction'),(contrast?contrast+' ':'')+idea.lead+
     (alt?' La revue proposait '+G.describe(s.fen,s.expected).san+'.':'')];
   }
   if(s.skill==='choose'&&s.ply===0)return [name+' · À toi de l’expliquer','Garde cette position en tête. Qu’est-ce qui a changé ?'];
   return [name+(m.san.endsWith('#')?' · Échec et mat':' · Plan appliqué'),u===s.expected?s.note:idea.lead];
  }
  function paintPoints(){
   const picking=points&&!written;
   for(const [sq,node] of Object.entries(board.cells)){
    const allowed=picking&&points.cells.includes(sq),on=allowed&&chosen.includes(sq);
    node.classList.toggle('prof-target',!!allowed);
    node.classList.toggle('prof-picked',!!on);
    if(allowed)node.setAttribute('aria-pressed',String(!!on));
   }
   hide('profPoint',!picking);
   hide('profMode',!points);
   text('profMode',written?'Répondre sur le plateau':'Afficher les choix écrits');
   hide('profChoices',picking);
   if(!picking)return;
   text('profPointText',chosen.length?'Ta sélection · '+chosen.join(' et '):
    points.size===1?'Touche une case entourée.':'Choisis deux cases entourées.');
   $('profValidate').disabled=chosen.length!==points.size;
  }
  function point(sq){
   if(!live()||!points||written||active().answer||!points.cells.includes(sq))return;
   if(chosen.includes(sq))chosen=chosen.filter(x=>x!==sq);
   else chosen=[...chosen,sq].slice(-points.size);
   paintPoints();
  }
  $('profBoard').onclick=e=>point(e.target.closest('[data-sq]')?.dataset.sq);
  $('profBoard').onkeydown=e=>{
   if(!e.repeat&&(e.key==='Enter'||e.key===' '))point(e.target.closest('[data-sq]')?.dataset.sq);
  };
  $('profMode').onclick=()=>{
   if(!live()||!points)return;
   chosen=[];written=!written;board.render();paintPoints();
  };
  $('profValidate').onclick=()=>{
   if(!live()||!points||chosen.length!==points.size||written)return;
   const i=points.sets.findIndex(s=>s.join()===chosen.slice().sort().join());
   if(i<0||wrong.has(i)){hint();return;}
   answer(i);
  };
  function render(focus=false){
   const a=active(),s=step(),done=!!a.answer;
   preview=null;replay=null;hide('profReplay',true);
   text('profCount',(a.step+1)+' / '+course.steps.length+' · '+(s.quiz?'Question':'Échiquier'));
   text('profStage',s.stage);
   $('profTrack').innerHTML=course.steps.map((_,i)=>'<i class="'+(i<a.step||i===a.step&&done?'past':i===a.step?'now':'')+'"></i>').join('');
   text('profRef',s.ref);
   const q=s.quiz?.prompt||s.prompt;
   text('profQuestion',q);
   let ctx='';
   if(s.replyNote)ctx='Réponse possible · '+s.replyNote;
   else if(s.skill==='apply'&&!s.ply)ctx='Nouvelle position. À toi de retrouver l’idée sans flèche.';
   else if(s.skill==='see'&&!s.last)ctx=(course.p?'Exemple complémentaire · ':'')+course.l.title;
   else if(s.skill==='choose'&&a.level===1)ctx=course.l.theory;
   else if(s.skill==='fix')ctx=(a.counter?'Tu reprends les ':'Joue pour les ')+P.colors[s.side]+'.';
   else if(s.counter)ctx='Changement de camp. Tu joues les '+P.colors[s.side]+'.';
   else if(s.skill==='spot'&&s.last)ctx='Regarde la position du point de vue adverse.';
   text('profContext',done?'':ctx);
   $('profChoices').innerHTML=!done&&s.quiz?s.quiz.choices.map((v,i)=>'<button type="button" class="btn sec" data-option="'+i+'"'+
    (wrong.has(i)?' aria-disabled="true"':'')+'>'+esc(v)+'</button>').join(''):'';
   boardAt(s,done);
   points=done?null:P.pointChoices(s.quiz);chosen=[];
   if(focus)written=a.level===1;
   paintPoints();controls();
   feedback();
   if(done){
    const [title,body]=solvedText(s);
    feedback(title,body,'ok',false);
    if(s.quiz)say(title+'. '+body);
    else say(body,G.describe(s.fen,a.answer,'exercise'));
    $('profNext').focus?.({preventScroll:true});
   }else if(a.hint)clue(s);
   else if(focus)say([ctx,q].filter(Boolean).join(' '));
   if(focus){
    $('profQuestion').focus?.({preventScroll:true});
    $('profClass').scrollIntoView?.({block:'start'});
   }
  }
  function help(){
   if(live()&&!active().answer){
    persist(P.aided(active(),step()));controls();
   }
  }
  function hint(){
   if(!live()||active().answer||busy||preview)return;
   const a=active(),s=step();
   persist(P.aided(a,s,Math.min(s.quiz?2:3,a.hint+1)));
   render();
  }
  // Les anciennes analyses ne conservaient pas la réplique. Recalculer
  // uniquement cette position et laisser le questionnaire si le calcul échoue.
  $('profFind').onclick=async()=>{
   if(!live()||busy||$('profFind').hidden)return;
   const state=get(),a=active(),s=step(),job=++serial,depth=12;
   if(!eng.ok)return feedback('Le moteur est indisponible','Essaie à nouveau dans un instant ou réponds à la question.');
   busy=true;controls();hide('profChoices',true);
   feedback('Je cherche une réponse avec Stockfish…','','info',false);
   let line;
   try{
    const result=await eng.run(s.fen,{key:'prof',depth,urgent:true});
    line=C.coachEngineLine(Chess,s.fen,result,depth);
   }catch{}
   if(job!==serial||!live()||state!==get()||a!==active())return;
   busy=false;
   const next=line&&{...a,origin:P.originOf(course.p),counter:line.pv[0]};
   const plan=next&&P.build(next,state);
   if(!plan){
    controls();hide('profChoices',false);
    return feedback('Calcul incomplet','La question reste disponible. Tu peux aussi relancer le calcul.');
   }
   course=plan;wrong.clear();persist(next);render(true);
  };
  // Ces variantes sont en lecture seule. La correction validée reste enregistrée.
  function showLine(at){
   if(!live()||!replay)return;
   const line=replay.lines[Number($('profLine').value)];
   if(!line)return;
   const s=step(),c=new Chess(s.fen),ply=Math.min(line.moves.length,Math.max(0,at));
   const previous=replay.ply;replay.ply=ply;
   let last=null,before;
   for(const u of line.moves.slice(0,ply)){
    before=c.fen();last=c.move(C.uciObj(u));
   }
   board.setChess(c,last,c.in_checkmate()?'mate':null,!ply);
   $('profPrev').disabled=ply===0;
   $('profForward').disabled=ply===line.moves.length;
   hide('profReset',!ply);
   text('profPly',ply?ply+' / '+line.moves.length+' · '+P.san(last):'Avant le coup');
   if(!ply){
    board.arrows([{...C.uciObj(s.played),dash:true,color:'#ad422b'},C.uciObj(replay.alternative)]);
    if(previous)say('Retour à la position avant ton coup. Le trait plein indique la correction.');
    text('profCaptionMove','Pointillés pour ton coup, trait plein pour la correction. Avance avec la flèche →.');
   }else{
    const note=G.describe(before,line.moves[ply-1],'exercise');
    text('profCaptionMove',P.colors[last.color]+' · '+note.lead);
    say(note.lead,note);
   }
  }
  $('profLine').onchange=()=>showLine(1);
  $('profForward').onclick=()=>{if(replay)showLine(replay.ply+1);};
  $('profPrev').onclick=()=>{if(replay)showLine(replay.ply-1);};
  $('profReset').onclick=()=>showLine(0);
  async function compareCorrection(s){
   const a=active(),state=get(),job=++serial;
   const valid=()=>job===serial&&live()&&state===get()&&a===active();
   const u=a.answer===s.played?s.expected:a.answer;
   busy=true;controls();feedback('Je compare les deux suites…','', 'info',false);
   const {similar,line,reference}=await compare({...s,expected:u},s.played,valid);
   if(!valid())return;
   busy=false;controls();
   const tried=G.describe(s.fen,s.played,'exercise'),suggested=G.describe(s.fen,u,'exercise');
   const reason=G.contrast(tried,suggested,line[1]);
   const branch=(start,series)=>{
    const moves=series.length?series.slice(0,3):[start];
    const c=new Chess(s.fen);
    const list=moves.map(x=>P.san(c.move(C.uciObj(x))));
    const after=G.describe(s.fen,start,'exercise');
    const reply=moves[1]&&G.describe(after.after,moves[1],'exercise');
    return {moves,san:list.join(' → '),note:reply?.lead||after.lead};
   };
   const lead=similar===true?'À cette profondeur, le moteur ne montre pas de perte nette sur ton coup.':
    similar===false?'Stockfish préfère la deuxième suite. Voici deux exemples de jeu.':
    'Sans comparaison complète, observons les effets des coups.';
   const played=actualLine(),fallback=a.counter?[s.played,a.counter]:[s.played];
   const first=branch(s.played,line.length>1?line:fallback),second=branch(u,reference);
   const same=played.join()===first.moves.join();
   const lines=[];
   if(played.length&&!same)lines.push({...branch(s.played,played),label:'Partie jouée'});
   lines.push({...first,label:same?'Partie jouée':first.moves.length>1?'Réponse possible':'Coup joué'},
    {...second,label:'Autre idée'});
   replay={lines,alternative:u,ply:0};
   controls();
   feedback('Deux idées à comparer',lead+(reason?' '+reason:''));
   $('profFeedback').innerHTML+=lines.map(row=>'<p><strong>'+esc(row.label+' · '+row.san)+'</strong><br>'+esc(row.note)+'</p>').join('');
   text('profQuestion','Que change la correction ?');
   text('profContext','Sélectionne une suite sous le plateau pour la rejouer.');
   $('profLine').innerHTML=lines.map((row,i)=>'<option value="'+i+'">'+esc(row.label+' · '+row.san)+'</option>').join('');
   $('profLine').value='0';hide('profReplay',false);showLine(0);
   $('profLine').focus?.({preventScroll:true});
   $('profReplay').scrollIntoView?.({block:'end'});
  }
  function explain(){
   if(!live()||busy||preview)return;
   const s=step(),l=course.l;
   if(s.played&&active().answer)return compareCorrection(s);
   if(!active().answer){
    help();
    const copy=s.quiz?(s.quiz.hint||l.method):s.counter?s.guide:s.played?'Commence par les échecs et les captures adverses. '+s.guide:
     s.skill==='apply'?'Rappelle-toi la méthode. '+l.method:l.theory+' '+l.trap;
    feedback('Reprenons pas à pas',copy);
   }else{
    const c=new Chess(s.fen),m=!s.quiz&&c.move(C.uciObj(active().answer));
    let body;
    if(m){
     const note=G.describe(s.fen,active().answer,'exercise');
     body=[note.lead,note.extra,note.risk].filter(Boolean).join(' ');
     board.arrows([C.uciObj(active().answer)]);
    }else if(s.last&&s.skill==='spot'){
     const e=course.p.coachEvidence;
     body=G.describe(course.p.fen,e.played,'exercise').lead+' '+s.quiz.explanation;
    }else if(s.reply)body=G.describe(s.fen,s.reply,'exercise').lead+' '+s.quiz.explanation;
    else body=l.method+' '+l.trap;
    feedback('Un autre repère',body);
   }
  }
  function solve(answer){
   persist({...active(),answer});render();
  }
  function answer(i){
   if(!live()||active().answer||busy)return;
   const s=step(),q=s.quiz;
   if(!q||!Number.isInteger(i)||i<0||i>=q.choices.length||wrong.has(i))return;
   if(i===q.correct)return solve('ok');
   wrong.add(i);hint();
   if(active().hint===1){
    feedback('Regardons encore',P.reflect(s,i,course.l)+' Essaie une autre réponse.');
   }
  }
  function next(){
   if(!live()||busy||!active().answer)return;
   if(active().step===course.steps.length-1)return finish();
   wrong.clear();persist({...active(),step:active().step+1,answer:null,hint:0});render(true);
  }
  // Vérifier les deux candidats à la même profondeur et dans la même position.
  // Une variante pédagogique ne prouve jamais qu'un autre coup soit mauvais.
  async function compare(s,u,valid){
   const depth=14;
   const run=async candidate=>C.coachEngineLine(Chess,s.fen,
    await eng.run(s.fen,{key:'prof',depth,searchmoves:[candidate],urgent:true}),depth,candidate);
   let candidate=null,ref=null;
   if(eng.ok){
    try{
     candidate=await run(u);
     if(candidate&&valid())ref=await run(s.expected);
    }catch{}
   }
   const similar=ref&&candidate?C.comparableCoachScore(ref.s,candidate.s,s.side):null;
   return {similar,line:candidate?.pv||[],reference:ref?.pv||[]};
  }
  function showTry(s,u,line,similar,reference){
   const c=new Chess(s.fen),m=c.move(C.uciObj(u));
   const candidates=c.game_over()?[]:c.moves({verbose:true});
   const forcing=candidates.find(v=>v.san.endsWith('#'))||candidates.find(v=>v.to===m.to&&v.captured);
   const reply=line[1]||(forcing&&P.code(forcing));
   const note=G.describe(s.fen,u,'exercise');
   const counter=reply&&G.describe(c.fen(),reply,'exercise');
   if(similar===false)help();
   const intro=similar===true?'Ton idée tient aussi selon Stockfish.':similar===false?'Stockfish préfère le coup de référence.':
    'Je ne peux pas départager les coups ici.';
   const body=[intro,note.lead,
    counter?'Réponse possible · '+counter.san+'. '+counter.lead:'',
    s.played||s.counter?'Reviens à la position et cherche une autre idée.':'Pour poursuivre cet exemple, reprends la consigne du cours.'].filter(Boolean).join(' ');
   preview={s,u,reply,reference};
   board.setChess(c,m);
   if(reply)board.arrows([{...C.uciObj(reply),color:'#b13f28'}]);
   feedback('Ton essai · '+note.san,body);
   text('profContext','Tu regardes une variante. Ta position de départ est conservée.');
   controls();
   const box=$('profFeedback');
   box.innerHTML+=(reply?'<button class="text-action" type="button" data-try="reply">Voir la réponse</button>':'')+
    '<button class="text-action" type="button" data-try="compare">Comparer avec le prof · aide</button>'+
    '<button class="text-action" type="button" data-try="retry">Revenir et réessayer</button>';
  }
  function inspect(action){
   if(!live()||!preview)return;
   if(action==='retry'){render(true);return;}
   const {s,u,reply,reference}=preview;
   const back='<button class="text-action" type="button" data-try="retry">Revenir et réessayer</button>';
   if(action==='compare'){
    help();
    const c=new Chess(s.fen),m=c.move(C.uciObj(s.expected));
    const tried=G.describe(s.fen,u,'exercise'),ref=G.describe(s.fen,s.expected,'exercise');
    const why=G.contrast(tried,ref,reply)||ref.lead;
    const counter=reference[1]&&G.describe(c.fen(),reference[1],'exercise');
    board.setChess(c,m,'solution',true);
    if(counter)board.arrows([{...C.uciObj(reference[1]),color:'#b13f28'}]);
    text('profContext','Voici le coup du prof. Tu pourras ensuite le rejouer sur la position de départ.');
    feedback(tried.san+' ou '+ref.san+' ?',why+(counter?' Après '+ref.san+', une réponse possible est '+counter.san+'. '+counter.lead:''));
    $('profFeedback').innerHTML+=back;
    return;
   }
   if(action!=='reply'||!reply)return;
   help();
   const c=new Chess(s.fen);c.move(C.uciObj(u));
   const before=c.fen(),last=c.move(C.uciObj(reply));
   if(!last)return;
   board.setChess(c,last);
   feedback((c.in_checkmate()?'Échec et mat · ':'Réponse possible · ')+P.san(last),G.describe(before,reply,'exercise').lead);
   $('profFeedback').innerHTML+='<button class="text-action" type="button" data-try="compare">Comparer avec le prof · aide</button>'+back;
  }
  async function move(mv){
   if(!canPlay())return;
   const s=step(),c=new Chess(s.fen),m=c.move(mv);
   if(!m)return;
   const u=P.code(m);
   if(u===s.expected||(s.played||s.counter)&&c.in_checkmate()||s.seq&&D.accepts(Chess,s.seq,s.ply,s.fen,u))return solve(u);
   const job=++serial,state=get(),a=active();
   const valid=()=>job===serial&&live()&&state===get()&&a===active();
   busy=true;controls();feedback('Je vérifie ton idée…','', 'info',false);
   const {line,similar,reference}=await compare(s,u,valid);
   if(!valid())return;
   busy=false;
   if((s.played||s.counter)&&similar===true)return solve(u);
   showTry(s,u,line,similar,reference);
  }
  function finish(){
   const a=active(),state=get(),{l,p,steps}=course;
   const now=Date.now(),record=P.result(state,a,now);
   const oldRoom=scope();
   const savedState={coachPractice:state.coachPractice,coachBadges:state.coachBadges,coachPracticeLog:state.coachPracticeLog};
   state.classroom={book:{...oldRoom.book,[a.id]:record},active:null};
   // Ne pas déclarer un cours complet de l'Académie ou modifier l'Elo.
   if(p){
    state.coachPractice={...state.coachPractice};state.coachBadges={...state.coachBadges};
    state.coachPracticeLog=state.coachPracticeLog.slice();
    const assisted=a.helped.some(x=>x==='spot'||x==='fix');
    C.recordCoachPractice(state,C.coachPositionId(p),P.errorTheme(p).topic,assisted?'assisted':'clean',1,now);
   }
   if(!api.finish()){
    Object.assign(state,savedState,{classroom:oldRoom});
    feedback('Carnet non enregistré','Ta progression est restée en place. Vérifie le stockage avant de réessayer.');return;
   }
   stop();course=null;book();panel('profFinish');
   const skills=[...new Set(steps.map(s=>s.skill))];
   const clean=skills.length-a.helped.length;
   text('profEndTitle',l.title);
   const lead=a.helped.includes('apply')?'Tu as terminé la nouvelle position avec de l’aide. On la retravaillera.':
    a.helped.includes('predict')?'Tu as trouvé tes coups. La prochaine priorité est de prévoir la réponse adverse.':
    'Tu as trouvé les coups de la nouvelle position sans aide.';
   text('profEndText',lead+' '+clean+' sur '+skills.length+' compétences réussies sans aide.');
   $('profSkills').innerHTML=skills.map(k=>'<div><span>'+esc(P.labels[k])+'</span>'+
    (a.helped.includes(k)?'<b>Avec aide</b>':'<b class="ok">Sans aide</b>')+'</div>').join('');
   text('profHabit',a.helped.includes('predict')?'Avant de jouer, imagine la meilleure réponse adverse. '+l.trap:
    a.helped.includes('see')?'Repère d’abord les échecs et les prises des deux camps. '+l.method:l.method);
   text('profDue','Prochaine révision · '+date(record.due));
   hide('profGradeEnd',!a.focus);
   text('profAgain',P.transfers(l).length>1?'Changer de position':'Refaire ce cours');
   $('profAgain').onclick=()=>begin(l.id,null,a.level);
   $('profMore').onclick=()=>{intro();$('profTitle').focus?.();};
   $('profEndTitle').focus?.({preventScroll:true});$('profFinish').scrollIntoView?.({block:'start'});
   say(lead+' '+$('profHabit').textContent);
  }
  $('profPick').innerHTML='<option value="auto">Sujet proposé par le prof</option>'+Object.entries(A.categories).map(([k,name])=>'<optgroup label="'+esc(name)+'">'+
   A.lessons.filter(l=>l.category===k).map(l=>'<option value="'+esc(l.id)+'">'+esc(l.title)+'</option>').join('')+'</optgroup>').join('');
  $('profStart').onclick=()=>{if(pick&&!$('profIntro').hidden)begin(pick.id,pick.p,api.level(),!!active());};
  $('profChange').onclick=()=>{
   const selection=$('profPick').value;
   const {id,p}=selection==='auto'?pick:{id:selection,p:null};
   begin(id,p,Number($('profLevel').value)||api.level());
  };
  $('profPause').onclick=()=>{api.silence();intro();$('profStart').focus?.();};
  $('profList').onclick=e=>{const id=e.target.closest('[data-lesson]')?.dataset.lesson;if(P.byId(id))teach(id);};
  $('profChoices').onclick=e=>answer(Number(e.target.closest('[data-option]')?.dataset.option));
  $('profHint').onclick=hint;
  $('profExplain').onclick=explain;
  $('profDesk').onclick=()=>api.desk();
  $('profShow').onclick=()=>{
   const s=step();if(!live()||!s||busy||preview||active().answer||active().hint<(s.quiz?2:3))return;
   solve(s.quiz?'ok':s.expected);
  };
  $('profNext').onclick=next;
  $('profGrades').onclick=()=>go('progress');
  $('profFeedback').onclick=e=>inspect(e.target.closest('[data-try]')?.dataset.try);
  $('homeProf').onclick=()=>go('coach/prof');
  function question(q,previous){
   const focus=P.gradeRequest(q);
   if(focus){
    const plan=planGrade(focus);
    return {title:plan.title,lead:plan.detail+' '+plan.source+'.',action:()=>studyGrade(focus),label:plan.label};
   }
   const follow=previous&&/^(et )?(pourquoi|un exemple|montre moi|explique autrement|je (n ai pas compris|ne comprends pas|comprends pas)|quel piege)\b/.test(root.TrainingLab.norm(q));
   const l=P.request(q)||(follow?P.byId(previous):null);
   if(!l){
    if(!/\b(un cours|une lecon|mon cours|mon prof|apprends moi les echecs)\b/.test(root.TrainingLab.norm(q)))return null;
    const id=active()?.id||recommend().id;
    return {title:lessonName(id),lead:'On va observer une position, chercher un coup, puis vérifier ton idée sur un deuxième exemple.',action:()=>go('coach/prof'),label:'Mon cours particulier'};
   }
   const lead=follow?l.trap+' Regarde cet exemple. '+l.study.notes[0]:l.theory+' '+l.method;
   return {title:l.title,lead,lesson:l.id,action:()=>teach(l.id),label:'Pratiquer avec le prof'};
  }
  return {route,correction,teach,question,help,planGrade,studyGrade,source:()=>live()&&!busy&&!preview?board:null,free:()=>!!active()?.answer};
 };
})(globalThis);
