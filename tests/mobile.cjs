'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const C=require('../core.js'),{Chess}=require('../chess.js'),A=require('../academy.js'),D=require('../academy-deep.js'),ST=require('../strategy.js'),EF=require('../finals.js');
const source=read('app.js'),puzzles=JSON.parse(read('puzzles-db.json'));
function memoryStorage(){const map=new Map();return {get length(){return map.size;},key:i=>[...map.keys()][i],getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),map};}
async function boot(ls,hash,uid="player-one",network={}){
 class El {constructor(id=''){this.id=id;this.dataset={};this.style={};this.className='';this.classList={add(){},remove(){},toggle(){},contains(){return false;}};this.firstChild={style:{}};this.clientWidth=320;this.checked=true;this.value='';this._html='';this.cells=[];if(id==='labMeter')this.parentElement={};this.isConnected=true;this.childNodes=[];}
 set innerHTML(v){this._html=String(v);this.cells=[...this._html.matchAll(/data-sq="([a-h][1-8])"/g)].map(m=>{const el=new El();el.dataset.sq=m[1];return el;});}
 get innerHTML(){return this._html;} replaceChildren(){this.childNodes=[];} append(node){this.childNodes.push(node);node.remove=()=>this.childNodes.splice(this.childNodes.indexOf(node),1);} focus(){} click(){if(!this.disabled)return this.onclick?.();} addEventListener(){} setAttribute(){} querySelectorAll(q){return q==='.sq'?this.cells:[];} querySelector(q){if(q==='.mk'||q==='.cur')return null;if(q==='.move-quality')return this.badge||null;this.children??={};return this.children[q]??=new El();} appendChild(el){if(el.className==='move-quality'){this.badge=el;el.remove=()=>{this.badge=null;};}} scrollIntoView(){} }
 const elements=new Map([...read('index.html').matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new El(m[1])]));
 const get=id=>elements.get(id)|| (elements.set(id,new El(id)),elements.get(id));
 if(!ls.length)ls.setItem('cc_profile',JSON.stringify({user:'',time:30,goal:'elo'}));
 class WorkerMock{
  postMessage(m){if(m==='uci')queueMicrotask(()=>this.onmessage?.({data:'uciok'}));else if(m==='isready')queueMicrotask(()=>this.onmessage?.({data:'readyok'}));else if(m.startsWith('go '))queueMicrotask(()=>{this.onmessage?.({data:'info depth 15 multipv 1 score cp 20 pv e2e4 e7e5'});this.onmessage?.({data:'bestmove e2e4'});});else if(m==='stop')queueMicrotask(()=>this.onmessage?.({data:'bestmove e2e4'}));}
  terminate(){}
 }
 const docEvents={};
 const doc={getElementById:get,documentElement:new El(),querySelectorAll:q=>q==='details[data-full-open],details.ac-group'?[get('homeDetails'),get('homeSummary'),get('weekPanel'),get('opExtraFilters'),get('pzPersonalTools'),get('opOptions'),get('tcMenu')]:[],addEventListener(k,f){(docEvents[k]??=[]).push(f);},createElement:()=>new El(),body:new El(),hidden:false};
 const listeners={};const loc={hash,protocol:'http:',hostname:'localhost'};const ctx=vm.createContext({performance,setInterval,clearInterval,document:doc,window:{scrollTo(){},innerWidth:390},chessCoachLocalId:uid,location:loc,history:{replaceState(a,b,v){loc.hash=v;},pushState(a,b,v){loc.hash=v;}},navigator:{onLine:network.online??true},localStorage:ls,CoachCore:C,CoachAcademy:A,CoachAcademyDeep:D,CoachStrategy:ST,CoachFinals:EF,Chess,console,Worker:WorkerMock,ResizeObserver:class{observe(){}},fetch:async(url,opts)=>network.request&&String(url).startsWith('https://api.chess.com/')?network.request(url,opts):{ok:true,json:async()=>puzzles},setTimeout:(fn,delay)=>setTimeout(fn,Math.min(delay,20)),clearTimeout,requestAnimationFrame:()=>{},addEventListener:(k,fn)=>{const prev=listeners[k];listeners[k]=(...args)=>{prev?.(...args);fn(...args);};},URL,AbortController,confirm:()=>true});
 if(network.tts)Object.assign(ctx,network.tts,{setTimeout:(fn,d)=>setTimeout(fn,d===40000?d:Math.min(d,20))});
 for(const file of ['voice-coach.js','professor.js','professor-view.js','training-lab.js','training-view.js','arena.js'])vm.runInContext(read(file),ctx);
 vm.runInContext(read('data.js'),ctx);vm.runInContext(read('move-guide.js'),ctx);
