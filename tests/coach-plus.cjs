'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {Chess}=require('../chess.js'),C=require('../core.js'),G=require('../move-guide.js')(Chess,C,require('../academy-deep.js'));
const src=fs.readFileSync(require.resolve('../app.js'),'utf8');
test('Bilan limité à trois moments jouables du bon camp, priorité au mat',()=>{
 const c=new Chess(),mvs=[],fens=[],coach=[];
 for(const san of ['e4','e5','Nf3','Nc6','Bc4','Nf6','d3','d6','O-O','Bg4']){
  fens.push(c.fen());const options=c.moves({verbose:true}),m=c.move(san);mvs.push(m);
  const alt=options.find(x=>x.san!==san);coach.push({k:'mistake',loss:12+mvs.length,phase:'op',before:65,after:50,best:alt.from+alt.to});
 }
 coach[0].missesMate=true;coach[8].k='unknown';
 const r=C.coachTurningPoints(Chess,{mvs,fens,coach},'w');
 assert.equal(r.evaluated,4);assert.deepEqual(r.points.map(row=>row.i),[0,6,4]);assert.equal(r.missed,4);
 assert.equal(C.coachTurningPoints(Chess,{mvs,fens,coach},'b').points[0].i,9);
 assert.equal(C.coachTurningPoints(Chess,{mvs:[],fens:[],coach:[]}).points.length,0);
});
test('Prévision isolée et rejouable, sans modification de la position de départ',()=>{
 const els={},get=id=>els[id]??={isConnected:true,classList:{contains:()=>false,toggle(){}}};
 let board;
 class Board{constructor(el,o){this.o=o;board=this;}setChess(c){this.c=c;}flip(){}}
 const ctx=vm.createContext({C,Chess,G,$:get,Board,allBoards:new Set(),showGen:()=>{},ciSay:()=>{},ciLevel:()=>'beginner'});
 vm.runInContext(src.slice(src.indexOf('function predictionBoard('),src.indexOf('function guidedAdvice(')),ctx);
 const line=G.series(C.START,['f3','e5','g4','Qh4#']);ctx.predictionBoard(line.slice(2));const before=board.c.fen();
 board.o.onMove({from:'d7',to:'d6'});assert.equal(before,board.c.fen());assert.equal(board.o.canMove(),true);
 board.o.onMove({from:'d8',to:'h4'});assert.equal(board.c.in_checkmate(),true);assert.equal(board.o.canMove(),false);
 get('anticipateRetry').onclick();assert.equal(before,board.c.fen());assert.equal(before,line[2].after);
});

test('Programme adaptatif, budget exact même sans partie et respect des jours de repos',()=>{
 const now=new Date(2026,11,28,12),s=C.defaults();
 s.coachGoals={...C.coachGoalDefaults(),focus:'end',days:[1,3,5]};
 for(const time of [15,30,45,60,90,120])for(const elo of [null,850,1516,2100]){
  const p=C.weeklyCoachPlan({time,target:1550},s,elo,now);
  assert.equal(p.weeklyMinutes,3*time);assert.equal(p.near,elo===1516);
  for(const d of p.week){
   const plan=C.dailyProgram({time},s,elo,false,new Date(d.date+'T12:00:00'),p);
   assert.equal(plan.tasks.reduce((n,t)=>n+t.minutes,0),d.scheduled?time:0);
   assert.equal(plan.tasks.some(t=>t.kind==='eg'),d.scheduled);
   assert.equal(plan.tasks.length,new Set(plan.tasks.map(t=>t.kind)).size);
   assert.ok(plan.tasks.every(t=>t.kind!=='an'&&t.target>0&&t.minutes>0));
  }
 }
});
test('La première tentative sur chaque position de la semaine passée détermine le rythme',()=>{
 const now=new Date(2026,11,28,12),previous=+new Date(2026,11,23,12);
 const plan=s=>C.weeklyCoachPlan({time:30},s,1516,now);
 for(const [n,clean,pace] of [[4,0,'steady'],[5,2,'review'],[5,3,'steady'],[5,4,'deeper']]){
  const s=C.defaults();
  for(let i=0;i<n;i++)C.recordCoachPractice(s,'ex'+i,'opening',i<clean?'clean':'assisted',1,previous+i);
  C.recordCoachPractice(s,'ex0','opening','assisted',1,previous+1000);
  C.recordCoachPractice(s,'ex6','opening','clean',1,+now);
  assert.equal(plan(s).pace,pace);assert.equal(plan(s).last.n,n);assert.equal(plan(s).last.clean,clean);
 }
 const s=C.defaults();C.recordDailyActivity(s,'strategy',now);
 assert.equal(C.dailyCounts(s,'2026-12-28').strategy,1);
 assert.equal(C.dailyCounts(s,'2026-12-28').coach,0);
});

