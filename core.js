/* Coach d'échecs — fonctions indépendantes de l'interface, version 2 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CoachCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const defaults=()=>({pzElo:1200,pzDone:{},pzRun:0,mine:[],reviewed:{},rep:{},repSel:null,egDone:{},days:{},lastDay:null,streak:0,pzReview:{},attempts:[],coachReviews:[],rewards:rewardDefaults(),achievements:achievementDefaults(),academy:{},academyDeep:{},lessonMemory:{},academyPath:{level:'auto',category:'auto'},academyExams:{},trophies:{},trainingGames:[],coachGoals:coachGoalDefaults(),coachPractice:{},coachBadges:{},coachSession:null,classroom:{active:null,book:{}},coachPracticeLog:[],openingMixed:{stats:{},branches:{}},strategy:{},finalCourse:{lessons:{},exams:{}},tactical:tacticalDefaults(),openingLab:openingLabDefaults(),dailyActivity:{},duels:{},openingDepth:{target:0,records:{}}});
const prefDefaults=()=>({board:'bois',sound:true,soundStyle:'bois',volume:'normal',anim:true,motion:'souple',coords:true,theme:'auto',boardSize:'standard',contrast:false,targets:true,lastMove:true,largeText:false,textSize:'100',hand:'right',accent:'forest',pieces:'classic',dashboard:'balanced',statsPeriod:'30',uiMode:'simple',coachLevel:'auto',coachVoice:false,coachRate:'calm'});
const isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const text=(x,max=1000)=>typeof x==='string'&&x.length<=max;
const number=(x,min=0,max=1e12)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
const dateKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const result=r=>['1-0','0-1','1/2-1/2'].includes(r);
const userKey=u=>String(u||'').trim().toLowerCase();
const validUci=u=>typeof u==='string'&&/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u);
const uciObj=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});
function streak(state,now=new Date()){const y=new Date(now);y.setDate(y.getDate()-1);return [dateKey(now),dateKey(y)].includes(state.lastDay)?state.streak||0:0;}
// XP pédagogique, indépendant de l'Elo. Jours locaux, semaine du lundi.
const REWARD_RULES={pz:{xp:5,cap:10},ln:{xp:10,cap:3},eg:{xp:15,cap:2},an:{xp:20,cap:2}};
// A lesson is passed only with three independent first-attempt answers.
function validAcademy(progress){
 return isObj(progress)&&Object.keys(progress).length<=500&&Object.entries(progress).every(([id,x])=>/^[a-z0-9-]{1,60}$/.test(id)&&isObj(x)&&Number.isInteger(x.best)&&number(x.best,0,3)&&Number.isInteger(x.attempts)&&number(x.attempts,1,1e9)&&Number.isInteger(x.at)&&number(x.at,0,8.64e15));
}
function validAcademyDeep(p){
 return isObj(p)&&Object.keys(p).length<=500&&Object.entries(p).every(([id,x])=>!['constructor','prototype'].includes(id)&&/^[a-z0-9-]{1,60}$/.test(id)&&isObj(x)&&Number.isInteger(x.best)&&number(x.best,0,12)&&Number.isInteger(x.attempts)&&number(x.attempts,1,1e9)&&Number.isInteger(x.at)&&number(x.at,0,8.64e15));
}
function recordDeepLesson(state,id,score,now=Date.now()){
 if(typeof id!=='string'||['constructor','prototype'].includes(id)||!/^[a-z0-9-]{1,60}$/.test(id)||!Number.isInteger(score)||!number(score,0,12)||!Number.isInteger(now)||!number(now,0,8.64e15))return false;
 const a=state.academyDeep??(state.academyDeep={}),old=a[id];if(!old&&Object.keys(a).length>=500)return false;
 a[id]={best:Math.max(old?.best||0,score),attempts:Math.min(1e9,(old?.attempts||0)+1),at:now};return true;
}
function validAcademyPath(p){return isObj(p)&&['auto','1','2','3'].includes(p.level)&&['auto','rules','open','tactics','strategy','end'].includes(p.category);}
function validAcademyExams(exams){
 return isObj(exams)&&Object.keys(exams).every(k=>['1','2','3'].includes(k)&&isObj(exams[k])&&Number.isInteger(exams[k].best)&&number(exams[k].best,0,10)&&Number.isSafeInteger(exams[k].attempts)&&number(exams[k].attempts,1,1e9)&&Number.isInteger(exams[k].at)&&number(exams[k].at,0,8.64e15));
}
function recordAcademyExam(state,level,score,now=Date.now()){
 if(![1,2,3].includes(level)||!Number.isInteger(score)||!number(score,0,10)||!Number.isInteger(now)||!number(now,0,8.64e15))return false;
 const e=state.academyExams??(state.academyExams={}),old=e[level];e[level]={best:Math.max(old?.best||0,score),attempts:Math.min(1e9,(old?.attempts||0)+1),at:now};return true;
}
function recordLesson(state,id,score,now=Date.now()){
 if(typeof id!=='string'||['constructor','prototype'].includes(id)||!/^[a-z0-9-]{1,60}$/.test(id)||!Number.isInteger(score)||!number(score,0,3)||!Number.isInteger(now)||!number(now,0,8.64e15))return false;
 const a=state.academy??(state.academy={}),old=a[id];
 if(!old&&Object.keys(a).length>=500)return false;
 a[id]={best:Math.max(old?.best||0,score),attempts:Math.min(1e9,(old?.attempts||0)+1),at:now};
 return true;
}
function rewardDefaults(){return {total:0,counts:{pz:0,ln:0,eg:0,an:0},days:{}};}
function rewardId(value){
 let h=14695981039346656037n;
 for(const ch of String(value)){h=BigInt.asUintN(64,(h^BigInt(ch.codePointAt(0)))*1099511628211n);}
 return h.toString(16).padStart(16,'0');
}
const trophyKey=(kind,key)=>kind+':'+rewardId(key);
const trophyKinds=['opening','lesson','final','tactical'];
function validTrophies(map){
 return isObj(map)&&Object.keys(map).length<=6000&&Object.entries(map).every(([k,t])=>isObj(t)&&trophyKinds.includes(t.kind)&&new RegExp('^'+t.kind+':[0-9a-f]{16}$').test(k)&&text(t.title,400)&&t.title.trim()&&[1,2].includes(t.rank)&&(t.kind!=='opening'||t.rank===2)&&(t.at===null||Number.isInteger(t.at)&&number(t.at,0,8.64e15)));
}
function trophyFor(state,kind,key){return state.trophies?.[trophyKey(kind,key)]||null;}
function unlockTrophy(state,kind,key,title,rank,at=Date.now()){
 if(!trophyKinds.includes(kind)||!text(key,4500)||!key||!text(title,400)||!title.trim()||![1,2].includes(rank)||(kind==='opening'&&rank!==2)||!(at===null||Number.isInteger(at)&&number(at,0,8.64e15)))return false;
 const map=state.trophies??(state.trophies={}),id=trophyKey(kind,key),old=map[id];
 if((old?.rank||0)>=rank||(!old&&Object.keys(map).length>=6000))return false;
 map[id]={kind,title,rank,at};return true;
}
function trophySummary(state){
 const counts={opening:0,lesson:0,final:0,tactical:0},items=Object.values(state.trophies||{}).filter(t=>t&&trophyKinds.includes(t.kind)).sort((a,b)=>(b.at??-1)-(a.at??-1)||a.title.localeCompare(b.title,'fr'));
 for(const t of items)counts[t.kind]++;
 return {counts,items,gold:items.filter(t=>t.rank===2).length};
}
function rewardValid(r){
 if(!isObj(r)||!Number.isSafeInteger(r.total)||r.total<0||!isObj(r.counts)||!isObj(r.days))return false;
 const kinds=Object.keys(REWARD_RULES), entries=Object.entries(r.days);
 if(Object.keys(r.counts).length!==4||!kinds.every(k=>Number.isSafeInteger(r.counts[k])&&r.counts[k]>=0)||r.total!==kinds.reduce((n,k)=>n+r.counts[k]*REWARD_RULES[k].xp,0)||entries.length>180)return false;
 const seen={pz:0,ln:0,eg:0,an:0};
 for(const [day,events] of entries){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!isObj(events))return false;
  const counts={pz:0,ln:0,eg:0,an:0};
  for(const [id,x] of Object.entries(events)){
   if(!/^(pz|ln|eg|an):[0-9a-f]{16}$/.test(id)||x!==1)return false;
   const k=id.slice(0,2);if(++counts[k]>REWARD_RULES[k].cap)return false;seen[k]++;
  }
 }
 return kinds.every(k=>seen[k]<=r.counts[k]);
}
function recordReward(state,kind,id,eligible,now=new Date()){
 if(!eligible||!Object.hasOwn(REWARD_RULES,kind)||typeof id!=='string'||!id)return 0;
 const r=state.rewards??(state.rewards=rewardDefaults()),key=dateKey(now),rule=REWARD_RULES[kind];
 // Ne pas créditer un jour antérieur au dernier jour déjà enregistré.
 const dates=Object.keys(r.days).sort();
 if(dates.length&&key<dates.at(-1))return 0;
 const day=r.days[key]??(r.days[key]={}),event=kind+':'+rewardId(id);
 if(Object.hasOwn(day,event)||Object.keys(day).filter(k=>k.startsWith(kind+':')).length>=rule.cap)return 0;
 day[event]=1;r.counts[kind]++;r.total+=rule.xp;
 const all=Object.keys(r.days).sort();for(const d of all.slice(0,Math.max(0,all.length-180)))delete r.days[d];
 return rule.xp;
}
function rewardSummary(state,now=new Date()){
 const r=state.rewards||rewardDefaults(),today=dateKey(now),monday=new Date(now);
 monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
 const day={pz:0,ln:0,eg:0,an:0},week={...day},start=dateKey(monday);
 for(const [date,events] of Object.entries(r.days)){
  if(date<start||date>today)continue;
  for(const id of Object.keys(events)){const k=id.slice(0,2);if(!Object.hasOwn(week,k))continue;week[k]++;if(date===today)day[k]++;}
 }
 const quests=(c,weekly)=>[
  {label:'Tactiques sans indice ni erreur',n:c.pz,target:weekly?12:3,view:'puz'},
  {label:'Variantes sans aide ni erreur',n:c.ln,target:weekly?3:1,view:'open'},
  {label:'Finales sans aide',n:c.eg,target:weekly?2:1,view:'end'},
  {label:'Revues de partie complètes',n:c.an,target:weekly?2:1,view:'ana'}
 ];
 const badges=[
  ['Premiers calculs','♟',r.counts.pz,1],['Œil tactique','♞',r.counts.pz,25],
  ['Répertoire solide','♝',r.counts.ln,10],['Technicien des finales','♜',r.counts.eg,5],
  ['Esprit d’analyse','♛',r.counts.an,5],['En pleine progression','♚',r.total,500]
 ].map(([label,icon,n,target])=>({label,icon,n,target}));
 return {total:r.total,level:Math.floor(r.total/100)+1,progress:r.total%100,day:quests(day,false),week:quests(week,true),badges};
}
// V3.6 : rangs pédagogiques et collection permanente, sans toucher au calcul d'XP.
const TRAINING_RANKS=[
 [1,'Apprenti','♟'],[5,'Explorateur','♞'],[10,'Stratège','♝'],[20,'Tacticien','♜'],
 [35,'Expert du répertoire','♛'],[50,'Maître de l’entraînement','♚'],[75,'Légende','✦']
];
function trainingRank(total){
 const level=Math.floor(Math.max(0,total||0)/100)+1;
 let i=0;while(i+1<TRAINING_RANKS.length&&level>=TRAINING_RANKS[i+1][0])i++;
 const r=TRAINING_RANKS[i],next=TRAINING_RANKS[i+1];
 return {level,name:r[1],icon:r[2],next:next?{name:next[1],level:next[0],xp:Math.max(0,(next[0]-1)*100-total)}:null};
}
const ACHIEVEMENTS=[
 // id, label, icone, rareté, métrique, objectif, condition
 ['pz1','Premiers calculs','♟','common','pz',1,'Résolution sans erreur ni indice, créditée en XP'],
 ['pz25','Œil tactique','♞','rare','pz',25,'Résolutions tactiques créditées en XP'],
 ['ln10','Répertoire solide','♝','rare','ln',10,'Révisions de variante créditées en XP'],
 ['eg5','Technicien des finales','♜','rare','eg',5,'Finales créditées en XP'],
 ['an5','Esprit d’analyse','♛','rare','an',5,'Revues de partie créditées en XP'],
 ['xp500','En pleine progression','♚','rare','xp',500,'XP cumulés'],
 ['pz100','Vision tactique','⚡','epic','pz',100,'Résolutions tactiques créditées en XP'],
 ['ln50','Mémoire de fer','🧠','epic','ln',50,'Révisions de variante créditées en XP'],
 ['an20','Le débriefing','🔍','epic','an',20,'Revues de partie créditées en XP'],
 ['exam1','Premier examen','🎓','common','exams',1,'Variante distincte réussie en examen sans aide'],
 ['exam5','Mémoire d’ouverture','📖','rare','exams',5,'Variantes distinctes réussies en examen sans aide'],
 ['exam20','Bibliothèque vivante','📚','epic','exams',20,'Variantes distinctes réussies en examen sans aide'],
 ['exam50','Mémoire légendaire','💎','legendary','exams',50,'Variantes distinctes réussies en examen sans aide'],
 ['master1','Premier répertoire','🏅','common','openGold',1,'Trophée or de variante maîtrisée'],
 ['master5','Bâtisseur','🧱','rare','openGold',5,'Trophées or de variantes maîtrisées'],
 ['master20','Architecte des ouvertures','🏛️','epic','openGold',20,'Trophées or de variantes maîtrisées'],
 ['master84','Atlas des ouvertures','🗺️','legendary','openGold',84,'Trophées or de variantes distinctes, standard ou personnelles'],
 ['lesson5','Élève appliqué','✏️','rare','lessonGold',5,'Leçons distinctes réussies à 3/3'],
 ['lesson15','Académicien','📘','epic','lessonGold',15,'Leçons distinctes réussies à 3/3'],
 ['lesson36','Savant des échecs','🎓','legendary','lessonGold',36,'Leçons distinctes réussies à 3/3'],
 ['final5','Finisseur','♜','rare','finalGold',5,'Finales distinctes réussies sans aide (trophées or)'],
 ['final19','Roi des finales','👑','legendary','finalGold',19,'Finales distinctes réussies sans aide (trophées or)'],
 ['day1','Belle journée','☀️','common','days',1,'Missions quotidiennes réussies (2 objectifs sur 4)'],
 ['day7','Sept journées actives','🌟','rare','days',7,'Missions quotidiennes réussies, non nécessairement consécutives'],
 ['day30','Régularité','🔥','epic','days',30,'Missions quotidiennes réussies, non nécessairement consécutives'],
 ['week1','Semaine réussie','🗓️','common','weeks',1,'Missions hebdomadaires réussies (3 objectifs sur 4)'],
 ['week4','Un mois d’efforts','🏵️','epic','weeks',4,'Missions hebdomadaires réussies, non nécessairement consécutives'],
 ['duel1','Premier défi','⚑','common','duels',1,'Défi du jour résolu, avec ou sans aide'],
 ['duel3','Œil tactique','♞','rare','soloDuels',3,'Défis du jour résolus sans indice ni nouvel essai'],
 ['duel7','Sept sans faute','♛','epic','soloDuels',7,'Défis du jour résolus sans aide sur des jours distincts'],
 ['week12','Endurance','🏆','legendary','weeks',12,'Missions hebdomadaires réussies, non nécessairement consécutives']
];
const achievementDefaults=()=>({earned:{},day:{count:0,last:null},week:{count:0,last:null}});
const achievementIds=new Set(ACHIEVEMENTS.map(a=>a[0]));
function validAchievements(a){
 const stamp=x=>isObj(x)&&Number.isSafeInteger(x.count)&&number(x.count,0,1e6)&&(x.last===null?x.count===0:x.count>0&&typeof x.last==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.last)&&Number.isFinite(Date.parse(x.last))&&new Date(x.last).toISOString().slice(0,10)===x.last);
 return isObj(a)&&isObj(a.earned)&&Object.keys(a.earned).every(id=>achievementIds.has(id)&&Number.isSafeInteger(a.earned[id])&&number(a.earned[id],0,8.64e15))&&stamp(a.day)&&stamp(a.week);
}
function achievementMissions(state,now=new Date()){
 const r=rewardSummary(state,now),monday=new Date(now);
 monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
 const a=state.achievements||achievementDefaults();
 return {day:{key:dateKey(now),n:r.day.filter(q=>q.n>=q.target).length,target:2,stamps:a.day.count,claimed:a.day.last===dateKey(now)},
  week:{key:dateKey(monday),n:r.week.filter(q=>q.n>=q.target).length,target:3,stamps:a.week.count,claimed:a.week.last===dateKey(monday)}};
}
function achievementMetrics(state){
 const r=state.rewards||rewardDefaults(),a=state.achievements||achievementDefaults(),t=trophySummary(state).items;
 const duels=Object.values(state.duels||{});
 return {...r.counts,duels:duels.filter(v=>v==='clean'||v==='guided').length,soloDuels:duels.filter(v=>v==='clean').length,xp:r.total,exams:Object.values(state.rep||{}).filter(x=>number(x?.examAt,1,8.64e15)).length,
  openGold:t.filter(x=>x.kind==='opening'&&x.rank===2).length,lessonGold:t.filter(x=>x.kind==='lesson'&&x.rank===2).length,
  finalGold:t.filter(x=>x.kind==='final'&&x.rank===2).length,days:a.day.count,weeks:a.week.count};
}
function achievementSummary(state,now=new Date()){
 const a=state.achievements||achievementDefaults(),m=achievementMetrics(state);
 const badges=ACHIEVEMENTS.map(([id,label,icon,rarity,metric,target,condition])=>({id,label,icon,rarity,n:m[metric]||0,target,condition,earned:Object.hasOwn(a.earned,id)}));
 return {badges,earned:badges.filter(x=>x.earned).length,rank:trainingRank(state.rewards?.total||0),missions:achievementMissions(state,now)};
}
// Calcul pur : l'appelant enregistre le résultat avec la progression dans la même sauvegarde.
function advanceAchievements(state,now=new Date()){
 const old=validAchievements(state.achievements)?state.achievements:achievementDefaults();
 const next={earned:{...old.earned},day:{...old.day},week:{...old.week}},missions=achievementMissions({...state,achievements:old},now),events=[];
 for(const kind of ['day','week']){
  const m=missions[kind],s=next[kind];
  if(m.n>=m.target&&(!s.last||m.key>s.last)&&s.count<1e6){
   s.count++;s.last=m.key;events.push(kind==='day'?'Mission du jour réussie':'Mission de la semaine réussie');
  }
 }
 const metrics=achievementMetrics({...state,achievements:next});
 for(const [id,label,icon,rarity,metric,target] of ACHIEVEMENTS){
  if(!Object.hasOwn(next.earned,id)&&(metrics[metric]||0)>=target){next.earned[id]=now.getTime();events.push(label);}
 }
 return {next,events};
}

// Training games are local and never enter the Chess.com statistics.
function trainingOutcome(c){
 if(c.in_checkmate())return {result:c.turn()==='w'?'0-1':'1-0',reason:'mate'};
 if(c.in_stalemate())return {result:'1/2-1/2',reason:'stalemate'};
 if(c.insufficient_material())return {result:'1/2-1/2',reason:'material'};
 if(c.in_threefold_repetition())return {result:'1/2-1/2',reason:'repetition'};
 if(c.in_draw())return {result:'1/2-1/2',reason:'fifty'};
 return null;
}
function validTraining(g,Chess){
 if(!isObj(g)||!text(g.id,100)||!/^training-[a-z0-9-]+$/.test(g.id)||!Number.isInteger(g.at)||!number(g.at,0,8.64e15)||!text(g.start,200)||!Array.isArray(g.m)||g.m.length>1500||!['w','b'].includes(g.side)||![0,5,10,15,20].includes(g.skill)||!['guided','free'].includes(g.mode))return false;
 try{
  const c=new Chess();if(!safeFen(Chess,g.start)||!c.load(g.start)||trainingOutcome(c))return false;
  for(const m of g.m){if(!text(m,20)||trainingOutcome(c)||!c.move(m))return false;}
  const terminal=trainingOutcome(c);
  if(terminal){if(terminal.result!==g.result||terminal.reason!==g.reason)return false;}
  else if(g.reason==='resign'){if(g.result!==(g.side==='w'?'0-1':'1-0'))return false;}
  else if(g.reason!=='abandon'||g.result!=='*'||!g.m.length)return false;
  const r=g.review;
  return r===undefined||(isObj(r)&&Number.isInteger(r.n)&&number(r.n,1,g.m.length)&&Number.isInteger(r.major)&&number(r.major,0,r.n)&&number(r.quality,0,100));
 }catch{return false;}
}
function recordTraining(state,g,Chess){
 if(!validTraining(g,Chess))return false;
 const list=state.trainingGames??(state.trainingGames=[]);
 const i=list.findIndex(x=>x.id===g.id);if(i>=0)list[i]=g;else list.push(g);
 state.trainingGames=list.slice(-60);return true;
}
// Validation de position avant envoi au moteur ; pas une preuve complète de rétro-légalité.
function safeFen(Chess,fen){
 try{
  if(typeof fen!=='string'||fen.length>200||!/^[prnbqkPRNBQK1-8/]+ [wb] (?:-|K?Q?k?q?) (?:-|[a-h][36]) \d{1,5} [1-9]\d{0,5}$/.test(fen))return false;
  const [placement,side,castle,ep,half]=fen.split(' '),c=new Chess();
  if(!c.load(fen))return false;
  const pcs=placement.replace(/[^prnbqkPRNBQK]/g,''),count=p=>[...pcs].filter(x=>x===p).length;
  if(count('K')!==1||count('k')!==1||count('P')>8||count('p')>8||pcs.length>32||[...pcs].filter(x=>x===x.toUpperCase()).length>16||[...pcs].filter(x=>x===x.toLowerCase()).length>16)return false;
  const rows=placement.split('/');if(/[pP]/.test(rows[0]+rows[7]))return false;
  const is=(sq,type,color)=>{const p=c.get(sq);return p?.type===type&&p.color===color;};
  for(const [flag,king,rook,color] of [['K','e1','h1','w'],['Q','e1','a1','w'],['k','e8','h8','b'],['q','e8','a8','b']])if(castle.includes(flag)&&(!is(king,'k',color)||!is(rook,'r',color)))return false;
  if(ep!=='-'){
   const f=ep[0],victim=side==='w'?f+'5':f+'4',origin=side==='w'?f+'7':f+'2';
   if(!is(victim,'p',side==='w'?'b':'w')||c.get(ep)||c.get(origin)||Number(half)!==0)return false;
  }
  // The side that just moved cannot still be in check (also rejects adjacent kings).
  const other=new Chess(),flipped=fen.split(' ');flipped[1]=side==='w'?'b':'w';flipped[3]='-';
  if(!other.load(flipped.join(' '))||other.in_check())return false;
  return true;
 }catch{return false;}
}
const safeGameId=x=>text(x,4000)&&x.trim().length>0&&!/[\x00-\x1f\x7f]/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
function importedGameId(link,identity){
 if(safeGameId(link))return link;
 const canonical=identity.join('|');return safeGameId(canonical)?canonical:'pgn-'+rewardId(canonical);
}
function safeEngineOptions(Chess,fen,opt={}){
 if(!safeFen(Chess,fen)||!isObj(opt))return null;
 const depth=opt.depth??14,multipv=opt.multipv??1,skill=opt.skill??20,movetime=opt.movetime??0;
 if(!Number.isInteger(depth)||!number(depth,1,25)||!Number.isInteger(multipv)||!number(multipv,1,5)||!Number.isInteger(skill)||!number(skill,0,20)||!Number.isInteger(movetime)||!number(movetime,0,15000))return null;
 if(opt.searchmoves!==undefined&&(!Array.isArray(opt.searchmoves)||opt.searchmoves.length>218||!opt.searchmoves.every(validUci)))return null;
 if(opt.position!==undefined){
  if(typeof opt.position!=='string'||opt.position.length>10000||!/^position fen [^\r\n]+$/.test(opt.position))return null;
  const parts=opt.position.slice(13).split(' moves ');if(parts.length>2||!safeFen(Chess,parts[0]))return null;
  if(parts.length===2&&!/^[a-h][1-8][a-h][1-8][qrbn]?(?: [a-h][1-8][a-h][1-8][qrbn]?)*$/.test(parts[1]))return null;
  // Callers construct histories from moves validated by chess.js; reject inconsistent side.
  const ply=parts[1]?parts[1].split(' ').length:0;if(ply>1500)return null;
  const side=parts[0].split(' ')[1];if((ply%2===0?side:side==='w'?'b':'w')!==fen.split(' ')[1])return null;
 }
 return {depth,multipv,skill,movetime};
}

function legalLine(Chess,fen,moves,uci=false){try{const c=new Chess();if(!c.load(fen)||!Array.isArray(moves)||!moves.length)return false;for(const m of moves){if(typeof m!=='string'||(uci&&!validUci(m))||!c.move(uci?uciObj(m):m))return false;}return true;}catch{return false;}}
function validGame(g,Chess){return isObj(g)&&(g.lichess===undefined||gameAlias(g)&&gameSide(g,''))&&safeGameId(g.id)&&text(g.w,200)&&g.w.trim()&&text(g.b,200)&&g.b.trim()&&number(g.we,0,5000)&&number(g.be,0,5000)&&['1-0','0-1','1/2-1/2','*'].includes(g.r)&&['d','t','tc','eco','on','url','term'].every(k=>text(g[k],4000))&&Array.isArray(g.m)&&g.m.length<=1500&&legalLine(Chess,START,g.m)&&(g.clocks===undefined||Array.isArray(g.clocks)&&g.clocks.length===g.m.length&&g.clocks.every(x=>x===null||number(x,0,4e7)))&&(!g.ck||(Array.isArray(g.ck)&&g.ck.length===2&&g.ck.every(x=>x===null||number(x))));}
function plain(x,depth=0){if(depth>14)throw Error('structure trop profonde');if(x===null||typeof x==='boolean'||typeof x==='string'||(typeof x==='number'&&Number.isFinite(x)))return; if(!x||typeof x!=='object')throw Error('type invalide');for(const k of Object.keys(x)){if(['__proto__','constructor','prototype'].includes(k))throw Error('clé interdite');plain(x[k],depth+1);}}
const prefChoices={
 textSize:['100','110','120','135'],hand:['left','right'],
 volume:['bas','normal','haut'],soundStyle:['bois','feutre'],motion:['souple','rapide'],
 board:['bois','noyer','vert','bleu','gris','sauge','ardoise','ivoire','ocean','lavande','sable','graphite'],
 theme:['auto','light','dark'],boardSize:['standard','compact','large'],
 accent:['forest','ocean','plum','amber'],pieces:['classic','tokens','geometry'],
 dashboard:['balanced','learning','coach'],statsPeriod:['7','30','90'],uiMode:['simple','full'],coachLevel:['auto','beginner','intermediate','advanced'],coachRate:['slow','calm','normal','fast']
};
function prefValue(k,v){return Object.hasOwn(prefChoices,k)?prefChoices[k].includes(v):typeof v==='boolean';}
function validPref(pref){
 const result=Object.fromEntries(Object.entries(prefDefaults()).map(([k,v])=>[k,prefValue(k,pref?.[k])?pref[k]:v]));
 if(pref?.textSize==null&&pref?.largeText===true)result.textSize='120';
 result.largeText=Number(result.textSize)>=120;
 return result;
}
function dashboardOrder(mode){
 return mode==='coach'?['dashCoach','weekPanel','dashTraining','dashQuick']:mode==='learning'?['dashQuick','dashTraining','dashCoach','weekPanel']:['dashTraining','dashQuick','dashCoach','weekPanel'];
}
function validateBackup(d,Chess){
 if(!isObj(d)||d.app!=='coach-echecs'||![1,2].includes(d.v)||!isObj(d.state))throw Error('format ou version non reconnu');
 plain(d);
 const p=d.profile;if(p!==null&&(!isObj(p)||!text(p.user,100)||!['elo','open','tac','end'].includes(p.goal)||![15,20,30,45,60,90,120].includes(p.time)||!(p.baseElo==null||Number.isInteger(p.baseElo)&&number(p.baseElo,100,3200))||!(p.target==null||number(p.target,400,3000))))throw Error('profil invalide');
 if(d.pref!=null&&!isObj(d.pref))throw Error('préférences invalides');
 const pref=Object.assign(prefDefaults(),d.pref||{});
 if(d.pref?.textSize==null&&pref.largeText===true)pref.textSize='120';if(!Object.keys(prefDefaults()).every(k=>prefValue(k,pref[k])))throw Error('préférences invalides');
 const state=Object.assign(defaults(),d.state), games=d.games||[];
 if(!Array.isArray(games)||games.length>10000||!games.every(g=>validGame(g,Chess))||new Set(games.map(g=>g.id)).size!==games.length)throw Error('parties invalides');
 for(const k of ['pzElo','pzRun','streak'])if(!number(state[k]))throw Error('statistiques invalides');
 for(const k of ['pzDone','reviewed','egDone','rep','days','pzReview'])if(!isObj(state[k]))throw Error('progression invalide');
 for(const k of ['pzDone','reviewed','egDone'])if(!Object.values(state[k]).every(x=>number(x,0,2)))throw Error('progression invalide');
 if(!Object.values(state.rep).every(x=>isObj(x)&&number(x.b,0,5)&&number(x.due,-1e12,8.64e15)&&(x.examAt===undefined||number(x.examAt,1,8.64e15))))throw Error('révisions invalides');
 if(!Object.values(state.days).every(x=>isObj(x)&&['pz','ln','eg','an'].every(k=>number(x[k]))))throw Error('activité invalide');
 if(state.repSel!==null&&(!isObj(state.repSel)||!Object.values(state.repSel).every(x=>text(x,100))))throw Error('répertoire invalide');
 if(state.lastDay!==null&&!/^\d{4}-\d{2}-\d{2}$/.test(state.lastDay))throw Error('date invalide');
 if(!Array.isArray(state.mine)||!state.mine.every(p=>isObj(p)&&text(p.id,4000)&&text(p.src,4000)&&number(p.rating,0,10000)&&text(p.fen,200)&&safeFen(Chess,p.fen)&&legalLine(Chess,p.fen,p.moves,true)&&(p.coachPriority===undefined||number(p.coachPriority,0,100))&&(p.coachPhase===undefined||['op','mid','end'].includes(p.coachPhase))&&(p.coachEvidence===undefined||(isObj(p.coachEvidence)&&validUci(p.coachEvidence.played)&&validUci(p.coachEvidence.best)&&p.coachEvidence.best===p.moves[0]&&legalLine(Chess,p.fen,[p.coachEvidence.played],true)&&number(p.coachEvidence.before,0,100)&&number(p.coachEvidence.after,0,100)&&p.coachEvidence.after<=p.coachEvidence.before&&validEvidenceDetails(Chess,p)&&Number.isInteger(p.coachEvidence.ply)&&number(p.coachEvidence.ply,1,1500)))&&(!p.th||(Array.isArray(p.th)&&p.th.every(t=>text(t,100))))))throw Error('exercices invalides');
 if(state.myRep!==undefined&&(!isObj(state.myRep)||Object.entries(state.myRep).some(([k,r])=>!['w','be4','bd4'].includes(k)||!isObj(r)||!text(r.name,200)||r.side!==(k==='w'?'w':'b')||!number(r.n)||!Array.isArray(r.lines)||!r.lines.length||!r.lines.every(l=>Array.isArray(l)&&text(l[0],400)&&text(l[1],4000)&&legalLine(Chess,START,l[1].split(' ')))||!validDepthLines(Chess,r)||!Array.isArray(r.fixes)||!r.fixes.every(f=>isObj(f)&&number(f.mv)&&number(f.loss)&&text(f.played,40)&&text(f.best,40)&&['w','b'].includes(f.side)))))throw Error('répertoire personnel invalide');
 if(state.th!==undefined&&(!isObj(state.th)||!Object.values(state.th).every(x=>isObj(x)&&number(x.n)&&number(x.ok,0,x.n))))throw Error('thèmes invalides');
 if(state.phase!==undefined&&(!isObj(state.phase)||!['op','mid','end'].every(k=>isObj(state.phase[k])&&number(state.phase[k].n)&&number(state.phase[k].e,0,state.phase[k].n))))throw Error('phases invalides');
 if(state.ccStats!==undefined&&(!isObj(state.ccStats)||!Object.entries(state.ccStats).every(([k,v])=>['rapid','blitz','bullet','daily'].includes(k)&&number(v,0,5000))))throw Error('Elo invalide');
 if(state.pzHist!==undefined&&(!Array.isArray(state.pzHist)||!state.pzHist.every(x=>Array.isArray(x)&&text(x[0],10)&&number(x[1]))))throw Error('historique invalide');
 if(!Object.values(state.pzReview).every(x=>isObj(x)&&number(x.due,0,8.64e15)&&number(x.box,0,5)))throw Error('révisions tactiques invalides');
 if(!Array.isArray(state.attempts)||!state.attempts.every(x=>isObj(x)&&number(x.at,0,8.64e15)&&['clean','retry','hint','abandoned'].includes(x.kind)))throw Error('tentatives invalides');
 if(!Array.isArray(state.trainingGames)||state.trainingGames.length>60||new Set(state.trainingGames.map(g=>g?.id)).size!==state.trainingGames.length||!state.trainingGames.every(g=>validTraining(g,Chess)))throw Error('parties d’entraînement invalides');
 if(!validTactical(state.tactical))throw Error('progression tactique invalide');
 if(!validFinalCourse(state.finalCourse))throw Error('progression du parcours final invalide');
 if(!validStrategy(state.strategy))throw Error('progression stratégique invalide');
 if(!validOpeningLab(state.openingLab))throw Error('progression des positions d’ouverture invalide');
 if(!validOpeningMixed(state.openingMixed))throw Error('entraînement varié invalide');
 if(!validCoachPractice(state.coachPractice,state.coachBadges)||!validCoachSession(state.coachSession)||!validCoachPracticeLog(state.coachPracticeLog))throw Error('progression du coach interactif invalide');
 if(!validClassroom(state.classroom))throw Error('carnet du professeur invalide');
 if(!validOpeningDepth(state.openingDepth))throw Error('progression de profondeur invalide');
 if(!validDuels(state.duels))throw Error('défis quotidiens invalides');
 if(!validDailyActivity(state.dailyActivity))throw Error('activité quotidienne invalide');
 if(!validCoachGoals(state.coachGoals))throw Error('objectifs hebdomadaires invalides');
 if(!validAcademy(state.academy)||!validAcademyDeep(state.academyDeep))throw Error('progression de l’académie invalide');
 if(!validAcademyPath(state.academyPath)||!validAcademyExams(state.academyExams))throw Error('parcours ou examens de l’académie invalides');
 if(!validTrophies(state.trophies))throw Error('trophées invalides');
 if(!rewardValid(state.rewards))throw Error('récompenses invalides');
 if(!validAchievements(state.achievements))throw Error('collection de badges invalide');
 if(!validLessonMemory(state.lessonMemory))throw Error("révisions des cours invalides");
 if(state.gapPractice!==undefined){
  const valid=isObj(state.gapPractice)&&Object.keys(state.gapPractice).length<=60&&Object.entries(state.gapPractice).every(([key,v])=>{
   const [side,...prefix]=key.split(' ');
   return ['w','b'].includes(side)&&prefix.length>=1&&prefix.length<=16&&(prefix.length%2===0?'w':'b')===side&&
    isObj(v)&&Number.isSafeInteger(v.hits)&&number(v.hits,1,1e6)&&number(v.due,0,8.64e15)&&Array.isArray(v.moves)&&
    [1,3,5].includes(v.moves.length-prefix.length)&&prefix.every((m,i)=>v.moves[i]===m)&&legalLine(Chess,START,v.moves);
  });
  if(!valid)throw Error('réponses d’ouverture invalides');
 }
 if(!Array.isArray(state.coachReviews)||state.coachReviews.length>100||!state.coachReviews.every(x=>isObj(x)&&text(x.id,4000)&&number(x.at,0,8.64e15)&&['w','b'].includes(x.side)&&number(x.n,1,1500)&&number(x.quality,0,100)&&number(x.major,0,x.n)&&isObj(x.phases)&&['op','mid','end'].every(k=>isObj(x.phases[k])&&number(x.phases[k].n,0,x.n)&&number(x.phases[k].e,0,x.phases[k].n))&&(x.skills===undefined||validGameSkills(x.skills,x.n,x.major))&&(x.peer===undefined||validPeerSkills(x.peer))&&(x.errors===undefined||Array.isArray(x.errors)&&x.errors.length<=1500&&x.errors.every(i=>Number.isInteger(i)&&i>=0&&i<1500))&&(x.advantage===undefined||typeof x.advantage==='boolean')&&(x.diagnostic===undefined||validCoachGameDiagnosis(x.diagnostic,x.major))&&Object.values(x.phases).length===3&&['op','mid','end'].reduce((n,k)=>n+x.phases[k].n,0)===x.n&&['op','mid','end'].reduce((n,k)=>n+x.phases[k].e,0)===x.major))throw Error('bilans du coach invalides');
 return {profile:p,state,pref,games};
}
function createStore(ls,onError=()=>{},onSaved=null){
 const KEY='cc_bundle_v2',legacy=['profile','state','pref','games'],ARCH='cc_archive_',REC='cc_recovery_';
 const key=(prefix,user)=>prefix+encodeURIComponent(userKey(user));
 const stamp=()=>[ls.getItem(KEY),...legacy.map(k=>ls.getItem('cc_'+k))];
 let expected;try{expected=stamp();}catch(e){onError(e);}
 const conflict=()=>{const e=Error('Un autre onglet a modifié la progression. Exporte tes changements puis recharge.');e.code='CONFLICT';return e;};
 function check(){const now=stamp();if(!expected||now.some((v,i)=>v!==expected[i]))throw conflict();}
 function read(){const raw=ls.getItem(KEY);if(raw!==null){const b=JSON.parse(raw);if(!isObj(b))throw Error('stockage illisible');return b;}const out={};for(const k of legacy){const v=ls.getItem('cc_'+k);if(v!==null)out[k]=JSON.parse(v);}return out;}
 function write(value){check();ls.setItem(KEY,JSON.stringify(value));for(const k of legacy){try{ls.removeItem('cc_'+k);}catch{}}expected=stamp();return true;}
 function attempt(fn,fallback=false){try{return fn();}catch(e){onError(e);return fallback;}}
 function readSlot(prefix,user){const raw=ls.getItem(key(prefix,user));return raw===null?null:JSON.parse(raw);}
 function writeSlot(prefix,user,value){return attempt(()=>{check();ls.setItem(key(prefix,user),JSON.stringify(value));return true;});}
 function list(prefix){return attempt(()=>{const out=[];for(let i=0;i<ls.length;i++){const k=ls.key(i);if(!k?.startsWith(prefix))continue;let user;try{user=decodeURIComponent(k.slice(prefix.length));const value=JSON.parse(ls.getItem(k));if(!isObj(value))throw Error('format');out.push({user,value});}catch{out.push({user:user??k.slice(prefix.length),error:'Archive illisible'});}}return out;},[{user:'?',error:'Stockage inaccessible'}]);}
 return {
  get(k,d){return attempt(()=>{const v=read()[k];return v===undefined?d:v;},d);},
  set(k,v){
   const ok=attempt(()=>{check();return write({...read(),[k]:v});});
   if(ok&&onSaved)onSaved();
   return ok;
  },
  replace(value){return attempt(()=>write(value));},
  archive(user,value){return writeSlot(ARCH,user,value);},
  archived(user){return attempt(()=>readSlot(ARCH,user),null);},
  hasArchive(user){return attempt(()=>ls.getItem(key(ARCH,user))!==null,true);},
  archives(){return list(ARCH);},
  checkpoint(user,value){return writeSlot(REC,user,value);},
  recovery(user){return attempt(()=>readSlot(REC,user),null);},
  removeCheckpoint(user){return attempt(()=>{check();ls.removeItem(key(REC,user));return true;});},
  recoveries(){return list(REC);},
  isCurrent(){return attempt(()=>{check();return true;});},
  reset(){return attempt(()=>{check();const keys=[];for(let i=0;i<ls.length;i++)keys.push(ls.key(i));for(const k of keys)if(k===KEY||legacy.includes(k.slice(3))&&k.startsWith('cc_')||k.startsWith(ARCH)||k.startsWith(REC)||k.startsWith('cc_resume_v1:'))ls.removeItem(k);expected=stamp();return true;});}
 };
}
function asBackup(bundle,date=new Date().toISOString()){
 return {app:'coach-echecs',v:2,date,profile:bundle.profile??null,state:bundle.state,pref:bundle.pref,games:bundle.games};
}
function backupEntries(data){
 if(data?.app==='coach-echecs'&&[1,2].includes(data.v))return [data];
 if(data?.app!=='coach-echecs-device'||data.v!==1||!Array.isArray(data.profiles)||!data.profiles.length||data.profiles.length>100)throw Error('format de sauvegarde non reconnu');
 const users=new Set();for(const b of data.profiles){if(!isObj(b)||b.app!=='coach-echecs'||![1,2].includes(b.v))throw Error('profil non reconnu');const k=userKey(b.profile?.user);if(users.has(k))throw Error('profils en double');users.add(k);}
 return data.profiles;
}
function deviceBackup(current,archives,date=new Date().toISOString()){
 const active=userKey(current.profile?.user),profiles=[asBackup(current,date)],seen=new Set([active]);
 for(const x of archives){if(x.user===active)continue;if(x.error||!x.value||userKey(x.value.profile?.user)!==x.user)throw Error('Une archive est illisible : export complet impossible. Exporte les autres séparément.');
 if(seen.has(x.user))throw Error('profil en double');seen.add(x.user);profiles.push(asBackup(x.value,date));}
 if(profiles.length>100)throw Error('Trop de profils : exporte-les séparément.');
 return {app:'coach-echecs-device',v:1,date,profiles};
}
function activateLocal(store,current,target,Chess){
 const next=validateBackup(asBackup(target),Chess), from=userKey(current.profile?.user),to=userKey(next.profile?.user);
 if(!to||from===to)throw Error('Sélectionne un autre profil valide.');
 if(!store.isCurrent())throw Error('Données modifiées ailleurs.');
 if(from&&!store.archive(from,current))throw Error('Impossible de conserver le profil actif : changement annulé.');
 if(!from&&!store.checkpoint('',current))throw Error('Impossible de conserver la progression sans profil.');
 if(!store.replace(next))throw Error('Stockage plein ou indisponible : changement annulé.');
 return next;
}
function restoreLocal(store,current,backup,Chess){
 const next=validateBackup(backup,Chess),from=userKey(current.profile?.user),to=userKey(next.profile?.user);
 if(!store.isCurrent())throw Error('Données modifiées ailleurs.');
 if(from!==to){
  if(!to)throw Error('Cette sauvegarde ne contient pas de pseudo. Active un profil sans pseudo avant de l’importer.');
  if(store.hasArchive(to))throw Error('Ce profil existe déjà sur cet appareil. Active-le avant de restaurer cette sauvegarde.');
  return activateLocal(store,current,next,Chess);
 }
 const previous=store.recovery(from);
 if(!store.checkpoint(from,current))throw Error('Impossible de créer le point de restauration : import annulé.');
 if(!store.replace(next)){
  if(previous)store.checkpoint(from,previous);else store.removeCheckpoint(from);
  throw Error('Stockage plein ou indisponible : import annulé.');
 }
 return next;
}
// A personal exercise is new, due, scheduled, or an older solved exercise
// without a schedule. Legacy exercises remain usable.
function personalQueue(state,phase='all',mode='ready',now=Date.now()){
 const counts={new:0,due:0,later:0,completed:0},items=[];
 for(const p of state.mine||[]){
  const ph=p.coachPhase||phaseOf(p.fen);
  if(phase!=='all'&&ph!==phase)continue;
  const key='m'+p.id,rev=state.pzReview?.[key],done=state.pzDone?.[key];
  const status=rev?(rev.due<=now?'due':'later'):done===1?'completed':done===2?'due':'new';
  counts[status]++;
  if(mode==='replay'||(mode==='ready'&&['new','due'].includes(status))||mode===status)
   items.push({p,key,phase:ph,status,due:rev?.due??0,priority:p.coachPriority??0});
 }
 const order={due:0,new:1,later:2,completed:3};
 items.sort((a,b)=>order[a.status]-order[b.status]||b.priority-a.priority||a.due-b.due||a.key.localeCompare(b.key));
 return {counts,items};
}
function coachTrend(state){
 const recent=(state.coachReviews||[]).filter(r=>r.n>0).slice(-10);
 const newest=recent.slice(-5),older=recent.slice(0,-5);
 const group=rs=>{let n=0,e=0;for(const r of rs){n+=r.n;e+=r.major;}return {games:rs.length,n,rate:n?100*e/n:null};};
 const current=group(newest),previous=group(older);
 if(current.games<3||previous.games<3||current.n<30||previous.n<30)return null;
 return {current,previous,delta:Math.round((current.rate-previous.rate)*10)/10};
}
function plan(profile,state){const minutes=profile?.time||30;const w=({elo:[.25,.4,.15,.2],open:[.45,.3,.1,.15],tac:[.15,.6,.1,.15],end:[.15,.3,.4,.15]}[profile?.goal]||[.25,.4,.15,.2]).slice();const insight=coachInsights(state);const ph=insight.games?insight.phases:(state.phase||{});const options=[['op',0],['mid',1],['end',2]].filter(([k])=>ph[k]?.n>=12).sort((a,b)=>ph[b[0]].e/ph[b[0]].n-ph[a[0]].e/ph[a[0]].n);let reason='Plan selon ton objectif et ton temps disponible.';if(options.length&&ph[options[0][0]].e/ph[options[0][0]].n>=.10){w[options[0][1]]+=.16;reason='Temps renforcé : '+({op:'ouvertures',mid:'tactique et milieu de partie',end:'finales'}[options[0][0]])+' (erreurs observées dans tes analyses).';}if(insight.theme){w[1]+=.10;reason+=' Renforcement tactique sur un thème difficile.';}const due=Object.values(state.pzReview||{}).filter(x=>x.due<=Date.now()).length;if(due>3){w[1]+=.12;reason+=' Des problèmes attendent une révision.';}const personal=personalQueue(state,insight.priority||'all').items.length||personalQueue(state).items.length;if(personal){w[1]+=.12;reason+=' '+personal+' exercice(s) issu(s) de tes parties sont disponibles dans la priorité retenue.';}const sum=w.reduce((a,b)=>a+b,0);const min=w.map(x=>Math.floor(x/sum*minutes));let remaining=minutes-min.reduce((a,b)=>a+b,0);for(let i=0;remaining>0;i=(i+1)%4,remaining--)min[i]++;return {ln:Math.max(1,Math.round(min[0]/2.5)),pz:Math.max(1,Math.round(min[1]/1.5)),eg:Math.max(1,Math.round(min[2]/6)),an:Math.max(1,Math.round(min[3]/12)),min,reason,due,personal};}
// A smooth pedagogical evaluation index, not a calibrated win probability.
function evalIndex(s,side='w'){
 if(!s||!['w','b'].includes(side))return null;
 let v;
 if(s.mate!==undefined){const sign=s.mate===0?Math.sign(s.cp||0):Math.sign(s.mate);if(!sign)return null;v=sign;}
 else if(Number.isFinite(s.cp))v=Math.tanh(s.cp/400);
 else return null;
 return 50+50*v*(side==='w'?1:-1);
}
function phaseOf(fen){
 const [board,,,,,full]=fen.split(' ');const vals={q:9,r:5,b:3,n:3};
 let material=0;for(const c of board)material+=vals[c.toLowerCase()]||0;
 return material<=26?'end':Number(full)<=12?'op':'mid';
}
function analyseMoves(R){
 return R.mvs.map((m,i)=>{
  const a=R.ev[i], b=R.ev[i+1],before=evalIndex(a?.s,m.color),after=evalIndex(b?.s,m.color);
  const played=m.from+m.to+(m.promotion||''),best=a?.pv?.[0];
  const phase=phaseOf(R.fens[i]);
  if(before===null||after===null||!validUci(best)||[a,b].some(e=>e?.requestedDepth&&(!Number.isFinite(e.depth)||e.depth<e.requestedDepth)))return {k:'unknown',loss:null,phase,best:null};
  const loss=Math.max(0,before-after);
  let k=played===best?'best':loss>=25?'blunder':loss>=12?'mistake':loss>=5?'inacc':'ok';
  const mates=(e,winner)=>Number.isFinite(e?.s?.mate)&&evalIndex(e.s,winner)===100;
  const other=m.color==='w'?'b':'w';
  const extra={};
  if(played!==best&&mates(b,other)&&!mates(a,other)){
   extra.allowsMate=true;
   // L’indice est presque à zéro dans les positions déjà très difficiles.
   if(k==='ok'||k==='inacc')k='mistake';
  }
  if(played!==best&&mates(a,m.color)&&!mates(b,m.color))extra.missesMate=true;
  return {k,loss:played===best?0:loss,before,after,best,phase,...extra};
 });
}
// A known prefix is a catalogue match, not a proof of optimal play.
function openingPrefixes(reps){
 const out=new Set();
 for(const [key,r] of Object.entries(reps||{})){
  if(key.startsWith('my_')||!Array.isArray(r?.lines))continue;
  for(const line of r.lines){let prefix='';for(const san of String(line[1]||'').split(' ').filter(Boolean)){prefix+=(prefix?' ':'')+san;out.add(prefix);}}
 }
 return out;
}
function moveBadgeKind(evaluation,book=false,mate=false){
 if(mate)return 'mate';
 const k=evaluation?.k;
 if(['blunder','mistake','inacc'].includes(k))return k;
 if(book)return 'book';
 // Une perte minime sur une échelle déjà saturée ne prouve rien.
 if(k==='ok'&&Number.isFinite(evaluation.loss)&&evaluation.loss<1.5&&evaluation.before>8&&evaluation.before<92&&Math.abs(evaluation.after-evaluation.before)<1.5&&!evaluation.allowsMate&&!evaluation.missesMate)return 'excellent';
 return ['best','ok'].includes(k)?k:'unknown';
}
// Observations vérifiables à partir des coups légaux, sans prétendre déduire
// une intention ni prouver qu'une variante du moteur est forcée.
const COACH_PIECES={p:'pion',n:'cavalier',b:'fou',r:'tour',q:'dame',k:'roi'};
const COACH_VALUE={p:1,n:3,b:3,r:5,q:9,k:0};
const COACH_TOPICS={mate:{label:'Menaces de mat',lesson:'mat'},material:{label:'Pièces exposées et captures',lesson:'prise'},check:{label:'Échecs et sécurité du roi',lesson:'parer-echecs'},opening:{label:'Développement et centre',lesson:'developpement'},ending:{label:'Activité des pièces en finale',lesson:'roi-actif'},calculation:{label:'Calcul des variantes',lesson:'double-attaque'}};
// V4.2 — pratique du coach indépendante du classement, progression et récompenses locales.
const COACH_LABELS={mate:'Menaces de mat',material:'Captures et pièces exposées',check:'Sécurité du roi',opening:'Ouvertures et développement',ending:'Finales',calculation:'Calcul des variantes'};
const coachPracticeKey=id=>'c:'+rewardId(id);
const coachPositionId=p=>'position:'+(p?.fen||'').split(' ').slice(0,4).join(' ');
function validCoachPractice(progress,badges){
 return isObj(progress)&&Object.keys(progress).length<=2000&&Object.entries(progress).every(([k,r])=>/^c:[0-9a-f]{16}$/.test(k)&&isObj(r)&&Object.hasOwn(COACH_LABELS,r.topic)&&Number.isSafeInteger(r.attempts)&&number(r.attempts,1,1e9)&&Number.isInteger(r.clean)&&number(r.clean,0,5)&&['clean','assisted','partial'].includes(r.last)&&Number.isInteger(r.at)&&number(r.at,0,8.64e15)&&Number.isInteger(r.due)&&number(r.due,0,8.64e15)&&Number.isInteger(r.moves)&&number(r.moves,0,3))&&isObj(badges)&&Object.entries(badges).every(([t,at])=>Object.hasOwn(COACH_LABELS,t)&&Number.isInteger(at)&&number(at,0,8.64e15));
}
function recordCoachPractice(state,id,topic,kind,moves,now=Date.now()){
 if(!text(id,4500)||!id||!Object.hasOwn(COACH_LABELS,topic)||!['clean','assisted','partial'].includes(kind)||!Number.isInteger(moves)||!number(moves,0,3)||kind!=='partial'&&moves<1||!Number.isInteger(now)||!number(now,0,8.64e15-35*86400000))return null;
 const map=state.coachPractice??(state.coachPractice={}),badges=state.coachBadges??(state.coachBadges={}),key=coachPracticeKey(id),old=map[key];
 if(!old&&Object.keys(map).length>=2000||old&&now<old.at)return null;
 // Only a completed unaided session after a full review delay advances the box.
 topic=old?.topic||topic;
 let clean=old?.clean||0,due=old?.due||now;
 if(kind==='clean'){if(!old||now>=due){clean=Math.min(5,clean+1);due=now+[0,1,3,7,14,30][clean]*86400000;}}
 else if(kind==='assisted'){clean=0;due=now+3600000;}
 const last=kind==='partial'&&old?old.last:kind;
 map[key]={topic,attempts:Math.min(1e9,(old?.attempts||0)+1),clean,last,at:now,due,moves:kind==='partial'&&old?old.moves:moves};
 const mastered=Object.values(map).filter(r=>r.topic===topic&&r.clean>=2&&r.last==='clean').length;
 const earned=kind==='clean'&&mastered>=3&&!Object.hasOwn(badges,topic);
 if(earned)badges[topic]=now;
 const log=Array.isArray(state.coachPracticeLog)?state.coachPracticeLog:[];log.push({key,topic,kind,at:now});state.coachPracticeLog=log.slice(-600);
 return {entry:map[key],earned};
}
function coachPracticeProfile(state,now=Date.now()){
 return Object.entries(COACH_LABELS).map(([id,label])=>{
  const records=Object.values(state.coachPractice||{}).filter(x=>x.topic===id&&x.last!=='partial');
  const clean=records.filter(x=>x.last==='clean').length,mastered=records.filter(x=>x.clean>=2&&x.last==='clean').length,next=records.filter(x=>x.due>now).reduce((min,x)=>Math.min(min,x.due),Infinity);
  return {id,label,n:records.length,clean,mastered,due:records.filter(x=>x.due<=now).length,rate:records.length>=3?Math.round(clean/records.length*100):null,next:Number.isFinite(next)?next:null,badge:state.coachBadges?.[id]??null};
 });
}
function coachPracticeQueue(state,now=Date.now()){
 const seen=new Set(),rows=[];
 for(const p of state.mine||[]){if(!p?.coachEvidence||!text(p.id,4000)||seen.has(coachPositionId(p)))continue;seen.add(coachPositionId(p));
  const rec=state.coachPractice?.[coachPracticeKey(coachPositionId(p))],status=!rec?'new':rec.due<=now?'due':'later';
  rows.push({p,status,due:rec?.due||0,priority:p.coachPriority||0});
 }
 const order={due:0,new:1,later:2};return rows.sort((a,b)=>order[a.status]-order[b.status]||b.priority-a.priority||a.due-b.due||a.p.id.localeCompare(b.p.id));
}
// V4.3 — session planifiée, unique par position, reprise locale.
const COACH_SESSION_SIZES=[3,5,8];
function validCoachSession(s){
 if(s===null)return true;
 return isObj(s)&&Number.isSafeInteger(s.started)&&number(s.started,0,8.64e15)&&['auto',...Object.keys(COACH_LABELS)].includes(s.focus)&&COACH_SESSION_SIZES.includes(s.limit)&&Array.isArray(s.items)&&s.items.length>0&&s.items.length<=s.limit&&new Set(s.items.map(x=>x?.key)).size===s.items.length&&(s.goal===undefined||isObj(s.goal)&&Object.hasOwn(COACH_LABELS,s.goal.topic)&&Number.isInteger(s.goal.clean)&&number(s.goal.clean,1,s.items.length))&&s.items.every(x=>isObj(x)&&/^c:[0-9a-f]{16}$/.test(x.key)&&Object.hasOwn(COACH_LABELS,x.topic)&&['personal','guided'].includes(x.kind)&&text(x.sourceId,4000)&&x.sourceId.length>0&&[null,'clean','assisted','partial','skipped'].includes(x.result));
}
function coachSessionPlan(state,pool,focus='auto',priority='calculation',level=2,limit=5,now=Date.now()){
 if(!Array.isArray(pool)||!['auto',...Object.keys(COACH_LABELS)].includes(focus)||!COACH_SESSION_SIZES.includes(limit)||![1,2,3].includes(level)||!Number.isSafeInteger(now)||!number(now,0,8.64e15))return null;
 const unique=new Map();
 for(const p of pool){
  if(!p||!Object.hasOwn(COACH_LABELS,p.topic)||!text(p.fen,200)||!p.fen||!text(p.id,4000)||!p.id)continue;
  const key=coachPracticeKey(coachPositionId(p)),r=state.coachPractice?.[key],topic=r?.topic||p.topic;
  if(focus!=='auto'&&topic!==focus||r&&r.due>now)continue;
  const item={key,topic,kind:p.coachEvidence?'personal':'guided',sourceId:p.id,result:null},row={item,due:!!r,at:r?.due||0,priority:p.coachPriority||0,dist:p.coachEvidence?0:Math.abs((p.level||2)-level)};
  const previous=unique.get(key);if(!previous||previous.item.kind==='guided'&&item.kind==='personal'||previous.item.kind===item.kind&&row.dist<previous.dist)unique.set(key,row);
 }
 const rows=[...unique.values()];
 // Due items first, then personal corrections, then a mixture of recommended and other themes.
 rows.sort((a,b)=>Number(b.due)-Number(a.due)||Number(b.item.kind==='personal')-Number(a.item.kind==='personal')||Number(b.item.topic===priority)-Number(a.item.topic===priority)||b.priority-a.priority||a.dist-b.dist||a.at-b.at||a.item.key.localeCompare(b.item.key));
 const items=[],count={};
 while(rows.length&&items.length<limit){
  const first=rows[0],tier=r=>Number(r.due)*2+Number(r.item.kind==='personal');
  let i=0;
  if(focus==='auto'&&items.length){const least=Math.min(...rows.filter(r=>tier(r)===tier(first)).map(r=>count[r.item.topic]||0));i=rows.findIndex(r=>tier(r)===tier(first)&&(count[r.item.topic]||0)===least);}
  const row=rows.splice(i,1)[0];items.push(row.item);count[row.item.topic]=(count[row.item.topic]||0)+1;
 }
 if(!items.length)return null;
 const goalTopic=focus==='auto'?items[0].topic:focus,stat=coachPracticeProfile(state,now).find(x=>x.id===goalTopic);
 const fraction=stat?.rate!==null&&stat?.rate!==undefined&&stat.rate<60 ? 0.5 : level===3 ? 0.8 : 0.67;
 return {started:now,focus,limit,items,goal:{topic:goalTopic,clean:Math.max(1,Math.ceil(items.length*fraction))}};
}
function coachSessionResult(session,key,kind){
 if(!validCoachSession(session)||!session||!['clean','assisted','partial','skipped'].includes(kind))return false;
 const item=session.items.find(x=>x.key===key);if(!item||item.result!==null)return false;
 item.result=kind;return true;
}
function coachSessionSummary(session){
 const items=validCoachSession(session)&&session?session.items:[],result={total:items.length,finished:0,clean:0,assisted:0,partial:0,skipped:0};
 for(const x of items)if(x.result!==null){result.finished++;result[x.result]++;}
 return result;
}
function comparableCoachScore(a,b,side,margin=25){
 if(!a||!b||!['w','b'].includes(side)||!number(margin,0,50))return null;
 const sign=side==='w'?1:-1;
 if(Number.isFinite(a.cp)&&Number.isFinite(b.cp))return b.cp*sign>=a.cp*sign-margin;
 if(Number.isFinite(a.mate)&&Number.isFinite(b.mate)){
  const x=a.mate*sign,y=b.mate*sign;if(!x||!y)return null;
  if(x>0)return y>0&&y<=x;if(y>0)return true;return Math.abs(y)>=Math.abs(x);
 }
 // A forced winning mate cannot be replaced by an ordinary score. An ordinary score or winning mate improves on a forced loss.
 if(Number.isFinite(a.mate)&&Number.isFinite(b.cp))return a.mate*sign<0;
 if(Number.isFinite(a.cp)&&Number.isFinite(b.mate))return b.mate*sign>0;
 return null;
}
function coachEngineLine(Chess,fen,result,depth,expected){
 const line=result?.lines?.[0];if(!line||!Number.isInteger(line.d)||line.d<depth||!Array.isArray(line.pv)||!validUci(line.pv[0])||result.best!==line.pv[0]||expected&&line.pv[0]!==expected||!line.s||!(Number.isFinite(line.s.cp)||Number.isFinite(line.s.mate)))return null;
 const c=new Chess(fen),pv=[];for(const u of line.pv.slice(0,5)){if(c.game_over()||!validUci(u)||!c.move(uciObj(u)))break;pv.push(u);}
 if(!pv.length)return null;return {pv,s:line.s,d:line.d};
}
// Garder la SAN internationale en mémoire et dans les PGN. Traduire seulement à l’affichage.
function frenchSan(san){
 return san.replace(/[KQRBN]/g,p=>({K:'R',Q:'D',R:'T',B:'F',N:'C'})[p]);
}
function coachMoveFacts(Chess,fen,played,best,reply=null,phase=phaseOf(fen)){
 try{
  if(!validUci(played)||!safeFen(Chess,fen))return null;
  const c=new Chess(fen),m=c.move(uciObj(played));if(!m)return null;
  const after=c.fen(),a=new Chess(fen),b=validUci(best)?a.move(uciObj(best)):null;
  const facts=[],alternatives=[],threats=[];let topic=null;
  const desc=x=>COACH_PIECES[x]||'pièce';
  const describe=(move,board,out)=>{
   if(move.captured)out.push('Capture : '+desc(move.captured)+' sur '+(move.flags.includes('e')?move.to[0]+move.from[1]:move.to)+'.');
   if(board.in_checkmate())out.push('Échec et mat.');
   else if(board.in_check())out.push('Échec au roi adverse.');
   if(move.promotion)out.push('Promotion en '+desc(move.promotion)+'.');
   if(move.flags.includes('k')||move.flags.includes('q'))out.push('Roque : roi et tour repositionnés.');
  };
  describe(m,c,facts);if(b)describe(b,a,alternatives);
  let response=null;
  if(!c.game_over()){
   const legal=c.moves({verbose:true});
   const mates=legal.filter(v=>v.san.endsWith('#'));
   if(mates.length){topic='mate';threats.push('L’adversaire dispose d’un mat en un : '+mates.slice(0,3).map(v=>frenchSan(v.san)).join(', ')+'.');}
   const exposed=[];
   // Seules les captures légales et les recaptures immédiatement disponibles sont testées.
   for(const v of legal.filter(v=>v.captured&&(COACH_VALUE[v.captured]||0)>=3)){
    const z=new Chess(after);z.move(v);
    const rec=z.moves({verbose:true}).some(r=>r.to===v.to&&r.captured);
    if(!rec)exposed.push(v);
   }
   exposed.sort((x,y)=>COACH_VALUE[y.captured]-COACH_VALUE[x.captured]);
   if(exposed.length){if(!topic)topic='material';const v=exposed[0];threats.push('Capture légale à surveiller : '+frenchSan(v.san)+' ('+desc(v.captured)+'), sans recapture immédiate sur '+v.to+'.');}
   if(validUci(reply)){
    const z=new Chess(after),r=z.move(uciObj(reply));
    if(r){response={san:r.san,from:r.from,to:r.to,facts:[]};describe(r,z,response.facts);if(!topic&&z.in_check())topic='check';}
   }
  }
  if(b&&b.san.endsWith('#')&&!m.san.endsWith('#')){topic='mate';alternatives.push('Le coup proposé termine immédiatement la partie, contrairement au coup joué.');}
  if(!topic&&b?.captured&&COACH_VALUE[b.captured]>=3&&!m.captured){topic='material';alternatives.push('Le coup proposé réalise une capture que le coup joué ne réalise pas.');}
  topic=topic||(phase==='op'?'opening':phase==='end'?'ending':'calculation');
  return {played:m.san,best:b?.san||null,after,facts,alternatives,threats,response,topic,...COACH_TOPICS[topic]};
 }catch{return null;}
}
function coachHabits(Chess,mine){
 const seen=new Set(),counts={};let sample=0;
 for(const p of (Array.isArray(mine)?mine:[]).slice(-80).reverse()){
  if(sample>=30)break;
  const e=p?.coachEvidence;if(!e||!/^ta partie contre |^entraînement Stockfish/.test(p.src||''))continue;
  const key=p.fen+'|'+e.played;if(seen.has(key))continue;seen.add(key);
  const x=coachMoveFacts(Chess,p.fen,e.played,e.best,null,p.coachPhase);
  if(!x)continue;sample++;if(!['mate','material','check'].includes(x.topic))continue;
  counts[x.topic]=(counts[x.topic]||0)+1;
 }
 return {sample,patterns:Object.entries(counts).filter(([,n])=>n>=2).map(([id,n])=>({id,n,...COACH_TOPICS[id]})).sort((a,b)=>b.n-a.n||a.id.localeCompare(b.id))};
}
// V4.4 — motif d'erreur observable, sur les coups majeurs effectivement évalués.
function validCoachGameDiagnosis(d,major){
 return isObj(d)&&['chesscom','pgn'].includes(d.source)&&isObj(d.topics)&&Object.keys(d.topics).length===Object.keys(COACH_LABELS).length&&Object.keys(COACH_LABELS).every(k=>Number.isInteger(d.topics[k])&&number(d.topics[k],0,major))&&Object.values(d.topics).reduce((a,b)=>a+b,0)<=major;
}
function coachGameDiagnosis(Chess,R,side,source='pgn'){
 const topics=Object.fromEntries(Object.keys(COACH_LABELS).map(k=>[k,0])),marks=R.coach||analyseMoves(R);
 marks.forEach((m,i)=>{
  if(R.mvs[i]?.color!==side||!['mistake','blunder'].includes(m.k)||!validUci(m.best))return;
  const move=R.mvs[i],played=move.from+move.to+(move.promotion||'');
  const facts=coachMoveFacts(Chess,R.fens[i],played,m.best,R.ev[i+1]?.pv?.[0],m.phase);
  if(facts&&facts.best&&Object.hasOwn(topics,facts.topic))topics[facts.topic]++;
 });
 return {source:source==='chesscom'?'chesscom':'pgn',topics};
}
function validCoachPracticeLog(log){
 return Array.isArray(log)&&log.length<=600&&log.every(r=>isObj(r)&&/^c:[0-9a-f]{16}$/.test(r.key)&&Object.hasOwn(COACH_LABELS,r.topic)&&['clean','assisted','partial'].includes(r.kind)&&Number.isSafeInteger(r.at)&&number(r.at,0,8.64e15));
}
/* Le bilan mesure uniquement les coups du joueur pour lesquels les deux
   évaluations sont disponibles. Les situations peuvent se recouper. */
