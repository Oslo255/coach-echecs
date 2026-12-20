'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {Chess}=require('../chess.js');
const C=require('../core.js');
const A=require('../academy.js');
const D=require('../academy-deep.js');
const course=id=>D.course(A.lessons.find(l=>l.id===id),Chess);

test('Les leçons donnent une méthode, un piège et deux explications distinctes',()=>{
 assert.equal(A.learningPath({})[0].id,'pion-double');
 for(const field of ['title','theory','method','trap']){
  const values=A.lessons.map(l=>l[field]);
  assert.ok(values.every(x=>typeof x==='string'&&x.trim()));
  assert.equal(new Set(values).size,103,field);
 }
 for(const l of A.lessons){
  assert.notEqual(l.quiz.explanation,l.application.explanation,l.id);
  assert.notEqual(l.quiz.explanation,l.theory,l.id);
  assert.deepEqual(l.tasks.map(t=>new Chess(t.fen).turn()),['w','b'],l.id);
 }
});

test('Chaque démonstration rejoue une suite distincte, légale et commentée',()=>{
 const seen=new Set();
 for(const l of A.lessons){
  const seq=D.course(l,Chess).filter(s=>s.kind==='sequence');
  assert.deepEqual(seq.map(s=>new Chess(s.fen).turn()).sort(),['b','b','w','w'],l.id);
  for(const s of seq){
   const key=s.fen.split(' ').slice(0,4).join(' ')+' '+s.line.join(' ');
   assert.ok(!seen.has(key),l.id+' '+key);seen.add(key);
   const c=new Chess(s.fen),frames=D.frames(Chess,s);
   assert.equal(frames.length,s.line.length);assert.ok(s.goal);
   for(const [i,f] of frames.entries()){
    assert.ok(C.safeFen(Chess,c.fen()),l.id);
    assert.ok(!c.game_over(),l.id);assert.ok(f.intent,l.id);
    assert.ok(D.accepts(Chess,s,i,c.fen(),s.line[i]),l.id);
    const m=c.move(C.uciObj(s.line[i]));
    assert.ok(m,l.id);assert.equal(c.fen(),f.fen,l.id);
    assert.ok(f.caption.includes(m.from)&&f.caption.includes(m.to),l.id);
    assert.ok(C.safeFen(Chess,f.fen),l.id);
   }
  }
 }
 assert.equal(seen.size,412);
});

test('Les questions de calcul ont une unique solution parmi les trois possibilités',()=>{
 for(const l of A.lessons){
  const s=D.course(l,Chess),v=s[4].quiz,r=s[6].quiz;
  assert.equal(v.fen,s[3].fen);assert.equal(v.move,s[3].line[0]);
  const position=new Chess(v.fen),m=position.move(C.uciObj(v.move));
  assert.ok(m,l.id);
  if(v.type==='crossed'){
   assert.equal(l.id,'pion-double');assert.equal(m.piece,'p');
   assert.equal(Math.abs(m.to[1]-m.from[1]),2);
   assert.equal(v.choices[v.correct],m.from[0]+((+m.from[1]+Number(m.to[1]))/2));
  }else{
   assert.equal(v.type,'vision');
   const targets=D.targets(position,m.to);
   assert.deepEqual(v.choices.filter(x=>targets.includes(x)),[v.choices[v.correct]],l.id);
  }
  assert.equal(r.type,'reply');assert.equal(r.fen,s[5].fen);assert.equal(r.move,s[5].line[0]);
  assert.equal(r.reply,s[5].line[1]);
  const after=new Chess(r.fen);assert.ok(after.move(C.uciObj(r.move)));
  const moves=after.moves({verbose:true,square:r.reply.slice(0,2)});
  assert.deepEqual(r.choices.filter(x=>moves.some(m=>m.to===x)),[r.choices[r.correct]],l.id);
  assert.equal(after.move(C.uciObj(r.reply)).to,r.choices[r.correct],l.id);
 }
});

test('Le rayon s’arrête à la première pièce et le contrôle des pions dépend de leur couleur',()=>{
 const c=new Chess('7k/8/3p4/8/1P1R1n2/8/8/7K w - - 0 1');
 assert.deepEqual(D.targets(c,'d4').sort(),['b4','c4','d1','d2','d3','d5','d6','e4','f4']);
 assert.deepEqual(D.targets(c,'b4').sort(),['a5','c5']);
 assert.deepEqual(D.targets(c,'d6').sort(),['c5','e5']);
 assert.ok(D.targets(c,'f4').includes('e6'));assert.ok(!D.targets(c,'f4').includes('f5'));
});

