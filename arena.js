/* Duels entre amis, sur le serveur du compte connecté. */
(function(root){
'use strict';
root.createFriendArena=function({$,esc,showGen,closeGen,makeBoard,Chess,C,toast}){
 const levels=['Découverte','Club','Confirmé'];
 const messages={profile:'Choisis un pseudo dans Mes amis pour participer.',duplicate:'Vous avez déjà un duel. Retrouve-le dans le salon.',gone:'Ce duel est terminé, annulé ou l’invitation a expiré.',limit:'Tu as déjà envoyé 10 invitations en 10 minutes. Réessaie plus tard.',busy:'Un des deux joueurs est déjà en duel. Réessaie dans un instant.'};
 let epoch=0,timer=null,tick=null,board=null;
 function stop(){
  epoch++;clearTimeout(timer);clearInterval(tick);
  if(board){board.cancelDrag();board.finishFlight();board=null;}
 }
 const live=tag=>tag===epoch&&!$('mGen').classList.contains('hide');
 const rpc=body=>root.chessArenaRpc(body);
 const retry='<button class="btn sec" id="arenaAgain">Retour au salon</button>';
 const friends='<a href="./amis.html" class="btn sec">Mes amis</a>';
 function fail(tag,reason){
  if(!live(tag))return;
  stop();$('genB').innerHTML='<p class="lab-note" role="status">'+esc(messages[reason]||'Connexion aux duels interrompue. Vérifie ta connexion et rouvre le salon. Une partie lancée continue pendant ton absence.')+'</p>'+(reason==='profile'?friends:retry);
  if($('arenaAgain'))$('arenaAgain').onclick=lobby;
 }
 function describe(x){return esc(x.name)+' · '+levels[x.band]+' · '+x.duration/60+' min';}
 function lobby(){
  showGen('Duels entre amis','<div class="lab-dialog"><p class="mut small" id="arenaStatus" role="status">Recherche des invitations…</p><div id="arenaPending"></div><div id="arenaInvite"></div><div id="arenaRanks"></div></div>');
  const tag=epoch;let key='',previous='',action=false;
  async function refresh(){
   if(!live(tag)||action)return;
   try{
    const x=await rpc({action:'lobby'});if(!live(tag)||action)return;
    if(x.error)return fail(tag,x.error);
    const signature=JSON.stringify(x.friends);
    if(signature!==key){
     key=signature;
     $('arenaInvite').innerHTML=x.friends.length?
      '<form id="arenaOptions"><h3>Nouveau défi</h3><label>Ton adversaire<select id="arenaFriend">'+x.friends.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('')+'</select></label>'+
      '<div class="lab-fields"><label>Niveau<select id="arenaBand">'+levels.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label>'+
      '<label>Durée<select id="arenaDuration"><option value="60">1 minute</option><option value="120">2 minutes</option><option value="180" selected>3 minutes</option></select></label></div>'+
      '<p class="small mut">Vous recevez les mêmes positions. Un coup par position, un point par bonne réponse. Les duels comptent pour le classement de vos amis communs. L’invitation reste ici pendant 10 minutes.</p>'+
      '<button class="btn" type="submit">Inviter au duel</button></form>':
      '<p>Ajoute un ami pour lancer ton premier duel.</p>'+friends;
     if($('arenaOptions'))$('arenaOptions').onsubmit=e=>{
      e.preventDefault();send({action:'invite',friend:$('arenaFriend').value,seconds:Number($('arenaDuration').value),band:Number($('arenaBand').value)});
     };
    }
    const serial=JSON.stringify([x.games,x.ranking]);
    if(previous!==serial){
     previous=serial;
     $('arenaPending').innerHTML=x.games.map(g=>'<div class="lab-line"><b>'+describe(g)+'</b><div class="lab-suggest">'+
      '<button data-match="'+esc(g.id)+'" data-act="'+(g.started||g.out?'state':'accept')+'">'+
      (g.started?(g.done?'Résultat':'Rejoindre'):(g.out?'En attente':'Accepter et jouer'))+'</button>'+
      (!g.started?'<button data-match="'+esc(g.id)+'" data-act="dismiss">'+(g.out?'Annuler':'Refuser')+'</button>':'')+'</div></div>').join('');
     $('arenaPending').onclick=e=>{
      const b=e.target.closest('button[data-match]');if(b)send({action:b.dataset.act,id:b.dataset.match});
     };
     $('arenaRanks').innerHTML='<h3>Championnat de la semaine</h3><p class="small mut">Du lundi au dimanche, heure de Paris. Victoire 3 points, nul 1, défaite 0. En cas d’égalité, le nombre de bonnes réponses départage. Seuls les duels terminés dans ton cercle d’amis comptent.</p>'+
      (x.ranking.length?x.ranking.map((r,i)=>'<div class="lab-row lab-rank"><span>'+Number(i+1)+'. '+esc(r.name)+(r.me?' (toi)':'')+'<small>'+Number(r.games)+' duel(s) · '+Number(r.hits)+' bonnes réponses</small></span><b>'+Number(r.pts)+' pts</b></div>').join(''):'<p>Le classement apparaîtra après le premier duel.</p>');
    }
    $('arenaStatus').textContent=x.games.some(g=>!g.started&&!g.out)?'Invitation reçue. Le départ a lieu 5 secondes après acceptation.':'Salon ouvert · actualisation automatique';
    timer=setTimeout(refresh,document.hidden?15000:4200);
   }catch{fail(tag);}
  }
  async function send(body){
   if(action||!live(tag))return;
   action=true;clearTimeout(timer);$('arenaStatus').textContent='Connexion…';
   try{
    const x=await rpc(body);if(!live(tag))return;
    if(x.error)return fail(tag,x.error);
    if(x.dismissed)return lobby();
    match(x);
   }catch{fail(tag);}
  }
  refresh();
 }
 function match(initial){
  showGen('Duel · '+initial.name,'<div class="lab-dialog lab-match"><div class="lab-row"><strong id="arenaScore"></strong><b id="arenaTime"></b></div><p id="arenaTurn" role="status"></p><div id="arenaWrap" hidden><div id="arenaBoard"></div></div><p id="arenaHint" class="small" role="status"></p><button class="btn sec sm" id="arenaBack">Salon des duels</button></div>');
  const tag=epoch;let state,anchor,locked=false,shown=-1,inFlight=false,queued=null,done=false,errors=0;
  $('arenaBack').onclick=lobby;
  const now=()=>state.now+(performance.now()-anchor);
  const can=()=>live(tag)&&!done&&!locked&&!!state.fen&&now()>=state.start&&now()<state.end&&state.step===shown;
  const clock=()=>{
   if(!live(tag))return;
   const t=now();
   $('arenaTime').textContent=!state.start?'Attente':t<state.start?'Départ dans '+Math.ceil((state.start-t)/1000)+' s':Math.max(0,Math.ceil((state.end-t)/1000))+' s';
   if(!done&&state.start&&t>=state.end){$('arenaTurn').textContent='Calcul du résultat…';$('arenaWrap').hidden=true;}
  };
  function render(x){
   state=x;anchor=performance.now();clock();
   $('arenaScore').textContent='Toi '+x.mine+' – '+x.theirs+' '+x.name;
   if(!x.start){
    $('arenaTurn').textContent='Invitation en attente. Demande à ton ami d’ouvrir Progrès → Défis → Duels. Reste ici pour le départ.';
    $('arenaHint').textContent=describePlain(x);return;
   }
   if(x.now>=x.end){
    done=true;clearInterval(tick);$('arenaWrap').hidden=true;
    $('arenaTurn').textContent=x.mine===x.theirs?'Match nul':x.mine>x.theirs?'Victoire !':'Défaite';
    $('arenaHint').textContent=x.mine+' bonne(s) réponse(s) sur '+x.step+' position(s) jouée(s).';return;
   }
   if(!x.fen){$('arenaTurn').textContent=x.now<x.start?'Prépare-toi, le duel commence bientôt.':'Toutes tes positions sont jouées. Attends la fin du temps.';$('arenaWrap').hidden=true;return;}
   if(shown===x.step)return;
   shown=x.step;
   const c=new Chess(x.fen),side=c.turn();
   $('arenaWrap').hidden=false;
   $('arenaTurn').textContent='N° '+(shown+1)+' · '+(side==='w'?'Blancs':'Noirs')+' au trait. Trouve le premier coup.';
   if(!board)board=makeBoard($('arenaBoard'),{
    color:()=>state.fen?.split(' ')[1],canMove:can,
    onMove:mv=>{
     if(!can())return;
     const c=new Chess(state.fen),m=c.move(mv);if(!m)return;
     locked=true;board.setChess(c,m);$('arenaHint').textContent='Vérification…';
     queued={action:'play',id:state.id,step:state.step,move:m.from+m.to+(m.promotion||'')};
     send();
    }
   });
   board.flip(side);board.setChess(c,null,null,true);
  }
  function describePlain(x){return levels[x.band]+' · '+x.duration/60+' min · Invitation valable 10 min';}
  async function send(){
   if(inFlight||!live(tag)||done)return;
   clearTimeout(timer);inFlight=true;
   const body=queued||{action:'state',id:state.id},old=state;queued=null;
   try{
    const x=await rpc(body);if(!live(tag))return;
    if(x.error)return fail(tag,x.error);
    errors=0;
    if(body.action==='play'){
     locked=false;
     const m=x.answer&&old.fen?new Chess(old.fen).move({from:x.answer.slice(0,2),to:x.answer.slice(2,4),promotion:x.answer[4]}):null;
     $('arenaHint').textContent=x.valid?'Bien joué ! +1':m?'Coup attendu sur la position précédente · '+C.frenchSan(m.san):'Score actualisé';
    }
    render(x);
   }catch{
    if(!live(tag))return;
    if(++errors>=4)return fail(tag);
    if(body.action==='play')queued=body;
    $('arenaHint').textContent='Reconnexion…';
   }finally{
    inFlight=false;
    if(live(tag)&&!done){
     const ms=!state.start?2000:Math.min(1700,Math.max(150,(now()<state.start?state.start:state.end)-now()+25));
     timer=setTimeout(send,errors?1200:queued?0:ms);
    }
   }
  }
  render(initial);
  if(!done){tick=setInterval(clock,200);timer=setTimeout(send,900);}
 }
 $('arenaShow').onclick=lobby;$('labArena').onclick=lobby;
 root.addEventListener('pagehide',stop);
 return {stop,lobby};
};
})(globalThis);
