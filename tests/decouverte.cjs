'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const {Chess}=require('../chess.js'),C=require('../core.js'),A=require('../academy.js');
const P=require('../parcours.js'),Li=require('../lichess.js'),L=require('../i18n.js');
const src=read('app.js');
const parse=vm.runInNewContext(src.slice(src.indexOf('function parsePGN('),src.indexOf('function tcCat('))+';parsePGN',{C,Chess,START:C.START});
const pgn='[Event "Rapid"]\n[Site "https://lichess.org/abcDEF01"]\n[Date "2026.12.29"]\n[White "Alice"]\n[Black "Bob"]\n[Result "0-1"]\n[Variant "Standard"]\n[Opening "Italian Game"]\n[TimeControl "600+0"]\n\n1. e4 { [%clk 0:10:00] } e5 2. Nf3 Nc6 3. Bc4 Bc5 0-1';
test('Les douze premières missions sont jouables, les 103 retours de club sont vérifiables',()=>{
 assert.equal(A.lessons.length,103);
 assert.equal(new Set(P.first).size,12);
 for(const id of P.first)assert.ok(A.lessons.find(l=>l.id===id));
 for(const {id,study}of A.lessons){
  const moves=[study.line[0],study.line[2]],token=P.report(id,moves,1);
  assert.deepEqual(P.verify(token,A.lessons,Chess),{id,help:1,moves});
  assert.equal(P.verify(P.report(id,[moves[0],'a8a8'],1),A.lessons,Chess),null);
  const url=P.challenge('https://host.test/cc/?name=secret#token',id,A.lessons);
  assert.equal(url,'https://host.test/cc/jouer.html?defi='+id);
 }
 assert.throws(()=>P.challenge('https://host.test','private',A.lessons));
 assert.equal(P.verify('CC1/xxx/e2e4.d2d4/0',A.lessons,Chess),null);
});
test('La liste de la séance suit le thème, le niveau et le jour, sans changer le catalogue',()=>{
 const before=A.lessons.map(l=>l.id);
 const x=P.playlist(A.lessons,'tactics',421,2);
 assert.ok(x.length>1&&x.every(l=>l.level<=2&&l.category==='tactics'));
 assert.deepEqual(x,P.playlist(A.lessons,'tactics',421,2));
 assert.notDeepEqual(x,P.playlist(A.lessons,'tactics',422,2));
 assert.equal(P.priority([{id:'opening',score:4,reliable:true},{id:'ending',score:3,reliable:false},{id:'strategy',score:6,reliable:true}]),'open');
 assert.deepEqual(A.lessons.map(l=>l.id),before);
});
test('Partenaires de jeu, résultats du bon côté et du bon style seulement',()=>{
 const seq=(result,side='w',skill=10)=>Array(3).fill({result,side,style:'attack',skill});
 assert.equal(P.botLevel(10,seq('0-1','b'),'attack'),15);
 assert.equal(P.botLevel(10,seq('0-1','w'),'attack'),5);
 assert.equal(P.botLevel(10,seq('1-0','w',20),'attack'),20);
 assert.equal(P.botLevel(10,seq('1/2-1/2'),'attack'),10);
 assert.equal(P.botLevel(10,seq('1-0'),'defense'),10);
 assert.equal(P.botLevel(10,seq('*'),'attack'),10);
});
test('Import Lichess, parties terminées et légales, identités indépendantes et doublons',async()=>{
 const raw=[pgn,pgn,pgn.replace('abcDEF01','abcDEF02').replace('Standard','Atomic'),
 pgn.replace('abcDEF01','abcDEF03').replace('Alice','Carol'),
 pgn.replace('abcDEF01','abcDEF04').replace('Bc5','Zz1'),
 pgn.replace('abcDEF01','abcDEF05').replaceAll('0-1','*')].join('\n\n');
 const games=await Li.collect(raw,'ALICE',parse);
 assert.equal(games.length,1);const g=games[0];
 assert.equal(g.on,'Italian Game');assert.equal(g.id,'https://lichess.org/abcDEF01');
 assert.equal(C.gameSide(g,'bob'),'w');assert.equal(C.gameSide({...g,lichess:undefined},'bob'),'b');
 assert.equal(C.gameAlias({...g,url:'https://fake.org'}),'');
 assert.equal((await Li.collect(pgn,'alice',parse,games)).length,0);
 await assert.rejects(Li.collect(pgn,'Mallory',parse),/format/);
 await assert.rejects(Li.collect(pgn,'Bob',parse,[],{aborted:true}),/stop/);
});
test('Requête Lichess bornée et sans identifiants, refus HTTP et taille contrôlés',async()=>{
 assert.throws(()=>Li.address('a/b'));
 const raw=await Li.download('Alice',undefined,(url,opts)=>{
  assert.equal(new URL(url).pathname,'/api/games/user/Alice');
  assert.equal(new URL(url).searchParams.get('max'),'50');assert.equal(opts.credentials,'omit');
  assert.equal(opts.headers.Accept,'application/x-chess-pgn');
  return new Response(pgn);
 });
 assert.equal(raw,pgn);
 await assert.rejects(Li.download('Alice',undefined,()=>new Response('',{status:429})),e=>e.status===429);
 await assert.rejects(Li.download('Alice',undefined,()=>new Response('',{headers:{'content-length':'9999999'}})),/volume/);
});
test('Le micro est facultatif, activé par geste, et interrompu si le document passe en arrière-plan',async()=>{
 const listeners={},doc={hidden:false,addEventListener:(k,fn)=>listeners[k]=fn,createElement:()=>({})};
 let request,answer='',agree=false;
 const mock={document:doc,addEventListener:doc.addEventListener,confirm:()=>agree,CoachLang:{locale:'es-ES',t:x=>x},setTimeout,clearTimeout,
  SpeechRecognition:class{start(){request=this;}stop(){}abort(){this.aborted=true;}}};
 vm.runInNewContext(read('dialogue.js'),mock);
 const b={isConnected:true,setAttribute(){}},status={append(){}};
 mock.CoachDialogue.bind(b,status,q=>answer=q);
 b.onclick();assert.equal(request,undefined);agree=true;b.onclick();assert.equal(request.lang,'es-ES');
 const stale=request.onresult;doc.hidden=true;listeners.visibilitychange();assert.equal(request.aborted,true);
 doc.hidden=false;b.onclick();stale({results:[[{transcript:'old'}]]});await Promise.resolve();assert.equal(answer,'');
 request.onresult({results:[[{transcript:'Ayuda'}]]});await Promise.resolve();assert.equal(answer,'Ayuda');
});
test('Accueil, missions, club et dictée sont traduits dans les neuf langues de destination',()=>{
 for(const lang of Object.keys(L.languages).filter(code=>code!=='fr')){
  const pack=L.build(lang,require('../i18n/source.json'),require('../i18n/'+lang+'.json'));
  for(const s of ['Premiers pas','Essayer sans compte','Parler au coach','Défi du jour','Mon club','Ton pseudo Lichess','Enfants']){
   assert.notEqual(pack.render(s),s,lang+' '+s);
  }
 }
});
test('Les montants des deux abonnements sont indiqués sans possibilité de paiement',()=>{
 const cfg=require('../release/offres.json');
 assert.equal(cfg.stage,'preview');assert.equal(cfg.checkoutEnabled,false);assert.equal(cfg.currency,'EUR');
 const page=read('index.html').split('<details class="plans-preview">')[1].split('</details>')[0];
 assert.deepEqual(cfg.plans.map(p=>p.cents),[0,499,3999]);
 for(const p of cfg.plans.slice(1))assert.ok(page.includes((p.cents/100).toFixed(2).replace('.',',')+' €'));
 assert.doesNotMatch(page,/<(?:button|form|a\s|input)/);
});