const SKILLS=[
 ['opening','Ouvertures','opening'],['tactics','Tactique','material'],
 ['strategy','Stratégie','calculation'],['ending','Finales','ending'],['king','Sécurité du roi','check']
];
function validEvidenceDetails(Chess,p){
 const {tactical,reply,played}=p.coachEvidence;
 return (tactical===undefined||typeof tactical==='boolean')&&
  (reply===undefined||validUci(reply)&&legalLine(Chess,p.fen,[played,reply],true));
}
// Le prof et les notes partagent la même définition d'une situation tactique.
function skillAt(Chess,R,mark,i){
 const move=R.mvs[i];
 const fen=R.fens[i],c=new Chess(fen),check=c.in_check();
 const best=validUci(mark.best)?c.move(uciObj(mark.best)):null;
 const response=R.ev?.[i+1]?.pv?.[0],reply=R.fens[i+1]&&validUci(response)?new Chess(R.fens[i+1]).move(uciObj(response)):null;
 const tactical=m=>m&&(m.captured||m.promotion||/[+#]/.test(m.san));
 const king=check||mark.allowsMate||move.piece==='k'||best?.piece==='k'||/[+#]/.test(reply?.san||'');
 const forcing=check||mark.allowsMate||mark.missesMate||[move,best,reply].some(tactical);
 const phase=mark.phase||phaseOf(fen);
 return {phase,forcing:!!forcing,king:!!king,reply:reply?response:null};
}
function gameSkills(Chess,R,side){
 const stats=Object.fromEntries(SKILLS.map(([key])=>[key,{n:0,e:0}]));
 const marks=R.coach||analyseMoves(R);
 marks.forEach((mark,i)=>{
  const move=R.mvs[i];
  if(move?.color!==side||!['best','ok','inacc','mistake','blunder'].includes(mark.k))return;
  const {phase,forcing,king}=skillAt(Chess,R,mark,i);
  function add(key){stats[key].n++;if(mark.k==='mistake'||mark.k==='blunder')stats[key].e++;}
  if(phase==='op')add('opening');
  if(phase==='end')add('ending');
  if(forcing)add('tactics');
  if(!forcing&&phase==='mid')add('strategy');
  if(king)add('king');
 });
 return stats;
}
// Le nombre de coups évalués de chaque camp peut différer. Pour les pairs,
// chaque compte est borné par les 750 coups possibles du camp concerné.
function validPeerSkills(stats){
 return isObj(stats)&&Object.keys(stats).length===SKILLS.length&&SKILLS.every(([id])=>{
  const line=stats[id];return isObj(line)&&Number.isSafeInteger(line.n)&&number(line.n,0,750)&&Number.isSafeInteger(line.e)&&number(line.e,0,line.n);
 });
}
function validGameSkills(stats,n,major){
 return isObj(stats)&&Object.keys(stats).length===SKILLS.length&&SKILLS.every(([key])=>{
  const v=stats[key];return isObj(v)&&Number.isSafeInteger(v.n)&&Number.isSafeInteger(v.e)&&v.n>=0&&v.n<=n&&v.e>=0&&v.e<=Math.min(v.n,major)&&v.n-v.e<=n-major;
 });
}
function recentPersonal(games,limit=50){
 const ids=new Set(),recent=[];
 for(const g of games.slice().reverse().sort((a,b)=>(''+b.d+b.t).localeCompare(''+a.d+a.t))){
  if(!g.id||ids.has(g.id)||!result(g.r))continue;
  recent.push(g);ids.add(g.id);if(recent.length===limit)break;
 }
 return recent;
}
// Les deux comptes peuvent avoir des pseudos différents et même partager le nom d'un adversaire.
function gameSide(g,owner){
 const name=gameAlias(g)||userKey(owner);
 return !name?null:userKey(g.w)===name?'w':userKey(g.b)===name?'b':null;
}
function gameAlias(g){
 return typeof g?.lichess==='string'&&/^[a-z0-9][a-z0-9_-]{1,29}$/.test(g.lichess)&&/^https:\/\/lichess\.org\/[a-zA-Z0-9]{8}$/.test(g.id)&&g.url===g.id?g.lichess:'';
}
function skillReport(state,games,user=''){
 const owner=userKey(user);
 const personal=owner&&games?games.filter(g=>gameSide(g,owner)):games;
 const sample=personal?recentPersonal(personal):null;
 const sides=owner&&sample?new Map(sample.map(g=>[g.id,gameSide(g,owner)])):null;
 const records=new Map();
 for(const r of state.coachReviews||[])if(r?.id&&r.n&&(!sides||sides.get(r.id)===r.side)&&!(records.get(r.id)?.at>r.at))records.set(r.id,r);
 const selected=sample||[...records.values()].sort((a,b)=>b.at-a.at).slice(0,50);
 const reviews=selected.map(g=>records.get(g.id)).filter(Boolean);
 const detailed=reviews.filter(r=>validGameSkills(r.skills,r.n,r.major));
 const complete=new Set(detailed.map(r=>r.id));
 const rows=SKILLS.map(([id,label,topic])=>{
  let n=0,e=0,count=0,errorsIn=0;
  for(const review of reviews){
   const key=id==='opening'?'op':id==='ending'?'end':null;
   const v=complete.has(review.id)?review.skills[id]:key&&review.phases?.[key];
   if(Number.isInteger(v?.n)&&v.n>0&&v.n<=review.n&&Number.isInteger(v.e)&&v.e>=0&&v.e<=v.n){n+=v.n;e+=v.e;count++;if(v.e)errorsIn++;}
  }
  const reliable=n>=8&&count>=2;
  const percent=n?Math.round(100*(n-e)/n):null;
  return {id,label,topic,n,e,count,errorsIn,reliable,percent,score:percent===null?null:percent/10};
 });
 // Une seule mauvaise partie ne suffit pas pour réorienter l'entraînement.
 const priority=rows.filter(s=>s.reliable&&s.errorsIn>=2).sort((a,b)=>b.e/b.n-a.e/a.n||b.e-a.e)[0]||null;
 const pending=selected.filter(g=>!complete.has(g.id));
 return {total:selected.length,analyzed:reviews.length,detailed:detailed.length,missing:pending.length,pending,rows,priority,reviews};
}
// Deux périodes disjointes par date de partie, jamais par date d'analyse.
function playerGrades(state,games,user,span=50){
 const owner=userKey(user);
 if(![10,25,50].includes(span))span=50;
 const sample=owner?recentPersonal(games.filter(g=>gameSide(g,owner)),2*span):[];
 const current=skillReport(state,sample.slice(0,span),owner);
 const previous=skillReport(state,sample.slice(span),owner);
 const rows=current.rows.filter(row=>row.id!=='king').map(row=>{
  const prev=previous.rows.find(p=>p.id===row.id);
  const compare=previous.total===span&&current.detailed===span&&previous.detailed===span&&row.reliable&&prev.reliable;
  return {...row,change:compare?(row.percent-prev.percent)/10:null};
 });
 // Rattacher chaque cours au relevé qui a réellement servi au calcul.
 const gamesById=new Map(sample.slice(0,span).map(g=>[g.id,g]));
 const sources=current.reviews.map(r=>({review:r,game:gamesById.get(r.id)}));
 return {span,rows,analyzed:current.analyzed,total:current.total,pending:current.pending,sources};
}
const LESSON_DAYS=[1,3,7,14,30];
const lessonKey=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]{0,80}$/.test(id)&&!Object.hasOwn(Object.prototype,id);
// Le carnet conserve des identifiants et des résultats, sans position ni texte libre.
// À la reprise, le professeur reconstruit les étapes depuis les exemples vérifiés.
function validClassroom(room){
 const count=(n,max,min=0)=>Number.isInteger(n)&&number(n,min,max);
 const key=k=>k===null||typeof k==='string'&&/^c:[0-9a-f]{16}$/.test(k);
 const skills=a=>Array.isArray(a)&&a.length<=7&&new Set(a).size===a.length&&a.every(k=>['spot','see','fix','choose','explain','predict','apply'].includes(k));
 if(!isObj(room)||!isObj(room.book)||Object.keys(room.book).length>500)return false;
 if(!Object.entries(room.book).every(([id,x])=>lessonKey(id)&&isObj(x)&&count(x.n,999999,1)&&count(x.box,5)&&
  count(x.at,8.64e15)&&count(x.due,8.64e15)&&x.due>x.at&&skills(x.helped)&&key(x.key)))return false;
 const a=room.active;
 return a===null||isObj(a)&&lessonKey(a.id)&&count(a.turn,999999)&&count(a.level,3,1)&&count(a.step,11)&&
  count(a.hint,3)&&skills(a.helped)&&key(a.key)&&
  (a.focus===undefined||['opening','tactics','strategy','ending'].includes(a.focus))&&
  (a.origin===undefined||!!a.key&&!!a.origin&&key(a.origin))&&
  (a.counter===undefined||!!a.origin&&validUci(a.counter))&&
  (a.answer===null||a.answer==='ok'||validUci(a.answer));
}
function validLessonMemory(map){
 return isObj(map)&&Object.keys(map).length<=500&&Object.entries(map).every(([id,m])=>
  lessonKey(id)&&isObj(m)&&Number.isInteger(m.stage)&&m.stage>=0&&m.stage<LESSON_DAYS.length&&
  Number.isSafeInteger(m.turn)&&m.turn>=0&&m.turn<1e6&&Number.isSafeInteger(m.at)&&m.at>=0&&
  Number.isSafeInteger(m.due)&&m.due>m.at&&m.due<=8.64e15&&typeof m.clean==='boolean');
}
function recordLessonMemory(state,id,clean,now=Date.now(),review=false){
 if(!lessonKey(id))return null;
 const map=state.lessonMemory||{},old=map[id],due=old&&now>=old.due;
 if(old&&clean&&!due)return old;
 const stage=clean&&due?Math.min(LESSON_DAYS.length-1,old.stage+1):0;
 const turn=((old?.turn||0)+(review?1:0))%1e6;
 const entry={at:now,stage,turn,due:+localDay(now,LESSON_DAYS[stage]),clean:!!clean};
 state.lessonMemory={...map,[id]:entry};
 return entry;
}
function memoryQueue(state,lessons,now=Date.now()){
 return lessons.filter(l=>state.lessonMemory?.[l.id]?.due<=now)
  .sort((a,b)=>state.lessonMemory[a.id].due-state.lessonMemory[b.id].due);
}
// Un coup de l'autre camp, si on lui laissait le trait, illustre la menace.
// Ne jamais réutiliser le droit de prise en passant du joueur au trait.
function positionThreat(Chess,fen){
 const c=new Chess(fen);if(c.game_over())return null;
 if(c.in_check())return {text:'Ton roi est en échec. Avant tout autre plan, trouve une défense légale.'};
 const parts=fen.split(' ');parts[1]=c.turn()==='w'?'b':'w';parts[3]='-';
 const other=new Chess(parts.join(' ')),moves=other.moves({verbose:true});
 const mate=moves.find(m=>m.san.endsWith('#'));
 if(mate)return {from:mate.from,to:mate.to,text:'Si tu laisses un temps à ton adversaire, '+frenchSan(mate.san)+' fait mat. Vérifie la case '+mate.to+' avant de jouer.'};
 const value={p:1,b:3,n:3,r:5,q:9};
 const take=moves.filter(m=>value[m.captured]>1).sort((a,b)=>value[b.captured]-value[a.captured]).find(m=>{
  other.move(m);const safe=!other.moves({verbose:true}).some(r=>r.to===m.to&&r.captured);other.undo();return safe;
 });
 if(take)return {from:take.from,to:take.to,text:'Si tu laisses un temps, '+frenchSan(take.san)+' prend en '+take.to+' sans reprise immédiate sur cette case. Cherche une défense ou une contre-attaque.'};
 return null;
}

function coachPersonalDiagnosis(state){
 const byId=new Map();
 for(const r of state.coachReviews||[])if(r?.id&&r.n>0&&(!byId.has(r.id)||byId.get(r.id).at<=r.at))byId.set(r.id,r);
 const recent=[...byId.values()].sort((a,b)=>b.at-a.at).slice(0,50);
 const detailed=recent.filter(r=>validCoachGameDiagnosis(r.diagnostic,r.major));
 const topics=Object.keys(COACH_LABELS).map(id=>{
  const count=detailed.reduce((n,r)=>n+r.diagnostic.topics[id],0),games=detailed.filter(r=>r.diagnostic.topics[id]>0).length;
  return {id,count,games,recurring:count>=3&&games>=2};
 }).sort((a,b)=>Number(b.recurring)-Number(a.recurring)||b.count-a.count||b.games-a.games||a.id.localeCompare(b.id));
 return {games:recent.length,detailed:detailed.length,chesscom:detailed.filter(r=>r.diagnostic.source==='chesscom').length,moves:recent.reduce((n,r)=>n+r.n,0),major:recent.reduce((n,r)=>n+r.major,0),classified:topics.reduce((n,t)=>n+t.count,0),topics,priority:topics.find(x=>x.recurring)?.id||null};
}
function coachWeeklyPractice(state,now=new Date()){
 const start=weekStart(now),end=localDay(now,1),prevStart=localDay(start,-7),prevEnd=localDay(end,-7);
 const period=(a,b)=>{
  const first=new Map();let partial=0;
  for(const r of [...(state.coachPracticeLog||[])].sort((x,y)=>x.at-y.at)){
   if(r.at<+a||r.at>=+b)continue;if(r.kind==='partial'){partial++;continue;}if(!first.has(r.key))first.set(r.key,r.kind);
  }
  const clean=[...first.values()].filter(x=>x==='clean').length,n=first.size;
  return {n,clean,assisted:n-clean,partial,rate:n?Math.round(clean/n*100):null};
 };
 const current=period(start,end),previous=period(prevStart,prevEnd);
 return {start:dateKey(start),through:dateKey(now),previousStart:dateKey(prevStart),current,previous,delta:current.n>=5&&previous.n>=5?current.rate-previous.rate:null};
}
function coachMilestone(profile,elo,state,diagnosis=coachPersonalDiagnosis(state)){
 const rating=number(elo,100,5000)?Math.round(elo):null,requested=number(profile?.target,400,3000)?Math.round(profile.target):null;
 const next=rating===null?requested:requested&&requested<=rating?null:Math.min(requested||5000,(Math.floor(rating/100)+1)*100);
 const practice=coachPracticeProfile(state),skills=practice.map(p=>{
  const observed=diagnosis.topics.find(t=>t.id===p.id);
  const status=observed?.recurring||p.rate!==null&&p.rate<70?'reinforce':p.mastered>=3?'consolidated':'measure';
  return {id:p.id,status,mastered:p.mastered,n:p.n,rate:p.rate,errors:observed?.count||0,games:observed?.games||0};
 });
 return {rating,target:requested,next,gap:rating!==null&&next!==null?next-rating:null,reached:rating!==null&&requested!==null&&rating>=requested,skills};
}
// Une seule évaluation par coup. Les positions incomplètes ne comptent pas.
function coachTurningPoints(Chess,R,side=null){
 const marks=R.coach||analyseMoves(R),rows=[];
 let evaluated=0,firstChoice=0,missed=0,major=0;
 for(let i=0;i<marks.length;i++){
  const m=R.mvs[i],x=marks[i];
  if(!m||side&&side!==m.color||!x||x.k==='unknown'||!Number.isFinite(x.loss))continue;
  evaluated++;
  if(x.k==='best'){firstChoice++;continue;}
  if(!['blunder','mistake','inacc'].includes(x.k)&&!x.missesMate&&!x.allowsMate)continue;
  const played=m.from+m.to+(m.promotion||'');
  if(!validUci(x.best)||played===x.best||!legalLine(Chess,R.fens[i],[x.best],true))continue;
  const chance=!!x.missesMate||x.before>=65&&x.after<55;
  if(chance)missed++;
  if(x.k==='blunder'||x.k==='mistake')major++;
  const reason=x.allowsMate?'Mat concédé':x.missesMate?'Mat manqué':chance?'Avantage laissé filer':
   x.k==='blunder'?'Gaffe':x.k==='mistake'?'Erreur':'Imprécision';
  rows.push({i,kind:x.k,reason,chance,loss:x.loss,phase:x.phase,
   rank:x.loss+(x.allowsMate?110:x.missesMate?105:0)});
 }
 rows.sort((a,b)=>b.rank-a.rank||a.i-b.i);
 return {evaluated,major,firstChoice,missed,points:rows.slice(0,3)};
}
function coachReviewFocus(R,side=null){
 const marks=R.coach||analyseMoves(R), rows=marks.map((x,i)=>({i,kind:x.k,loss:x.loss,phase:x.phase,color:R.mvs[i].color,san:R.mvs[i].san})).filter(x=>(!side||x.color===side)&&['blunder','mistake','inacc'].includes(x.kind)&&Number.isFinite(x.loss));
 return rows.sort((a,b)=>b.loss-a.loss||a.i-b.i).slice(0,3);
}
function reviewSummary(R,side){
 const phases={op:{n:0,e:0},mid:{n:0,e:0},end:{n:0,e:0}};
 let n=0,loss=0,major=0;
 const marks=R.coach||analyseMoves(R);
 marks.forEach((x,i)=>{if(R.mvs[i].color!==side||x.k==='unknown')return;
  n++;loss+=x.loss;phases[x.phase].n++;if(x.k==='blunder'||x.k==='mistake'){major++;phases[x.phase].e++;}
 });
 return {n,quality:n?Math.round(100-loss/n):null,major,phases};
}
function coachInsights(state){
 const reviews=Array.isArray(state.coachReviews)?state.coachReviews:[];
 const recent=reviews.filter(x=>x&&x.n>0).slice(-10);
 const phases={op:{n:0,e:0},mid:{n:0,e:0},end:{n:0,e:0}};
 let n=0, weighted=0;
 for(const r of recent){n+=r.n;weighted+=r.quality*r.n;for(const k of Object.keys(phases)){phases[k].n+=r.phases[k].n;phases[k].e+=r.phases[k].e;}}
 const eligible=Object.keys(phases).filter(k=>phases[k].n>=12).sort((a,b)=>phases[b].e/phases[b].n-phases[a].e/phases[a].n);
 const priority=eligible.find(k=>phases[k].e/phases[k].n>=.10)||null;
 const themes=Object.entries(state.th||{}).filter(([,v])=>v.n>=8&&v.ok/v.n<.65).sort((a,b)=>a[1].ok/a[1].n-b[1].ok/b[1].n);
 return {games:recent.length,n,quality:n?Math.round(weighted/n):null,priority,phases,theme:themes[0]?.[0]||null};
}
const openingGroups={w:['w_e4','w_d4'],be4:['b_e5','b_caro','b_sic','b_fr','b_scan'],bd4:['b_qgd','b_slav','b_kid']};
function openingGroup(key){return Object.keys(openingGroups).find(k=>key==='my_'+k||openingGroups[k].includes(key))||null;}
function openingKeys(reps,group){return ['my_'+group,...(openingGroups[group]||[])].filter(k=>Object.prototype.hasOwnProperty.call(reps,k));}
// Niveau de répétition et réussite historique de l'examen sont deux mesures distinctes.
function openingMastery(lines,rep,progress={}){
 const levels=lines.map(l=>progress[rep+':'+l[1]]);
 const sum=levels.reduce((n,x)=>n+Math.min(5,Math.max(0,Number(x?.b)||0)),0);
 return {total:lines.length,mastered:levels.filter(x=>x?.b===5).length,examined:levels.filter(x=>number(x?.examAt,1,8.64e15)).length,percent:lines.length?Math.round(sum/(5*lines.length)*100):0};
}
function openingIsDue(stat,now){
 return Number.isFinite(stat?.due)&&stat.due<=now;
}
function openingSearch(reps,group,selected,scope,filter,query,progress={},now=Date.now()){
 const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-–—]/g,' ').replace(/\s+/g,' ').trim();
 const words=normalize(query).split(' ').filter(Boolean);
 const keys=scope==='all'?Object.keys(openingGroups).flatMap(k=>openingKeys(reps,k)):scope==='group'?openingKeys(reps,group):openingKeys(reps,group).filter(k=>k===selected);
 const out=[];
 for(const rep of keys){const r=reps[rep];r.lines.forEach((line,i)=>{
  const stat=progress[rep+':'+line[1]],level=stat?.b||0,due=openingIsDue(stat,now);
  if(filter==='due'&&!due||filter==='new'&&stat||filter==='mastered'&&level<5||filter==='examined'&&!number(stat?.examAt,1,8.64e15)||filter==='examtodo'&&number(stat?.examAt,1,8.64e15))return;
  const hay=normalize(r.name+' '+line[0]+' '+line[1]);
  if(words.every(w=>hay.includes(w)))out.push({rep,i,group:openingGroup(rep),level,due,examined:number(stat?.examAt,1,8.64e15)});
 });}
 return out;
}
function openingBranches(lines,prefix){
 const map=new Map();
 lines.forEach((line,i)=>{const moves=Array.isArray(line[1])?line[1]:line[1].split(' ');if(moves.length<=prefix.length||!prefix.every((m,j)=>moves[j]===m))return;const san=moves[prefix.length];if(!map.has(san))map.set(san,{san,indices:[]});map.get(san).indices.push(i);});
 return [...map.values()];
}
function openingPosition(Chess,moves,ply){
 if(!Array.isArray(moves)||!Number.isInteger(ply)||ply<0||ply>moves.length)return null;
 const c=new Chess();let last=null;for(let i=0;i<ply;i++){last=c.move(moves[i]);if(!last)return null;}
 return {c,last};
}
// V5.1 : profondeur pédagogique en coups du joueur, indépendante de la maîtrise historique.
const openingDepthTargets=[0,5,8,12,15,18,22,26,30,35,40,50];
function recommendedOpeningDepth(elo){
 return !number(elo,100,5000)?12:elo<800?8:elo<1200?12:elo<1600?15:elo<1800?18:elo<2000?22:elo<2200?26:elo<2400?30:35;
}
function validOpeningDepth(s){
 return isObj(s)&&openingDepthTargets.includes(s.target)&&isObj(s.records)&&Object.keys(s.records).length<=3000&&Object.entries(s.records).every(([k,r])=>/^d:[0-9a-f]{16}$/.test(k)&&isObj(r)&&['n','clean','due'].every(x=>Number.isSafeInteger(r[x])&&number(r[x],0,x==='due'?8.64e15:1e6))&&r.n>0&&r.clean<=r.n);
}
function validDepthLines(Chess,r){
 if(r.depthLines===undefined)return true;
 return isObj(r.depthLines)&&Object.entries(r.depthLines).every(([i,e])=>{
  if(!/^(0|[1-9]\d*)$/.test(i)||!isObj(e)||typeof e.base!=='string'||e.base!==r.lines[i]?.[1]||!text(e.extension,1000)||!number(e.minDepth,13,100))return false;
  const moves=(e.base+' '+e.extension).split(' ');
  return moves.length<=2*Math.max(...openingDepthTargets)&&legalLine(Chess,START,moves);
 });
}
const openingMaxPly=(side,wanted)=>2*wanted-(side==='w'?1:0);
// Conserver toutes les réponses du répertoire avant de calculer la suite.
async function extendPersonalOpening(Chess,base,side,prior,wanted,analyze){
 const moves=base.split(' '),limit=openingMaxPly(side,wanted);
 const extension=prior?.base===base&&prior.minDepth>=13?prior.extension.split(' '):[];
 const history=moves.concat(extension),pos=openingPosition(Chess,history,history.length);
 if(!pos||!wanted||!openingDepthTargets.includes(wanted))return null;
 const {c}=pos;
 const uci=c.history({verbose:true}).map(m=>m.from+m.to+(m.promotion||''));
 while(uci.length<limit&&!c.game_over()){
  const result=await analyze(c.fen(),uci.join(' ')),line=result?.lines?.[0];
  if(!line||!(line.d>=13)||!line.pv?.length||line.pv[0]!==result.best)return null;
  for(const u of line.pv){
   const m=validUci(u)&&c.move(uciObj(u));
   if(!m)return null;
   uci.push(u);extension.push(m.san);
   if(uci.length>=limit||c.game_over())break;
  }
 }
 return {base,extension:extension.join(' '),minDepth:13};
}
function openingDepthPlan(Chess,rep,line,side,extension,elo,target=0){
 if(!openingGroup(rep)||!Array.isArray(line)||typeof line[1]!=='string'||!['w','b'].includes(side))return null;
 const base=line[1].split(' '),wanted=openingDepthTargets.includes(target)&&target?target:recommendedOpeningDepth(elo);
 const maxPly=openingMaxPly(side,wanted);
 let moves=base.slice(0,maxPly);
 if(maxPly>base.length&&extension?.base===line[1]&&typeof extension.extension==='string'&&number(extension.minDepth,13,100)){
  const all=base.concat(extension.extension.split(' ').filter(Boolean)).slice(0,maxPly);
  if(legalLine(Chess,START,all))moves=all;
 }
 if(moves.length<=base.length&&!legalLine(Chess,START,moves))return null;
 // Stop immediately after the player's final move; don't count the reply as a personal move.
 while(moves.length&&((moves.length-1)%2!==(side==='w'?0:1)))moves.pop();
 if(!moves.length)return null;
 const actual=Math.ceil(moves.length/2),baseOwn=base.filter((_,i)=>i%2===(side==='w'?0:1)).length;
 return {moves,wanted,actual,baseLength:base.length,baseOwn,extended:moves.length>base.length,key:'d:'+rewardId(rep+'|'+line[1]+'|'+moves.join(' '))};
}
function recordOpeningDepth(state,key,clean,now=Date.now()){
 if(!validOpeningDepth(state.openingDepth)||!/^d:[0-9a-f]{16}$/.test(key)||typeof clean!=='boolean'||!Number.isSafeInteger(now)||!number(now,0,8.63e15))return false;
 const records=state.openingDepth.records,old=records[key];
 if(old?.n>=1e6||!old&&Object.keys(records).length>=3000)return false;
 const times=old?.clean||0,next=times+Number(clean);
 state.openingDepth={...state.openingDepth,records:{...records,[key]:{n:(old?.n||0)+1,clean:next,due:now+(clean?[1,3,7,14,30][Math.min(4,next-1)]*864e5:36e5)}}};
 return true;
}
// Parcours guidé. On fixe le coup du joueur AVANT de parcourir les réponses
// adverses. Une réussite ne doit jamais changer le coup enseigné à ce nœud.
function guidedRoutes(reps,extensions,selection,side,games=[]){
 if(!['w','b'].includes(side))return [];
 const rows=[];
 for(const group of side==='w'?['w']:['be4','bd4']){
  const chosen=selection[group],keys=openingKeys(reps,group);
  const ordered=[...new Set([chosen,...keys.filter(k=>!reps[k].mine)])];
  for(const key of ordered){
   const rep=reps[key];
   if(!keys.includes(key)||rep.side!==side||rep.mine&&rep.verified!==true)continue;
   // Une préférence explicite fixe la famille. Les lignes du livre complètent
   // un répertoire personnel vérifié si l'adversaire quitte celui-ci.
   if(!reps[chosen]?.mine&&keys.includes(chosen)&&key!==chosen)continue;
   rep.lines.forEach(([,base],i)=>{
    const moves=base.split(' ').slice(0,100),theory=moves.length;
    const ext=extensions?.[key]?.[i]||rep.depthLines?.[i];
    if(ext?.base===base&&ext.minDepth>=13&&typeof ext.extension==='string')moves.push(...ext.extension.split(' ').filter(Boolean));
    const tail=extensions?.[key]?.[i]?.guided;
    if(tail&&ext.base===base&&tail.from>=theory&&tail.from<moves.length)
     moves.splice(tail.from,moves.length-tail.from,...tail.suffix.split(' '));
    if(moves.length>100)moves.length=100;
    if(moves.length%2!==(side==='w'?1:0))moves.pop();
    if(moves.length)rows.push({key,i,moves,theory,personal:!!rep.mine});
   });
  }
 }
 const samples=games.filter(g=>g.side===side&&(!g.start||g.start===START)&&Array.isArray(g.moves));
 const routes=[];
 function walk(lines,seen,ply){
  const options=new Map(),own=ply%2===(side==='w'?0:1);
  for(const line of lines){
   const san=line.moves[ply];if(!san)continue;
   if(!options.has(san))options.set(san,{lines:[],games:[],points:0,rank:0});
   const opt=options.get(san);opt.lines.push(line);
   opt.rank=Math.max(opt.rank,ply>=line.theory?0:line.personal?2:1);
  }
  if(!options.size){routes.push(lines[0]);return;}
  for(const g of seen){
   const o=options.get(g.moves[ply]);if(!o)continue;
   o.games.push(g);o.points+=g.result==='W'?1:g.result==='L'?0:.5;
  }
  // Les résultats départagent les habitudes suffisamment documentées.
  // Les réponses de l'adversaire sont classées par fréquence, jamais par score.
  const preference=o=>o.games.length<3?0:o.games.length*(o.points+2)/(o.games.length+4);
  const order=[...options.values()].sort((a,b)=>own?
    b.rank-a.rank||preference(b)-preference(a):b.games.length-a.games.length||b.rank-a.rank);
  for(const o of own?order.slice(0,1):order)walk(o.lines,o.games,ply+1);
 }
 if(rows.length)walk(rows,samples,0);
 return routes;
}
function guidedKey(side,moves){return 'd:'+rewardId('guide|'+side+'|'+moves.join(' '));}
// Atteindre la profondeur demandée par étapes. Les débuts communs n'ont
// qu'une seule fiche de révision, même s'ils figurent dans plusieurs livres.
function guidedPlan(routes,side,records,elo,target=0,prefix=[],now=Date.now()){
 const fixed=openingDepthTargets.includes(target)&&target>0;
 const limit=fixed?target:recommendedOpeningDepth(elo);
 const stages=fixed?[limit]:openingDepthTargets.filter(n=>n>0&&n<=limit);
 const seen=new Set(),plans=[];
 for(const route of routes){
  if(!prefix.every((m,i)=>route.moves[i]===m))continue;
  for(const n of stages){
   const moves=route.moves.slice(0,openingMaxPly(side,n));
   if(moves.length<=prefix.length)continue;
   const key=guidedKey(side,moves),record=records?.[key];
   const complete=record?.clean>0,due=record?.due<=now;
   const end=moves.length===route.moves.length||n===limit;
   if(complete&&!due&&!end)continue;
   if(!seen.has(key)){
    seen.add(key);
    plans.push({key,moves,side,theory:route.theory,personal:route.personal,
     actual:Math.ceil(moves.length/2),record,due,priority:record&&!complete?0:due?1:!record?2:3});
   }
   break;
  }
 }
 return plans.sort((a,b)=>a.priority-b.priority||(a.priority===1||a.priority===3?a.record.due-b.record.due:0))[0]||null;
}
// V4.5 : répertoire à réponses variables, sans toucher à la maîtrise des lignes exactes.
const mixedBranchKey=(rep,prefix,san)=>'b:'+rewardId(rep+'|'+prefix.join(' ')+'|'+san);
function validOpeningMixed(s){
 return isObj(s)&&isObj(s.stats)&&isObj(s.branches)&&Object.keys(s.stats).length<=30&&Object.entries(s.stats).every(([k,r])=>openingGroup(k)&&isObj(r)&&['attempts','clean','assisted'].every(x=>Number.isSafeInteger(r[x])&&number(r[x],0,1e9))&&r.attempts===r.clean+r.assisted)&&Object.keys(s.branches).length<=5000&&Object.entries(s.branches).every(([k,n])=>/^b:[0-9a-f]{16}$/.test(k)&&Number.isSafeInteger(n)&&number(n,1,1e9));
}
function openingMixedBranches(Chess,lines,prefix){
 const pos=openingPosition(Chess,prefix,prefix.length);if(!pos)return [];
 return openingBranches(lines,prefix).filter(x=>!!new Chess(pos.c.fen()).move(x.san));
}
function openingMixedReply(Chess,rep,lines,prefix,state,random=Math.random,lab=null){
 const branches=openingMixedBranches(Chess,lines,prefix);if(!branches.length)return null;
 const rows=branches.map(b=>({...b,key:mixedBranchKey(rep,prefix,b.san)}));
 const weak=rows.filter(b=>{const p=lab?.positions?.[openingLabKey(rep,[...prefix,b.san])];return p&&p.box===0&&p.due<=Date.now();}),pool=weak.length&&random()<.65?weak:rows;
 const min=Math.min(...pool.map(b=>state?.branches?.[b.key]||0)),least=pool.filter(b=>(state?.branches?.[b.key]||0)===min);
 const r=random();return least[Math.min(least.length-1,Math.max(0,Math.floor((Number.isFinite(r)?r:0)*least.length)))];
}
function recordOpeningMixed(state,rep,clean,keys){
 if(!openingGroup(rep)||typeof clean!=='boolean'||!Array.isArray(keys)||keys.length>100||!keys.every(k=>/^b:[0-9a-f]{16}$/.test(k)))return false;
 const s=state.openingMixed??(state.openingMixed={stats:{},branches:{}});if(!validOpeningMixed(s))return false;
 const old=s.stats[rep]||{attempts:0,clean:0,assisted:0};if(old.attempts>=1e9)return false;
 s.stats[rep]={attempts:old.attempts+1,clean:old.clean+Number(clean),assisted:old.assisted+Number(!clean)};
 for(const k of new Set(keys)){if(!Object.hasOwn(s.branches,k)&&Object.keys(s.branches).length>=5000)continue;s.branches[k]=Math.min(1e9,(s.branches[k]||0)+1);}
 return true;
}
function openingMoveLesson(Chess,fen,san){
 const c=new Chess(fen);
 return openingPlayedLesson(c,c.move(san));
}
function openingPlayedLesson(c,m){
 if(!m)return null;
 const names=COACH_PIECES,parts=[];
 if(m.flags.includes('k')||m.flags.includes('q'))parts.push('Le roi se déplace vers une aile et la tour se rapproche du centre. Vérifie la sécurité de la nouvelle position.');
 else if(m.piece==='p')parts.push(['d4','e4','d5','e5'].includes(m.to)?'Le pion occupe une case centrale.':'Le déplacement modifie la structure de pions et les cases contrôlées.');
 else if(['n','b'].includes(m.piece)&&m.from[1]===(m.color==='w'?'1':'8')&&m.to[1]!==m.from[1])parts.push('Le '+names[m.piece]+' quitte sa rangée de départ et se développe.');
 else parts.push('Le '+names[m.piece]+' quitte '+m.from+' pour '+m.to+'. Compare sa coordination avec les autres pièces.');
 const f=m.to.charCodeAt(0)-97,rank=Number(m.to[1]),central=['d4','e4','d5','e5'];
 const controlled=central.filter(s=>{const df=s.charCodeAt(0)-97-f,dr=Number(s[1])-rank;if(!df&&!dr)return false;
  if(m.piece==='p')return Math.abs(df)===1&&dr===(m.color==='w'?1:-1);
  if(m.piece==='n')return Math.abs(df)*Math.abs(dr)===2;
  const diag=Math.abs(df)===Math.abs(dr),straight=!df||!dr;if(!((m.piece==='b'||m.piece==='q')&&diag||(m.piece==='r'||m.piece==='q')&&straight))return false;
  const distance=Math.max(Math.abs(df),Math.abs(dr));for(let i=1;i<distance;i++)if(c.get(String.fromCharCode(97+f+Math.sign(df)*i)+(rank+Math.sign(dr)*i)))return false;return true;});
 if(controlled.length)parts.push('Depuis '+m.to+', cette pièce vise '+controlled.join(', ')+' au centre (contrôle géométrique).');
 if(m.captured)parts.push('Capture : '+names[m.captured]+' en '+(m.flags.includes('e')?m.to[0]+m.from[1]:m.to)+'. Pense aux recaptures.');
 if(c.in_checkmate())parts.push('Échec et mat.');else if(c.in_check())parts.push('Échec au roi adverse.');
 return {san:m.san,from:m.from,to:m.to,text:parts.join(' ')};
}
function openingTransition(Chess,fen,side){
 if(!safeFen(Chess,fen)||!['w','b'].includes(side))return null;
 const c=new Chess(fen),files='abcdefgh',centres=['d4','e4','d5','e5'].filter(s=>c.get(s)?.type==='p'&&c.get(s).color===side);
 const pawns=Array.from(files,f=>Array.from({length:8},(_,i)=>c.get(f+(i+1))).filter(Boolean)); // files of pieces
 const pawnCounts=pawns.map(col=>col.filter(p=>p.type==='p'&&p.color===side).length);
 const doubled=Array.from(files).filter((_,i)=>pawnCounts[i]>=2),open=Array.from(files).filter((_,i)=>!pawns[i].some(p=>p.type==='p'));
 const home=side==='w'?'1':'8',back=Array.from(files).filter(f=>{const p=c.get(f+home);return p?.color===side&&['b','n'].includes(p.type);}).map(f=>f+home);
 const king=Array.from(files).flatMap(f=>Array.from({length:8},(_,i)=>f+(i+1))).find(s=>c.get(s)?.type==='k'&&c.get(s).color===side);
 const advice=[];if(back.length)advice.push('Vérifie si les pièces mineures encore sur la rangée de départ peuvent être activées.');
 if(king==='e'+home)advice.push('Vérifie la sécurité du roi et si le roque reste possible.');
 if(open.length)advice.push('Compare les possibilités d’activité des tours sur les colonnes ouvertes.');
 if(doubled.length)advice.push('Évalue les avantages et faiblesses des pions doublés avant les échanges.');
 if(!advice.length)advice.push('Compare les ruptures de pions, l’activité des pièces et les menaces adverses.');
 return {centres,open,doubled,back,king,advice};
}
function openingStylePlan(reps,style,playerGames,elo){
 if(!['auto','solid','active','balanced'].includes(style))style='auto';
 const choices={solid:{w:['w_d4','w_e4'],be4:['b_caro','b_fr','b_e5'],bd4:['b_qgd','b_slav']},active:{w:['w_e4'],be4:['b_sic','b_e5','b_scan'],bd4:['b_kid','b_slav']},balanced:{w:['w_e4','w_d4'],be4:['b_e5','b_caro','b_fr'],bd4:['b_qgd','b_slav','b_kid']}};
 const defaults=style==='auto'?{w:'w_e4',be4:elo>=1400?'b_caro':'b_e5',bd4:'b_qgd'}:Object.fromEntries(Object.entries(choices[style]).map(([k,v])=>[k,v[0]]));
 const games=(Array.isArray(playerGames)?playerGames:[]).slice(-200);
 return ['w','be4','bd4'].map(group=>{
  const sample=games.filter(g=>Array.isArray(g.moves)&&(group==='w'?g.side==='w':g.side==='b'&&g.moves[0]===(group==='be4'?'e4':'d4')));
  const keys=(style==='auto'?openingKeys(reps,group).filter(k=>!k.startsWith('my_')):choices[style][group]).filter(k=>reps[k]?.lines?.length);
  const rows=keys.map(rep=>{const lines=reps[rep].lines.map(l=>l[1].split(' '));const matched=sample.filter(g=>lines.some(l=>{const n=Math.min(4,l.length,g.moves.length);return n>=(group==='w'?1:2)&&l.slice(0,n).every((m,i)=>g.moves[i]===m);})).length;
   const first=sample.filter(g=>lines.some(l=>{const n=group==='w'?1:2;return g.moves.length>=n&&l.slice(0,n).every((m,i)=>g.moves[i]===m);})).length;return {group,rep,matched,first,sample:sample.length};});
  rows.sort((a,b)=>b.first-a.first||b.matched-a.matched||Number(b.rep===defaults[group])-Number(a.rep===defaults[group]));return rows[0]||null;
 }).filter(Boolean);
}
// V4.6 — maîtrise espacée des plans, indépendante des XP et des autres activités.
const strategyId=id=>typeof id==='string'&&/^(attack|defence|pawns|sacrifice)-[1-3]$/.test(id);
function validStrategy(value){
 return isObj(value)&&Object.entries(value).length<=12&&Object.entries(value).every(([id,r])=>strategyId(id)&&isObj(r)&&['attempts','clean','box','due','last'].every(k=>Number.isSafeInteger(r[k]))&&r.attempts>=1&&r.attempts<=1e6&&r.clean>=0&&r.clean<=r.attempts&&r.box>=0&&r.box<=3&&r.box<=r.clean&&number(r.due,0,8.64e15)&&number(r.last,0,8.64e15)&&r.due>=r.last);
}
function recordStrategy(state,id,clean,now=Date.now()){
 if(!strategyId(id)||typeof clean!=='boolean'||!Number.isSafeInteger(now)||now<0||now>8.64e15-7*864e5||!validStrategy(state.strategy))return false;
 const old=state.strategy[id]||{attempts:0,clean:0,box:0,due:0,last:0};
 if(old.attempts>=1e6||now<old.last)return false;
 const box=clean?(now>=old.due?Math.min(3,old.box+1):old.box):0;
 const due=clean&&now<old.due?old.due:now+[15*60e3,864e5,3*864e5,7*864e5][box];
 state.strategy[id]={attempts:old.attempts+1,clean:old.clean+Number(clean),box,due,last:now};
 return true;
}
function strategyPick(positions,state,theme,level,previous=null,now=Date.now()){
 const eligible=positions.filter(p=>strategyId(p.id)&&(theme==='auto'||p.theme===theme));
 const rows=eligible.map(p=>({p,r:state?.[p.id],dist:Math.abs(p.level-level)}));
 // Revisions due before new examples; avoid immediate repetition where possible.
 const group=x=>x.r&&x.r.due<=now?0:!x.r?1:2;
 rows.sort((a,b)=>Number(a.p.id===previous)-Number(b.p.id===previous)||group(a)-group(b)||a.dist-b.dist||(a.r?.due||0)-(b.r?.due||0)||a.p.id.localeCompare(b.p.id));
 return rows[0]?.p||null;
}
// V4.7 — cours et examens indépendants des acquis historiques.
const finalCourseId=id=>typeof id==='string'&&/^fin-[1-3]-(mate|pawn|rook|defence)$/.test(id);
function validFinalCourse(x){
 if(!isObj(x)||!isObj(x.lessons)||!isObj(x.exams)||Object.keys(x.lessons).length>12||Object.keys(x.exams).length>3)return false;
 const int=(v,a,b)=>Number.isSafeInteger(v)&&number(v,a,b);
 return Object.entries(x.lessons).every(([id,r])=>finalCourseId(id)&&isObj(r)&&int(r.attempts,1,1e6)&&int(r.wins,0,r.attempts)&&int(r.clean,0,r.wins)&&int(r.at,0,8.64e15))&&Object.entries(x.exams).every(([k,r])=>['1','2','3'].includes(k)&&isObj(r)&&int(r.attempts,1,1e6)&&int(r.best,0,4)&&int(r.at,0,8.64e15));
}
function recordFinalLesson(state,id,ok,clean,now=Date.now()){
 if(!finalCourseId(id)||typeof ok!=='boolean'||typeof clean!=='boolean'||clean&&!ok||!Number.isSafeInteger(now)||!number(now,0,8.64e15)||!validFinalCourse(state.finalCourse))return false;
 const map=state.finalCourse.lessons,old=map[id]||{attempts:0,wins:0,clean:0};if(old.attempts>=1e6)return false;
 map[id]={attempts:old.attempts+1,wins:old.wins+Number(ok),clean:old.clean+Number(clean),at:now};return true;
}
function recordFinalExam(state,level,score,now=Date.now()){
 if(![1,2,3].includes(level)||!Number.isSafeInteger(score)||!number(score,0,4)||!Number.isSafeInteger(now)||!number(now,0,8.64e15)||!validFinalCourse(state.finalCourse))return false;
 const map=state.finalCourse.exams,old=map[level]||{attempts:0,best:0};if(old.attempts>=1e6)return false;
 map[level]={attempts:old.attempts+1,best:Math.max(old.best,score),at:now};return true;
}
function finalExamPlan(lessons,level){
 // Reflect files only: same material, colour to move and game objective; no castling or EP in this catalogue.
 return lessons.filter(p=>p.level===level&&finalCourseId(p.id)).map(p=>{const parts=p.fen.split(' ');if(parts[2]!=='-'||parts[3]!=='-')return null;parts[0]=parts[0].split('/').map(row=>[...row].reverse().join('')).join('/');return {...p,fen:parts.join(' ')};}).filter(Boolean);
}
function finalObjective(c,goal,side,completed,n,last){
 const result=trainingOutcome(c);
 if(result){const won=result.result===(side==='w'?'1-0':'0-1'),draw=result.result==='1/2-1/2';return {ok:won||goal==='draw'&&draw,reason:result.reason};}
 if(goal==='promote'&&last?.color===side&&last.promotion==='q')return {ok:true,reason:'promotion'};
 // A complete defensive turn includes the opponent's reply.
 if(c.turn()===side&&goal==='draw'&&completed>=n)return {ok:true,reason:'held'};
 if(c.turn()===side&&goal!=='draw'&&completed>=60)return {ok:false,reason:'limit'};
 return null;
}
function reviewSchedule(old,kind,now=Date.now()){const box=kind==='clean'?Math.min(5,(old?.box||0)+1):0;return {box,due:now+[.04,1,3,7,14,30][box]*86400000};}
// Plan hebdomadaire V2.9 : indicateurs d'activité et de qualité distincts.
// Les minutes sont des suggestions, jamais du temps mesuré.
const coachGoalDefaults=()=>({days:[1,2,3,4,5],focus:'auto',pz:12,ln:3,eg:2,an:1});
function validCoachGoals(g){
 return isObj(g)&&Array.isArray(g.days)&&g.days.length>=1&&g.days.length<=7&&new Set(g.days).size===g.days.length&&g.days.every(x=>Number.isInteger(x)&&x>=0&&x<=6)&&['auto','op','mid','end'].includes(g.focus)&&['pz','ln','eg','an'].every(k=>Number.isInteger(g[k])&&number(g[k],0,200));
}
function coachGoals(g){return validCoachGoals(g)?{days:[...g.days].sort((a,b)=>(a+6)%7-(b+6)%7),focus:g.focus,pz:g.pz,ln:g.ln,eg:g.eg,an:g.an}:coachGoalDefaults();}
function localDay(now,offset=0){const d=new Date(now);d.setHours(0,0,0,0);d.setDate(d.getDate()+offset);return d;}
function weekStart(now){return localDay(now,-(now.getDay()+6)%7);}
function coachPeriod(state,start,end){
 const totals={pz:0,ln:0,eg:0,an:0},active=[],days=[];
 for(let d=localDay(start);d<end;d=localDay(d,1)){
  const key=dateKey(d),row=state.days?.[key]||{},counts={};
  for(const k of Object.keys(totals)){counts[k]=number(row[k])?row[k]:0;totals[k]+=counts[k];}
  if(Object.values(counts).some(n=>n>0))active.push(key);
  days.push({date:key,counts,active:active.includes(key)});
 }
 const attempts={clean:0,retry:0,hint:0,abandoned:0};
 for(const x of state.attempts||[])if(x.at>=+start&&x.at<+end&&Object.hasOwn(attempts,x.kind))attempts[x.kind]++;
 const nAttempt=Object.values(attempts).reduce((a,b)=>a+b,0);
 const unique=new Map();
 for(const r of state.coachReviews||[])if(r.at>=+start&&r.at<+end&&r.n>0&&(!unique.has(r.id)||unique.get(r.id).at<=r.at))unique.set(r.id,r);
 const reviews=[...unique.values()];
 const n=reviews.reduce((s,r)=>s+r.n,0),major=reviews.reduce((s,r)=>s+r.major,0);
 const quality=n?Math.round(reviews.reduce((s,r)=>s+r.quality*r.n,0)/n):null;
 const tacticalPoints=new Map();
 for(const x of state.pzHist||[])if(Array.isArray(x)&&typeof x[0]==='string'&&x[0]>=dateKey(start)&&x[0]<dateKey(end)&&number(x[1],0,1e9))tacticalPoints.set(x[0],x[1]);
 const points=[...tacticalPoints].sort((a,b)=>a[0].localeCompare(b[0]));
 const tacticalElo=points.length?{first:points[0][1],last:points.at(-1)[1],points:points.length,delta:points.length>=2?points.at(-1)[1]-points[0][1]:null}:null;
 return {totals,active,days,attempts,nAttempt,cleanRate:nAttempt?Math.round(attempts.clean/nAttempt*100):null,reviews:reviews.length,n,major,quality,errorRate:n?Math.round(1000*major/n)/10:null,tacticalElo};
}
function personalStats(state,period='30',now=new Date()){
 const span=prefChoices.statsPeriod.includes(String(period))?Number(period):30;
 const start=localDay(now,1-span),end=localDay(now,1);
 const current=coachPeriod(state,start,end),previous=coachPeriod(state,localDay(start,-span),start);
 const elo=new Map(),dateSet=new Set(current.days.map(d=>d.date));
 for(const x of state.pzHist||[])if(Array.isArray(x)&&dateSet.has(x[0])&&number(x[1],0,1e9))elo.set(x[0],x[1]);
 const activity=current.days.map(d=>({date:d.date,total:Object.values(d.counts).reduce((a,b)=>a+b,0),counts:d.counts}));
 return {span,start:dateKey(start),end:dateKey(now),current,previous,activity,elo:[...elo].sort((a,b)=>a[0].localeCompare(b[0]))};
}
function weeklyCoachReport(state,now=new Date()){
 const start=weekStart(now),end=localDay(now,1),prevStart=localDay(start,-7),prevEnd=localDay(end,-7),goals=coachGoals(state.coachGoals);
 const current=coachPeriod(state,start,end),previous=coachPeriod(state,prevStart,prevEnd);
 const targetDays=goals.days.length,plannedActive=current.active.filter(k=>goals.days.includes(new Date(k+'T12:00:00').getDay())).length;
 // No claim of improvement unless both samples are sufficiently large.
 const compare={clean:current.nAttempt>=10&&previous.nAttempt>=10?current.cleanRate-previous.cleanRate:null,errors:current.reviews>=3&&previous.reviews>=3&&current.n>=30&&previous.n>=30?Math.round((current.errorRate-previous.errorRate)*10)/10:null};
 return {start:dateKey(start),through:dateKey(now),prevStart:dateKey(prevStart),prevThrough:dateKey(localDay(prevEnd,-1)),goals,current,previous,targetDays,plannedActive,compare};
}
function recurringWeaknesses(state){
 const byId=new Map();for(const r of state.coachReviews||[])if(r?.id&&r.n>0&&(!byId.has(r.id)||byId.get(r.id).at<=r.at))byId.set(r.id,r);
 const recent=[...byId.values()].sort((a,b)=>b.at-a.at).slice(0,10),phases=[];
 for(const phase of ['op','mid','end']){
  let n=0,e=0,games=0;for(const r of recent){const p=r.phases?.[phase];if(!p)continue;n+=p.n;e+=p.e;if(p.e>0)games++;}
  if(n>=12&&e>=3&&games>=2&&e/n>=.1)phases.push({phase,n,e,games,rate:Math.round(e/n*100)});
 }
 phases.sort((a,b)=>b.rate-a.rate||b.e-a.e);
 const allowed=['mate2','mate3','fork','disc','sac','promo','end','mat'];
 const themes=Object.entries(state.th||{}).filter(([k,t])=>allowed.includes(k)&&t.n>=8&&t.n-t.ok>=3&&t.ok/t.n<.65).map(([theme,t])=>({theme,n:t.n,miss:t.n-t.ok,rate:Math.round(100*t.ok/t.n)})).sort((a,b)=>a.rate-b.rate||b.n-a.n);
 return {sample:recent.length,phases,themes};
}
function weeklyCoachPlan(profile,state,elo,now=new Date()){
 const goals=coachGoals(state.coachGoals),weak=recurringWeaknesses(state),insight=coachInsights(state);
 const known=number(elo,100,5000),level=!known?'inconnu':elo<1000?'fondations':elo<1600?'intermédiaire':'avancé';
 const weights=({fondations:[2,5,3,1],intermédiaire:[3,5,2,2],avancé:[4,3,3,3],inconnu:[3,4,2,2]}[level]).slice();
 const phase=goals.focus!=='auto'?goals.focus:weak.phases[0]?.phase||insight.priority||({open:'op',tac:'mid',end:'end'}[profile?.goal])||null;
 const phaseIndex={op:0,mid:1,end:2};if(phase)weights[phaseIndex[phase]]+=3;
 if(weak.themes.length||personalQueue(state).items.length)weights[1]+=2;
 const order=[0,1,2,3].sort((a,b)=>weights[b]-weights[a]||a-b);
 if(goals.focus!=='auto'){const ix=phaseIndex[goals.focus];order.splice(order.indexOf(ix),1);order.unshift(ix);}
 const daily=[15,20,30,45,60,90,120].includes(profile?.time)?profile.time:30;
 const start=weekStart(now),week=[];
 // La dernière semaine terminée fixe l'effort conseillé pour la suivante.
 const last=coachWeeklyPractice(state,localDay(start,-1)).current;
 const pace=last.n<5?'steady':last.rate<60?'review':last.rate>=80?'deeper':'steady';
 const target=number(profile?.target,400,3000)?Math.round(profile.target):null;
 const gap=known&&target!==null?target-elo:null,near=gap!==null&&gap>0&&gap<=75;
 const priority=['ln','pz','eg','an'][order[0]];
 const currentWeek=Math.floor(Date.UTC(start.getFullYear(),start.getMonth(),start.getDate())/604800000);
 // Un thème principal et une rotation qui conserve la stratégie et les révisions,
 // même sur les séances courtes. Le choix manuel reste prioritaire.
 const cycle=level==='fondations'?['coach','eg','ln','strategy','academy','an','pz']:
    level==='avancé'?['strategy','an','coach','eg','ln','pz','academy']:
    ['coach','ln','strategy','eg','pz','an','academy'];
 const rotation=cycle.filter(k=>k!==priority);
 const length=daily<=15?2:daily<=30?3:daily<=45?4:5;
 const units=daily/5;
 let cursor=((currentWeek%rotation.length)+rotation.length)%rotation.length,index=0;
 for(let i=0;i<7;i++){
  const d=localDay(start,i),day=d.getDay(),scheduled=goals.days.includes(day);
  let blocks=[];
  if(scheduled){
   const picks=[priority];
   const include=k=>{if(picks.length<length&&!picks.includes(k))picks.push(k);};
   if(index===0||index%2===0&&pace==='review')include('coach');
   else if(index===1&&near)include('an');
   else if(index===1&&pace==='deeper')include('strategy');
   while(picks.length<length)include(rotation[cursor++%rotation.length]);
   const extras=Array(picks.length).fill(1);
   const main=pace==='review'&&picks.includes('coach')?picks.indexOf('coach'):0;
   for(let j=0;j<units-picks.length;j++)extras[j%2===0?main:(1+Math.floor(j/2))%picks.length]++;
   blocks=picks.map((kind,k)=>({kind,minutes:extras[k]*5}));
   blocks.sort((a,b)=>Number(b.kind==='coach')-Number(a.kind==='coach'));
   index++;
  }
  week.push({date:dateKey(d),day,scheduled,blocks,minutes:scheduled?daily:0});
 }
 return {level,elo:known?elo:null,phase,manual:goals.focus!=='auto',daily,weeklyMinutes:goals.days.length*daily,week,weak,
  adaptive:true,priority,pace,near,last,target,gap};
}
// V5.0 — separate log for modes not counted by the legacy daily counters.
const DAILY_EXTRA=['ln','pz','eg','academy','coach','strategy'];
// Une seule position par journée de Paris, quel que soit le fuseau du joueur.
function challengeDate(now=new Date()){
 const parts=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',day:'2-digit',month:'2-digit',year:'numeric'}).formatToParts(now);
 return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');
}
function dailyChallenge(pool,now=new Date()){
 if(!pool?.length)return null;
 const date=challengeDate(now),day=Math.floor(Date.parse(date)/86400000);
 const index=((day*37)%pool.length+pool.length)%pool.length;
 const [fen,line,rating,source]=pool[index];
 return {date,index,fen,moves:line.split(' '),rating,source};
}
function validDuels(log){
 return isObj(log)&&Object.keys(log).length<=366&&Object.entries(log).every(([d,v])=>
  /^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d&&['assisted','guided','clean'].includes(v));
}
// L’indice et le premier écart sont conservés même après fermeture. Un rejeu ne change aucun résultat.
function recordChallenge(state,date,event,now=new Date()){
 if(!['assist','solve'].includes(event)||date!==challengeDate(now))return null;
 const log=state.duels||{},old=log[date];
 if(old==='clean'||old==='guided'||event==='assist'&&old==='assisted')return null;
 const result=event==='assist'?'assisted':old==='assisted'?'guided':'clean';
 const next={...log,[date]:result};
 for(const k of Object.keys(next).sort().slice(0,-366))delete next[k];
 state.duels=next;
 if(event==='solve')recordDailyActivity(state,'pz',now);
 return result;
}
function validDailyActivity(log){
 return isObj(log)&&Object.keys(log).length<=180&&Object.entries(log).every(([d,r])=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&isObj(r)&&Object.keys(r).every(k=>DAILY_EXTRA.includes(k)&&Number.isSafeInteger(r[k])&&r[k]>=0&&r[k]<=10000));
}
function recordDailyActivity(state,kind,now=new Date()){
 if(!DAILY_EXTRA.includes(kind)||!Number.isFinite(+now))return false;
 const log=validDailyActivity(state.dailyActivity)?state.dailyActivity:{},key=dateKey(now),row={...log[key]};
 row[kind]=Math.min(10000,(row[kind]||0)+1);
 const next={...log,[key]:row};
 for(const k of Object.keys(next).sort().slice(0,-180))delete next[k];
 state.dailyActivity=next;return true;
}
function dailyCounts(state,key){
 const base=state.days?.[key]||{},extra=state.dailyActivity?.[key]||{};
 return Object.fromEntries(['ln','pz','eg','an','academy','coach','strategy'].map(k=>[k,(number(base[k])&&['ln','pz','eg','an'].includes(k)?base[k]:0)+(number(extra[k])&&DAILY_EXTRA.includes(k)?extra[k]:0)]));
}
function dailyProgram(profile,state,elo,hasGames,now=new Date(),weekly=null){
 const P=weekly||weeklyCoachPlan(profile,state,elo,now),key=dateKey(now),day=P.week.find(x=>x.date===key),counts=dailyCounts(state,key);
 const blocks=[];
 for(const raw of day?.blocks||[]){
  const kind=raw.kind==='an'&&!hasGames?'academy':raw.kind;
  const found=blocks.find(b=>b.kind===kind);
  if(found)found.minutes+=raw.minutes;else blocks.push({kind,minutes:raw.minutes});
 }
 // Reserve a short guided lesson on longer scheduled days without exceeding the budget.
 if(!P.adaptive&&blocks.length&&day.minutes>=30&&!blocks.some(b=>b.kind==='academy')){
  blocks[0].minutes-=10;blocks.push({kind:now.getDay()%2===0?'coach':'academy',minutes:10});
 }
 const tasks=blocks.map(b=>{
  // Une position plus approfondie demande davantage de calcul et donc de temps.
  const pace=P.pace==='deeper'?5:P.pace==='review'?4:3;
  const interval={pz:pace,ln:P.level==='avancé'?10:5,eg:10,coach:8,strategy:10}[b.kind];
  const target=interval?Math.max(1,Math.floor(b.minutes/interval)):1;
  return {...b,target,done:Math.min(target,counts[b.kind]),complete:counts[b.kind]>=target};
 });
 return {key,scheduled:!!day?.scheduled,minutes:day?.minutes||0,tasks,next:tasks.find(b=>!b.complete)||null,completed:tasks.filter(b=>b.complete).length};
}
function dailyWeekSummary(state,now=new Date()){
 const start=weekStart(now),totals={ln:0,pz:0,eg:0,an:0,academy:0,coach:0,strategy:0},active=[];
 for(let d=start;d<=now;d=localDay(d,1)){
  const key=dateKey(d),row=dailyCounts(state,key);
  if(Object.values(row).some(n=>n>0))active.push(key);
  for(const k of Object.keys(totals))totals[k]+=row[k];
 }
 return {start:dateKey(start),through:dateKey(now),active:active.length,totals};
}
// Exact SAN prefix in own imported games, not a causal estimate of win chances.
function coachOpeningRecommendations(reps,selected,playerGames,progress={},now=Date.now()){
 const recent=playerGames.slice(-100),out=[];
 for(const group of ['w','be4','bd4']){
  const rep=selected[group];if(!openingKeys(reps,group).includes(rep))continue;
  const gs=recent.filter(g=>Array.isArray(g.moves)&&(group==='w'?g.side==='w':g.side==='b'&&g.moves[0]===(group==='be4'?'e4':'d4')));
  const candidates=reps[rep].lines.map((l,i)=>{
   const moves=l[1].split(' '),stat=progress[rep+':'+l[1]],due=!stat||stat.due<=now,level=stat?.b||0;
   let matched=0;for(const g of gs){let n=0;while(n<moves.length&&n<g.moves.length&&moves[n]===g.moves[n])n++;if(n>=Math.min(4,moves.length)&&n>=3)matched++;}
   return {group,rep,i,name:l[0],repName:reps[rep].name,due,level,matched,sample:gs.length};
  });
  candidates.sort((a,b)=>Number(b.due)-Number(a.due)||b.matched-a.matched||a.level-b.level||a.i-b.i);
  if(candidates.length)out.push(candidates[0]);
 }
 return out;
}

