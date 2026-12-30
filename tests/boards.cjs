'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {Chess}=require('../chess.js');
const C=require('../core.js');
const code=fs.readFileSync(require.resolve('../app.js'),'utf8');
const segment=(from,to)=>{
 const start=code.indexOf(from),end=code.indexOf(to,start+1);
 assert.ok(start>=0&&end>start);
 return code.slice(start,end);
};
const sounds=segment('let actx=null','const allBoards=');
const motion=segment('function boardTransition','/* ---------- Import des parties');
function classes(){
 const set=new Set();
 return {add:(...keys)=>keys.forEach(k=>set.add(k)),remove:(...keys)=>keys.forEach(k=>set.delete(k)),
  toggle:(k,v)=>v?set.add(k):set.delete(k),contains:k=>set.has(k)};
}
function fixture(){
 const sprites=[],voices=[],played=[],PREF=C.validPref({});
 const document={hidden:false,addEventListener(){},body:{appendChild(){}},
  createElement:()=>({style:{},setAttribute(){},remove(){this.removed=true;},
   animate(frames,opts){this.frames=frames;this.duration=opts.duration;return {cancel(){}};}})};
 class Context{
  currentTime=1;sampleRate=44100;
  createBuffer(n,size,rate){assert.equal(n,1);assert.equal(rate,this.sampleRate);
   const v=new Float32Array(size);return {getChannelData:()=>v};}
  createGain(){return {gain:{},connect(){},disconnect(){}};}
  createBufferSource(){return {connect(g){this.out=g;},start(t){this.time=t;voices.push(this);},
   stop(){this.stopped=true;},disconnect(){}};}
 }
 const window={AudioContext:Context,matchMedia:()=>({matches:false})};
 const api=vm.runInNewContext(sounds+motion+'\n;({Board,boardSamples,boardTransition,playBoardSound,quietBoard,movingPieces})',
  {Chess,FILES:'abcdefgh',window,document,PREF,pieceSVG:key=>key,clearTimeout,setTimeout});
 const board=Object.create(api.Board.prototype),cells={};
 for(const file of 'abcdefgh')for(let r=1;r<=8;r++)cells[file+r]={dataset:{sq:file+r},classList:classes()};
 Object.assign(board,{orient:'w',sel:null,c:new Chess(),position:C.START,flights:new Set(),cells,
  render(){},o:{onMove:m=>played.push(m.from+m.to)},
  el:{animate(){},classList:classes(),appendChild:node=>sprites.push(node),setPointerCapture(){},
   getBoundingClientRect:()=>({left:10,top:20,width:320,height:320})}});
 function pointer(sq,id=1,kind='touch'){
  const [x,y]=board.xy(sq);
  return {target:{closest:()=>cells[sq]},button:0,pointerId:id,pointerType:kind,
   clientX:10+x*40,clientY:20+y*40,preventDefault(){}};
 }
 const tap=sq=>{const p=pointer(sq);board.down(p);board.up(p);};
 return {...api,board,pointer,tap,sprites,played,voices,PREF,document,window};
}
test('Les deux orientations associent exactement les 64 cases aux positions du doigt',()=>{
 const {board:b,pointer}=fixture();
 for(const side of ['w','b']){
  b.orient=side;
  for(const name in b.cells){
   const p=pointer(name);assert.equal(b.sqAt(p.clientX,p.clientY),name);
  }
  assert.equal(b.sqAt(10,20),side==='w'?'a8':'h1');
  for(const [x,y] of [[330,20],[10,340],[9,20],[11,19]])assert.equal(b.sqAt(x,y),null);
 }
});
test('Deux touchers jouent une seule fois, uniquement au relâchement sur la bonne case',()=>{
 const {board:b,pointer,tap,played}=fixture();
 tap('e2');assert.equal(b.sel,'e2');
 b.down(pointer('e4'));assert.equal(played.length,0);
 b.up(pointer('e4',2));assert.equal(played.length,0);
 b.up(pointer('e5'));assert.equal(played.length,0);
 tap('e4');assert.deepEqual(played,['e2e4']);
 b.up(pointer('e4'));assert.equal(played.length,1);
 b.selectSquare('g1');b.selectSquare('f3');assert.deepEqual(played,['e2e4','g1f3']);
});
test('Glisser, lâcher et annuler au doigt ou à la souris sans coup fantôme',()=>{
 for(const kind of ['mouse','touch']){
  const {board:b,pointer,played}=fixture();
  const p=pointer('d2',1,kind),q=pointer('d4',1,kind);
  b.down(p);b.moveP({...p,clientX:p.clientX+2});assert.equal(b.drag.on,false);
  b.moveP(q);assert.ok(b.cells.d4.classList.contains('drop-ok'));assert.equal(b.drag.lift>0,kind==='touch');
  const ghost=b.drag.g;b.cancelDrag();b.up(q);assert.ok(ghost.removed);assert.equal(played.length,0);
  b.down(p);b.moveP(q);b.up({...q,clientX:500});assert.equal(played.length,0);
  b.down(p);b.moveP(q);b.up(q);assert.deepEqual(played,['d2d4']);
  assert.ok(!b.el.classList.contains('carrying'));assert.ok(!b.cells.d4.classList.contains('drop-ok'));
  b.down(p);b.c.move('a4');b.up(q);assert.equal(played.length,1);
 }
});
test('Une analyse interrompue, un saut et une position identique ne simulent pas de déplacement',()=>{
 const {boardTransition:transition}=fixture();
 const c=new Chess(),m=c.move('e4'),fen=c.fen(),n=c.move('e5');
 assert.equal(transition(C.START,fen,null,m).back,false);
 assert.equal(transition(fen,C.START,m,null).back,true);
 assert.equal(transition(C.START,c.fen(),null,n),null);
 assert.equal(transition(fen,fen,m,m),null);
 assert.equal(transition(C.START,fen.replace(' 0 1',' 1 1'),null,m),null);
});
test('Petit et grand roques dans les deux sens, sans laisser de pièce superposée',()=>{
 for(const side of ['w','b'])for(const short of [true,false]){
  const {board:b,sprites,boardTransition}=fixture();
  b.orient=side;
  const c=new Chess('r3k2r/8/8/8/8/8/8/R3K2R '+side+' KQkq - 0 1');
  const fen=c.fen(),m=c.move(short?'O-O':'O-O-O'),rank=side==='w'?1:8;
  for(const back of [false,true]){
   sprites.length=0;
   b.animateStep(back?boardTransition(c.fen(),fen,m,null):boardTransition(fen,c.fen(),null,m));
   assert.deepEqual(sprites.map(s=>s.innerHTML),[side+'r',side+'k']);
   const king=(back?'e':short?'g':'c')+rank,rook=(back?(short?'h':'a'):(short?'f':'d'))+rank;
   assert.ok(b.cells[king].classList.contains('landing'));assert.ok(b.cells[rook].classList.contains('landing'));
   b.finishFlight();assert.ok(sprites.every(s=>s.removed));assert.equal(b.flights.size,0);
   assert.ok(!b.cells[king].classList.contains('landing'));assert.ok(!b.cells[rook].classList.contains('landing'));
  }
 }
});
test('Prise en passant sur d5, retour du pion capturé et sous-promotion',()=>{
 const {board:b,sprites}=fixture(),c=new Chess();
 for(const s of ['e4','a6','e5','d5'])c.move(s);
 const m=c.move('exd6');b.animateStep({m,back:false});
 assert.deepEqual(sprites.map(s=>s.innerHTML),['bp','wp']);
 assert.equal(sprites[0].style.top,'37.5%');assert.equal(sprites[1].style.top,'25%');
 b.finishFlight();b.animateStep({m,back:true});assert.ok(b.cells.d5.classList.contains('landing'));b.finishFlight();
 const pr=new Chess('7k/P7/8/8/8/8/8/7K w - - 0 1').move('a8=N');
 b.animateStep({m:pr,back:false});assert.equal(sprites.at(-1).innerHTML,'wp');b.finishFlight();
 b.animateStep({m:pr,back:true});assert.equal(sprites.at(-1).innerHTML,'wn');b.finishFlight();
});
test('Signaux distincts pour les deux timbres, amplitude bornée et fin silencieuse',()=>{
 const {boardSamples}=fixture();
 for(const rate of [44100,48000]){
  const signals=new Set();
  for(const kind of ['mv','cap','castle','promo','chk','mate','ok','bad','undo']){
   for(const style of ['bois','feutre']){
    const s=boardSamples(rate,kind,style);let peak=0;
    for(const v of s)peak=Math.max(peak,Math.abs(v));
    assert.ok(peak>.08&&peak<1);assert.ok(Math.abs(s.at(-1))===0);assert.ok(s.length<rate*.6);
    if(style==='bois')signals.add(Buffer.from(s.buffer).toString('base64'));
    else if(['mv','cap','castle'].includes(kind))assert.notDeepEqual(s,boardSamples(rate,kind,'bois'));
   }
  }
  assert.equal(signals.size,9);
 }
});
test('Sons du plateau, réutilisation, volume, silence et réduction des animations',()=>{
 const f=fixture(),{playBoardSound:play,PREF,voices}=f;
 play({san:'e4'});assert.equal(voices.length,1);const first=voices[0];
 PREF.volume='bas';play({san:'d5'});assert.equal(first.buffer,voices[1].buffer);
 assert.ok(first.out.gain.value>voices[1].out.gain.value);
 play({san:'Qxh7#'});assert.equal(voices.length,4);assert.ok(voices[3].time>voices[2].time);
 assert.notEqual(voices[2].buffer,first.buffer);
 play({san:'O-O'});assert.equal(voices.length,5);assert.notEqual(voices[4].buffer,first.buffer);
 play({san:'a8=Q+',promotion:'q'});assert.equal(voices.length,7);assert.ok(first.stopped);
 f.quietBoard();assert.ok(voices.every(v=>v.stopped));
 PREF.sound=false;play({san:'e4'});assert.equal(voices.length,7);
 PREF.sound=true;f.document.hidden=true;play({san:'e4'});assert.equal(voices.length,7);
 assert.ok(f.movingPieces());f.window.matchMedia=()=>({matches:true});assert.ok(!f.movingPieces());
 f.window.matchMedia=()=>({matches:false});PREF.anim=false;assert.ok(!f.movingPieces());
});
function grade(side,before,after,best,depth=12){
 const c=new Chess();if(side==='b')c.move('e4');
 const start=c.fen(),m=c.move(side==='w'?'e4':'e5');
 const a={s:before,depth,requestedDepth:12,pv:[best|| (side==='w'?'g1f3':'g8f6')]};
 return C.analyseMoves({fens:[start,c.fen()],mvs:[m],ev:[a,{s:after,depth:12,requestedDepth:12}]})[0];
}
test('Six niveaux, même barème pour les deux couleurs et aucune note en cas de calcul incomplet',()=>{
 for(const side of ['w','b']){
  const sign=side==='w'?-1:1;
  for(const [delta,kind] of [[6,'excellent'],[27,'ok'],[60,'inacc'],[120,'mistake'],[280,'blunder']]){
   const x=grade(side,{cp:0},{cp:delta*sign});assert.equal(C.moveBadgeKind(x),kind);
  }
  assert.equal(grade(side,{cp:0},{cp:0},side==='w'?'e2e4':'e7e5').k,'best');
  assert.equal(grade(side,{cp:0},{cp:0},null,9).k,'unknown');
  assert.equal(grade(side,null,{cp:0}).k,'unknown');
  assert.equal(C.moveBadgeKind(grade(side,{cp:0},{cp:120*sign},null,9)),'unknown');
  assert.equal(C.moveBadgeKind(grade(side,{cp:980},{cp:980})),'ok');
  const forced=grade(side,{cp:0},{mate:sign});assert.ok(forced.allowsMate);assert.equal(forced.k,'blunder');
  assert.equal(grade(side,{cp:980*sign},{mate:sign}).k,'mistake');
  const missed=grade(side,{mate:-sign},{cp:0});assert.ok(missed.missesMate);assert.equal(missed.k,'blunder');
 }
});
test('Notation française à l’écran, notation internationale pour l’export et réglages persistants',()=>{
 const c=new Chess(),m=c.move('Nf3');assert.equal(C.frenchSan(m.san),'Cf3');assert.match(c.pgn(),/Nf3/);
 assert.equal(C.frenchSan('Kxe7 Qh4# Ra1 Bc5 e8=N+ O-O-O'),'Rxe7 Dh4# Ta1 Fc5 e8=C+ O-O-O');
 const pref=C.validPref({soundStyle:'feutre',motion:'rapide',volume:'bas',board:'lavande'});
 assert.equal(pref.motion,'rapide');assert.equal(pref.soundStyle,'feutre');assert.equal(pref.volume,'bas');assert.equal(pref.board,'lavande');
 const old=C.validPref({sound:false,anim:false,board:'sauge',volume:'non',motion:3});
 assert.equal(old.sound,false);assert.equal(old.anim,false);assert.equal(old.board,'sauge');
 assert.equal(old.motion,'souple');assert.equal(old.volume,'normal');
});
test('Interface mobile · durée liée à la distance, capture en fin de trajet et vitesse rapide',()=>{
 const {board:b,sprites,PREF}=fixture();
 const m={from:'a1',to:'a2',piece:'r',color:'w'};
 const short=b.animateStep({m,back:false});b.finishFlight();
 const long=b.animateStep({m:{...m,to:'a8',captured:'p'},back:false});
 assert.ok(long>short&&long<=300);const [capture,move]=sprites.slice(-2);
 assert.equal(capture.duration,move.duration);assert.equal(capture.frames[1].opacity,1);
 assert.equal(capture.frames.at(-1).opacity,0);assert.equal(move.frames.at(-1).offset,1);b.finishFlight();
 PREF.motion='rapide';assert.ok(b.animateStep({m,back:false})<short);b.finishFlight();
 const castle=b.animateStep({m:{color:'w',from:'e1',to:'g1',flags:'k',piece:'k'},back:false});
 assert.ok(sprites.slice(-2).every(s=>s.duration===castle));b.finishFlight();assert.equal(b.flights.size,0);
});
