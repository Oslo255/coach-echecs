/* Cours particulier. Les positions et les raisons de chaque choix sont calculées
   sur l'échiquier local. Aucune question personnelle ne quitte le profil. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else root.createProfessor=factory;
})(globalThis,function(api){
 'use strict';
 const {C,Chess,A,D}=api;
 const labels={spot:'Lire le danger',see:'Observer',choose:'Choisir un coup',explain:'Expliquer',predict:'Prévoir la réponse',apply:'Réutiliser le plan',fix:'Corriger la partie'};
 const names={p:'le pion',b:'le fou',n:'le cavalier',k:'le roi',q:'la dame',r:'la tour'};
 const colors={w:'Blancs',b:'Noirs'};
 const lessons=new Map(A.lessons.map(l=>[l.id,l]));
 const byId=id=>lessons.get(id);
 const code=m=>m.from+m.to+(m.promotion||'');
 const san=m=>C.frenchSan(m.san);
 const keyOf=p=>C.coachPracticeKey(C.coachPositionId(p));
 // Une position peut revenir dans plusieurs parties avec des coups différents.
 const originOf=p=>C.coachPracticeKey(JSON.stringify([p.id,p.coachEvidence.played,p.coachEvidence.best]));
 const squares=Array.from('abcdefgh',f=>Array.from('12345678',r=>f+r)).flat();
 const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim();
 const paths={
  opening:['developpement','centre','roque','open-cavalier-proteger','open-italienne','clouage','open-londres','open-tension-d4','rupture','strategy-pion-isole'],
  mate:['mat','couloir','mat-dame-face','mat-escaliers','mat-tour-ligne','mat-promotion','end-mat-coordination'],
  material:['defendre-piece','prise','sauver-dame','fourchette','double-attaque','enfilade','clouage-relatif','echanger-dames'],
  check:['parer-echecs','roque','echec-fuite','interposition','capture-echec','defense-tour','defense-cavalier','v5-contre-echec','double-echecs'],
  ending:['promotion','roi-actif','opposition','end-carre-pion','pion-passe','end-pion-course','tour-derriere','end-tour-coupe','end-maitrise-pat'],
  calculation:['developpement','cavalier-echecs','fourchette','clouage','double-attaque','decouverte','enfilade','attaque-decouverte','double-echecs','avant-poste','rupture'],
  strategy:['chaine','colonne','avant-poste','strategy-rupture-levier','strategy-double-tour','strategy-fou-diagonale','strategy-majorite','tour-septieme']
 };
 // Pour les notions proches, retenir les variantes qui exercent le geste annoncé.
 const use={
  'tour-regles':[1,2],'fou-capture':[0,2],'fou-echecs':[0,1],'echec-fuite':[0,1,2],
  'open-recuperer-centre':[1,2],'defendre-piece':[0,1],clouage:[0,2],'clouage-tour':[0,2],
  'clouage-relatif':[0,1],decouverte:[0,1],'double-echecs':[1,2],'open-tension-d4':[0,1],
  'strategy-attaque-base':[0],'strategy-pion-isole':[1],'strategy-cavalier-recentraliser':[0,1],
  'strategy-rooks-connected':[0,1],opposition:[0,2],'pion-passe':[0,2],'tour-septieme':[1,2]
 };
 function transfers(l){
  const pool=D.course(l,Chess).filter(s=>s.kind==='sequence').slice(0,3);
  const seen=new Set([l.study.fen.split(' ')[0]]);
  return (use[l.id]||[0,1,2]).map(i=>pool[i]).filter(s=>{
   const layout=s?.fen.split(' ')[0];
   if(!s||seen.has(layout)||!C.legalLine(Chess,s.fen,s.line,true))return false;
   seen.add(layout);return true;
  });
 }
 // Une demande de notion reste distincte d'une question portant sur un coup précis.
 const terms=[
  [/comment (bouge|se deplace|deplacer).*cavalier/,'cavalier-regles'],[/comment (bouge|se deplace|deplacer).*fou/,'fou-regles'],
  [/comment (bouge|se deplace|deplacer).*tour/,'tour-regles'],[/comment (bouge|se deplace|deplacer).*dame/,'dame-regles'],
  [/comment (bouge|se deplace|deplacer).*roi/,'roi-regles'],[/comment (bouge|se deplace|deplacer).*pion/,'pion-double'],
  [/en passant/,'en-passant'],[/grand roque/,'open-groque'],[/roque/,'roque'],
  [/fourchett.*pion/,'fork-pion'],[/fourchett.*fou/,'fork-fou'],[/fourchett.*tour/,'fork-tour'],
  [/fourchett|fourchete/,'fourchette'],[/clouage relatif/,'clouage-relatif'],[/clou|cloue/,'clouage'],
  [/double echec/,'double-echecs'],[/attaque.*decouvert/,'attaque-decouverte'],[/decouver/,'decouverte'],
  [/double attaque|attaque double/,'double-attaque'],[/enfilade/,'enfilade'],[/interpos/,'interposition'],
  [/parer|sortir.*echec/,'parer-echecs'],[/defendre une piece/,'defendre-piece'],[/piece.*prise|piece.*protegee/,'prise'],
  [/opposition distante/,'end-opposition-distante'],[/opposition/,'opposition'],[/carre.*pion/,'end-carre-pion'],
  [/course.*pion/,'end-pion-course'],[/pion.*passe/,'pion-passe'],[/pion.*isol/,'strategy-pion-isole'],
  [/tour.*pion/,'tour-derriere'],[/\bpat\b/,'end-maitrise-pat'],[/promotion/,'promotion'],[/finale|roi actif/,'roi-actif'],
  [/couloir/,'couloir'],[/escalier/,'mat-escaliers'],[/mat.*dame/,'mat-dame-face'],[/\bmat(s|er)?\b|berger/,'mat'],
  [/colonne semi/,'strategy-semi-open'],[/colonne/,'colonne'],[/avant poste/,'avant-poste'],[/rupture/,'rupture'],
  [/fianchetto/,'open-fianchetto'],[/londres/,'open-londres'],[/italienne/,'open-italienne'],[/centre/,'centre'],
  [/developp|ouverture/,'developpement'],[/strategie/,'chaine'],[/tactique|calcul/,'fourchette']
 ];
 function request(text){
  const q=norm(text);
  if(!q||/\b(coup \d+|partie|si je|[a-h][1-8]|mes erreurs|mon elo|stagne)\b/.test(q))return null;
  const exact=A.lessons.find(l=>norm(l.title)===q);
  if(exact)return exact;
  const teaching=/appren|apprend|cours|lecon|explique|comprend|compris|qu est ce|c est quoi|comment (faire|jouer|utiliser|reconnaitre|bouge|se deplace|deplacer)|enseign|entraine|travaille|montre moi/.test(q);
  if(!teaching&&(q.split(' ').length>4||/\b(mon|mes|ma|moi)\b/.test(q)))return null;
  return byId(terms.find(([pattern])=>pattern.test(q))?.[1])||null;
 }
 function eligible(p){
  const e=p?.coachEvidence;
  return !!e&&e.before>e.after&&e.best!==e.played&&e.best===p.moves?.[0]&&
   C.safeFen(Chess,p.fen)&&C.legalLine(Chess,p.fen,[e.played],true)&&C.legalLine(Chess,p.fen,[e.best],true);
 }
 function errorTheme(p){
  const e=p.coachEvidence,c=new Chess(p.fen),check=c.in_check(),m=c.move(C.uciObj(e.best));
  const f=C.coachMoveFacts(Chess,p.fen,e.played,e.best,null,p.coachPhase);
  const after=new Chess(f.after),canMate=after.moves().some(s=>s.endsWith('#'));
  if(c.in_checkmate()||canMate)return {topic:'mate',id:'mat',why:canMate?'Un mat en un était possible après le coup joué.':'Il y avait un mat en un à trouver.'};
  if(check)return {topic:'check',id:m.captured?'capture-echec':m.piece==='k'?'echec-fuite':'interposition',why:'Le roi était en échec au moment de choisir.'};
  if(m.promotion)return {topic:'ending',id:m.promotion==='q'?'promotion':'promotion-'+({r:'tour',n:'cavalier',b:'fou'})[m.promotion],why:'Le choix de la promotion change la suite.'};
  if(/[kq]/.test(m.flags))return {topic:'opening',id:m.flags.includes('k')?'roque':'open-groque',why:'La revue propose de mettre le roi à l’abri par le roque.'};
  const targets=D.targets(c,m.to).map(s=>c.get(s)).filter(x=>x&&x.color!==m.color&&x.type!=='p');
  if(targets.length>1&&['n','p','q','b','r'].includes(m.piece))
   return {topic:'calculation',id:({n:'fourchette',q:'double-attaque',p:'fork-pion',b:'fork-fou',r:'fork-tour'})[m.piece],why:'Le coup conseillé attaque deux pièces à la fois.'};
  if(f.topic==='material')return {topic:'material',id:'prise',why:'Une prise de pièce mérite d’être vérifiée sur cette position.'};
  if(p.coachPhase==='end')return {topic:'ending',id:m.piece==='k'?'roi-actif':null,why:'La position vient d’une finale. Comparons l’activité des pièces.'};
  if(p.coachPhase==='op')return {topic:'opening',id:null,why:'Reprenons cette décision d’ouverture puis un principe de développement.'};
  return {topic:'calculation',id:null,why:'Entraînons le calcul de la réponse adverse sur deux exemples.'};
 }
 function recommend(state,level,priority,now=Date.now(),specific=null){
  const book=state.classroom.book;
  const due=Object.keys(book).filter(id=>byId(id)&&book[id].due<=now).sort((a,b)=>book[a].due-book[b].due);
  const pick=topic=>{
   const path=paths[topic]||paths.calculation;
   const start=level===1?0:level===2?(topic==='calculation'?2:1):(topic==='calculation'?7:Math.floor(path.length/2));
   const candidates=[...new Set([...path.slice(start),...path.slice(0,start),...A.lessons.filter(l=>l.level===level).map(l=>l.id),...lessons.keys()])];
   const fresh=candidates.filter(id=>!book[id]);
   return fresh.find(id=>!(state.academyDeep?.[id]?.best>=10))||fresh[0]||candidates.sort((a,b)=>book[a].at-book[b].at)[0];
  };
  if(!specific&&due.length){
   const id=due[0],r=book[id];
   const p=r.key&&state.mine.find(x=>keyOf(x)===r.key&&eligible(x));
   return {id,p:p||null,why:r.helped.length?'La dernière fois, tu as eu besoin d’aide. On reprend en priorité la partie « '+labels[r.helped[0]]+' ».':'C’est le moment de vérifier ce que tu as retenu, sans indice.'};
  }
  const p=specific||C.coachPracticeQueue(state,now).find(row=>row.status!=='later'&&eligible(row.p))?.p;
  if(eligible(p)){
   const t=errorTheme(p);
   return {id:t.id||pick(t.topic),p,why:'Je te montre la position après le coup joué. Cherche la réponse adverse avant de corriger le coup.'};
  }
  const d=C.coachPersonalDiagnosis(state),topic=d.priority||priority;
  const id=pick(topic),signal=d.topics.find(t=>t.id===topic&&t.recurring);
  return {id,p:null,why:signal?signal.count+' erreurs sur '+signal.games+' parties dans le thème « '+C.COACH_LABELS[topic]+' ».':book[id]?'Tu peux refaire un cours avant la date de révision.':'Je te propose un exemple à ton niveau, puis une autre position pour vérifier ton raisonnement.'};
 }
 const subjects={
  opening:{category:'open',first:['developpement','open-cavalier-proteger','open-tension-d4']},
  tactics:{category:'tactics',first:['prise','fourchette','clouage']},
  strategy:{category:'strategy',first:['defendre-piece','chaine','avant-poste']},
  ending:{category:'end',first:['roi-actif','opposition','tour-derriere']}
 };
 function gradeRequest(text){
  const q=norm(text);
  if(/\b(coup \d+|[a-h][1-8]|si je)\b/.test(q)||!(/\b(notes?|niveau|scores?)\b/.test(q)||
    /(?:travaill|amelior|progresser|entraine|revoir|revis|renforc).*\b(ma|mes|mon|en|sur)\b/.test(q)))return null;
  const parts=[[/\bouvertures?\b/,'opening'],[/\btactiques?\b/,'tactics'],[/\bstrategies?\b/,'strategy'],[/\bfinales?\b/,'ending']].filter(([re])=>re.test(q));
  return parts.length===1?parts[0][1]:null;
 }
 // Seuls les coups rejoués depuis le PGN sont décrits comme réellement joués.
 function gameLine(p,g){
  const e=p?.coachEvidence,i=e?.ply-1;
  if(!Array.isArray(g?.m)||!Number.isInteger(i)||i<0||i>=g.m.length||p.id!==g.id+':'+i)return [];
  const c=new Chess();
  if(g.start&&!c.load(g.start))return [];
  for(let j=0;j<i;j++)if(!c.move(g.m[j]))return [];
  if(c.fen()!==p.fen)return [];
  const line=[];
  for(const u of g.m.slice(i,i+3)){
   const m=c.move(u);if(!m)return [];
   line.push(code(m));
  }
  return line[0]===e.played?line:[];
 }
 function belongsTo(p,r,focus){
  const phase=C.phaseOf(p.fen),e=p.coachEvidence;
  if(focus==='opening'||focus==='ending')return phase===(focus==='opening'?'op':'end');
  if(focus==='strategy'&&phase!=='mid')return false;
  // Les premiers bilans ne distinguaient pas toujours les coups d'un même thème.
  let tactical=e.tactical;
  if(tactical===undefined){
   const n=r.skills?.tactics.e;
   if(n===0||n===r.major)tactical=n>0;
   else{
    const c=new Chess(p.fen);
    if(c.in_check()||[e.best,e.played].some(u=>/[x+#=]/.test(new Chess(p.fen).move(C.uciObj(u)).san)))tactical=true;
   }
  }
  return tactical===(focus==='tactics');
 }
 function counterFor(p,legacy){
  const e=p.coachEvidence,c=new Chess(p.fen);
  c.move(C.uciObj(e.played));
  if(c.game_over())return null;
  if(C.validUci(e.reply)&&c.move(C.uciObj(e.reply)))return e.reply;
  if(!legacy)return null;
  const moves=c.moves({verbose:true}),mate=moves.find(m=>m.san.endsWith('#'));
  return mate?code(mate):moves.length===1?code(moves[0]):null;
 }
 function gradePlan(state,data,focus,level,now=Date.now()){
  const row=data.rows.find(x=>x.id===focus);
  if(!row||!Object.hasOwn(subjects,focus))return null;
  const {category,first}=subjects[focus],book=state.classroom.book;
  const lessonsHere=A.lessons.filter(l=>l.category===category).map(l=>l.id);
  const path=[...new Set([first[level-1],...first,...lessonsHere])];
  const fallback=path.find(id=>book[id]?.due<=now)||path.find(id=>!book[id])||path[0];
  const base={row,focus,id:fallback,p:null,span:data.span};
  if(!row.e)return base;
  const positions=new Map(state.mine.map(p=>[p.id,p])),pool=[];
  for(const {review:r,game:g} of data.sources){
   const count=r.skills?.[focus]||r.phases?.[{opening:'op',ending:'end'}[focus]];
   if(!count?.e)continue;
   for(const i of r.errors||[]){
    const p=positions.get(g.id+':'+i);
    if(!p||p.coachEvidence?.ply!==i+1||p.fen.split(' ')[1]!==r.side)continue;
    const rec=state.coachPractice?.[keyOf(p)];
    pool.push({p,r,g,rank:!rec?1:rec.due<=now?0:2});
   }
  }
  pool.sort((a,b)=>a.rank-b.rank||(b.p.coachPriority||0)-(a.p.coachPriority||0));
  for(const {p,r,g} of pool){
   if(!eligible(p)||!belongsTo(p,r,focus)||!gameLine(p,g).length)continue;
   const theme=errorTheme(p),id=byId(theme.id)?.category===category?theme.id:fallback;
   return {...base,id,p,counter:counterFor(p,true),side:r.side};
  }
  return base;
 }
 function seed(state,id,level,p=null,focus=null){
  const turn=state.classroom.book[id]?.n||0;
  const a={id,level,turn,key:eligible(p)?keyOf(p):null,step:0,hint:0,helped:[],answer:null};
  if(focus)a.focus=focus;
  if(a.key){
   a.origin=originOf(p);
   const counter=counterFor(p,!!focus);
   if(counter)a.counter=counter;
  }
  return a;
 }
 function options(prompt,values,correct,explanation,hint,shift=0){
  const choices=values.slice(shift).concat(values.slice(0,shift));
  return {prompt,choices,correct:choices.indexOf(values[correct]),explanation,hint};
 }
 function danger(c,m){
  const moves=c.moves({verbose:true}),mate=moves.find(x=>x.san.endsWith('#'));
  const check=moves.find(x=>x.san.endsWith('+'));
  const take=moves.filter(x=>x.captured).sort((a,b)=>'pnbrq'.indexOf(b.captured)-'pnbrq'.indexOf(a.captured))[0];
  const stem='Après '+san(m)+', ';
  if(c.game_over()){
   const pat=c.in_stalemate();
   return options(stem+'pourquoi la partie est-elle terminée ?',['Pat','Mat','Autre cas de partie nulle'],pat?0:c.in_checkmate()?1:2,
    pat?'Le roi n’est pas en échec et son camp ne peut plus jouer. C’est le pat.':c.in_checkmate()?'Le roi est en échec et aucune parade n’est légale.':'La règle de nulle s’applique ici. Vérifie le matériel et le compteur de coups.',
    'Regarde si le roi est attaqué et si son camp peut encore jouer.');
  }
  const r=mate||check||take;
  const proof=r?'Par exemple, '+san(r)+(mate?' fait mat.':check?' donne échec.':' prend '+names[r.captured]+'.'):'Aucun échec ni aucune prise ne sont possibles tout de suite. Compare les plans à plus long terme.';
  const quiz=options(stem+'que peuvent faire les '+colors[c.turn()]+' dès maintenant ?',
   ['Mater en un coup','Donner échec, sans mat immédiat','Prendre une pièce ou un pion, sans échec disponible','Ni prise ni échec'],
   mate?0:check?1:take?2:3,proof,'Cherche d’abord tous les échecs, puis les prises.',Number(m.to[1])%4);
  if(r)quiz.arrow=code(r);
  return quiz;
 }
 // Une question vérifiable sur la réponse, sur le plateau AVANT qu'elle soit jouée.
 function forecast(fen,u){
  const c=new Chess(fen),m=c.move(C.uciObj(u)),move=san(m),side=colors[m.color];
  const intro='Les '+side+' envisagent de jouer '+names[m.piece]+' de '+m.from+' en '+m.to+(m.promotion?' avec promotion en '+names[m.promotion].split(' ')[1]:'')+'. ';
  if(m.captured||c.in_check()){
   const values=['Une prise avec échec','Une prise sans échec','Un échec sans prise','Ni prise ni échec'];
   const correct=(m.captured?0:2)+(c.in_check()?0:1);
   return options(intro+'Que produit ce coup ?',values,correct,move+' · '+D.impact(c,m),
    'Regarde la case d’arrivée, puis les lignes qui s’ouvrent vers ton roi.',Number(m.to[1])%4);
  }
  const targets=D.targets(c,m.to),miss=squares.filter(s=>!targets.includes(s)&&s!==m.to&&s!==m.from);
  const ordered=targets.slice().sort((a,b)=>Number(!!c.get(b))-Number(!!c.get(a)));
  if(!ordered.length||/[kq]/.test(m.flags)||m.promotion){
   return options(intro+'Que produit ce coup ?',['Un échec','Une prise','Ni prise ni échec'],2,move+' · '+D.impact(c,m),
    'Suis le trajet et vérifie si le roi est attaqué.',Number(m.to[1])%3);
  }
  const target=ordered[0];
  const distance=x=>Math.abs(x.charCodeAt(0)-target.charCodeAt(0))+Math.abs(+x[1]-target[1]);
  miss.sort((a,b)=>distance(a)-distance(b));
  const q=options(intro+'Parmi les cases proposées, laquelle cette pièce visera-t-elle depuis '+m.to+' ?',[target,...miss.slice(0,2)],0,
   'Après '+move+', '+names[m.piece]+' en '+m.to+' vise '+target+'.','Imagine la pièce sur sa case d’arrivée. Vérifie son déplacement et les obstacles.',(Number(m.from[1])+m.to.charCodeAt(0))%3);
  q.afterArrow=m.to+target;return q;
 }
 function moveGoal(s,i,level){
  const prompt=s.prompts[i/2],frames=D.frames(Chess,s);
  const {m,fen}=frames[i],after=new Chess(fen),targets=D.targets(after,m.to);
  const victims=targets.filter(t=>after.get(t)?.color===after.turn()&&after.get(t).type!=='p');
  if(after.in_checkmate())return 'Trouve le mat en un. Vérifie toutes les cases de fuite.';
  const source=i?frames[i-1].fen:s.fen;
  const legal=new Chess(source).moves({verbose:true});
  if(level>1&&victims.length>=2&&!m.promotion){
   const forks=legal.filter(x=>{
    if(level===2&&x.piece!==m.piece)return false;
    const c=new Chess(source);c.move(x);
    return c.in_check()===after.in_check()&&D.targets(c,x.to).filter(t=>c.get(t)?.color===c.turn()&&c.get(t).type!=='p').length>=2;
   });
   if(forks.length>1)return prompt;
   const what=victims.some(t=>after.get(t).type==='k')?'Donne échec et attaque une autre pièce':'Crée deux menaces sur des pièces adverses';
   return what+(level===2?' avec '+names[m.piece]:'')+'.';
  }
  if(level>1&&m.captured&&after.in_check()&&!m.promotion&&legal.filter(x=>x.piece===m.piece&&x.captured&&/[+#]/.test(x.san)).length===1)return 'Trouve une prise avec échec en utilisant '+names[m.piece]+'.';
  if(level>1&&i===0&&frames.at(-1).m.san.endsWith('#')&&frames.length===3&&after.in_check()&&legal.filter(x=>/[+#]/.test(x.san)).length===1)
   return 'Commence par un échec. Cherche un mat au coup suivant si l’adversaire joue la réponse de l’exemple.';
  if(level>1&&prompt.includes(m.to)&&!m.promotion){
   const same=legal.filter(x=>x.from===m.from);
   if(m.captured&&same.filter(x=>x.captured===m.captured).length===1)
    return 'Avec '+names[m.piece]+' en '+m.from+', trouve comment prendre '+names[m.captured]+' adverse.';
   if(new Chess(source).in_check()&&same.length===1)
    return 'Pare l’échec avec '+names[m.piece]+' en '+m.from+'. Le roi devra être en sécurité après ton coup.';
   if(after.in_check()&&same.filter(x=>/[+#]/.test(x.san)).length===1)
    return 'Comment donner échec en déplaçant '+names[m.piece]+' en '+m.from+' ?';
   if(m.piece==='p'&&m.flags.includes('b'))return 'Avance de deux cases le pion de la colonne '+m.from[0]+'.';
   if(m.piece==='n'&&['d4','e4','d5','e5'].includes(m.to)&&same.filter(x=>['d4','e4','d5','e5'].includes(x.to)).length===1)
    return 'Replace le cavalier en '+m.from+' sur l’une des quatre cases centrales.';
  }
  return prompt;
 }
 function build(active,state){
  const l=byId(active.id);if(!l)return null;
  const p=active.key?state.mine.find(x=>keyOf(x)===active.key&&eligible(x)&&(!active.origin||originOf(x)===active.origin)):null;
  if(active.key&&!p)return null;
  if(active.counter&&(!p||!C.legalLine(Chess,p.fen,[p.coachEvidence.played,active.counter],true)))return null;
  const examples=transfers(l);
  if(!examples.length)return null;
  const previous=state.classroom.book[l.id];
  const level=previous?.helped.includes('apply')?Math.max(1,active.level-1):active.level;
  const transfer=examples[(active.turn+active.level-1)%examples.length];
  const steps=[];
  const quiz=(stage,skill,fen,ref,side,q,last=null,reply=null)=>steps.push({stage,skill,fen,ref,side,quiz:q,last,reply});
  const exercise=(stage,skill,s,ply,task)=>{
   const frames=D.frames(Chess,s),prev=frames[ply-1],frame=frames[ply];
   steps.push({stage,skill,fen:prev?.fen||s.fen,ref:s.ref||s.title||'Position d’entraînement',side:s.fen.split(' ')[1],
    expected:s.line[ply],prompt:task,guide:s.prompts[ply/2],last:prev?.m,replyNote:prev&&prev.caption,
    note:s.notes?.[ply]||frame.caption,final:ply===s.line.length-1,seq:s,ply});
  };
  if(p){
   const c=new Chess(p.fen),e=p.coachEvidence,played=c.move(C.uciObj(e.played));
   if(active.counter){
    const reply=new Chess(c.fen()).move(C.uciObj(active.counter));
    const guide=reply.san.endsWith('#')?'Cherche un échec qui ne laisse aucune fuite, prise ou interposition.':
     c.in_check()?'Il faut d’abord parer l’échec. Compare les défenses possibles.':
     reply.san.endsWith('+')?'Cherche un échec et vérifie les réponses possibles.':
     reply.captured?'Compare les prises. Que peut reprendre l’autre camp ?':
     'Cherche une façon d’améliorer une pièce ou de créer une menace. Vérifie la réponse de l’autre camp.';
    steps.push({stage:'Dans le camp adverse',skill:'spot',fen:c.fen(),side:c.turn(),ref:p.src,last:played,
     expected:active.counter,counter:true,guide,
     prompt:'Tu viens de jouer '+san(played)+'. Quelle réponse trouverais-tu avec les '+colors[c.turn()]+' ?'});
   }else quiz('Ta partie','spot',c.fen(),p.src,played.color,danger(c,played),played);
   steps.push({stage:'Ta partie',skill:'fix',fen:p.fen,side:played.color,ref:p.src,expected:e.best,played:e.played,
    prompt:'Revenons un coup en arrière. Que jouerais-tu à la place de '+san(played)+' ?',guide:errorTheme(p).why});
  }
  const s=l.study,side=s.fen.split(' ')[1];
  quiz('Observation','see',s.fen,s.ref,side,{...l.observation,hint:l.method});
  exercise('Exemple guidé','choose',s,0,s.prompts[0]);
  const start=new Chess(s.fen),first=start.move(C.uciObj(s.line[0]));
  quiz('Ton raisonnement','explain',start.fen(),s.ref,side,l.quiz,first);
  exercise('Exemple guidé','choose',s,2,s.prompts[1]);
  for(let i=0;i<transfer.line.length;i+=2){
   exercise('À toi de jouer','apply',transfer,i,moveGoal(transfer,i,level));
   if(i===0&&transfer.line.length>=3){
    const c=new Chess(transfer.fen),m=c.move(C.uciObj(transfer.line[0]));
    quiz('Anticipation','predict',c.fen(),transfer.ref||'Position d’entraînement',m.color,forecast(c.fen(),transfer.line[1]),m,transfer.line[1]);
   }
  }
  if(active.step>=steps.length)return null;
  const step=steps[active.step];
  if(active.answer){
   if(step.quiz?active.answer!=='ok':!C.validUci(active.answer)||!new Chess(step.fen).move(C.uciObj(active.answer)))return null;
   if(!step.quiz&&!step.played&&!step.counter&&!D.accepts(Chess,step.seq,step.ply,step.fen,active.answer))return null;
  }
  return {l,p,steps,transfer};
 }
 // Sur le plateau, seules les cases proposées sont sélectionnables. Une
 // question textuelle ou ambiguë garde ses choix écrits.
 function pointChoices(q){
  if(!q)return null;
  const pattern=/^(?:(?:Le |La )?(?:roi|dame|tour|fou|cavalier|pion) (?:(?:noir|blanc|noire|blanche) )?)?[a-h][1-8](?: et [a-h][1-8])?$/i;
  if(!q.choices.every(x=>pattern.test(x)))return null;
  const sets=q.choices.map(x=>x.match(/\b[a-h][1-8]\b/g).sort());
  const size=sets[0].length;
  if(!sets.every(a=>a.length===size&&new Set(a).size===size)||new Set(sets.map(a=>a.join())).size!==sets.length)return null;
  return {size,sets,cells:[...new Set(sets.flat())].sort()};
 }
 function aided(active,step,hint=active.hint){
  const helped=active.helped.includes(step.skill)?active.helped:[...active.helped,step.skill];
  return {...active,hint,helped};
 }
 function reflect(step,i,l){
  const q=step.quiz;
  const answer=q.choices[i];
  if(step.reply&&q.afterArrow){
   const c=new Chess(step.fen),m=c.move(C.uciObj(step.reply));
   if(!D.targets(c,m.to).includes(answer))
    return 'Après '+san(m)+', '+names[m.piece]+' ne vise pas '+answer+'. Repars de '+m.to+' et suis ses déplacements possibles.';
  }
  if(step.skill==='spot'){
   if(i===q.choices.indexOf('Mater en un coup'))return 'Tous les échecs laissent au moins une défense. Vérifie les prises, les fuites et les interpositions.';
   if(q.arrow)return 'Essaie de prévoir un coup depuis '+q.arrow.slice(0,2)+'. Peut-il donner échec, prendre une pièce ou même mater ?';
  }
  if(step.skill==='explain'&&l.id==='fourchette'){
   const c=new Chess(step.fen),from=step.last.to,t=D.targets(c,from);
   const other=(answer.match(/[a-h][1-8]/g)||[]).find(s=>!t.includes(s));
   if(other)return 'Depuis '+from+', le cavalier ne peut pas atteindre '+other+' en un saut. Compte deux cases dans un sens et une de côté.';
  }
  return 'Tu as choisi « '+answer+' ». '+hintFor(step,1,l);
 }
 function hintFor(step,n,lesson){
  if(step.quiz){
   const q=step.quiz;
   return n===1?(q.hint||lesson.method):q.choices[q.correct]+' · '+q.explanation;
  }
  if(n===1)return step.guide!==step.prompt?step.guide:lesson.method;
  const m=new Chess(step.fen).move(C.uciObj(step.expected));
  if(n===2)return 'Regarde '+names[m.piece]+' en '+m.from+'. Quelles cases peut atteindre cette pièce ?';
  return 'Essaie '+san(m)+' en allant de '+m.from+' à '+m.to+'.';
 }
 function result(state,active,now=Date.now()){
  const old=state.classroom.book[active.id],assisted=active.helped.length>0;
  const advance=!old||now>=old.due;
  const box=assisted?0:advance?Math.min(5,(old?.box||0)+1):old.box;
  const due=assisted?now+3600000:advance?now+[0,1,3,7,14,30][box]*86400000:old.due;
  return {n:Math.min(999999,active.turn+1),at:now,box,due,helped:active.helped.slice(),key:active.key};
 }
 return {byId,labels,colors,pointChoices,reflect,request,gradeRequest,gradePlan,gameLine,build,eligible,errorTheme,keyOf,originOf,transfers,seed,recommend,forecast,aided,hintFor,result,san,code};
});