// V4.8 : parcours tactique indépendant de l'Elo classé et des anciennes statistiques.
const tacticalThemes=['mate1','mate2','mate3','fork','disc','sac','promo','end','mat'];
const tacticalModes=['mix','combo','review'];
const tacticalKinds=['clean','assisted','skip','timeout'];
const tacticalKey=k=>typeof k==='string'&&(/^[Lb]\d{1,6}$/.test(k)||(/^m.+$/.test(k)&&k.length<=4001))&&!['__proto__','constructor','prototype'].includes(k);
const tacticalDefaults=()=>({items:{},themes:{},sessions:{}});
function validTactical(x){
 const n=(v,min,max)=>Number.isSafeInteger(v)&&number(v,min,max);
 return isObj(x)&&isObj(x.items)&&Object.keys(x.items).length<=12000&&isObj(x.themes)&&isObj(x.sessions)&&
 Object.entries(x.items).every(([k,r])=>tacticalKey(k)&&isObj(r)&&n(r.n,1,1e6)&&n(r.clean,0,r.n)&&n(r.box,0,5)&&n(r.due,0,8.64e15)&&n(r.at,0,8.64e15)&&tacticalKinds.includes(r.last))&&
 Object.entries(x.themes).every(([k,r])=>tacticalThemes.includes(k)&&isObj(r)&&n(r.n,1,1e9)&&n(r.clean,0,r.n))&&
 Object.entries(x.sessions).every(([k,r])=>['mix','combo','review','timed'].includes(k)&&isObj(r)&&n(r.n,1,1e6)&&n(r.best,0,5));
}
function tacticalWeak(state){
 const recent=state.tactical?.themes||{},old=state.th||{};
 return tacticalThemes.map(k=>{const a=recent[k],b=old[k];const n=(a?.n||0)*2+(b?.n||0),ok=(a?.clean||0)*2+(b?.ok||0);return {k,n,rate:(ok+2)/(n+4)};}).filter(r=>r.n>=4).sort((a,b)=>a.rate-b.rate).filter(r=>r.rate<.75).slice(0,2).map(r=>r.k);
}
function tacticalDue(state,key,now){
 const own=state.tactical?.items?.[key],legacy=state.pzReview?.[key];
 return own?own.due<=now:legacy?legacy.due<=now:state.pzDone?.[key]===2;
}
function tacticalPick(pool,state,mode,target,seen=[],now=Date.now(),random=Math.random){
 if(!tacticalModes.includes(mode))return null;
 const used=new Set(seen),weak=new Set(tacticalWeak(state)),items=state.tactical?.items||{};
 const candidates=pool.filter(p=>tacticalKey(p.key)&&!used.has(p.key)&&number(p.rating,0,10000)&&Array.isArray(p.moves)&&p.moves.length&&
 (mode!=='combo'||p.moves.length>=5)&&(mode!=='review'||tacticalDue(state,p.key,now))&&(mode==='review'||!items[p.key]||tacticalDue(state,p.key,now)));
 const due=candidates.filter(p=>tacticalDue(state,p.key,now));
 // En séance mixte on alterne révision et découverte, sans répéter une position.
 const selected=mode==='review'||(mode==='mix'&&seen.length%2===0&&due.length)?due:candidates;
 const list=(selected.length?selected:candidates).map(p=>({p,score:Math.abs(p.rating-target)-(p.th||[]).filter(t=>weak.has(t)).length*180+(state.pzDone?.[p.key]===1&&!tacticalDue(state,p.key,now)?150:0)})).sort((a,b)=>a.score-b.score);
 const near=list.slice(0,Math.min(8,list.length)).filter(x=>x.score<=list[0].score+80);
 return near[Math.min(near.length-1,Math.max(0,Math.floor(random()*near.length)))]?.p||null;
}
function tacticalTarget(rating,kind){return Math.max(600,Math.min(3000,Math.round(rating+(kind==='clean'?80:-100))));}
function recordTactical(state,p,kind,now=Date.now()){
 if(!tacticalKey(p?.key)||!tacticalKinds.includes(kind)||!Number.isSafeInteger(now)||!number(now,0,8.63e15)||!validTactical(state.tactical))return false;
 const a=state.tactical,old=a.items[p.key];if((old?.n||0)>=1e6||(!old&&Object.keys(a.items).length>=12000))return false;
 const clean=kind==='clean',box=clean?Math.min(5,(old?.box||0)+1):0;
 a.items[p.key]={n:(old?.n||0)+1,clean:(old?.clean||0)+Number(clean),box,due:now+[.04,1,3,7,14,30][box]*86400000,at:now,last:kind};
 for(const k of new Set((p.th||[]).filter(t=>tacticalThemes.includes(t)))){const r=a.themes[k]||(a.themes[k]={n:0,clean:0});if(r.n<1e9){r.n++;r.clean+=Number(clean);}}
 return true;
}
function recordTacticalSession(state,mode,score){
 if(!['mix','combo','review','timed'].includes(mode)||!Number.isInteger(score)||!number(score,0,5)||!validTactical(state.tactical))return false;
 const a=state.tactical.sessions,old=a[mode];if((old?.n||0)>=1e6)return false;
 a[mode]={n:(old?.n||0)+1,best:Math.max(old?.best||0,score)};return true;
}

