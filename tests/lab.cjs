'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {Chess}=require('../chess.js'),C=require('../core.js'),L=require('../training-lab.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const Cat=t=>t==='300'?'blitz':'rapid';
const sample=(id,change={})=>({id:'club'+id,w:'Moi',b:'Rival'+id,d:'2026-12-20',t:'12:00',we:1500,be:1510,r:'1-0',m:'e4 e5 Nf3 Nc6 Bc4 Nf6'.split(' '),tc:'600+3',...change});
const review=g=>({id:g.id,side:'w',skills:{opening:{n:6,e:1}},peer:{opening:{n:6,e:2}},advantage:true});
const set=[sample(1),sample(2),sample(3)];
test('Elo · échantillon de même cadence, mêmes parties et joueurs réellement rencontrés',()=>{
 const games=[...set,sample(4,{we:1750}),sample(5,{be:1800}),sample(6,{r:'*'}),sample(7,{tc:'300'}),sample(8,{we:0})];
 const v=L.compare(games,'moi',games.map(review),Cat,'rapid',1500);
 assert.equal(v.count,3);assert.equal(v.players,3);assert.equal(v.wins,3);
 assert.deepEqual(v.rows.map(x=>x.peer),[67,null,null,null,null]);assert.equal(v.rows[0].mine,83);
});
test('Elo · trois parties contre une même personne ne constituent pas une référence',()=>{
 const games=set.map(g=>({...g,b:'Joueur'}));
 const v=L.compare(games,'moi',games.map(review),Cat,'rapid',1500);
 assert.equal(v.players,1);assert.equal(v.rows[0].peer,null);
 assert.equal(L.compare(games,'moi',[],Cat,'rapid',1500).candidates.length,3);
});
test('Objectif · classement manuel sans parties et palier dépassé',()=>{
 assert.equal(L.progress(null,1800,[],'moi',Cat,'rapid').gap,null);
 assert.equal(L.progress(1516,1800,set,'moi',Cat,'rapid').step,1550);
 assert.equal(L.progress(1516,1800,set,'moi',Cat,'rapid').gap,284);
 assert.equal(L.progress(1890,1800,set,'moi',Cat,'rapid').gap,0);
 const d={app:'coach-echecs',v:2,games:[],profile:{user:'',goal:'elo',baseElo:1450,target:1700,time:20},state:C.defaults()};
 assert.doesNotThrow(()=>C.validateBackup(d,Chess));
 d.profile.baseElo=-1;assert.throws(()=>C.validateBackup(d,Chess));
});
test('Pendule · annotation manquante, variante commentée, incrément et dixièmes',()=>{
 const moves=['e4','e5','Nf3','Nc6'];
 const pgn='[White "Moi"]\n[Black "Rival"]\n\n1.e4 {[%clk 0:10:01.5]} e5 (1... c5 {[%clk 0:01:00]}) 2.Nf3 {[%clk 0:08:00]} Nc6 {[%clk 0:09:57]} 1-0';
 const clocks=L.clocks(pgn,moves);assert.deepEqual(clocks,[601.5,null,480,597]);
 const g=sample(1,{m:moves,clocks}),r=L.clockReport([g],'moi',[{id:g.id,side:'w',errors:[0]}],Cat,'rapid');
 assert.equal(r.total,2);assert.equal(r.fast,1);assert.equal(r.slow,1);
 assert.ok(r.items.some(x=>x.spent===124.5));assert.equal(L.clockReport([g],'rival1',[],Cat,'rapid').total,0);
 assert.equal(L.clocks('1. e4 e5',moves),undefined);
 assert.equal(L.clocks('1.e4 {[%clk 0:10:00]} e5',moves),undefined);
});
test('Pendule · erreur évaluée en zeitnot, sans extrapolation aux coups absents',()=>{
 const g=sample(1,{clocks:[500,520,22,510,8,505]});
 const t=L.clockReport([g],'moi',[{id:g.id,side:'w',errors:[4]}],Cat,'rapid');
 assert.equal(t.under,1);assert.equal(t.errors,1);assert.equal(t.timed,3);
 assert.equal(L.clockReport([g],'moi',[],Cat,'rapid').timed,0);
});
test('Ouverture · une nouveauté adverse prioritaire, aucune fausse attribution au partenaire',()=>{
 const rows=[{moves:'e4 e5 Nf3 Nc6 Bc4 Bc5'.split(' ')}],a=sample(1,{m:'e4 c5 Nf3'.split(' ')}),b=sample(2,{m:['d4','Nf6','c4']});
 assert.deepEqual(L.gap([a,b],'moi','w',rows).prefix,['e4','c5']);
 assert.equal(L.gap([b],'moi','w',rows),null);
 assert.equal(L.gap([a],'moi','w',rows,{'w e4 c5':{due:20}},10),null);
 assert.deepEqual(L.gap(set,'moi','w',[{moves:['e4','e5','Nf3','Nf6']}]).prefix,['e4','e5','Nf3','Nc6']);
});
test('Préparation · parties terminées du bon camp et variante effectivement jouée',()=>{
 const games=set.map(g=>({...g,b:'Rival',eco:'C50'}));
 games.push(sample(4,{b:'Rival',r:'*'}),sample(5,{w:'Rival'}));
 const v=L.scout(games,'rival','b');assert.equal(v.total,3);assert.equal(v.frequency,3);assert.equal(v.weak.key,'C50');
 assert.ok(C.legalLine(Chess,C.START,v.prefix));
 assert.equal(L.scout(games.slice(0,2),'rival','b').weak,undefined);
});
test('Adversaire · priorité au mat et prise en compte du camp noir',()=>{
 const lines=[{s:{cp:25},pv:['e2e4'],d:14},{s:{cp:19},pv:['g1f3'],d:14}];
 assert.equal(L.pickMove(Chess,C.START,lines,'e2e4','plan',15,()=>0),'g1f3');
 assert.equal(L.pickMove(Chess,C.START,lines,'e2e4','classic',15,()=>0),'e2e4');
 const c=new Chess();c.move('e4');const choices=[{s:{cp:-45},pv:['c7c5'],d:12},{s:{cp:220},pv:['e7e5'],d:12}];
 assert.equal(L.pickMove(Chess,c.fen(),choices,'c7c5','surprise',20,()=>1),'c7c5');
 c.move('e5');c.move('Qh5');c.move('Nc6');c.move('Bc4');c.move('Nf6');
 assert.equal(L.pickMove(Chess,c.fen(),[{s:{mate:1},pv:['h5f7'],d:10},{s:{cp:500},pv:['d2d3'],d:10}],'d2d3','defense',5),'h5f7');
});
test('Conseils · les trente jours reposent sur la date de jeu et plusieurs parties distinctes',()=>{
 const games=[sample(1),sample(2),sample(3,{d:'2026-11-30'}),sample(4,{d:'2026-12-31'})];
 const now=new Date(2026,11,30,12);
 const r=L.monthSample(games,'moi',games.map(review),now);
 assert.equal(r.recent.length,2);assert.equal(r.reviewed,2);assert.equal(r.weak[0].games,2);
 assert.equal(L.monthSample(games,'moi',[review(games[0]),review(games[0])],now).weak.length,0);
});
test('Arène · 288 positions distinctes avec une solution légale, 96 par niveau',()=>{
 const text=read('supabase/arena-v15.sql'),rows=[...text.matchAll(/\((\d+),([0-2]),'([^']+)','([a-h1-8qrbn]{4,5})'\)/g)];
 assert.equal(new Set(rows.map(x=>x[3])).size,288);
 for(let i=0;i<3;i++)assert.equal(rows.filter(r=>+r[2]===i).length,96);
 for(const [,n,level,fen,move] of rows)assert.ok(new Chess(fen).move(L.obj(move)),n+' '+level);
 assert.match(text,/auth\.uid\(\)/);assert.match(text,/for update/);assert.match(text,/n>=m\.starts and n<stop_at/);
});
test('V15 · les outils sont disponibles hors connexion et les identifiants sont uniques',()=>{
 const html=read('index.html'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const id of ['labQ','labCompare','labForm','labEdit','arenaShow','labScout','labClock','labPlay','ogGap','labLine'])assert.ok(ids.includes(id));
 for(const file of ['training-lab.js','training-view.js','training-lab.css','arena.js']){
  assert.ok(html.includes(file+'?v=19.0.1'));assert.equal(read('sw.js').split("'"+file+"'").length,3);
 }
});

test('Adversaire adapté · sans comparaison fiable le profil reste neutre',()=>{
 const rows=set.map(g=>({...review(g),peer:{opening:{n:12,e:1}}}));
 const model=L.peerModel(set,'moi',rows,Cat,'rapid',1500);
 assert.equal(model.op.rate,3/36);assert.equal(model.mid,undefined);
 assert.deepEqual(L.peerModel(set.slice(0,2),'moi',rows,Cat,'rapid',1500),{});
 const choices=[{d:12,pv:['e2e4'],s:{cp:40}},{d:12,pv:['f2f3'],s:{cp:-130}}];
 assert.equal(L.pickMove(Chess,C.START,choices,'e2e4','auto',5,()=>0,false,model.op),'f2f3');
 assert.equal(L.pickMove(Chess,C.START,choices,'e2e4','auto',5,()=>0,false,null),'e2e4');
});
