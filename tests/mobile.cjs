'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const C=require('../core.js'),{Chess}=require('../chess.js'),A=require('../academy.js'),D=require('../academy-deep.js'),ST=require('../strategy.js'),EF=require('../finals.js');
const source=read('app.js'),puzzles=JSON.parse(read('puzzles-db.json'));
function memoryStorage(){const map=new Map();return {get length(){return map.size;},key:i=>[...map.keys()][i],getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),map};}
async function boot(ls,hash,uid="player-one"){
 class El {constructor(id=''){this.id=id;this.dataset={};this.style={};this.className='';this.classList={add(){},remove(){},toggle(){},contains(){return false;}};this.firstChild={style:{}};this.clientWidth=320;this.checked=true;this.value='';this._html='';this.cells=[];}
 set innerHTML(v){this._html=String(v);this.cells=[...this._html.matchAll(/data-sq="([a-h][1-8])"/g)].map(m=>{const el=new El();el.dataset.sq=m[1];return el;});}
 get innerHTML(){return this._html;} click(){if(!this.disabled)return this.onclick?.();} addEventListener(){} setAttribute(){} querySelectorAll(q){return q==='.sq'?this.cells:[];} querySelector(q){if(q==='.mk'||q==='.cur')return null;if(q==='.move-quality')return this.badge||null;this.children??={};return this.children[q]??=new El();} appendChild(el){if(el.className==='move-quality'){this.badge=el;el.remove=()=>{this.badge=null;};}} scrollIntoView(){} }
 const elements=new Map([...read('index.html').matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new El(m[1])]));
 const get=id=>elements.get(id)|| (elements.set(id,new El(id)),elements.get(id));
 if(!ls.length)ls.setItem('cc_profile',JSON.stringify({user:'',time:30,goal:'elo'}));
 class WorkerMock{
  postMessage(m){if(m==='uci')queueMicrotask(()=>this.onmessage?.({data:'uciok'}));else if(m==='isready')queueMicrotask(()=>this.onmessage?.({data:'readyok'}));else if(m.startsWith('go '))queueMicrotask(()=>{this.onmessage?.({data:'info depth 15 multipv 1 score cp 20 pv e2e4 e7e5'});this.onmessage?.({data:'bestmove e2e4'});});else if(m==='stop')queueMicrotask(()=>this.onmessage?.({data:'bestmove e2e4'}));}
  terminate(){}
 }
 const doc={getElementById:get,documentElement:new El(),querySelectorAll:q=>q==='details[data-full-open],details.ac-group'?[get('homeDetails'),get('homeSummary'),get('weekPanel'),get('opExtraFilters'),get('pzPersonalTools'),get('opOptions'),get('tcMenu')]:[],addEventListener(){},createElement:()=>new El(),body:new El(),hidden:false};
 const listeners={};const loc={hash,protocol:'http:',hostname:'localhost'};const ctx=vm.createContext({document:doc,window:{scrollTo(){},innerWidth:390},chessCoachLocalId:uid,location:loc,history:{replaceState(a,b,v){loc.hash=v;},pushState(a,b,v){loc.hash=v;}},navigator:{},localStorage:ls,CoachCore:C,CoachAcademy:A,CoachAcademyDeep:D,CoachStrategy:ST,CoachFinals:EF,Chess,console,Worker:WorkerMock,ResizeObserver:class{observe(){}},fetch:async()=>{return {ok:true,json:async()=>puzzles};},setTimeout:(fn,delay)=>setTimeout(fn,Math.min(delay,20)),clearTimeout,requestAnimationFrame:()=>{},addEventListener:(k,fn)=>{listeners[k]=fn;},URL,AbortController,confirm:()=>true});
 vm.runInContext(read('data.js'),ctx);vm.runInContext(read('move-guide.js'),ctx);
vm.runInContext(source.replace(/\n}\s*$/,'\nglobalThis.app={go,eng,mobile,workMeter,tcStart,tcStop,tcNext,tcFinish,tc:()=>tcSession,strategyStart,strategyAnswer,strategyMove,strategyHint,strategy:()=>strategy,anaChess,anaMove,vsStart,vsPause,vsResume,vsFinish,ana:()=>ana,board:()=>anaBoard,acStart,acMove,acNext,acAnswer,acExamStart,ac:()=>ac,ogMove,og:()=>og,pzNext,pzMove,pz:()=>pz,egStart,efAnswer,efQuizNext,eg:()=>eg,ciSessionStart,ciSessionResume,ciHint,ciMove,ci:()=>ci,state:()=>S,profile:()=>profile};\n}'),ctx);
 const app=ctx.app;await app.eng.ready;
 return {app,get,ls,leave:()=>listeners.pagehide(),ctx};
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
