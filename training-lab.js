/* Chess Coach • calculs locaux, indexés par demi-coup et par partie terminée. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.TrainingLab=api;
})(globalThis,function(){
'use strict';
const clamp=(x,low,high)=>Math.max(low,Math.min(high,x));
const percent=(n,total)=>total?Math.round(n*100/total):null;
const fmt=x=>x==null?'—':x+' %';
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const obj=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const coord=m=>m.from+m.to+(m.promotion||'');
const playable=g=>g.r==='1-0'||g.r==='0-1'||g.r==='1/2-1/2';
const side=(g,user)=>{if(g.lichess&&/^https:\/\/lichess\.org\/[a-zA-Z0-9]{8}$/.test(g.id))user=g.lichess;return user&&g.w.toLowerCase()===user?'w':user&&g.b.toLowerCase()===user?'b':null;};
const result=(g,s)=>g.r==='1/2-1/2'?.5:(g.r==='1-0')===(s==='w')?1:0;
const opposite=s=>s==='w'?'b':'w';
const family={rapid:'Rapide',blitz:'Blitz',bullet:'Bullet',daily:'Journalier'};
const names={opening:'Ouvertures',tactics:'Tactique',strategy:'Stratégie',ending:'Finales',king:'Sécurité du roi'};
const styles={auto:'Adapté à mon niveau',attack:'Agressif',defense:'Défensif',plan:'Stratégique',surprise:'Imprévisible',classic:'Stockfish classique'};
const styleKey=x=>Object.hasOwn(styles,x)?x:'classic';
const skillFor=elo=>!elo?5:elo<900?0:elo<1400?5:elo<1850?10:elo<2250?15:20;
const values={p:1,n:3,b:3,r:5,q:9,k:0};
function affinity(Chess,fen,u,style){
 const c=new Chess(fen),m=c.move(obj(u));if(!m)return -1e5;
 const center=/^[c-f][3-6]$/.test(m.to),develop='nb'.includes(m.piece)&&/[18]/.test(m.from);
 const takes=values[m.captured]||0,castle=m.san.startsWith('O-O'),check=c.in_check();
 const king=c.board().flat().findIndex(p=>p&&p.color===c.turn()&&p.type==='k');
 const near=king!==-1&&Math.abs(king%8-(m.to.charCodeAt(0)-97))<=2&&Math.abs((8-Math.floor(king/8))-Number(m.to[1]))<=2;
 if(c.in_checkmate())return 10000;
 switch(style){
 case 'attack':return 62*check+28*near+Math.min(takes,4)*10+12*develop;
 case 'defense':return 78*castle+19*develop+14*center+Math.min(4,takes)*11-18*(m.piece==='q'&&!takes)-15*near;
 case 'plan':return 32*center+28*develop+32*castle+20*(m.piece==='p'&&center)+14*(m.piece==='r'&&!takes);
 default:return 14*center+9*develop+18*castle+5*check;
 }
}
// Scores MultiPV en perspective blanche. La marge de choix décroît avec le niveau.
function pickMove(Chess,fen,lines,best,style,skill,random=Math.random,learning=false,model=null){
 if(style==='classic'||!Object.hasOwn(styles,style)||!lines?.[0]?.s)return best;
 const sign=fen.split(' ')[1]==='w'?1:-1;
 const opts=[];
 for(const entry of lines){
  const u=entry?.pv?.[0],s=entry?.s;
  if(!s||!u||!Number.isFinite(s.cp)&&!Number.isFinite(s.mate)||entry.d+1<lines[0].d)continue;
  const bonus=affinity(Chess,fen,u,style);if(bonus< -9999)continue;
  const score=sign*(s.mate!=null?Math.sign(s.mate)*(30000-Math.abs(s.mate)):s.cp);
  opts.push({u,bonus,score});
 }
 if(!opts.length)return best;
 const max=Math.max(...opts.map(x=>x.score));
 if(Math.abs(max)>20000)return opts.find(o=>o.score===max).u;
 // À difficulté constante, moduler les écarts selon les erreurs réellement
 // relevées dans cette phase. Ne jamais fabriquer de statistique sans données.
 const rate=style==='auto'&&Number.isFinite(model?.rate)&&!learning?model.rate:null;
 const slip=rate!==null&&random()<Math.min(.4,rate);
 const margin=learning?24:slip?Math.max(110,260-5*skill):Math.max(14,195-9*skill);
 if(slip){
  const imperfect=opts.filter(o=>max-o.score>=45&&max-o.score<=margin);
  if(imperfect.length)return imperfect[Math.floor(random()*imperfect.length)]?.u||best;
 }
 const noise=learning?0:(rate===null?1:.4)*Math.max(3,105-5*skill)*(style==='surprise'?2.3:style==='auto'?1.3:.52);
 return opts.filter(o=>o.score>=max-margin).map(o=>({...o,rank:o.score+o.bonus*(learning?.64:1)+random()*noise})).sort((a,b)=>b.rank-a.rank)[0].u;
}
// Un commentaire manquant ne doit jamais décaler les pendules des coups suivants.
function clocks(pgn,sans){
 if(!pgn.includes('[%clk'))return;
 const arr=Array(sans.length).fill(null),txt=pgn.replace(/^\s*\[[^\]]*\]\s*$/gm,' ');
 let depth=0,i=-1;
 for(const [raw] of txt.matchAll(/\{[^}]*\}|;[^\n]*|\(|\)|[^\s{}();]+/g)){
  if(raw==='('){depth++;continue;}
  if(raw===')'){depth--;continue;}
  if(depth||raw[0]===';')continue;
  if(raw[0]==='{'){
   const v=raw.match(/\[%clk\s+(\d{1,4}):([0-5]\d):([0-5]\d(?:\.\d+)?)\]/);
   if(v&&i>=0&&i<arr.length)arr[i]=+v[1]*3600+v[2]*60+Number(v[3]);continue;
  }
  const token=raw.replace(/^\d+\.(?:\.\.)?/,'').replace(/\$\d+/g,'').replace(/[!?]+$/,'');
  if(token&&!/^(?:\.\.\.|1-0|0-1|1\/2-1\/2|\*)$/.test(token))i++;
 }
 return i+1===sans.length&&arr.some(Number.isFinite)?arr:undefined;
}
function clockReport(games,user,reviews,cat,cadence){
 const items=[],byId=new Map(reviews.map(r=>[r.id,r]));
 let count=0,timed=0,under=0,errors=0,fast=0;
 for(const g of games.slice(-100)){
  const s=side(g,user);
  if(!s||!playable(g)||cat(g.tc)!==cadence||!Array.isArray(g.clocks)||!/^(\d+)(\+\d+)?$/.test(g.tc))continue;
  const [base,inc=0]=g.tc.split('+').map(Number);if(!base)continue;
  const review=byId.get(g.id),marks=review?.side===s&&Array.isArray(review.errors)?review.errors:null;
  let valid=false;
  for(let i=s==='w'?0:1;i<g.m.length;i+=2){
   const before=i<2?base:g.clocks[i-2],after=g.clocks[i];
   if(!Number.isFinite(before)||!Number.isFinite(after))continue;
   const spent=before+inc-after;
   if(spent< -1||spent>before+1||after<0)continue;
   const low=before<Math.max(5,Math.min(base*.1,60),inc*2);
   const long=spent>Math.max(base*.08,inc*3,5);
   const wrong=marks?.includes(i)===true;
   valid=true;
   if(marks){
    timed++;if(low)under++;if(wrong&&low)errors++;
    if(wrong&&spent<=2&&!low)fast++;
   }
   items.push({id:g.id,date:g.d,i,move:g.m[i],spent:Math.max(0,Math.round(spent*10)/10),before,low,long,wrong});
  }
  if(valid)count++;
 }
 const longest=items.filter(x=>x.long).sort((a,b)=>b.spent-a.spent);
 const mistakes=items.filter(x=>x.wrong&&(x.low||x.spent<=2)).reverse();
 return {games:count,total:items.length,slow:longest.length,under,errors,timed,fast,items:[...new Set([...mistakes,...longest,...items.slice().sort((a,b)=>b.spent-a.spent)])].slice(0,5)};
}
function compare(games,user,reviews,cat,cadence,elo){
 const byId=new Map(reviews.map(x=>[x.id,x])),players=new Set(),rows=Object.entries(names).map(([id,label])=>({id,label,a:0,b:0,errA:0,errB:0,opponents:new Set()}));
 let count=0,eligible=0,wins=0,winning=0;
 const candidates=[];
 for(const g of games.slice().reverse()){
  const s=side(g,user);
  if(!s||!playable(g)||cat(g.tc)!==cadence||!elo||!g.we||!g.be||Math.abs(elo-g.we)>100||Math.abs(elo-g.be)>100)continue;
  if(eligible===50)break;
  eligible++;
  const r=byId.get(g.id);
  if(!r?.peer||r.side!==s||!r.skills){candidates.push(g);continue;}
  const name=(s==='w'?g.b:g.w).toLowerCase();players.add(name);count++;
  if(r.advantage){winning++;wins+=Number(result(g,s)===1);}
  for(const row of rows){
   const a=r.skills[row.id],b=r.peer[row.id];if(!a?.n||!b?.n)continue;
   row.a+=a.n;row.b+=b.n;row.errA+=a.e;row.errB+=b.e;row.opponents.add(name);
  }
 }
 return {count,eligible,candidates,players:players.size,wins,winning,rows:rows.map(r=>({
  ...r,opponents:r.opponents.size,mine:percent(r.a-r.errA,r.a),peer:r.opponents.size>=3&&Math.min(r.a,r.b)>=8?percent(r.b-r.errB,r.b):null
 }))};
}
function peerModel(games,user,reviews,cat,cadence,elo){
 const rows=compare(games,user,reviews,cat,cadence,elo).rows;
 const model={};
 for(const [phase,id] of [['op','opening'],['mid','strategy'],['end','ending']]){
  const r=rows.find(x=>x.id===id);
  if(r.peer!==null&&r.b>=24)model[phase]={rate:r.errB/r.b,n:r.b,opponents:r.opponents};
 }
 return model;
}
function monthSample(games,user,reviews,now=new Date(),days=30){
 const until=new Date(now),start=new Date(now);start.setDate(start.getDate()-days+1);
 const local=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const from=local(start),to=local(until);
 const recent=games.filter(g=>g.d>=from&&g.d<=to&&playable(g)&&side(g,user)),ids=new Map(recent.map(g=>[g.id,side(g,user)]));
 const rows=Object.entries(names).map(([id,label])=>({id,label,n:0,e:0,games:0}));
 let reviewed=0;
 for(const r of reviews){
  if(ids.get(r.id)!==r.side||!r.skills)continue;reviewed++;ids.delete(r.id);
  for(const line of rows){
   const p=r.skills[line.id];if(p){line.n+=p.n;line.e+=p.e;if(p.e)line.games++;}
  }
 }
 return {recent,reviewed,weak:rows.filter(r=>r.games>=2&&r.n>=8).sort((a,b)=>b.e/b.n-a.e/a.n)};
}
// Le premier écart de chaque partie est le seul à compter. Une erreur de notre
// joueur ne doit pas être interprétée comme une nouveauté adverse.
function gap(games,user,own,routes,records={},now=Date.now()){
 const hits=new Map();
 for(const g of games.slice(-150)){
  if(!playable(g)||side(g,user)!==own)continue;
  let matches=routes;
  for(let i=0;i<Math.min(16,g.m.length);i++){
   const possible=matches.filter(r=>r.moves.length>i);
   if(!possible.length)break;
   matches=possible.filter(r=>r.moves[i]===g.m[i]);
   if(matches.length)continue;
   if((i%2===0?'w':'b')!==own&&g.m[i+1]){
    const prefix=g.m.slice(0,i+1),key=prefix.join(' '),x=hits.get(key)||{prefix,n:0,points:0,own};
    x.n++;x.points+=result(g,own);hits.set(key,x);
   }
   break;
  }
 }
 return [...hits.values()].filter(x=>!(records[own+' '+x.prefix.join(' ')]?.due>now))
 .sort((a,b)=>(b.n+(b.n-b.points))-(a.n+(a.n-a.points))||b.n-a.n)[0]||null;
}
function scout(games,user,color){
 const sample=games.filter(g=>side(g,user)===color&&playable(g)&&g.m.length>=2).slice(-100);
 const openings=new Map(),losses=[];
 for(const g of sample){
  const sig=g.m.slice(0,Math.min(g.m.length,color==='w'?5:6)).join(' ');
  const key=g.on?.trim()||g.eco||sig.split(' ').slice(0,3).join(' ');
  const x=openings.get(key)||{key,n:0,lost:0,points:0};
  x.n++;x.lost+=Number(result(g,color)===0);x.points+=result(g,color);openings.set(key,x);
  if(result(g,color)===0)losses.push(g);
 }
 const path=[];let pool=sample,at=0;
 const sorted=[...openings.values()].sort((a,b)=>b.n-a.n||a.key.localeCompare(b.key));
 for(let i=0;i<10;i++){
  const counts=new Map();
  for(const g of pool)if(g.m[i])counts.set(g.m[i],(counts.get(g.m[i])||0)+1);
  const move=[...counts].sort((a,b)=>b[1]-a[1])[0];
  if(!move||i>1&&move[1]<2)break;
  pool=pool.filter(g=>g.m[i]===move[0]);path.push(move[0]);
  if((i%2===0?'w':'b')===color)at=path.length;
 }
 const prefix=path.slice(0,at);
 return {total:sample.length,first:sorted[0],weak:sorted.filter(x=>x.n>=3&&x.lost>=2&&x.points/x.n<.5).sort((a,b)=>a.points/a.n-b.points/b.n)[0],prefix,
  frequency:sample.filter(g=>prefix.every((m,i)=>g.m[i]===m)).length,losses:losses.length};
}
function progress(elo,target,games,me,cat,cadence){
 const base=games.filter(g=>side(g,me)&&cat(g.tc)===cadence&&playable(g)).slice(-20)
  .map(g=>side(g,me)==='w'?g.we:g.be).filter(v=>v>0);
 const delta=base.length>=2&&elo?elo-base[0]:null,gap=elo&&target?Math.max(target-elo,0):null;
 const step=gap!==null?Math.min(target,Math.floor(elo/50)*50+50):null;
 const mins=gap==null?20:gap<=75?15:gap<=200?20:30;
 return {gap,step,mins,delta,n:base.length};
}
return {clocks,clockReport,compare,peerModel,skillFor,pickMove,styleKey,styles,progress,monthSample,gap,scout,percent,norm,names,side,family,opposite,coord,obj,fmt};
});
