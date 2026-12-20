'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../core.js'),A=require('../academy.js'),F=require('../finals.js');
const backup=require('../backup.js');

test('Action principale · séance sauvegardée, cours actif, programme, puis bilan ou repos',()=>{
 const state=C.defaults(),now=new Date(2026,11,21),plan=C.dailyProgram({time:30},state,null,false,now);
 assert.equal(C.nextActivity(state,plan).kind,plan.next.kind);
 const lesson={step:3,steps:Array(12)};
 assert.deepEqual(C.nextActivity(state,plan,lesson),{kind:'lesson',done:3,total:12});
 const pool=['mate','ending'].map((topic,i)=>({topic,level:1,fen:'position-'+i,id:'guide-'+i}));
 state.coachSession=C.coachSessionPlan(state,pool,'auto','mate',1,3);
 const [first,second]=state.coachSession.items;
 assert.equal(C.nextActivity(state,plan,lesson).topic,first.topic);
 C.coachSessionResult(state.coachSession,first.key,'clean');
 assert.equal(C.nextActivity(state,plan,lesson).topic,second.topic);
 C.coachSessionResult(state.coachSession,second.key,'skipped');
 assert.equal(C.nextActivity(state,plan,lesson).kind,'lesson');
 lesson.finished=true;
 assert.equal(C.nextActivity(state,{scheduled:true},lesson).kind,'complete');
 assert.equal(C.nextActivity(state,{scheduled:false}).kind,'rest');
});

test('Révisions · uniquement les lignes jouées et échues des répertoires choisis',()=>{
 const reps={a:{lines:[['Jamais jouée','d4'],['Due','e4'],['Plus tard','c4']]},b:{lines:[['Première','e5']]},c:{lines:[['Autre','b6']]}};
 const progress={'a:e4':{due:100},'a:c4':{due:101},'b:e5':{due:50},'c:b6':{due:14}};
 assert.deepEqual(C.dueOpenings(reps,{w:'a',be4:'b'},progress,100).map(s=>s.name),['Première','Due']);
 const white={w_e4:reps.a};
 const played={'w_e4:e4':{b:0,due:100},'w_e4:c4':{b:1,due:101}};
 const matches=filter=>C.openingSearch(white,'w','w_e4','current',filter,'',played,100).map(s=>s.i);
 assert.deepEqual(matches('due'),[1]);
 assert.deepEqual(matches('new'),[0]);
});

test('Calendrier · périodes contiguës, séances du coach et cours compris',()=>{
 const state=C.defaults(),monday=new Date(2026,11,21,12);
 state.days={'2026-12-15':{pz:2},'2026-12-04':{ln:1},'2026-12-14':{ln:3}};
 C.recordDailyActivity(state,'academy',monday);
 C.recordDailyActivity(state,'coach',monday);
 C.recordDailyActivity(state,'eg',new Date(2026,11,15,12));
 const cal=C.activityCalendar(state,'7',monday);
 assert.equal(cal.days.length,7);
 assert.equal(cal.active,2);assert.equal(cal.previous,1);
 assert.equal(cal.prior.ln,3);assert.equal(cal.totals.eg,1);assert.equal(cal.totals.academy,1);
 assert.equal(cal.days[0].total,3);assert.equal(cal.days.at(-1).weekday,0);
 assert.equal(cal.days.at(-1).total,2);
});

test('Parcours · chaque palier exige un nombre de réussites et son examen',()=>{
 const s=C.defaults(),path=()=>C.trainingSteps(s,A.lessons,F.lessons);
 assert.equal(path().length,5);
 for(const [i,t] of path().entries()){
  assert.ok(t.next);assert.ok(!t.complete);
  const items=(t.ending?F.lessons:A.lessons).filter(l=>l.level===t.level);
  for(const l of items.slice(0,t.required)){
   if(t.ending)s.finalCourse.lessons[l.id]={clean:1};
   else s.academy[l.id]={best:3};
  }
  assert.ok(!path()[i].next);assert.equal(path()[i].complete,false);
  const exams=t.ending?s.finalCourse.exams:s.academyExams;
  exams[t.level]={best:t.minimum-1};assert.equal(path()[i].complete,false);
  exams[t.level].best=t.minimum;
  assert.equal(path()[i].complete,true);
 }
 assert.ok(path().every(t=>t.complete));
});

test('Sauvegarde privée · consentement, regroupement des modifications et arrêt en cas de conflit',async()=>{
 const calls=[];let message;
 const sync=backup({delay:3,owner:()=>'',readLocal:()=>({app:'coach-echecs'}),notify:(s,m)=>{message=m;},
  rpc:async a=>{calls.push(a);return calls.length===3?{conflict:true}:{nickname:'Test',revision:a.p_action==='info'?null:'v1'};}});
 sync.changed();await sync.request('start');assert.equal(calls.length,0);
 await sync.request('info');assert.equal(calls[0].p_action,'info');assert.equal(calls[0].p_payload,undefined);
 await sync.request('start');assert.ok(sync.state().active);
 sync.changed();sync.changed();await new Promise(r=>setTimeout(r,30));
 assert.equal(calls.length,3);assert.equal(calls[2].p_expected,'v1');
 assert.equal(sync.state().active,false);assert.match(message,/modifié/);
 sync.changed();await sync.request('start');assert.equal(calls.length,3);
});

test('Sauvegarde privée · arrêt sur changement de profil, lecture sans activation',async()=>{
 let user='a',writes=0;
 const sync=backup({owner:()=>user,readLocal:()=>({}),notify:()=>{},rpc:async a=>{
  if(a.p_action==='write')writes++;
  if(a.p_action==='read')return {payload:{app:'coach-echecs'}};
  return {nickname:'Test',revision:'v1'};
 }});
 await sync.request('info');assert.equal((await sync.request('read')).app,'coach-echecs');
 assert.equal(sync.state().active,false);
 await sync.request('start');user='b';await sync.request('write');
 assert.equal(writes,1);assert.equal(sync.state().active,false);
});
