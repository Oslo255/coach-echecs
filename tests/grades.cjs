'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const C=require('../core.js'),{Chess}=require('../chess.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const game=i=>({id:'m'+i,w:'ALIce',b:'other',r:'1-0',d:'2026-10-'+String(i).padStart(2,'0'),t:'12:00:00'});
const review=(i,e=1,at=i)=>({id:game(i).id,side:'w',at,n:20,major:e,quality:90,
 phases:{op:{n:10,e},mid:{n:10,e:0},end:{n:0,e:0}},
 skills:{opening:{n:10,e},tactics:{n:6,e},strategy:{n:3,e:0},ending:{n:0,e:0},king:{n:0,e:0}}});
const score=(s,g,span)=>C.playerGrades(s,g,' alice ',span);
test('Notes · moyenne pondérée des coups du bon camp, note nulle distincte d’une mesure absente',()=>{
 const s=C.defaults(),games=[game(1),game(2),game(3),{...game(4),w:'Eve'},game(2),{...game(5),r:'*'}];
 s.coachReviews=[review(1,0),review(1,2,20),review(2,1),{...review(3),side:'b'},review(4),review(5)];
 const r=score(s,games);
 assert.deepEqual(r.rows.map(x=>x.label),['Ouvertures','Tactique','Stratégie','Finales']);
 assert.deepEqual(r.rows.map(x=>x.score),[8.5,7.5,10,null]);
 assert.equal(r.total,3);assert.equal(r.analyzed,2);assert.equal(r.rows[0].count,2);assert.equal(r.rows[0].reliable,true);
 assert.equal(r.rows[2].reliable,false);assert.equal(r.rows[3].n,0);assert.deepEqual(r.pending.map(g=>g.id),['m3']);
 assert.equal(C.playerGrades(s,games,'').total,0);
 const only=review(2,6);s.coachReviews=[only];assert.equal(score(s,games).rows[1].score,0);
 only.skills.tactics={n:1,e:1};s.coachReviews.push(review(1,0));
 assert.equal(score(s,games).rows[1].score,8.6);
 assert.ok(C.validateBackup({app:'coach-echecs',v:2,profile:null,state:s},Chess));
});
test('Notes · parties jouées avec les Noirs et analyse ancienne partielle',()=>{
 const games=[{...game(1),b:'Alice',w:'Bob'},game(2)],r=review(1,2);
 r.side='b';delete r.skills;
 const s=score({coachReviews:[r]},games,25);
 assert.equal(s.span,25);assert.equal(s.rows[0].score,8);assert.equal(s.rows[0].reliable,false);
 assert.equal(s.rows[1].score,null);assert.equal(s.pending.length,2);
});
test('Notes · comparaison seulement entre séries datées, complètes et suffisamment documentées',()=>{
 const games=Array.from({length:20},(_,i)=>game(i+1));
 const s={coachReviews:games.map((_,i)=>review(i+1,i<10?2:1,40-i))};
 const r=score(s,games,10);
 assert.equal(r.total,10);assert.equal(r.rows[0].score,9);assert.equal(r.rows[0].change,1);
 assert.equal(r.rows[1].change,1.6);assert.equal(r.rows[2].change,0);assert.equal(r.rows[3].change,null);
 assert.equal(score(s,games,9).span,50);assert.equal(score(s,games,25).rows[0].change,null);
 s.coachReviews.shift();assert.equal(score(s,games,10).rows[0].change,null);
});
test('Notes · classement d’une séquence avec ouverture, tactique, coup calme et finale',()=>{
 const start=C.START,mid=start.slice(0,-1)+'15',end='8/8/8/3k4/8/3P4/3K4/8 w - - 0 46';
 const tactics='r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
 const fens=[start,mid,end,tactics],mvs=['e4','Nf3','Ke3','Qxf7#'].map((m,i)=>new Chess(fens[i]).move(m));
 assert.ok(mvs.every(Boolean));
 const coach=mvs.map(m=>({k:'best',best:m.from+m.to}));coach[2].k='mistake';
 const skills=C.gameSkills(Chess,{fens,mvs,coach},'w');
 assert.deepEqual(skills.opening,{n:2,e:0});assert.deepEqual(skills.tactics,{n:1,e:0});
 assert.deepEqual(skills.strategy,{n:1,e:0});assert.deepEqual(skills.ending,{n:1,e:1});
});
test('Mise à jour des notes · vérifie aussi le programme, le calcul et les styles de la version servie',async()=>{
 const root='https://example.test/coach/',hash='#progress',entry='./?v=19.0.1';
 for(const old of [null,'app.js','core.js','navigation.css','index.html']){
  const nodes={},get=id=>nodes[id]??={dataset:{}};
  vm.runInNewContext(read('mise-a-jour.js'),{document:{getElementById:get},location:{href:root+'mise-a-jour.html'+hash,hash},
   window:{addEventListener(){}},navigator:{},AbortController,URL,setTimeout,clearTimeout,
   fetch:async url=>({ok:true,text:async()=>{const f=url.slice(root.length).split('?')[0]||'index.html';return old===f?'obsolete':read(f);}})});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(get('check').dataset.state,old?'retry':'ready');assert.equal(get('open').href,entry+hash);
  if(!old)assert.match(get('open').textContent,/mes notes/);
 }
});
