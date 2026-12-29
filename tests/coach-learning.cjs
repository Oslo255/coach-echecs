'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {Chess}=require('../chess.js'),C=require('../core.js'),A=require('../academy.js'),D=require('../academy-deep.js');
const read=f=>fs.readFileSync(require.resolve('../'+f),'utf8');
test('103 observations avant le premier coup et 103 défis sur une position encore inconnue dans la leçon',()=>{
 const questions=new Set();
 for(const l of A.lessons){
  const q=l.observation,steps=D.course(l,Chess);
  assert.match(q.prompt,/\?/);assert.equal(new Set(q.choices).size,3);
  assert.ok(q.choices[q.correct]&&q.explanation.length>20&&q.challenge.length>15,l.id);
  questions.add(q.prompt);
  const known=steps.slice(0,7).flatMap(s=>s.line?[s.fen,...D.frames(Chess,s).map(x=>x.fen)]:[s.quiz?.fen||s.task?.fen]);
  assert.equal(known.some(f=>f?.split(' ')[0]===steps[7].fen.split(' ')[0]),false,l.id);
  assert.equal(steps[0].task.fen,l.study.fen);
 }
 assert.equal(questions.size,103);
});
test('Chaque notion utilise au moins cinq diagrammes légaux et différents, sans perdre les promotions',()=>{
 for(const lesson of A.lessons){
  const pool=D.memoryPositions(lesson,Chess),seen=new Set();
  for(const s of pool){
   const f=s.fen.split(' ')[0];assert.ok(!seen.has(f),lesson.id);seen.add(f);
   assert.equal(s.prompts.length,Math.ceil(s.line.length/2));
   assert.ok(s.line.length%2===1&&s.prompts.every(Boolean));
   assert.ok(C.legalLine(Chess,s.fen,s.line,true),lesson.id);
  }
  assert.ok(seen.size>=5,lesson.id);
 }
});
test('Calendrier en jours locaux, reprise sans avance et retour au lendemain après une aide',()=>{
 const s=C.defaults(),id=A.lessons[0].id,now=+new Date(2026,2,27,19,45);
 let m=C.recordLessonMemory(s,id,false,now);
 for(const [stage,days] of [1,3,7,14,30,30].entries()){
  const date=new Date(m.at);date.setDate(date.getDate()+days);date.setHours(0,0,0,0);
  assert.equal(m.due,+date);assert.equal(m.turn,stage);assert.equal(m.stage,Math.min(stage,4));
  assert.deepEqual(C.memoryQueue(s,A.lessons,m.due-1),[]);
  assert.equal(C.recordLessonMemory(s,id,true,m.due-100,true),m);
  assert.equal(C.memoryQueue(s,A.lessons,m.due)[0].id,id);
  m=C.recordLessonMemory(s,id,true,m.due,true);
 }
 m=C.recordLessonMemory(s,id,false,m.due,true);
 assert.equal(m.stage,0);assert.equal(m.turn,7);assert.equal(C.validLessonMemory(s.lessonMemory),true);
 assert.equal(C.recordLessonMemory(s,'__proto__',true,now),null);
 assert.ok(C.validateBackup({app:'coach-echecs',v:2,profile:null,state:s},Chess));
 s.lessonMemory[id].due=0;
 assert.throws(()=>C.validateBackup({app:'coach-echecs',v:2,profile:null,state:s},Chess),/révisions/);
});
test('Bilan sur les 50 parties jouées les plus récentes, sans mélanger imports, doublons, parties en cours ou anciennes revues',()=>{
 const games=Array.from({length:60},(_,i)=>({id:'g'+i,r:'1-0',d:'2026.01.01',t:'00:'+String(i).padStart(2,'0')+':00'}));
 const s=C.defaults(),zero={e:0,n:0},review=(i,at,e=1)=>({id:'g'+i,at,n:10,major:e,side:'w',quality:90,
    phases:{op:{n:6,e},end:zero,mid:{n:4,e:0}},skills:{opening:{n:6,e},ending:zero,king:zero,tactics:{n:4,e},strategy:{n:4,e:0}}});
 games.push(games[59],{id:'playing',r:'*',d:'2026.02.01',t:''});
 assert.equal(C.recentPersonal(games).length,50);assert.equal(C.recentPersonal(games).at(-1).id,'g10');
 assert.equal(C.skillReport(s,games).rows[0].percent,null);
 s.coachReviews.push(review(0,500),review(58,30,2),review(58,15,0),review(59,12,0));
 let r=C.skillReport(s,games);
 assert.equal(r.priority,null);assert.equal(r.analyzed,2);assert.equal(r.missing,48);assert.equal(r.rows[1].percent,75);
 s.coachReviews.push(review(59,25),{...review(57,21),skills:undefined});
 delete s.coachReviews.at(-1).skills;
 r=C.skillReport(s,games);
 assert.equal(r.detailed,2);assert.equal(r.analyzed,3);assert.equal(r.missing,48);
 assert.equal(r.rows[0].n,18);assert.equal(r.rows[1].n,8);assert.equal(r.rows[1].percent,63);
 assert.equal(r.rows[3].percent,null);assert.equal(r.priority.id,'tactics');
 assert.ok(C.validateBackup({app:'coach-echecs',v:2,profile:null,state:s},Chess));
 s.coachReviews[0].skills.king={n:17,e:0};
 assert.throws(()=>C.validateBackup({app:'coach-echecs',v:2,profile:null,state:s},Chess),/bilans/);
});
test('Seuls les coups évalués du joueur comptent. Les situations tactiques et le danger autour du roi se recoupent',()=>{
 const c=new Chess(),R={fens:[c.fen()],mvs:[],coach:[],ev:[]};
 for(const san of ['e4','e5','Qh5','Nc6','Bc4','Nf6','Qxf7#']){
  const m=c.move(san);R.mvs.push(m);R.fens.push(c.fen());
  R.coach.push({k:san==='e5'?'unknown':san==='Nf6'?'blunder':'best',phase:'op',best:san==='Nf6'?'g7g6':m.from+m.to});
  R.ev.push({pv:[m.from+m.to]});
 }
 const stats=C.gameSkills(Chess,R,'b');
 assert.deepEqual(stats.opening,{n:2,e:1});assert.deepEqual(stats.tactics,{n:1,e:1});assert.deepEqual(stats.king,{n:1,e:1});
 assert.deepEqual(C.gameSkills(Chess,R,'w').opening,{n:4,e:0});
 assert.deepEqual(stats.ending,{n:0,e:0});
});
test('Le coach montre la menace de mat du berger et distingue un échec déjà donné',()=>{
 const c=new Chess();assert.equal(C.positionThreat(Chess,c.fen()),null);
 for(const m of ['e4','e5','Qh5','Nc6','Bc4'])c.move(m);
 const t=C.positionThreat(Chess,c.fen());
 assert.equal(t.from,'h5');assert.equal(t.to,'f7');assert.match(t.text,/Dxf7#/);
 c.move('Nf6');c.move('Qxf7#');assert.equal(C.positionThreat(Chess,c.fen()),null);
 const b=new Chess();b.move('e4');b.move('d5');b.move('Bb5+');
 assert.match(C.positionThreat(Chess,b.fen()).text,/en échec/);
});
test('Question écrite en français, coup proposé, prise et trajectoires en fonction du trait',()=>{
 const src=read('coach-ai.js'),ctx={Chess,C,CoachAcademyDeep:D};
 vm.runInNewContext(src.match(/const (?:camp|pieceCode|pieces|normal)=[^\n]+/g).join('\n')+'\n'+src.slice(src.indexOf('function proposal('),src.indexOf('function ending(')),ctx);
 const ask=(q,c=new Chess())=>ctx.parseQuestion(c.fen(),q);
 assert.equal(ask('Et si je joue Cf3 ?').moves[0].from,'g1');
 assert.equal(ask('Comment jouer un meilleur plan ?').kind,'plan');
 assert.equal(ask('Pourquoi mon coup est mauvais ?').kind,'last');
 assert.equal(ask('Que menace mon adversaire ?').kind,'threat');
 assert.equal(ask('Si je joue e2e5 ?').moves.length,0);
 const c=new Chess();c.move('e4');c.move('d5');
 assert.equal(ask('Pourquoi ne pas prendre en d5 ?',c).moves[0].from,'e4');
 assert.ok(ask('Qui attaque e4 ?',c).arrows.some(a=>a.from==='d5'&&a.to==='e4'));
});
test('Accueil compact avec trois actions, bilan accessible et questions dans les six ateliers',()=>{
 const html=read('index.html'),home=html.slice(html.indexOf('data-pane="home"'),html.indexOf('data-pane="home/dashboard"'));
 for(const id of ['dailyStart','homeAnalyse','homePlay'])assert.ok(home.includes('id="'+id+'"')&&home.indexOf('id="'+id+'"')<home.indexOf('id="homeMore"'));
 assert.ok(home.indexOf('id="homeMore"')<home.indexOf('class="quick-grid"'));
 for(const key of ['ana','ci','ac','og','eg','pz'])assert.ok(html.includes('id="'+key+'Desk"'),key);
 assert.ok(html.includes('id="ciSkillReport"'));
});
test('Le parcours automatique suit le bilan et respecte le niveau, la catégorie choisie et les acquis',()=>{
 const S=C.defaults(),src=read('app.js'),ctx={S,A,C,D,mainElo:()=>1516,acDeep:()=>S.academyDeep,acDeepProgress:()=>({}),personalReport:()=>({priority:{id:'ending'}})};
 vm.runInNewContext(src.slice(src.indexOf('function skillLesson('),src.indexOf('function renderSkillReport(')),ctx);
 const first=ctx.acPath()[0];assert.equal(first.category,'end');assert.equal(first.level,3);
 S.academyDeep[first.id]={best:12};
 assert.notEqual(ctx.acPath()[0].id,first.id);
 assert.match(ctx.skillLesson({id:'king'}).id,/roque|defense-|roi-capture/);
 S.academyPath={level:'2',category:'tactics'};
 assert.equal(ctx.skillLesson({id:'ending'}),null);
 assert.ok(ctx.acPath().every(x=>x.level===2&&x.category==='tactics'));
});
