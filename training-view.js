/* Interface des entraînements personnalisés. Ne consulte que le profil courant. */
(function(root){
'use strict';
root.createTrainingView=function(api){
 const {$,esc,C,Chess,G,eng,showGen,closeGen,toast,go,get}=api;
 const L=root.TrainingLab;
 const colorName=s=>s==='w'?'Blancs':'Noirs';
 const lineText=line=>line.map(m=>C.frenchSan(m)).join(' ');
 const dayName=d=>/^\d{4}-\d\d-\d\d$/.test(d)?d.split('-').reverse().join('/'):'date inconnue';
 const hint=(x)=>'<p class="small mut">'+esc(x)+'</p>';
 const cta=(id,label)=>'<button class="btn" type="button" id="'+id+'">'+esc(label)+'</button>';
 const wait=(el,txt)=>{el.textContent=txt;el.setAttribute('role','status');};
 const actions={opening:'open',tactics:'puz',strategy:'coach/strategy',ending:'end',king:'coach'};
 let serial=0,dialog=0,last=null,chatOwner=null;
 function leaveDialog(){dialog++;eng.cancel('lab-line');}
 function goal(){
  const {games,user,elo,profile:p,state,cadence}=get();
  const g=L.progress(elo,p?.target,games,user,api.category,cadence),week=C.weeklyCoachPlan(p,state,elo);
  const title=g.gap===0?'Objectif atteint !':g.gap===null?'Mon objectif Elo':elo+' → '+p.target+' Elo';
  const base=g.gap===null?elo?'Choisis un objectif. Ton classement actuel est de '+elo+' Elo.':'Renseigne ton classement et ton objectif pour personnaliser ton programme.':
   g.gap?'Encore '+g.gap+' points · Prochain palier '+g.step+' Elo.':'Tu as atteint '+p.target+' Elo. Choisis un nouveau palier.';
  const label={op:'ouvertures',mid:'milieu de partie',end:'finales'}[week.phase]||'entraînement varié';
  const pace=(p?.time||30)+' min par séance · '+C.coachGoals(state.coachGoals).days.length+' jours par semaine · '+label+'.';
  return {title,base,pace,g,label,week};
 }
 function route(route){
  serial++;eng.cancel('lab-chat');
  if(route!=='coach/lab')return;
  const {state}=get();
  if(chatOwner!==state){clearChat();chatOwner=state;}
  $('labLog').querySelectorAll('[data-loading]').forEach(x=>x.remove());
  refreshGoal();
 }
 function refreshGoal(){
  const {profile,elo}=get();
  const {title,base,pace,g}=goal();
  $('labElo').textContent=title;$('labGap').textContent=base;
  $('labPace').textContent=pace+(g.gap?' Durée conseillée pour cet objectif · '+g.mins+' min.':'');
  $('labMeter').parentElement.hidden=g.gap===null;
  $('labMeter').style.width=g.gap!==null?Math.min(100,elo/profile.target*100)+'%':'0';
 }
 const pickCadence=()=>['bullet','blitz','rapid'].includes(get().cadence)?get().cadence:'rapid';
 const selectCadence=(cad,includeDaily=false)=>'<label>Cadence<select id="labCadence">'+
  Object.entries(L.family).filter(([id])=>includeDaily||id!=='daily').map(([id,name])=>'<option value="'+id+'" '+(id===cad?'selected':'')+'>'+name+'</option>').join('')+'</select></label>';
 function backTo(route){closeGen();go(route);}
 function sample(){
  const {games,user,state,cadence,elo}=get();
  return L.compare(games,user,state.coachReviews,api.category,cadence,elo);
 }
 function compare(){
  const {cadence,elo}=get(),x=sample();
  showGen('À mon niveau','<div class="lab-dialog">'+
   '<h3>'+esc(L.family[cadence]||'Mes parties')+(elo?' · '+Math.max(0,elo-100)+' à '+(elo+100)+' Elo':'')+'</h3>'+
   hint('Sur tes 50 dernières parties admissibles, les deux classements doivent être à 100 points ou moins de ton Elo actuel. Cette comparaison porte uniquement sur tes adversaires de la même cadence.')+
   '<p>'+x.count+' partie(s) analysée(s) sur '+x.eligible+' · '+x.players+' adversaire(s) distinct(s).</p>'+
   '<h4>Coups sans erreur majeure</h4>'+
   '<div class="lab-scores"><b>Thème</b><b>Toi</b><b>Adversaires</b>'+
   x.rows.map(r=>'<span>'+r.label+'<small>'+r.a+' / '+r.b+' coups</small></span><b>'+L.fmt(r.mine)+'</b><b>'+L.fmt(r.peer)+'</b>').join('')+'</div>'+
   hint('Les nombres sous chaque thème indiquent tes coups puis ceux de tes adversaires. Il faut trois adversaires et huit coups de chaque côté sur le thème pour afficher la comparaison.')+
   (x.winning?'<p>Après un avantage évalué à deux pions ou plus à partir du 9e coup, tu as gagné '+x.wins+' partie(s) sur '+x.winning+'.</p>':'')+
   (x.candidates.length?cta('labAnalyze','Analyser '+Math.min(10,x.candidates.length)+' partie(s) avec Stockfish'):
    x.eligible?cta('labReport','Voir mon bilan'):cta('labImport','Importer des parties'))+'</div>');
  if($('labAnalyze'))$('labAnalyze').onclick=()=>api.analyze(x.candidates.slice(0,10));
  if($('labImport'))$('labImport').onclick=api.importGames;
  if($('labReport'))$('labReport').onclick=()=>backTo('coach/report');
 }
 function timing(cadence){
  const {games,user,state}=get();return L.clockReport(games,user,state.coachReviews,api.category,cadence);
 }
 function clock(cadence=pickCadence()){
  showGen('Ma pendule','<div class="lab-dialog">'+selectCadence(cadence)+'<div id="labTiming" aria-live="polite"></div></div>');
  function draw(){
   const cad=$('labCadence').value,x=timing(cad),time={bullet:10,blitz:20,rapid:45}[cad];
   const lead=x.total?'Sur '+x.games+' partie(s) avec pendule, '+x.slow+' de tes '+x.total+' coups dépassent le seuil de réflexion longue.':
    'Aucune pendule exploitable pour cette cadence. Synchronise tes parties ou importe un PGN avec des temps par coup (%clk).';
   const teaching=x.timed?'Sur '+x.timed+' coups analysés avec un temps connu, '+x.errors+' erreurs majeures sur '+x.under+' coups sous pression. '+x.fast+' erreur(s) en 2 secondes ou moins hors pression.':
    'Complète le bilan pour rapprocher les erreurs des temps de réflexion.';
   $('labTiming').innerHTML='<p>'+lead+'</p>'+
    (x.total?'<p class="lab-note">'+teaching+'</p><h4>Positions à revoir</h4>'+x.items.map((row,i)=>
     '<button type="button" class="lab-line lab-row" data-ply="'+i+'"><span>'+esc(dayName(row.date))+' · '+(Math.floor(row.i/2)+1)+'. '+esc(C.frenchSan(row.move))+'<small>'+(row.wrong?'Erreur majeure · ':'')+(row.low?'Sous pression':row.long?'Réflexion longue':'Temps utilisé')+'</small></span><b>'+row.spent+' s ›</b></button>').join('')+
     hint('Estimation avec incrément sur les 100 dernières parties de ton historique. Une réflexion longue dépasse le plus grand de ces seuils, 8 % du temps initial, 5 s ou trois incréments. Sous pression, il reste moins de 10 % du temps initial (plafond 60 s, minimum 5 s ou deux incréments). Le temps seul ne prouve pas la cause d’une erreur.'):'')+
    (!x.timed?'<div class="lab-suggest"><button id="labClockLoad">'+(x.total?'Analyser les coups':'Importer mes parties')+'</button></div>':'')+
    cta('labSprint','5 problèmes · '+time+' s par position');
   const {games,state}=get();
   $('labTiming').querySelectorAll('[data-ply]').forEach(b=>b.onclick=()=>{
    const row=x.items[+b.dataset.ply],g=games.find(v=>v.id===row.id);if(g)api.position(g,row.i);
   });
   if($('labClockLoad'))$('labClockLoad').onclick=()=>{
    if(!x.total)return api.importGames();
    const seen=new Set(state.coachReviews.filter(r=>r.errors).map(r=>r.id));
    const batch=games.slice(-100).filter(g=>api.category(g.tc)===cad&&g.clocks&&!seen.has(g.id)).slice(-8).reverse();
    if(batch.length)api.analyze(batch);else backTo('coach/report');
   };
   $('labSprint').onclick=()=>api.sprint(time);
  }
  $('labCadence').onchange=draw;draw();
 }
 function shortage(own){
  const {games,user,state}=get(),p=api.opening(own);
  const due=Object.entries(state.gapPractice||{}).filter(([key,v])=>key.startsWith(own+' ')&&v.due<=Date.now()).sort((a,b)=>a[1].due-b[1].due)[0];
  if(due)return {prefix:due[0].slice(2).split(' '),own,due:due[1].moves};
  return L.gap(games,user,own,p.routes,state.gapPractice);
 }
 function openings(preferred){
  const w=shortage('w'),b=shortage('b');
  const own=preferred||(b?.due&&!w?.due||!w&&b||(b?.n||0)>(w?.n||0)&&!w?.due?'b':'w');
  showGen('Mon ouverture','<div class="lab-dialog"><label>Ma couleur<select id="labSide"><option value="w">Blancs</option><option value="b">Noirs</option></select></label>'+
   '<label>Style<select id="labStyle"><option value="auto">D’après mes parties</option><option value="attack">Actif</option><option value="defense">Solide</option><option value="plan">Positionnel</option></select></label>'+
   '<div id="labMissing"></div></div>');
  $('labSide').value=own;
  function show(){
   leaveDialog();const s=$('labSide').value,x=s==='w'?w:b;
   const box=$('labMissing');
   box.innerHTML=x?'<p class="lab-note">'+(x.due?'Révision du jour':'Première réponse hors répertoire · '+x.n+' partie(s) · '+L.fmt(L.percent(x.points,x.n))+' de score')+
    '</p><p>'+esc(lineText(x.prefix))+'</p>'+hint('Une seule suite à retenir. Le coach te fera rejouer la réponse sur le plateau.')+
    cta('labPrepare',x.due?'Réviser de mémoire':'Apprendre ma réponse')+'<p class="small" role="status" id="labPreparing"></p>':
    hint('Aucune réponse hors répertoire à travailler dans les 8 premiers coups de tes parties récentes avec cette couleur. Tu peux reprendre la ligne guidée.')+
    cta('labUsual','Mon ouverture guidée');
   if(x)$('labPrepare').onclick=()=>trainLine(x.prefix,s,$('labPreparing'),$('labStyle').value,x.due);
   else $('labUsual').onclick=()=>api.guide(s);
  }
  $('labSide').onchange=$('labStyle').onchange=show;show();
 }
 function inferStyle(s){
  const {games,user}=get();
  let active=0,solid=0,n=0;
  for(const g of games.slice(-40))if(L.side(g,user)===s){
   const moves=g.m.slice(0,18).filter((_,i)=>i%2===(s==='w'?0:1));n++;
   if(moves.some(m=>/[+]/.test(m))||moves.filter(m=>m.includes('x')).length>=3)active++;
   if(moves.some(m=>m.startsWith('O-O')))solid++;
  }
  return n<3?'auto':active>solid?'attack':solid*2>n?'defense':'plan';
 }
 async function trainLine(prefix,own,status,style='auto',due=null){
  const cur=++dialog,game=new Chess(),seen=get().state;
  const valid=()=>cur===dialog&&status.isConnected&&seen===get().state;
  try{
   for(const san of prefix)if(!game.move(san))throw Error();
   if(game.turn()!==own||game.game_over())throw Error();
   if(due&&C.legalLine(Chess,C.START,due))return api.guide(own,due,prefix.length,true);
   const p=api.opening(own),match=p.routes.find(r=>r.moves.length>prefix.length&&prefix.every((m,i)=>m===r.moves[i]));
   let moves=prefix.slice();
   if(match){
    const len=Math.min(prefix.length+5,match.moves.length);
    moves=match.moves.slice(0,len-(len-prefix.length+1)%2);
   }else{
    wait(status,'Stockfish étudie une réponse adaptée à ton jeu…');
    if(!eng.ok&&!await eng.ready)throw Error();
    if(!valid())return;
    const r=await eng.run(game.fen(),{depth:12,key:'lab-line',multipv:3,urgent:true});
    if(!valid())return;
    if(!r?.lines?.[0]?.pv?.length)throw Error();
    const first=L.pickMove(Chess,game.fen(),r.lines,r.best,style==='auto'?inferStyle(own):style,15,Math.random,true);
    const line=r.lines.find(l=>l?.pv?.[0]===first);
    for(const code of line?.pv?.slice(0,5)||[]){
     const m=game.move(L.obj(code));if(!m)break;moves.push(m.san);
    }
    if((moves.length-prefix.length)%2===0)moves.pop();
   }
   if(!valid())return;
   if(moves.length<=prefix.length||!C.legalLine(Chess,C.START,moves))throw Error();
   api.guide(own,moves,prefix.length,false);
  }catch{if(valid())wait(status,'Impossible de préparer cette position. Vérifie le chargement du moteur ou essaie une autre partie.');}
 }
 function scout(){
  showGen('Préparer un match','<div class="lab-dialog">'+hint('Étudie les parties publiques terminées avant ton match. Le profil de ton adversaire reste séparé du tien.')+
   '<form id="labSearch"><label>Pseudo Chess.com<input required id="labOpponent" maxlength="40" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="Pseudo du joueur"></label>'+
   '<label>Ta couleur<select id="labScoutSide"><option value="w">Blancs</option><option value="b">Noirs</option></select></label>'+
   '<details><summary>Utiliser un fichier PGN</summary>'+hint('Facultatif. Le pseudo doit correspondre au nom du joueur dans le fichier. Le fichier est lu localement.')+
   '<input type="file" id="labFile" aria-label="Fichier PGN" accept=".pgn,.txt"></details>'+
   '<button class="btn" type="submit" id="labScoutGo">Étudier ses parties</button></form><div id="labOpponentResult" role="status"></div></div>');
  const form=$('labSearch'),box=$('labOpponentResult'),button=$('labScoutGo');
  form.oninput=()=>{leaveDialog();button.disabled=false;box.textContent='';};
  form.onsubmit=async e=>{
   e.preventDefault();const token=++dialog,name=$('labOpponent').value.trim().toLowerCase(),file=$('labFile').files?.[0],own=$('labScoutSide').value;
   const valid=()=>dialog===token&&box.isConnected;
   if(!name||!file&&!/^[a-z0-9_-]{2,40}$/.test(name))return wait(box,'Vérifie le pseudo Chess.com.');
   if(file?.size>8*1024*1024)return wait(box,'Ce fichier dépasse 8 Mo. Choisis une sélection plus courte.');
   button.disabled=true;let sample=[];
   try{
    wait(box,'Lecture des parties…');
    if(file)sample=api.parse(await file.text());
    else{
     const path='https://api.chess.com/pub/player/'+name+'/games/';
     const data=await api.fetch(path+'archives',2);
     if(!valid())return;
     const archives=(data.archives||[]).filter(s=>typeof s==='string'&&s.startsWith(path)&&/^\d{4}\/\d{2}$/.test(s.slice(path.length))).slice(-3).reverse();
     for(const link of archives){
      if(!valid())return;
      wait(box,'Lecture des parties · '+link.slice(-7));
      const pack=await api.fetch(link,2);if(!valid())return;
      const games=(pack.games||[]).filter(g=>g.rules==='chess'&&g.pgn).slice(-180);
      sample=api.parse(games.map(g=>g.pgn).join('\n\n')).concat(sample);
      if(sample.filter(g=>L.side(g,name)===L.opposite(own)).length>=100)break;
     }
    }
    if(!valid())return;
    sample=[...new Map(sample.map(g=>[g.id,g])).values()].sort((a,b)=>(a.d+a.t).localeCompare(b.d+b.t));
    const x=L.scout(sample,name,L.opposite(own));
    if(!x.total)return wait(box,'Aucune partie standard terminée avec cette couleur. Vérifie le pseudo ou change de couleur.');
    const {first,weak}=x;
    box.innerHTML='<h3>'+esc(name)+' · '+colorName(L.opposite(own))+'</h3>'+hint(x.total+' partie(s) étudiée(s). '+(file?'Données du fichier fourni.':'Jusqu’aux trois derniers mois d’archives disponibles.'))+
     '<p>Ouverture la plus jouée <b>'+esc(first.key)+'</b> · '+first.n+' sur '+x.total+'.</p>'+
     '<p>'+(weak?'Piste à tester · '+esc(weak.key)+'. Ton adversaire y a perdu '+weak.lost+' partie(s) sur '+weak.n+'.':'Pas assez de défaites répétées dans une même ouverture pour identifier un point faible.')+'</p>'+
     '<p class="lab-note">Suite observée dans '+x.frequency+' partie(s) · '+esc(lineText(x.prefix))+'</p>'+
     hint('Ton plan avec les '+colorName(own)+' : prépare une réponse après cette suite, puis joue la position contre le moteur. Une habitude ne garantit pas son prochain coup.')+
     cta('labScoutTrain','Préparer ma réponse')+'<div class="lab-suggest"><button id="labSpar">Jouer cette position</button></div><p id="labScoutMessage" role="status"></p>';
    $('labScoutTrain').onclick=()=>trainLine(x.prefix,own,$('labScoutMessage'));
    $('labSpar').onclick=()=>api.spar(x.prefix,own);
   }catch(e){if(valid())wait(box,e.nf?'Pseudo introuvable. Vérifie le nom ou utilise un fichier PGN.':'Archives indisponibles. Réessaie ou utilise un fichier PGN.');}
   finally{if(valid())button.disabled=false;}
  };
 }

 const tips={
  opening:'Compare ton développement avec celui de ton adversaire et vérifie quand tu peux roquer.',
  tactics:'Avant de jouer, cherche les échecs, les prises et les menaces des deux camps.',
  strategy:'Identifie ta pièce la moins active puis cherche une meilleure case pour elle.',
  ending:'Avant un échange, vérifie quel roi se rapproche le plus vite des pions.',
  king:'Regarde les échecs adverses possibles après ton coup et garde une case de fuite.'
 };
 function personal(question,follow=null){
  const q=L.norm(question),context=/^(et |alors |oui |donc |comment |pourquoi |et moi|encore|un exemple|montre|que faire)/.test(q)&&follow;
  const {games,user,elo,profile,state,cadence}=get();
  const reply=(title,lead,action,label,topic)=>({title,lead,action,label,topic});
  if(/(contre qui|mon adversaire|preparer (un |mon |une )?(match|partie|tournoi))/.test(q)&&!/(attaque|joue|menace|case|prise|echec)/.test(q))
   return reply('Prépare ton prochain match','Choisis ta couleur et le pseudo adverse. Je chercherai les coups qui reviennent le plus souvent dans ses parties terminées.',scout,'Préparer le match','scout');
  if(/gestion du temps|mon temps|pendule|manque de temps|trop (lent|vite)|en blitz|en rapide|zeitnot|au temps|pression|chrono/.test(q)||context==='time'&&/blitz|rapide|bullet/.test(q)){
   const cat=q.includes('blitz')?'blitz':q.includes('bullet')?'bullet':q.includes('rapide')?'rapid':pickCadence();
   const x=timing(cat),name=L.family[cat],long=x.items.find(i=>i.long);
   const report=x.total?'Tu as consacré beaucoup de temps à '+x.slow+' coups sur '+x.total+'. '+
    (long?'Revois le coup '+(Math.floor(long.i/2)+1)+' du '+dayName(long.date)+' ('+long.spent+' s). ':'')+
    (x.timed?'Sur '+x.under+' coups sous pression, '+x.errors+' erreurs majeures. '+(x.fast?'Tu as aussi joué trop vite sur '+x.fast+' erreur(s) en 2 s ou moins. ':''):''):
    'Il manque des parties avec les temps par coup. ';
   return reply('Ta pendule · '+name,report+(x.fast>x.errors?'Même pressé, vérifie d’abord ce que menace le dernier coup.':'Réserve du temps pour les coups qui changent la position, comme un échange ou une rupture de pions.'),()=>clock(cat),'Voir mes temps','time');
  }
  if(/(mon niveau|meme niveau|autres joueurs|ma tranche|me compar|meme elo|convertir|transformer.*avantage)/.test(q)){
   const x=sample(),row=x.rows.filter(r=>r.peer!==null&&r.mine!==null).sort((a,b)=>(a.mine-a.peer)-(b.mine-b.peer))[0];
   return reply('Tes adversaires proches en Elo',(row?'Sur '+x.count+' partie(s), en '+row.label.toLowerCase()+', tu as joué '+row.mine+' % de coups sans erreur majeure contre '+row.peer+' % pour tes adversaires. '+tips[row.id]:
    'Il faut des parties analysées contre au moins trois adversaires différents à ±100 Elo en '+(L.family[cadence]||'même cadence').toLowerCase()+'.')+
    (x.winning?' Tu as gagné '+x.wins+' des '+x.winning+' parties où ton avantage atteignait au moins deux pions après l’ouverture.':''),compare,'Comparer mes résultats','compare');
  }
  if(/(mes ouvertures|mon repertoire|quelle ouverture|revoir mon ouverture|mon ouverture|variante apprendre|ma sicilienne)/.test(q)){
   const own=/noirs?|noires?/.test(q)?'b':'w',x=shortage(own);
   return reply('Avec les '+colorName(own),x?'Travaille la réponse après '+lineText(x.prefix)+'. '+(x.due?'C’est le moment de la revoir de mémoire.':'Cette suite apparaît dans '+x.n+' de tes parties récentes et sort de ton répertoire.'):'Je te propose de consolider une seule variante de ton répertoire puis de la rejouer sans aide.',()=>openings(own),'Ma ligne guidée','opening');
  }
  const stagnation=/stagn|bloqu|mon elo|mon classement|progresser|objectif|atteindre|monter a|passer les/.test(q);
  const review=/mes (erreurs|fautes|gaffes|faiblesses|points faibles)|je (repete|refais)|erreurs? (ai je|que je|je |recurr)|mon bilan|ce mois|depuis un mois|je perds souvent|mon point faible|mes parties|ma progression|derniers jours|mes finales|cette semaine/.test(q);
  if(stagnation||review||context&&['habit','elo'].includes(context)&&/exemple|travailler|entrain|amelior|corriger|faire|cette semaine|hier/.test(q)){
   const days=q.includes('semaine')?7:q.includes('90 jours')?90:30;
   const data=L.monthSample(games,user,state.coachReviews,new Date(),days);
   const weak=data.weak[0],{g,base,pace}=goal();
   const block=stagnation?(g.n>=2&&g.delta!=null?'Sur tes '+g.n+' dernières parties classées en '+L.family[cadence].toLowerCase()+', la variation observée est de '+(g.delta>0?'+':'')+g.delta+' points. ':'Je manque de classements successifs pour confirmer une stagnation. ')+base+' ':'';
   const sampleText='Sur '+days+' jours, '+data.reviewed+' partie(s) analysée(s) sur '+data.recent.length+'. ';
   const learning=weak?weak.label+' · '+weak.e+' erreurs majeures sur '+weak.n+' coups dans '+weak.games+' parties distinctes. '+tips[weak.id]:
    data.reviewed?'Je ne retrouve pas encore de faiblesse répétée sur assez de coups. '+pace:
    (data.recent.length?'Lance leur analyse pour que je puisse identifier des erreurs répétées.':'Importe des parties récentes pour obtenir un diagnostic.')+' '+pace;
   const action=weak?()=>go(actions[weak.id]):!data.recent.length?api.importGames:()=>go('coach/report');
   return reply(stagnation?'Ta progression':days+' derniers jours',block+sampleText+learning,action,weak?'Travailler · '+weak.label:!data.recent.length?'Importer mes parties':'Compléter le bilan',stagnation?'elo':'habit');
  }
  if(/programme|aujourd hui|exercices?|combien de (temps|minutes)|ma semaine|quoi travailler|que travailler/.test(q)){
   const {pace,g,base}=goal();return reply('Ton programme',base+' '+pace+' Je te propose '+g.mins+' minutes si ton emploi du temps le permet. Le rythme s’ajuste chaque semaine avec tes résultats.',()=>go('home/week'),'Ouvrir mon planning','goal');
  }
  return null;
 }
 function clearChat(){
  ++serial;eng.cancel('lab-chat');last=null;$('labLog').replaceChildren();$('labQ').value='';$('labClear').classList.add('hide');
 }
 function bubble(q,title,body,action,label){
  const node=document.createElement('div');node.className='lab-exchange';
  node.innerHTML='<div class="lab-ask">'+esc(q)+'</div><b>'+esc(title)+'</b><p>'+esc(body)+'</p>'+(action?'<button type="button" class="btn sec sm">'+esc(label)+'</button>':'');
  if(action)node.querySelector('button').onclick=action;
  const list=$('labLog');list.append(node);
  while(list.childElementCount>7)list.firstElementChild.remove();
  list.scrollTop=list.scrollHeight;$('labClear').classList.remove('hide');return node;
 }
 function situation(q,follow){
  const {games,user,state}=get();
  const number=q.match(/(?:coup |au |apres le )(\d{1,3})\b/);
  const previous=follow?.position;
  let g=previous?.g||games.at(-1),i=previous?.i;
  if(!g)return null;
  if(number){
   const which=/noirs|noir/.test(q)?'b':/blancs|blanc/.test(q)?'w':L.side(g,user);
   i=(Number(number[1])-1)*2+(which==='b'?1:0);
   if(i<0||i>=g.m.length)return {invalid:true};
  }else if(!previous||q.includes('derniere partie')){
   i=undefined;
   const byID=new Map(state.coachReviews.map(r=>[r.id,r]));
   for(const game of (q.includes('derniere partie')?[g]:games.slice(-50).reverse())){
    const r=byID.get(game.id);if(r?.side!==L.side(game,user))continue;
    const mark=r.errors?.at(-1);if(Number.isInteger(mark)&&mark<game.m.length){g=game;i=mark;break;}
   }
   if(i===undefined)i=g.m.length-1-Number((g.m.length%2===1?'w':'b')!==L.side(g,user));
  }
  if(i<0)return null;
  const c=new Chess();for(const san of g.m.slice(0,i))if(!c.move(san))return null;
  return {g,i,fen:c.fen()};
 }
 function post(q,answer){
  last=answer;bubble(q,answer.title,answer.lead,answer.action,answer.label);api.say(answer.lead);
 }
 async function ask(raw){
  const q=L.norm(raw);if(!q)return;
  const id=++serial,owner=get().state;
  eng.cancel('lab-chat');$('labLog').querySelectorAll('[data-loading]').forEach(x=>x.remove());
  const course=api.lesson?.(raw,last?.lesson);
  if(course)return post(raw,course);
  const follow=last,advice=personal(raw,follow?.topic);
  if(advice)return post(raw,advice);
  const boardQuestion=/plan|position|partie|gaffe|coup|perdu|perdant|gagner|meilleur|mat |menac|erreur|si je|si [a-h]|pourquoi ce|pourquoi ca|donne moi un exemple|montre moi|explique moi|que jouer|suite|variante/.test(q);
  if(!boardQuestion&&!(follow?.position&&/^(et|alors|pourquoi|apres|continue|comment|sinon)/.test(q))){
   return post(raw,{title:'De quoi veux-tu parler ?',lead:'Je peux étudier tes résultats, ta pendule ou une position. Essaie « Pourquoi je stagne ? », « Quel plan au coup 14 ? » ou ouvre l’échiquier pour tester un coup.',action:()=>go('ana'),label:'Analyser une position'});
  }
  const p=situation(q,follow);
  if(!p||p.invalid)return post(raw,p?{title:'Coup absent',lead:'Ce numéro de coup ne figure pas dans la partie. Essaie un coup plus tôt ou sélectionne une autre partie.',action:()=>go('progress/games'),label:'Mes parties'}:
   {title:'Choisis une partie',lead:'Pour expliquer une position précise, il me faut une partie terminée. Tu peux aussi coller une position dans Analyse et poser ta question sur le plateau.',action:()=>go('ana'),label:'Ouvrir l’analyse'});
  const {g,i,fen}=p,base=new Chess(fen),played=base.move(g.m[i]);
  if(!played)return;
  const run=()=>api.position(g,i);
  const tag=dayName(g.d)+' · '+colorName(played.color)+' · coup '+(Math.floor(i/2)+1);
  if(/et si|si je|au lieu|si [a-h]|si les (blancs|noirs)/.test(q)){
   return post(raw,{title:tag,lead:'Teste ta variante sur une copie de cette position. Le coach calculera la réponse adverse.',position:p,action:()=>api.position(g,i,raw),label:'Vérifier sur l’échiquier'});
  }
  const waitNode=bubble(raw,'Stockfish étudie la position…',tag);waitNode.dataset.loading='1';
  const live=()=>id===serial&&owner===get().state;
  try{
   if(!eng.ok&&!await eng.ready)throw Error();
   if(!live())return;
   const best=await eng.run(fen,{key:'lab-chat',depth:13,urgent:true});
   if(!live())return;
   const first=best?.lines?.[0],c=new Chess(fen);
   if(!first?.pv?.length||first.d<13)throw Error();
   const plan=c.move(L.obj(first.pv[0]));if(!plan)throw Error();
   const before=C.evalIndex(first.s,played.color);
   const actual=L.coord(played)===L.coord(plan);
   const after=actual?first:base.game_over()?null:(await eng.run(base.fen(),{depth:13,key:'lab-chat',urgent:true}))?.lines?.[0];
   if(!live())return;
   if(!actual&&!base.game_over()&&(!after||after.d<13))throw Error();
   const score=base.in_checkmate()?100:base.game_over()?50:C.evalIndex(after.s,played.color);
   const facts=C.coachMoveFacts(Chess,fen,L.coord(played),L.coord(plan),actual?null:after?.pv?.[0],C.phaseOf(fen));
   const idea=G.describe(fen,plan,'exercise')?.lead||'Vérifie ce que ton adversaire peut menacer en réponse.';
   const next=first.pv[1]&&c.move(L.obj(first.pv[1])),then=next&&first.pv[2]&&c.move(L.obj(first.pv[2]));
   const refute=!actual&&after?.pv?.[0]&&base.move(L.obj(after.pv[0]));
   const playedName=C.frenchSan(played.san),suggest=C.frenchSan(plan.san);
   const trail=next?' Une suite possible est '+[suggest,C.frenchSan(next.san),...(then?[C.frenchSan(then.san)]:[])].join(' → ')+'.':'';
   const delta=actual?'Le coup joué, '+playedName+', est aussi le choix du moteur. ':
    'Après '+playedName+', l’indice des '+colorName(played.color)+' passe de '+Math.round(before)+' à '+Math.round(score)+'/100. '+(refute?'L’adversaire peut jouer '+C.frenchSan(refute.san)+'. ':'')+(facts?.threats?.[0]?facts.threats[0]+' ':'')+'Stockfish propose '+suggest+'. ';
   const rating=before<25?'Le camp au trait part déjà avec un net désavantage. ':before>75?'Le camp au trait a déjà un net avantage. ':'';
   waitNode.remove();post(raw,{title:tag,lead:rating+delta+idea+trail,position:p,action:run,label:'Revoir ce coup'});
  }catch{if(live()){waitNode.remove();post(raw,{title:tag,lead:'Le calcul n’a pas pu aboutir. Tu peux revoir la position et relancer l’analyse.',action:run,label:'Voir la position',position:p});}}
 }
 root.CoachDialogue?.attach($('labForm'),async q=>{
  const before=last,lang=root.CoachLang?.lang;
  await ask(root.CoachLang?.question(q)||q);
  if(last&&last!==before&&lang===root.CoachLang?.lang&&!document.hidden)api.reply?.(last.lead);
 },api.quiet,$('labQ'));
 $('labForm').onsubmit=e=>{e.preventDefault();const q=$('labQ').value.trim();$('labQ').value='';if(q)ask(q);};
 $('labHub').querySelectorAll('[data-ask]').forEach(b=>b.onclick=()=>ask(b.dataset.ask));
 $('labClear').onclick=clearChat;
 $('labEdit').onclick=api.edit;
 $('labWeek').onclick=()=>go('home/week');
 $('labPlay').onclick=api.play;
 $('labScout').onclick=scout;
 $('labCompare').onclick=$('labCompareReport').onclick=compare;
 $('labClock').onclick=$('labClockReport').onclick=()=>clock();
 $('labLine').onclick=()=>openings();
 $('ogGap').onclick=()=>openings(api.own());
 return {route,refreshGoal,leaveDialog,personal,openings,clearChat};
};
})(globalThis);