// V4.9 : mémorisation par position de répertoire (chemin SAN, pas une évaluation moteur).
const openingLabDefaults=()=>({positions:{},exams:{}});
const openingLabKey=(rep,prefix)=>'o:'+rewardId(rep+'|'+prefix.join(' '));
function validOpeningLab(s){
 const n=(v,min,max)=>Number.isSafeInteger(v)&&number(v,min,max);
 return isObj(s)&&isObj(s.positions)&&Object.keys(s.positions).length<=12000&&isObj(s.exams)&&Object.keys(s.exams).length<=30&&
 Object.entries(s.positions).every(([k,r])=>/^o:[0-9a-f]{16}$/.test(k)&&isObj(r)&&n(r.n,1,1e6)&&n(r.clean,0,r.n)&&n(r.box,0,5)&&n(r.due,0,8.64e15)&&n(r.at,0,8.64e15))&&
 Object.entries(s.exams).every(([k,r])=>!!openingGroup(k)&&isObj(r)&&n(r.n,1,1e6)&&n(r.best,0,3));
}
function openingLabNodes(Chess,rep,r){
 if(!openingGroup(rep)||!r||!Array.isArray(r.lines))return [];
 const map=new Map();
 r.lines.forEach((line,i)=>{
  const c=new Chess(),prefix=[];
  for(const san of line[1].split(' ')){
   const m=c.move(san);if(!m)break;
   const path=prefix.join(' ');let node=map.get(path);
   if(!node){node={key:openingLabKey(rep,prefix),prefix:prefix.slice(),side:m.color,children:[]};map.set(path,node);}
   let branch=node.children.find(b=>b.san===m.san);
   if(!branch){branch={san:m.san,indices:[]};node.children.push(branch);}
   branch.indices.push(i);prefix.push(m.san);
  }
 });
 return [...map.values()];
}
function openingLabQueue(nodes,state,side,mode,now=Date.now(),random=Math.random){
 const p=state.openingLab?.positions||{};
 const pool=nodes.filter(n=>n.side===side&&(mode==='review'||n.prefix.length>=2)&&n.children.length&&
 (mode!=='review'||p[n.key]&&p[n.key].due<=now));
 if(mode==='review')return pool.sort((a,b)=>p[a.key].box-p[b.key].box||p[a.key].due-p[b.key].due).slice(0,5);
 if(mode!=='exam')return [];
 // Avoid testing the same immediate opponent response when possible.
 const first=pool.map(n=>({n,r:random()})).sort((a,b)=>a.r-b.r).map(x=>x.n),out=[],seen=new Set();
 for(const n of first){const branch=n.prefix.slice(0,4).join(' ');if(!seen.has(branch)){seen.add(branch);out.push(n);}if(out.length===3)return out;}
 for(const n of first){if(!out.includes(n))out.push(n);if(out.length===3)break;}return out;
}
function recordOpeningLab(state,key,clean,now=Date.now()){
 if(!/^o:[0-9a-f]{16}$/.test(key)||typeof clean!=='boolean'||!Number.isSafeInteger(now)||!number(now,0,8.63e15)||!validOpeningLab(state.openingLab))return false;
 const map=state.openingLab.positions,old=map[key];if((old?.n||0)>=1e6||!old&&Object.keys(map).length>=12000)return false;
 const box=clean?Math.min(5,(old?.box||0)+1):0;
 map[key]={n:(old?.n||0)+1,clean:(old?.clean||0)+Number(clean),box,due:now+[.04,1,3,7,14,30][box]*86400000,at:now};return true;
}
function recordOpeningLabExam(state,rep,score){
 if(!openingGroup(rep)||!Number.isInteger(score)||!number(score,0,3)||!validOpeningLab(state.openingLab))return false;
 const map=state.openingLab.exams,old=map[rep];if((old?.n||0)>=1e6)return false;
 map[rep]={n:(old?.n||0)+1,best:Math.max(old?.best||0,score)};return true;
}
function openingGameCorrections(Chess,mine,games,side){
 const byId=new Map(games.filter(g=>g.side===side).map(g=>[g.id,g]));
 return (mine||[]).flatMap(p=>{
  const e=p.coachEvidence;if(!e||p.coachPhase!=='op'||!Number.isInteger(e.ply)||e.ply<1||e.ply>24||e.before-e.after<1||e.best!==p.moves?.[0])return [];
  const g=byId.get(p.id.slice(0,p.id.lastIndexOf(':')));if(!g||p.id!==g.id+':'+(e.ply-1)||!Array.isArray(g.moves)||g.start&&g.start!==START)return [];
  const pos=openingPosition(Chess,g.moves,e.ply-1);if(!pos||pos.c.fen()!==p.fen||pos.c.turn()!==side)return [];
  const played=new Chess(p.fen).move(g.moves[e.ply-1]),best=new Chess(p.fen).move(uciObj(e.best));
  if(!played||!best||played.from+played.to+(played.promotion||'')!==e.played||played.san===best.san)return [];
  return [{p,game:g,played:played.san,best:best.san,loss:e.before-e.after}];
 }).sort((a,b)=>b.loss-a.loss).slice(0,12);
}

