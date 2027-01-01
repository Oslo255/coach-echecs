'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {Chess}=require('../chess.js'),C=require('../core.js'),A=require('../academy.js'),D=require('../academy-deep.js');
const G=require('../move-guide.js')(Chess,C,D),P=require('../professor.js')({Chess,C,A,D,G});
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const time=Date.UTC(2026,11,30,10);
function position(moves,played,best,phase='op'){
 const c=new Chess();for(const m of moves.split(' '))assert.ok(c.move(m));
 return {id:'test'+moves,fen:c.fen(),src:'ta partie contre A',moves:[best],rating:1420,coachPhase:phase,coachEvidence:{best,played,before:65,after:25,ply:c.history().length+1}};
}
const blunder=position('e4 e5 Qh5 Nc6 Bc4','g8f6','g7g6');
test('Prof · 103 cours, 268 applications sur des diagrammes différents et toutes les suites rejouées',()=>{
 let n=0,point=0;
 for(const l of A.lessons){
  const state=C.defaults(),cases=P.transfers(l);
  assert.ok(cases.length,l.id);
  const seen=new Set([l.study.fen.split(' ')[0]]);
  for(let turn=0;turn<cases.length;turn++){
   const a={...P.seed(state,l.id,2),turn};
   const plan=P.build(a,state);
   assert.ok(plan,l.id);
   const layout=plan.transfer.fen.split(' ')[0];assert.ok(!seen.has(layout),l.id);seen.add(layout);
   n++;
   assert.equal(plan.steps[0].fen,l.study.fen);assert.equal(plan.steps[2].fen,l.quiz.fen);
   assert.ok(plan.steps.some(x=>x.skill==='predict'));
   assert.ok(plan.steps.length>=7&&plan.steps.length<=10);
   for(const [i,s] of plan.steps.entries()){
    assert.ok(C.safeFen(Chess,s.fen),l.id);
    assert.ok(s.ref);
    const c=new Chess(s.fen);
    if(s.quiz){
     const q=s.quiz;
     assert.ok(q.choices[q.correct]&&q.prompt&&q.explanation,l.id);
     const pick=P.pointChoices(q);
     if(pick){
      point++;
      assert.ok(pick.cells.every(k=>/^[a-h][1-8]$/.test(k)));
      assert.equal(pick.sets.length,q.choices.length);
     }
     if(s.reply){
      const m=c.move(C.uciObj(s.reply));assert.ok(m);
      assert.equal(c.fen(),plan.steps[i+1].fen,l.id);
      if(q.afterArrow){
       const targets=D.targets(c,m.to);
       assert.deepEqual(q.choices.filter(t=>targets.includes(t)),[q.choices[q.correct]]);
      }else if(q.choices.length===4){
       assert.equal(q.choices[q.correct],(m.captured?['Une prise sans échec','Une prise avec échec']:['Ni prise ni échec','Un échec sans prise'])[+c.in_check()]);
      }
     }
    }else{
     assert.ok(s.prompt&&s.note&&s.guide,l.id);
     assert.equal(c.turn(),s.side);
     assert.ok(c.move(C.uciObj(s.expected)),l.id);
     assert.ok(D.accepts(Chess,s.seq,s.ply,s.fen,s.expected));
     if(plan.steps[i+1]?.quiz)assert.equal(c.fen(),plan.steps[i+1].fen);
     for(const k of [1,2,3])assert.ok(P.hintFor(s,k,l));
    }
   }
  }
 }
 assert.equal(n,268);assert.ok(point>=250);
});
test('Prof · une erreur des Noirs ramène réellement au coup précédent et montre un mat légal',()=>{
 const s=C.defaults();s.mine=[blunder];
 const r=P.recommend(s,2,'calculation',time);
 assert.equal(r.id,'mat');assert.equal(r.p,blunder);assert.doesNotMatch(r.why,/Dxf7/);
 const active=P.seed(s,r.id,2,r.p),course=P.build(active,s),[look,fix]=course.steps;
 assert.equal(look.side,'b');assert.equal(look.quiz.arrow,'h5f7');assert.equal(look.quiz.choices[look.quiz.correct],'Mater en un coup');
 const c=new Chess(look.fen);assert.equal(c.turn(),'w');assert.ok(c.move(C.uciObj(look.quiz.arrow)));assert.ok(c.in_checkmate());
 assert.equal(fix.fen,blunder.fen);assert.equal(fix.played,'g8f6');assert.equal(fix.expected,'g7g6');
 assert.match(G.contrast(G.describe(fix.fen,fix.played),G.describe(fix.fen,fix.expected)),/mat immédiat/i);
 s.mine=[];assert.equal(P.build(active,s),null);
});
test('Prof · les erreurs non vérifiables ou déjà planifiées ne servent pas à inventer un diagnostic',()=>{
 const s=C.defaults(),e=blunder.coachEvidence;
 for(const p of [{...blunder,fen:'bad'}, {...blunder,coachEvidence:{...e,after:65}},{...blunder,coachEvidence:{...e,best:'a8h8'}},{...blunder,coachEvidence:{...e,played:'g7g6'}}]){
  assert.equal(P.eligible(p),false);
 }
 s.mine=[blunder];C.recordCoachPractice(s,C.coachPositionId(blunder),'mate','clean',1,time);
 assert.equal(P.recommend(s,2,'calculation',time+1).p,null);
 assert.equal(P.recommend(s,2,'calculation',time+86400000).p,blunder);
});
test('Prof · les fourchettes se reconnaissent sur les cases occupées après le saut',()=>{
 const l=P.byId('fourchette'),p={...blunder,fen:l.study.fen,moves:[l.study.line[0]],coachPhase:'mid',coachEvidence:{...blunder.coachEvidence,played:'a2a3',best:l.study.line[0]}};
 assert.ok(P.eligible(p));assert.equal(P.errorTheme(p).id,l.id);
 const q=P.pointChoices(l.quiz);
 assert.deepEqual(q.sets[l.quiz.correct],['a8','e8']);assert.equal(q.size,2);
 assert.equal(P.pointChoices({choices:['a8','a8','b8']}),null);
});
test('Prof · révisions espacées, aucune avance en répétant immédiatement, échéance après un indice',()=>{
 const s=C.defaults(),id='fourchette';
 function put(t,helped=[]){
  const a={...P.seed(s,id,2),helped};
  return s.classroom.book[id]=P.result(s,a,t);
 }
 const initial=put(time);assert.equal(initial.due,time+86400000);
 const early=put(time+1);assert.equal(early.box,1);assert.equal(early.due,initial.due);
 const review=put(initial.due);assert.equal(review.box,2);assert.equal(review.due,initial.due+3*86400000);
 const retry=put(review.due,['apply']);assert.equal(retry.box,0);assert.equal(retry.due,review.due+3600000);
 const due=P.recommend(s,1,'ending',retry.due);
 assert.equal(due.id,id);assert.match(due.why,/Réutiliser/);
 assert.equal(s.pzElo,1200);assert.deepEqual(s.academyDeep,{});
});
test('Prof · adaptation au niveau, puis rotation même après une difficulté dans la nouvelle position',()=>{
 const s=C.defaults();
 assert.equal(P.recommend(s,1,'calculation').id,'developpement');
 assert.equal(P.recommend(s,2,'calculation').id,'fourchette');
 assert.notEqual(P.recommend(s,3,'calculation').id,'fourchette');
 const a=P.seed(s,'fourchette',2),plan=P.build(a,s);
 s.classroom.book[a.id]=P.result(s,P.aided(a,{skill:'apply'}),time);
 const next=P.build(P.seed(s,a.id,2),s);assert.notEqual(plan.transfer.fen,next.transfer.fen);
 assert.equal(next.steps.find(x=>x.skill==='apply').prompt,next.transfer.prompts[0]);
});
test('Prof · reprise et sauvegarde compatibles, rejeter des états corrompus',()=>{
 const d={app:'coach-echecs',v:2,games:[],profile:null,state:C.defaults()};
 delete d.state.classroom;assert.doesNotThrow(()=>C.validateBackup(d,Chess));
 const a=P.seed(C.defaults(),'fourchette',2);
 d.state.classroom={book:{},active:a};
 assert.doesNotThrow(()=>C.validateBackup(d,Chess));
 for(const attr of [{id:'__proto__'},{step:-1},{key:'../../'},{answer:'Cf3'},{level:7},{hint:4},{helped:['see','see']}]) {
  d.state.classroom.active={...a,...attr};assert.throws(()=>C.validateBackup(d,Chess),/carnet/);
 }
 assert.equal(P.build({...a,step:11},d.state),null);
 assert.equal(P.build({...a,step:1,answer:'e2e4'},d.state),null);
});
test('Prof · notion demandée en français sans confondre une question sur une partie',()=>{
 for(const [raw,id] of [['Apprends-moi la fourchette','fourchette'],['Explique-moi le clouage','clouage'],['C’est quoi l’opposition ?','opposition'],['le grand roque','open-groque'],['Explique moi la prise en passant','en-passant'],['Le carré du pion','end-carre-pion']])assert.equal(P.request(raw)?.id,id,raw);
 for(const q of ['Quel plan au coup 14 ?','Et si je joue Cf3 ?','Le mat au coup 10','Mes erreurs d’ouverture','Pourquoi je stagne ?'])assert.equal(P.request(q),null);
});
test('Prof · mise à jour et lien direct, y compris si un ancien cache ne contient pas le nouveau module',async()=>{
 const root='https://example.test/coach/',hash='#coach/prof';
 for(const old of [true,false]){
  const nodes={},get=id=>nodes[id]??={dataset:{}};
  const html=old?read('index.html').replace('professor-view.js','old.js'):read('index.html');
  vm.runInNewContext(read('mise-a-jour.js'),{document:{getElementById:get},location:{href:root+'mise-a-jour.html'+hash,hash},
   window:{addEventListener(){}},navigator:{},AbortController,URL,setTimeout,clearTimeout,
   fetch:async url=>({ok:true,text:async()=>url===root+'?v=19.0.1'?html:read(url.slice(root.length).split('?')[0])})});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(get('check').dataset.state,old?'retry':'ready');
  assert.equal(get('open').href,'./?v=19.0.1#coach/prof');
 }
});
function gradedExample(reply='Qxf7#'){
 const state=C.defaults(),game={id:'g1',d:'2026-12-01',t:'10:00:00',w:'Bob',b:'Alice',r:'1-0',m:['e4','e5','Qh5','Nc6','Bc4','Nf6',reply]};
 const p={...blunder,id:'g1:5',coachPriority:42,coachEvidence:{...blunder.coachEvidence,tactical:true,reply:'h5f7'}};
 const review={id:game.id,side:'b',at:time,n:3,major:1,quality:65,errors:[5],
  phases:{op:{n:3,e:1},mid:{n:0,e:0},end:{n:0,e:0}},
  skills:{opening:{n:3,e:1},tactics:{n:1,e:1},strategy:{n:0,e:0},ending:{n:0,e:0},king:{n:1,e:1}}};
 state.mine.push(p);state.coachReviews.push(review);
 const plan=(focus='tactics',games=[game],span=10)=>P.gradePlan(state,C.playerGrades(state,games,'Alice',span),focus,2,time);
 return {state,game,p,review,plan};
}
test('Prof · la note sélectionne une erreur du bon camp, du bon thème et de la bonne période',()=>{
 const {game,p,plan,review}=gradedExample();
 assert.equal(plan().p,p);assert.equal(plan('opening').p,p);
 assert.equal(plan('strategy').p,null);assert.equal(plan('ending').p,null);
 const games=[game,...Array.from({length:10},(_,i)=>({...game,id:'r'+i,d:'2026-12-11'}))];
 assert.equal(plan('tactics',games,10).p,null);assert.equal(plan('tactics',games,25).p,p);
 for(const patch of [{r:'*'},{b:'Mallory'},{b:'Bob',w:'Alice'},{m:game.m.slice(0,5)},{m:[...game.m.slice(0,5),'g6']},{m:['a4',...game.m.slice(1)]}])
  assert.equal(plan('tactics',[{...game,...patch}]).p,null);
 review.errors=[1];assert.equal(plan().p,null);
});
test('Prof · isoler la partie exacte, distinguer la réplique calculée de la suite jouée et reprendre sans indice',()=>{
 const {game,state,p,plan}=gradedExample('Qf3');
 const duplicate={...p,id:'g2:5',src:'autre partie'};
 state.mine.unshift(duplicate);
 const pick=plan(),a=P.seed(state,pick.id,2,pick.p,pick.focus);
 assert.equal(a.id,'mat');assert.equal(a.counter,'h5f7');
 assert.deepEqual(P.gameLine(p,game),['g8f6','h5f3']);
 assert.deepEqual(P.gameLine(duplicate,game),[]);
 const course=P.build(a,state),[spot,fix]=course.steps;
 assert.equal(course.p,p);assert.equal(spot.side,'w');assert.equal(fix.side,'b');
 const c=new Chess(fix.fen);c.move(C.uciObj(fix.played));assert.equal(c.fen(),spot.fen);
 assert.ok(c.move(C.uciObj(spot.expected)));assert.ok(c.in_checkmate());
 assert.doesNotMatch(spot.prompt,/Dxf7/);assert.match(P.hintFor(spot,3,course.l),/Dxf7/);
 assert.equal(P.build({...a,counter:'a8h8'},state),null);
 assert.ok(P.build({...a,answer:'h5f7'},state));
 state.mine.pop();assert.equal(P.build(a,state),null);
});
test('Prof · les anciennes analyses restent utilisables et les données de cours invalides sont refusées',()=>{
 const {state,p,plan}=gradedExample();
 const backup=()=>C.validateBackup({app:'coach-echecs',v:2,games:[],profile:null,state},Chess);
 const a=P.seed(state,'mat',2,p,'tactics');state.classroom.active=a;assert.ok(backup());
 for(const patch of [{focus:'king'},{origin:'X'},{counter:'Qxf7#'},{origin:null},{key:null}]){
  state.classroom.active={...a,...patch};assert.throws(backup,/carnet/);
 }
 state.classroom.active=null;
 const original=p.coachEvidence;
 for(const patch of [{reply:'h5a8'},{reply:'zzzz'},{tactical:1}]){
  p.coachEvidence={...original,...patch};assert.throws(backup,/exercices/);
 }
 p.coachEvidence={...blunder.coachEvidence};assert.ok(backup());
 assert.equal(plan().p,p);assert.equal(plan().counter,'h5f7');
 assert.ok(P.build(P.seed(state,'mat',2,p),state).steps[0].quiz);
});
test('Prof · une décision calme du milieu de partie ne peut pas être confondue avec une tactique',()=>{
 const s=C.defaults(),mid=C.START.slice(0,-1)+'14',c=new Chess(mid),m=c.move('a4');
 const g={id:'test',m:['a4','e5'],start:mid,w:'Alice',b:'Bob',r:'0-1',d:'2026-12-11',t:'13:00'};
 const p={id:'test:0',fen:mid,src:'position test',moves:['e2e4'],coachPhase:'mid',coachEvidence:{before:60,after:35,played:'a2a4',best:'e2e4',ply:1,tactical:false,reply:'e7e5'}};
 const r={mvs:[m],coach:[{k:'mistake',best:'e2e4'}],fens:[mid,c.fen()],ev:[{}, {pv:['e7e5']}]};
 s.mine=[p];s.coachReviews=[{n:1,major:1,at:1,side:'w',id:g.id,errors:[0],skills:C.gameSkills(Chess,r,'w')}];
 const data=C.playerGrades(s,[g],'alice'),plan=P.gradePlan(s,data,'strategy',3);
 assert.equal(plan.p,p);assert.equal(P.byId(plan.id).category,'strategy');
 assert.equal(P.gradePlan(s,data,'tactics',3).p,null);
 assert.equal(P.build(P.seed(s,plan.id,3,p,plan.focus),s).steps[0].expected,'e7e5');
});
test('Prof · les demandes de note ou de pratique ciblée restent distinctes des demandes de théorie',()=>{
 for(const [q,focus] of [['Pourquoi ma note en tactique ?','tactics'],['travaille mes ouvertures','opening'],['Je veux progresser en stratégie','strategy'],['Comment améliorer mes finales ?','ending']])
  assert.equal(P.gradeRequest(q),focus);
 for(const q of ['Quel plan au coup 14 ?','Mes finales','Explique la fourchette','Ma note en ouverture et en finale','Et si je joue e4 ?'])assert.equal(P.gradeRequest(q),null);
});