vm.runInContext(source.replace(/\n}\s*$/,'\nglobalThis.app={go,eng,myGames,sync:()=>syncJob?.promise,homeSync,professor,labView,arenaView,addGames,parsePGN,rememberCoach,closeGen,mobile,workMeter,tcStart,tcStop,tcNext,tcFinish,tc:()=>tcSession,strategyStart,strategyAnswer,strategyMove,strategyHint,strategy:()=>strategy,anaChess,anaMove,vsStart,vsPause,vsResume,vsFinish,ana:()=>ana,board:()=>anaBoard,acStart,acMove,acNext,acAnswer,acExamStart,ac:()=>ac,ogMove,og:()=>og,pzNext,pzMove,pz:()=>pz,egStart,efAnswer,efQuizNext,eg:()=>eg,ciStart,ciSessionStart,ciSessionResume,ciHint,ciMove,ci:()=>ci,state:()=>S,profile:()=>profile};\n}'),ctx);
 const app=ctx.app;await app.eng.ready;
 return {app,get,ls,leave:()=>listeners.pagehide(),ctx,
  visible(flag){doc.hidden=!flag;for(const f of docEvents.visibilitychange||[])f();},
  online(){ctx.navigator.onLine=true;listeners.online();}};
}
const key='cc_resume_v1:["player-one",""]';
const sleep=t=>new Promise(r=>setTimeout(r,t));
test('Téléphone · reprise de la partie, couleur, niveau, historique et aucun coup automatique',async()=>{
 const ls=memoryStorage();const first=await boot(ls,'#ana'),x=first.app;
 x.eng.run=async()=>({best:'e7e5'});x.vsStart(C.START,'w',10,'free');
 await x.anaMove(C.uciObj('e2e4'));const fen=x.anaChess().fen();
 first.get('anaFlip').onclick();first.leave();
 const saved=JSON.parse(ls.getItem(key));assert.equal(saved.game.moves.join(' '),'e2e4 e7e5');
 const second=await boot(ls,'#home'),y=second.app;
 assert.match(second.get('resumeTitle').textContent,/Stockfish/);
 assert.equal(y.ana().vs.paused,true);assert.equal(y.ana().vs.skill,10);assert.equal(y.ana().vs.user,'w');
 assert.equal(y.anaChess().fen(),fen);assert.equal(y.anaChess().history().length,2);
 assert.equal(y.board().orient,x.board().orient);assert.equal(y.ana().vs.id,x.ana().vs.id);
 second.get('homeResume').onclick();assert.equal(y.ana().vs.paused,false);
 y.vsFinish('resign');second.leave();assert.equal(y.state().trainingGames.length,1);
 const third=await boot(ls,'#ana');assert.equal(third.app.ana().vs,null);assert.equal(third.app.state().trainingGames.length,1);
});
test('Téléphone · attente du moteur, une seule réponse après la reprise volontaire',async()=>{
 const ls=memoryStorage(),first=await boot(ls,'#ana'),a=first.app;
 a.eng.run=()=>new Promise(()=>{});a.vsStart(C.START,'w',5,'free');a.anaMove(C.uciObj('e2e4'));first.leave();
 const b=(await boot(ls,'#ana')).app;assert.equal(b.ana().vs.paused,true);assert.equal(b.ana().idx,1);
 let n=0;b.eng.run=async(_,opt)=>{if(opt.key==='vs')n++;return {best:'e7e5'};};
 await b.vsResume();await b.vsResume();assert.equal(n,1);assert.equal(b.ana().idx,2);
});
test('Téléphone · l’analyse garde le curseur et les coups suivants',async()=>{
 const ls=memoryStorage(),a=await boot(ls,'#ana');
 a.app.anaMove(C.uciObj('e2e4'));a.app.anaMove(C.uciObj('e7e5'));
 a.app.ana().idx=1;a.leave();
 const b=await boot(ls,'#ana');assert.equal(b.app.ana().idx,1);assert.equal(b.app.ana().mv[1].san,'e5');
 assert.equal(b.app.anaChess().turn(),'b');
});
test('Téléphone · les brouillons sont séparés par compte et ignorés si le coup est illégal',async()=>{
 const ls=memoryStorage(),a=await boot(ls,'#ana');a.app.vsStart(C.START,'w',5,'guided');a.leave();
 const b=await boot(ls,'#home','player-two');assert.equal(b.app.ana().vs,null);
 const data=JSON.parse(ls.getItem(key));data.game.moves=['a1a8'];data.game.idx=1;ls.setItem(key,JSON.stringify(data));
 const c=await boot(ls,'#home');assert.equal(c.app.ana().vs,null);
 assert.match(c.get('mobileNotice').textContent,/position/);
});
test('Téléphone · le cours conserve une observation, une étape assistée et la démonstration',async()=>{
 const ls=memoryStorage();let w=await boot(ls,'#academy');let x=w.app;
 x.acStart('centre');const q=x.ac().lesson.observation;x.acAnswer((q.correct+1)%3);w.leave();
 w=await boot(ls,'#academy');x=w.app;
 assert.equal(x.ac().wrong.length,1);x.acAnswer(q.correct);x.acNext();
 w.get('acHint').onclick();const c=x.ac(),f=c.c.fen();assert.equal(c.hints,1);
 w.get('acSee').onclick();w.get('acNextMove').onclick();w.leave();
 w=await boot(ls,'#academy');x=w.app;
 assert.equal(x.ac().c.fen(),f);assert.equal(x.ac().frame,1);assert.ok(x.ac().example);
 w.get('acPlay').onclick();assert.equal(x.ac().independent,false);assert.equal(x.ac().hints,1);
 const step=x.ac().steps[0];
 await x.acMove(C.uciObj(step.task.answers[0]));
 assert.equal(x.ac().answered,true);w.leave();
 w=await boot(ls,'#academy');assert.equal(w.app.ac().answered,true);assert.equal(w.app.ac().score,0);
 w.app.acNext();assert.equal(w.app.ac().step,1);w.leave();
 w=await boot(ls,'#academy');assert.equal(w.app.ac().step,1);
 w.get('acBack').onclick();w.leave();assert.equal((await boot(ls,'#academy')).app.ac(),null);
});
test('Téléphone · examen interrompu, les premières réponses et le score restent acquis',async()=>{
 const ls=memoryStorage();let w=await boot(ls,'#academy');const x=w.app;x.acExamStart(1);
 for(let i=0;i<4;i++){
  const q=x.ac().questions[i];if(q.kind==='board')x.acMove(C.uciObj(q.task.answers[0]));else x.acAnswer((q.quiz.correct+1)%3);
  if(i<3)x.acNext();
 }
 const score=x.ac().score;w.leave();w=await boot(ls,'#academy');
 const b=w.app;assert.equal(b.ac().score,score);assert.equal(b.ac().results.length,4);assert.equal(b.ac().answered,true);
 b.acAnswer(1);assert.equal(b.ac().results.length,4);b.acNext();assert.equal(b.ac().step,4);
});
test('Téléphone · ouverture guidée, position et variante retrouvées après fermeture',async()=>{
 const ls=memoryStorage(),a=await boot(ls,'#open');await a.app.ogMove(a.app.og().expected);await sleep(30);a.leave();
 const fen=a.app.og().c.fen(),b=await boot(ls,'#home');assert.match(b.get('resumeTitle').textContent,/Ouverture/);
 b.get('homeResume').onclick();await sleep(30);assert.equal(b.app.og().c.fen(),fen);assert.equal(b.app.og().plan.key,a.app.og().plan.key);
});
test('Téléphone · la finale garde la question en cours et l’aide utilisée',async()=>{
 const ls=memoryStorage(),a=await boot(ls,'#end');a.app.egStart('fin-1-mate','lesson');
 const q=a.app.eg().d.quiz[0];a.app.efAnswer((q.correct+1)%3);a.leave();
 const b=await boot(ls,'#end');assert.equal(b.app.eg().quizAnswered,true);assert.equal(b.app.eg().assisted,true);
 b.app.efQuizNext();assert.equal(b.app.eg().quizIndex,1);
});
test('Téléphone · chargements simultanés et progression mesurée',async()=>{
 const w=await boot(memoryStorage(),'#home'),m=w.app.workMeter;
 m.update('base','Positions');m.update('analyse','Analyse',5,20);
 assert.equal(w.get('workCount').textContent,'25 %');
 m.end('analyse');assert.equal(w.get('workLabel').textContent,'Positions');assert.equal(w.get('workCount').textContent,'');
 m.end('base');assert.equal(w.get('workMeter').hidden,true);
});
test('Téléphone · compatibilité de l’ancien texte agrandi et des quatre nouvelles tailles',()=>{
 assert.equal(C.validPref({largeText:true}).textSize,'120');
 for(const size of ['100','110','120','135']){
  const pref=C.validPref({textSize:size,hand:'left'});
  assert.equal(pref.textSize,size);assert.equal(pref.hand,'left');assert.equal(pref.largeText,+size>=120);
 }
 assert.equal(C.validPref({textSize:'500'}).textSize,'100');
 assert.equal(C.validPref({hand:'unknown'}).hand,'right');
});
test('Téléphone · 12 étapes rouvertes, y compris au milieu des variantes, sans doubler les résultats',async()=>{
 const ls=memoryStorage();let w=await boot(ls,'#academy');w.app.acStart('centre');w.app.acAnswer(w.app.ac().lesson.observation.correct);w.app.acNext();
 for(let i=0;i<12;i++){
  const a=w.app.ac(),s=a.steps[i];assert.equal(a.step,i);
  if(s.kind==='quiz')w.app.acAnswer(s.quiz.correct);
  else if(s.kind==='sequence'){
   while(!w.app.ac().answered){
    const c=w.app.ac();w.app.acMove(C.uciObj(s.line[c.ply]));
    if(!c.answered){
     w.leave();w=await boot(ls,'#academy');assert.equal(w.app.ac().ply,c.ply);assert.equal(w.app.ac().c.fen(),c.c.fen());
    }
   }
  }else w.app.acMove(C.uciObj(s.task.answers[0]));
  w.leave();w=await boot(ls,'#academy');
  assert.equal(w.app.ac()?.answered,true,'Étape '+i);assert.equal(w.app.ac().score,i+1);w.app.acNext();
 }
 assert.equal(w.app.state().academyDeep.centre.attempts,1);w.leave();
 const b=await boot(ls,'#academy');assert.equal(b.app.ac(),null);assert.equal(b.app.state().academyDeep.centre.attempts,1);
});
test('Téléphone · reprise de la tactique après un indice sans deuxième pénalité Elo',async()=>{
 const ls=memoryStorage(),w=await boot(ls,'#puz');
 const p={key:'b0',fen:C.START,moves:['e2e4','e7e5','g1f3'],rating:1100,src:'Exercice'};
 await w.app.pzNext(p);w.get('pzHint').onclick();
 await w.app.pzMove(C.uciObj('e2e4'));
 const elo=w.app.state().pzElo,fen=w.app.pz().c.fen();w.leave();
 const t=await boot(ls,'#puz');
 assert.equal(t.app.pz().c.fen(),fen);assert.equal(t.app.pz().ply,2);
 assert.equal(t.app.pz().failed,true);assert.equal(t.app.state().pzElo,elo);
 await t.app.pzMove(C.uciObj('g1f3'));assert.equal(t.app.state().pzElo,elo);assert.equal(t.app.pz().done,true);
});
test('Téléphone · une séance du coach conserve les indices et la position',async()=>{
 const ls=memoryStorage(),w=await boot(ls,'#coach');
 w.get('ciSessionFocus').value='opening';w.get('ciSessionSize').value='3';
 await w.app.ciSessionStart();w.app.ciHint();const current=w.app.ci();
 assert.equal(current.hint,1);w.leave();
 const t=await boot(ls,'#coach');await sleep(20);
 assert.equal(t.app.ci()?.sessionKey,current.sessionKey);assert.equal(t.app.ci().c.fen(),current.c.fen());
 assert.equal(t.app.ci().hint,1);assert.equal(t.app.ci().assisted,true);
});
test('Téléphone · une ancienne fenêtre ne remplace jamais une sauvegarde plus récente',async()=>{
 const ls=memoryStorage(),a=await boot(ls,'#ana'),b=await boot(ls,'#ana');
 a.app.vsStart(C.START,'w',10,'free');a.leave();const saved=ls.getItem(key);
 b.app.vsStart(C.START,'w',15,'free');b.leave();
 assert.equal(ls.getItem(key),saved);assert.match(b.get('mobileNotice').textContent,/autre fenêtre/);
});
test('Téléphone · la réinitialisation efface les reprises de Chess Coach seulement',()=>{
 const ls=memoryStorage(),store=C.createStore(ls,()=>{});
 ls.setItem(key,'{}');ls.setItem('different_app','keep');store.reset();
 assert.equal(ls.getItem(key),null);assert.equal(ls.getItem('different_app'),'keep');
});
test('Téléphone · le chrono ne repart pas à zéro quand le défi est fermé',async()=>{
 const ls=memoryStorage(),w=await boot(ls,'#puz');await w.app.tcStart('combo',true);
 const challenge=w.app.tc(),before=w.app.pz().p.key;
 challenge.deadline=Date.now()-1;w.leave();w.app.mobile.halt();w.app.tcStop(false);
 const t=await boot(ls,'#puz');await sleep(30);
 assert.equal(t.app.tc()?.results.length,1);assert.equal(t.app.tc().results[0],'timeout');
 assert.equal(t.app.state().tactical.items[before].n,1);
 t.leave();t.app.mobile.halt();t.app.tcStop(false);
 const u=await boot(ls,'#puz');await sleep(60);
 try{
  assert.equal(u.app.tc().seen.length,2);assert.notEqual(u.app.pz().p.key,before);assert.equal(u.app.state().tactical.items[before].n,1);
 }finally{u.app.tcStop(false);}
});
test('Téléphone · stratégie, la position et le recours à un indice sont conservés',async()=>{
 const ls=memoryStorage(),w=await boot(ls,'#coach/strategy');
 const p=ST.positions[0];w.app.strategyStart(p);w.app.strategyAnswer(1);w.app.strategyHint();
 assert.equal(w.app.strategy().phase,'move');w.leave();
 const u=await boot(ls,'#coach/strategy');assert.equal(u.app.strategy()?.p.id,p.id);assert.equal(u.app.strategy().hint,1);
 assert.equal(u.app.strategy().assisted,true);
});
test('Téléphone · le bouton Plus ouvre un menu avec une commande de lecture accessible',async()=>{
 const w=await boot(memoryStorage(),'#academy');w.get('thumbMenu').onclick();
 assert.match(w.get('genB').innerHTML,/data-thumb="reading"/);
 assert.match(w.get('genB').innerHTML,/data-thumb="train"/);
 w.get('genB').onclick({target:{closest:()=>({dataset:{thumb:'reading'}})}});
 assert.match(w.get('genB').innerHTML,/data-k="textSize"/);assert.match(w.get('genB').innerHTML,/data-k="hand"/);
 const set=(k,v)=>w.get('genB').onclick({target:{closest:q=>q==='.opts[data-k] button'?{parentElement:{dataset:{k},querySelectorAll:()=>[]},dataset:{v}}:null}});
 set('hand','left');set('textSize','135');
 const u=await boot(w.ls,'#home');assert.equal(u.ctx.document.documentElement.dataset.hand,'left');
 assert.equal(u.ctx.document.documentElement.dataset.textSize,'135');
});