// Une seule prochaine action, choisie à partir de la séance et du programme local.
function nextActivity(state, plan, lesson=null) {
 const session=coachSessionSummary(state.coachSession);
 if(session.total>session.finished){
  const next=state.coachSession.items.find(item=>item.result===null);
  return {kind:'session',topic:next.topic,done:session.finished,total:session.total};
 }
 if(lesson&&!lesson.finished){
  const total=(lesson.mode==='exam'?lesson.questions:lesson.steps)?.length;
  if(total&&lesson.step<total)return {kind:'lesson',done:lesson.step,total};
 }
 if(plan.next)return {kind:plan.next.kind,done:plan.next.done,total:plan.next.target,minutes:plan.next.minutes};
 return {kind:plan.scheduled?'complete':'rest'};
}
// N’inclure que les variantes déjà jouées des répertoires choisis.
function dueOpenings(reps, selection, progress, now=Date.now()){
 const rows=[];
 for(const rep of new Set(Object.values(selection||{}))){
  const lines=reps[rep]?.lines;
  if(!Array.isArray(lines))continue;
  lines.forEach(([name,moves],i)=>{
   const stat=progress?.[rep+':'+moves];
   if(openingIsDue(stat,now))rows.push({rep,i,name,due:stat.due});
  });
 }
 return rows.sort((a,b)=>a.due-b.due||a.i-b.i);
}
// Chaque palier est un objectif pédagogique, sans équivalence avec un classement officiel.
function trainingSteps(state,lessons,finals){
 return ['Débutant','Intermédiaire','Confirmé','Expert','Maître'].map((title,i)=>{
  const ending=i>=3,level=ending?i-1:i+1;
  const pool=(ending?finals:lessons).filter(l=>l.level===level);
  const completed=l=>ending?!!state.finalCourse?.lessons?.[l.id]?.clean:state.academy?.[l.id]?.best===3;
  const required=ending?pool.length:Math.min([3,5,8][i],pool.length);
  const done=pool.filter(completed).length;
  const exam=(ending?state.finalCourse?.exams:state.academyExams)?.[level]?.best;
  const minimum=ending?4:8,passed=Number.isFinite(exam)&&exam>=minimum;
  return {title,ending,level,done,required,exam,minimum,passed,complete:required>0&&done>=required&&passed,
    next:done<required?pool.find(l=>!completed(l))?.id:null};
 });
}
// Les compteurs de cours et de coach sont enregistrés séparément des quatre activités historiques.
function activityCalendar(state,span,now=new Date()){
 const n=[7,30,90].includes(+span)?+span:30;
 const rows=Array.from({length:2*n},(_,i)=>{
  const day=localDay(now,1-2*n+i),date=dateKey(day),counts=dailyCounts(state,date);
  return {date,weekday:(day.getDay()+6)%7,counts,total:Object.values(counts).reduce((a,b)=>a+b,0)};
 });
 const active=days=>days.filter(day=>day.total>0).length;
 const totals=days=>Object.fromEntries(Object.keys(rows[0].counts).map(k=>[k,days.reduce((a,d)=>a+d.counts[k],0)]));
 return {days:rows.slice(n),active:active(rows.slice(n)),previous:active(rows.slice(0,n)),
  totals:totals(rows.slice(n)),prior:totals(rows.slice(0,n))};
}