const pool=vm.runInNewContext(fs.readFileSync(require.resolve('../data.js'),'utf8')+';PUZ');
test('Défi commun à minuit à Paris, changement d’heure et 130 lignes légales',()=>{
 const first=C.dailyChallenge(pool,new Date('2026-03-28T23:10:00Z'));
 assert.equal(first.date,'2026-03-29');
 assert.equal(first.index,C.dailyChallenge(pool,new Date('2026-03-29T21:59:59Z')).index);
 assert.notEqual(first.index,C.dailyChallenge(pool,new Date('2026-03-29T22:00:00Z')).index);
 const seen=new Set();
 for(let i=0;i<pool.length;i++){
  const d=C.dailyChallenge(pool,new Date(Date.UTC(2026,0,i+1,12)));
  seen.add(d.index);assert.equal(d.moves.length%2,1);assert.ok(C.legalLine(Chess,d.fen,d.moves,true));
 }
 assert.equal(seen.size,pool.length);
});
test('Défis, premier résultat protégé, badges distincts, reprise et sauvegarde validée',()=>{
 const state=C.defaults(),now=new Date(2026,11,1,12),d=C.dailyChallenge(pool,now);
 assert.equal(C.recordChallenge(state,d.date,'assist',now),'assisted');
 const backup=()=>C.validateBackup({app:'coach-echecs',v:2,profile:null,games:[],state:JSON.parse(JSON.stringify(state))},Chess);
 assert.equal(backup().state.duels[d.date],'assisted');
 assert.equal(C.recordChallenge(state,d.date,'solve',now),'guided');
 assert.equal(C.recordChallenge(state,d.date,'solve',now),null);
 assert.equal(C.dailyCounts(state,d.date).pz,1);assert.equal(state.pzElo,1200);
 state.achievements=C.advanceAchievements(state,now).next;
 assert.ok(Object.hasOwn(state.achievements.earned,'duel1'));
 for(let i=1;i<=7;i++){
  const t=new Date(+now+i*86400000),date=C.dailyChallenge(pool,t).date;
  assert.equal(C.recordChallenge(state,d.date,'solve',t),null);
  assert.equal(C.recordChallenge(state,date,'solve',t),'clean');
  assert.equal(C.recordChallenge(state,date,'assist',t),null);
  state.achievements=C.advanceAchievements(state,t).next;
  assert.equal(Object.hasOwn(state.achievements.earned,'duel3'),i>=3);
  assert.equal(Object.hasOwn(state.achievements.earned,'duel7'),i>=7);
 }
 assert.equal(backup().state.rewards.total,0);
 state.duels['2026-02-31']='clean';assert.throws(backup,/défis/);
});
test('Échiquier du défi, réponse automatique, copie sans identifiant et rejeu',async()=>{
 const state=C.defaults(),els={},get=id=>els[id]??={isConnected:true,classList:{contains:()=>false,add(){},remove(){}}};
 let board,saved=0;
 class Board{constructor(el,o){this.o=o;board=this;}setChess(c){this.c=c;}flip(){}render(){}}
 const ctx=vm.createContext({C,Chess,G,$:get,Board,allBoards:new Set(),showGen:()=>{},closeGen:()=>{},sleep:async()=>{},
  S:state,PUZ:pool,URL,location:{href:'https://example.org/coach/?code=private#home'},uciObj:C.uciObj,
  save:()=>true,saveAchievements:()=>{saved++;return true;},renderRewards:()=>{},renderWeeklyCoach:()=>{}});
 vm.runInContext(src.slice(src.indexOf('function duelLabel('),src.indexOf('function renderRewards(')),ctx);
 const d=C.dailyChallenge(pool);
 ctx.openChallenge();get('duelHint').onclick();assert.equal(state.duels[d.date],'assisted');
 ctx.openChallenge();
 for(let i=0;i<d.moves.length;i+=2)await board.o.onMove(C.uciObj(d.moves[i]));
 assert.equal(state.duels[d.date],'guided');assert.equal(board.o.canMove(),false);assert.equal(saved,1);
 assert.match(ctx.duelMessage(d),/Résolu avec aide/);assert.doesNotMatch(ctx.duelMessage(d),/private|code=|#home/);
 ctx.openChallenge();
 for(let i=0;i<d.moves.length;i+=2)await board.o.onMove(C.uciObj(d.moves[i]));
 assert.equal(saved,1);
});
test('Défi entre amis, consentement, plafond individuel, anciennes dates et tiers exclus',()=>{
 const ui=fs.readFileSync(require.resolve('../social-ui.js'),'utf8');
 const goal=vm.runInNewContext(ui.slice(ui.indexOf('function sharedGoal('),ui.indexOf('function renderFriendChallenge('))+';sharedGoal');
 const now=new Date(2026,11,30,16),person=(active_days,status='accepted',time=now)=>({status,summary:{active_days},shared_at:time.toISOString()});
 const peers=[person(3),person(7,'pending'),person(7,'accepted',new Date(2026,11,27)),person(5,'accepted',new Date(2027,0,1)),{status:'accepted'}];
 const g=goal(person(2),peers,now);
 assert.equal(g.count,1);assert.equal(g.total,5);assert.equal(g.target,6);assert.equal(g.complete,false);
 assert.equal(goal(person(7),peers,now).complete,true);assert.equal(goal(person(7),[],now).complete,false);
 assert.equal(goal({},peers,now).mine,null);
});
