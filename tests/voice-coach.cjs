'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const V=require('../voice-coach.js'),C=require('../core.js'),{Chess}=require('../chess.js');
const G=require('../move-guide.js')(Chess,C,require('../academy-deep.js'));
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');

test('Voix · traduire les coups français, cases, prises, promotions, roques et échecs',()=>{
 for(const [san,spoken] of [
  ['Cf3','cavalier en effe trois'],['Dxf7#','dame prend en effe sept, échec et mat'],
  ['O-O','petit roque'],['0-0-0+','grand roque, échec'],['Re8','roi en e huit'],
  ['Tfe1','tour de effe en e un'],['Fxc4+','fou prend en cé quatre, échec'],
  ['gxh8=D+','pion de la colonne gé prend en ache huit, avec promotion en dame, échec'],
  ['Cbd2','cavalier de bé en dé deux'],['a1=C','a un, avec promotion en cavalier'],
  ['e4 e5','e quatre e cinq'],['1. e4 1... e5 2. Cf3','e quatre e cinq cavalier en effe trois'],
  ['8,5 / 10','8,5 sur 10'],['Fou en c4.','Fou en cé quatre.']
 ])assert.equal(V.spoken(san),spoken,san);
 assert.doesNotMatch(V.spoken('Le coup Dxf7# vient après Cf6.'),/[0-9#+]/);
 assert.ok(V.phrases('Un essai. '+'Déplace la dame. '.repeat(60)).every(p=>p.length>0&&p.length<=175));
});
test('Voix · la dame blanche, la tour noire et les coups spéciaux ont une annonce compréhensible',()=>{
 const c=new Chess();for(const m of ['e4','e5','Qh5','Nc6','Bc4','Nf6'])c.move(m);
 assert.equal(V.announce(c.move('Qxf7#')),'La dame blanche prend le pion en f7.');
 assert.equal(V.announce({piece:'r',color:'b',from:'f8',to:'e8'}),'La tour noire quitte f8 pour aller en e8.');
 assert.equal(V.announce({piece:'k',color:'w',flags:'k'}),'Les Blancs font le petit roque.');
 assert.equal(V.announce({piece:'k',color:'b',flags:'q'}),'Les Noirs font le grand roque.');
 assert.match(V.announce({piece:'p',color:'b',from:'b2',to:'b1',promotion:'r'}),/se transforme en tour/);
 const ep=new Chess();for(const m of ['e4','a5','e5','d5'])ep.move(m);
 assert.match(V.announce(ep.move('exd6')),/en passant.*d6/);
});
test('Voix · une faute qui autorise un mat expliqué sans attribuer la réplique au joueur',()=>{
 const c=new Chess();for(const m of ['e4','e5','Qh5','Nc6','Bc4'])c.move(m);
 const fen=c.fen(),move=c.move('Nf6');
 const lesson=V.explain(G,{fen,move,x:{k:'blunder',best:'g7g6'},reply:'h5f7',pv:['g7g6']});
 assert.match(lesson,/Blancs peuvent.*mater.*dame blanche prend.*f7.*fou en c4.*Stockfish.*pion noir.*g6.*Avant de jouer/i);
 assert.doesNotMatch(lesson,/ont joué|ont répondu/);
 for(const x of [undefined,{k:'unknown',best:'g7g6'},{k:'mistake',best:'a1a8'}])
  assert.doesNotMatch(V.explain(G,{fen,move,x}),/Stockfish|gaffe|erreur|conseille/);
 assert.equal(V.explain(G,{fen,move:'a1a8'}),'');
 assert.match(V.explain(G,{fen:C.START,move:'e4',x:{k:'best',best:'e2e4'}}),/premier choix.*centrale.*d5/);
});
test('Voix · choix français local en priorité et réglages persistants compatibles',()=>{
 const local={lang:'fr_FR',localService:true},other={lang:'fr-CA',localService:true};
 assert.equal(V.bestVoice([{lang:'en-US',default:true},{lang:'fr-FR',default:true},other,local]),local);
 assert.equal(V.bestVoice([{lang:'fr-FR',localService:false},other]),other);
 assert.equal(V.bestVoice([{lang:'de'}]),undefined);
 assert.equal(C.validPref({coachVoice:true}).coachRate,'calm');assert.equal(C.validPref({coachRate:'50'}).coachRate,'calm');
 const backup={app:'coach-echecs',v:2,profile:null,state:C.defaults(),pref:{coachVoice:true,coachRate:'slow'}};
 assert.equal(C.validateBackup(backup,Chess).pref.coachRate,'slow');
 backup.pref.coachRate='invalide';assert.throws(()=>C.validateBackup(backup,Chess),/préférences/);
});
test('Voix · pause, reprise et vitesse sans laisser parler deux phrases à la fois',()=>{
 const queue=[],changes=[];
 const host={SpeechSynthesisUtterance:class{constructor(t){this.text=t;}},speechSynthesis:{speak:u=>queue.push(u),cancel:()=>{}}};
 let rate='calm';
 const speaker=V.player(host,()=>rate,s=>changes.push(s));
 speaker.start('Cf3. Observe la case e5.');
 assert.equal(queue.length,1);const late=queue[0].onend;
 assert.equal(queue[0].rate,.9);assert.equal(queue[0].lang,'fr-FR');
 speaker.pause();late();assert.equal(queue.length,1);assert.ok(changes.at(-1).paused);
 speaker.pause();assert.equal(queue[1].text,queue[0].text);
 rate='slow';speaker.restart();assert.equal(queue[2].rate,.75);
 queue[2].onend();assert.equal(queue[3].text,'Observe la case e cinq.');
 const old=queue[3].onend;speaker.start('Autre idée.');old();assert.equal(queue.length,5);
 queue.at(-1).onerror();assert.equal(speaker.active(),false);assert.match(changes.at(-1).message,/indisponible/);
 speaker.start('Reprendre.');queue.at(-1).onend();assert.equal(speaker.active(),false);
});
test('Voix · dégradation explicite si la synthèse est absente ou échoue',()=>{
 for(const host of [{},{speechSynthesis:{speak(){throw Error('refus');}},SpeechSynthesisUtterance:class{}}]){
  let last;const p=V.player(host,()=>'',e=>last=e);
  p.start('Essai');assert.equal(p.active(),false);assert.match(last.message,/indisponible/);
 }
 assert.doesNotMatch(read('voice-coach.js'),/fetch\(|getUserMedia|SpeechRecognition|XMLHttpRequest/);
});

test('Voix intégrée · le vrai moteur français produit du son pour deux explications différentes',async()=>{
 const vm=require('node:vm'),results=[],loads=[];
 const ctx=vm.createContext({
  console:{warn(){},log(){}},
  importScripts:p=>vm.runInContext(read('voix-fr/'+p),ctx),
  fetch:async p=>{loads.push(p);return {ok:true,json:async()=>JSON.parse(read('voix-fr/'+p))};},
  self:{postMessage:m=>results.push(m)}
 },{codeGeneration:{strings:false,wasm:false}});
 vm.runInContext(read('voix-fr/worker.js'),ctx);
 for(const [id,text] of [V.announce({piece:'n',color:'w',from:'g1',to:'f3'}),'La dame prend en f7. Échec et mat.'].entries()){
  await ctx.self.onmessage({data:{id,text:V.spoken(text),rate:.9}});
  const r=results.at(-1),bytes=Buffer.from(r.wav);
  assert.equal(r.id,id);assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WAVE');
  assert.ok(bytes.length>44100);assert.ok(bytes.subarray(44).some(b=>b!==0));
 }
 assert.notEqual(results[0].wav.byteLength,results[1].wav.byteLength);
 assert.deepEqual(loads,['./mespeak_config.json','./fr.json']);
 assert.ok(fs.statSync(path.join(__dirname,'..','voix-fr','cavalier.mp3')).size>30000);
});
test('Voix intégrée · démarrage à la demande, reprise du bon coup et arrêt sans lecture tardive',async()=>{
 let native,worker,pausedStop=0,stopped=0,closed=0;
 const audio=[],packets=[],changes=[];
 const host={document:{hidden:false},SpeechSynthesisUtterance:class {},
  speechSynthesis:{speak:u=>native=u,cancel(){},getVoices:()=>[{lang:'fr-FR',localService:true}]},
  Worker:class {
   constructor(url){assert.equal(url,'voix-fr/worker.js');worker=this;}
   postMessage(msg){packets.push(msg);}
   terminate(){closed++;}
  },
  AudioContext:class {
   state='running';async decodeAudioData(p){return p;}
   createBufferSource(){return {connect(){},disconnect(){},start(){audio.push(this);},stop(){stopped++;}};}
   close(){pausedStop++;}
  }
 };
 const p=V.player(host,()=>'slow',s=>changes.push(s));
 p.start('Cf3. Le cavalier attaque e5.');
 assert.equal(worker,undefined);
 const late=native.onend;native.onerror();late();
 assert.equal(packets.length,1);assert.equal(packets[0].text,'cavalier en effe trois.');
 assert.equal(packets[0].rate,.75);assert.ok(changes.at(-1).local);
 const send=packet=>worker.onmessage({data:{...packet,wav:'sample'}});
 await send(packets[0]);assert.equal(audio.length,1);
 const ended=audio[0].onended;p.pause();ended();
 assert.equal(stopped,1);assert.ok(changes.at(-1).paused);
 p.pause();await send(packets[0]);assert.equal(audio.length,1);
 await send(packets[1]);audio[1].onended();
 assert.equal(packets[2].text,'Le cavalier attaque e cinq.');
 const inFlight=send(packets[2]);host.document.hidden=true;p.stop();await inFlight;
 assert.equal(audio.length,2);assert.equal(p.active(),false);assert.equal(closed,1);assert.equal(pausedStop,1);
});
test('Voix intégrée · compatible sans synthèse système, erreur réseau signalée sans répétition',()=>{
 const changes=[];let calls=0;
 const host={Worker:class{postMessage(m){calls++;this.onmessage({data:{id:m.id,failed:true}});}terminate(){}},AudioContext:class{}};
 const p=V.player(host,()=>'calm',s=>changes.push(s));p.start('Cf3.');
 assert.equal(calls,1);assert.equal(p.active(),false);assert.match(changes.at(-1).message,/indisponible/);
});
