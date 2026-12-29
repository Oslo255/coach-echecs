'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {Chess}=require('../chess.js'),C=require('../core.js'),D=require('../academy-deep.js');
const G=require('../move-guide.js')(Chess,C,D);
const source=name=>fs.readFileSync(require.resolve('../'+name),'utf8');
const {REP,EG}=vm.runInNewContext(source('data.js')+';({REP,EG})');
const get=(moves,phase)=>G.series(C.START,moves.split(' '),phase).at(-1);
function checkStep(x){
 assert.ok(x);
 const c=new Chess(x.fen);assert.equal(c.move(x.m)?.san,x.m.san);assert.equal(c.fen(),x.after);
 assert.ok(x.lead.length>12&&x.extra.length>8);
 assert.doesNotMatch([x.lead,x.extra,x.risk].join(' '),/undefined|null|NaN|[<>]/);
 assert.equal(C.frenchSan(x.m.san),x.san);
 assert.ok(x.arrows.length<=3);
 for(const a of x.arrows){
  assert.match(a.from,/^[a-h][1-8]$/);assert.match(a.to,/^[a-h][1-8]$/);assert.notEqual(a.from,a.to);
  assert.ok(['focus','attack','guard'].includes(a.kind));
 }
}
test('Les positions commentées sont légales et les 84 variantes sont explicables jusqu’au dernier coup',()=>{
 assert.ok(G.openingCount()>=64);
 let n=0;
 for(const r of Object.values(REP))for(const [,line] of r.lines){
  const moves=line.split(' '),steps=G.series(C.START,moves,'opening');
  assert.equal(steps.length,moves.length,line);n++;
  for(const [i,x] of steps.entries()){
   checkStep(x);
   assert.equal(x.fen,i?steps[i-1].after:C.START);
   assert.equal(x.m.san,moves[i]);
  }
 }
 assert.equal(n,84);
});
test('Le même cavalier en f3 reçoit une explication adaptée à la réponse adverse',()=>{
 const italian=get('e4 e5 Nf3'),sicilian=get('e4 c5 Nf3'),black=get('e4 e5 Nf3 Nc6');
 assert.match(italian.lead,/attaque le pion e5/);assert.match(italian.lead,/roque/);
 assert.match(sicilian.lead,/soutient d4/);assert.doesNotMatch(sicilian.lead,/attaque le pion e5/);
 assert.match(black.lead,/défend e5/);assert.ok(black.arrows.some(a=>a.from==='c6'&&a.to==='e5'));
 assert.equal(get('e4 c5 c3').san,'c3');assert.match(get('d4 d5 Bf4').lead,/avant que le pion/);
});
test('La correction montre une parade légale au mat, sans changer la partie',()=>{
 const c=new Chess();c.move('f3');c.move('e5');const fen=c.fen(),h=c.history();
 const bad=G.describe(fen,'g2g4'),good=G.describe(fen,'b1c3');
 assert.match(bad.lead,/Dh4#/);assert.match(bad.extra,/f2.*g3/);
 assert.match(G.contrast(bad,good,'d8h4'),/évite le mat.*Dh4\+.*g3/);
 assert.equal(G.contrast(bad,bad), '');assert.equal(G.contrast(bad,get('e4')),'');
 assert.equal(c.fen(),fen);assert.deepEqual(c.history(),h);
 assert.equal(G.describe(fen,'e1e8'),null);assert.equal(G.describe(fen,'a2a3q'),null);
 assert.equal(G.describe('position invalide','g4'),null);
 assert.equal(G.series(fen,['b1c3','d8d1','g3']).length,1);
});
test('Capture sans reprise et clouage sur le roi',()=>{
 const hanging=G.describe('4k3/8/8/3r4/8/8/3Q4/4K3 w - - 0 1','d2d3');
 assert.match(hanging.lead,/dame en d3 par Txd3/);assert.match(hanging.extra,/Aucune reprise/);
 const pin=get('e4 e5 Qh5');
 assert.equal(pin.theme,'Clouage');assert.match(pin.lead,/f7.*e8/);
 const fork=G.describe('3k3r/8/8/4N3/8/8/8/3K4 w - - 0 1','e5f7');
 checkStep(fork);assert.equal(fork.theme,'Double attaque');assert.match(fork.lead,/échec.*d8.*tour en h8/);
});
test('Les explications distinguent mat, pat, parade unique et opposition',()=>{
 const fen='k7/8/2K5/3Q4/8/8/8/8 w - - 0 1';
 const steps=G.series(fen,['c6c7','a8a7','d5a5'],'end');
 assert.equal(steps.length,3);assert.match(steps[0].theme,/découverte/);assert.match(steps[0].extra,/Seul Ra7/);assert.equal(steps.at(-1).theme,'Échec et mat');
 assert.match(G.describe('7k/5Q2/6K1/8/8/8/8/8 w - - 0 1','f7e6','end').lead,/nulle/);
 const opposition=G.describe('4k3/8/8/4K3/4P3/8/8/8 w - - 0 1','e5e6','end');
 assert.equal(opposition.theme,'Opposition directe');assert.match(opposition.lead,/e7/);
 const pawn=G.describe('4k3/8/4K3/3P4/8/8/8/8 w - - 0 1','d5d6','end');
 assert.equal(pawn.theme,'Pion passé');assert.match(pawn.lead,/2 rangées.*d8/);assert.match(pawn.extra,/e6 protège/);
});
test('Les deux couleurs, le grand roque, la prise en passant et la promotion',()=>{
 const ep=get('e4 a6 e5 d5 exd6');assert.equal(ep.theme,'Prise en passant');assert.match(ep.lead,/d5/);
 const castle=G.describe('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1','e1c1');
 assert.match(castle.lead,/c1.*d1/);
 const promoted=G.describe('7k/8/8/8/8/8/4p3/K7 b - - 0 1','e2e1q','end');
 assert.match(promoted.lead,/dame en e1/);assert.equal(promoted.san,'e1=D+');
});
test('Chaque premier coup légal des 31 finales et toutes les séquences du milieu de partie',()=>{
 const endings=EG.concat(require('../finals.js').lessons);
 assert.equal(endings.length,31);
 for(const d of endings)for(const m of new Chess(d.fen).moves({verbose:true}))checkStep(G.describe(d.fen,m,'end'));
 for(const ex of require('../strategy.js').positions){
  const steps=G.series(ex.fen,ex.line,'practice');
  assert.equal(steps.length,ex.line.length);steps.forEach(checkStep);
 }
});
test('Le guide est précaché et les commandes des neuf espaces sont distinctes',()=>{
 const html=source('index.html');
 assert.match(source('sw.js'),/'move-guide\.js'/);
 assert.ok(html.indexOf('move-guide.js')>html.indexOf('academy-deep.js'));
 assert.ok(html.indexOf('move-guide.js')<html.indexOf('auth-gate.js'));
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
 for(const key of ['og','om','op','ac','ana','pz','st','ci','eg']){
  for(const part of ['WhyDiagram','WhyCard','WhyRead'])assert.ok(ids.includes(key+part));
 }
});

test('Démonstration · mat du sot, défense légale et branche interrompue au mat',()=>{
 const c=new Chess();c.move('f3');c.move('e5');const fen=c.fen(),move=c.move('g4');
 const ctx={fen,move,x:{best:'b1c3',k:'blunder',allowsMate:true},pv:['b1c3','b8c6'],reply:'d8h4',replyPv:['d8h4','g4g5']};
 const before=JSON.stringify(ctx),d=G.explainMistake(ctx);
 assert.deepEqual(d.actual.map(s=>s.san),['g4','Dh4#']);
 assert.deepEqual(d.better.map(s=>s.san),['Cc3','Dh4+','g3']);
 assert.equal(d.parade,true);assert.equal(d.actual[0].fen,d.better[0].fen);
 assert.match(d.why,/mater.*Dh4#/);assert.match(d.remedy,/Dh4\+.*g3/);
 assert.equal(JSON.stringify(ctx),before);
 for(const k of ['unknown','best','ok'])assert.equal(G.explainMistake({...ctx,x:{...ctx.x,k}}),null);
 assert.equal(G.explainMistake({...ctx,x:{k:'mistake',best:'a1a8'}}),null);
});
test('Démonstration · distinguer une dame perdue d’une reprise et filtrer les suites incohérentes',()=>{
 const fen='3r3k/8/8/8/8/8/3Q4/4K3 w - - 0 1';
 const ctx={fen,move:'d2d3',x:{best:'d2d8',k:'blunder'},pv:['d2d3'],reply:'d8d3',replyPv:['d8d3','e1e8']};
 const d=G.explainMistake(ctx);
 assert.deepEqual(d.actual.map(x=>x.san),['Dd3','Txd3']);
 assert.deepEqual(d.better.map(x=>x.san),['Dxd8+']);
 assert.match(d.why,/dame en d3.*Txd3.*Aucune reprise/);
 const rec=G.explainMistake({...ctx,fen:fen.replace('3Q4','2PQ4')});
 assert.match(rec.why,/reprise comme cxd3/);
 const fake=G.explainMistake({...ctx,reply:'d8f6',replyPv:['d8f6']});
 assert.equal(fake.actual.length,1);assert.doesNotMatch(fake.why,/Txf6/);
});
test('Et si · isoler la partie, annuler un tour entier et conserver son historique',()=>{
 const c=new Chess();for(const m of ['f3','e5','g4','Qh4#'])c.move(m);
 const prefix=c.history({verbose:true}).slice(0,2),stamp=c.fen(),branch=G.variation(C.START,prefix);
 assert.match(branch.position().position,/ moves f2f3 e7e5$/);
 assert.equal(branch.play('g2g4q'),null);assert.equal(branch.c.fen(),branch.base);
 const first=branch.play('g2g4');
 assert.equal(first.note.san,'g4');assert.deepEqual(first.after,branch.position());
 assert.match(first.after.position,/ moves f2f3 e7e5 g2g4$/);
 assert.ok(C.safeEngineOptions(Chess,first.after.fen,{position:first.after.position,depth:12}));
 const res=branch.play('d8h4',true);
 assert.deepEqual(res.before,first.after);assert.deepEqual(res.after,branch.position());assert.equal(res.note.san,'Dh4#');
 assert.equal(C.trainingOutcome(branch.c).reason,'mate');
 assert.equal(branch.play('a3'),null);assert.equal(branch.undo(),true);
 assert.equal(branch.c.fen(),branch.base);assert.equal(branch.undo(),false);
 assert.equal(branch.play('b1c3').note.san,'Cc3');assert.equal(branch.play('d8h4',true).note.san,'Dh4+');
 branch.play('g3');assert.equal(branch.c.in_check(),false);assert.equal(branch.records.length,3);
 assert.ok(C.safeEngineOptions(Chess,branch.c.fen(),{position:branch.position().position,depth:12}));
 assert.equal(c.fen(),stamp);assert.equal(prefix.length,2);
});
test('Et si · une répétition antérieure, une promotion et une prise en passant restent jouables',()=>{
 const rc=G.variation(C.START,['Nf3','Nf6','Ng1','Ng8','Nf3','Nf6','Ng1']);
 rc.play('f6g8');assert.equal(C.trainingOutcome(rc.c).reason,'repetition');
 assert.ok(rc.undo());assert.equal(C.trainingOutcome(rc.c),null);
 const black=G.variation('6k1/8/8/8/8/8/p7/5K2 b - - 0 14');
 assert.equal(black.side,'b');assert.equal(black.play('a2a1n').m.promotion,'n');assert.equal(C.trainingOutcome(black.c).reason,'material');
 assert.ok(black.undo());assert.equal(black.c.fen(),black.base);
 const ep=G.variation(C.START,['e4','a6','e5','d5']);
 assert.equal(ep.play('e5d6').note.theme,'Prise en passant');ep.undo();assert.equal(ep.c.fen(),ep.base);
 const castle=G.variation(C.START,['e4','e5','Nf3','Nc6','Bc4','Nf6']);
 assert.equal(castle.play('e1g1').note.san,'O-O');assert.equal(castle.c.get('f1').type,'r');
 assert.equal(G.variation(C.START,['a1a8']),null);
});

test('Bilan · compter les échanges pour les deux couleurs et vérifier une alternative depuis le même trait',()=>{
 const ctx={fen:'3r3k/8/8/8/8/8/2PQ4/4K3 w - - 0 1',move:'d2d3',x:{best:'d2d8',k:'blunder'},pv:['d2d8'],reply:'d8d3',replyPv:['d8d3','c2d3']};
 const white=G.explainMistake(ctx);
 assert.match(white.trade,/les Blancs ont perdu une dame et pris une tour/);assert.equal(white.betterTrade,'');
 const black=G.explainMistake({fen:'4k3/2pq4/8/8/8/8/8/3R3K b - - 0 19',move:'d7d6',x:{best:'d7d1',k:'mistake'},pv:['d7d1'],reply:'d1d6',replyPv:['d1d6','c7d6']});
 assert.match(black.trade,/les Noirs ont perdu une dame et pris une tour/);
 assert.equal(black.better[0].san,'Dxd1+');
});
test('Mise à jour · différencier une ancienne version des explications et le nouvel outil d’analyse',async()=>{
 for(const route of ['#ana','#open']){
  for(const old of [false,true]){
   const nodes={},root='https://example.test/coach/',get=id=>nodes[id]??={dataset:{}};
   get('open').href='./#open';
   const html=source('index.html');
   vm.runInNewContext(source('mise-a-jour.js'),{
    document:{getElementById:get},location:{href:root+'mise-a-jour.html'+route,hash:route},
    window:{addEventListener(){}},navigator:{},AbortController,URL,setTimeout,clearTimeout,
    fetch:async url=>({ok:true,text:async()=>url===root+'?v=11.0.0'?old?html.replace('id="anaWhatIf"',''):html:url.includes('auth-gate.js')?source('auth-gate.js'):source('move-guide.js')})
   });
   await new Promise(resolve=>setImmediate(resolve));
   assert.equal(get('check').dataset.state,old?'retry':'ready');
   assert.equal(get('open').href,'./?v=11.0.0'+route);
  }
 }
});
