/* Import volontaire des parties publiques terminées. Aucun jeton Lichess. */
(function(host,factory){
 const moduleApi=factory();
 if(typeof module==='object'&&module.exports)module.exports=moduleApi;
 else host.CoachLichess=moduleApi;
})(globalThis,function(){
'use strict';
const valid=name=>typeof name==='string'&&/^[a-z0-9][a-z0-9_-]{1,29}$/i.test(name);
const site=value=>typeof value==='string'&&value.match(/^https:\/\/lichess\.org\/([a-zA-Z0-9]{8})(?:\/(?:white|black))?\/?$/)?.[1];
const limit=8*1024*1024;
function address(name){
 if(!valid(name))throw Error('pseudo');
 const url=new URL('https://lichess.org/api/games/user/'+name);
 url.search=new URLSearchParams({max:50,clocks:true,opening:true,evals:false,ongoing:false,finished:true,tags:true,moves:true});
 return url.href;
}
async function download(name,signal,read=fetch){
 const res=await read(address(name),{headers:{Accept:'application/x-chess-pgn'},signal,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
 if(!res.ok)throw Object.assign(Error('http'),{status:res.status});
 if(Number(res.headers.get('content-length'))>limit)throw Error('volume');
 if(!res.body?.getReader)return res.text();
 const reader=res.body.getReader(),decoder=new TextDecoder();
 let total=0,out='';
 try{
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   total+=value.byteLength;
   if(total>limit){await reader.cancel();throw Error('volume');}
   out+=decoder.decode(value,{stream:true});
  }
  return out+decoder.decode();
 }finally{reader.releaseLock();}
}
async function collect(raw,name,parse,known=[],signal){
 if(!valid(name)||typeof raw!=='string'||raw.length>limit)throw Error('format');
 const seen=new Set(known.flatMap(g=>[site(g.url),site(g.id)]).filter(Boolean));
 const owner=name.toLowerCase(),items=[];
 let validGames=0;
 const parts=raw.replace(/\r/g,'').trim().split(/\n\s*\n(?=\[Event\s)/);
 if(parts.length>500)throw Error('volume');
 for(let i=0;i<parts.length;i++){
  if(i%4===0)await new Promise(r=>setTimeout(r,0));
  if(signal?.aborted)throw Error('stop');
  const pgn=parts[i],id=site(pgn.match(/^\[Site "([^"]+)"\]/m)?.[1]);
  if(!id||pgn.length>524288)continue;
  const g=parse(pgn)[0];
  if(!g||!['1-0','0-1','1/2-1/2'].includes(g.r)||![g.w,g.b].some(p=>p.toLowerCase()===owner))continue;
  validGames++;
  if(seen.has(id))continue;
  seen.add(id);
  const url='https://lichess.org/'+id;
  items.push({...g,id:url,url,lichess:owner,on:pgn.match(/^\[Opening "([^"]{1,160})"\]/m)?.[1]||g.on});
 }
 if(raw.trim()&&!validGames)throw Error('format');
 return items;
}
function mount({$,local,user,uid,games,commit,showGen,refresh,parse}){
 const key=()=>JSON.stringify(['coach_li_21',uid,user()]);
 let job=null,lastTry=0,notBefore=0,notice='';
 function linked(){
  try{const x=JSON.parse(local.getItem(key()));return valid(x?.name)?x.name:'';}catch{return '';}
 }
 function label(){
  const target=$('liSummary');
  target.textContent=linked()||'Mes parties';
  target.translate=!linked();
  const status=$('liMessage');if(status)status.textContent=notice;
  const submit=$('liSync');if(submit)submit.disabled=!!job;
 }
 function stop(){
  job?.controller.abort();job=null;
 }
 async function sync(auto=true,file=null){
  const name=auto?linked():$('liName').value.trim(),storageKey=key();
  if(job||!name&&auto||auto&&(navigator.onLine===false||Date.now()-lastTry<60000))return;
  if(!valid(name)){notice='Vérifie ton pseudo Lichess.';label();return;}
  if(!file&&Date.now()<notBefore){notice='Patiente une minute avant de réessayer.';label();return;}
  const old=games().find(g=>g.lichess&&g.lichess!==name.toLowerCase());
  if(!auto&&old&&linked().toLowerCase()!==name.toLowerCase()&&!window.confirm(window.CoachLang.t('Les deux pseudos compteront dans tes statistiques. Continuer ?')))return;
  const token=job={controller:new AbortController()};
  lastTry=Date.now();
  const timer=setTimeout(()=>token.controller.abort(),30000);
  if($('liCount'))$('liCount').textContent='';notice='Recherche de tes dernières parties…';label();
  try{
   if(file&&file.size>limit)throw Error('volume');
   const data=file?await file.text():await download(name,token.controller.signal);
   const list=await collect(data,name,parse,games(),token.controller.signal);
   if(token!==job||storageKey!==key()||token.controller.signal.aborted||auto&&linked()!==name)return;
   if(file&&!data.trim())throw Error('format');
   const fresh=list.filter(g=>!games().some(old=>old.id===g.id));
   if(fresh.length)commit(fresh);
   if(!file){
    local.setItem(storageKey,JSON.stringify({name}));
    if($('liOff'))$('liOff').hidden=false;
   }
   notice=fresh.length?'Import terminé.':'Aucune nouvelle partie disponible.';
   if($('liCount'))$('liCount').textContent=fresh.length?String(fresh.length):'';
   refresh();
  }catch(e){
   if(job!==token)return;
   if(e.status===429)notBefore=Date.now()+65000;
   notice=e.status===429?'Patiente une minute avant de réessayer.':
    e.message==='format'||e.message==='volume'?'Aucune partie standard valide pour ce pseudo.':
    e.storage?'Enregistrement impossible sur cet appareil.':'Lichess indisponible. Vérifie ton pseudo ou importe un fichier PGN.';
  }finally{clearTimeout(timer);if(job===token){job=null;label();}}
 }
 function show(){
  showGen('Lichess', '<div class="new-panel"><p>Les 50 dernières parties publiques terminées sont recherchées à chaque retour.</p>'+
   '<label for="liName">Ton pseudo Lichess<input type="text" id="liName" autocomplete="off" dir="ltr" maxlength="30" translate="no"></label>'+
   '<button type="button" class="btn" id="liSync">Synchroniser</button>'+
   '<span id="liMessage" role="status"></span><b id="liCount"></b>'+
   '<label for="liFile">Importer un fichier PGN<input type="file" id="liFile" accept=".pgn,.txt"></label>'+
   '<button type="button" class="btn sec" id="liOff">Désactiver la synchronisation</button>'+
   '<p class="small mut">Les parties importées restent dans le profil.</p></div>');
  $('liName').value=linked();$('liOff').hidden=!linked();
  $('liSync').onclick=()=>sync(false);
  $('liFile').onchange=e=>{const f=e.target.files[0];if(f)sync(false,f);e.target.value='';};
  $('liOff').onclick=()=>{
   stop();
   try{local.removeItem(key());}catch{notice='Enregistrement impossible sur cet appareil.';label();return;}
   $('liName').value='';$('liCount').textContent='';$('liOff').hidden=true;notice='Synchronisation désactivée.';label();refresh();
  };
  label();
 }
 $('liSettings').onclick=show;
 window.addEventListener('pagehide',stop);
 label();
 return {linked,sync,show,stop};
}
return {valid,site,address,download,collect,mount};
});
