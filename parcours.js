/* Le mode découverte ne connaît ni le compte ni les parties privées. */
(function(host,factory){
 const path=factory();
 if(typeof module==='object'&&module.exports)module.exports=path;
 else host.CoachPath=path;
})(globalThis,function(){
'use strict';
const first=['pion-double','capture-pion','cavalier-regles','fou-regles','tour-regles','dame-capture','roi-capture','parer-echecs','roque','promotion','cavalier-echecs','mat'];
const categories=['rules','open','tactics','strategy','end'];
const topic=id=>({opening:'open',tactics:'tactics',strategy:'strategy',ending:'end'})[id];
function priority(rows=[]){
 return topic(rows.filter(r=>r.reliable&&Number.isFinite(r.score)&&categories.includes(topic(r.id))).sort((a,b)=>a.score-b.score)[0]?.id)||'';
}
function day(d=new Date()){
 return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
}
// Un ordre reproductible même quand plusieurs élèves ouvrent le défi sur des téléphones différents.
function playlist(lessons,category,seed=day(),level=3){
 const pool=lessons.filter(l=>l.level<=level&&(!category||l.category===category));
 let state=seed>>>0;
 for(let i=pool.length-1;i>0;i--){
  state=(Math.imul(state,1664525)+1013904223)>>>0;
  const j=state%(i+1);
  [pool[i],pool[j]]=[pool[j],pool[i]];
 }
 return pool.length?pool:lessons.slice();
}
function challenge(base,id,lessons){
 if(!lessons.some(l=>l.id===id))throw Error('Exercice inconnu');
 const url=new URL('jouer.html',base);
 url.searchParams.set('defi',id);
 return url.href;
}
function asMove(s){
 return {from:s.slice(0,2),to:s.slice(2,4),promotion:s[4]||undefined};
}
// Un code de retour contient la ligne effectivement jouée, jamais de nom d’élève.
// C'est une autoévaluation, sans garantie d'identité ou de temps passé.
function report(id,moves,hints){
 return ['CC1',id,moves.join('.'),Math.min(99,hints)].join('/');
}
function verify(code,lessons,Chess){
 const m=String(code).trim().match(/^CC1\/([a-z0-9-]{1,60})\/([a-h][1-8][a-h][1-8][qrbn]?)\.([a-h][1-8][a-h][1-8][qrbn]?)\/(\d{1,2})$/);
 const lesson=m&&lessons.find(l=>l.id===m[1]);if(!lesson)return null;
 const {fen,line}=lesson.study,c=new Chess(fen);
 if(m[2]!==line[0]||!c.move(asMove(m[2]))||!c.move(asMove(line[1]))||!c.move(asMove(m[3])))return null;
 if(m[3]!==line[2]){
  const expected=new Chess(fen);line.forEach(x=>expected.move(asMove(x)));
  if(!expected.in_checkmate()||!c.in_checkmate())return null;
 }
 return {id:lesson.id,help:Number(m[4]),moves:[m[2],m[3]]};
}
function botLevel(base,history,style){
 const recent=history.filter(g=>g.style===style&&['1-0','0-1','1/2-1/2'].includes(g.result)).slice(-4);
 if(recent.length<3)return base;
 const scores=recent.map(g=>g.result==='1/2-1/2' ? 0.5 : Number((g.result==='1-0')===(g.side==='w')));
 const rate=scores.reduce((a,b)=>a+b,0)/scores.length;
 const last=recent.at(-1).skill;
 return Math.min(20,Math.max(0,([0,5,10,15,20].includes(last)?last:base)+(rate>=.75?5:rate<=.25?-5:0)));
}
return {first,categories,priority,day,playlist,challenge,report,verify,asMove,botLevel};
});