const trainingPgn='[White "Alice"]\n[Black "Rival"]\n[WhiteElo "1516"]\n[BlackElo "1554"]\n[TimeControl "600+3"]\n[Date "2026.12.22"]\n[Result "1-0"]\n\n1. e4 {[%clk 0:09:58]} e5 {[%clk 0:09:56]} 2. Nf3 {[%clk 0:09:21]} Nc6 3. Bc4 Nf6 1-0';
function trainingAccount(){
 const ls=memoryStorage();ls.setItem('cc_profile',JSON.stringify({user:'alice',time:20,target:1800,baseElo:1450,goal:'elo'}));ls.setItem('cc_state',JSON.stringify({lastSync:Date.now()}));return ls;
}
test('Conseils · objectif personnel, puis priorité à la cadence importée',async()=>{
 const x=await boot(trainingAccount(),'#coach/lab');
 assert.equal(x.get('labElo').textContent,'1450 → 1800 Elo');
 x.app.addGames(x.app.parsePGN(trainingPgn));
 x.app.go('coach/lab');assert.match(x.get('labGap').textContent,/284 points/);
 assert.equal(x.get('labElo').textContent,'1516 → 1800 Elo');
 x.get('labQ').value='Pourquoi je stagne ?';x.get('labForm').onsubmit({preventDefault(){}});
 assert.match(x.get('labLog').childNodes[0].innerHTML,/284 points/);
 x.get('labClear').click();assert.equal(x.get('labLog').childNodes.length,0);
});
test('Conseils · le coach vérifie le coup 1 de la partie puis propose de le revoir',async()=>{
 const x=await boot(trainingAccount(),'#coach/lab');
 x.app.addGames(x.app.parsePGN(trainingPgn));
 x.get('labQ').value='Quel plan au coup 1 ?';x.get('labForm').onsubmit({preventDefault(){}});
 await sleep(45);const item=x.get('labLog').childNodes.at(-1);
 assert.match(item.innerHTML,/choix du moteur/);assert.match(item.innerHTML,/e4 → e5/);
 item.querySelector('button').click();assert.equal(x.app.ana().idx,0);assert.equal(x.app.ana().mv.length,6);
});
test('Préparer · le fichier PGN de l’adversaire ne modifie ni mes données ni mon Elo',async()=>{
 const x=await boot(trainingAccount(),'#coach/lab');
 x.get('labScout').click();x.get('labOpponent').value='rival';x.get('labScoutSide').value='w';
 x.get('labFile').files=[{size:360,text:async()=>trainingPgn}];
 await x.get('labSearch').onsubmit({preventDefault(){}});
 assert.match(x.get('labOpponentResult').innerHTML,/rival/);
 assert.match(x.get('labOpponentResult').innerHTML,/1 partie/);
 x.get('labSpar').click();assert.equal(x.app.ana().vs.user,'w');assert.equal(x.app.ana().vs.style,'auto');
 assert.equal(x.app.ana().mv.length,0);assert.notEqual(x.app.ana().start,C.START);
 x.app.go('coach/lab');assert.match(x.get('labGap').textContent,/350 points/);
});
test('Pendule · début d’une séance blitz et conservation des 20 secondes après fermeture',async()=>{
 const ls=trainingAccount(),x=await boot(ls,'#coach/lab');x.app.addGames(x.app.parsePGN(trainingPgn));
 x.get('labCadence').value='rapid';x.get('labClock').click();
 assert.match(x.get('labTiming').innerHTML,/37|40 s/);
 x.get('labCadence').value='blitz';x.get('labCadence').onchange();
 await x.get('labSprint').click();
 assert.equal(x.app.tc().seconds,20);const until=x.app.tc().deadline;assert.ok(until>Date.now()&&until-Date.now()<=20000);
 x.leave();x.app.mobile.halt();x.app.tcStop(false);const y=await boot(ls,'#puz');
 try{assert.equal(y.app.tc().seconds,20);assert.equal(y.app.tc().deadline,until);}finally{y.app.tcStop(false);}
});
test('Duel · création sur demande, invitation en attente et fermeture propre',async()=>{
 const x=await boot(trainingAccount(),'#coach/lab'),calls=[];
 x.ctx.chessArenaRpc=async body=>{
  calls.push(body);return body.action==='lobby'?{games:[],friends:[{id:'one',name:'Ami'}],ranking:[]}:
   {id:'m',name:'Ami',start:null,now:Date.now(),mine:0,theirs:0,duration:120,band:1};
 };
 try{
  x.get('labArena').click();await sleep(10);assert.equal(calls.length,1);
  assert.match(x.get('arenaInvite').innerHTML,/Ami/);
  x.get('arenaFriend').value='one';x.get('arenaDuration').value='120';x.get('arenaBand').value='1';
  x.get('arenaOptions').onsubmit({preventDefault(){}});await sleep(10);
  assert.equal(calls[1].action,'invite');assert.equal(calls[1].seconds,120);
  assert.match(x.get('arenaTurn').textContent,/en attente/);
 }finally{x.app.closeGen();}
});
test('Adversaire · la personnalité et la couleur survivent à la reprise',async()=>{
 const ls=trainingAccount(),x=await boot(ls,'#ana');
 x.app.vsStart(C.START,'w',10,'free','attack');x.leave();
 const y=await boot(ls,'#ana');assert.equal(y.app.ana().vs.style,'attack');assert.equal(y.app.ana().vs.paused,true);
});


