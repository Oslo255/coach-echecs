const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const src=read('app.js');
function section(start,stop){
 const a=src.indexOf(start),b=src.indexOf(stop,a+start.length);
 assert.ok(a>=0&&b>a,start);
 return src.slice(a,b);
}
function ui(){
 const nodes={},events=[];
 const $=key=>nodes[key]??(nodes[key]={
  value:'',classList:{toggle:(key,flag)=>{nodes[key]=flag;}},
  click:()=>events.push('click:'+key),focus:()=>events.push('focus:'+key),
  scrollIntoView:()=>events.push('scroll:'+key)
 });
 const x={$,nodes,events,lichessLink:{show:()=>events.push('open:lichess')},ana:{vs:false},ac:null,view:'puz',profile:null,AC_LEVELS:['Niveau 1'],
  ciSessionCurrent:()=>x.session,dailyLaunch:kind=>events.push('daily:'+kind),
  C:{coachSessionSummary:s=>({total:s.items.length,finished:s.items.filter(i=>i.result!==null).length}),
   userKey:name=>name.toLowerCase()},
  store:{hasArchive:()=>false,set:(key,obj)=>{x.saved=obj;return true;}},
  onb:{time:15,goal:'elo'},onbStep:n=>events.push('onb:'+n),finishOnb:n=>events.push('finish:'+n),
  showGen:(t,html)=>{x.title=t;$('genB').innerHTML=html;},closeGen:()=>events.push('close'),
  openOnb:n=>events.push('open:'+n),navigate:key=>events.push('navigate:'+key),
  canChangeProfile:()=>true,confirm:()=>{events.push('confirm');return false;},
  playOrResume:()=>events.push('play'),sectionIcon:()=>'',esc:s=>s.replaceAll('<','&lt;')
 };
 vm.runInNewContext([
  section('const confirmChoice=', 'const esc ='),
  section('const activities = [','...activities.map(([id])=>id)')+'...activities.map(([id])=>id)]);',
  section('const workshopCopy=',"$('trainSearch').onclick="),
  section('function chooseAnalysisSource()', "$('anaGames').onclick ="),
  section('function saveProfile()', "$('onbBack').onclick =")
 ].join('\n'),x);
 return x;
}
function tap(data){return {target:{closest:()=>({dataset:data})}};}
test('Activités donne accès aux cinq ateliers et conserve l’exercice lorsqu’on le sélectionne à nouveau',()=>{
 const x=ui();x.showActivities();const box=x.$('genB');
 for(const id of ['academy','open','puz','ana','end','train'])assert.ok(box.innerHTML.includes('data-workshop="'+id+'"'));
 assert.match(box.innerHTML,/data-workshop="puz" aria-current="page"/);
 box.onclick(tap({workshop:'inconnu'}));assert.deepEqual(x.events,[]);
 box.onclick(tap({workshop:'puz'}));assert.deepEqual(x.events,['close']);
 x.showActivities();box.onclick(tap({workshop:'end'}));
 assert.deepEqual(x.events,['close','close','navigate:end']);
});
test('Reprendre distingue cours, séance et partie et retire chaque activité terminée',()=>{
 const x=ui();x.renderResumable();assert.equal(x.nodes.hide,true);
 x.ac={mode:'lesson',steps:[{},{}],step:1,lesson:{title:'<Mon cours>'}};
 x.session={items:[{result:'done'},{result:null}]};x.ana.vs=true;
 x.renderResumable();const box=x.$('trainResume');
 assert.equal(x.nodes.hide,false);assert.doesNotMatch(box.innerHTML,/<Mon cours>/);
 assert.match(box.innerHTML,/Étape 2 sur 2/);assert.match(box.innerHTML,/Position 2 sur 2/);
 for(const resume of ['0','1','2'])box.onclick(tap({resume}));
 assert.deepEqual(x.events,['navigate:academy','daily:coach','play']);
 x.ac.finished=true;x.session.items[1].result='done';x.ana.vs=false;
 x.renderResumable();assert.equal(x.nodes.hide,true);assert.equal(box.innerHTML,'');
 x.ac={mode:'exam',level:0,questions:Array(10),step:3};
 x.renderResumable();assert.match(box.innerHTML,/Examen · Niveau 1/);assert.match(box.innerHTML,/Étape 4 sur 10/);
});
test('Analyse sans partie propose import, saisie et échiquier sans erreur de navigation',()=>{
 const x=ui();
 for(const button of ['startGameImport','startPositionImport','startFreeAnalysis','startLichess']){
  x.chooseAnalysisSource();assert.ok(x.$('genB').innerHTML.includes('id="'+button+'"'));x.$(button).onclick();
 }
 assert.deepEqual(x.events,['close','open:2','close','click:anaPaste','close','scroll:anaBoard','open:lichess']);
});
test('Le premier programme peut débuter sans pseudo puis accueillir un import sans changer de joueur',()=>{
 const x=ui();x.$('onbNext').onclick();assert.deepEqual(x.events,['finish:0']);
 assert.equal(x.saved.user,'');assert.equal(x.saved.time,15);
 x.onb.importing=true;x.$('onbNext').onclick();assert.equal(x.$('onbExtras').open,true);
 assert.match(x.$('onbNotice').textContent,/pseudo/);
 x.$('fUser').value='  ChessUser  ';x.$('onbNext').onclick();
 assert.equal(x.saved.user,'ChessUser');assert.deepEqual(x.events,['finish:0','focus:fUser','onb:2']);
});
test('Un profil existant et une archive restent protégés en cas de changement involontaire',()=>{
 const x=ui();x.profile={user:'Alice'};x.$('onbNext').onclick();assert.equal(x.saved,undefined);
 x.$('fUser').value='Bob';x.$('onbNext').onclick();assert.equal(x.profile.user,'Alice');
 x.profile={user:''};x.store.hasArchive=()=>true;x.$('onbNext').onclick();assert.equal(x.profile.user,'');
 assert.deepEqual(x.events,['focus:fUser','confirm','confirm']);
 x.onb.creating=true;x.$('fUser').value='';assert.equal(x.saveProfile(),false);
});
test('Les nouveaux liens des amis et les commandes des ateliers ont une cible unique',()=>{
 for(const page of ['index.html','amis.html']){
  const html=read(page),ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  if(page==='amis.html'){
   for(const id of ['addFriend','friendRequests','mySharing','friendList']){
    assert.ok(ids.includes(id)&&html.includes('href="#'+id+'"'));
   }
  }else{
   for(const id of ['acLessonIdea','ciIntroCard','ciDialog','trainResume','onbCancel','sessionChoice'])assert.ok(ids.includes(id));
   assert.match(html,/id="ciAskShow"[^>]+aria-controls="ciDialog"/);
  }
 }
});