test('Une tour et une dame peuvent toutes deux réaliser le même mat par promotion',()=>{
 for(const s of course('mat-promotion').filter(s=>s.kind==='sequence')){
  const c=new Chess(s.fen),last=s.line.length-1,base=s.line[last].slice(0,4);
  for(const u of s.line.slice(0,-1))assert.ok(c.move(C.uciObj(u)));
  for(const promotion of 'qrbn'){
   const u=base+promotion,copy=new Chess(c.fen());assert.ok(copy.move(C.uciObj(u)));
   assert.equal(copy.in_checkmate(),'qr'.includes(promotion),u);
   assert.equal(D.accepts(Chess,s,last,c.fen(),u),copy.in_checkmate(),u);
  }
 }
});

test('Les exercices de clouage, de fourchette et de double échec visent bien les cibles annoncées',()=>{
 for(const id of ['fourchette','fork-fou','fork-tour','fork-pion','fork-cavalier-b','double-attaque','double-echecs','clouage','clouage-tour']){
  for(const {task} of course(id).slice(0,2)){
   for(const u of task.answers){
    const c=new Chess(task.fen),m=c.move(C.uciObj(u));
    const victims=D.targets(c,m.to).filter(s=>c.get(s)?.color===c.turn());
    if(id.startsWith('clouage')){
     const knight=victims.find(s=>c.get(s).type==='n');assert.ok(knight,id);
     assert.equal(c.moves({square:knight}).length,0,id);
    }else if(id==='double-echecs'){
     const units=c.board().flat().map((p,i)=>p&&({...p,square:'abcdefgh'[i%8]+(8-Math.floor(i/8))})).filter(Boolean);
     const king=units.find(p=>p.type==='k'&&p.color===c.turn());
     assert.equal(units.filter(p=>p.color===m.color&&D.targets(c,p.square).includes(king.square)).length,2);
    }else{
     assert.ok(victims.length>=2,id);if(['double-attaque','fourchette','fork-cavalier-b'].includes(id))assert.ok(c.in_check(),id);
    }
   }
  }
 }
});
test('Les positions des cours d’ouverture sont accessibles depuis la position initiale',()=>{
 const starts=new Set([new Chess().fen()]);
 // Inclure le camp au trait, les droits de roque, la prise en passant et le numéro du coup.
 const games=[
  'e4 e5 Nf3 Nc6 Bc4 Bc5 c3','e4 e5 Nf3 Nf6 Bc4 Bc5 d3','e4 e5 Bc4',
  'e4 Nf6','g3 d5','c4','e4 e5 Nf3 Nc6 d4 exd4',
  'd4 d5 Nf3 Nf6','d4 d5 c4 e6 Nc3 Nf6 Bg5','d4 d5 e4',
  'd4 d5 Bf4 Nf6 e3 e6','d4 Nf6 Bf4','d4 Nf6 c4 e5','d4 Nf6 c4 g6 Nc3',
  'd4 d5 Nf3 Bf5 c4','d4 d5 c4 c6 Nc3 Nf6 Nf3 dxc4 a4',
  'd4 d5 c4 e6 c5 Bxc5','d4 d5 c4 e6 c5 Nf6','d4 d5 Nf3 c5 e3 c4 Bxc4',
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6',
  'e4 e5 Nc3 Nf6 d4 exd4 Qxd4 Nc6 Qd1 Bc5 Be3 O-O',
  'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 O-O e6 Re1 Nbd7 Bf4',
  'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bg4 Be2 Nc6 O-O'
 ];
 for(const moves of games){
  const c=new Chess();
  for(const san of moves.split(' ')){assert.ok(c.move(san),moves+' '+san);starts.add(c.fen());}
 }
 const unknown=[];
 for(const l of A.lessons.filter(l=>l.category==='open')){
  for(const {fen} of [...l.tasks,...D.course(l,Chess).filter(s=>s.line)]){
   if(!starts.has(fen))unknown.push(l.id+' '+fen);
  }
 }
 assert.deepEqual(unknown,[]);
});