test('Ouverture · apprendre une réponse absente, la reprendre puis la rejouer sans aide',async()=>{
 const ls=trainingAccount(),x=await boot(ls,'#coach/lab');
 x.app.addGames(x.app.parsePGN(trainingPgn.replace(' e5 {',' a5 {')));
 x.app.eng.run=async()=>({best:'g1f3',lines:[{pv:['g1f3'],s:{cp:61},d:12}]});
 x.get('labLine').click();
 assert.match(x.get('labMissing').innerHTML,/hors répertoire/);
 await x.get('labPrepare').click();
 const s=x.app.og();assert.equal(s.plan.novelty,true);assert.equal(s.prefix.join(' '),'e4 a5');
 assert.equal(s.expected.san,'Nf3');assert.equal(s.learning,true);
 x.leave();x.app.mobile.halt();
 const y=await boot(ls,'#open');assert.equal(y.app.og().plan.novelty,true);
 await y.app.ogMove({from:'g1',to:'f3'});assert.equal(y.app.og().repeat,true);
 await y.get('ogNext').click();await y.app.ogMove({from:'g1',to:'f3'});
 const known=y.app.state().gapPractice['w e4 a5'];assert.ok(known.due>Date.now());
 assert.equal(known.hits,1);assert.doesNotThrow(()=>C.validateBackup({app:'coach-echecs',v:2,state:y.app.state(),profile:y.app.profile(),games:[]},Chess));
});
test('Diagnostic · seconde couleur analysée et sauvegarde des erreurs horodatées',async()=>{
 const x=await boot(trainingAccount(),'#coach/lab'),g=x.app.parsePGN(trainingPgn)[0],c=new Chess();
 const R={ev:[],mvs:[],fens:[C.START]};
 for(const [i,san] of g.m.entries()){
  const m=c.move(san);R.mvs.push(m);R.fens.push(c.fen());R.ev.push({s:{cp:i===1?-280:0},pv:[i?'a2a3':'d2d4']});
 }
 R.ev.push({s:{cp:0},pv:['d2d3']});
 x.app.rememberCoach(g,R);
 const state=x.app.state(),rev=state.coachReviews[0];
 assert.ok(rev.errors.includes(0));assert.equal(rev.peer.opening.n,3);
 assert.doesNotThrow(()=>C.validateBackup({app:'coach-echecs',v:2,state,profile:x.app.profile(),games:[g]},Chess));
});
const teacher=require('../professor.js')({Chess,A,D,C});
const profEvent=(key,value)=>({target:{closest:()=>({dataset:{[key]:String(value)}})}});
const option=(w,i)=>w.get('profChoices').onclick(profEvent('option',i));
const touch=(w,sq)=>w.get('profBoard').onclick(profEvent('sq',sq));
function answerProfessor(w){
 const s=w.app.state(),active=s.classroom.active,step=teacher.build(active,s).steps[active.step];
 if(step.quiz)return option(w,step.quiz.correct);
 return w.app.professor.source().o.onMove(C.uciObj(step.expected));
}
test('Téléphone · cours du prof en entier, fourchette montrée sur deux cases, carnet et nouvelle position',async()=>{
 const w=await boot(trainingAccount(),'#home'),s=w.app.state();
 w.get('homeProf').click();assert.equal(w.ctx.location.hash,'#coach/prof');
 assert.match(w.get('profTitle').textContent,/fourchette/i);w.get('profStart').click();
 assert.equal(w.get('profClass').hidden,false);assert.equal(s.classroom.active.id,'fourchette');
 assert.equal(w.get('profBoard').cells.length,64);
 const first=teacher.build(s.classroom.active,s);
 for(const [index,step] of first.steps.entries()){
  assert.equal(s.classroom.active.step,index);
  assert.equal(w.app.professor.source().c.fen(),step.fen);
  assert.equal(w.app.professor.source().orient,step.side);
  if(index===2){
   touch(w,'e8');assert.equal(w.get('profValidate').disabled,true);
   touch(w,'a8');assert.equal(w.get('profValidate').disabled,false);
   w.get('profValidate').click();
   assert.match(w.get('profFeedback').innerHTML,/e8 et a8/);
  }else await answerProfessor(w);
  assert.ok(s.classroom.active.answer);w.get('profNext').click();
 }
 assert.equal(s.classroom.active,null);
 assert.equal(s.classroom.book.fourchette.box,1);assert.equal(s.classroom.book.fourchette.n,1);
 assert.match(w.get('profEndText').textContent,/sans aide/);
 assert.equal(w.get('profFinish').hidden,false);
 w.get('profNext').click();assert.equal(s.classroom.book.fourchette.n,1);
 assert.equal(Object.keys(s.academyDeep).length,0);assert.equal(s.pzElo,1200);
 w.get('profAgain').click();
 assert.notEqual(teacher.build(s.classroom.active,s).transfer.fen,first.transfer.fen);
});
test('Téléphone · une réponse erronée, un indice et un coup acquis survivent à la fermeture',async()=>{
 const ls=trainingAccount(),w=await boot(ls,'#coach/prof');
 w.get('profStart').click();const q=teacher.byId('fourchette').observation;
 option(w,(q.correct+1)%3);assert.equal(w.app.state().classroom.active.hint,1);
 option(w,q.correct);w.get('profNext').click();
 w.get('profHint').click();w.get('profHint').click();w.leave();
 const u=await boot(ls,'#home');
 assert.match(u.get('homeProfTitle').textContent,/Reprendre/);
 u.get('homeProf').click();u.get('profStart').click();
 const a=u.app.state().classroom.active;
 assert.equal(a.step,1);assert.equal(a.hint,2);assert.equal(a.helped.join(','),'see,choose');
 assert.equal(u.app.professor.source().sel,'b5');
 u.get('profHint').click();assert.equal(u.get('profShow').hidden,false);
 u.get('profShow').click();u.leave();
 const v=await boot(ls,'#coach/prof');v.get('profStart').click();
 assert.equal(v.app.state().classroom.active.answer,'b5c7');
 assert.equal(v.app.professor.source().c.fen(),teacher.byId('fourchette').quiz.fen);
 assert.equal(v.get('profNext').hidden,false);
});
function profError(w){
 const c=new Chess();for(const m of ['e4','e5','Qh5','Nc6','Bc4'])c.move(m);
 const p={id:'case',src:'ta partie contre A',fen:c.fen(),moves:['g7g6'],rating:1500,coachPhase:'op',coachEvidence:{best:'g7g6',played:'g8f6',before:56,after:0,ply:6}};
 w.app.state().mine.push(p);w.app.professor.correction(p);return p;
}
test('Téléphone · correction d’un vrai motif de mat, réplique, retour et distinction entre exemple et autre bon coup',async()=>{
 const w=await boot(trainingAccount(),'#home'),p=profError(w),s=w.app.state();
 assert.equal(s.classroom.active.id,'mat');
 await answerProfessor(w);assert.match(w.get('profFeedback').innerHTML,/Dxf7#/);
 w.get('profNext').click();assert.equal(w.app.professor.source().c.fen(),p.fen);
 w.app.eng.run=async(fen,{searchmoves:[u]})=>({best:u,lines:[{d:14,pv:u==='g8f6'?[u,'h5f7']:[u],s:u==='g8f6'?{mate:1}:{cp:3}}]});
 await w.app.professor.source().o.onMove(C.uciObj('g8f6'));
 assert.ok(s.classroom.active.helped.includes('fix'));
 assert.equal(s.classroom.active.answer,null);assert.match(w.get('profFeedback').innerHTML,/Dxf7#/);
 w.get('profFeedback').onclick(profEvent('try','reply'));
 assert.match(w.get('profFeedback').innerHTML,/mat/i);
 w.get('profFeedback').onclick(profEvent('try','retry'));
 assert.equal(w.app.professor.source().c.fen(),p.fen);
 await w.app.professor.source().o.onMove(C.uciObj('d8e7'));
 assert.equal(s.classroom.active.answer,'d8e7');
 assert.match(w.get('profFeedback').innerHTML,/Autre solution/);
 await w.get('profExplain').click();
 assert.match(w.get('profFeedback').innerHTML,/Cf6 → Dxf7#/);
 assert.match(w.get('profFeedback').innerHTML,/De7/);
 assert.equal(w.app.professor.source().arr.length,2);
 assert.equal(w.app.professor.source().arr[0].dash,true);
 assert.equal(w.get('profReplay').hidden,false);
 w.get('profForward').click();w.get('profForward').click();
 assert.ok(w.app.professor.source().c.in_checkmate());assert.equal(w.get('profForward').disabled,true);
 w.get('profPrev').click();assert.equal(w.app.professor.source().c.turn(),'w');
 w.get('profLine').value='1';w.get('profLine').onchange();
 assert.match(w.get('profPly').textContent,/De7/);
 w.get('profReset').click();assert.equal(w.app.professor.source().c.fen(),p.fen);
 assert.equal(s.classroom.active.answer,'d8e7');
 w.get('profNext').click();
 assert.equal(w.get('profReplay').hidden,true);
 while(s.classroom.active){await answerProfessor(w);assert.ok(s.classroom.active.answer);w.get('profNext').click();}
 assert.equal(s.classroom.book.mat.box,0);assert.equal(s.coachPractice[teacher.keyOf(p)].last,'assisted');
 assert.equal(s.coachPracticeLog.length,1);
});
test('Téléphone · variante de rechange sans moteur, retour possible et aucune erreur inventée',async()=>{
 const w=await boot(trainingAccount(),'#home');profError(w);
 await answerProfessor(w);w.get('profNext').click();
 w.app.eng.ok=false;
 await w.app.professor.source().o.onMove(C.uciObj('d8e7'));
 assert.match(w.get('profFeedback').innerHTML,/ne peux pas départager/);
 assert.equal(w.app.state().classroom.active.helped.length,0);
 w.get('profFeedback').onclick(profEvent('try','retry'));
 await answerProfessor(w);assert.equal(w.app.state().classroom.active.answer,'g7g6');
});
test('Téléphone · un calcul du prof interrompu ne valide rien après changement d’onglet',async()=>{
 const w=await boot(trainingAccount(),'#home');profError(w);
 await answerProfessor(w);w.get('profNext').click();
 let finish;w.app.eng.run=()=>new Promise(r=>{finish=r;});
 const pending=w.app.professor.source().o.onMove(C.uciObj('d8e7'));
 w.app.go('coach/lab');finish({best:'d8e7',lines:[{d:14,pv:['d8e7'],s:{cp:3}}]});await pending;
 assert.equal(w.app.state().classroom.active.answer,null);
 w.app.go('coach/prof');w.get('profStart').click();
 assert.ok(w.app.professor.source().can());
});
test('Téléphone · conseils en français et bouton du cours donnent accès au bon thème',async()=>{
 const w=await boot(trainingAccount(),'#coach/lab');
 w.get('labQ').value='Explique-moi le clouage';w.get('labForm').onsubmit({preventDefault(){}});
 const bubble=w.get('labLog').childNodes.at(-1);assert.match(bubble.innerHTML,/Pratiquer avec le prof/);
 bubble.querySelector('button').click();assert.equal(w.app.state().classroom.active.id,'clouage');
 w.app.go('academy');w.app.acStart('opposition');w.get('acProf').click();assert.equal(w.app.state().classroom.active.id,'opposition');
 assert.equal(w.app.ac().lesson.id,'opposition');
});
test('Téléphone · comparer les deux coups conserve le diagramme initial et compte comme une aide',async()=>{
 const w=await boot(trainingAccount(),'#home'),p=profError(w);
 await answerProfessor(w);w.get('profNext').click();w.app.eng.ok=false;
 await w.app.professor.source().o.onMove(C.uciObj('g8f6'));
 w.get('profFeedback').onclick(profEvent('try','compare'));
 assert.match(w.get('profFeedback').innerHTML,/mat immédiat/);assert.match(w.get('profFeedback').innerHTML,/g6/);
 assert.ok(w.app.state().classroom.active.helped.includes('fix'));
 w.get('profFeedback').onclick(profEvent('try','retry'));
 assert.equal(w.app.professor.source().c.fen(),p.fen);
});
test('Téléphone · le prof répond à une demande d’exemple et reprend la notion en cours',async()=>{
 const w=await boot(trainingAccount(),'#coach/lab');
 for(const q of ['Explique-moi la fourchette','Un exemple ?']){
  w.get('labQ').value=q;w.get('labForm').onsubmit({preventDefault(){}});
 }
 const item=w.get('labLog').childNodes.at(-1);
 assert.match(item.innerHTML,/cavalier c7/);
 item.querySelector('button').click();assert.equal(w.app.state().classroom.active.id,'fourchette');
});

const archiveRoot='https://api.chess.com/pub/player/alice/games/';
function publicGame(id,user='Alice'){
 const url='https://www.chess.com/game/live/'+id;
 return {rules:'chess',url,pgn:'[Link "'+url+'"]\n'+trainingPgn.replace('Alice',user)};
}
function chessService(list){
 const calls=[],page=archiveRoot+'2026/12',resp=data=>({ok:true,json:async()=>data});
 const server={list,calls,request:async(url,options)=>{
  calls.push({url,options});
  if(url===archiveRoot+'archives')return resp({archives:[page,page,'https://other.invalid/games/2026/11',archiveRoot+'bad']});
  if(url===page)return resp({games:server.list});
  if(url.endsWith('/stats'))return resp({chess_rapid:{last:{rating:1516}}});
  throw Error('URL inattendue');
 }};
 return server;
}
async function synced(x){await x.app.sync()?.catch(()=>{});await new Promise(r=>setImmediate(r));}
test('Retour · démarrage malgré une synchro récente, retour visible, deuxième connexion et aucun doublon',async()=>{
 const ls=trainingAccount(),net=chessService([publicGame(1),publicGame(1),publicGame(2,'Bob'),{...publicGame(3),rules:'bughouse'},{...publicGame(4),pgn:publicGame(4).pgn.replaceAll('1-0','*')}]);
 const x=await boot(ls,'#progress',undefined,net);await synced(x);
 assert.deepEqual(net.calls.map(c=>c.url),[archiveRoot+'archives',archiveRoot+'2026/12','https://api.chess.com/pub/player/alice/stats']);
 assert.ok(net.calls.every(c=>c.options.cache==='no-store'&&c.options.credentials==='omit'));
 assert.equal(x.app.myGames().length,1);assert.equal(x.app.state().ccStats.rapid,1516);
 assert.match(x.get('gradeSyncStatus').textContent,/1 nouvelle partie importée/);
 assert.match(x.get('gradeAnalyze').textContent,/Analyser 1 partie/);
 assert.equal(x.get('gradeRows').innerHTML.match(/Aucun coup évalué/g).length,4);
 x.visible(false);assert.equal(net.calls.length,3);
 net.list=[{...publicGame(1),pgn:publicGame(1).pgn.replace('/live/1','/live/1?ref=test')},publicGame(6)];
 x.visible(true);x.online();await synced(x);assert.equal(net.calls.length,6);
 assert.equal(x.app.myGames().length,2);assert.equal(x.get('gradePeriod').value,'50');
 assert.equal(x.ctx.location.hash,'#progress');
 const y=await boot(ls,'#coach/report',undefined,net);await synced(y);
 assert.equal(net.calls.length,9);assert.equal(y.app.myGames().length,2);
 assert.match(y.get('accountSyncStatus').textContent,/Aucune nouvelle partie/);
 assert.match(y.get('skillCount').textContent,/0 \/ 2/);
});
test('Retour · hors ligne, reprise du réseau et aucun appel sans pseudo',async()=>{
 const net=chessService([publicGame(11)]);net.online=false;
 const x=await boot(trainingAccount(),'#progress',undefined,net);await synced(x);
 assert.equal(net.calls.length,0);assert.match(x.get('gradeSyncStatus').textContent,/Hors ligne/);
 x.online();await synced(x);assert.equal(x.app.myGames().length,1);
 const y=await boot(memoryStorage(),'#progress',undefined,net);
 y.online();y.visible(false);y.visible(true);await synced(y);assert.equal(net.calls.length,3);
 assert.match(y.get('gradeRefresh').textContent,/pseudo/);
});
test('Retour · une panne temporaire ne modifie ni les données ni la date du dernier succès',async()=>{
 const ls=trainingAccount(),net=chessService([publicGame(21)]),x=await boot(ls,'#progress/games',undefined,net);await synced(x);
 const stamp=x.app.state().lastSync,stored=ls.getItem('cc_bundle_v2');
 net.request=async()=>({ok:false,status:429});
 x.visible(false);x.visible(true);await synced(x);
 assert.equal(x.app.myGames().length,1);assert.equal(x.app.state().lastSync,stamp);assert.equal(ls.getItem('cc_bundle_v2'),stored);
 assert.match(x.get('gamesSyncStatus').textContent,/Trop de demandes/);
 assert.equal(x.get('impBtn').disabled,false);assert.equal(x.ctx.location.hash,'#progress/games');
});
test('Retour · changement de mois et d’année, aucune altération de l’ouverture en cours',async()=>{
 const ls=trainingAccount();ls.setItem('cc_state',JSON.stringify({lastSync:Date.UTC(2025,11,30)}));
 const calls=[],net={request:async url=>{
  calls.push(url);
  const archives=[archiveRoot+'2026/01',archiveRoot+'2025/11',archiveRoot+'2025/12'];
  return {ok:true,json:async()=>url.endsWith('archives')?{archives}:url.endsWith('stats')?{}:{games:[publicGame(url.endsWith('01')?32:31)]}};
 }};
 const x=await boot(ls,'#open',undefined,net);
 const opening=x.app.og(),fen=opening.c.fen();await synced(x);
 assert.deepEqual(calls.slice(1,3),[archiveRoot+'2026/01',archiveRoot+'2025/12']);
 assert.equal(calls.length,4);assert.equal(x.app.myGames().length,2);
 assert.equal(x.app.og(),opening);assert.equal(opening.c.fen(),fen);assert.equal(x.ctx.location.hash,'#open');
});
test('Retour · une autre progression enregistrée pendant le téléchargement reste intacte',async()=>{
 const ls=trainingAccount(),net=chessService([publicGame(77)]),get=net.request;
 let unblock;const pause=new Promise(r=>{unblock=r;});
 net.request=async(...args)=>{await pause;return get(...args);};
 const x=await boot(ls,'#progress',undefined,net),stamp=x.app.state().lastSync;
 const other=JSON.stringify({profile:{user:'Bob'},games:[],state:C.defaults()});ls.setItem('cc_bundle_v2',other);
 unblock();await synced(x);
 assert.equal(x.app.myGames().length,0);assert.equal(x.app.state().lastSync,stamp);
 assert.equal(ls.getItem('cc_bundle_v2'),other);assert.match(x.get('gradeSyncStatus').textContent,/Enregistrement impossible/);
});
test('Niveau · analyse depuis Progrès, mise à jour des notes et reprise après fermeture',async()=>{
 const ls=trainingAccount(),net=chessService([publicGame(51)]),x=await boot(ls,'#progress',undefined,net);await synced(x);
 x.get('gradePeriod').value='10';x.get('gradePeriod').onchange();
 const moves=['e2e4','e7e5','g1f3','b8c6','f1c4','g8f6','d2d3'];
 let count=0;x.app.eng.run=async()=>{const best=moves[count++];return {best,lines:[{d:10,pv:[best],s:{cp:25}}]};};
 await x.get('gradeAnalyze').onclick();
 assert.equal(count,7);assert.equal(x.ctx.location.hash,'#progress');assert.equal(x.app.state().coachReviews.length,1);
 assert.match(x.get('gradeRows').innerHTML,/<b>10<\/b> \/ 10/);assert.match(x.get('gradeRows').innerHTML,/Provisoire/);
 assert.match(x.get('gradeRows').innerHTML,/Aucun coup évalué/);assert.equal(x.get('gradeAnalyze').hidden,true);
 assert.match(x.get('gradeResult').textContent,/actualisées/);assert.equal(x.get('gradePeriod').value,'10');
 x.get('gradeReport').onclick();assert.equal(x.ctx.location.hash,'#coach/report');assert.match(x.get('skillRows').innerHTML,/10 \/ 10/);
 const y=await boot(ls,'#progress',undefined,net);await synced(y);
 assert.match(y.get('gradeRows').innerHTML,/<b>10<\/b> \/ 10/);assert.equal(y.app.state().coachReviews.length,1);
});
test('Niveau · limiter chaque lot et pouvoir l’arrêter sans attribuer de note inventée',async()=>{
 const x=await boot(trainingAccount(),'#progress',undefined,chessService(Array.from({length:7},(_,i)=>publicGame(i+62))));
 await synced(x);assert.equal(x.get('gradeAnalyze').textContent,'Analyser 5 parties');
 let cancel;x.app.eng.run=()=>new Promise(res=>{cancel=()=>res(null);});
 const job=x.get('gradeAnalyze').onclick();assert.equal(x.get('gradeStop').hidden,false);
 x.get('gradeStop').onclick();cancel();await job;
 assert.equal(x.app.state().coachReviews.length,0);assert.equal(x.get('gradeAnalyze').hidden,false);
 assert.equal(x.get('gradeStop').hidden,true);assert.match(x.get('gradeResult').textContent,/arrêtée/);
});
test('Niveau · Stockfish 18 évalue la partie des Noirs depuis le bouton de Progrès',async()=>{
 const {spawn}=require('node:child_process'),{createInterface}=require('node:readline');
 const g=publicGame(151);
 g.pgn=g.pgn.replace('[White "Alice"]','[White "Rival"]').replace('[Black "Rival"]','[Black "Alice"]').split('\n\n')[0]+'\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0';
 const x=await boot(trainingAccount(),'#progress',undefined,chessService([g]));await synced(x);
 const processSF=spawn(process.execPath,['stockfish-18-lite-single.js'],{cwd:root,stdio:['pipe','pipe','pipe']});
 const input=createInterface({input:processSF.stdout});
 try{
  x.ctx.setTimeout=setTimeout;
  await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Stockfish ne répond pas')),15000);
   processSF.once('error',e=>{clearTimeout(timer);reject(e);});
   input.on('line',line=>{if(line==='readyok'){clearTimeout(timer);resolve();}else x.app.eng.line(line);});
   processSF.stdin.write('uci\nisready\n');
  });
  x.app.eng.w.postMessage=command=>processSF.stdin.write(command+'\n');
  await x.get('gradeAnalyze').onclick();
  const r=x.app.state().coachReviews[0];
  assert.equal(r.side,'b');assert.equal(r.n,3);
  assert.equal(r.skills.opening.n,3);assert.ok(r.skills.tactics.e>=1);
  assert.equal(r.skills.ending.n,0);assert.ok(r.errors.includes(5));
  assert.match(x.get('gradeRows').innerHTML,/6,7/);assert.match(x.get('gradeRows').innerHTML,/Aucun coup évalué/);
  const before=JSON.stringify(r),pick=key=>x.get('gradeRows').onclick(profEvent('grade',key));
  pick('ending');assert.match(x.get('gradeSource').textContent,/Exemple du prof/);
  pick('tactics');assert.match(x.get('gradeWhy').textContent,/Cf6 avec les Noirs/);
  assert.match(x.get('gradeSource').textContent,/Rival.*coup 3/);
  assert.doesNotMatch(x.get('gradeWhy').textContent,/Dxf7/);
  const p=x.app.state().mine.find(p=>p.coachEvidence?.ply===6);
  assert.equal(p.coachEvidence.reply,'h5f7');assert.equal(p.coachEvidence.tactical,true);
  x.get('gradeStart').click();
  assert.equal(x.ctx.location.hash,'#coach/prof');
  assert.equal(x.app.professor.source().orient,'w');
  assert.match(x.get('profQuestion').textContent,/Blancs/);
  await answerProfessor(x);
  assert.match(x.get('profFeedback').innerHTML,/Dxf7#.*Ton adversaire a joué ce coup/);
  assert.ok(x.app.professor.source().c.in_checkmate());
  assert.ok(C.validateBackup(C.asBackup(JSON.parse(x.ls.getItem('cc_bundle_v2'))),Chess));
  x.leave();
  const y=await boot(x.ls,'#coach/prof',undefined,{online:false});
  y.get('profStart').click();
  assert.equal(y.app.state().classroom.active.answer,'h5f7');
  y.get('profNext').click();
  assert.equal(y.app.professor.source().orient,'b');assert.equal(y.app.professor.source().c.fen(),p.fen);
  await answerProfessor(y);y.app.eng.ok=false;
  await y.get('profExplain').click();
  assert.match(y.get('profLine').innerHTML,/Partie jouée · Cf6 → Dxf7#/);
  y.get('profForward').click();y.get('profForward').click();
  assert.ok(y.app.professor.source().c.in_checkmate());
  y.get('profNext').click();
  while(y.app.state().classroom.active){await answerProfessor(y);assert.ok(y.app.state().classroom.active.answer);y.get('profNext').click();}
  assert.equal(y.get('profGradeEnd').hidden,false);y.get('profGrades').click();
  assert.equal(y.ctx.location.hash,'#progress');assert.equal(JSON.stringify(y.app.state().coachReviews[0]),before);
  assert.equal(y.app.state().coachPracticeLog.length,1);
  assert.ok(C.validateBackup(C.asBackup(JSON.parse(y.ls.getItem('cc_bundle_v2'))),Chess));
 }finally{input.close();processSF.kill();}
});
test('Prof · choisir une note sans données et demander un cours de finales dans les conseils',async()=>{
 const w=await boot(trainingAccount(),'#progress',undefined,{online:false});
 for(const [focus,category] of Object.entries({opening:'open',tactics:'tactics',strategy:'strategy',ending:'end'})){
  w.get('gradeRows').onclick(profEvent('grade',focus));
  assert.equal(w.get('gradeLesson').hidden,false);
  assert.equal(teacher.byId(w.app.professor.planGrade(focus).id).category,category);
  assert.match(w.get('gradeWhy').textContent,/Aucun coup évalué/);
  w.get('gradeRows').onclick(profEvent('grade',focus));
  assert.equal(w.get('gradeLesson').hidden,true);
 }
 w.app.go('coach/lab');w.get('labQ').value='Fais-moi travailler mes finales';
 w.get('labForm').onsubmit({preventDefault(){}});
 const bubble=w.get('labLog').childNodes.at(-1);
 assert.match(bubble.innerHTML,/Finales.*Exemple du prof/);
 bubble.querySelector('button').click();
 const a=w.app.state().classroom.active;
 assert.equal(a.focus,'ending');assert.equal(a.key,null);assert.equal(teacher.byId(a.id).category,'end');
});
test('Retour · remplacer une partie inachevée, actualiser à la main et garder le niveau tactique déjà travaillé',async()=>{
 const net=chessService([publicGame(93)]),ls=trainingAccount();
 ls.setItem('cc_state',JSON.stringify({lastSync:Date.now(),pzElo:1670,pzDone:{test:1}}));
 const a=await boot(ls,'#progress',undefined,{online:false});await synced(a);
 a.app.addGames(a.app.parsePGN(publicGame(93).pgn.replaceAll('1-0','*')));
 const b=await boot(ls,'#progress',undefined,net);await synced(b);
 assert.equal(b.app.myGames(true).length,1);assert.equal(b.app.myGames().length,1);
 assert.equal(b.app.state().pzElo,1670);
 net.list.push(publicGame(94));await b.get('gradeRefresh').onclick();
 assert.equal(b.app.myGames().length,2);assert.equal(b.app.state().pzElo,1670);
 assert.equal(b.get('gradeAnalyze').textContent,'Analyser 2 parties');
 assert.equal(b.get('gradeRefresh').disabled,false);
});
test('Prof · recalculer une seule réplique sur une ancienne analyse, sans la dévoiler ni compter une aide',async()=>{
 const w=await boot(trainingAccount(),'#home'),p=profError(w),s=w.app.state();
 assert.equal(w.get('profFind').hidden,false);
 const searched=[];
 w.app.eng.run=async(fen,opt)=>{
  searched.push([fen,opt.key,opt.depth]);
  return {best:'h5f7',lines:[{pv:['h5f7'],s:{mate:1},d:12}]};
 };
 await w.get('profFind').click();
 assert.equal(searched.length,1);assert.equal(searched[0][0],w.app.professor.source().c.fen());
 assert.deepEqual(searched[0].slice(1),['prof',12]);
 assert.equal(s.classroom.active.counter,'h5f7');assert.equal(s.classroom.active.helped.length,0);
 assert.equal(p.coachEvidence.reply,undefined);assert.equal(w.app.professor.source().orient,'w');
 assert.equal(w.get('profFind').hidden,true);assert.doesNotMatch(w.get('profQuestion').textContent,/Dxf7/);
 await answerProfessor(w);w.get('profNext').click();assert.equal(w.app.professor.source().c.fen(),p.fen);
});
test('Prof · calcul de réplique incomplet ou interrompu, conserver la question et ignorer la réponse tardive',async()=>{
 const w=await boot(trainingAccount(),'#home');profError(w);
 w.app.eng.run=async()=>({best:'h5f7',lines:[{pv:['h5f7'],s:{mate:1},d:5}]});
 await w.get('profFind').click();
 assert.equal(w.get('profChoices').hidden,false);assert.equal(w.get('profFind').hidden,false);
 assert.equal(w.app.state().classroom.active.counter,undefined);
 let resolve;w.app.eng.run=()=>new Promise(r=>resolve=r);
 const job=w.get('profFind').click();w.get('profPause').click();
 resolve({best:'h5f7',lines:[{pv:['h5f7'],s:{mate:1},d:12}]});await job;
 w.get('profStart').click();assert.equal(w.get('profFind').hidden,false);
 assert.equal(w.app.state().classroom.active.counter,undefined);
});
test('Prof · distinguer la partie d’une réplique possible quand l’adversaire a manqué le mat',async()=>{
 const data=publicGame(171);
 data.pgn=data.pgn.replace('[White "Alice"]','[White "Bob"]').replace('[Black "Rival"]','[Black "Alice"]').split('\n\n')[0]+'\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qf3 d6 1-0';
 const x=await boot(trainingAccount(),'#progress',undefined,chessService([data]));await synced(x);
 const g=x.app.myGames()[0],c=new Chess();for(const m of g.m.slice(0,5))c.move(m);
 const p={id:g.id+':5',src:'ta partie contre Bob',fen:c.fen(),moves:['g7g6'],rating:1500,coachPhase:'op',coachEvidence:{best:'g7g6',played:'g8f6',before:56,after:0,ply:6,reply:'h5f7',tactical:true}};
 x.app.state().mine.push(p);x.app.professor.correction(p);
 await answerProfessor(x);
 assert.match(x.get('profFeedback').innerHTML,/Dxf7#.*adversaire a joué Df3/);
 x.get('profNext').click();await answerProfessor(x);x.app.eng.ok=false;
 await x.get('profExplain').click();
 assert.match(x.get('profLine').innerHTML,/Partie jouée · Cf6 → Df3 → d6.*Réponse possible · Cf6 → Dxf7#.*Autre idée · g6/);
 x.get('profForward').click();x.get('profForward').click();
 assert.equal(x.app.professor.source().c.get('f3').type,'q');
 x.get('profLine').value='1';x.get('profLine').onchange();x.get('profForward').click();
 assert.ok(x.app.professor.source().c.in_checkmate());assert.equal(x.app.state().classroom.active.answer,'g7g6');
});
function voiceTest(){
 const queue=[];let current;
 const tts={SpeechSynthesisUtterance:class{constructor(text){this.text=text;}},speechSynthesis:{
  getVoices:()=>[{lang:'fr-FR',localService:true}],speak:u=>{assert.equal(current,undefined);queue.push(u);current=u;},cancel:()=>{current=undefined;}
 }};
 return {tts,queue,now:()=>current,
  next(){const u=current;current=undefined;u?.onend();},
  finish(){let steps=0;while(current&&steps++<150)this.next();assert.ok(steps<150);}
 };
}
test('Voix mobile · une partie commentée avance au fil des explications et garde les coups intacts',async()=>{
 const v=voiceTest(),x=await boot(trainingAccount(),'#ana',undefined,v);
 x.get('anaOn').checked=false;
 const moves=['e2e4','e7e5','d1h5','b8c6','f1c4','g8f6','h5f7'];
 for(const u of moves)x.app.anaMove(C.uciObj(u));
 const a=x.app.ana(),saved=JSON.stringify(a.mv);
 a.grades=[];a.grades[5]={k:'blunder',best:'g7g6',before:52,after:0,loss:52,phase:'op',reply:'h5f7',pv:['g7g6']};
 assert.equal(v.queue.length,0);assert.equal(x.get('anaTalkPanel').hidden,false);assert.equal(x.get('anaTalkGame').hidden,false);
 x.get('anaTalkGame').click();
 assert.equal(a.idx,1);assert.match(v.now().text,/pion blanc.*e quatre/);
 v.next();assert.match(v.now().text,/centrale/);assert.equal(a.idx,1);
 x.get('anaTalkPause').click();assert.equal(v.now(),undefined);
 assert.equal(x.get('anaTalkPause').textContent,'Reprendre');x.get('anaTalkPause').click();
 v.finish();
 assert.equal(a.idx,7);assert.equal(JSON.stringify(a.mv),saved);assert.ok(x.app.anaChess().in_checkmate());
 const story=v.queue.map(u=>u.text).join(' ');
 assert.match(story,/pion noir.*e cinq.*dame blanche.*ache cinq.*cavalier noir.*gé huit.*mater.*Stockfish.*gé six.*mat/i);
 assert.doesNotMatch(story,/Dxf7|Cf6|#[0-9]?|[a-h][1-8]/);
 assert.equal(x.get('anaTalkListen').hidden,false);assert.equal(x.get('anaTalkPause').hidden,true);
});
test('Voix mobile · avancer à la main, quitter la page ou ouvrir un dialogue annule la lecture',async()=>{
 const v=voiceTest(),x=await boot(trainingAccount(),'#ana',undefined,v);
 for(const u of ['e2e4','e7e5','g1f3'])x.app.anaMove(C.uciObj(u));
 for(const action of ['manual','background','dialog','tab']){
  x.get('anaFirst').click();x.get('anaTalkGame').click();const stale=v.now().onend;
  if(action==='manual')x.get('anaNext').click();
  if(action==='background')x.visible(false);
  if(action==='dialog')x.get('anaPaste').click();
  if(action==='tab')x.app.go('coach/prof');
  stale();assert.equal(v.now(),undefined,action);assert.equal(x.app.ana().idx,action==='manual'?2:1,action);
  if(action==='background')x.visible(true);
  if(action==='dialog')x.app.closeGen();
 }
});
test('Voix mobile · mode automatique, vitesse mémorisée, reprise et aucune réponse dévoilée dans un cours',async()=>{
 const v=voiceTest(),ls=trainingAccount(),w=await boot(ls,'#coach/prof',undefined,v);
 w.get('profStart').click();assert.equal(v.queue.length,0);
 const state=w.app.state(),s=teacher.build(state.classroom.active,state).steps[0];
 w.get('coachTalkListen').click();v.finish();assert.ok(v.queue.length);
 assert.equal(state.classroom.active.answer,null);assert.deepEqual([...state.classroom.active.helped],[]);
 assert.doesNotMatch(v.queue.map(u=>u.text).join(' '),/bonne réponse|solution/i);
 assert.ok(s.quiz);
 w.get('coachTalkAuto').checked=true;w.get('coachTalkAuto').onchange();
 w.get('coachTalkRate').value='slow';w.get('coachTalkRate').onchange();
 assert.equal(v.now().rate,.75);assert.equal(w.get('ciVoice').checked,true);
 await answerProfessor(w);assert.ok(v.now());w.get('coachTalkStop').click();assert.equal(v.now(),undefined);
 w.leave();const y=await boot(ls,'#ana',undefined,v);
 assert.equal(y.get('anaTalkAuto').checked,true);assert.equal(y.get('anaTalkRate').value,'slow');
 y.app.anaMove(C.uciObj('g1f3'));assert.match(v.now().text,/cavalier blanc/);assert.equal(v.now().rate,.75);
 y.get('anaTalkAuto').checked=false;y.get('anaTalkAuto').onchange();assert.equal(v.now(),undefined);
 y.app.anaMove(C.uciObj('d7d5'));assert.equal(v.now(),undefined);
 y.get('anaTalkListen').click();v.finish();
});
test('Voix mobile · les analyses libres restent sans aide et l’app fonctionne sans voix système',async()=>{
 const v=voiceTest(),x=await boot(trainingAccount(),'#ana',undefined,v);
 x.get('anaTalkAuto').checked=true;x.get('anaTalkAuto').onchange();v.finish();
 x.app.vsStart(C.START,'w',5,'free');assert.equal(x.get('anaTalkPanel').hidden,true);
 const previous=v.queue.length;await x.app.anaMove(C.uciObj('e2e4'));
 assert.equal(v.queue.length,previous);x.leave();
 const u=await boot(trainingAccount(),'#coach/prof');
 assert.equal(u.get('coachTalkPanel').hidden,true);assert.equal(u.get('ciVoice').disabled,true);
 u.get('profStart').click();assert.ok(u.get('profQuestion').textContent);
});
test('Voix mobile · une séance explique le dernier échange sans annoncer le coup suivant',async()=>{
 const v=voiceTest(),x=await boot(trainingAccount(),'#coach',undefined,v);
 await x.app.ciStart({id:'c',fen:C.START,moves:['e2e4','e7e5','g1f3','b8c6','f1c4'],topic:'opening',src:'Essai'});
 await x.app.ciMove(C.uciObj('e2e4'));x.get('coachTalkListen').click();v.finish();
 const copy=v.queue.map(u=>u.text).join(' ');
 assert.match(copy,/pion blanc.*e quatre.*centrale.*pion noir.*e cinq.*continuer/i);
 assert.doesNotMatch(copy,/cavalier blanc quitte|[a-h][1-8]/);
 assert.equal(x.app.ci().history.length,2);
});
