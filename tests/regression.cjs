'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const C=require('../core.js'),{Chess}=require('../chess.js'),A=require('../academy.js'),D=require('../academy-deep.js'),ST=require('../strategy.js'),EF=require('../finals.js');
const source=read('app.js'),data=vm.runInNewContext(read('data.js')+';({REP,PUZ,EG,OPENING_GUIDES,OPENING_TRAPS,OPENING_DEPTH_LINES})'),puzzles=JSON.parse(read('puzzles-db.json'));
function memoryStorage(){const map=new Map();return {get length(){return map.size;},key:i=>[...map.keys()][i],getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),map};}
function context(){
 const a=source;const part=(l,r)=>a.slice(a.indexOf(l),a.indexOf(r,a.indexOf(l)));
 const ctx=vm.createContext({Chess,CoachCore:C,C,START:C.START,console,genStop:false,profile:{user:'alice'},games:[],eng:{run:async()=>({lines:[{s:{cp:0},pv:['e2e4']}],best:'e2e4'})}});
 vm.runInContext(part('function parsePGN','function tcCat')+part('function userName','function addGames')+part('async function reviewGame','const evNum'),ctx);return ctx;
}
test('Base intacte : 5905 problèmes, 84 variantes et 19 finales — coups légaux',()=>{assert.equal(puzzles.length+data.PUZ.length,5905);assert.equal(data.EG.length,19);assert.equal(Object.values(data.REP).reduce((n,r)=>n+r.lines.length,0),84);
 for(const p of puzzles)assert.ok(C.legalLine(Chess,p[0],[p[1],...p[2].split(' ')],true));
 for(const p of data.PUZ)assert.ok(C.legalLine(Chess,p[0],p[1].split(' '),true));
 for(const r of Object.values(data.REP))for(const l of r.lines)assert.ok(C.legalLine(Chess,C.START,l[1].split(' ')));
 for(const e of data.EG)assert.ok(new Chess().load(e.fen));
});
test('PGN standard : commentaires, variantes, NAG, métadonnée URL invalide',()=>{const c=context();const g=c.parsePGN('[White "Alice"]\n[Black "Bob"]\n[ECOUrl "https://example.com/%ZZ"]\n\n1. e4 e5 ; commentaire\n2. Nf3 (2. Bc4 Nc6) Nc6 $1 1-0')[0];assert.equal(g.m.join(' '),'e4 e5 Nf3 Nc6');assert.equal(g.r,'1-0');assert.equal(g.on,'');});
test('PGN incorrect rejeté : coup illégal et joueur absent',()=>{const c=context();assert.equal(c.parsePGN('[White "Alice"]\n[Black "Bob"]\n\n1. e5 e6 1-0').length,0);assert.equal(c.parsePGN('[White "Alice"]\n\n1. e4 e5 1-0').length,0);});
test('PGN non terminé conservé mais pas inclus dans statistiques',()=>{const c=context();c.games=c.parsePGN('[White "alice"]\n[Black "Bob"]\n\n1. e4 e5 *');assert.equal(c.games[0].r,'*');assert.equal(vm.runInContext('myGames().length',c),0);assert.equal(vm.runInContext('myGames(true).length',c),1);});
test('PGN multi-parties avec résultats',()=>{const c=context();const p='[White "Alice"]\n[Black "Bob"]\n\n1. e4 e5 1-0\n\n[White "Alice"]\n[Black "Bob"]\n\n1. d4 d5 0-1';assert.equal(c.parsePGN(p).length,2);});
test('Revue FEN : position initiale réelle, historique UCI, coup légal',async()=>{const c=context();let options=[];c.eng.run=async(fen,opt)=>{options.push(opt);return {lines:[{s:{cp:0},pv:['e2e4']}],best:'e2e4'};};const start='8/8/8/4k3/8/8/8/4K2Q w - - 0 1';const r=await c.reviewGame({start,m:['Qh5+']},12);assert.equal(r.fens[0],start);assert.equal(r.mvs.length,1);assert.match(options[1].position,/moves h1h5$/);assert.equal(await c.reviewGame({start,m:['e4']},12),null);});
test('Revue détecte la triple répétition avec historique',async()=>{const c=context();const m=['Nf3','Nf6','Ng1','Ng8','Nf3','Nf6','Ng1','Ng8'];const r=await c.reviewGame({m},10);assert.equal(r.ev.at(-1).s.cp,0);assert.equal(r.ev.at(-1).pv.length,0);});
test('Stockage : migration héritée, échec quota non destructif et archive',()=>{const ls=memoryStorage();ls.setItem('cc_profile',JSON.stringify({user:'alice'}));ls.setItem('cc_state',JSON.stringify({streak:3}));let errors=0;const store=C.createStore(ls,()=>errors++);assert.equal(store.get('state',{}).streak,3);assert.ok(store.set('games',[]));assert.equal(ls.getItem('cc_state'),null);assert.ok(store.archive('alice',{profile:{user:'alice'},state:{streak:3}}));assert.equal(store.archived('ALICE').state.streak,3);const raw=ls.getItem('cc_bundle_v2');ls.setItem=()=>{throw Error('quota');};assert.equal(store.set('state',{streak:8}),false);assert.equal(ls.getItem('cc_bundle_v2'),raw);assert.equal(errors,1);});
test('Restauration : sauvegardes v1 et v2, rejet de types ou clés dangereux',()=>{const backup={app:'coach-echecs',v:1,profile:{user:'alice',time:30,goal:'elo',target:1600},state:C.defaults(),pref:C.prefDefaults(),games:[]};assert.equal(C.validateBackup(backup,Chess).profile.user,'alice');assert.equal(C.validateBackup({...backup,v:2},Chess).state.pzElo,1200);assert.throws(()=>C.validateBackup({...backup,state:{...backup.state,pzElo:'invalid'}},Chess));assert.throws(()=>C.validateBackup({...backup,state:JSON.parse('{"__proto__":{"bad":true}}')},Chess));assert.throws(()=>C.validateBackup({...backup,games:[{}]},Chess));});
test('Compteur consécutif : hier conservé, rupture remet à zéro',()=>{const now=new Date(2026,11,18,12);assert.equal(C.streak({lastDay:'2026-12-17',streak:5},now),5);assert.equal(C.streak({lastDay:'2026-12-16',streak:5},now),0);});
test('Coach adaptatif : respecte le budget et augmente le temps des finales si faiblesse observée',()=>{const p={time:30,goal:'elo'};const a=C.plan(p,{}),b=C.plan(p,{phase:{end:{n:30,e:15}}});assert.equal(b.min.reduce((x,y)=>x+y),30);assert.ok(b.min[2]>a.min[2]);});
test('Révisions : réussite espace les échéances, échec rapproche',()=>{const a=C.reviewSchedule(null,'clean',1000),b=C.reviewSchedule(a,'clean',1000),c=C.reviewSchedule(b,'retry',1000);assert.ok(b.due>a.due);assert.ok(c.due<a.due);assert.equal(c.box,0);});
test('Règles : roque, prise en passant, promotion, mat, pat',()=>{let c=new Chess();for(const m of ['e4','e5','Nf3','Nc6','Bc4','Nf6','O-O'])assert.ok(c.move(m));c=new Chess();for(const m of ['e4','a6','e5','d5','exd6'])assert.ok(c.move(m));for(const p of ['q','r','b','n'])assert.ok(new Chess('8/P7/8/8/8/8/4k3/6K1 w - - 0 1').move({from:'a7',to:'a8',promotion:p}));assert.ok(new Chess('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1').in_checkmate());assert.ok(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1').in_stalemate());});
test('Ressources hors ligne : tous les fichiers précachés présents',()=>{for(const f of ['index.html','app.js','core.js','academy.js','academy-deep.js','move-guide.js','strategy.js','finals.js','data.js','chess.js','puzzles-db.json','manifest.webmanifest','icon-192.png','icon-180.png','icon-512.png','confidentialite.html','stockfish-18-lite-single.js','stockfish-18-lite-single.wasm','stockfish.js','stockfish.wasm','stockfish.asm.js'])assert.ok(fs.statSync(path.join(root,f)).size>0,f);});
test('Démarrage et navigation dans les dix écrans avec DOM simulé',async()=>{
 class El {constructor(id=''){this.id=id;this.dataset={};this.style={};this.className='';this.classList={add(){},remove(){},toggle(){},contains(){return false;}};this.firstChild={style:{}};this.clientWidth=320;this.checked=true;this.value='';this._html='';this.cells=[];}
 set innerHTML(v){this._html=String(v);this.cells=[...this._html.matchAll(/data-sq="([a-h][1-8])"/g)].map(m=>{const el=new El();el.dataset.sq=m[1];return el;});}
 get innerHTML(){return this._html;} click(){if(!this.disabled)return this.onclick?.();} addEventListener(){} setAttribute(){} querySelectorAll(q){return q==='.sq'?this.cells:[];} querySelector(q){if(q==='.mk'||q==='.cur')return null;if(q==='.move-quality')return this.badge||null;this.children??={};return this.children[q]??=new El();} appendChild(el){if(el.className==='move-quality'){this.badge=el;el.remove=()=>{this.badge=null;};}} scrollIntoView(){} }
 const elements=new Map([...read('index.html').matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new El(m[1])]));
 const get=id=>elements.get(id)|| (elements.set(id,new El(id)),elements.get(id));
 const ls=memoryStorage();ls.setItem('cc_profile',JSON.stringify({user:'',time:30,goal:'elo'}));
 class WorkerMock{
  postMessage(m){if(m==='uci')queueMicrotask(()=>this.onmessage?.({data:'uciok'}));else if(m==='isready')queueMicrotask(()=>this.onmessage?.({data:'readyok'}));else if(m.startsWith('go '))queueMicrotask(()=>{this.onmessage?.({data:'info depth 15 multipv 1 score cp 20 pv e2e4 e7e5'});this.onmessage?.({data:'bestmove e2e4'});});else if(m==='stop')queueMicrotask(()=>this.onmessage?.({data:'bestmove e2e4'}));}
  terminate(){}
 }
 const doc={getElementById:get,documentElement:new El(),querySelectorAll:q=>q==='details[data-full-open],details.ac-group'?[get('homeDetails'),get('homeSummary'),get('weekPanel'),get('opExtraFilters'),get('pzPersonalTools'),get('opOptions'),get('tcMenu')]:[],addEventListener(){},createElement:()=>new El(),body:new El(),hidden:false};
 let puzzleFetches=0;const loc={hash:'',protocol:'http:',hostname:'localhost'};const ctx=vm.createContext({document:doc,window:{scrollTo(){}},location:loc,history:{replaceState(a,b,v){loc.hash=v;},pushState(a,b,v){loc.hash=v;}},navigator:{},localStorage:ls,CoachCore:C,CoachAcademy:A,CoachAcademyDeep:D,CoachStrategy:ST,CoachFinals:EF,Chess,console,Worker:WorkerMock,ResizeObserver:class{observe(){}},fetch:async()=>{puzzleFetches++;return {ok:true,json:async()=>puzzles};},setTimeout:(fn,delay)=>setTimeout(fn,Math.min(delay,20)),clearTimeout,requestAnimationFrame:()=>{},addEventListener(){},URL,AbortController,confirm:()=>true});
 vm.runInContext(read('data.js'),ctx);vm.runInContext(read('move-guide.js'),ctx);
 vm.runInContext(source.replace(/\n}\s*$/,'\nglobalThis.testApp={openDesk,deskAsk,deskStep,desk:()=>studyDesk,closeGen,acMemoryStart,experiment:()=>experiment,playTrial,go,ogMove,guided:()=>og,eng,vsStart,vsPause,vsResume,vsFinish,anaLoadTraining,trainingState:()=>ana,acStart,acExamStart,acMove,acAnswer,acNext,academyState:()=>ac,openPersonal,personalLesson,state:()=>S,pzNext,pzMove,tcStart,tcNext,tcStop,tcFinish,tcState:()=>tcSession,puzzleState:()=>pz,opStart,opSeek,opBranch,opSetMode,opSelectLine,opResults,opMove,opDone,openingState:()=>op,boards:()=>({og:ogBoard,op:opBoard,ana:anaBoard,pz:pzBoard,ac:acBoard,eg:egBoard}),anaBadge,egStart,egEnd,egState:()=>eg,migrateTrophies,anaLoadFen,anaChess,reviewGame,anaMove,openSettings,openProfiles,showBackupPreview,openCoachGoals,launchCoachOpening,ciStart,ciMove,ciHint,ciAsk,ciState:()=>ci,ciSessionStart,ciSessionResume,ciSessionSkip,ciSessionReset,ciTrainingCatalog,omStart,omMove,omHint,olStart,olNext,olTreeJump,omState:()=>om,omClose,opStyleRender,opStyleApply,strategyStart,strategyAnswer,strategyMove,strategyHint,strategyState:()=>strategy,strategyClose,egMove,egCheck,efAnswer,efQuizNext,efExamStart,efExamNext,efExamState:()=>efExam,egClose};\n}'),ctx);
 const app=ctx.testApp;await app.eng.ready;
 assert.match(get('hHello').textContent,/Bonjour/);assert.equal(puzzleFetches,0);assert.ok(get('dailyTitle').textContent);assert.ok(get('dailyStart').textContent);
 assert.equal(doc.documentElement.dataset.uiMode,'simple');assert.equal(get('homeSummary').open,false);assert.equal(get('weekPanel').open,false);
 get('homeDisplay').onclick();assert.equal(doc.documentElement.dataset.uiMode,'full');assert.equal(get('weekPanel').open,true);assert.equal(JSON.parse(ls.getItem('cc_bundle_v2')).pref.uiMode,'full');
 get('homeDisplay').onclick();assert.equal(doc.documentElement.dataset.uiMode,'simple');assert.equal(get('weekPanel').open,false);assert.equal(get('homeDisplay').textContent,'Affichage complet');
 assert.equal(get('quickLessons').textContent,'0 / 103');assert.equal(get('rewardLevel').textContent,'Niveau 1');assert.equal(get('rankName').textContent,'Apprenti');assert.equal(get('badgeCount').textContent,'0 / 31');assert.match(get('rewardMission').innerHTML,/Mission du jour/);assert.match(get('rewardQuests').innerHTML,/0 \/ 3/);get('rewardWeek').onclick();assert.match(get('rewardQuests').innerHTML,/0 \/ 12/);get('rewardDay').onclick();assert.match(get('coachReason').textContent,/Plan selon/);
 get('homeDuel').onclick();assert.equal(loc.hash,'#progress/goals');assert.equal(get('duelPlay').textContent,'Jouer le défi');
 app.go('home');
 for(const key of ['train','account','open','puz','end','ana','academy','coach','progress','home']){app.go(key);assert.equal(loc.hash,'#'+key);}assert.equal(puzzleFetches,1);
 const coachBefore=app.state().pzElo,coachXP=app.state().rewards.total;
 const cp={id:'ci-test',fen:C.START,moves:['e2e4','e7e5','g1f3','b8c6','f1c4'],topic:'opening',src:'Test'};
 await app.ciStart(cp); assert.equal(app.ciState().ref.pv[0],'e2e4');
 for(let i=0;i<4;i++)app.ciHint();assert.equal(app.ciState().hint,4);assert.match(get('ciFeedback').innerHTML,/Solution/);
 await app.ciMove(C.uciObj('e2e4'));await app.ciMove(C.uciObj('g1f3'));await app.ciMove(C.uciObj('f1c4'));
 assert.equal(app.ciState().done,true);assert.ok(Object.values(app.state().dailyActivity).some(r=>r.coach===1));assert.equal(app.state().coachPractice[C.coachPracticeKey(C.coachPositionId(cp))].last,'assisted');
 const c2=new Chess();c2.move('d4');c2.move('d5');const cp2={id:'ci-test2',fen:c2.fen(),moves:['c2c4','e7e6','b1c3','g8f6','c1g5'],topic:'opening',src:'Test'};
 await app.ciStart(cp2);await app.ciMove(C.uciObj('c2c4'));await app.ciMove(C.uciObj('b1c3'));await app.ciMove(C.uciObj('c1g5'));
 assert.equal(app.state().coachPractice[C.coachPracticeKey(C.coachPositionId(cp2))].clean,1);assert.equal(app.state().pzElo,coachBefore);assert.equal(app.state().rewards.total,coachXP);
 app.ciAsk('trade');assert.match(get('ciAnswer').textContent,/dame/);app.go('home');assert.equal(app.ciState(),null);
 // V4.6 : plan, essai incorrect, indice et coups, abandon non enregistré.
 app.go('coach');app.strategyStart(ST.positions[0]);app.strategyAnswer(0);assert.equal(app.strategyState().phase,'quiz');app.strategyAnswer(1);app.strategyHint();app.strategyHint();
 for(let i=0;i<ST.positions[0].line.length;i+=2)await app.strategyMove(C.uciObj(ST.positions[0].line[i]));
 assert.equal(app.strategyState().phase,'done');assert.equal(app.state().strategy['attack-1'].clean,0);assert.equal(app.state().strategy['attack-1'].attempts,1);
 app.strategyStart(ST.positions[9]);app.strategyAnswer(0);await app.strategyMove(C.uciObj(ST.positions[9].line[0]));await app.strategyMove(C.uciObj(ST.positions[9].line[2]));assert.equal(app.strategyState().c.in_checkmate(),true);assert.equal(app.state().strategy['sacrifice-1'].box,1);
 app.strategyStart(ST.positions[1]);app.go('home');assert.equal(app.strategyState(),null);assert.equal(app.state().strategy['attack-2'],undefined);assert.equal(app.state().pzElo,coachBefore);assert.equal(app.state().rewards.total,coachXP);
 app.go('coach');assert.match(get('ciDiagEvidence').textContent,/Analyse tes parties/);assert.match(get('ciMilestoneText').textContent,/Elo/);get('ciSessionSize').value='3';get('ciSessionFocus').value='mate';
 const catalog=app.ciTrainingCatalog();assert.ok(catalog.length>=50);assert.ok(catalog.every(p=>C.legalLine(Chess,p.fen,p.moves,true)));
 await app.ciSessionStart();const ses=app.state().coachSession;assert.match(get('ciSessionGoal').textContent,/Objectif/);assert.equal(ses.items.length,3);assert.ok(ses.items.every(x=>x.topic==='mate'));
 const key=app.ciState().sessionKey;app.go('home');app.go('coach');await app.ciSessionResume();assert.equal(app.ciState().sessionKey,key);
 while(!app.ciState().done){const session=app.ciState();assert.ok(session.ref);await app.ciMove(C.uciObj(session.ref.pv[0]));}
 assert.equal(ses.items[0].result,'clean');assert.match(get('ciWhyRead').innerHTML,/Ton coup/);assert.ok(get('ciWhyDiagram').onclick);
 await app.ciSessionResume();const skipKey=app.ciState().sessionKey,preSkip=JSON.stringify(app.state().coachPractice);await app.ciSessionSkip();
 assert.equal(app.state().coachSession.items[1].result,'skipped');assert.equal(JSON.stringify(app.state().coachPractice),preSkip);assert.equal(app.state().coachPractice[skipKey],undefined);
 assert.equal(JSON.parse(ls.getItem('cc_bundle_v2')).state.coachSession.items[1].result,'skipped');assert.equal(app.state().pzElo,coachBefore);assert.equal(app.state().rewards.total,coachXP);
 app.ciSessionReset();assert.equal(app.state().coachSession,null);app.go('home');

 get('homeStart').onclick();assert.equal(loc.hash,'#open');get('homeProgress').onclick();assert.equal(loc.hash,'#progress');get('progressPlan').onclick();assert.equal(loc.hash,'#home/week');assert.equal(get('weekPanel').open,true);app.go('home/dashboard');assert.equal(get('homeDetails').open,true);get('homeTrain').onclick();assert.equal(loc.hash,'#train');app.go('home');
 await app.pzNext(); assert.ok(get('pzRating').textContent);
 const puzzle=app.puzzleState();while(!puzzle.done){const u=puzzle.p.moves[puzzle.ply];assert.ok(C.validUci(u));await app.pzMove(C.uciObj(u));}
 assert.equal(get('rewardXP').textContent,'5 XP au total');assert.ok(Object.hasOwn(app.state().achievements.earned,'pz1'));assert.match(get('achievementNotice').textContent,/Premiers calculs/);assert.equal(get('badgeCount').textContent,'1 / 31');get('badgeFilter').value='earned';get('badgeFilter').onchange();assert.match(get('rewardBadges').innerHTML,/Premiers calculs/);assert.doesNotMatch(get('rewardBadges').innerHTML,/Œil tactique/);get('badgeFilter').value='all';get('badgeFilter').onchange();get('badgeMore').onclick();assert.match(get('rewardBadges').innerHTML,/Mémoire légendaire/);assert.match(get('rewardQuests').innerHTML,/1 \/ 3/);
 const st=app.state();st.mine.push({id:'mine-1',fen:C.START,moves:['e2e4'],rating:1200,src:'test',coachPhase:'op',coachEvidence:{played:'d2d4',best:'e2e4',before:70,after:40,ply:1}});
 app.openPersonal('op');await new Promise(r=>setTimeout(r,25));assert.equal(app.puzzleState().p.key,'mmine-1');
 assert.match(get('pzPersonalCounts').textContent,/1 nouvelles/);assert.equal(get('pzLesson').textContent,'');
 await app.pzMove(C.uciObj('e2e4'));assert.match(get('pzLesson').textContent,/d4.*e4.*70 → 40/);assert.match(get('pzPersonalCounts').textContent,/1 déjà travaillées/);
 const saved=JSON.stringify(st.pzReview['mmine-1']),elo=st.pzElo;get('pzPersonalMode').value='replay';get('pzPersonalMode').onchange();await new Promise(r=>setTimeout(r,25));assert.equal(get('pzMode').disabled,true);await app.pzMove(C.uciObj('e2e4'));assert.equal(st.pzElo,elo);assert.equal(JSON.stringify(st.pzReview['mmine-1']),saved);assert.equal(get('rewardXP').textContent,'10 XP au total');
 app.go('home');assert.match(get('coachPersonal').textContent,/Aucune correction échue/);

 assert.equal(await app.eng.ready,true);
 const r=await app.eng.run(C.START,{depth:15});assert.equal(r.best,'e2e4');
 // L'entrée ouvre un seul exercice. On peut reproduire la réponse adverse sur place.
 app.go('open');
 const drill=()=>app.guided(),move=uci=>app.ogMove(C.uciObj(uci));
 assert.equal(drill().plan.actual,5);
 assert.equal(get('ogAction').textContent,'Joue ton pion en e4');
 assert.match(get('ogReason').textContent,/contrôle d5.*fou f1/);
 const openingFen=drill().c.fen();get('ogWhyDiagram').onclick();
 assert.match(get('whyLabel').textContent,/Coup à jouer.*e4/);
 get('whyBefore').onclick();assert.match(get('whyCopy').innerHTML,/e2.*e4/);get('whyAfter').onclick();
 assert.match(get('whyCopy').innerHTML,/diagonale/);get('genClose').onclick();assert.equal(drill().c.fen(),openingFen);assert.equal(drill().prefix.length,0);
 assert.equal(app.boards().og.arr.length,1);
 assert.equal(get('weekOpening').innerHTML.match(/data-week-opening=/g).length,1);
 const firstPlan=drill().plan,originalDepth=st.openingDepth;
 await move('d2d4');assert.equal(drill().prefix.length,0);assert.match(get('ogReason').textContent,/légal/);
 await move('e2e4');assert.equal(drill().expected.san,'Nf3');
 assert.match(get('ogReply').textContent,/pion e5.*d4/);assert.match(get('ogReason').textContent,/cavalier.*e5/);
 const afterReply=drill().c.fen();get('ogWhyDiagram').onclick();get('whyPrev').onclick();
 assert.match(get('whyLabel').textContent,/Noirs.*e5/);get('whyNext').onclick();assert.match(get('whyLabel').textContent,/Cf3/);
 get('genClose').onclick();assert.equal(drill().c.fen(),afterReply);assert.equal(drill().helped,true);
 get('ogChange').onclick();assert.equal(drill().c.turn(),'b');assert.equal(app.boards().og.o.guide(),null);
 await get('ogChange').onclick();assert.equal(drill().expected.san,'Nf3');
 get('ogChange').onclick();await move('c7c5');
 assert.equal(drill().expected.san,'c3');assert.equal(get('ogLast').textContent,'Les Noirs jouent c5');
 assert.match(get('ogReply').textContent,/pion c5.*d4/);assert.match(get('ogReason').textContent,/c3.*d4/);
 await move('g1f3');assert.equal(drill().prefix.join(' '),'e4 c5');
 await move('c2c3');assert.equal(drill().expected.san,'exd5');
 const completeGuide=async()=>{for(let i=0;i<55&&!drill().done;i++){
  const m=drill().expected;await move(m.from+m.to+(m.promotion||''));
 }assert.ok(drill().done);};
 await completeGuide();const learned=drill().plan;
 assert.equal(st.openingDepth.records[learned.key].clean,0);assert.equal(st.openingDepth.records[firstPlan.key],undefined);
 await get('ogNext').onclick();assert.equal(drill().plan.key,learned.key);assert.equal(app.boards().og.arr.length,0);
 assert.equal(get('ogWhyDiagram').onclick,null);assert.equal(get('ogReply').textContent,'');
 get('ogHint').onclick();assert.equal(app.boards().og.arr.length,1);
 await completeGuide();assert.equal(st.openingDepth.records[learned.key].clean,0);
 await get('ogNext').onclick();await completeGuide();assert.equal(st.openingDepth.records[learned.key].clean,1);
 await move('d2d4');assert.equal(st.openingDepth.records[learned.key].n,3);
 await get('ogBlack').onclick();assert.equal(drill().c.turn(),'b');assert.equal(app.boards().og.orient,'b');
 get('ogChange').onclick();await move('d2d4');assert.equal(drill().expected.san,'d5');
 await get('ogWhite').onclick();const initialEngine=app.eng.run;
 await move('e2e4');get('ogChange').onclick();
 app.eng.run=async()=>({best:'d2d4',lines:[{d:13,s:{cp:25},pv:['d2d4','e7e6','b1c3','d7d5']}]});
 await move('a7a5');assert.ok(drill().extra);assert.equal(drill().expected.san,'d4');
 const beforeExtra=JSON.stringify(st.openingDepth);
 await move('d2d4');assert.equal(drill().expected.san,'Nc3');await move('b1c3');assert.ok(drill().done);assert.equal(JSON.stringify(st.openingDepth),beforeExtra);
 await get('ogNext').onclick();await move('e2e4');get('ogChange').onclick();
 app.eng.run=async()=>({best:'a1a8'});await move('a7a5');assert.ok(drill().failed);assert.equal(app.boards().og.arr.length,0);
 get('ogChange').onclick();await move('e7e5');assert.equal(drill().expected.san,'Nf3');
 let resolveGuide;app.eng.run=()=>new Promise(res=>{resolveGuide=res;});
 get('ogChange').onclick();const late=move('a7a5');app.go('home');
 resolveGuide({best:'d2d4',lines:[{d:13,s:{cp:25},pv:['d2d4']}]});await late;
 assert.equal(drill(),null);app.eng.run=initialEngine;st.openingDepth=originalDepth;
 app.go('open');get('ogLibrary').onclick();assert.equal(drill(),null);
 get('ogBack').onclick();assert.equal(drill().plan.key,firstPlan.key);
 await move('e2e4');const keepPosition=drill().c.fen();
 get('ogLibrary').onclick();get('ogBack').onclick();assert.equal(drill().c.fen(),keepPosition);
 get('ogReset').onclick();
 const lateReply=move('e2e4');get('ogReset').onclick();await lateReply;assert.equal(drill().prefix.length,0);
 app.go('open');get('ogLibrary').onclick();app.opSetMode('explore');app.opSelectLine('w_e4',0);app.opSeek(4);
 assert.equal(app.openingState().ply,4);assert.equal(app.boards().op.quality,'book');assert.ok(app.boards().op.cells[app.boards().op.last.to].badge);assert.match(get('opProgress').textContent,/4 \/ /);
 const beforeExplore=ls.getItem('cc_bundle_v2');app.opSeek(0);assert.equal(app.boards().op.quality,null);assert.ok(Object.values(app.boards().op.cells).every(c=>!c.badge));app.opSeek(3);assert.equal(ls.getItem('cc_bundle_v2'),beforeExplore);
 app.opSeek(0);app.opBranch(5);assert.equal(app.openingState().idx,5);assert.equal(app.openingState().ply,1);
 app.opSetMode('train');assert.equal(app.openingState().ply,0);app.opMove({from:'e2',to:'e4'});
 app.opSetMode('explore');await new Promise(r=>setTimeout(r,25));assert.equal(app.openingState().ply,0);
 // V4.5 : séance surprise sur le répertoire, sans modification de l'examen/XP.
 const beforeMix=JSON.stringify(st.rep),mixXp=st.rewards.total,mixElo=st.pzElo;
 await app.omStart('w_e4');app.omHint();let limit=0;
 while(!app.omState().done&&limit++<40){
  const o=app.omState(),moves=C.openingMixedBranches(Chess,o.lines,o.prefix);
  assert.ok(moves.length);assert.equal(o.c.turn(),o.side);
  const c=new Chess(o.c.fen()),m=c.move(moves[0].san);await app.omMove({from:m.from,to:m.to,promotion:m.promotion});
 }
 assert.ok(app.omState().done);assert.match(get('omTransition').innerHTML,/Transition/);
 assert.equal(st.openingMixed.stats.w_e4.assisted,1);assert.equal(JSON.stringify(st.rep),beforeMix);assert.equal(st.rewards.total,mixXp);assert.equal(st.pzElo,mixElo);
 await app.omStart('b_e5');assert.equal(app.omState().c.turn(),'b');app.go('home');assert.equal(app.omState(),null);app.go('open');get('ogLibrary').onclick();
 const selections=JSON.stringify(st.repSel);get('opStyle').value='solid';app.opStyleRender();assert.match(get('opStylePlan').innerHTML,/Noirs contre e4/);app.opStyleApply();assert.equal(st.repSel.be4,'b_caro');assert.equal(JSON.stringify(st.rep),beforeMix);st.repSel=JSON.parse(selections);

 get('anaOn').checked=false;app.go('ana');app.anaLoadFen(C.START);app.anaMove({from:'e2',to:'e4'});
 assert.equal(app.boards().ana.quality,'book');const reviewRun=app.eng.run,depths=[];app.eng.run=(fen,opt,...rest)=>{if(opt.key==='rev')depths.push(opt.depth);return reviewRun.call(app.eng,fen,opt,...rest);};get('anaReviewDepth').value='15';await get('anaReview').onclick();assert.ok(depths.length>=2&&depths.every(d=>d===15));app.eng.run=reviewRun;get('anaReviewDepth').value='12';assert.match(get('anaQuality').textContent,/indice pédagogique/);assert.equal(get('rewardXP').textContent,'10 XP au total');assert.match(get('anaLesson').innerHTML,/Meilleur coup proposé/);
 get('acCategory').value='all';get('acStatus').value='all';app.go('academy');assert.equal(get('acProgress').textContent,'0 / 103');assert.match(get('acList').innerHTML,/<details class="card ui-disclosure ac-group" data-level="1">/);get('acSearch').value='centre';get('acSearch').oninput();assert.match(get('acList').innerHTML,/data-level="1" open/);get('acClear').onclick();assert.match(get('acList').innerHTML,/Contrôler le centre/);
 const xpBefore=st.rewards.total,eloBefore=st.pzElo;
 // Petit écran, deux démonstrations indépendantes de la tentative en cours.
 ctx.window.innerWidth=360;
 app.acStart('promotion-tour');
 assert.ok(app.academyState().reflecting);assert.equal(app.boards().ac.o.canMove(),false);
 const observe=app.academyState().lesson.observation;
 assert.equal(get('acQuestion').textContent,observe.prompt);
 app.acAnswer((observe.correct+1)%3);assert.equal(get('acNext').disabled,true);
 app.acAnswer(observe.correct);assert.equal(get('acNext').disabled,false);
 assert.equal(get('acFeedback').innerHTML.includes(observe.explanation),true);
 app.acNext();assert.equal(app.academyState().reflecting,false);
 const refFen=app.academyState().c.fen();
 get('acSee').onclick();get('acCompare').onclick();
 for(let i=0;i<3;i++)get('acNextMove').onclick();
 assert.match(get('acCaption').textContent,/pat/);
 assert.equal(app.academyState().c.fen(),refFen);
 get('acCompare').onclick();get('acNextMove').onclick();
 assert.match(get('acCaption').textContent,/tour/);
 get('acPlay').onclick();
 assert.equal(app.academyState().score,0);assert.ok(app.academyState().independent);
 app.acStart('tour-echecs');get('acHint').onclick();
 get('acSee').onclick();get('acOrigin').onclick();
 assert.match(get('whyLabel').textContent,/e4/);
 get('whyNext').onclick();assert.match(get('whyLabel').textContent,/e5/);
 get('genClose').onclick();get('acPlay').onclick();
 app.acMove(C.uciObj('b3b8'));app.acNext();
 assert.match(get('acSituation').textContent,/libère d7/);
 app.acMove(C.uciObj('d1d8'));app.acNext();
 assert.match(get('acSituation').textContent,/Db8/);
 assert.equal(app.boards().ac.o.canMove(),false);assert.equal(app.boards().ac.orient,'w');
 assert.equal(app.boards().ac.last.to,'b8');
 delete ctx.window.innerWidth;
 app.acStart('centre');app.acNext();assert.equal(app.academyState().step,0);get('acHint').onclick();
 const firstFen=app.academyState().c.fen();
 get('acSee').onclick();assert.equal(app.boards().ac.o.canMove(),false);get('acNextMove').onclick();
 assert.equal(app.academyState().frame,1);assert.equal(app.academyState().c.fen(),firstFen);assert.match(get('acCaption').textContent,/Les Blancs/);
 get('acPrevMove').onclick();assert.equal(app.academyState().frame,0);get('acPlay').onclick();
 assert.equal(app.boards().ac.o.canMove(),true);assert.equal(app.academyState().independent,true);
 app.acMove(C.uciObj('g1f3'));assert.equal(app.academyState().score,0);
 const beforeDesk=app.eng.run;
 app.eng.run=async(fen,o)=>{const pv=o.searchmoves?['g1f3','d7d5','d2d4']:['e2e4','e7e5','g1f3'];return {best:pv[0],lines:[{pv,d:13,s:{cp:25}}]};};
 get('acDesk').onclick();const desk=app.desk();
 assert.equal(desk.c.fen(),firstFen);await app.deskAsk(desk,'last');
 assert.equal(desk.line[0],'g1f3');assert.equal(desk.options.length,2);
 app.deskStep(desk,1);assert.notEqual(desk.c.fen(),firstFen);
 assert.equal(app.academyState().c.fen(),firstFen);assert.equal(app.academyState().score,0);
 get('deskReset').onclick();assert.equal(desk.c.fen(),firstFen);
 let finishDesk;app.eng.run=()=>new Promise(resolve=>{finishDesk=resolve;});
 desk.cache.clear();const pendingDesk=app.deskAsk(desk,'plan');app.closeGen();finishDesk(null);await pendingDesk;
 assert.equal(app.desk(),null);assert.equal(app.academyState().c.fen(),firstFen);
 app.eng.run=beforeDesk;
 app.acMove(C.uciObj('e2e4'));get('acNext').onclick();get('acHint').onclick();app.acMove(C.uciObj('e7e5'));get('acNext').onclick();
 const finishDeep=()=>{while(!app.academyState().finished){const a=app.academyState(),s=a.steps[a.step];if(!a.answered){if(s.kind==='quiz'){if(s.quiz.fen){assert.equal(app.boards().ac.c.fen(),new Chess(s.quiz.fen).fen());assert.equal(app.boards().ac.o.canMove(),false);assert.equal(app.boards().ac.orient,s.quiz.orientation||s.quiz.fen.split(' ')[1]);}app.acAnswer(s.quiz.correct);}else if(s.kind==='sequence'){while(!a.answered)app.acMove(C.uciObj(s.line[a.ply]));}else app.acMove(C.uciObj(s.task.answers[0]));}app.acNext();}};
 app.acAnswer(0);get('acNext').onclick();finishDeep();assert.equal(st.academyDeep.centre.best,10);assert.equal(st.academy.centre.best,2);assert.equal(C.trophyFor(st,'lesson','centre').rank,1);assert.match(get('acResultTitle').textContent,/Cours terminé/);
 const beforeRetry=JSON.stringify([st.academy,st.academyDeep,st.trophies]);
 get('acRetryMissed').onclick();assert.equal(app.academyState().steps.length,2);
 assert.deepEqual([...app.academyState().indices],[0,1]);finishDeep();
 assert.equal(JSON.stringify([st.academy,st.academyDeep,st.trophies]),beforeRetry);
 assert.equal(get('acResultTitle').textContent,'Révision terminée');
 get('acResultAgain').onclick();get('acHint').onclick();app.acMove(C.uciObj('d2d4'));app.acNext();app.acMove(C.uciObj('d7d5'));app.acNext();app.acAnswer(0);app.acNext();finishDeep();app.acNext();assert.equal(st.academyDeep.centre.best,12);assert.equal(st.academy.centre.best,3);assert.equal(st.academy.centre.attempts,2);assert.equal(C.trophyFor(st,'lesson','centre').rank,2);assert.equal(C.trophySummary(st).items.length,1);assert.match(get('trophySummary').textContent,/1 or/);
 assert.equal(st.pzElo,eloBefore);assert.equal(st.rewards.total,xpBefore);assert.equal(JSON.parse(ls.getItem('cc_bundle_v2')).state.academy.centre.best,3);
 const firstSchedule=st.lessonMemory.centre;assert.equal(firstSchedule.stage,0);
 firstSchedule.at=Date.now()-86400000;firstSchedule.due=Date.now()-20;
 app.acMemoryStart('centre');assert.equal(app.academyState().mode,'memory');
 const firstMemory=app.academyState().c.fen();finishDeep();
 assert.equal(st.lessonMemory.centre.stage,1);assert.equal(st.academyDeep.centre.attempts,2);
 st.lessonMemory.centre.at=Date.now()-3*86400000;st.lessonMemory.centre.due=Date.now()-20;
 app.acMemoryStart('centre');assert.notEqual(app.academyState().c.fen(),firstMemory);get('acHint').onclick();finishDeep();
 assert.equal(st.lessonMemory.centre.stage,0);assert.equal(st.academyDeep.centre.best,12);
 get('acResultBack').onclick();assert.equal(get('acProgress').textContent,'1 / 103');app.go('home');assert.equal(get('academyHomeProgress').textContent,'1 / 103 compétences validées · 1 approfondies');
 app.go('academy');get('acPathLevel').value='2';get('acPathCategory').value='tactics';get('acPathLevel').onchange();
 assert.equal(st.academyPath.level,'2');assert.equal(st.academyPath.category,'tactics');assert.match(get('acPathList').innerHTML,/Intermédiaire/);
 assert.equal(JSON.parse(ls.getItem('cc_bundle_v2')).state.academyPath.category,'tactics');
 const beforeExam=JSON.stringify(st.academy),beforeExamXP=st.rewards.total,beforeExamTrophies=JSON.stringify(st.trophies);
 app.acExamStart(1);const exam=app.academyState();assert.equal(exam.questions.length,10);assert.equal(get('acHint').disabled,true);
 assert.equal(get('acWhyDiagram').onclick,null);
 get('acHint').onclick();app.acNext();assert.equal(exam.step,0);
 // Answer exactly one wrong QCM; all other questions right. Only the first answer counts.
 for(let i=0;i<10;i++){const q=exam.questions[i];assert.equal(exam.step,i);
  if(q.kind==='board'){app.acMove(C.uciObj(q.task.answers[0]));app.acMove(C.uciObj(q.task.answers[0]));}
  else {assert.equal(app.boards().ac.c.fen(),q.quiz.fen);assert.equal(app.boards().ac.o.canMove(),false);assert.equal(app.boards().ac.orient,q.quiz.orientation);app.acAnswer(i===1?(q.quiz.correct+1)%3:q.quiz.correct);app.acAnswer(q.quiz.correct);}
  app.acNext();
 }
 assert.equal(exam.finished,true);assert.equal(exam.score,9);assert.equal(st.academyExams[1].best,9);assert.match(get('acResultTitle').textContent,/réussi/);assert.match(get('acExamCorrections').innerHTML,/Correction des 10 questions/);
 assert.equal(JSON.stringify(st.academy),beforeExam);assert.equal(st.rewards.total,beforeExamXP);assert.equal(JSON.stringify(st.trophies),beforeExamTrophies);
 assert.equal(JSON.parse(ls.getItem('cc_bundle_v2')).state.academyExams[1].best,9);app.acNext();assert.equal(st.academyExams[1].attempts,1);
 get('acResultAgain').onclick();assert.notEqual(app.academyState().questions[0].id,exam.questions[0].id);
 get('acBack').onclick();assert.equal(st.academyExams[1].attempts,1);assert.match(get('acExamList').innerHTML,/Meilleur score : 9\/10/);
 get('acPathLevel').value='auto';get('acPathCategory').value='auto';get('acPathLevel').onchange();app.go('home');

 app.go('ana');const originalRun=app.eng.run;let resolveReply;
 app.eng.run=(fen,opt)=>opt.key==='vs'?new Promise(r=>resolveReply=r):Promise.resolve(null);
 app.vsStart(C.START,'w',5,'free');assert.equal(get('vsHint').disabled,true);
 const pending=app.anaMove(C.uciObj('e2e4'));assert.equal(app.trainingState().idx,1);
 assert.equal(get('anaWhatIf').onclick,null);assert.equal(get('anaCause').onclick,null);
 assert.equal(get('anaWhyDiagram').onclick,null);assert.equal(get('anaWhyRead').innerHTML,'');
 get('anaFirst').onclick();assert.equal(app.trainingState().idx,1);
 app.vsPause();resolveReply({best:'e7e5'});await pending;assert.equal(app.trainingState().idx,1);
 app.eng.run=async(fen,opt)=>({best:'e7e5',lines:[{s:{cp:0},pv:['e7e5'],d:12}]});
 await app.vsResume();assert.equal(app.trainingState().idx,2);
 app.vsFinish('abandon');assert.equal(st.trainingGames.length,1);assert.equal(st.trainingGames[0].result,'*');assert.equal(st.trainingGames[0].m.join(' '),'e4 e5');
 assert.equal(get('vsStatus').textContent,'Interrompu · Entraînement interrompu');
 app.vsStart('7k/5Q2/6K1/8/8/8/8/8 w - - 0 1','w',10,'guided');app.anaMove(C.uciObj('f7g7'));assert.equal(st.trainingGames.length,2);assert.equal(st.trainingGames[1].reason,'mate');assert.equal(st.trainingGames[1].result,'1-0');assert.equal(app.trainingState().vs,null);
 app.anaLoadTraining(st.trainingGames[0]);assert.equal(app.trainingState().idx,2);
 app.eng.run=async(fen,opt)=>{const first=fen===C.START,best=first?'d2d4':fen.split(' ')[1]==='b'?'e7e5':'g1f3';return {best,lines:[{s:{cp:first?100:-300},pv:[best],d:12}]};};
 app.vsStart(C.START,'w',5,'guided');await get('vsHint').onclick();assert.match(get('vsAdvice').textContent,/centre|menaces/);await get('vsHint').onclick();assert.match(get('vsAdvice').textContent,/pion/);await get('vsHint').onclick();assert.match(get('vsAdvice').textContent,/flèche/);await get('vsHint').onclick();assert.match(get('vsAdvice').textContent,/Suggestion Stockfish/);
 await app.anaMove(C.uciObj('e2e4'));assert.match(get('vsAdvice').textContent,/Coup à revoir/);assert.equal(app.trainingState().idx,2);
 assert.match(get('anaWhyRead').innerHTML,/Ton coup · e4.*Réponse adverse · e5/);
 app.go('home');assert.equal(app.trainingState().vs.paused,true);app.go('ana');app.vsFinish('abandon');
 const nMine=st.mine.length;await get('vsReview').onclick();await new Promise(r=>setTimeout(r,25));assert.equal(st.trainingGames[2].review.major,1);assert.equal(st.mine.length,nMine+1);assert.equal(st.coachReviews.length,0);assert.match(get('vsReviewInfo').textContent,/1 erreur/);
 app.eng.run=originalRun;app.go('home');assert.equal(get('trainingHome').textContent,'3 parties enregistrées');assert.equal(get('trainingStatus').textContent,get('trainingHome').textContent);

 assert.match(get('weekSubtitle').textContent,/150 min/);
 assert.match(get('weekGoals').innerHTML,/Tactique/);
 app.openCoachGoals();assert.match(get('genB').innerHTML,/Jours planifiés/);
 for(let d=0;d<7;d++)get('weekDay'+d).checked=d===1||d===3;
 get('weekFocus').value='end';
 for(const [k,n] of Object.entries({pz:10,ln:4,eg:3,an:0}))get('weekGoal'+k).value=String(n);
 get('weekSave').onclick();assert.deepEqual(JSON.parse(ls.getItem('cc_bundle_v2')).state.coachGoals,{days:[1,3],focus:'end',pz:10,ln:4,eg:3,an:0});assert.match(get('weekSubtitle').textContent,/60 min/);
 assert.match(get('weekBasis').textContent,/Priorité choisie : Finale/);
 app.openCoachGoals();for(let d=0;d<7;d++)get('weekDay'+d).checked=false;
 get('weekSave').onclick();assert.match(get('weekMsg').textContent,/au moins un jour/);
 app.go('open');get('ogLibrary').onclick();app.opSetMode('train');app.opSelectLine('w_e4',0);const opening=app.openingState();const openingKey=opening.rep+':'+opening.line[1];
 st.rep[openingKey]={b:4,due:0};opening.errs=0;opening.helped=false;opening.learn=false;app.opDone();assert.equal(C.trophyFor(st,'opening',openingKey).rank,2);app.opDone();
 // Examen exact : pas de flèches, ni d'indice, ni de changement de variante.
 app.go('open');get('ogLibrary').onclick();app.opSelectLine('w_e4',0);assert.match(get('opGuideContent').innerHTML,/Plan de cette variante/);
 const initialRep=JSON.stringify(st.rep),initialXP=st.rewards.total;
 app.opSetMode('exam');assert.equal(get('opGuideContent').innerHTML,'');
 assert.equal(get('opWhyDiagram').onclick,null);assert.equal(get('opHint').disabled,true);
 get('opHint').onclick();get('opShow').onclick();assert.equal(app.openingState().helped,false);assert.equal(app.openingState().learn,false);
 app.opDone();assert.equal(app.openingState().finished,false);
 app.opMove(C.uciObj('d2d4'));assert.equal(app.openingState().finished,true);assert.match(get('opFb').innerHTML,/Examen non réussi/);assert.equal(JSON.stringify(st.rep),initialRep);
 get('opRestart').onclick();let ex=app.openingState();while(!ex.finished){if(ex.c.turn()==='w'&&ex.ply<ex.moves.length){const m=new Chess(ex.c.fen()).move(ex.moves[ex.ply]);app.opMove(m);}else await new Promise(r=>setTimeout(r,25));}
 assert.equal(ex.examHits,ex.examTotal);assert.equal(st.rep[openingKey].b,5);assert.ok(st.rep[openingKey].examAt>0);assert.equal(st.rewards.total,initialXP);assert.match(get('opExamScore').textContent,/Réussi/);assert.match(get('opMastery').innerHTML,/1\/16|1\/17/);assert.ok(JSON.parse(ls.getItem('cc_bundle_v2')).state.rep[openingKey].examAt);assert.ok(Object.hasOwn(st.achievements.earned,'exam1'));assert.ok(Object.hasOwn(JSON.parse(ls.getItem('cc_bundle_v2')).state.achievements.earned,'exam1'));
 app.opSelectLine('b_scan',0);let black=app.openingState();while(!black.finished){if(black.c.turn()==='b'&&black.ply<black.moves.length){const m=new Chess(black.c.fen()).move(black.moves[black.ply]);app.opMove(m);}else await new Promise(r=>setTimeout(r,25));}
 assert.ok(st.rep[black.rep+':'+black.line[1]].examAt>0);assert.equal(black.examHits,black.examTotal);assert.equal(st.rewards.total,initialXP);
 app.opSelectLine('b_scan',1);const abandoned=app.openingState();app.go('home');await new Promise(r=>setTimeout(r,25));assert.equal(abandoned.ply,0);assert.equal(st.rep[abandoned.rep+':'+abandoned.line[1]],undefined);
 // V5.1: manual depth, first guided, then independent, no changes to legacy stats.
 app.go('open');get('ogLibrary').onclick();app.opSetMode('depth');app.opSelectLine('w_e4',0);
 get('opDepthTarget').value='12';get('opDepthTarget').onchange();
 let deep=app.openingState();assert.equal(deep.depth.actual,12);assert.equal(deep.moves.length,23);assert.equal(deep.learn,true);
 const previousRep=JSON.stringify(st.rep),previousXp=st.rewards.total;
 const playDepth=async(session)=>{for(let k=0;k<200&&!session.finished;k++){if(session.c.turn()===data.REP[session.rep].side&&session.ply<session.moves.length){const m=new Chess(session.c.fen()).move(session.moves[session.ply]);app.opMove(m);}else await new Promise(r=>setTimeout(r,25));}assert.equal(session.finished,true);};
 await playDepth(deep);assert.equal(st.openingDepth.records[deep.depth.key].n,1);assert.equal(st.openingDepth.records[deep.depth.key].clean,0);
 get('opRestart').onclick();deep=app.openingState();assert.equal(deep.learn,false);await playDepth(deep);assert.equal(st.openingDepth.records[deep.depth.key].clean,1);assert.equal(JSON.stringify(st.rep),previousRep);assert.equal(st.rewards.total,previousXp);
 const deepKey=deep.depth.key;get('opDepthTarget').value='18';get('opDepthTarget').onchange();assert.equal(app.openingState().depth.actual,18);get('opDepthTarget').value='30';get('opDepthTarget').onchange();assert.equal(app.openingState().depth.actual,30);assert.notEqual(app.openingState().depth.key,deepKey);assert.equal(st.openingDepth.records[deepKey].clean,1);
 for(const rep of ['w_e4','b_scan']){
  app.opSelectLine(rep,0);
  get('opDepthTarget').value='50';get('opDepthTarget').onchange();
  const session=app.openingState();await playDepth(session);
  assert.equal(session.ply,rep==='w_e4'?99:100);
  assert.equal(session.depth.actual,50);
  assert.equal(st.openingDepth.records[session.depth.key].n,1);
 }
 assert.equal(JSON.stringify(st.rep),previousRep);assert.equal(st.rewards.total,previousXp);
 get('opDepthTarget').value='35';get('opDepthTarget').onchange();
 app.opSelectLine('b_scan',0);const depthAbandoned=app.openingState();app.go('home');await new Promise(r=>setTimeout(r,25));assert.equal(depthAbandoned.ply,0);assert.equal(st.openingDepth.records[depthAbandoned.depth.key],undefined);
 app.go('open');get('ogLibrary').onclick();app.opSetMode('train');app.opSelectLine('w_e4',0);
 app.go('end');const endId=vm.runInContext('EG[0].id',ctx);app.egStart(endId);app.egState().assisted=true;app.egEnd(true,'Objectif atteint');assert.equal(C.trophyFor(st,'final',endId).rank,1);app.egStart(endId);app.egEnd(true,'Objectif atteint');assert.equal(C.trophyFor(st,'final',endId).rank,2);
 // V4.7: questions, partie réelle jusqu'au mat, examen indépendant, moteur invalide.
 const savedRun=app.eng.run,oldXP=st.rewards.total,oldElo=st.pzElo;
 app.egStart('fin-1-mate','lesson');assert.equal(app.egState().quizActive,true);await app.egMove(C.uciObj('c6c7'));assert.equal(app.egState().um,0);
 app.efAnswer(0);app.efQuizNext();app.efAnswer(1);app.efQuizNext();assert.equal(app.egState().quizActive,false);
 app.eng.run=async()=>({best:'e2e4'});await app.egMove(C.uciObj('c6c7'));assert.equal(app.egState().um,0);assert.equal(app.egState().c.fen(),EF.lessons[0].fen);
 assert.equal(get('egWhyDiagram').onclick,null);
 app.eng.run=async()=>({best:'a8a7'});await app.egMove(C.uciObj('c6c7'));
 assert.match(get('egWhyRead').innerHTML,/Ton coup.*Rc7.*Réponse adverse.*Ra7/);
 const savedFen=app.egState().c.fen();get('egWhyDiagram').onclick();get('whyPrev').onclick();
 assert.match(get('whyCopy').innerHTML,/Seul Ra7/);get('genClose').onclick();assert.equal(app.egState().c.fen(),savedFen);
 await app.egMove(C.uciObj('d5a5'));assert.equal(app.egState().c.in_checkmate(),true);assert.equal(st.finalCourse.lessons['fin-1-mate'].clean,1);assert.equal(C.trophyFor(st,'final','fin-1-mate').rank,2);
 app.egClose();get('efLevel').value='1';app.efExamStart();assert.equal(app.egState().mode,'exam');
 assert.equal(get('egWhyDiagram').onclick,null);assert.equal(app.egState().quizActive,false);assert.equal(app.egState().d.fen,C.finalExamPlan(EF.lessons,1)[0].fen);
 for(let i=0;i<4;i++){app.egEnd(true,'Simulation objective');app.egEnd(true,'Doublon');if(i<3){assert.equal(st.finalCourse.exams[1],undefined);app.efExamNext();}}
 assert.equal(st.finalCourse.exams[1].best,4);assert.equal(st.finalCourse.exams[1].attempts,1);assert.equal(C.trophyFor(st,'final','final-exam-1').rank,2);
 app.egClose();app.efExamStart();app.go('home');assert.equal(app.efExamState(),null);assert.equal(st.finalCourse.exams[1].attempts,1);assert.equal(st.rewards.total,oldXP);assert.equal(st.pzElo,oldElo);app.eng.run=savedRun;
 app.go('progress');assert.match(get('trophySummary').textContent,/5 trophées/);assert.equal(C.trophySummary(st).gold,5);
 delete st.trophies;st.trophies={};app.migrateTrophies();assert.equal(C.trophyFor(st,'opening',openingKey).rank,2);assert.equal(C.trophyFor(st,'final',endId).rank,1);assert.equal(C.trophyFor(st,'lesson','centre').rank,2);assert.equal(C.trophyFor(st,'final','final-exam-1').rank,2);

 // V4.8 : séance réelle, cinq positions distinctes ; progression et trophée indépendants.
 const tacElo=st.pzElo,tacXP=st.rewards.total,tacDone=JSON.stringify(st.pzDone);
 app.go('puz');await app.tcStart('combo');
 for(let i=0;i<5;i++){
  const p=app.puzzleState();assert.ok(p.p.moves.length>=5);
 assert.equal(get('pzWhyDiagram').onclick,null);assert.equal(p.mode,'practice');assert.equal(get('pzAna').disabled,true);
  let guard=0;while(!p.done&&guard++<30)await app.pzMove(C.uciObj(p.p.moves[p.ply]));
  assert.equal(p.done,true);assert.equal(app.tcState().results[i],'clean');
 assert.ok(get('pzWhyDiagram').onclick);assert.ok(get('pzWhyRead').innerHTML.length>25);assert.equal(st.tactical.items[p.p.key].clean,1);
  if(i<4)await app.tcNext();
 }
 assert.equal(new Set(app.tcState().seen).size,5);assert.equal(st.tactical.sessions.combo.best,5);assert.equal(C.trophyFor(st,'tactical','tactical-combo').rank,2);
 assert.equal(st.pzElo,tacElo);assert.equal(st.rewards.total,tacXP);assert.equal(JSON.stringify(st.pzDone),tacDone);
 await app.tcNext();assert.equal(app.tcState(),null);assert.equal(get('pzAna').disabled,false);
 await app.tcStart('mix',true);assert.equal(get('pzHint').disabled,true);assert.equal(get('pzSol').disabled,true);
 const timedKey=app.puzzleState().p.key;app.tcState().deadline=Date.now()-1;await app.pzMove(C.uciObj(app.puzzleState().p.moves[0]));
 assert.equal(st.tactical.items[timedKey].last,'timeout');assert.equal(app.tcState().results.length,1);app.tcFinish('clean');assert.equal(app.tcState().results.length,1);
 app.go('home');assert.equal(app.tcState(),null);assert.equal(st.tactical.sessions.timed,undefined);

 // V4.9 : arbre navigable (sans modifier les acquis), examen sur trois positions, révision.
 app.go('open');get('ogLibrary').onclick();app.opSetMode('explore');app.opSelectLine('w_e4',0);app.opSeek(1);
 assert.match(get('opTreeBody').innerHTML,/data-tree-ply="2"/);assert.match(get('opMoveExplain').textContent,/centrale/);
 assert.ok(get('opWhyDiagram').onclick);assert.ok(get('opWhy').textContent.length>0);
 const labBefore=JSON.stringify(st.rep),labXP=st.rewards.total,labElo=st.pzElo;
 app.olTreeJump(5,2);assert.equal(app.openingState().c.history().join(' '),'e4 c5');assert.equal(JSON.stringify(st.rep),labBefore);
 app.olStart('exam','w_e4');const exLab=app.omState();assert.equal(exLab.queue.length,3);assert.equal(new Set(exLab.queue.map(n=>n.key)).size,3);
 assert.equal(get('omHint').disabled,true);app.omHint();assert.equal(exLab.helped,false);
 for(let i=0;i<3;i++){const o=app.omState(),m=new Chess(o.c.fen()).move(o.queue[o.index].children[0].san);app.omMove(m);assert.equal(o.done,true);app.omMove(m);assert.equal(o.results.length,i+1);if(i<2)app.olNext();}
 assert.equal(st.openingLab.exams.w_e4.best,3);assert.equal(C.trophyFor(st,'opening','opening-lab-w_e4').rank,2);assert.equal(st.rewards.total,labXP);assert.equal(st.pzElo,labElo);assert.equal(JSON.stringify(st.rep),labBefore);
 app.olNext();assert.equal(app.omState(),null);
 const node=C.openingLabNodes(Chess,'w_e4',data.REP.w_e4).find(x=>x.side==='w'&&x.prefix.length>=2);
 st.openingLab.positions[node.key]={n:1,clean:0,box:0,due:0,at:0};app.olStart('review','w_e4');const reviewLab=app.omState();assert.ok(reviewLab.queue.some(x=>x.key===node.key));
 app.omHint();const mLab=new Chess(reviewLab.c.fen()).move(reviewLab.queue[0].children[0].san);app.omMove(mLab);assert.equal(reviewLab.results[0],false);app.go('home');assert.equal(app.omState(),null);assert.equal(st.openingLab.exams.w_e4.n,1);
 app.launchCoachOpening();assert.equal(app.guided().side,'w');assert.ok(app.guided().expected);app.go('home');
 app.go('ana');app.anaLoadFen(C.START);get('anaOn').checked=true;
 app.eng.run=async(fen,opt)=>({best:'e2e4',depth:20,lines:[{s:{cp:fen===C.START?100:-300},pv:['e2e4'],d:20}]});
 app.anaMove(C.uciObj('a2a3'));await new Promise(r=>setTimeout(r,60));
 assert.equal(app.boards().ana.quality,'blunder');assert.match(get('anaMoveQuality').textContent,/Gaffe/);
 assert.match(get('anaWhyRead').innerHTML,/Coup joué · a3/);
 get('anaWhyDiagram').onclick();get('whyNext').onclick();assert.match(get('whyLabel').textContent,/Alternative de Stockfish · e4/);
 get('genClose').onclick();assert.equal(app.trainingState().idx,1);assert.equal(app.boards().ana.cells.a3.badge.textContent,'??');
 get('anaFirst').onclick();assert.equal(app.boards().ana.quality,null);get('anaLast').onclick();assert.equal(app.boards().ana.quality,'blunder');
 get('anaFlip').onclick();assert.equal(app.boards().ana.cells.a3.badge.textContent,'??');
 assert.match(get('anaLesson').innerHTML,/Gaffe/);assert.match(get('anaLesson').innerHTML,/Alternative Stockfish/);assert.match(get('anaLesson').innerHTML,/Ajouter et travailler la correction/);
 const fenPlayed=app.boards().ana.c.fen(),movesAtCompare=JSON.stringify(app.trainingState().mv);
 get('anaCompare').onclick();assert.equal(app.boards().ana.c.fen(),C.START);assert.equal(app.boards().ana.o.canMove(),false);
 assert.deepEqual([...app.boards().ana.arr].map(a=>a.to),['a3','e4']);assert.match(get('anaCompareBest').textContent,/e4/);
 app.anaMove(C.uciObj('d2d4'));assert.equal(JSON.stringify(app.trainingState().mv),movesAtCompare);
 get('anaCompare').onclick();assert.equal(app.boards().ana.c.fen(),fenPlayed);assert.equal(app.boards().ana.quality,'blunder');
 // Une variante est locale à la fenêtre et n'écrit ni dans la partie ni dans les résultats.
 const originalAna=JSON.stringify(app.trainingState()),scoreStart=[st.rewards.total,st.pzElo,st.mine.length];
 const recentEngine=app.eng.run;
 get('anaCause').onclick();
 assert.ok(app.experiment()?.lesson);
 get('trialNext').onclick();assert.match(get('trialStep').textContent,/a3/);
 get('trialSecond').onclick();get('trialNext').onclick();assert.match(get('trialStep').textContent,/e4/);
 get('trialSwitch').onclick();assert.equal(app.experiment().line.base,C.START);
 const simulate=app.experiment(),moveTest=uci=>app.playTrial(simulate,C.uciObj(uci));
 assert.equal(simulate.board.orient,app.boards().ana.orient);
 let deferredTrialReply;
 app.eng.run=async(fen,opt)=>{
  assert.equal(opt.key,'trial');
  if(fen===C.START)return {best:'e2e4',lines:[{d:12,pv:['e2e4'],s:{cp:25}}]};
  return new Promise(resolve=>deferredTrialReply=resolve);
 };
 const cancelled=moveTest('e2e4');await new Promise(r=>setTimeout(r,5));
 assert.equal(app.experiment().busy,true);assert.equal(simulate.line.records.length,1);
 get('trialUndo').onclick();assert.equal(simulate.line.c.fen(),C.START);
 deferredTrialReply({best:'e7e5'});await cancelled;assert.equal(simulate.line.records.length,0);
 app.eng.run=async()=>({best:'e7e5',lines:[{d:12,pv:['e7e5','g1f3'],s:{cp:25}}]});
 await get('trialHint').onclick();
 assert.equal(simulate.line.records.length,2);
 assert.match(get('trialText').innerHTML,/Ton essai · e4 · Meilleur coup.*Stockfish · e5/);
 get('trialUndo').onclick();assert.equal(simulate.line.c.fen(),C.START);
 get('trialSecond').onclick();assert.equal(simulate.line.base,fenPlayed);
 get('trialFirst').onclick();assert.equal(simulate.line.base,C.START);
 app.eng.run=async()=>null;
 await moveTest('d2d4');assert.ok(simulate.error);assert.equal(simulate.line.records.length,1);
 get('trialAuto').checked=false;get('trialAuto').onchange();
 await moveTest('d7d5');assert.equal(simulate.line.records.length,2);
 get('trialUndo').onclick();assert.equal(simulate.line.records.length,1);
 get('trialReset').onclick();get('trialAuto').checked=true;get('trialAuto').onchange();
 let oldResolve;app.eng.run=()=>new Promise(resolve=>oldResolve=resolve);
 const abandonedTrial=moveTest('c2c4');await new Promise(r=>setTimeout(r,6));assert.ok(oldResolve);
 app.eng.run=recentEngine;get('genClose').onclick();oldResolve({best:'e7e5'});await abandonedTrial;
 assert.equal(app.experiment(),null);assert.equal(simulate.line.records.length,1);
 assert.equal(JSON.stringify(app.trainingState()),originalAna);assert.equal(app.boards().ana.c.fen(),fenPlayed);
 assert.deepEqual([st.rewards.total,st.pzElo,st.mine.length],scoreStart);
 const savedXP=st.rewards.total,savedElo=st.pzElo,prevMine=st.mine.length;get('anaPracticeCorrection').onclick();await new Promise(r=>setTimeout(r,25));
 assert.equal(st.mine.length,prevMine+1);assert.equal(app.puzzleState().p.moves[0],'e2e4');assert.ok(app.puzzleState().p.replay);await app.pzMove(C.uciObj('e2e4'));assert.equal(st.rewards.total,savedXP);assert.equal(st.pzElo,savedElo);
 get('anaOn').checked=false;app.eng.run=originalRun;app.go('home');
 app.openSettings();assert.match(get('genB').innerHTML,/Gérer les profils/);
 assert.match(get('genB').innerHTML,/settings-preview/);assert.match(get('genB').innerHTML,/Contraste renforcé/);assert.match(get('genB').innerHTML,/Installer Chess Coach/);
 assert.doesNotMatch(get("genB").innerHTML,/data-k="(accent|theme)"/);
 for(const key of ['board','sound','volume','soundStyle','motion'])assert.ok(get('genB').innerHTML.includes('data-k="'+key+'"'));
 const setPref=(k,v)=>{const parent=new El();parent.dataset.k=k;const button=new El();button.dataset.v=v;button.parentElement=parent;get('genB').onclick({target:{closest:selector=>selector.includes('data-sound-test')?null:button}});};
 setPref('board','sauge');setPref('boardSize','large');setPref('targets','false');setPref('contrast','true');
 const prefs=JSON.parse(ls.getItem('cc_bundle_v2')).pref;assert.equal(prefs.board,'sauge');assert.equal(prefs.boardSize,'large');assert.equal(prefs.targets,false);assert.equal(prefs.contrast,true);
 setPref('accent','plum');setPref('pieces','geometry');setPref('dashboard','coach');setPref('board','lavande');
 assert.equal(doc.documentElement.dataset.accent,'obsidienne');assert.equal(doc.documentElement.dataset.pieces,'geometry');assert.equal(doc.documentElement.dataset.board,'lavande');
 assert.equal(JSON.parse(ls.getItem('cc_bundle_v2')).pref.dashboard,'coach');
 assert.match(app.boards().ana.cells.e1.querySelector('.p').innerHTML,/piece-geometry/);
 get('statsPeriod').value='7';get('statsPeriod').onchange();assert.equal(JSON.parse(ls.getItem('cc_bundle_v2')).pref.statsPeriod,'7');assert.match(get('personalStatsBody').innerHTML,/7 jours précédents/);assert.match(get('personalStatsBody').innerHTML,/Leçons validées/);
 setPref('board','sauge');assert.equal(doc.documentElement.dataset.board,'sauge');assert.equal(doc.documentElement.dataset.boardSize,'large');
 app.go('bogus');assert.equal(loc.hash,'#home');
 app.openProfiles();assert.match(get('genB').innerHTML,/Profils sauvegardés/);
 app.showBackupPreview([C.asBackup({profile:null,state:C.defaults(),pref:C.prefDefaults(),games:[]})]);assert.match(get('genB').innerHTML,/Choisis un profil/);
});
test('Stockfish 18 réel : UCI, readyok, évaluation et meilleur coup',async()=>{
 const {spawn}=require('node:child_process');const child=spawn(process.execPath,['stockfish-18-lite-single.js'],{cwd:root,stdio:['pipe','pipe','pipe']});
 try{const output=await new Promise((resolve,reject)=>{let buf='',sent=false;const timer=setTimeout(()=>reject(Error('Stockfish timeout')),15000);child.on('error',e=>{clearTimeout(timer);reject(e)});child.stdout.on('data',d=>{buf+=d.toString();if(buf.includes('readyok')&&!sent){sent=true;child.stdin.write('position startpos\ngo depth 8\n');}if(/bestmove [a-h][1-8][a-h][1-8]/.test(buf)){clearTimeout(timer);resolve(buf);}});child.stdin.write('uci\nisready\n');});assert.match(output,/uciok/);assert.match(output,/readyok/);assert.match(output,/info depth 8/);assert.match(output,/bestmove [a-h][1-8][a-h][1-8]/);}finally{child.kill();}
});

test('Indice pédagogique symétrique, borné, et mat signé',()=>{
 assert.equal(C.evalIndex({cp:0},'w'),50);
 assert.ok(Math.abs(C.evalIndex({cp:150},'w')+C.evalIndex({cp:150},'b')-100)<1e-8);
 assert.equal(C.evalIndex({mate:0,cp:10000},'w'),100);
 assert.equal(C.evalIndex({mate:-2},'w'),0);
 assert.equal(C.evalIndex({mate:0}),null);
});
test('Classification : joueur noir, meilleur coup et évaluation incomplète',()=>{
 const R={fens:[C.START,C.START,C.START],mvs:[{color:'b',from:'e7',to:'e5'},{color:'w',from:'e2',to:'e4'},{color:'w',from:'e2',to:'e3'}],ev:[{s:{cp:0},pv:['d7d5']},{s:{cp:400},pv:['e2e4']},{s:{cp:0},pv:['d2d4'],depth:4,requestedDepth:10},{s:{cp:0},pv:[]}]};
 const x=C.analyseMoves(R);assert.equal(x[0].k,'blunder');assert.equal(x[1].k,'unknown');assert.equal(x[2].k,'unknown');
 R.ev[2].depth=10;assert.equal(C.analyseMoves(R)[1].k,'best');
});
test('Phase : la finale est reconnue même très tôt et le milieu de partie très tard',()=>{
 assert.equal(C.phaseOf('8/8/8/4k3/8/8/8/4K2Q w - - 0 1'),'end');
 assert.equal(C.phaseOf(C.START),'op');
 assert.equal(C.phaseOf(C.START.replace(/ 1$/,' 18')),'mid');
});
test('Diagnostic récent : taille minimale, pondération et priorité',()=>{
 const p={op:{n:2,e:2},mid:{n:15,e:2},end:{n:12,e:5}};
 const r={id:'a',at:Date.now(),side:'w',n:29,quality:90,major:9,phases:p};
 const d=C.coachInsights({coachReviews:[r],th:{fork:{n:10,ok:3},mat:{n:1,ok:0}}});
 assert.equal(d.priority,'end');assert.equal(d.n,29);assert.equal(d.theme,'fork');
 assert.equal(C.coachInsights({coachReviews:[]}).quality,null);
});
test('Bilan coach : restauration ancienne et nouvelle, refus des entrées invalides',()=>{
 const b={app:'coach-echecs',v:2,profile:null,state:C.defaults(),pref:C.prefDefaults(),games:[]};
 const old={...b,state:{...b.state}};delete old.state.coachReviews;
 assert.deepEqual(C.validateBackup(old,Chess).state.coachReviews,[]);
 const r={id:'a',at:Date.now(),side:'w',n:2,quality:90,major:1,phases:{op:{n:2,e:1},mid:{n:0,e:0},end:{n:0,e:0}}};
 assert.equal(C.validateBackup({...b,state:{...b.state,coachReviews:[r]}},Chess).state.coachReviews[0].id,'a');
 assert.throws(()=>C.validateBackup({...b,state:{...b.state,coachReviews:[{...r,quality:101}]}},Chess));
});

test('Sauvegarde réelle : dates modernes des révisions et des tentatives',()=>{
 const now=Date.now();const state=C.defaults();state.rep.test={b:1,due:now+86400000};
 state.pzReview.L0={box:1,due:now+86400000};state.attempts=[{at:now,kind:'clean'}];
 const b={app:'coach-echecs',v:2,profile:null,state,pref:C.prefDefaults(),games:[]};
 assert.equal(C.validateBackup(b,Chess).state.attempts[0].at,now);
});

test('Recherche d’ouvertures : accents, coups, portée et maîtrise',()=>{
 const r=data.REP, k='w_e4:'+r.w_e4.lines[0][1], st={[k]:{b:5,due:1000}};
 assert.ok(C.openingSearch(r,'w','w_e4','current','all','sicilienne e4 c5').length>=3);
 assert.equal(C.openingSearch(r,'w','w_e4','current','all','najdorf').length,0);
 assert.ok(C.openingSearch(r,'w','w_e4','all','all','najdorf').every(x=>x.group==='be4'));
 assert.ok(C.openingSearch(r,'bd4','b_qgd','group','all','echange').length>=2);
 assert.equal(C.openingSearch(r,'w','w_e4','current','mastered','',st,0).length,1);
 assert.ok(!C.openingSearch(r,'w','w_e4','current','new','',st,0).some(x=>x.i===0));
 assert.ok(!C.openingSearch(r,'w','w_e4','current','due','',st,0).some(x=>x.i===0));
});
test('Arbre de variantes : préfixes exacts et navigation bornée',()=>{
 const lines=data.REP.w_e4.lines, branches=C.openingBranches(lines,['e4']);
 assert.ok(branches.some(x=>x.san==='e5')&&branches.some(x=>x.san==='c5'));
 assert.equal(C.openingBranches(lines,['d4']).length,0);
 const moves=lines[0][1].split(' '),p=C.openingPosition(Chess,moves,5);
 assert.equal(p.c.history().length,5);assert.equal(C.openingPosition(Chess,moves,0).c.fen(),C.START);
 assert.equal(C.openingPosition(Chess,moves,moves.length+1),null);assert.equal(C.openingPosition(Chess,['e5'],1),null);
});

function bundleFor(user,elo=1200){return {profile:{user,time:30,goal:'elo',target:1600},state:{...C.defaults(),pzElo:elo},pref:C.prefDefaults(),games:[]};}
test('Changement de profil : isolation et restauration du profil précédent',()=>{
 const ls=memoryStorage(),store=C.createStore(ls),a=bundleFor('Alice',1700),b=bundleFor('Bob',950);
 assert.ok(store.replace(a));C.activateLocal(store,a,b,Chess);
 assert.equal(store.get('state',{}).pzElo,950);assert.equal(store.archived('ALICE').state.pzElo,1700);
 C.activateLocal(store,b,store.archived('alice'),Chess);assert.equal(store.get('profile',{}).user,'Alice');assert.equal(store.archived('bob').state.pzElo,950);
});
test('Stockage concurrent : un ancien onglet ne peut pas écraser le profil actif',()=>{
 const ls=memoryStorage(),s1=C.createStore(ls);s1.replace(bundleFor('Alice'));let conflict;
 const s2=C.createStore(ls,e=>conflict=e.code);s1.replace(bundleFor('Bob',1000));const before=ls.getItem('cc_bundle_v2');
 assert.equal(s2.set('state',C.defaults()),false);assert.equal(conflict,'CONFLICT');assert.equal(ls.getItem('cc_bundle_v2'),before);
 assert.equal(s2.archive('Alice',bundleFor('Alice')),false);
});
test('Export complet : dédoublonne le profil actif, archive et sélection',()=>{
 const a=bundleFor('Alice',1700),b=bundleFor('Bob',950);
 const d=C.deviceBackup(a,[{user:'alice',value:bundleFor('Alice',1000)},{user:'bob',value:b}]);
 assert.equal(C.backupEntries(d).length,2);assert.equal(d.profiles[0].state.pzElo,1700);
 assert.equal(C.validateBackup(d.profiles[1],Chess).profile.user,'Bob');
 assert.throws(()=>C.backupEntries({...d,profiles:[d.profiles[0],d.profiles[0]]}));
 assert.throws(()=>C.deviceBackup(a,[{user:'bad',error:'Archive illisible'}]));
});
test('Restauration : point de retour automatique et refus de remplacer un autre profil archivé',()=>{
 const ls=memoryStorage(),store=C.createStore(ls),a=bundleFor('Alice',1700),newA=bundleFor('Alice',1800),b=bundleFor('Bob',950);
 store.replace(a);store.archive('Bob',b);
 C.restoreLocal(store,a,C.asBackup(newA),Chess);assert.equal(store.get('state',{}).pzElo,1800);assert.equal(store.recovery('alice').state.pzElo,1700);
 assert.throws(()=>C.restoreLocal(store,newA,C.asBackup(b),Chess));assert.equal(store.get('profile',{}).user,'Alice');
 C.restoreLocal(store,newA,C.asBackup(store.recovery('alice')),Chess);assert.equal(store.get('state',{}).pzElo,1700);
});
test('Quota dépassé : aucun profil remplacé si sa sauvegarde préalable échoue',()=>{
 const ls=memoryStorage(),store=C.createStore(ls),a=bundleFor('Alice'),b=bundleFor('Bob');
 store.replace(a);const before=ls.getItem('cc_bundle_v2'),set=ls.setItem;
 ls.setItem=(k,v)=>{if(k.startsWith('cc_archive_')||k.startsWith('cc_recovery_'))throw Error('quota');set(k,v);};
 assert.throws(()=>C.activateLocal(store,a,b,Chess));assert.throws(()=>C.restoreLocal(store,a,C.asBackup(bundleFor('Alice',900)),Chess));assert.equal(ls.getItem('cc_bundle_v2'),before);
});

test('XP : réussite autonome seulement, même exercice une fois par jour et plafonds',()=>{
 const s=C.defaults(),d=new Date(2026,11,18,12);
 assert.equal(C.recordReward(s,'pz','L1',false,d),0);
 assert.equal(C.recordReward(s,'pz','L1',true,d),5);
 assert.equal(C.recordReward(s,'pz','L1',true,d),0);
 for(let i=2;i<=10;i++)assert.equal(C.recordReward(s,'pz','L'+i,true,d),5);
 assert.equal(C.recordReward(s,'pz','L11',true,d),0);
 assert.equal(C.recordReward(s,'ln','e4 e5',true,d),10);
 assert.equal(C.recordReward(s,'eg','king',true,d),15);
 assert.equal(C.recordReward(s,'an','game',true,d),20);
 assert.equal(C.rewardSummary(s,d).total,95);
 assert.equal(C.rewardSummary(s,d).day[0].n,10);
 assert.equal(C.recordReward(s,'pz','L1',true,new Date(2026,11,19,12)),5);
 assert.equal(C.rewardSummary(s,new Date(2026,11,19,12)).level,2);
 assert.equal(C.rewardSummary(s,new Date(2026,11,19,12)).progress,0);
 assert.equal(C.recordReward(s,'pz','L12',true,d),0);
});
test('Défis : minuit, lundi, progression des récompenses et historique borné',()=>{
 const s=C.defaults(),sun=new Date(2026,11,20,12),mon=new Date(2026,11,21,12);
 C.recordReward(s,'pz','a',true,sun);
 const a=C.rewardSummary(s,sun),b=C.rewardSummary(s,mon);
 assert.equal(a.day[0].n,1);assert.equal(a.week[0].n,1);
 assert.equal(b.day[0].n,0);assert.equal(b.week[0].n,0);
 assert.equal(b.badges[0].n,1);assert.equal(b.total,5);
 for(let i=0;i<200;i++)C.recordReward(s,'pz','a',true,new Date(2026,11,21+i,12));
 assert.equal(Object.keys(s.rewards.days).length,180);
 assert.equal(s.rewards.total,1005);
 assert.equal(s.rewards.counts.pz,201);
});
test('Récompenses : migration sans XP inventé, export et rejet des données mal formées',()=>{
 const s=C.defaults(),b={app:'coach-echecs',v:2,profile:null,state:s,pref:C.prefDefaults(),games:[]};
 const old={...s,pzDone:{a:1}};delete old.rewards;
 assert.deepEqual(C.validateBackup({...b,state:old},Chess).state.rewards,C.rewardDefaults());
 C.recordReward(s,'ln','e4 e5',true,new Date(2026,11,18,12));
 assert.deepEqual(C.validateBackup(JSON.parse(JSON.stringify(b)),Chess).state.rewards,s.rewards);
 for(const r of [{...s.rewards,total:123},{...s.rewards,counts:{pz:-1,ln:1,eg:0,an:0}}, {...s.rewards,days:{'2026-12-18':{'bad':1}}}])assert.throws(()=>C.validateBackup({...b,state:{...s,rewards:r}},Chess),/récompenses/);
});

test('File personnelle : priorité aux révisions dues, filtres, anciennes corrections et rejeu',()=>{
 const s=C.defaults(),now=Date.now(),fen=C.START;
 s.mine=[{id:'fresh',fen,coachPhase:'op',coachPriority:80},{id:'due',fen,coachPhase:'op',coachPriority:10},{id:'later',fen,coachPhase:'mid',coachPriority:90},{id:'legacy',fen},{id:'failed',fen,coachPhase:'end'}];
 s.pzReview.mdue={box:1,due:now-1};s.pzReview.mlater={box:3,due:now+1000};s.pzDone.mlegacy=1;s.pzDone.mfailed=2;
 const q=C.personalQueue(s,'all','ready',now);
 assert.deepEqual(q.counts,{new:1,due:2,later:1,completed:1});
 assert.deepEqual(q.items.map(x=>x.key),['mdue','mfailed','mfresh']);
 assert.deepEqual(C.personalQueue(s,'op','new',now).items.map(x=>x.key),['mfresh']);
 assert.deepEqual(C.personalQueue(s,'end','due',now).items.map(x=>x.key),['mfailed']);
 assert.equal(C.personalQueue(s,'all','replay',now).items.length,5);
 assert.equal(C.personalQueue(s,'mid','ready',now).items.length,0);
 assert.equal(C.personalQueue(s,'op','replay',now).counts.completed,1);
});
test('Coach : comparaison de deux groupes suffisamment documentés, sans inventer une tendance',()=>{
 const s=C.defaults(),review=(i,major)=>({id:String(i),n:12,major});
 s.coachReviews=Array.from({length:7},(_,i)=>review(i,4));assert.equal(C.coachTrend(s),null);
 s.coachReviews=Array.from({length:10},(_,i)=>review(i,i<5?4:1));
 const t=C.coachTrend(s);assert.equal(t.previous.n,60);assert.equal(t.current.n,60);assert.equal(t.delta,-25);
 s.coachReviews=Array.from({length:10},(_,i)=>({id:String(i),n:2,major:1}));assert.equal(C.coachTrend(s),null);
});
test('Plan : les positions personnelles renforcent la tactique sans changer le budget',()=>{
 const s=C.defaults(),p={time:30,goal:'elo'};const a=C.plan(p,s);
 s.mine=[{id:'x',fen:C.START,coachPhase:'op'}];
 const b=C.plan(p,s);assert.equal(b.personal,1);assert.ok(b.min[1]>=a.min[1]);assert.equal(b.min.reduce((x,y)=>x+y),30);
});
test('Sauvegarde : nouvelles preuves échiquéennes validées, anciennes corrections conservées',()=>{
 const s=C.defaults();const p={id:'a',src:'partie',rating:1300,fen:C.START,moves:['e2e4'],coachPhase:'op',coachEvidence:{played:'d2d4',best:'e2e4',before:65,after:40,ply:1}};
 s.mine=[p];const b={app:'coach-echecs',v:2,profile:null,state:s,pref:C.prefDefaults(),games:[]};
 assert.deepEqual(C.validateBackup(b,Chess).state.mine[0].coachEvidence,p.coachEvidence);
 for(const ev of [{...p.coachEvidence,played:'e2e5'},{...p.coachEvidence,best:'d2d4'},{...p.coachEvidence,after:95},{...p.coachEvidence,ply:0}])assert.throws(()=>C.validateBackup({...b,state:{...s,mine:[{...p,coachEvidence:ev}]}},Chess),/exercices/);
 const old={...p};delete old.coachEvidence;assert.equal(C.validateBackup({...b,state:{...s,mine:[old]}},Chess).state.mine.length,1);
});

test('Extraction réelle du coup joué et de la correction : donnée légale, aucune duplication',()=>{
 const s=C.defaults(),c=new Chess();const m=c.move('d4');
 const R={fens:[C.START,c.fen()],mvs:[m],ev:[{s:{cp:0},pv:['e2e4'],depth:12,requestedDepth:12},{s:{cp:-400},pv:['d7d5'],depth:12,requestedDepth:12}]};
 const ctx=vm.createContext({C,Chess,S:s,myColor:()=> 'w',scoreNum:x=>x.cp});
 vm.runInContext(source.slice(source.indexOf('const evNum'),source.indexOf('const isPersonalGame'))+source.slice(source.indexOf('function nonPawn'),source.indexOf("$('pzGen').onclick")),ctx);
 const g={id:'g1',w:'a',b:'b',we:1500,be:1500,d:'2026-12-18'};
 assert.equal(ctx.harvest(g,R),1);assert.equal(ctx.harvest(g,R),0);assert.equal(s.mine.length,1);
 const p=s.mine[0];assert.equal(p.coachEvidence.played,'d2d4');assert.equal(p.coachEvidence.best,'e2e4');assert.ok(p.coachEvidence.before>p.coachEvidence.after);
 const incomplete={...R,ev:[{...R.ev[0],depth:4},R.ev[1]]};assert.equal(ctx.harvest({...g,id:'g2'},incomplete),0);
});

test('Académie : 103 cours, 206 positions valides et non terminales, 103 QCM et solutions jouables',()=>{
 assert.equal(A.lessons.length,103);assert.equal(new Set(A.lessons.map(l=>l.id)).size,103);
 assert.deepEqual([1,2,3].map(lv=>A.lessons.filter(l=>l.level===lv).length),[35,35,33]);
 for(const l of A.lessons){
  assert.equal(l.tasks.length,2);assert.equal(l.quiz.choices.length,3);assert.ok(l.quiz.correct>=0&&l.quiz.correct<3);
  assert.ok(l.theory&&l.quiz.explanation);
  for(const t of l.tasks){const c=new Chess();assert.ok(c.load(t.fen),l.id);assert.ok(C.safeFen(Chess,t.fen),l.id);assert.ok(!c.game_over(),l.id);assert.ok(t.answers.length);for(const u of t.answers)assert.ok(A.evaluate(Chess,t,u),l.id+' '+u);assert.equal(A.evaluate(Chess,t,'a1a1'),false);}
 }
});
test('Académie : accepter tous les mats légaux et refuser un coup légal hors consigne',()=>{
 const t=A.lessons.find(l=>l.id==='mat-promotion').tasks[1],c=new Chess(t.fen);let n=0;
 for(const m of c.moves({verbose:true})){const u=m.from+m.to+(m.promotion||'');const x=new Chess(t.fen);x.move(m);assert.equal(A.evaluate(Chess,t,u),x.in_checkmate());if(x.in_checkmate())n++;}
 assert.ok(n>1);assert.equal(A.evaluate(Chess,A.lessons.find(l=>l.id==='centre').tasks[0],'g1f3'),false);assert.equal(A.evaluate(Chess,A.lessons.find(l=>l.id==='centre').tasks[0],'d2d4'),true);
});
test('Académie : parcours selon Elo, faiblesse constatée et acquis',()=>{
 assert.equal(A.suggestedLevel(null),1);assert.equal(A.suggestedLevel(999),1);assert.equal(A.suggestedLevel(1000),2);assert.equal(A.suggestedLevel(1500),3);
 assert.equal(A.recommend({},1516,{}).level,3);assert.equal(A.recommend({},1516,{theme:'fork'}).id,'fourchette');
 assert.equal(A.recommend({},1516,{priority:'op'}).phase,'op');
 assert.notEqual(A.recommend({centre:{best:3}},null,{}).id,'centre');
 assert.equal(A.recommend(Object.fromEntries(A.lessons.map(l=>[l.id,{best:3}])),1516,{}),null);
});
test('Académie : meilleur score conservé et sauvegarde compatible/validée',()=>{
 const s=C.defaults();assert.ok(C.recordLesson(s,'centre',3,1000));assert.ok(C.recordLesson(s,'centre',1,2000));assert.deepEqual(s.academy.centre,{best:3,attempts:2,at:2000});assert.equal(C.recordLesson(s,'centre',4),false);assert.equal(C.recordLesson(s,'constructor',3),false);
 const b={app:'coach-echecs',v:2,profile:null,state:s,pref:C.prefDefaults(),games:[]};
 assert.deepEqual(C.validateBackup(JSON.parse(JSON.stringify(b)),Chess).state.academy,s.academy);
 const old={...s};delete old.academy;assert.deepEqual(C.validateBackup({...b,state:old},Chess).state.academy,{});
 for(const entry of [{best:4,attempts:1,at:100},{best:3,attempts:0,at:100},{best:2.5,attempts:1,at:100}])assert.throws(()=>C.validateBackup({...b,state:{...s,academy:{centre:entry}}},Chess),/académie/);
});

test('Entraînement : mat, pat, répétition et abandon correctement distingués',()=>{
 const c=new Chess();for(const m of ['f3','e5','g4','Qh4#'])assert.ok(c.move(m));
 assert.deepEqual(C.trainingOutcome(c),{result:'0-1',reason:'mate'});
 assert.deepEqual(C.trainingOutcome(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')),{result:'1/2-1/2',reason:'stalemate'});
 const r=new Chess();for(const m of ['Nf3','Nf6','Ng1','Ng8','Nf3','Nf6','Ng1','Ng8'])r.move(m);
 assert.deepEqual(C.trainingOutcome(r),{result:'1/2-1/2',reason:'repetition'});
 assert.equal(C.trainingOutcome(new Chess()),null);
});
test('Entraînement : sauvegarde isolée, résultat cohérent et maximum 60 entrées',()=>{
 const s=C.defaults(),g={id:'training-test',at:1000,start:C.START,m:['f3','e5','g4','Qh4#'],side:'w',skill:5,mode:'guided',result:'0-1',reason:'mate'};
 assert.ok(C.recordTraining(s,g,Chess));assert.equal(C.recordTraining(s,{...g,result:'1-0'},Chess),false);
 assert.equal(C.recordTraining(s,{...g,m:['e5']},Chess),false);
 assert.equal(C.recordTraining(s,{...g,m:[...g.m,'e4']},Chess),false);
 assert.ok(C.recordTraining(s,{...g,review:{n:2,quality:65,major:1}},Chess));
 assert.equal(s.trainingGames.length,1);assert.equal(s.trainingGames[0].review.quality,65);
 for(let i=0;i<61;i++)assert.ok(C.recordTraining(s,{...g,id:'training-'+i},Chess));assert.equal(s.trainingGames.length,60);
 const b={app:'coach-echecs',v:2,profile:null,state:s,pref:C.prefDefaults(),games:[]};
 assert.equal(C.validateBackup(JSON.parse(JSON.stringify(b)),Chess).state.trainingGames.length,60);
 const old={...s};delete old.trainingGames;assert.deepEqual(C.validateBackup({...b,state:old},Chess).state.trainingGames,[]);
 assert.throws(()=>C.validateBackup({...b,state:{...s,trainingGames:[{...g,reason:'abandon'}]}},Chess),/entraînement/);
 assert.equal(Object.keys(s.reviewed).length,0);assert.equal(s.coachReviews.length,0);
});
test('Corrections contre Stockfish : coups du joueur seulement, aucune duplication ni confusion avec Chess.com',()=>{
 const s=C.defaults(),c=new Chess();const m=c.move('d4');
 const R={fens:[C.START,c.fen()],mvs:[m],ev:[{s:{cp:0},pv:['e2e4'],depth:12,requestedDepth:12},{s:{cp:-400},pv:['d7d5'],depth:12,requestedDepth:12}]};
 const ctx=vm.createContext({C,Chess,S:s});vm.runInContext(source.slice(source.indexOf('function harvestTraining'),source.indexOf("$('pzGen').onclick")),ctx);
 const g={id:'training-test',side:'w',at:Date.now()};
 assert.equal(ctx.harvestTraining(g,R),1);assert.equal(ctx.harvestTraining(g,R),0);assert.equal(ctx.harvestTraining({...g,id:'training-black',side:'b'},R),0);
 assert.equal(s.mine[0].coachEvidence.played,'d2d4');assert.equal(s.mine[0].coachEvidence.best,'e2e4');assert.match(s.mine[0].src,/entraînement Stockfish/);assert.equal(s.coachReviews.length,0);assert.equal(s.phase,undefined);
});

test('Stockfish réel : réponse légale après e4 avec niveau réduit puis réponse blanche au niveau maximum',async()=>{
 const {spawn}=require('node:child_process');const child=spawn(process.execPath,['stockfish-18-lite-single.js'],{cwd:root,stdio:['pipe','pipe','pipe']});
 const c=new Chess();c.move('e4');
 try{await new Promise((resolve,reject)=>{
  let buf='',stage=0;const timer=setTimeout(()=>reject(Error('Stockfish entraînement timeout')),16000);
  child.on('error',e=>{clearTimeout(timer);reject(e);});
  child.stdout.on('data',d=>{buf+=d.toString();let i;while((i=buf.indexOf('\n'))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);
   if(line==='uciok'&&stage===0){stage=1;child.stdin.write('setoption name Skill Level value 0\nisready\n');}
   else if(line==='readyok'&&stage===1){stage=2;child.stdin.write('position startpos moves e2e4\ngo depth 8\n');}
   else if(line.startsWith('bestmove ')&&(stage===2||stage===4)){
    const u=line.split(' ')[1];if(!C.validUci(u)||!c.move(C.uciObj(u))){clearTimeout(timer);reject(Error('Coup illégal '+u));return;}
    if(stage===2){stage=3;child.stdin.write('setoption name Skill Level value 20\nisready\n');}
    else{clearTimeout(timer);resolve();return;}
   }else if(line==='readyok'&&stage===3){stage=4;child.stdin.write('position fen '+c.fen()+'\ngo depth 8\n');}
  }});child.stdin.write('uci\n');
 });assert.equal(c.history().length,3);}finally{child.kill();}
});

test('V2.8 : anciennes préférences migrées et valeurs invalides normalisées',()=>{
 const old={board:'vert',sound:false,anim:false,coords:false,theme:'dark'};
 const p=C.validPref(old);
 assert.equal(p.board,'vert');assert.equal(p.sound,false);assert.equal(p.theme,'dark');
 assert.equal(p.boardSize,'standard');assert.equal(p.targets,true);assert.equal(p.lastMove,true);
 assert.equal(C.validPref({board:'javascript:bad',boardSize:1,contrast:'yes'}).board,'bois');
 assert.equal(C.validPref({board:'sauge',boardSize:1,contrast:'yes'}).boardSize,'standard');
 assert.equal(C.validPref(null).contrast,false);
});
test('V2.8 : réglages enrichis exportables et restauration stricte',()=>{
 const pref={...C.prefDefaults(),board:'ardoise',boardSize:'large',contrast:true,targets:false,lastMove:false,largeText:true};
 const b=C.asBackup({profile:null,state:C.defaults(),pref,games:[]});
 assert.deepEqual(C.validateBackup(b,Chess).pref,pref);
 for(const bad of [{board:'pink'},{boardSize:'unlimited'},{contrast:1},{targets:'false'},{lastMove:null},{largeText:0}]){
  assert.throws(()=>C.validateBackup({...b,pref:{...pref,...bad}},Chess),/préférences/);
 }
 for(const board of ['bois','noyer','vert','bleu','gris','sauge','ardoise','ivoire'])assert.equal(C.validateBackup({...b,pref:{...pref,board}},Chess).pref.board,board);
});
test('V5.4 : navigation principale en cinq destinations et feuille de style locale',()=>{
 const html=read('index.html'), nav=html.match(/<nav class="tabs"[\s\S]*?<\/nav>/)[0];
 const destinations=[...nav.matchAll(/data-v="([^"]+)"/g)].map(x=>x[1]);
 assert.deepEqual(destinations,['home','train','coach','progress','account']);
 for(const v of destinations)assert.match(html,new RegExp('id="v-'+v+'"'));
 assert.match(html,/href="interface.css"/);assert.doesNotMatch(html,/fonts\.googleapis\.com/);
 assert.match(read('sw.js'),/'interface.css'/);assert.match(read('sw.js'),/const RELEASE='13\.0\.0'/);assert.match(read('sw.js'),/const CACHE=PREFIX\+'v'\+RELEASE/);
 assert.match(read('sw.js'),/'knight\.webp'/);assert.ok(fs.existsSync(path.join(root,'knight.webp')));
 const css=read('interface.css');for(const mode of ['compact','large','sauge','ardoise','ivoire'])assert.ok(css.includes(mode));
 assert.match(css,/prefers-reduced-motion/);assert.match(css,/no-targets/);assert.match(css,/no-last/);
});
test('V2.8 : état hors ligne calculé sur les réponses réellement mises en cache',async()=>{
 const handlers={},keys=new Set(),messages=[];
 const cache={match:async u=>keys.has(u)?{ok:true}:undefined,addAll:async urls=>urls.forEach(u=>keys.add(u.url||u)),put:async u=>keys.add(u)};
 const ctx=vm.createContext({URL,Request,location:{origin:'https://example.test'},self:{registration:{scope:'https://example.test/coach/'},addEventListener:(k,fn)=>handlers[k]=fn},caches:{open:async()=>cache},fetch:async()=>({ok:true})});
 vm.runInContext(read('sw.js'),ctx);
 const fire=async(type)=>{let work;handlers.message({data:{type},ports:[{postMessage:m=>messages.push(m)}],waitUntil:p=>work=p});await work;return messages.at(-1);};
 const empty=await fire('OFFLINE_STATUS');assert.equal(empty.ready,false);assert.equal(empty.cached,0);
 let install;handlers.install({waitUntil:p=>install=p});await install;
 const partial=await fire('OFFLINE_STATUS');assert.equal(partial.ready,false);assert.ok(partial.cached>0&&partial.cached<partial.total);
 assert.equal((await fire('OFFLINE_DOWNLOAD')).ok,true);const full=await fire('OFFLINE_STATUS');assert.equal(full.ready,true);assert.equal(full.cached,full.total);
 keys.delete('https://example.test/coach/interface.css');assert.equal((await fire('OFFLINE_STATUS')).ready,false);
});

test('V2.9 : calendrier lundi-dimanche, temps exact, repos et priorité personnalisée',()=>{
 const state=C.defaults(),now=new Date(2026,11,18,12);
 const novice=C.weeklyCoachPlan({time:30},state,800,now),expert=C.weeklyCoachPlan({time:30},state,1900,now),unknown=C.weeklyCoachPlan(null,state,null,now);
 assert.equal(novice.level,'fondations');assert.equal(expert.level,'avancé');assert.equal(unknown.elo,null);assert.notDeepEqual(novice.week,expert.week);
 assert.equal(novice.week[0].date,'2026-12-14');assert.equal(novice.week[6].date,'2026-12-20');
 assert.equal(novice.weeklyMinutes,150);assert.equal(novice.week.filter(d=>d.scheduled).length,5);
 state.coachGoals={days:[0,2,4],focus:'end',pz:12,ln:3,eg:2,an:1};
 for(const time of [15,30,45,60,90,120]){
  const p=C.weeklyCoachPlan({time},state,900,now);assert.equal(p.weeklyMinutes,3*time);assert.equal(p.phase,'end');assert.equal(p.manual,true);
  for(const d of p.week){assert.equal(d.scheduled,[0,2,4].includes(d.day));assert.equal(d.blocks.reduce((a,b)=>a+b.minutes,0),d.minutes);assert.equal(d.minutes,d.scheduled?time:0);if(d.scheduled)assert.ok(d.blocks.some(b=>b.kind==='eg'));}
 }
});
test('V2.9 : bilan sur mêmes jours, exclut jours futurs, tentatives et phases séparées',()=>{
 const state=C.defaults(),now=new Date(2026,11,16,12),at=(d)=>+new Date(2026,11,d,12);
 for(const [d,n] of [['2026-12-07',2],['2026-12-09',1],['2026-12-10',200],['2026-12-14',3],['2026-12-16',2],['2026-12-17',500]])state.days[d]={pz:n,ln:0,eg:0,an:0};
 for(let i=0;i<10;i++){state.attempts.push({at:at(7),kind:i<4?'clean':'retry'},{at:at(14),kind:i<7?'clean':'hint'});}
 state.attempts.push({at:at(17),kind:'abandoned'});
 state.pzHist=[['2026-12-07',1200],['2026-12-14',1210],['2026-12-16',1240],['2026-12-17',9999]];
 const R=C.weeklyCoachReport(state,now);
 assert.equal(R.start,'2026-12-14');assert.equal(R.prevThrough,'2026-12-09');assert.equal(R.current.totals.pz,5);assert.equal(R.previous.totals.pz,3);
 assert.equal(R.plannedActive,2);assert.equal(R.current.cleanRate,70);assert.equal(R.previous.cleanRate,40);assert.equal(R.compare.clean,30);assert.equal(R.compare.errors,null);assert.equal(R.current.tacticalElo.delta,30);assert.equal(R.previous.tacticalElo.delta,null);
 assert.equal(C.weeklyCoachReport(C.defaults(),now).current.cleanRate,null);
});
test('V2.9 : erreurs récurrentes requièrent plusieurs parties distinctes et un échantillon',()=>{
 const s=C.defaults(),make=(id,n,e,at)=>({id,at,n,major:e,quality:70,side:'w',phases:{op:{n,e},mid:{n:0,e:0},end:{n:0,e:0}}});
 s.coachReviews=[make('a',20,8,1),make('a',20,8,2)];assert.equal(C.recurringWeaknesses(s).phases.length,0);
 s.coachReviews.push(make('b',12,3,3));s.th={fork:{n:10,ok:4},disc:{n:3,ok:0}};
 const w=C.recurringWeaknesses(s);assert.equal(w.sample,2);assert.equal(w.phases[0].phase,'op');assert.equal(w.phases[0].e,11);assert.deepEqual(w.themes.map(t=>t.theme),['fork']);
 const p=C.weeklyCoachPlan({time:30},s,1500,new Date(2026,11,18));assert.equal(p.phase,'op');
});
test('V2.9 : recommandations d’ouverture selon répertoire actif, préfixes réellement joués et échéances',()=>{
 const reps=data.REP,selected={w:'w_e4',be4:'b_caro',bd4:'b_qgd'};
 const line=reps.w_e4.lines[5][1].split(' '),gs=[{side:'w',moves:line},{side:'w',moves:line.slice(0,6)},{side:'b',moves:line}];
 let rec=C.coachOpeningRecommendations(reps,selected,gs,{},100);
 assert.equal(rec.length,3);assert.equal(rec[0].rep,'w_e4');assert.equal(rec[0].i,5);assert.equal(rec[0].matched,2);assert.equal(rec[0].sample,2);
 const progress={['w_e4:'+reps.w_e4.lines[5][1]]:{b:5,due:1000}};
 rec=C.coachOpeningRecommendations(reps,selected,gs,progress,100);assert.notEqual(rec[0].i,5);assert.equal(rec[0].due,true);
 assert.equal(C.coachOpeningRecommendations(reps,selected,[],{},100)[0].matched,0);
 assert.equal(C.coachOpeningRecommendations(reps,{w:'b_e5'},gs,{},100).length,0);
});
test('V2.9 : anciennes sauvegardes compatibles, nouveaux objectifs validés et isolés',()=>{
 const b={app:'coach-echecs',v:2,profile:null,state:C.defaults(),pref:C.prefDefaults(),games:[]};
 delete b.state.coachGoals;assert.deepEqual(C.validateBackup(b,Chess).state.coachGoals,C.coachGoalDefaults());
 const good={days:[0,6],focus:'op',pz:0,ln:8,eg:4,an:2};
 assert.deepEqual(C.validateBackup({...b,state:{...b.state,coachGoals:good}},Chess).state.coachGoals,good);
 for(const bad of [{days:[]},{days:[1,1]},{days:[7]},{focus:'x'},{pz:-1},{ln:1.5},{eg:'4'},{an:201}])assert.throws(()=>C.validateBackup({...b,state:{...b.state,coachGoals:{...good,...bad}}},Chess),/objectifs hebdomadaires/);
 assert.notEqual(C.defaults().coachGoals,C.defaults().coachGoals);assert.deepEqual(C.coachGoals(null),C.coachGoalDefaults());
});
test('V2.9 : changement d’année et comparaison d’erreurs avec échantillons suffisants',()=>{
 const s=C.defaults(), now=new Date(2027,0,1,12);
 for(const [day,base,err] of [[22,'p',4],[29,'c',2]])for(let i=0;i<3;i++)s.coachReviews.push({id:base+i,at:+new Date(2026,11,day,12),n:10,major:err,quality:80,side:'w',phases:{op:{n:10,e:err},mid:{n:0,e:0},end:{n:0,e:0}}});
 const R=C.weeklyCoachReport(s,now);assert.equal(R.start,'2026-12-28');assert.equal(R.prevStart,'2026-12-21');assert.equal(R.current.errorRate,20);assert.equal(R.previous.errorRate,40);assert.equal(R.compare.errors,-20);
});

test('V3.0 : validation FEN couvre le catalogue et les positions incohérentes',()=>{
 assert.ok(C.safeFen(Chess,C.START));
 for(const p of [...puzzles,...data.PUZ])assert.ok(C.safeFen(Chess,p[0]),p[0]);
 for(const e of data.EG)assert.ok(C.safeFen(Chess,e.fen));
 for(const f of [
 '8/8/8/8/8/8/8/4K3 w - - 0 1',
 '4k3/8/8/8/8/8/4k3/4K3 w - - 0 1',
 'P3k3/8/8/8/8/8/8/4K3 w - - 0 1',
 '4k3/8/8/8/8/8/8/4K3 w K - 0 1',
 '4k3/8/8/8/8/8/8/4K3 w - e6 0 1',
 '8/8/8/8/8/8/4k3/4K3 w - - 0 1',
 '4k3/8/8/8/8/8/4Q3/4K3 w - - 0 1'
 ])assert.equal(C.safeFen(Chess,f),false,f);
 const c=new Chess();c.move('e4');assert.ok(C.safeFen(Chess,c.fen()));
});
test('V3.0 : validation options moteur et historique UCI',()=>{
 assert.equal(C.safeEngineOptions(Chess,C.START,{depth:12}).depth,12);
 for(const opts of [{depth:999},{multipv:0},{skill:21},{movetime:16000},{searchmoves:['e2e4\nquit']},{position:'position fen '+C.START+'\nquit'},{position:'position fen '+C.START+' moves e2e4'},{position:'position fen '+C.START+' moves nonsense'}])assert.equal(C.safeEngineOptions(Chess,C.START,opts),null);
 const c=new Chess();c.move('e4');assert.ok(C.safeEngineOptions(Chess,c.fen(),{position:'position fen '+C.START+' moves e2e4'}));
});
test('V3.0 : PGN borné et identifiants historiques préservés',()=>{
 const c=context(),p='[White "Alice"]\n[Black "Bob"]\n[Link "__proto__"]\n[WhiteElo "99999"]\n\n1. e4 (1. d4 (1. c4) d5) e5 1-0';
 const g=c.parsePGN(p)[0];assert.ok(g);assert.notEqual(g.id,'__proto__');assert.equal(g.we,0);assert.equal(g.m.join(' '),'e4 e5');
 assert.equal(C.importedGameId('https://example.test/partie/1',[]),'https://example.test/partie/1');
 for(const id of ['__proto__','constructor','prototype','a\nb'])assert.equal(C.safeGameId(id),false);
 assert.equal(c.parsePGN('[White "Alice"]\n[Black "Bob"]\n\n1. e4 '+ ' '.repeat(530000)+'e5 1-0').length,0);
});
test('V3.0 : installation cache sans réutilisation HTTP et activation explicite',async()=>{
 const handlers={},requests=[];let skips=0;
 const ctx=vm.createContext({URL,Request,self:{registration:{scope:'https://example.test/coach/'},addEventListener:(k,fn)=>handlers[k]=fn,skipWaiting:async()=>{skips++;}},caches:{open:async()=>({addAll:async req=>requests.push(...req)})}});
 vm.runInContext(read('sw.js'),ctx);
 let pending;handlers.install({waitUntil:p=>pending=p});await pending;
 assert.ok(requests.length>10);assert.ok(requests.every(r=>r.cache==='reload'));assert.equal(skips,0);
 handlers.message({data:{type:'UPDATE_NOW'},waitUntil:p=>pending=p});await pending;assert.equal(skips,1);
});
test('V3.0 : politique de sécurité et mise à jour présentes dans les ressources locales',()=>{
 const html=read('index.html');assert.match(html,/Content-Security-Policy/);assert.match(html,/connect-src 'self' https:\/\/api\.chess\.com/);assert.match(html,/object-src 'none'/);assert.match(html,/id="updateApply"/);assert.match(source,/controllerchange/);assert.match(source,/storage\.persist/);
});
test('V3.0 : catalogue de maîtres épuisé, rejeu sans réinitialiser la progression',()=>{
 const state=C.defaults();for(let i=0;i<data.PUZ.length;i++)state.pzDone['b'+i]=true;
 const before=JSON.stringify(state.pzDone),elo=state.pzElo;
 const ctx=vm.createContext({C,S:state,PUZ:data.PUZ,LDB:[],pz:{src:'base',th:'master'}});
 vm.runInContext(source.slice(source.indexOf('function pzPick()'),source.indexOf('async function pzNext('))+source.slice(source.indexOf('function pzResult('),source.indexOf('\n}',source.indexOf('function pzResult('))+2),ctx);
 const p=ctx.pzPick();assert.equal(p.replay,true);assert.ok(state.pzDone[p.key]);ctx.pz.p=p;
 assert.equal(ctx.pzResult(true),0);assert.equal(state.pzElo,elo);assert.equal(JSON.stringify(state.pzDone),before);
});
test('V5.4 : navigation mobile groupée, écran progression indépendant et accès à dix écrans',()=>{
 const html=read('index.html'), nav=html.match(/<nav class="tabs"[\s\S]*?<\/nav>/)[0];
 assert.deepEqual([...nav.matchAll(/data-v="([^"]+)"/g)].map(x=>x[1]),['home','train','coach','progress','account']);
 const home=html.slice(html.indexOf('<section id="v-home"'),html.indexOf('<section id="v-progress"'));
 const progress=html.slice(html.indexOf('<section id="v-progress"'),html.indexOf('<section id="v-train"'));
 for(const id of ['weekPanel','homeStart','homeProgress','tiles','coachAction','academyHomeGo','trainingHomeGo'])assert.match(home,new RegExp('id="'+id+'"'));
 for(const id of ['insWeak','insDiagnostic','insProg','insGames','insOpen','rewardQuests','rewardBadges']){assert.match(progress,new RegExp('id="'+id+'"'));assert.doesNotMatch(home,new RegExp('id="'+id+'"'));}
 assert.match(source,/if \(v === 'home'\|\|v==='progress'\) \{\s*if \(!sameView \|\| dashboardDay !== todayKey\(\)\) renderHome\(\)/);
 assert.match(source,/homeStart'\)\.onclick=\(\)=>navigate\(next\?next\[0\]:'progress'\)/);
 for(const id of ['open','academy','puz','end'])assert.match(html,new RegExp('id="v-'+id+'"[^>]*>\\s*<nav class="section-nav"'));
 assert.match(read('interface.css'),/grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
});
test('V3.1 : filtres repliables indépendants du jeu, cinq échiquiers et commandes conservés',()=>{
 const html=read('index.html'),pz=html.slice(html.indexOf('id="v-puz"'),html.indexOf('id="v-end"'));
 const filters=pz.match(/<details class="card exercise-filters"[\s\S]*?<\/details>/)[0];
 assert.match(filters,/id="pzMode"/);assert.match(filters,/id="pzThemes"/);assert.match(filters,/id="pzPersonal"/);assert.doesNotMatch(filters,/id="pzBoard"/);
 assert.ok(pz.indexOf('id="pzBoard"')>pz.indexOf('</details>'));
 assert.match(html,/<details class="card op-library" id="opLibrary" open>/);
 for(const id of ['op','pz','eg','ana','ac']){assert.match(html,new RegExp('data-board-view="'+id+'"'));assert.match(html,new RegExp('id="'+id+'Board"'));}
 assert.match(source,/requestFullscreen\(\)/);assert.match(source,/fullscreenchange/);assert.match(source,/if\(view!==v\)\s*\{\s*releaseBoards\(\);\s*resetBoardSize\(\);\s*\}/);
});
test('V3.1 : réglages, clavier et taille du texte accessibles sans changement de schéma',()=>{
 const css=read('interface.css');
 assert.match(css,/:root\.large-text\{font-size:19px\}/);
 assert.match(css,/:focus-visible/);assert.match(css,/prefers-reduced-motion/);
 assert.match(source,/<button type="button" class="pv"/);assert.match(source,/<button type="button" data-i=/);
 assert.match(source,/capture possible/);assert.match(source,/trait aux/);
 for(const s of ['Apparence et lisibilité','Profil et objectifs','Échiquier et commandes','Sauvegarde et installation','Réinitialisation'])assert.ok(source.includes(s));
 assert.equal(C.validPref({largeText:true,contrast:true}).largeText,true);
 const ids=[...read('index.html').matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);
});
test('V3.1 : contraste de la palette texte et boutons dans les deux thèmes',()=>{
 const l=hex=>{const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b;};
 const contrast=(a,b)=>(Math.max(l(a),l(b))+.05)/(Math.min(l(a),l(b))+.05);
 for(const [a,b] of [['#182b24','#fffefa'],['#4a6257','#f4f3ed'],['#ffffff','#255c42'],['#f0f5ef','#1c2b25'],['#b8c9bd','#111d19'],['#13271c','#b6dfa9'],['#d4e5d7','#17372b'],['#78500a','#fffefa'],['#f3cc81','#1c2b25']])assert.ok(contrast(a,b)>=4.5,a+' on '+b);
});

test('V3.2 : trophées permanents, uniques, améliorables et compatibles avec les sauvegardes',()=>{
 const s=C.defaults();const xp=s.rewards.total;
 assert.equal(C.unlockTrophy(s,'opening','x','Variante',1),false);
 assert.equal(C.unlockTrophy(s,'opening','x','Variante',2,null),true);
 assert.equal(C.unlockTrophy(s,'opening','x','Variante',2),false);
 s.rep.x={b:0,due:0};assert.equal(C.trophyFor(s,'opening','x').rank,2);
 assert.equal(C.unlockTrophy(s,'lesson','centre','Centre',1,100),true);
 assert.equal(C.unlockTrophy(s,'lesson','centre','Centre',2,200),true);
 assert.equal(C.unlockTrophy(s,'lesson','centre','Centre',1,300),false);
 assert.equal(C.unlockTrophy(s,'final','x','Finale',1),true);
 assert.equal(C.trophySummary(s).items.length,3);assert.equal(C.trophySummary(s).gold,2);assert.equal(s.rewards.total,xp);
 const b={app:'coach-echecs',v:2,profile:null,state:s,pref:C.prefDefaults(),games:[]};
 assert.deepEqual(C.validateBackup(b,Chess).state.trophies,s.trophies);
 const old=structuredClone(b);delete old.state.trophies;assert.deepEqual(C.validateBackup(old,Chess).state.trophies,{});
 const bad=structuredClone(b);Object.values(bad.state.trophies)[0].rank=3;assert.throws(()=>C.validateBackup(bad,Chess),/trophées/);
});
test('V3.2 : catalogue par niveau, thème, recherche accent-insensible et avancement',()=>{
 const flat=groups=>groups.flatMap(g=>g.groups.flatMap(c=>c.lessons));
 assert.equal(flat(A.catalog()).length,103);
 assert.equal(flat(A.catalog({}, {level:2})).length,35);
 assert.ok(flat(A.catalog({}, {category:'end'})).every(l=>l.category==='end'));
 assert.ok(flat(A.catalog({}, {query:'echec'})).length>0);
 const p={centre:{best:3,attempts:1},roque:{best:1,attempts:1}};
 assert.deepEqual(flat(A.catalog(p,{status:'done'})).map(l=>l.id),['centre']);
 assert.deepEqual(flat(A.catalog(p,{status:'review'})).map(l=>l.id),['roque']);
 assert.equal(flat(A.catalog(p,{status:'new'})).length,101);
});

test('V3.3 : classification fidèle au moteur, théorie limitée au catalogue et non-évalué',()=>{
 const b=C.openingPrefixes({w_e4:{lines:[['A','e4 e5 Nf3'],['B','e4 c5']]},my_w:{lines:[['Personnel','a3 a6']]}});
 assert.ok(b.has('e4'));assert.ok(b.has('e4 e5'));assert.ok(b.has('e4 c5'));assert.ok(!b.has('a3'));assert.ok(!b.has('e5'));assert.ok(!b.has('e4 e5 Nc3'));
 for(const k of ['best','ok','inacc','mistake','blunder'])assert.equal(C.moveBadgeKind({k}),k);
 assert.equal(C.moveBadgeKind({k:'unknown'}),'unknown');assert.equal(C.moveBadgeKind(null,true),'book');
 assert.equal(C.moveBadgeKind({k:'blunder'},true),'blunder');assert.equal(C.moveBadgeKind({k:'best'},true),'book');assert.equal(C.moveBadgeKind(null,false,true),'mate');
 assert.match(read('interface.css'),/\.sq \.move-quality\{[^}]*top:1px;right:1px/);assert.match(read('index.html'),/id="anaMoveQuality" role="status"/);
});

test('V3.4 : diagnostic de mat en un et réponse légale du moteur, sans prétendre une ligne forcée',()=>{
 const c=new Chess();c.move('f3');c.move('e5');
 const d=C.coachMoveFacts(Chess,c.fen(),'g2g4','e2e4','d8h4','op');
 assert.equal(d.topic,'mate');assert.equal(d.lesson,'mat');assert.match(d.threats.join(' '),/Dh4#/);assert.equal(d.response.san,'Qh4#');assert.match(d.response.facts.join(' '),/mat/);
 assert.equal(C.coachMoveFacts(Chess,c.fen(),'a1a8','e2e4'),null);
 const invalid=C.coachMoveFacts(Chess,c.fen(),'g2g4','a1a8','a8a1','op');assert.equal(invalid.best,null);assert.equal(invalid.response,null);
});
test('V3.4 : capture légale sans recapture immédiate, leçon liée, habitudes dédupliquées',()=>{
 const f='4k3/8/8/3r4/8/8/3Q4/4K3 w - - 0 1';
 const d=C.coachMoveFacts(Chess,f,'d2d3','d2d5','d5d3','mid');
 assert.equal(d.topic,'material');assert.equal(d.lesson,'prise');assert.match(d.threats.join(' '),/Txd3.*dame.*sans recapture/);assert.equal(d.best,'Qxd5');
 const p=(played,src='ta partie contre Bob')=>({fen:f,src,coachPhase:'mid',coachEvidence:{played,best:'d2d5'}});
 const h=C.coachHabits(Chess,[p('d2d3'),p('d2d3'),p('d2d4'),p('d2d1','Correction de revue')]);assert.equal(h.sample,2);assert.equal(h.patterns[0].n,2);assert.equal(h.patterns[0].id,'material');
 assert.equal(C.coachHabits(Chess,[p('d2d3')]).patterns.length,0);
});
test('V3.4 : priorités limitées aux erreurs évaluées et au camp sélectionné',()=>{
 const R={mvs:[{color:'w',san:'a3'},{color:'b',san:'a6'},{color:'w',san:'b3'},{color:'b',san:'b6'}],coach:[{k:'inacc',loss:8,phase:'op'},{k:'blunder',loss:38,phase:'op'},{k:'mistake',loss:18,phase:'mid'},{k:'unknown',loss:null,phase:'mid'}]};
 assert.deepEqual(C.coachReviewFocus(R).map(x=>x.i),[1,2,0]);assert.deepEqual(C.coachReviewFocus(R,'w').map(x=>x.i),[2,0]);assert.deepEqual(C.coachReviewFocus(R,'b').map(x=>x.i),[1]);
});

test('Ouvertures V3.5 : fiches complètes pour les 84 variantes et dix répertoires',()=>{
 for(const [key,r] of Object.entries(data.REP)){const g=data.OPENING_GUIDES[key];assert.ok(g.goal&&g.risk);assert.equal(g.plans.length,r.lines.length);assert.ok(g.plans.every(x=>x.length>35));}
});
test('Ouvertures V3.5 : progression et examens indépendants, filtres et sauvegarde héritée',()=>{
 const r=data.REP.w_e4,key='w_e4:'+r.lines[0][1],other='w_e4:'+r.lines[1][1],p={[key]:{b:5,due:0},[other]:{b:0,due:0,examAt:1000}};
 assert.deepEqual(C.openingMastery(r.lines,'w_e4',p),{total:17,mastered:1,examined:1,percent:6});
 assert.equal(C.openingSearch(data.REP,'w','w_e4','current','examined','',p,2000).length,1);
 assert.equal(C.openingSearch(data.REP,'w','w_e4','current','examtodo','',p,2000).length,16);
 const b={app:'coach-echecs',v:2,profile:null,state:{...C.defaults(),rep:p},games:[]};
 assert.equal(C.validateBackup(b,Chess).state.rep[other].examAt,1000);
 assert.throws(()=>C.validateBackup({...b,state:{...b.state,rep:{[other]:{b:0,due:0,examAt:'oui'}}}},Chess));
});

test('Ouvertures V3.5 : quatre exemples de pièges légaux dont trois mats',()=>{
 const traps=Object.values(data.OPENING_TRAPS);assert.equal(traps.length,4);
 for(const t of traps){const c=new Chess();for(const m of t.moves.split(' '))assert.ok(c.move(m),t.name+' '+m);if(t.moves.endsWith('#'))assert.ok(c.in_checkmate(),t.name);}
});

test('V3.6 : sept rangs pédagogiques, échelons et XP existants inchangés',()=>{
 const thresholds=[0,400,900,1900,3400,4900,7400],r=thresholds.map(C.trainingRank);
 assert.equal(new Set(r.map(x=>x.name)).size,7);assert.equal(r[0].name,'Apprenti');assert.equal(r[0].next.xp,400);assert.equal(C.trainingRank(399).next.xp,1);assert.equal(r[6].next,null);assert.equal(C.trainingRank(7399).next.xp,1);assert.equal(C.trainingRank(500).level,6);
});
test('V3.6 : missions indépendantes, une distinction par période, semaine du lundi et pas de perte après interruption',()=>{
 const s=C.defaults(),d=new Date(2026,11,19,12),sun=new Date(2026,11,20,12),mon=new Date(2026,11,21,12);
 const credit=(kind,n,now)=>{for(let i=0;i<n;i++)C.recordReward(s,kind,kind+i,true,now);};
 credit('pz',10,d);credit('ln',3,d);credit('eg',2,d);credit('an',2,d);
 const before=s.rewards.total,first=C.advanceAchievements(s,d);assert.equal(first.next.day.count,1);assert.equal(first.next.week.count,1);
 assert.ok(first.events.includes('Mission du jour réussie'));assert.ok(first.events.includes('Mission de la semaine réussie'));assert.ok(Object.hasOwn(first.next.earned,'day1'));
 assert.equal(s.achievements.day.count,0);s.achievements=first.next;
 assert.deepEqual(C.advanceAchievements(s,d).events,[]);assert.equal(s.rewards.total,before);
 credit('pz',3,sun);credit('ln',1,sun);s.achievements=C.advanceAchievements(s,sun).next;assert.equal(s.achievements.day.count,2);assert.equal(s.achievements.week.count,1);
 assert.equal(C.advanceAchievements(s,d).next.day.count,2);
 const a=C.achievementSummary(s,mon);assert.equal(a.missions.day.n,0);assert.equal(a.missions.week.n,0);assert.equal(a.missions.day.stamps,2);
 assert.equal(a.missions.week.claimed,false);assert.equal(a.badges.length,31);assert.equal(new Set(a.badges.map(b=>b.rarity)).size,4);
 // Record remains after a new week, without inventing XP or penalizing inactivity.
 assert.equal(C.advanceAchievements(s,mon).next.week.count,1);
});
test('V3.6 : badges de maîtrise et examen sur variantes distinctes, permanence et migration',()=>{
 const s=C.defaults(),now=new Date(2026,11,19,12);s.rep.x={b:5,due:0,examAt:now.getTime()};
 C.unlockTrophy(s,'opening','x','Exemple',2,null);
 s.achievements=C.advanceAchievements(s,now).next;
 assert.ok(Object.hasOwn(s.achievements.earned,'exam1'));assert.ok(Object.hasOwn(s.achievements.earned,'master1'));
 assert.equal(C.achievementSummary(s,now).badges.find(b=>b.id==='exam5').n,1);
 s.rep.x.examAt+=1000;assert.equal(C.achievementSummary(s,now).badges.find(b=>b.id==='exam5').n,1);
 delete s.rep.x;assert.ok(C.advanceAchievements(s,now).next.earned.exam1);
 assert.equal(s.rewards.total,0);
 const b={app:'coach-echecs',v:2,profile:null,state:s,pref:C.prefDefaults(),games:[]};
 assert.deepEqual(C.validateBackup(JSON.parse(JSON.stringify(b)),Chess).state.achievements,s.achievements);
 const old=structuredClone(b);delete old.state.achievements;assert.deepEqual(C.validateBackup(old,Chess).state.achievements,C.achievementDefaults());
 for(const bad of [{...s.achievements,earned:{invented:1}},{...s.achievements,day:{count:1,last:null}},{...s.achievements,week:{count:1,last:'2026-02-31'}}]){
  assert.throws(()=>C.validateBackup({...b,state:{...s,achievements:bad}},Chess),/badge/);
 }
});
test('V3.6 : notifications accessibles et animation désactivable',()=>{
 assert.match(read('index.html'),/id="achievementNotice" role="status" aria-live="polite"/);
 assert.match(source,/PREF\.anim&&!window\.matchMedia\?\.\('\(prefers-reduced-motion: reduce\)'\)\.matches/);
 assert.match(read('interface.css'),/@media\(prefers-reduced-motion:reduce\)\{\.achievement-notice\.celebrate\{animation:none/);
 assert.match(read('index.html'),/id="badgeFilter"/);
});

test('Académie · les acquis des 36 premiers cours restent rattachés aux mêmes identifiants',()=>{
 const ids='centre developpement roque promotion mat fourchette clouage prise colonne opposition pion-passe chaine tour-regles fou-regles cavalier-regles dame-regles roi-regles capture-pion en-passant parer-echecs double-attaque enfilade decouverte couloir interposition capture-echec developper-fou recapture roi-actif pion-protege tour-derriere avant-poste rupture echanger-dames tour-septieme pion-exterieur'.split(' ');
 const old=Object.fromEntries(ids.map(id=>[id,{best:3,attempts:1,at:1}]));
 const restored=C.validateBackup({app:'coach-echecs',v:2,profile:null,state:{...C.defaults(),academy:old},pref:C.prefDefaults(),games:[]},Chess);
 assert.deepEqual(restored.state.academy,old);
 const done=A.catalog(old,{status:'done'}).flatMap(g=>g.groups.flatMap(c=>c.lessons.map(l=>l.id)));
 assert.deepEqual(done.sort(),ids.sort());
 assert.ok(A.learningPath(old).every(l=>!old[l.id]));
});
test('V3.7 : parcours personnalisable, exclut les compétences validées et respecte les filtres',()=>{
 const path=A.learningPath({},1516,{});assert.equal(path.length,6);assert.equal(path[0].level,3);
 const p=A.learningPath({},1516,{priority:'mid'},{level:'1',category:'rules'});
 assert.equal(p.length,6);assert.ok(p.every(l=>l.level===1&&l.category==='rules'));
 assert.ok(A.learningPath({[p[0].id]:{best:3}},1516,{},{level:'1',category:'rules'}).every(l=>l.id!==p[0].id));
 assert.equal(A.learningPath(Object.fromEntries(A.lessons.map(l=>[l.id,{best:3}]))).length,0);
 assert.equal(A.learningPath({},null,{},{level:'1',category:'strategy'}).length,0);
});
test('V3.7 : les examens tournent, couvrent dix leçons et valident les coups et les QCM',()=>{
 for(const level of [1,2,3])for(let n=0;n<8;n++){const q=A.examQuestions(level,n);assert.equal(q.length,10);assert.equal(new Set(q.map(x=>x.id)).size,10);assert.equal(q.filter(x=>x.kind==='board').length,5);
 for(const [i,x] of q.entries()){const l=A.lessons.find(l=>l.id===x.id);assert.equal(l.level,level);
 if(x.kind==='board')assert.ok(x.task.answers.every(u=>A.evaluate(Chess,x.task,u)));else {
  const expected=(n+i)%3===1?l.application:l.quiz;
  assert.equal(x.quiz.prompt,expected.prompt);
  assert.equal(x.quiz.explanation,expected.explanation);
  assert.deepEqual([...x.quiz.choices].sort(),[...expected.choices].sort());
  assert.equal(x.quiz.choices[x.quiz.correct],expected.choices[expected.correct]);
 }}}
 assert.notDeepEqual(A.examQuestions(1,0).map(x=>x.id),A.examQuestions(1,1).map(x=>x.id));
 assert.deepEqual(A.examQuestions(4),[]);
});
test('V3.7 : score maximal des examens et parcours sauvegardés sans XP ni altération des leçons',()=>{
 const s=C.defaults();C.recordLesson(s,'centre',3,1000);assert.equal(C.recordAcademyExam(s,1,8,2000),true);assert.equal(C.recordAcademyExam(s,1,3,3000),true);assert.deepEqual(s.academyExams[1],{best:8,attempts:2,at:3000});assert.equal(C.recordAcademyExam(s,4,10),false);assert.equal(C.recordAcademyExam(s,1,11),false);
 s.academyPath={level:'2',category:'tactics'};assert.equal(s.rewards.total,0);assert.equal(s.academy.centre.best,3);
 const b={app:'coach-echecs',v:2,profile:null,state:s,pref:C.prefDefaults(),games:[]};
 const restored=C.validateBackup(structuredClone(b),Chess).state;assert.deepEqual(restored.academyExams,s.academyExams);assert.deepEqual(restored.academyPath,s.academyPath);
 const old=structuredClone(b);delete old.state.academyExams;delete old.state.academyPath;assert.deepEqual(C.validateBackup(old,Chess).state.academyExams,{});
 assert.throws(()=>C.validateBackup({...b,state:{...s,academyExams:{1:{best:11,attempts:1,at:1}}}},Chess),/examens/);
 assert.throws(()=>C.validateBackup({...b,state:{...s,academyPath:{level:'9',category:'all'}}},Chess),/parcours/);
});

test('V3.8 : migration des anciens réglages, choix sûrs et restauration',()=>{
 const old={board:'sauge',theme:'dark',sound:false,largeText:true},next=C.validPref(old);
 assert.equal(next.board,'sauge');assert.equal(next.theme,'dark');assert.equal(next.sound,false);assert.equal(next.largeText,true);
 assert.equal(next.accent,'forest');assert.equal(next.pieces,'classic');assert.equal(next.dashboard,'balanced');assert.equal(next.statsPeriod,'30');
 const b=C.asBackup({profile:null,state:C.defaults(),pref:old,games:[]});assert.deepEqual(C.validateBackup(b,Chess).pref,next);
 const chosen={...next,accent:'plum',pieces:'geometry',board:'graphite',dashboard:'coach',statsPeriod:'90'};
 assert.deepEqual(C.validateBackup({...b,pref:chosen},Chess).pref,chosen);
 for(const [k,v] of [['accent','bad'],['pieces','<svg>'],['dashboard',{}],['statsPeriod',900]]){
  assert.equal(C.validPref({...chosen,[k]:v})[k],C.prefDefaults()[k]);
  assert.throws(()=>C.validateBackup({...b,pref:{...chosen,[k]:v}},Chess),/préférences/);
 }
 for(const board of ['ocean','lavande','sable','graphite'])assert.equal(C.validPref({board}).board,board);
});
test('V3.8 : chaque accueil conserve les quatre sections dans un ordre défini',()=>{
 const ids=['dashTraining','dashQuick','dashCoach','weekPanel'];
 for(const key of ['balanced','learning','coach','invalid'])assert.deepEqual(C.dashboardOrder(key).slice().sort(),ids.slice().sort());
 assert.equal(C.dashboardOrder('learning')[0],'dashQuick');assert.equal(C.dashboardOrder('coach')[0],'dashCoach');
});
test('V3.8 : statistiques datées, fenêtres égales, dédoublonnage des relevés, données manquantes',()=>{
 const s=C.defaults(),now=new Date(2026,11,19,12);
 const at=(d,h=12)=>+new Date(2026,11,d,h);
 s.days={'2026-12-12':{pz:3,ln:0,eg:0,an:0},'2026-12-13':{pz:1,ln:2,eg:0,an:0},'2026-12-19':{pz:1,ln:0,eg:1,an:1},'2026-12-20':{pz:90,ln:0,eg:0,an:0}};
 s.attempts=[{at:at(12),kind:'clean'},{at:at(13),kind:'clean'},{at:at(19),kind:'hint'},{at:at(20),kind:'clean'}];
 s.pzHist=[['2026-12-12',1150],['2026-12-19',1220],['2026-12-13',1200],['2026-12-19',1230],['2026-12-20',9999]];
 const x=C.personalStats(s,'7',now);assert.equal(x.start,'2026-12-13');assert.equal(x.end,'2026-12-19');assert.equal(x.activity.length,7);assert.equal(x.current.active.length,2);
 assert.equal(x.current.totals.pz,2);assert.equal(x.previous.totals.pz,3);assert.equal(x.current.cleanRate,50);assert.equal(x.current.quality,null);assert.deepEqual(x.elo,[['2026-12-13',1200],['2026-12-19',1230]]);
 const empty=C.personalStats(C.defaults(),'90',now);assert.equal(empty.activity.length,90);assert.equal(empty.current.cleanRate,null);assert.equal(empty.elo.length,0);assert.equal(empty.current.active.length,0);
 assert.equal(C.personalStats(s,'bad',now).span,30);
});
test('V3.8 : styles locaux et alternatives de lecture des graphiques',()=>{
 const css=read('interface.css'),html=read('index.html');
 for(const k of ['ocean','plum','amber'])assert.match(css,new RegExp('data-accent='+k));
 for(const k of ['tokens','geometry'])assert.match(css,new RegExp('data-pieces='+k));
 assert.match(html,/id="statsPeriod"/);assert.match(source,/Données par jour/);assert.match(source,/Relevés Elo tactique/);assert.match(source,/pieceSVG\(color\+p\)/);
});

test('V3.9 : préférence d’interface migrée, sauvegardée et strictement validée',()=>{
 const old={board:'sauge',theme:'dark',statsPeriod:'7',pieces:'tokens'};
 const p=C.validPref(old);assert.equal(p.uiMode,'simple');assert.equal(p.board,'sauge');assert.equal(p.theme,'dark');assert.equal(p.pieces,'tokens');
 const b=C.asBackup({profile:null,state:C.defaults(),pref:old,games:[]});assert.equal(C.validateBackup(b,Chess).pref.uiMode,'simple');
 assert.equal(C.validateBackup({...b,pref:{...old,uiMode:'full'}},Chess).pref.uiMode,'full');
 assert.equal(C.validPref({uiMode:'unknown'}).uiMode,'simple');assert.throws(()=>C.validateBackup({...b,pref:{uiMode:'unknown'}},Chess),/préférences/);
});
test('V3.9 : commandes essentielles et détails repliables sans identifiants dupliqués',()=>{
 const html=read('index.html'),css=read('interface.css');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);
 for(const id of ['homeStart','homeDisplay','homeImport','weekEdit','opSearch','opNext','opFilter','opMastery','opMoves','pzNext','pzGen','pzGenStop','egBack','egRestart','anaGames','anaVs','anaReview','anaReviewStop','anaReviewDepth','anaPaste','vsHistory','acSearch','acPathList','acExamList','acList','trophyList','rewardBadges','statsPeriod'])assert.ok(ids.includes(id),id);
 assert.match(html,/<details[^>]*id="weekPanel"[^>]*data-full-open/);assert.match(html,/<details[^>]*id="pzPersonalTools"[^>]*data-full-open/);
 assert.match(css,/\.ui-disclosure:not\(\[open\]\)>:not\(summary\)/);assert.match(source,/\$\('pzPersonalTools'\)\.open=true/);
});

test('V4.1 : les 103 cours conservent leurs deux positions et proposent six QCM et quatre variantes légales',()=>{
 for(const l of A.lessons){const steps=D.course(l,Chess);assert.equal(steps.length,12,l.id);assert.deepEqual(steps.slice(0,3),[{kind:'board',task:l.tasks[0]},{kind:'board',task:l.tasks[1]},{kind:'quiz',quiz:l.quiz}]);
 assert.equal(steps.filter(s=>s.kind==='quiz').length,6);assert.equal(steps.filter(s=>s.kind==='sequence').length,4);assert.equal(new Set(steps.filter(s=>s.kind==='sequence').map(s=>s.fen+' '+s.line.join(' '))).size,4);let moves=2;
 for(const s of steps){if(s.kind==='quiz'){assert.equal(s.quiz.choices.length,3);assert.equal(new Set(s.quiz.choices).size,3);assert.ok(s.quiz.choices[s.quiz.correct]);assert.ok(s.quiz.explanation);}
 if(s.kind==='sequence'){const c=new Chess(s.fen),side=c.turn();assert.ok(s.line.length>=3&&s.line.length%2===1);assert.equal(s.prompts.length,Math.ceil(s.line.length/2));for(const [i,u] of s.line.entries()){assert.ok(!c.game_over(),l.id);assert.equal(c.turn()===side,i%2===0);assert.ok(c.move(C.uciObj(u)),l.id+' '+u);}moves+=Math.ceil(s.line.length/2);}}
 assert.ok(moves>=10&&moves<=14,l.id);}
});
test('V4.0 : progression approfondie indépendante des anciens trophées et sauvegardes',()=>{
 const s=C.defaults();C.recordLesson(s,'centre',3,1000);C.unlockTrophy(s,'lesson','centre','Centre',2,1000);assert.equal(C.recordDeepLesson(s,'centre',5,2000),true);assert.equal(C.recordDeepLesson(s,'centre',3,3000),true);assert.deepEqual(s.academyDeep.centre,{best:5,attempts:2,at:3000});assert.equal(C.recordDeepLesson(s,'centre',13),false);assert.equal(C.recordDeepLesson(s,'constructor',12),false);assert.equal(s.academy.centre.best,3);assert.equal(C.trophyFor(s,'lesson','centre').rank,2);assert.ok(C.validAcademyDeep(s.academyDeep));assert.ok(!C.validAcademyDeep({centre:{best:13,attempts:1,at:1}}));
});
test('Cours · deux questions originales et quatre questions sur échiquier dont deux choix de coups',()=>{
 const written=new Set(),ids=new Set();
 for(const l of A.lessons){
  assert.ok(!ids.has(l.id));ids.add(l.id);
  const s=D.course(l,Chess),q=s.filter(x=>x.kind==='quiz');
  assert.equal(q.length,6);assert.equal(q.filter(x=>x.quiz.fen).length,4);
  const moves=q.filter(x=>x.quiz.type==='choice');
  assert.equal(moves.length,2);
  for(const [i,p] of moves.entries()){
   const t=l.transfer[i];assert.equal(p.quiz.fen,t.fen);assert.ok(p.quiz.prompt.includes(t.prompt));
   assert.equal(p.quiz.candidates.length,3);
   for(const [j,u] of p.quiz.candidates.entries()){
    assert.ok(new Chess(t.fen).move(C.uciObj(u)),l.id+' '+u);
    assert.equal(A.evaluate(Chess,t,u),j===p.quiz.correct,l.id+' '+u);
   }
  }
  for(const step of [s[2],s[11]]){
   assert.equal(step.kind,'quiz');assert.ok(!written.has(step.quiz.prompt),l.id);
   written.add(step.quiz.prompt);
  }
  assert.deepEqual(s[11].quiz,l.application);
 }
 assert.equal(ids.size,103);assert.equal(written.size,206);
});
test('V4.1 : les variantes de mat et de promotion spécifique atteignent réellement le motif',()=>{
 for(const id of ['mat','couloir','mat-tour-protegee','mat-escaliers','mat-promotion','mat-dame-face','mat-tour-ligne','end-maitrise-pat','end-mat-coordination']){
  const l=A.lessons.find(t=>t.id===id);for(const s of D.course(l,Chess).filter(x=>x.kind==='sequence')){const c=new Chess(s.fen);let m;for(const u of s.line)m=c.move(C.uciObj(u));assert.ok(c.in_checkmate(),id);if(id==='mat-promotion')assert.ok(m.promotion,id);}
 }
 for(const [id,p] of [['promotion-tour','r'],['promotion-fou','b'],['promotion-cavalier','n'],['end-promotion-choix','n']]){
  for(const s of D.course(A.lessons.find(t=>t.id===id),Chess).filter(x=>x.kind==='sequence')){const c=new Chess(s.fen),m=c.move(C.uciObj(s.line[0]));assert.equal(m.promotion,p,id);if(id==='end-promotion-choix')assert.ok(c.in_check(),id);}
 }
});
test('V4.2 : maîtrise espacée, trois positions distinctes et pas de XP/Elo artificiel',()=>{
 const s=C.defaults(),now=1000000,day=86400000;
 for(const p of ['a','b','c']){assert.equal(C.recordCoachPractice(s,p,'opening','clean',3,now).entry.clean,1);assert.equal(C.recordCoachPractice(s,p,'opening','clean',3,now+1).entry.clean,1);assert.equal(C.recordCoachPractice(s,p,'opening','clean',3,now+day).entry.clean,2);}
 assert.ok(s.coachBadges.opening);assert.equal(C.coachPracticeProfile(s,now+day).find(x=>x.id==='opening').mastered,3);assert.equal(s.pzElo,1200);assert.equal(s.rewards.total,0);
 assert.equal(C.recordCoachPractice(s,'a','material','assisted',3,now+day+1).entry.topic,'opening');assert.equal(s.coachPractice[C.coachPracticeKey('a')].clean,0);
 assert.equal(C.recordCoachPractice(s,'b','opening','partial',1,now+day+2).entry.clean,2);assert.ok(C.validCoachPractice(s.coachPractice,s.coachBadges));
 const backup={app:'coach-echecs',v:2,profile:{user:'alice',time:30,goal:'elo',target:1600},state:s,pref:C.prefDefaults(),games:[]};
 assert.ok(C.validateBackup(backup,Chess).state.coachBadges.opening);assert.throws(()=>C.validateBackup({...backup,state:{...s,coachPractice:{invalid:{}}}},Chess));
});
test('V4.2 : comparaison des coups des deux couleurs et des mats',()=>{
 assert.equal(C.comparableCoachScore({cp:50},{cp:30},'w'),true);assert.equal(C.comparableCoachScore({cp:50},{cp:20},'w'),false);
 assert.equal(C.comparableCoachScore({cp:-50},{cp:-30},'b'),true);assert.equal(C.comparableCoachScore({cp:-50},{cp:0},'b'),false);
 assert.equal(C.comparableCoachScore({mate:3},{mate:2},'w'),true);assert.equal(C.comparableCoachScore({mate:-3},{mate:-5},'b'),false);assert.equal(C.comparableCoachScore({mate:3},{cp:500},'w'),false);assert.equal(C.comparableCoachScore(null,{cp:1},'w'),null);
});
test('V4.2 : profondeur et premier coup confirmés avant comparaison moteur',()=>{
 const r={best:'e2e4',lines:[{d:15,s:{cp:25},pv:['e2e4','e7e5','e4e6']}]};
 assert.deepEqual(C.coachEngineLine(Chess,C.START,r,15).pv,['e2e4','e7e5']);assert.equal(C.coachEngineLine(Chess,C.START,r,16),null);assert.equal(C.coachEngineLine(Chess,C.START,r,15,'d2d4'),null);assert.equal(C.coachEngineLine(Chess,C.START,{...r,best:'d2d4'},15),null);
});
test('V4.2 : file personnelle dédupliquée et état de révision',()=>{
 const s=C.defaults(),p={id:'a',fen:C.START,coachEvidence:{},coachPriority:12};s.mine=[p,{...p,id:'b',fen:C.START.replace('0 1','2 3')}];
 assert.equal(C.coachPracticeQueue(s,0).length,1);assert.equal(C.coachPracticeQueue(s,0)[0].status,'new');C.recordCoachPractice(s,C.coachPositionId(p),'opening','clean',3,1000);assert.equal(C.coachPracticeQueue(s,1001)[0].status,'later');assert.equal(C.coachPracticeQueue(s,1000+86400000)[0].status,'due');
});

test('V4.3 : séance sélectionne les révisions échues, puis les erreurs personnelles, sans doublons ni révisions anticipées',()=>{
 const s=C.defaults(),now=4*86400000,base=new Chess(),mk=(move,topic,personal=false,level=2)=>{const c=new Chess();c.move(move);return {fen:c.fen(),id:move,topic,level,...(personal?{coachEvidence:{},coachPriority:8}:{})};};
 const due=mk('e4','opening'),later=mk('d4','opening'),personal=mk('Nf3','calculation',true),guided=mk('c4','material'),other=mk('b3','check');
 C.recordCoachPractice(s,C.coachPositionId(due),'opening','clean',1,now-2*86400000);
 C.recordCoachPractice(s,C.coachPositionId(later),'opening','clean',1,now);
 const pool=[guided,personal,later,due,other,{...due,fen:due.fen.replace('0 1','12 2')}];
 const session=C.coachSessionPlan(s,pool,'auto','material',2,3,now);assert.ok(C.validCoachSession(session));
 const key=p=>C.coachPracticeKey(C.coachPositionId(p));assert.equal(session.items[0].key,key(due));assert.equal(session.items[1].key,key(personal));assert.equal(session.items[2].key,key(guided));assert.ok(!session.items.some(x=>x.key===key(later)));assert.equal(new Set(session.items.map(x=>x.key)).size,3);
 assert.deepEqual(C.coachSessionPlan(s,pool,'opening','opening',2,8,now).items.map(x=>x.key),[key(due)]);
 assert.equal(C.coachSessionPlan(s,[later],'auto','opening',2,3,now),null);
});
test('V4.3 : séance validée, résultats non cumulables et historique séparé du classement',()=>{
 const s=C.defaults(),pool=[{id:'p',fen:C.START,topic:'opening'}],t=C.coachSessionPlan(s,pool,'auto','opening',2,3,1000),k=t.items[0].key;
 assert.ok(C.coachSessionResult(t,k,'skipped'));assert.equal(C.coachSessionResult(t,k,'clean'),false);
 assert.deepEqual(C.coachSessionSummary(t),{total:1,finished:1,clean:0,assisted:0,partial:0,skipped:1});s.coachSession=t;
 const backup={app:'coach-echecs',v:2,profile:{user:'alice',time:30,goal:'elo',target:1600},state:s,pref:C.prefDefaults(),games:[]};
 assert.deepEqual(C.validateBackup(backup,Chess).state.coachSession,t);
 assert.throws(()=>C.validateBackup({...backup,state:{...s,coachSession:{...t,items:[t.items[0],t.items[0]]}}},Chess));
 const old={...s};delete old.coachSession;assert.equal(C.validateBackup({...backup,state:old},Chess).state.coachSession,null);
 assert.equal(s.pzElo,1200);assert.equal(s.rewards.total,0);assert.deepEqual(s.coachPractice,{});
});

test('V4.4 : diagnostic sur un vrai mat en un, du seul camp et des coups suffisamment évalués',()=>{
 const c=new Chess();c.move('f3');c.move('e5');const before=c.fen(),m=c.move('g4');
 const R={fens:[before,c.fen()],mvs:[m],ev:[{s:{cp:0},pv:['e2e4'],depth:15,requestedDepth:15},{s:{mate:-1},pv:['d8h4'],depth:15,requestedDepth:15}]};
 const d=C.coachGameDiagnosis(Chess,R,'w','chesscom');assert.equal(d.topics.mate,1);assert.ok(C.validCoachGameDiagnosis(d,1));
 assert.equal(C.coachGameDiagnosis(Chess,R,'b').topics.mate,0);
 assert.equal(C.coachGameDiagnosis(Chess,{...R,ev:[{...R.ev[0],depth:3},R.ev[1]]},'w').topics.mate,0);
});
test('V4.4 : erreurs récurrentes sur deux parties distinctes, relecture non comptée deux fois',()=>{
 const s=C.defaults(),make=(id,n,at=1)=>({id,at,side:'w',n:10,major:n,quality:70,phases:{op:{n:10,e:n},mid:{n:0,e:0},end:{n:0,e:0}},diagnostic:{source:'chesscom',topics:{mate:n,material:0,check:0,opening:0,ending:0,calculation:0}}});
 s.coachReviews=[make('a',2),make('a',2,2)];
 assert.equal(C.coachPersonalDiagnosis(s).priority,null);
 s.coachReviews.push(make('b',1),{...make('c',1),diagnostic:undefined});delete s.coachReviews[3].diagnostic;
 const d=C.coachPersonalDiagnosis(s);assert.equal(d.games,3);assert.equal(d.detailed,2);assert.equal(d.classified,3);assert.equal(d.priority,'mate');
 const backup={app:'coach-echecs',v:2,profile:null,state:s,pref:C.prefDefaults(),games:[]};assert.equal(C.validateBackup(backup,Chess).state.coachReviews.length,4);
 s.coachReviews[0].diagnostic.topics.mate=99;assert.throws(()=>C.validateBackup(backup,Chess),/bilans/);
});
test('V4.4 : bilan hebdomadaire comparable sans gonfler les résultats par les relectures',()=>{
 const s=C.defaults(),now=new Date(2026,11,19,12),prev=new Date(2026,11,7,10),current=new Date(2026,11,14,10);
 for(let i=0;i<5;i++){C.recordCoachPractice(s,'prev-'+i,'material',i<2?'clean':'assisted',1,+prev+i);C.recordCoachPractice(s,'now-'+i,'material',i<4?'clean':'assisted',1,+current+i);}
 C.recordCoachPractice(s,'now-4','material','clean',1,+current+100);
 C.recordCoachPractice(s,'partial','material','partial',1,+current+200);
 const w=C.coachWeeklyPractice(s,now);assert.equal(w.current.n,5);assert.equal(w.current.clean,4);assert.equal(w.current.partial,1);assert.equal(w.previous.n,5);assert.equal(w.delta,40);
 assert.equal(C.coachWeeklyPractice(C.defaults(),now).delta,null);assert.ok(C.validCoachPracticeLog(s.coachPracticeLog));
 const backup={app:'coach-echecs',v:2,profile:null,state:s,pref:C.prefDefaults(),games:[]};assert.ok(C.validateBackup(backup,Chess).state.coachPracticeLog.length);
 assert.throws(()=>C.validateBackup({...backup,state:{...s,coachPracticeLog:[{key:'invalid',topic:'opening',at:1,kind:'clean'}]}},Chess));
});
test('V4.4 : prochain palier réel et objectif atteignable dans une séance personnalisée',()=>{
 const s=C.defaults(),m=C.coachMilestone({target:1700},1516,s);
 assert.equal(m.next,1600);assert.equal(m.gap,84);assert.ok(m.skills.every(x=>x.status==='measure'));
 assert.equal(C.coachMilestone({target:1500},1516,s).reached,true);assert.equal(C.coachMilestone({target:1700},null,s).gap,null);
 const p={id:'a',fen:C.START,topic:'opening'},ses=C.coachSessionPlan(s,[p],'opening','opening',2,8,1);
 assert.deepEqual(ses.goal,{topic:'opening',clean:1});assert.equal(C.validCoachSession({...ses,goal:{topic:'opening',clean:2}}),false);
 const old={...ses};delete old.goal;assert.ok(C.validCoachSession(old));
});
test('V4.4 : la revue réelle conserve le diagnostic personnel, isole les autres parties et remplace les doublons',()=>{
 const s=C.defaults(),c=new Chess();c.move('f3');c.move('e5');const before=c.fen(),m=c.move('g4');
 const R={fens:[before,c.fen()],mvs:[m],ev:[{s:{cp:0},pv:['e2e4'],depth:15,requestedDepth:15},{s:{mate:-1},pv:['d8h4'],depth:15,requestedDepth:15}]};
 const ctx=vm.createContext({C,Chess,S:s,userName:()=> 'alice',myColor:()=> 'w',URL});
 vm.runInContext(source.slice(source.indexOf('const isPersonalGame'),source.indexOf('function nonPawn')),ctx);
 const g={id:'g1',w:'Alice',b:'Bob',r:'0-1',url:'https://www.chess.com/game/live/123'};
 ctx.rememberCoach(g,R);ctx.rememberCoach(g,R);assert.equal(s.coachReviews.length,1);assert.equal(s.coachReviews[0].diagnostic.source,'chesscom');assert.equal(s.coachReviews[0].diagnostic.topics.mate,1);
 ctx.rememberCoach({...g,id:'other',w:'Charlie'},R);ctx.rememberCoach({...g,id:'unfinished',r:'*'},R);assert.equal(s.coachReviews.length,1);
});

test('V4.5 : tous les embranchements des 84 variantes sont légaux et les réponses moins rencontrées sont prioritaires',()=>{
 const state=C.defaults();
 for(const [rep,r] of Object.entries(data.REP))for(const l of r.lines){const moves=l[1].split(' ');for(let i=0;i<moves.length;i++)assert.ok(C.openingMixedBranches(Chess,r.lines,moves.slice(0,i)).some(b=>b.san===moves[i]));}
 const lines=[['A','e4 e5 Nf3'],['B','e4 c5 Nf3'],['C','e4 e5 Bc4']],p=['e4'];
 const a=C.openingMixedReply(Chess,'w_e4',lines,p,state.openingMixed,()=>0);assert.equal(a.san,'e5');
 assert.ok(C.recordOpeningMixed(state,'w_e4',true,[a.key]));const b=C.openingMixedReply(Chess,'w_e4',lines,p,state.openingMixed,()=>0);assert.equal(b.san,'c5');assert.equal(C.recordOpeningMixed(state,'w_e4',false,[b.key]),true);
 assert.deepEqual(state.openingMixed.stats.w_e4,{attempts:2,clean:1,assisted:1});assert.deepEqual(state.rep,{});assert.equal(state.pzElo,1200);assert.equal(state.rewards.total,0);
 const backup={app:'coach-echecs',v:2,profile:null,state,pref:C.prefDefaults(),games:[]};assert.ok(C.validateBackup(backup,Chess).state.openingMixed.stats.w_e4);
 assert.throws(()=>C.validateBackup({...backup,state:{...state,openingMixed:{stats:{},branches:{bad:1}}}},Chess));
 const old={...state};delete old.openingMixed;assert.deepEqual(C.validateBackup({...backup,state:old},Chess).state.openingMixed,{stats:{},branches:{}});
});
test('V4.5 : explications des coups, pions centraux, colonnes et pièces sur la rangée initiale',()=>{
 assert.match(C.openingMoveLesson(Chess,C.START,'e4').text,/centrale/);assert.match(C.openingMoveLesson(Chess,C.START,'Nf3').text,/développe/);
 assert.equal(C.openingMoveLesson(Chess,C.START,'e5'),null);
 const c=new Chess();for(const m of ['e4','e5','Nf3','Nc6','Bc4','Nf6','O-O'])assert.ok(c.move(m));
 const t=C.openingTransition(Chess,c.fen(),'w');assert.deepEqual(t.centres,['e4']);assert.equal(t.king,'g1');assert.ok(t.back.includes('b1'));assert.ok(!t.back.includes('g1'));
 const end=C.openingTransition(Chess,'4k3/8/8/3P4/3P4/8/8/4K3 w - - 0 1','w');assert.deepEqual(end.doubled,['d']);assert.equal(end.open.length,7);
});
test('V4.5 : répertoire choisi par style ou premier choix réellement observé',()=>{
 const games=[{side:'w',moves:['d4','Nf6','c4','e6']},{side:'b',moves:['e4','c5','Nf3','d6']},{side:'b',moves:['d4','Nf6','c4','g6']}];
 const plan=C.openingStylePlan(data.REP,'auto',games,1516);assert.equal(plan.find(x=>x.group==='w').rep,'w_d4');assert.equal(plan.find(x=>x.group==='be4').rep,'b_sic');assert.equal(plan.length,3);
 const solid=C.openingStylePlan(data.REP,'solid',games,1516);assert.equal(solid.find(x=>x.group==='be4').rep,'b_caro');assert.ok(solid.every(x=>data.REP[x.rep]));
 assert.equal(C.openingStylePlan(data.REP,'active',[],1000).find(x=>x.group==='be4').rep,'b_sic');
});


test('V4.6 : douze positions distinctes, les réponses et le déroulement sont légaux ; les sacrifices aboutissent au mat',()=>{
 assert.equal(ST.positions.length,12);assert.equal(new Set(ST.positions.map(p=>p.id)).size,12);assert.equal(new Set(ST.positions.map(p=>p.fen)).size,12);
 for(const theme of Object.keys(ST.themes))assert.deepEqual(ST.positions.filter(p=>p.theme===theme).map(p=>p.level),[1,2,3]);
 for(const p of ST.positions){
  assert.ok(C.safeFen(Chess,p.fen),p.id);assert.ok(C.legalLine(Chess,p.fen,p.line,true),p.id);
  assert.equal(p.goals.length,Math.ceil(p.line.length/2));assert.equal(p.feedback.length,p.goals.length);assert.equal(p.choices.length,3);assert.ok(p.correct>=0&&p.correct<3);
  const c=new Chess(p.fen);for(const u of p.line)assert.ok(c.move(C.uciObj(u)));
  if(p.mate){assert.ok(c.in_checkmate(),p.id);assert.ok(puzzles.some(x=>{const z=new Chess(x[0]);z.move(C.uciObj(x[1]));return z.fen()===p.fen&&x[2]===p.line.join(' ');}));}
 }
 assert.match(read('sw.js'),/'strategy.js'/);assert.match(read('index.html'),/src="strategy.js"/);
});
test('V4.6 : les exercices progressent à la date de révision, sans XP ni Elo ; les sauvegardes anciennes migrent',()=>{
 const state=C.defaults(),now=Date.now();assert.ok(C.recordStrategy(state,'attack-1',true,now));const due=state.strategy['attack-1'].due;assert.equal(state.strategy['attack-1'].box,1);
 assert.ok(C.recordStrategy(state,'attack-1',true,now+1));assert.equal(state.strategy['attack-1'].box,1);assert.equal(state.strategy['attack-1'].due,due);
 assert.ok(C.recordStrategy(state,'attack-1',true,due));assert.equal(state.strategy['attack-1'].box,2);
 assert.ok(C.recordStrategy(state,'attack-1',false,due+1));assert.equal(state.strategy['attack-1'].box,0);assert.equal(state.pzElo,1200);assert.equal(state.rewards.total,0);
 assert.equal(C.recordStrategy(state,'__proto__',true,now),false);assert.equal(C.validStrategy(state.strategy),true);assert.equal(C.validStrategy({'attack-1':{attempts:1,clean:3,box:3,due:2,last:1}}),false);
 const old=C.defaults();delete old.strategy;const backup={app:'coach-echecs',v:2,profile:null,state:old,games:[]};assert.deepEqual(C.validateBackup(backup,Chess).state.strategy,{});
 assert.throws(()=>C.validateBackup({...backup,state:{...old,strategy:{'attack-1':{attempts:1,clean:2,box:2,due:2,last:1}}}},Chess));
});
test('V4.6 : recommande une difficulté adaptée, respecte le thème et donne priorité aux révisions dues',()=>{
 const s=C.defaults(),now=Date.now();assert.equal(C.strategyPick(ST.positions,s.strategy,'pawns',3,null,now).id,'pawns-3');
 C.recordStrategy(s,'pawns-1',false,now-3600000);
 assert.equal(C.strategyPick(ST.positions,s.strategy,'pawns',3,null,now).id,'pawns-1');assert.notEqual(C.strategyPick(ST.positions,s.strategy,'pawns',3,'pawns-1',now).id,'pawns-1');
 assert.equal(C.strategyPick(ST.positions,s.strategy,'defence',2,null,now).id,'defence-2');
});


test('V4.7 : douze nouvelles finales valides, deux questions par position, examens réfléchis et 19 classiques conservées',()=>{
 assert.equal(EF.lessons.length,12);assert.equal(new Set(EF.lessons.map(p=>p.fen)).size,12);assert.equal(data.EG.length,19);
 for(let level=1;level<=3;level++){
  const group=EF.lessons.filter(p=>p.level===level),mirror=C.finalExamPlan(EF.lessons,level);assert.equal(group.length,4);assert.equal(mirror.length,4);assert.equal(group.filter(p=>p.goal==='mate').length,3);assert.equal(group.filter(p=>p.goal==='draw').length,1);
  for(let i=0;i<4;i++){const p=group[i],m=mirror[i];assert.ok(C.safeFen(Chess,p.fen));assert.ok(!C.trainingOutcome(new Chess(p.fen)));assert.ok(C.safeFen(Chess,m.fen));assert.notEqual(m.fen,p.fen);assert.equal(C.finalExamPlan([m],level)[0].fen,p.fen);assert.equal(p.quiz.length,2);for(const q of p.quiz){assert.equal(q.choices.length,3);assert.ok(q.correct>=0&&q.correct<3);}}
 }
 assert.match(read('sw.js'),/'finals.js'/);assert.match(read('index.html'),/src="finals.js"/);
});
test('V4.7 : la défense doit tenir la réponse adverse et la promotion ne valide pas un objectif de mat',()=>{
 const c=new Chess('8/8/8/4k3/8/8/8/R3K3 w - - 0 1');c.move('Ra2');assert.equal(C.finalObjective(c,'draw','w',10,10),null);c.move('Kd4');assert.deepEqual(C.finalObjective(c,'draw','w',10,10),{ok:true,reason:'held'});
 const p=new Chess('8/4P3/4K3/8/8/8/7k/8 w - - 0 1'),m=p.move('e8=Q');assert.equal(C.finalObjective(p,'mate','w',1,0,m),null);assert.deepEqual(C.finalObjective(p,'promote','w',1,0,m),{ok:true,reason:'promotion'});
 const mat=new Chess('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1');assert.deepEqual(C.finalObjective(mat,'draw','b',10,10),{ok:false,reason:'mate'});
});
test('V4.7 : sauvegarde, migration et score maximal indépendant des XP et anciens trophées',()=>{
 const s=C.defaults();assert.ok(C.recordFinalLesson(s,'fin-1-mate',true,true));assert.ok(C.recordFinalLesson(s,'fin-1-mate',false,false));assert.equal(s.finalCourse.lessons['fin-1-mate'].wins,1);assert.equal(s.finalCourse.lessons['fin-1-mate'].clean,1);
 assert.ok(C.recordFinalExam(s,1,4));assert.ok(C.recordFinalExam(s,1,2));assert.equal(s.finalCourse.exams[1].best,4);assert.equal(C.recordFinalExam(s,1,5),false);assert.equal(C.recordFinalLesson(s,'__proto__',true,true),false);assert.equal(C.recordFinalLesson(s,'fin-1-mate',false,true),false);
 assert.equal(s.rewards.total,0);assert.equal(s.pzElo,1200);assert.deepEqual(s.egDone,{});assert.ok(C.validFinalCourse(s.finalCourse));
 const old=C.defaults();delete old.finalCourse;const backup={app:'coach-echecs',v:2,profile:null,state:old,games:[]};assert.deepEqual(C.validateBackup(backup,Chess).state.finalCourse,{lessons:{},exams:{}});
 assert.throws(()=>C.validateBackup({...backup,state:{...old,finalCourse:{lessons:{},exams:{1:{attempts:1,best:5,at:1}}}}},Chess));
});

test('V4.8 : sélection adaptative, erreurs anciennes et nouvelles, combinaisons et absence de doublons',()=>{
 const s=C.defaults(),now=1e9,p=(key,rating,th,moves=1)=>({key,rating,th:[th],moves:Array(moves).fill('a2a3')});
 s.th={fork:{n:12,ok:2},mat:{n:10,ok:9}};assert.deepEqual(C.tacticalWeak(s),['fork']);
 const pool=[p('L1',1200,'mat'),p('L2',1250,'fork'),p('L3',1800,'fork',5),p('L4',1500,'mat',5)];
 assert.equal(C.tacticalPick(pool,s,'mix',1200,[],now,()=>0).key,'L2');
 s.pzReview.L1={box:0,due:now};assert.equal(C.tacticalPick(pool,s,'mix',1200,[],now,()=>0).key,'L1');
 assert.equal(C.tacticalPick(pool,s,'review',1200,['L1'],now),null);
 assert.equal(C.tacticalPick(pool,s,'combo',1200,[],now,()=>0).key,'L4');
 assert.ok(C.recordTactical(s,pool[0],'clean',now));assert.equal(C.tacticalDue(s,'L1',now),false);
 assert.ok(C.recordTactical(s,pool[0],'timeout',now+1));assert.equal(C.tacticalDue(s,'L1',now+3600000),true);
 assert.equal(C.tacticalTarget(1200,'clean'),1280);assert.equal(C.tacticalTarget(1200,'skip'),1100);
 assert.equal(C.tacticalTarget(600,'timeout'),600);assert.equal(C.tacticalTarget(3000,'clean'),3000);
});
test('V4.8 : sauvegardes compatibles, statistiques distinctes et valeurs invalides rejetées',()=>{
 const s=C.defaults(),p={key:'L1',th:['fork','fork','__proto__']};assert.ok(C.recordTactical(s,p,'assisted',1000));assert.equal(s.tactical.themes.fork.n,1);
 assert.ok(C.recordTactical(s,p,'clean',2000));assert.equal(s.tactical.themes.fork.clean,1);assert.equal(s.pzElo,1200);assert.deepEqual(s.pzDone,{});assert.equal(s.rewards.total,0);
 assert.ok(C.recordTacticalSession(s,'mix',4));assert.ok(C.recordTacticalSession(s,'mix',2));assert.equal(s.tactical.sessions.mix.best,4);
 assert.equal(C.recordTactical(s,{key:'__proto__'},'clean'),false);assert.equal(C.recordTacticalSession(s,'mix',6),false);
 const b={app:'coach-echecs',v:2,profile:null,state:s,games:[]};assert.deepEqual(C.validateBackup(b,Chess).state.tactical,s.tactical);
 const older=C.defaults();delete older.tactical;assert.deepEqual(C.validateBackup({...b,state:older},Chess).state.tactical,C.tacticalDefaults());
 const bad=structuredClone(s);bad.tactical.items.L1.clean=99;assert.throws(()=>C.validateBackup({...b,state:bad},Chess));
});

test('V4.9 : arbre légal complet, révisions et examens de positions distinctes pour tous les répertoires',()=>{
 for(const [rep,r] of Object.entries(data.REP)){
  const nodes=C.openingLabNodes(Chess,rep,r),s=C.defaults();
  assert.ok(nodes.length);assert.equal(new Set(nodes.map(x=>x.key)).size,nodes.length);
  for(const node of nodes){const pos=C.openingPosition(Chess,node.prefix,node.prefix.length);assert.ok(pos);assert.equal(pos.c.turn(),node.side);
   for(const b of node.children){assert.ok(new Chess(pos.c.fen()).move(b.san));assert.ok(b.indices.every(i=>r.lines[i][1].split(' ')[node.prefix.length]===b.san));}}
  const ex=C.openingLabQueue(nodes,s,r.side,'exam',1e9,()=>.5);assert.equal(ex.length,3);assert.ok(ex.every(x=>x.side===r.side&&x.prefix.length>=2));
  assert.equal(C.openingLabQueue(nodes,s,r.side,'review',1e9).length,0);
  assert.ok(C.recordOpeningLab(s,ex[0].key,false,1000));assert.equal(C.openingLabQueue(nodes,s,r.side,'review',1000).length,0);
  assert.equal(C.openingLabQueue(nodes,s,r.side,'review',3601000)[0].key,ex[0].key);
  assert.ok(C.recordOpeningLab(s,ex[0].key,true,3601000));assert.equal(C.openingLabQueue(nodes,s,r.side,'review',3601000).length,0);
 }
});
test('V4.9 : données importées, seules les corrections documentées et positions exactes sont retenues',()=>{
 const game={id:'g-one',side:'w',moves:['e4','e5','a3'],start:C.START},c=new Chess();c.move('e4');c.move('e5');
 const p={id:'g-one:2',fen:c.fen(),moves:['g1f3'],coachPhase:'op',coachEvidence:{ply:3,played:'a2a3',best:'g1f3',before:75,after:50}};
 const rows=C.openingGameCorrections(Chess,[p],[game],'w');assert.equal(rows.length,1);assert.equal(rows[0].played,'a3');assert.equal(rows[0].best,'Nf3');
 assert.equal(C.openingGameCorrections(Chess,[{...p,fen:C.START}],[game],'w').length,0);
 assert.equal(C.openingGameCorrections(Chess,[{...p,coachEvidence:null}],[game],'w').length,0);
 assert.equal(C.openingGameCorrections(Chess,[p],[game],'b').length,0);
 assert.match(C.openingMoveLesson(Chess,C.START,'Nf3').text,/d4, e5/);
});
test('V4.9 : révision de la réponse adverse faible, sauvegardes et scores indépendants',()=>{
 const s=C.defaults(),lines=[['A','e4 e5 Nf3'],['B','e4 c5 Nf3']],key=C.openingLabKey('w_e4',['e4','c5']);
 assert.ok(C.recordOpeningLab(s,key,false,1000));const a=C.openingMixedReply(Chess,'w_e4',lines,['e4'],s.openingMixed,()=>0,s.openingLab);assert.equal(a.san,'c5');
 assert.ok(C.recordOpeningLabExam(s,'w_e4',3));assert.ok(C.recordOpeningLabExam(s,'w_e4',2));assert.equal(s.openingLab.exams.w_e4.best,3);
 assert.equal(C.recordOpeningLabExam(s,'w_e4',4),false);assert.equal(C.recordOpeningLab(s,'__proto__',true),false);assert.deepEqual(s.rep,{});assert.equal(s.rewards.total,0);
 const b={app:'coach-echecs',v:2,profile:null,state:s,games:[]};assert.deepEqual(C.validateBackup(b,Chess).state.openingLab,s.openingLab);
 const old=C.defaults();delete old.openingLab;assert.deepEqual(C.validateBackup({...b,state:old},Chess).state.openingLab,C.openingLabDefaults());
 const bad=structuredClone(s);bad.openingLab.exams.w_e4.best=4;assert.throws(()=>C.validateBackup({...b,state:bad},Chess));
});

test('V5.0 : programme quotidien ciblé, budget respecté, repos et repli sans parties',()=>{
 const s=C.defaults(),monday=new Date(2026,11,14,12),sun=new Date(2026,11,20,12);
 for(const time of [15,30,45,60,90,120])for(let i=0;i<5;i++){
  const now=new Date(2026,11,14+i,12),p=C.dailyProgram({goal:'elo',time},s,1516,false,now);
  assert.equal(p.minutes,time);assert.equal(p.tasks.reduce((n,r)=>n+r.minutes,0),time);
  assert.ok(p.tasks.every(r=>r.minutes>0&&r.target>=1&&r.done===0&&r.kind!=='an'));
  assert.ok(p.next);assert.equal(p.completed,0);
 }
 assert.equal(C.dailyProgram({time:30},s,null,false,sun).scheduled,false);
 const weekly={week:[{date:'2026-12-14',scheduled:true,minutes:30,blocks:[{kind:'an',minutes:20},{kind:'pz',minutes:10}]}]};
 assert.equal(C.dailyProgram({},s,null,false,monday,weekly).tasks[0].kind,'academy');
 assert.equal(C.dailyProgram({},s,null,true,monday,weekly).tasks[0].kind,'an');
 s.days['2026-12-14']={ln:0,pz:2,eg:0,an:0};
 assert.ok(C.recordDailyActivity(s,'pz',monday));assert.ok(C.recordDailyActivity(s,'academy',monday));
 assert.equal(C.dailyProgram({},s,null,false,monday,weekly).completed,2);
 assert.equal(C.dailyProgram({},s,null,false,monday,weekly).next,null);
 assert.equal(C.dailyWeekSummary(s,monday).totals.pz,3);assert.equal(C.dailyWeekSummary(s,monday).active,1);
});
test('V5.0 : sauvegarde ancienne compatible, activité validée et limitée à 180 jours',()=>{
 const s=C.defaults(),old=JSON.parse(JSON.stringify(s));delete old.dailyActivity;
 const backup=C.asBackup({profile:null,state:old,pref:C.prefDefaults(),games:[]});
 assert.deepEqual(C.validateBackup(backup,Chess).state.dailyActivity,{});
 for(let i=0;i<200;i++)assert.equal(C.recordDailyActivity(s,'coach',new Date(2026,0,i+1,12)),true);
 assert.equal(Object.keys(s.dailyActivity).length,180);assert.equal(C.recordDailyActivity(s,'__proto__'),false);
 assert.equal(C.recordDailyActivity(s,'pz',new Date(NaN)),false);
 const b={...backup,state:s};assert.deepEqual(C.validateBackup(b,Chess).state.dailyActivity,s.dailyActivity);
 assert.throws(()=>C.validateBackup({...b,state:{...s,dailyActivity:{'2026-12-14':{pz:-1}}}},Chess),/activité quotidienne/);
 assert.equal(C.validDailyActivity({'2026-12-14':{an:1}}),false);
});
test('V5.0 : la base de problèmes est chargée sur demande et une erreur autorise un nouvel essai',async()=>{
 const code=read('app.js').split('let LDB = [];')[1].split('let pzRequest=')[0];
 let calls=0;const ctx=vm.createContext({fetch:async()=>{calls++;return calls===1?{ok:false}:{ok:true,json:async()=>[{id:'test'}]};}});
 vm.runInContext('let LDB=[];'+code+';globalThis.load=loadPuzzleDb;',ctx);
 assert.equal(calls,0);assert.equal(await ctx.load(),false);assert.equal(calls,1);
 const first=ctx.load(),second=ctx.load();assert.equal(first,second);assert.equal(await first,true);assert.equal(calls,2);assert.equal(await ctx.load(),true);assert.equal(calls,2);
});

test('Cours · niveaux, thèmes et sauvegardes des 103 leçons après réorganisation',()=>{
 const groups={
  "1-open": "centre developpement open-fianchetto open-fou-dame open-fou-roi open-groque open-pion-d open-preparer-c open-recuperer-centre v5-cavalier-centre",
  "1-rules": "capture-pion cavalier-capture cavalier-echecs cavalier-regles dame-capture dame-echecs dame-regles echec-fuite en-passant fou-capture fou-echecs fou-regles parer-echecs pion-bloque pion-double promotion promotion-cavalier promotion-fou promotion-tour roi-capture roi-regles roque tour-capture tour-echecs tour-regles",
  "2-open": "developper-fou open-cavalier-proteger open-italienne open-londres open-tension-d4",
  "2-strategy": "defendre-piece",
  "2-tactics": "attaque-decouverte capture-echec clouage clouage-relatif clouage-tour couloir decouverte defense-cavalier defense-interposer-fou defense-tour double-attaque double-echecs enfilade fork-cavalier-b fork-fou fork-pion fork-tour fourchette interposition mat mat-dame-face mat-escaliers mat-promotion mat-tour-ligne mat-tour-protegee prise recapture sauver-dame v5-contre-echec",
  "3-end": "end-carre-pion end-maitrise-pat end-mat-coordination end-opposition-distante end-pion-course end-promotion-choix end-roi-devant end-roi-escorte end-tour-coupe end-tour-vs-pion opposition pion-exterieur pion-passe pion-protege roi-actif tour-derriere v5-tour-pion-passe",
  "3-strategy": "avant-poste chaine colonne echanger-dames rupture strategy-attaque-base strategy-cavalier-recentraliser strategy-double-tour strategy-fou-diagonale strategy-majorite strategy-pion-isole strategy-rook-lateral strategy-rooks-connected strategy-rupture-levier strategy-semi-open tour-septieme"
};
 const state=C.defaults();
 for(const [group,list] of Object.entries(groups)){
  const ids=list.split(' '),current=A.lessons.filter(l=>l.level+'-'+l.category===group);
  assert.deepEqual(current.map(l=>l.id).sort(),ids,group);
  for(const id of ids){
   assert.ok(C.recordDeepLesson(state,id,12,1000));assert.ok(C.recordLesson(state,id,3,1000));
  }
 }
 assert.equal(A.lessons.length,103);assert.equal(Object.keys(state.academyDeep).length,103);
 assert.ok(C.validAcademyDeep(state.academyDeep));
 const restored=C.validateBackup({app:'coach-echecs',v:2,profile:null,state,pref:C.prefDefaults(),games:[]},Chess);
 assert.deepEqual(restored.state.academy,state.academy);assert.deepEqual(restored.state.academyDeep,state.academyDeep);
 assert.deepEqual(A.learningPath(state.academy),[]);
 assert.equal(A.lessons.flatMap(l=>D.course(l,Chess)).length,1236);
});

test('V5.1 : seuils Elo, réglage manuel, profondeur réellement atteinte par les 84 variantes',()=>{
 const R=data.REP,E=data.OPENING_DEPTH_LINES;
 assert.deepEqual([null,799,800,1199,1200,1516,1599,1600,1799,1800,1999,2000,2199,2200,2399,2400,2800].map(C.recommendedOpeningDepth),[12,8,12,12,15,15,15,18,18,22,22,26,26,30,30,35,35]);
 let n=0;for(const [rep,r] of Object.entries(R))for(const [i,l] of r.lines.entries()){
  const ext=E[rep][i];assert.equal(ext.base,l[1]);assert.ok(ext.minDepth>=13);
  const c=new Chess();for(const m of ext.base.split(' ').concat(ext.extension.split(' '))){
   assert.ok(!c.game_over()&&c.move(m),rep+' '+i+' '+m);
  }
  const plies=c.history().length;assert.equal(plies,100);n++;
  for(const wanted of C.openingDepthTargets.filter(Boolean)){
   const d=C.openingDepthPlan(Chess,rep,l,r.side,ext,1516,wanted);
   const available=r.side==='w'?Math.ceil(plies/2):Math.floor(plies/2);assert.equal(d.actual,Math.min(wanted,available));assert.equal(d.moves.length,2*d.actual-(r.side==='w'?1:0));
   assert.ok(d.moves.slice(0,Math.min(d.moves.length,d.baseLength)).every((m,j)=>m===l[1].split(' ')[j]));
  }
 }
 assert.equal(n,84);
 const personal=C.openingDepthPlan(Chess,'my_w',['Personnel','e4 e5 Nf3 Nc6'],'w',null,2200);assert.equal(personal.actual,2);assert.equal(personal.wanted,30);assert.equal(personal.extended,false);
 const broken=C.openingDepthPlan(Chess,'w_e4',R.w_e4.lines[0],'w',{...E.w_e4[0],extension:'Qz9'},2200);assert.equal(broken.extended,false);assert.equal(broken.actual,9);
});
test('Profondeur personnelle : inclure la réponse adverse, reprendre une suite et contrôler la sauvegarde',async()=>{
 const base='e4 e5 Nf3 Nc6',history=[];
 const analyze=async(fen,moves)=>{
  history.push(moves);
  const pv=history.length===1?['f1c4','f8c5','c2c3','g8f6','d2d3','d7d6']:['d7d6','e1g1','e8g8','f1e1','a7a6','c4b3'];
  return {best:pv[0],lines:[{d:13,pv}]};
 };
 const five=await C.extendPersonalOpening(Chess,base,'w',null,5,analyze);
 assert.equal(history[0],'e2e4 e7e5 g1f3 b8c6');
 assert.equal(five.extension,'Bc4 Bc5 c3 Nf6 d3');
 const eight=await C.extendPersonalOpening(Chess,base,'w',five,8,analyze);
 assert.equal(history[1],history[0]+' f1c4 f8c5 c2c3 g8f6 d2d3');
 assert.equal(eight.extension,'Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3');
 const state=C.defaults();state.openingDepth.target=50;
 state.myRep={w:{name:'Personnel',n:1,side:'w',lines:[['Partie',base]],fixes:[],depthLines:{0:eight}}};
 const backup=C.asBackup({profile:null,state,pref:C.prefDefaults(),games:[]});
 assert.deepEqual(C.validateBackup(backup,Chess).state.myRep.w.depthLines[0],eight);
 backup.state.myRep.w.depthLines[0]={...eight,extension:'Qz9'};
 assert.throws(()=>C.validateBackup(backup,Chess),/répertoire personnel/);
});
test('Profondeur personnelle : arrêt au mat, aucun calcul invalide enregistré',async()=>{
 const black=await C.extendPersonalOpening(Chess,'f3 e5 g4','b',null,50,async()=>({best:'d8h4',lines:[{d:13,pv:['d8h4','e2e4']}]}));
 assert.equal(black.extension,'Qh4#');
 const base='e4 e5 Nf3 Nc6';
 for(const result of [null,{best:'f1c4',lines:[{d:12,pv:['f1c4']}]},{best:'e2e4',lines:[{d:13,pv:['e2e4']}]}]){
  assert.equal(await C.extendPersonalOpening(Chess,base,'w',null,5,async()=>result),null);
 }
});
test('V5.1 : résultats par longueur indépendants, dates de révision et migration sauvegarde',()=>{
 const s=C.defaults(),r=data.REP.w_e4,l=r.lines[0],e=data.OPENING_DEPTH_LINES.w_e4[0],a=C.openingDepthPlan(Chess,'w_e4',l,'w',e,700),b=C.openingDepthPlan(Chess,'w_e4',l,'w',e,2200);
 assert.notEqual(a.key,b.key);const old=JSON.stringify(s.rep);assert.ok(C.recordOpeningDepth(s,a.key,false,1000));assert.equal(s.openingDepth.records[a.key].due,3601000);
 assert.ok(C.recordOpeningDepth(s,a.key,true,2000));assert.ok(C.recordOpeningDepth(s,a.key,true,3000));assert.equal(s.openingDepth.records[a.key].due,3000+3*864e5);
 assert.equal(s.openingDepth.records[b.key],undefined);assert.equal(JSON.stringify(s.rep),old);assert.equal(C.recordOpeningDepth(s,'__proto__',true),false);
 const backup=C.asBackup({profile:null,state:s,pref:C.prefDefaults(),games:[]});assert.deepEqual(C.validateBackup(backup,Chess).state.openingDepth,s.openingDepth);
 delete backup.state.openingDepth;assert.deepEqual(C.validateBackup(backup,Chess).state.openingDepth,{target:0,records:{}});
 backup.state.openingDepth={target:100,records:{}};assert.throws(()=>C.validateBackup(backup,Chess),/profondeur/);
});