return {START,gameSide,gameAlias,validClassroom,guidedKey,positionThreat,skillAt,gameSkills,recentPersonal,skillReport,playerGrades,recordLessonMemory,memoryQueue,validLessonMemory,LESSON_DAYS,dailyChallenge,recordChallenge,frenchSan,coachTurningPoints,guidedRoutes,guidedKey,guidedPlan,nextActivity,dueOpenings,trainingSteps,activityCalendar,defaults,openingDepthTargets,extendPersonalOpening,recommendedOpeningDepth,validOpeningDepth,openingDepthPlan,recordOpeningDepth,validDailyActivity,recordDailyActivity,dailyCounts,dailyProgram,dailyWeekSummary,openingLabDefaults,openingLabKey,validOpeningLab,openingLabNodes,openingLabQueue,recordOpeningLab,recordOpeningLabExam,openingGameCorrections,tacticalDefaults,validTactical,tacticalWeak,tacticalDue,tacticalPick,tacticalTarget,recordTactical,recordTacticalSession,safeFen,safeEngineOptions,safeGameId,importedGameId,coachGoalDefaults,validCoachGoals,coachGoals,weeklyCoachReport,recurringWeaknesses,weeklyCoachPlan,coachOpeningRecommendations,coachPositionId,coachPracticeKey,validCoachPractice,recordCoachPractice,coachPracticeProfile,coachPracticeQueue,validCoachSession,coachSessionPlan,coachSessionResult,coachSessionSummary,validCoachGameDiagnosis,coachGameDiagnosis,validCoachPracticeLog,coachPersonalDiagnosis,coachWeeklyPractice,coachMilestone,comparableCoachScore,coachEngineLine,COACH_LABELS,trainingOutcome,recordTraining,validTraining,recordLesson,recordDeepLesson,validAcademyDeep,validAcademyPath,validAcademyExams,recordAcademyExam,validTrophies,unlockTrophy,trophyFor,trophySummary,personalQueue,coachTrend,rewardDefaults,recordReward,rewardSummary,trainingRank,achievementDefaults,validAchievements,achievementSummary,advanceAchievements,prefDefaults,validPref,dashboardOrder,personalStats,userKey,result,streak,legalLine,validGame,validateBackup,createStore,plan,reviewSchedule,validUci,uciObj,evalIndex,phaseOf,analyseMoves,openingPrefixes,moveBadgeKind,coachMoveFacts,coachHabits,coachReviewFocus,reviewSummary,coachInsights,openingGroup,openingKeys,openingMastery,openingSearch,openingBranches,openingPosition,validOpeningMixed,openingMixedBranches,openingMixedReply,recordOpeningMixed,openingMoveLesson,openingPlayedLesson,openingTransition,openingStylePlan,validFinalCourse,recordFinalLesson,recordFinalExam,finalExamPlan,finalObjective,validStrategy,recordStrategy,strategyPick,asBackup,backupEntries,deviceBackup,activateLocal,restoreLocal};
});
