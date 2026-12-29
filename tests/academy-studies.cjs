'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {Chess}=require('../chess.js');
const C=require('../core.js'),A=require('../academy.js'),D=require('../academy-deep.js');
const lesson=id=>A.lessons.find(l=>l.id===id);
const play=(c,u)=>{assert.ok(!c.game_over(),u);const m=c.move(C.uciObj(u));assert.ok(m,u+' '+c.fen());return m;};

test('Cours · les 103 études affichent la réponse réelle et les deux positions exactes des questions',()=>{
 const seen=new Set(),titles=new Set();
 for(const l of A.lessons){
  const s=l.study,c=new Chess(s.fen),frames=D.frames(Chess,s);
  assert.ok(C.safeFen(Chess,s.fen),l.id);
  assert.ok(s.kind&&s.ref);
  titles.add(s.ref);
  assert.equal(s.line.length,3);
  assert.equal(l.tasks[0].fen,s.fen);
  assert.equal(s.notes.length,3);
  const learner=c.turn();
  for(const [i,u] of s.line.entries()){
   if(l.id!=='centre'&&i!==1){
    const t=l.tasks[i/2];assert.equal(t.fen,c.fen());assert.ok(A.evaluate(Chess,t,u));
    if(i===2)assert.ok(t.context.includes(s.notes[1]));
   }
   const m=play(c,u);
   assert.equal(s.san[i],C.frenchSan(m.san));
   assert.equal(c.fen(),frames[i].fen);
   assert.ok(s.notes[i].length>25&&frames[i].caption.includes(s.notes[i]),l.id);
   if(i===1)continue;
   const q=i===0?l.quiz:l.application;
   assert.equal(q.fen,c.fen(),l.id);assert.equal(q.type,'study');
   assert.equal(q.source,s.ref);assert.equal(q.orientation,learner);
   assert.equal(q.last,u);assert.equal(q.explanation,s.notes[i]);
   assert.ok(q.position.endsWith(s.san[i]));
   assert.ok(q.prompt.endsWith('?')&&q.choices[q.correct]&&q.hint);
   assert.equal(new Set(q.choices).size,3);
   seen.add(q.prompt);
  }
  assert.equal(s.goal,s.notes[2]);
 }
 assert.equal(seen.size,206);
 assert.equal(titles.size,103);
});

test('Cours · les coups précédents conduisent exactement au diagramme de la leçon',()=>{
 let count=0;
 for(const {study:s} of A.lessons){
  if(!s.setup.length)continue;
  const c=new Chess();
  for(const u of s.setup)play(c,u);
  assert.equal(c.fen(),s.fen,s.ref);count++;
 }
 assert.equal(count,54);
});

test('Cours · les ouvertures, règles hors promotion, stratégies et tactiques de milieu de partie gardent leur matériel',()=>{
 for(const l of A.lessons){
  if(l.category==='end'||l.id.startsWith('promotion')||['mat-tour-protegee','mat-escaliers','mat-dame-face','mat-promotion'].includes(l.id))continue;
  const steps=D.course(l,Chess);
  for(const step of steps){
   const fen=step.fen||step.task?.fen||step.quiz?.fen;
   if(fen)assert.ok(new Chess(fen).board().flat().filter(Boolean).length>=10,l.id+' '+fen);
  }
 }
});

test('Cours · les 16 comparaisons sont jouables, les pats et les mats sont distincts',()=>{
 const alternatives=A.lessons.filter(l=>l.study.comparison);
 assert.equal(alternatives.length,16);
 for(const {id,study:s} of alternatives){
  const alt=s.comparison;
  assert.equal(alt.notes.length,alt.line.length,id);
  const c=new Chess(s.fen),frames=D.frames(Chess,{...s,...alt});
  for(const [i,u] of alt.line.entries()){
   play(c,u);assert.equal(frames[i].fen,c.fen());
   assert.ok(alt.notes[i]&&frames[i].caption.includes(alt.notes[i]));
  }
  assert.equal(c.in_stalemate(),['promotion-tour','promotion-fou','end-maitrise-pat'].includes(id),id);
  assert.equal(c.in_checkmate(),['clouage-relatif','mat-promotion'].includes(id),id);
  assert.ok(!new Chess(s.replyFen).game_over());
 }
 const end=id=>{const s=lesson(id).study,c=new Chess(s.fen);for(const u of s.line)play(c,u);return c;};
 assert.deepEqual(end('promotion-fou').moves(),['Kh8']);
 assert.equal(end('promotion-tour').in_stalemate(),false);
 assert.ok(end('end-maitrise-pat').in_checkmate());
 assert.ok(end('tour-echecs').in_checkmate());
 assert.ok(end('mat').in_checkmate());
});

test('Cours · le roque, la prise en passant, les promotions et les prises forcées restent disponibles',()=>{
 const check=(id,u)=>A.evaluate(Chess,lesson(id).tasks[0],u);
 assert.ok(check('roque','e1g1')&&check('open-groque','e1c1'));
 assert.ok(check('en-passant','e5d6'));
 const s=lesson('en-passant').study,c=new Chess(s.fen);
 for(const u of s.comparison.line.slice(0,2))play(c,u);
 assert.equal(c.move(C.uciObj('e5d6')),null);
 assert.ok(check('promotion-cavalier','f2g1n'));
 for(const piece of ['q','r'])assert.ok(A.evaluate(Chess,lesson('mat-promotion').tasks[1],'c7c8'+piece));
 assert.deepEqual(new Chess(lesson('roi-capture').tasks[0].fen).moves(),['Kxd8']);
});

test('Cours · recherche sans accents par ouverture, partie et étude',()=>{
 const ids=query=>A.catalog({},{query}).flatMap(g=>g.groups.flatMap(x=>x.lessons.map(l=>l.id)));
 for(const [q,id] of [['opera','tour-echecs'],['saavedra','promotion-tour'],['reti','end-carre-pion'],['philidor','end-tour-coupe'],['lucena','v5-tour-pion-passe'],['scandinave','capture-pion']])assert.ok(ids(q).includes(id),q);
});

test('Cours · chaque sujet d’examen garde son diagramme, son orientation et la bonne réponse après permutation',()=>{
 for(const level of [1,2,3])for(let n=0;n<12;n++){
  for(const q of A.examQuestions(level,n)){
   if(q.kind!=='quiz')continue;
   const l=lesson(q.id),original=[l.quiz,l.application].find(x=>x.prompt===q.quiz.prompt);
   assert.equal(q.quiz.fen,original.fen);assert.equal(q.quiz.orientation,original.orientation);
   assert.equal(q.quiz.choices[q.quiz.correct],original.choices[original.correct]);
  }
 }
});
