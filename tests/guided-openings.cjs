'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const C=require('../core.js'),{Chess}=require('../chess.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const {REP,OPENING_DEPTH_LINES:depth}=vm.runInNewContext(read('data.js')+';({REP,OPENING_DEPTH_LINES})');
const selection={w:'w_e4',be4:'b_e5',bd4:'b_qgd'};
const paths=(side='w',games=[],sel=selection)=>C.guidedRoutes(REP,depth,sel,side,games);
const next=(rows,prefix='',side='w')=>{
 const moves=prefix?prefix.split(' '):[];
 const match=rows.filter(r=>moves.every((san,i)=>r.moves[i]===san));
 const choices=new Set(match.map(r=>r.moves[moves.length]));
 assert.equal(choices.size,1,prefix);
 return C.guidedPlan(rows,side,{},null,0,moves)?.moves[moves.length];
};
test('Un seul coup pour le joueur, y compris au croisement de trois lignes italiennes',()=>{
 const rows=paths();
 assert.equal(next(rows),'e4');assert.equal(next(rows,'e4 e5'),'Nf3');
 assert.equal(next(rows,'e4 c5'),'c3');assert.equal(next(rows,'e4 e6'),'d4');
 assert.equal(next(rows,'e4 d5'),'exd5');
 assert.equal(next(rows,'e4 e5 Nf3 Nc6 Bc4 Bc5'),'c3');
 assert.equal(next(rows,'e4 e5 Nf3 Nc6 Bc4 Nf6'),'d3');
 assert.equal(next(rows,'e4 c5 c3 d5'),'exd5');
 assert.equal(next(rows,'e4 c5 c3 Nf6'),'e5');
 assert.equal(C.guidedPlan(rows,'w',{},null,0,['e4','a5']),null);
});
test('Les Noirs suivent une seule défense contre chaque premier coup',()=>{
 const rows=paths('b',[],{...selection,be4:'b_caro',bd4:'b_kid'});
 assert.equal(next(rows,'e4','b'),'c6');assert.equal(next(rows,'d4','b'),'Nf6');
 assert.equal(next(rows,'e4 c6 d4','b'),'d5');
});
test('Fréquences adverses, résultats du bon joueur et historique insuffisant',()=>{
 const sample=(moves,result='W',n=4)=>Array.from({length:n},()=>({side:'w',moves:moves.split(' '),result}));
 const f='e4 e5 Nf3 Nc6 Bc4 Bc5';
 const imported=[...sample('e4 c5 c3 Nf6','L',12),...sample(f+' d3'),...sample(f+' b4','L')];
 assert.equal(next(paths('w',sample(f+' b4','W',1)),f),'c3');
 assert.equal(next(paths('w',imported),f),'d3');
 assert.equal(next(paths('w',imported.map(g=>({...g,side:'b'}))),f),'c3');
 assert.equal(next(paths('w',imported.map(g=>({...g,start:'other'}))),f),'c3');
 const plan=C.guidedPlan(paths('w',imported),'w',{},1500);
 assert.equal(plan.moves.slice(0,5).join(' '),'e4 c5 c3 Nf6 e5');
 assert.equal(next(paths('w',imported,{...selection,w:'w_d4'})),'d4');
});
test('Le parcours garde les coups personnels vérifiés et complète les réponses manquantes',()=>{
 const book={...REP,my_w:{mine:1,side:'w',verified:true,lines:[['Ma ligne','e4 e5 Bc4 Nc6 d3']]}};
 const rows=C.guidedRoutes(book,depth,{...selection,w:'my_w'},'w',[]);
 assert.equal(next(rows,'e4 e5'),'Bc4');assert.equal(next(rows,'e4 c5'),'c3');
 book.my_w.verified=false;
 assert.equal(next(C.guidedRoutes(book,depth,{...selection,w:'my_w'},'w',[]),'e4 e5'),'Nf3');
});
test('Apprentissage puis rappel du même début, progression selon le niveau et révision à échéance',()=>{
 const s=C.defaults(),rows=paths(),now=1e9;
 const plan=(at=now)=>C.guidedPlan(rows,'w',s.openingDepth.records,750,0,[],at);
 const first=plan();assert.equal(first.actual,5);
 assert.ok(C.recordOpeningDepth(s,first.key,false,now));
 assert.equal(plan().key,first.key);assert.equal(plan().record.clean,0);
 assert.ok(C.recordOpeningDepth(s,first.key,true,now));
 const longer=plan();assert.equal(longer.actual,8);
 assert.deepEqual(longer.moves.slice(0,first.moves.length),first.moves);
 assert.ok(C.recordOpeningDepth(s,longer.key,true,now));
 const following=plan();const index=following.moves.findIndex((m,i)=>m!==longer.moves[i]);
 assert.equal(index%2,1,'seul l’adversaire change la suite');
 assert.equal(plan(now+864e5).key,first.key);
 assert.ok(C.validOpeningDepth(s.openingDepth));
 assert.notEqual(C.guidedKey('b',first.moves),first.key);
});
test('Chaque famille jusqu’à 50 coups garde une seule réponse par début et des séquences légales',()=>{
 for(const [key,book] of Object.entries(REP)){
  const side=book.side,rows=paths(side,[],{...selection,[C.openingGroup(key)]:key});
  const seen=new Map(),positions=new Map();
  assert.ok(rows.some(row=>row.key===key));
  for(const row of rows.filter(r=>r.key===key)){
   const c=new Chess(),prefix=[];
   for(const san of row.moves){
    assert.ok(!c.game_over());
    if(c.turn()===side){
     const position=c.fen().split(' ').slice(0,4).join(' ');
     if(positions.has(position))assert.equal(positions.get(position),san,key+' '+position);
     positions.set(position,san);
     const id=prefix.join(' ');
     if(seen.has(id))assert.equal(seen.get(id),san);
     seen.set(id,san);
    }
    const move=c.move(san);assert.ok(move,key+' '+prefix.length+' '+san);prefix.push(move.san);
   }
   assert.notEqual(c.turn(),side);assert.equal(Math.ceil(row.moves.length/2),50);
  }
  for(const n of C.openingDepthTargets.slice(1)){
   const p=C.guidedPlan(rows,side,{},800,n);
   assert.equal(p.actual,n);assert.equal(p.moves.length,n*2-(side==='w'?1:0));
  }
 }
});
test('Écran initial épuré dans les deux modes, bibliothèque et réglages accessibles à la demande',()=>{
 const html=read('index.html').split('id="v-open"')[1].split('</section>')[0];
 const [guide,archive]=html.split('<div class="hide" id="opLegacy">');
 assert.ok(archive);assert.match(guide,/id="ogBoard"/);
 assert.doesNotMatch(guide,/opLines|opBranches|opTree|data-full-open|opRepSelect/);
 assert.match(guide,/<details id="ogTools" class="ui-disclosure">[\s\S]+id="ogLibrary"/);
 assert.match(guide,/id="ogStatus"/);assert.match(guide,/aria-live="polite"/);
 for(const id of ['ogBack','opLines','opRepSelect','opTree','opMyRepDetails','opModes'])assert.ok(archive.includes('id="'+id+'"'));
});
