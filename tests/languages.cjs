'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const L=require('../i18n.js');
const V=require('../voice-coach.js');
const keys=require('../i18n/source.json');
const load=code=>require('../i18n/'+code+'.json');
const codes=Object.keys(L.languages);
const sentences={fr:'Le cavalier blanc quitte g1 pour aller en f3.'};
const squareList=s=>(s.match(/[a-h][1-8]/g)||[]).sort().join(' ');
const clean=s=>s.replace(/[\u2066-\u2069]/g,'');
test('Dix langues, avec une seule version de chaque texte source et un catalogue cohérent',()=>{
 assert.equal(codes.length,10);
 assert.equal(keys.length,new Set(keys.map(L.normalize)).size);
 assert.throws(()=>L.build('en',keys,{lang:'en',values:[]}));
 assert.throws(()=>L.build('en',keys,load('es')));
 assert.equal(L.t('Écouter le prof'),'Écouter le prof');
 assert.deepEqual(codes.filter(c=>L.direction(c)==='rtl'),['ar','ur']);
});
for(const code of codes.filter(c=>c!=='fr')){
 test(code+' · textes, notation, questions et annonces des coups',()=>{
  const pack=load(code),t=L.build(code,keys,pack);
  keys.forEach((s,i)=>{
   const v=pack.values[i];
   assert.equal(squareList(v),squareList(s),s+' → '+v);
   if(/@[a-z]/.test(s)&&!s.includes('@email'))
    assert.deepEqual(v.match(/@[a-z]+/g).sort(),s.match(/@[a-z]+/g).sort());
   assert.doesNotMatch(v,/[<>{}\\⁇�]|X[4-9]\d/);
  });
  const a=V.announce({piece:'n',from:'g1',to:'f3',color:'w'});
  const line=t.render(a);
  assert.ok(line.includes(t.term('cavalier')));
  assert.equal(squareList(line),'f3 g1');
  assert.equal(t.render('Voix intégrée · '+a),t.term('Voix intégrée')+' · '+line);
  assert.equal(clean(t.render('1. e4 e5 2. Cf3')),'1. e4 e5 2. Nf3');
  assert.equal(clean(t.render('Dxf7#')),'Qxf7#');
  assert.equal(clean(t.render('gxh8=D+')),'gxh8=Q+');
  assert.equal(t.render('Chess Coach'),'Chess Coach');
  assert.equal(t.render('pion@example.com'),'pion@example.com');
  assert.notEqual(t.render('Écouter ce coup'),'Écouter ce coup');
  assert.match(t.question(pack.intents[0][1][0]),/^pourquoi/);
  for(const s of ['Joue ta dame en h4','De e2 à e4.','Le fou en f4 vise la dame en d6.','Les Blancs peuvent prendre la tour en h8 par Dxh8+.','Le roi quitte le centre pour g1. La tour rejoint f1 dans le même coup.','Depuis f3, le cavalier contrôle d4 et e5 au centre.',V.announce({piece:'p',color:'b',from:'c2',to:'d1',captured:'r',promotion:'q'}),V.announce({piece:'p',color:'w',from:'e5',to:'d6',captured:'p',flags:'e'}),'Les Noirs font le grand roque.']){
   const result=t.render(s);
   assert.notEqual(result,s);
   assert.doesNotMatch(result,/@\w+|undefined|\{|\b(quitte|joue|prend|donne|soutient|depuis|prennent|contrôle|cavalier)\b/i);
   assert.equal(squareList(result),squareList(s));
  }
  sentences[code]=t.spoken(line);
  assert.doesNotMatch(sentences[code],/[a-h][1-8]|[\u2066-\u2069]/);
  assert.ok(sentences[code].includes(pack.sound.ranks[2]));
 });
}
test('Voix du téléphone dans la langue choisie et arrêt pendant un changement de langue',()=>{
 const voice={lang:'es_ES',localService:true};
 assert.equal(V.bestVoice([{lang:'fr-FR',default:true},voice],'es-ES'),voice);
 assert.equal(V.bestVoice([{lang:'zh-HK'}],'zh-CN'),undefined);
 assert.equal(V.bestVoice([{lang:'cmn-CN'}],'zh-CN').lang,'cmn-CN');
 const es=L.build('es',keys,load('es'));
 let said,cancelled=false,stop;
 const host={CoachLang:{lang:'es',locale:'es-ES',t:es.render,spoken:es.spoken},
  SpeechSynthesisUtterance:class{constructor(text){this.text=text;}},
  speechSynthesis:{getVoices:()=>[voice],speak:u=>said=u,cancel:()=>{cancelled=true;}},
  addEventListener:(name,f)=>{if(name==='coachlanguagechanging')stop=f;}};
 const reader=V.player(host,()=>'calm',()=>{});
 reader.start(sentences.fr);
 assert.ok(reader.active());
 stop();
 assert.equal(said.lang,'es-ES');
 assert.match(said.text,/caballo/);
 assert.equal(said.voice,voice);
 assert.equal(cancelled,true);assert.equal(reader.active(),false);
});
test('Le moteur de secours produit un WAV audible dans les dix langues',async()=>{
 const {synth}=await import('../speech/worker.js');
 for(const code of codes){
  const t=code==='fr'?null:L.build(code,keys,load(code));
  const text=t?t.spoken(t.render(sentences.fr)):V.spoken(sentences.fr);
  const wave=await synth({lang:code,text,rate:.9});
  assert.equal(Buffer.from(wave,0,4).toString(),'RIFF');
  assert.ok(wave.byteLength>22050,code);
  assert.ok(new Int16Array(wave,44).some(sample=>Math.abs(sample)>200),code);
 }
});
