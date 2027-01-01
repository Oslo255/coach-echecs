/* Coach vocal. L'échiquier fournit les faits, la synthèse de l'appareil lit
   une phrase à la fois. Une lecture ne demande ni micro ni position distante. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();
 else root.ChessVoice=factory();
})(globalThis,function(){
 'use strict';
 const ranks=['','un','deux','trois','quatre','cinq','six','sept','huit'];
 const files={a:'a',b:'bé',c:'cé',d:'dé',e:'e',f:'effe',g:'gé',h:'ache'};
 const pieces={p:'pion',n:'cavalier',b:'fou',r:'tour',q:'dame',k:'roi'};
 const names={C:'cavalier',F:'fou',T:'tour',D:'dame',R:'roi',N:'cavalier',B:'fou',Q:'dame',K:'roi'};
 const article=piece=>['q','r'].includes(piece)?'la':'le';
 const suffix=s=>s==='#'?', échec et mat':s==='+'?', échec':'';
 const promotion=p=>p?', avec promotion en '+names[p]:'';
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
 const join=parts=>[...new Set(parts.map(clean).filter(Boolean))].map(s=>/[.!?…]$/.test(s)?s:s+'.').join(' ');
 // Les textes de l'application emploient la notation française. Traiter les
 // coups avant les cases seules, sans confondre une colonne et une pièce.
 function spoken(text){
  return clean(text)
   .replace(/\b(?:https?:\/\/|www\.)\S+/gi,'')
   .replace(/\b\d+\.{1,3}\s*(?=(?:[CFTDR]?[a-h]x?[a-h]?[1-8]|O-O)\b)/g,'')
   .replace(/\b[O0]-[O0](-[O0])?([+#])?(?!\w)/g,(_,long,end)=>(long?'grand':'petit')+' roque'+suffix(end))
   .replace(/\b([CFTRDNBQK])([a-h]?[1-8]?)(x?)([a-h][1-8])(?:=([DTFCQNB]))?([+#])?(?!\w)/g,
    (_,p,from,take,to,promo,end)=>names[p]+(from?' de '+(files[from]||ranks[from]||from):'')+(take?' prend en ':' en ')+to+promotion(promo)+suffix(end))
   .replace(/\b([a-h])x([a-h][1-8])(?:=([DTFCQNB]))?([+#])?(?!\w)/g,
    (_,file,to,promo,end)=>'pion de la colonne '+files[file]+' prend en '+to+promotion(promo)+suffix(end))
   .replace(/\b([a-h])([1-8])(?:=([DTFCQNB]))?([+#])?(?!\w)/g,
    (_,file,rank,promo,end)=>files[file]+' '+ranks[rank]+promotion(promo)+suffix(end))
   .replace(/\s*→\s*/g,', puis ').replace(/\s*[·•|]\s*/g,'. ')
   .replace(/(\d)\s*\/\s*(?=\d)/g,'$1 sur ').replace(/(\d)\s*%/g,'$1 pour cent')
   .replace(/([.!?])\.+/g,'$1').replace(/\s+/g,' ').trim();
 }
 function announce(m){
  if(!m||!pieces[m.piece])return '';
  const side=m.color==='w'?'blanc':'noir',flags=m.flags||'';
  if(/[kq]/.test(flags))return 'Les '+(m.color==='w'?'Blancs':'Noirs')+' font le '+(flags.includes('k')?'petit':'grand')+' roque.';
  const feminine=article(m.piece)==='la';
  const who=(feminine?'La ':'Le ')+pieces[m.piece]+' '+(feminine?(m.color==='w'?'blanche':'noire'):side);
  let action=m.piece==='p'?' avance en '+m.to:' quitte '+m.from+' pour aller en '+m.to;
  if(m.captured)action=flags.includes('e')?' prend en passant et arrive en '+m.to:
   ' prend '+article(m.captured)+' '+pieces[m.captured]+' en '+m.to;
  return who+action+(m.promotion?' et se transforme en '+pieces[m.promotion]:'')+'.';
 }
 function describeNote(note,level){
  if(!note?.m)return '';
  const mate=note.m.san.endsWith('#'),danger=note.theme==='Mat en un à surveiller';
  return join([mate?'Échec et mat':'',note.lead,note.risk||note.extra,
   level==='advanced'&&note.risk&&!danger?note.extra:'']);
 }
 function explain(G,ctx,level='intermediate'){
  if(!ctx)return '';
  const {fen,move,x}=ctx,played=G.describe(fen,move);
  if(!played)return '';
  if(played.m.san.endsWith('#'))return describeNote(played,level);
  const mistake=G.explainMistake(ctx);
  if(mistake){
   const best=mistake.better[0],loss={blunder:'une gaffe',mistake:'une erreur',inacc:'une imprécision'}[x.k];
   const reply=mistake.actual[1];
   const correction='Voici le coup que propose Stockfish. '+announce(best.m);
   if(reply?.m.san.endsWith('#')){
    const them=reply.m.color==='w'?'Les Blancs':'Les Noirs';
    return join([them+' peuvent maintenant mater en un coup',announce(reply.m),reply.extra||reply.lead,
     correction,best.lead,mistake.habit]);
   }
   const effect=mistake.remedy||best.lead;
   return join(['Selon Stockfish, c’est '+loss,mistake.why,correction,effect,
    level==='advanced'&&effect!==best.lead?best.lead:'',mistake.habit]);
  }
  const confirmed=x?.k==='best'&&x.best===played.m.from+played.m.to+(played.m.promotion||'');
  return join([confirmed?'C’est le premier choix de Stockfish':'',describeNote(played,level)]);
 }
 // Chaque fragment est court pour les moteurs de synthèse mobiles.
 function phrases(text){
  const copy=clean(text).replace(/\b\d+\.{1,3}\s*(?=(?:[CFTDR]?[a-h]x?[a-h]?[1-8]|O-O)\b)/g,'').slice(0,2400);
  const sentences=copy.match(/[^.!?…]+[.!?…]+|[^.!?…]+$/g)||[];
  const parts=[];
  for(let sentence of sentences){
   sentence=sentence.trim();
   while(sentence.length>175){
    let end=sentence.lastIndexOf(', ',170)+1;
    if(end<70)end=sentence.lastIndexOf(' ',170);
    if(end<1)end=170;
    parts.push(sentence.slice(0,end));sentence=sentence.slice(end).trim();
   }
   if(sentence)parts.push(sentence);
  }
  return parts;
 }
 const systemVoice=host=>typeof host.speechSynthesis?.speak==='function'&&typeof host.SpeechSynthesisUtterance==='function';
 const canSynthesize=host=>typeof host.Worker==='function'&&typeof (host.AudioContext||host.webkitAudioContext)==='function';
 const available=host=>systemVoice(host)||canSynthesize(host);
 function bestVoice(voices,locale='fr-FR'){
  const normalize=s=>String(s).replaceAll('_','-').toLowerCase();
  const tag=normalize(locale),lang=tag.split('-')[0];
  const score=v=>(v.localService?8:0)+(normalize(v.lang)===tag?4:0)+(v.default?1:0);
  return [...voices].filter(v=>{
   const actual=normalize(v.lang);
   if(lang==='zh')return /^(zh|cmn)(-|$)/.test(actual)&&!/(yue|hk|cantones)/.test(actual);
   return actual.split('-')[0]===lang;
  }).sort((a,b)=>score(b)-score(a))[0];
 }
 const rates={slow:.75,calm:.9,normal:1,fast:1.15};
 // Synthèse de secours sur l'appareil. Le programme et son dictionnaire ne
 // sont demandés qu'en cas de besoin, jamais pendant une lecture système.
 function localReader(host){
  let audio,worker,source,idle,lastId=0,mode='';
  function prepare(){
   if(!audio||audio.state==='closed')audio=new (host.AudioContext||host.webkitAudioContext)();
   if(audio.state==='suspended'||audio.state==='interrupted')audio.resume()?.catch?.(()=>{});
  }
  function close(){
   clearTimeout(idle);
   worker?.terminate();worker=null;
   if(audio)audio.close?.()?.catch?.(()=>{});
   audio=null;
  }
  function cancel(){
   ++lastId;
   if(source){
    source.onended=null;
    try{source.stop();source.disconnect();}catch{}
    source=null;
   }
   if(worker)worker.onmessage=worker.onerror=null;
   clearTimeout(idle);
   if(host.document?.hidden)close();
   else if(worker||audio)idle=setTimeout(close,20000);
  }
  function play(text,rate,done,fail){
   clearTimeout(idle);
   const id=++lastId;
   const failed=()=>{if(id===lastId){cancel();close();fail();}};
   try{
    prepare();
    const lang=host.CoachLang?.lang||'fr',next=lang==='fr'?'fr':'multi';
    if(worker&&mode!==next){worker.terminate();worker=null;}
    if(!worker)worker=next==='fr'?new host.Worker('voix-fr/worker.js'):new host.Worker('speech/worker.js',{type:'module'});
    mode=next;
    worker.onerror=failed;
    worker.onmessage=async({data})=>{
     if(id!==lastId||id!==data.id)return;
     if(data.failed)return failed();
     try{
      const buffer=await audio.decodeAudioData(data.wav);
      if(id!==lastId)return;
      if(audio.state==='suspended'||audio.state==='interrupted')return failed();
      source=audio.createBufferSource();
      source.buffer=buffer;
      source.connect(audio.destination);
      source.onended=()=>{
       if(id!==lastId)return;
       source.disconnect();source=null;done();
      };
      source.start();
     }catch{failed();}
    };
    worker.postMessage({id,text,rate,lang});
   }catch{failed();}
  }
  return {play,cancel,prepare};
 }
 function player(host,rate,change){
  const local=canSynthesize(host)?localReader(host):null;
  let token=0,job=null,watch=null,preferLocal=false;
  function cancel(){
   ++token;clearTimeout(watch);
   local?.cancel();
   if(job?.utterance){
    job.utterance.onend=job.utterance.onerror=null;
    job.utterance=null;
    try{host.speechSynthesis.cancel();}catch{}
   }
  }
  function stop(message=''){
   cancel();job=null;change({message});
  }
  function speak(){
   const current=job;
   if(!current||current.paused)return;
   if(!current.parts.length){
    let text;
    try{text=current.next?.();}catch{return stop('La position a changé. Sélectionne à nouveau le coup à écouter.');}
    if(job!==current)return;
    if(!text)return stop();
    current.parts=phrases(text);
    if(!current.parts.length)return stop();
   }
   const line=current.parts[0],language=host.CoachLang,locale=language?.locale||'fr-FR';
   const text=language&&language.lang!=='fr'?language.spoken(language.t(line)):spoken(line);
   const speed=rates[rate()]||1;
   const stamp=++token;
   const live=()=>token===stamp&&job===current&&!current.paused;
   const fail=()=>{if(live())stop('Lecture vocale indisponible.');};
   const done=()=>{
    if(!live())return;
    ++token;clearTimeout(watch);current.utterance=null;current.parts.shift();speak();
   };
   function fallback(){
    if(!live())return;
    if(!local)return fail();
    cancel();preferLocal=true;speak();
   }
   if(local&&(preferLocal||!systemVoice(host))){
    change({playing:true,line,local:true});
    watch=setTimeout(fail,40000);
    return local.play(text,speed,done,fail);
   }
   try{
    const synth=host.speechSynthesis,u=new host.SpeechSynthesisUtterance(text);
    const voices=synth.getVoices?.()||[],voice=bestVoice(voices,locale);
    if(local&&!voice&&voices.length)return fallback();
    // Sur mobile la liste est parfois vide jusqu'au premier appel à speak.
    if(local&&!voice){try{local.prepare();}catch{}}
    u.lang=voice?.lang?.replace('_','-')||locale;
    if(voice)u.voice=voice;
    u.rate=speed;
    current.utterance=u;
    u.onstart=()=>{
     if(!live())return;
     clearTimeout(watch);watch=setTimeout(fail,40000);
    };
    u.onend=done;
    u.onerror=fallback;
    change({playing:true,line});
    watch=local&&!voice?setTimeout(fallback,4500):setTimeout(fail,40000);
    if(synth.paused)synth.resume?.();
    synth.speak(u);
   }catch{fallback();}
  }
  function start(text,next){
   cancel();job=null;
   if(!available(host))return stop('La lecture vocale est indisponible sur ce navigateur.');
   const parts=phrases(text);if(!parts.length)return stop();
   job={parts,next,paused:false};speak();
  }
  function pause(){
   if(!job)return;
   if(job.paused){job.paused=false;speak();return;}
   cancel();job.paused=true;change({paused:true,line:job.parts[0]});
  }
  function restart(){if(job&&!job.paused){cancel();speak();}}
  host.addEventListener?.('coachlanguagechanging',()=>{if(job)stop();preferLocal=false;});
  return {start,pause,stop,restart,active:()=>!!job};
 }
 function mount(host,api){
  const {$,G,settings,level,save,view,session,current,moveTo,blocked,toast}=api;
  const panels=['ana','coach'],ready=available(host);
  let latest='',lastBoard=null,stepping=false,owner='',small=null;
  const ui=(id,field)=>$(id+'Talk'+field);
  const onBoard=()=>view()==='ana'&&!session().vs&&!blocked();
  const canPlay=()=>ready&&!host.document.hidden;
  function paint({playing=false,paused=false,line='',message='',local=false}={}){
   const active=playing||paused;
   for(const id of panels){
    const here=owner===id;
    const busy=here&&active;
    ui(id,'Listen').hidden=busy;
    ui(id,'Pause').hidden=ui(id,'Stop').hidden=!busy;
    ui(id,'Pause').textContent=paused?'Reprendre':'Pause';
    ui(id,'Line').hidden=!here||!line&&!message;
    ui(id,'Line').textContent=here?(message||(local?'Voix intégrée · ':'')+line):'';
    ui(id,'Panel').classList.toggle('speaking',busy);
    if(id==='ana')ui(id,'Game').hidden=busy||session().mv.length<2||!!session().vs||!ready;
   }
   if(small){
    small.textContent=active?'Arrêter la voix':'Écouter';
    if(message)toast(message);
    if(!active)small=null;
   }
   if(!active)owner='';
  }
  const voice=player(host,()=>settings().coachRate,paint);
  function stop(){
   if(voice.active()||owner||small)voice.stop();
  }
  function reset(){
   stop();latest='';lastBoard=null;
   for(const id of panels)ui(id,'Line').hidden=true;
  }
  function config(){
   for(const id of panels){
    ui(id,'Panel').hidden=!ready||id==='ana'&&session().vs?.mode==='free';
    ui(id,'Auto').checked=ready&&settings().coachVoice;
    ui(id,'Rate').value=settings().coachRate;
   }
   $('ciVoice').checked=ready&&settings().coachVoice;
   $('ciVoice').disabled=!ready;
  }
  function say(text,note=null,reply=false){
   if(!['ana','coach'].includes(view()))return;
   latest=note?.m?join([announce(note.m),text]):clean(text);
   stop();
   if((!reply&&!settings().coachVoice)||!canPlay()||view()==='ana'&&session().vs?.mode==='free')return;
   owner=view();voice.start(latest);
  }
  function coach(){
   const text=latest||api.intro();
   if(!canPlay()||!text)return;
   stop();owner='coach';voice.start(text);
  }
  function position(){
   if(view()!=='ana')return;
   const a=session(),idx=a.idx,m=a.mv[idx-1];
   const changed=!lastBoard||lastBoard.a!==a||lastBoard.m!==m||lastBoard.idx!==idx||lastBoard.vs!==a.vs;
   lastBoard={a,m,idx,vs:a.vs};
   config();
   ui('ana','Listen').disabled=!m||!!a.vs&&!a.vs.advice;
   ui('ana','Label').textContent=a.vs?'Écouter le conseil':'Écouter ce coup';
   ui('ana','Game').hidden=!ready||!!a.vs||a.mv.length<2||voice.active();
   if(stepping||!changed)return;
   // En entraînement, seul le conseil déjà donné par le mode guidé est lu.
   if(!a.vs||a.vs.mode==='free')stop();
   latest='';
   ui('ana','Line').hidden=!voice.active();
   if(idx&&onBoard()&&settings().coachVoice&&canPlay())readGame(false);
  }
  function readGame(series){
   const a=session();
   if(!canPlay()||view()!=='ana')return;
   if(a.vs){
    if(a.vs.mode==='guided'&&a.vs.advice){stop();owner='ana';voice.start(a.vs.advice);}
    return;
   }
   if(!onBoard())return toast('Termine la revue ou ferme la fenêtre pour écouter les coups.');
   if(!a.mv.length||!series&&!a.idx)return;
   stop();
   const moves=a.mv;
   let index=a.idx,first=true;
   // Le sélecteur conserve la partie et la position. Seul le curseur avance.
   function seek(i){
    stepping=true;
    try{moveTo(i);}finally{stepping=false;}
    index=i;
   }
   if(series&&(!index||index===moves.length))seek(1);
   const valid=()=>onBoard()&&a===session()&&a.mv===moves&&a.idx===index&&!host.document.hidden;
   function name(){
    const ctx=current();if(!ctx)return '';
    const p=G.describe(ctx.fen,ctx.move);
    return p?announce(p.m):'';
   }
   owner='ana';
   voice.start(name(),()=>{
    if(!valid())return '';
    // La première phrase laisse à l'évaluation en direct le temps d'arriver.
    if(first){
     first=false;
     return explain(G,current(),level());
    }
    if(!series||index>=moves.length)return '';
    seek(index+1);
    first=true;
    return valid()?name():'';
   });
  }
  function sample(button,notes){
   if(!button)return;
   if(small===button)stop();
   button.hidden=!ready||!notes?.length;
   button.textContent='Écouter';
   if(button.hidden){button.onclick=null;return;}
   button.onclick=()=>{
    if(small===button)return stop();
    if(!canPlay())return;
    stop();small=button;
    voice.start(notes.map(n=>join([announce(n.m),describeNote(n,level())])).join(' '));
   };
  }
  function toggle(enabled){
   if(!ready||!save('coachVoice',enabled)){config();return;}
   stop();config();
   if(enabled){
    if(onBoard()&&session().idx)readGame(false);
    else if(view()==='coach')coach();
    else{owner=view();voice.start('Coach vocal activé.');}
   }
  }
  for(const id of panels){
   ui(id,'Settings').onclick=()=>{
    const options=ui(id,'Options');options.hidden=!options.hidden;
    ui(id,'Settings').setAttribute('aria-expanded',String(!options.hidden));
   };
   ui(id,'Listen').onclick=id==='ana'?()=>readGame(false):coach;
   ui(id,'Stop').onclick=stop;
   ui(id,'Pause').onclick=voice.pause;
   ui(id,'Rate').onchange=()=>{
    if(save('coachRate',ui(id,'Rate').value))voice.restart();
    config();
   };
   ui(id,'Auto').onchange=()=>toggle(ui(id,'Auto').checked);
  }
  ui('ana','Game').onclick=()=>readGame(true);
  $('ciVoice').onchange=()=>toggle($('ciVoice').checked);
  host.document.addEventListener('visibilitychange',()=>{if(host.document.hidden)stop();});
  host.addEventListener('pagehide',stop);
  $('coachNoVoice').hidden=ready;
  config();paint();
  return {say,reset,position,stop,sample,config};
 }
 return {mount,spoken,announce,explain,describeNote,phrases,player,available,bestVoice,rates};
});
