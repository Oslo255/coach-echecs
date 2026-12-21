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
