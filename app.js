/* Chess Coach — logique de l'application */
{
const $ = id => document.getElementById(id);
const confirmChoice=message=>confirm(globalThis.CoachLang?.t(message)??message);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FILES = 'abcdefgh';
const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const uciObj = u => ({ from: u.slice(0,2), to: u.slice(2,4), promotion: u[4] || undefined });
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/* ---------- Stockage local ---------- */
const C = CoachCore;
const G = CoachMoveGuide(Chess,C,CoachAcademyDeep);
let narrator=null,mentor=null,professor=null,labView=null,arenaView=null,comparisonBatch=null;
const lab=globalThis.TrainingLab;
let storageWarning = false, privateBackup=null;
let local;try{local=localStorage;}catch(e){local={getItem(){throw Error('Stockage local indisponible');},setItem(){throw Error('Stockage local indisponible');}};}
const store = C.createStore(local, (err) => {
  storageWarning = true;
  const e = $('storageWarning'); if(e){e.classList.remove('hide');if(err?.code==='CONFLICT')e.textContent='Progression modifiée dans un autre onglet. Exporte cette progression puis recharge avant de continuer.';}
},()=>privateBackup?.changed());
let lichessLink=null;
let profile = store.get('profile', null);
let games = store.get('games', []).filter(g => g && typeof g.w === 'string' && typeof g.b === 'string' && Array.isArray(g.m));
let S = Object.assign(C.defaults(), store.get('state', {}));
S.coachGoals=C.coachGoals(S.coachGoals);
if(!C.validClassroom(S.classroom))S.classroom=C.defaults().classroom;
S.pzReview=S.pzReview||{};S.attempts=Array.isArray(S.attempts)?S.attempts:[];
for(const [key,value] of Object.entries(S.pzDone||{}))if(value===2&&!S.pzReview[key])S.pzReview[key]={box:0,due:0};
const save = () => store.set('state', S);
function saveDaily(kind,commit=save){
 const old=S.dailyActivity;
 if(kind)C.recordDailyActivity(S,kind);
 const ok=commit();if(!ok)S.dailyActivity=old;
 return ok;
}
function saveAchievements(announce=true,rankBefore=null){
 const old=S.achievements,{next,events}=C.advanceAchievements(S);
 S.achievements=next;
 const ok=save();if(!ok){S.achievements=old;return false;}
 if(announce){
   const rank=C.trainingRank(S.rewards.total),labels=[...events];
   if(rankBefore&&rank.name!==rankBefore.name)labels.unshift('Nouveau rang : '+rank.name);
   else if(rankBefore&&rank.level>rankBefore.level)labels.unshift('Niveau '+rank.level+' atteint !');
   if(labels.length)celebrate(labels);
 }
 return true;
}
const today = () => { const k = todayKey(); if (!S.days[k]) S.days[k] = { pz: 0, ln: 0, eg: 0, an: 0 }; return S.days[k]; };
let lastBumpSaved=true;
function bump(kind, reward) {
  const k = todayKey(), t = today(); t[kind]++;
  if (S.lastDay !== k) {
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yk = y.getFullYear() + '-' + String(y.getMonth()+1).padStart(2,'0') + '-' + String(y.getDate()).padStart(2,'0');
    S.streak = S.lastDay === yk ? S.streak + 1 : 1; S.lastDay = k;
  }
  const rankBefore=C.trainingRank(S.rewards.total);
  const xp=reward?C.recordReward(S,kind,reward.id,reward.eligible):0;
  lastBumpSaved=saveAchievements(true,rankBefore); renderHome(); return xp;
}

let celebrationT;
function celebrate(labels){
 const e=$('achievementNotice');clearTimeout(celebrationT);
 const list=Array.isArray(labels)?labels:[labels];
 e.textContent='🏆 '+list.slice(0,3).join(' · ')+(list.length>3?' · +'+(list.length-3)+' récompenses':'');
 e.className='achievement-notice';
 if(PREF.anim&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){void e.offsetWidth;e.className+=' celebrate';}
 celebrationT=setTimeout(()=>{e.className='achievement-notice hide';},3800);
}
let toastT;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.remove('hide'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hide'), 2600); }
async function copy(txt) { try { await navigator.clipboard.writeText(txt); toast('Copié'); } catch (e) { showGen('Copier', '<textarea rows="5" readonly>' + esc(txt) + '</textarea>'); } }

/* ---------- Moteur Stockfish ---------- */
/* La barre partage le travail visible entre moteur, import et revue.
   Une tâche sans nombre d’étapes connu ne reçoit jamais un faux pourcentage. */
function createWorkMeter(){
 const bar=$('workMeter'),meter=$('workProgress'),label=$('workLabel'),count=$('workCount');
 const tasks=new Map();
 function paint(){
  const job=Array.from(tasks.values()).at(-1);
  bar.hidden=!job;
  if(!job)return;
  label.textContent=job.label;
  meter.setAttribute('aria-label',job.label);
  if(job.total>0){
   meter.max=job.total;
   meter.value=Math.max(0,Math.min(job.total,job.value));
   count.textContent=Math.floor(100*meter.value/job.total)+' %';
  }else{
   meter.removeAttribute?.('value');count.textContent='';
  }
 }
 return {
  update(key,label,value=0,total=0){tasks.set(key,{label,value,total});paint();},
  end(key){if(tasks.delete(key))paint();}
 };
}
const workMeter=createWorkMeter();

class Engine {
  constructor() { this.q = []; this.cur = null; this.ok = false; this.booting = true; this.ready = this.boot(); }
  status(s, t) { $('engDot').className = 'dot ' + s; $('engTxt').textContent = t; $('engChip').setAttribute('aria-label','Moteur : '+t); }
  tryWorker(url, ms) {
    return new Promise((ok, ko) => {
      let w; try { w = new Worker(url); } catch (e) { return ko(e); }
      let settled = false;
      const fail = e => { if (settled) return; settled = true; clearTimeout(t); w.terminate(); ko(e); };
      const t = setTimeout(() => fail(Error('timeout')), ms);
      w.onerror = e => { e.preventDefault?.(); fail(e); };
      w.onmessage = e => {
        for (const l of String(e.data).split(/\r?\n/)) {
          if (l.trim() === 'uciok') { w.postMessage('setoption name Hash value 16'); w.postMessage('isready'); }
          if (l.trim() === 'readyok' && !settled) { settled = true; clearTimeout(t); ok(w); }
        }
      };
      try { w.postMessage('uci'); } catch(e) { fail(e); }
    });
  }
  async boot() {
    this.booting = true; workMeter.update('engine','Préparation du moteur…'); this.status('busy', 'Chargement…'); this.w = null;
    const list = [['stockfish-18-lite-single.js',30000,'Stockfish 18'],['stockfish.js',9000,'Stockfish 10'],['stockfish.asm.js',30000,'Stockfish 10']];
    for (const [url,ms,nm] of list) {
      workMeter.update('engine',url===list[0][0]?'Démarrage de '+nm+'…':'Chargement du moteur de secours…');
      try { this.w = await this.tryWorker(url,ms); this.name=nm; break; } catch(e) {}
    }
    this.booting = false;workMeter.end('engine');
    if (!this.w) { this.status('', 'Moteur indisponible'); this.q.splice(0).forEach(j=>j.res(null)); return false; }
    const w=this.w;
    w.onmessage=e=>{ if(this.w===w) for(const l of String(e.data).split(/\r?\n/))this.line(l.trim()); };
    w.onerror=()=>{if(this.w===w)this.fail();};
    this.ok=true; this.status('on',this.name); this.next(); return true;
  }
  fail() {
    if(this.cur){clearTimeout(this.cur.timer);this.cur.res(null);this.cur=null;}
    this.q.splice(0).forEach(j=>j.res(null)); this.ok=false;
    if(this.w)this.w.terminate(); this.w=null;this.status('', 'Moteur interrompu · redémarrage');
    if(!this.booting)this.ready=this.boot();
  }
  stop(j) { if(!j||j.stale)return; j.stale=true; clearTimeout(j.timer);
    j.timer=setTimeout(()=>{if(this.cur===j)this.fail();},3500);
    try{this.w.postMessage('stop');}catch(e){this.fail();}
  }
  run(fen,opt={},onInfo) {
    return new Promise(res=>{
      if(!C.safeEngineOptions(Chess,fen,opt)||!this.ok&&!this.booting){res(null);return;}
      if(opt.key){this.q=this.q.filter(j=>{if(j.opt.key===opt.key){j.res(null);return false;}return true;});}
      const job={fen,opt,onInfo,res};
      if(opt.urgent)this.q.unshift(job);else this.q.push(job);
      if(this.cur){if((opt.key&&this.cur.opt.key===opt.key)||(opt.urgent&&this.cur.opt.key==='ana'))this.stop(this.cur);}else this.next();
    });
  }
  cancel(key){this.q=this.q.filter(j=>{if(j.opt.key===key){j.res(null);return false;}return true;});if(this.cur?.opt.key===key)this.stop(this.cur);}
  next(){
    if(this.booting||this.cur)return;const j=this.q.shift();if(!j){if(this.ok)this.status('on',this.name);return;}
    if(!this.ok){j.res(null);return this.next();}
    this.cur=j;j.lines=[];j.turn=j.fen.split(' ')[1];this.status('busy','Calcul…');
    j.timer=setTimeout(()=>{if(this.cur===j)this.stop(j);},Math.max(15000,(j.opt.movetime||0)+10000));
    try{const w=this.w;w.postMessage('setoption name Skill Level value '+(j.opt.skill??20));w.postMessage('setoption name MultiPV value '+(j.opt.multipv||1));w.postMessage(j.opt.position||'position fen '+j.fen);const go=j.opt.movetime?'go movetime '+j.opt.movetime:'go depth '+(j.opt.depth||14);w.postMessage(go+(j.opt.searchmoves?.length?' searchmoves '+j.opt.searchmoves.join(' '):''));}catch(e){this.fail();}
  }
  line(l){
    const j=this.cur;if(!j)return;
    if(l.startsWith('info')&&l.includes(' pv ')&&l.includes(' score ')){
      const sc=l.match(/score (cp|mate) (-?\d+)/);if(!sc||/\b(?:lowerbound|upperbound)\b/.test(l))return;
      const d=+(l.match(/ depth (\d+)/)?.[1]||0),mp=+(l.match(/ multipv (\d+)/)?.[1]||1);
      // Le moteur de secours ajoute parfois la métrique « bmc » après sa variante.
      const pv=l.split(' pv ')[1].trim().replace(/\s+bmc\s+[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i,'').split(/\s+/);if(!Number.isInteger(mp)||mp<1||mp>(j.opt.multipv||1)||!Number.isFinite(d)||d<0||d>100||!Number.isFinite(+sc[2])||pv.length>256||!pv.length||!pv.every(C.validUci))return;
      const sign=j.turn==='w'?1:-1;const score=sc[1]==='cp'?{cp:sign*+sc[2]}:{mate:sign*+sc[2]};
      if(j.lines[mp-1]?.d>d)return;j.lines[mp-1]={s:score,pv,d};j.depth=Math.max(j.depth||0,d);
      if(j.onInfo&&!j.stale&&j.lines[0]){try{j.onInfo(j.lines,d);}catch(e){console.warn('Affichage analyse',e);}}
    }else if(l.startsWith('bestmove')){
      clearTimeout(j.timer);this.cur=null;const best=l.split(' ')[1];
      j.res(j.stale||!C.validUci(best)?null:{best,lines:j.lines,depth:j.depth});this.next();
    }
  }
}
const eng = new Engine();
const scoreNum = s => !s ? 0 : s.mate !== undefined ? (s.mate > 0 ? 10000 - s.mate * 10 : s.mate < 0 ? -10000 - s.mate * 10 : 0) : s.cp;
const scoreTxt = s => !s ? '' : s.mate !== undefined ? (s.mate === 0 ? '#' : (s.mate > 0 ? '+M' : '−M') + Math.abs(s.mate)) : (s.cp >= 0 ? '+' : '−') + (Math.abs(s.cp) / 100).toFixed(2);

/* SAN d'une suite UCI */
function pvSan(fen, pv, max = 10) {
  const c = new Chess(fen); const out = [];
  let n = +fen.split(' ')[5] || 1, t = fen.split(' ')[1];
  for (const u of pv.slice(0, max)) {
    const m = c.move(uciObj(u)); if (!m) break;
    out.push((t === 'w' ? n + '. ' : (out.length === 0 ? n + '… ' : '')) + C.frenchSan(m.san));
    if (t === 'b') n++; t = t === 'w' ? 'b' : 'w';
  }
  return out.join(' ');
}

/* ---------- Réglages d'affichage & sons ---------- */
let PREF = C.validPref(store.get('pref', {}));
function applyPref() {
  const root=document.documentElement;
  const modeChanged=root.dataset.uiMode!==PREF.uiMode;
  root.dataset.uiMode=PREF.uiMode;
  root.dataset.textSize=PREF.textSize;
  root.dataset.hand=PREF.hand;
  if($('textSample'))$('textSample').textContent='Le cavalier attaque le pion e5 · '+PREF.textSize+' %';
  root.dataset.board=PREF.board;
  root.dataset.accent='obsidienne';
  root.classList.toggle('static-board',!PREF.anim);
  if(modeChanged){document.querySelectorAll('details[data-full-open],details.ac-group').forEach(d=>d.open=PREF.uiMode==='full'||d.classList.contains('ac-group')&&$('acSearch').value.trim()!=='');if($('pzGen').disabled)$('pzPersonalTools').open=true;}
  const modeButton=$('homeDisplay');modeButton.textContent=PREF.uiMode==='simple'?'Affichage complet':'Affichage simple';
  $('displayMode').textContent=PREF.uiMode==='simple'?'Mode simple actif':'Mode complet actif';
  $('displayHelp').textContent=PREF.uiMode==='simple'?'Les détails sont repliés.':'Les détails sont dépliés.';
  document.documentElement.dataset.pieces=PREF.pieces;
  const sections=$('dashSections');if(sections)for(const id of C.dashboardOrder(PREF.dashboard))if(id!=='weekPanel')sections.appendChild($(id));
  document.documentElement.classList.toggle('nocoords', !PREF.coords);
  document.documentElement.dataset.boardSize=PREF.boardSize;
  for(const [cls,on] of [['no-targets',!PREF.targets],['no-last',!PREF.lastMove],['high-contrast',PREF.contrast],['large-text',PREF.largeText]])document.documentElement.classList.toggle(cls,on);
}
applyPref();
$('homeDisplay').onclick=()=>{
 const next=C.validPref({...PREF,uiMode:PREF.uiMode==='simple'?'full':'simple'});
 if(!store.set('pref',next)){toast('Réglage non enregistré');return;}
 PREF=next;applyPref();
};
$('homeImport').onclick=()=>profile?.user?homeSync(false):openOnb(2);
/* Sons hors ligne. Une impulsion brève suivie de résonances amorties évoque
   le contact d'une pièce avec le plateau. Aucun échantillon à télécharger. */
let actx=null;
const soundCache=new Map(),voices=new Set();
function audio(){
 if(!PREF.sound||document.hidden)return null;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return null;
  if(!actx||actx.state==='closed'){actx=new Context();soundCache.clear();}
  if(actx.state==='suspended'||actx.state==='interrupted')actx.resume()?.catch?.(()=>{});
  return actx;
 }catch{return null;}
}
function quietBoard(){
 for(const v of voices){try{v.stop();}catch{}}
 voices.clear();
}
function boardSamples(rate,kind,style){
 const soft=style==='feutre';
 const duration={mv:.16,cap:.23,castle:.28,promo:.43,chk:.26,mate:.56,ok:.34,bad:.19,undo:.13}[kind]||.16;
 const data=new Float32Array(Math.ceil(rate*duration));
 const tau=2*Math.PI;
 let seed=21741;
 function tap(second,pitch,power){
  const start=Math.floor(rate*second),n=Math.min(data.length-start,Math.ceil(rate*.145));
  const f=pitch*(soft ? .86 : 1),decay=soft?1.32:1;
  let last=0;
  for(let i=0;i<n;i++){
   const t=i/rate,v=t*decay;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=(seed/2147483648-1),air=noise-last;last=noise;
   const body=.46*Math.sin(tau*f*t)*Math.exp(-v*43)+.28*Math.sin(tau*2.33*f*t)*Math.exp(-v*67);
   const grain=.19*Math.sin(tau*4.76*f*t)*Math.exp(-v*118)+.09*Math.sin(tau*7.42*f*t)*Math.exp(-v*162);
   const edge=(.19*air+.31*noise)*Math.exp(-v*285);
   const attack=1-Math.exp(-t*(soft?1900:6000));
   data[start+i]+=attack*power*(body+(soft ? .36 : .9)*grain+(soft ? .23 : .78)*edge);
  }
 }
 function tone(second,freq,power,decay=15){
  const start=Math.floor(rate*second);
  for(let i=start;i<data.length;i++){
   const t=(i-start)/rate;
   data[i]+=power*Math.sin(tau*freq*t)*(1-Math.exp(-540*t))*Math.exp(-t*decay);
  }
 }
 switch(kind){
  case 'cap':tap(0,584,.70);tap(.056,315,.98);break;
  case 'castle':tap(0,380,.83);tap(.119,494,.75);break;
  case 'undo':tap(0,340,.50);break;
  case 'chk':tone(0,987.77,.16,19);tone(.022,1318.51,.09,21);break;
  case 'promo':tone(0,659.25,.17);tone(.068,830.61,.16);tone(.136,987.77,.14);break;
  case 'mate':tone(0,523.25,.15,10);tone(.085,659.25,.14,10);tone(.17,783.99,.15,10);break;
  case 'bad':tap(0,245,.47);tap(.058,198,.48);break;
  case 'ok':tone(0,659.25,.14,17);tone(.085,880,.13,17);break;
  default:tap(0,428,.91);break;
 }
 for(let i=0;i<data.length;i++)data[i]=Math.tanh(data[i]*1.17)*Math.min(1,(data.length-1-i)/(.012*rate));
 return data;
}
function sfx(kind,delay=0){
 const a=audio();if(!a)return;
 try{
  const key=PREF.soundStyle+'-'+kind;
  if(!soundCache.has(key)){
   const samples=boardSamples(a.sampleRate,kind,PREF.soundStyle);
   const b=a.createBuffer(1,samples.length,a.sampleRate);b.getChannelData(0).set(samples);
   soundCache.set(key,b);
  }
  if(voices.size>=6){const first=voices.values().next().value;first.stop();voices.delete(first);}
  const src=a.createBufferSource(),gain=a.createGain();
  gain.gain.value=({bas:.24,normal:.50,haut:.78})[PREF.volume]??.50;
  src.buffer=soundCache.get(key);src.connect(gain);gain.connect(a.destination);
  src.onended=()=>{voices.delete(src);src.disconnect();gain.disconnect();};voices.add(src);
  src.start(a.currentTime+delay);
 }catch{}
}
function playBoardSound(m,delay=0){
 if(!PREF.sound)return;
 const castle=/^O-O/.test(m.san||''),capture=m.captured||m.san?.includes('x');
 sfx(castle?'castle':capture?'cap':'mv',delay);
 const offset=delay+(castle ? .175 : capture ? .11 : .055);
 if(m.san?.includes('#'))sfx('mate',offset);
 else if(m.promotion)sfx('promo',offset);
 else if(m.san?.includes('+'))sfx('chk',offset);
}
function movingPieces(){return PREF.anim&&!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;}
const allBoards=new Set();
function releaseBoards(){
 quietBoard();
 for(const board of allBoards){
  board.cancelDrag();board.finishFlight();board.drop=null;
 }
}
window.addEventListener?.('blur',releaseBoards);
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseBoards();});

/* ---------- Échiquier tactile : toucher ou glisser ---------- */
// Original diagram pieces, independent of installed chess fonts. Classic artwork stays intact.
function pieceSVG(key){
 const letters={k:'R',q:'D',r:'T',b:'F',n:'C',p:'P'},t=key[1],white=key[0]==='w';
 const fill=white?'#fffdf2':'#24303b',ink=white?'#24303b':'#fffdf2',stroke=white?'#24303b':'#fffdf2';
 const shapes={k:'M20 3 35 12 35 28 20 37 5 28 5 12Z',q:'M20 3 37 20 20 37 3 20Z',r:'M5 5H35V35H5Z',b:'M20 4 36 34H4Z',n:'M20 4 36 15 30 35H10L4 15Z',p:'M20 6A14 14 0 1 1 19.99 6Z'};
 return `<svg viewBox="0 0 40 40" class="pc" aria-hidden="true"><use class="piece-classic" href="#p-${key}"/><g class="piece-token" fill="${fill}" stroke="${stroke}" stroke-width="1.7"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="13" fill="none" stroke-width=".8"/></g><path class="piece-geometry" d="${shapes[t]}" fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linejoin="round"/><text class="piece-letter" x="20" y="${t==='b'?24:21}" dominant-baseline="central" text-anchor="middle" fill="${ink}" font-family="system-ui,sans-serif" font-weight="800" font-size="17">${letters[t]}</text></svg>`;
}
let promoResolve = null,promoFocus=null;
function askPromo(color) {
  const box = $('promoBox');promoFocus=document.activeElement;
  box.innerHTML = ['q','r','b','n'].map(p => `<button data-p="${p}" aria-label="${({q:'Dame',r:'Tour',b:'Fou',n:'Cavalier'})[p]}">${pieceSVG(color+p)}</button>`).join('');
  $('mPromo').classList.remove('hide');box.querySelector('button')?.focus?.();
  return new Promise(r => { promoResolve = r; });
}
$('promoBox').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('mPromo').classList.add('hide'); promoResolve && promoResolve(b.dataset.p); promoResolve = null; if(promoFocus?.isConnected)promoFocus.focus?.({preventScroll:true});promoFocus=null; });

const MOVE_BADGES={
 book:['♟','#315785','Théorie'],
 repertoire:['♟','#315785','Répertoire personnel'],
 best:['★','#146644','Meilleur coup'],
 excellent:['!','#196e78','Excellent coup'],
 ok:['✓','#3c6b29','Bon coup'],
 inacc:['?!','#946000','Imprécision'],
 mistake:['?','#b34912','Erreur'],
 blunder:['??','#b32135','Gaffe'],
 mate:['#','#653c90','Échec et mat'],
 solution:['✓','#27674b','Coup validé par l’exercice'],
 unknown:['–','#555d6c','Coup non évalué']
};
function boardTransition(fromFen,toFen,previous,last){
 // N’animer que deux positions réellement voisines, y compris lors du retour arrière.
 const validate=(fen,move,target)=>{
  if(!move?.from||!move.to)return null;
  const c=new Chess(fen),m=c.move({from:move.from,to:move.to,promotion:move.promotion});
  return m&&c.fen()===target?m:null;
 };
 const next=validate(fromFen,last,toFen);
 if(next)return {m:next,back:false};
 const undo=validate(toFen,previous,fromFen);
 return undo?{m:undo,back:true}:null;
}
class Board {
  constructor(el, o) {
    this.el = el; this.o = o; this.orient = 'w'; this.sel = null; this.c = new Chess(); this.last = null; this.arr = []; this.marks = {}; this.quality=null; this.drag = null;
    this.flights=new Set();this.position=this.c.fen();allBoards.add(this);
    el.className = 'board';el.setAttribute('role','group');el.setAttribute('aria-label','Échiquier : flèches pour naviguer, Entrée pour sélectionner ou jouer');
    el.addEventListener('pointerdown', e => this.down(e));
    el.addEventListener('pointermove', e => this.moveP(e));
    el.addEventListener('pointerup', e => this.up(e));
    el.addEventListener('pointercancel', e=>{if(this.drag?.id===e.pointerId)this.cancelDrag();});
    el.addEventListener('lostpointercapture', e=>{if(this.drag?.id===e.pointerId)this.cancelDrag();});
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('focusin',e=>{const cell=e.target.closest('.sq');if(cell)for(const d of Object.values(this.cells||{}))d.tabIndex=d===cell?0:-1;});
    // Les lecteurs d’écran peuvent envoyer un clic sans événement de pointeur.
    el.addEventListener('click',e=>{
      const cell=e.target.closest('.sq');
      if(e.detail===0&&cell)this.selectSquare(cell.dataset.sq);
    });
    el.addEventListener('keydown', e => {
      const t=e.target.closest('.sq');if(!t)return;
      const sq=t.dataset.sq, [x,y]=this.xy(sq);const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      if(dirs[e.key]){e.preventDefault();e.stopPropagation();const [dx,dy]=dirs[e.key];const next=Object.keys(this.cells).find(k=>{const [a,b]=this.xy(k);return a===x+dx&&b===y+dy;});if(next){t.tabIndex=-1;this.cells[next].tabIndex=0;this.cells[next].focus();}return;}
      if(e.key==='Escape'){this.cancelDrag();this.sel=null;this.render();return;}
      if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)this.selectSquare(sq);}
    });
    this.build();
  }
  selectSquare(sq){
    if(this.drag||!this.can())return;
    audio();this.clearAttempt();this.finishFlight();
    if(this.sel&&this.sel!==sq&&this.legal(this.sel,sq).length){this.play(this.sel,sq);return;}
    this.sel=this.sel!==sq&&this.mine(this.c.get(sq))?sq:null;
    this.render();
  }
  build() {
    const sqs = [];
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
      const file = this.orient === 'w' ? f : 7 - f, rank = this.orient === 'w' ? 7 - r : r;
      const sq = FILES[file] + (rank + 1);
      const dark = (file + rank) % 2 === 0;
      let co = '';
      if (r === 7) co += `<span class="cf">${FILES[file]}</span>`;
      if (f === 0) co += `<span class="cr">${rank + 1}</span>`;
      sqs.push(`<div class="sq${dark ? ' d' : ''}" data-sq="${sq}" role="button" tabindex="${r===7&&f===0?0:-1}">${co}<span class="p"></span></div>`);
    }
    this.el.innerHTML = sqs.join('') + '<svg class="arrows" viewBox="0 0 8 8"></svg>';
    this.cells = {}; this.el.querySelectorAll('.sq').forEach(d => this.cells[d.dataset.sq] = d);
    this.render();
  }
  flip(to) {
    const o=to||(this.orient==='w'?'b':'w');
    if(o!==this.orient){
      this.cancelDrag();this.finishFlight();this.clearAttempt();this.sel=null;
      this.orient=o;this.build();
    }
  }
  set(fen,last){this.c.load(fen);this.after(last);}
  setChess(c,last,quality,quiet=false){this.c=c;this.after(last,quality,quiet);}
  setQuality(kind){
    this.quality=this.last&&MOVE_BADGES[kind]?kind:null;
    this.render();
  }
  after(last,quality,quiet=false){
    // Certains écrans mutent le même objet Chess. La FEN affichée est notre instantané.
    const fen=this.c.fen(),before=this.position,changed=before!==fen;
    const step=!quiet&&changed&&before?boardTransition(before,fen,this.last,last):null;
    const drop=this.drop;this.drop=null;
    if(changed){this.cancelDrag();this.finishFlight();this.clearAttempt();}
    this.position=fen;
    this.last=last||null;this.quality=last&&MOVE_BADGES[quality]?quality:null;
    this.sel=null;this.arr=[];this.marks={};this.render();
    if(!step||document.hidden||!this.el.clientWidth)return;
    const duration=movingPieces()?this.animateStep(step,drop):0;
    if(step.back)sfx('undo');
    else playBoardSound(step.m,Math.min(.11,duration*.00055));
  }
  finishFlight(){
    if(!this.flights)return;
    for(const f of [...this.flights])f.end();
  }
  animateStep({m,back},drop){
    const from=back?m.to:m.from,to=back?m.from:m.to;
    const [x,y]=this.xy(from),[tx,ty]=this.xy(to);
    const released=!back&&drop?.from===from&&drop.to===to;
    const speed=PREF.motion==='rapide' ? .68 : 1;
    const distance=Math.hypot(x-tx,y-ty);
    const ms=Math.round((released?96:Math.min(292,112+59*Math.sqrt(distance)))*speed);
    const normal=m.color+m.piece,final=m.color+(m.promotion||m.piece);
    const play=(piece,start,end,ms,kind='move',pointer=null)=>{
      const landing=this.cells[end];
      if(!landing||!this.el.animate)return;
      const [x1,y1]=this.xy(start),[x2,y2]=this.xy(end);
      const sprite=document.createElement('span');
      sprite.className='board-flight';sprite.setAttribute('aria-hidden','true');
      sprite.style.left=(x2-.5)*12.5+'%';sprite.style.top=(y2-.5)*12.5+'%';
      sprite.innerHTML=pieceSVG(piece);
      const dx=pointer?pointer.x-x2:x1-x2,dy=pointer?pointer.y-y2:y1-y2;
      const at=(x,y,k)=>'translate3d('+x*100+'%,'+y*100+'%,0) scale('+k+')';
      let frames;
      if(kind==='remove')frames=[{opacity:1,transform:'scale(1)'},{opacity:1,transform:'scale(1)',offset:.58},{opacity:0,transform:'scale(.76)'}];
      else if(kind==='restore')frames=[{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'scale(1)'}];
      else{
        // Le doigt lâche la pièce à sa position réelle. Seul le cavalier décrit un arc.
        const leap=piece[1]==='n'&&!pointer;
        const lift=leap ? .16:0;
        frames=[
          {transform:at(dx,dy,pointer?.touch?1.18:1),offset:0},
          {transform:at(dx*.55,dy*.55-lift,leap?1.105:pointer?.touch?1.08:1.028),offset:.45},
          {transform:at(dx*.10,dy*.10-lift*.3,1.012),offset:.9},
          {transform:at(0,0,1),offset:1}
        ];
      }
      this.el.appendChild(sprite);
      if(kind!=='remove')landing.classList.add('landing');
      const f={end:()=>{
        if(!this.flights.delete(f))return;
        if(kind!=='remove')landing.classList.remove('landing');
        sprite.remove();f.animation?.cancel();
      }};
      this.flights.add(f);
      try{
        f.animation=sprite.animate(frames,{duration:ms,easing:pointer?'cubic-bezier(.18,.7,.28,1)':'cubic-bezier(.3,.08,.23,1)',fill:'forwards'});
        f.animation.onfinish=f.end;f.animation.oncancel=f.end;
      }catch{f.end();}
    };
    if(m.captured){
      const p=(m.color==='w'?'b':'w')+m.captured;
      const sq=m.flags?.includes('e')?m.to[0]+m.from[1]:m.to;
      play(p,sq,sq,ms,back?'restore':'remove');
    }
    const castle=m.flags?.includes('k')||m.flags?.includes('q');
    if(castle){
      const short=m.flags.includes('k'),rank=m.from[1];
      const a=(short?'h':'a')+rank,b=(short?'f':'d')+rank;
      play(m.color+'r',back?b:a,back?a:b,ms);
    }
    play(back?final:normal,from,to,ms,'move',released?drop:null);
    return ms;
  }
  clearAttempt(){
    clearTimeout(this.attemptTimer);
    this.attemptCell?.classList.remove('try-again');this.attemptCell=null;
  }
  reject(sq){
    const cell=this.cells[sq];if(!cell)return;
    this.clearAttempt();this.attemptCell=cell;cell.classList.add('try-again');
    this.attemptTimer=setTimeout(()=>this.clearAttempt(),540);
    sfx('bad');
  }
  render() {
    const targets = {};
    if (this.sel) {
      const guide=this.o.guide?.();
      this.c.moves({ square: this.sel, verbose: true }).forEach(m => {
        if(!guide||guide.from===m.from&&guide.to===m.to)
          targets[m.to] = m.captured || m.flags.includes('e') ? 'cap' : 'mv';
      });
    }
    const playable=!!this.o.onMove&&(!this.o.lockView||this.can());
    let chk = null;
    if (this.c.in_check()) { const t = this.c.turn(); for (const sq in this.cells) { const p = this.c.get(sq); if (p && p.type === 'k' && p.color === t) chk = sq; } }
    for (const sq in this.cells) {
      const d = this.cells[sq], p = this.c.get(sq);
      d.classList.toggle('last', !!this.last && (this.last.from === sq || this.last.to === sq));
      d.classList.toggle('sel', this.sel === sq);
      d.classList.toggle('source',this.last?.from===sq);
      d.classList.toggle('arrived',this.last?.to===sq);
      d.classList.toggle('movable',playable&&p?.color===this.c.turn());
      d.classList.toggle('is-capture',!!p&&targets[sq]==='cap');
      d.classList.toggle('mv', targets[sq] === 'mv'); d.classList.toggle('cap', targets[sq] === 'cap');
      d.classList.toggle('chk', chk === sq);
      const key = p ? p.color + p.type : '';
      d.setAttribute('aria-label',sq+(p?', '+({k:'roi',q:'dame',r:'tour',b:'fou',n:'cavalier',p:'pion'}[p.type])+' '+('qr'.includes(p.type)?(p.color==='w'?'blanche':'noire'):(p.color==='w'?'blanc':'noir')):', vide')+(targets[sq]?', '+(targets[sq]==='cap'?'capture possible':'coup possible'):'')+(chk===sq?', en échec':'')+(this.last?.to===sq&&this.quality?', '+MOVE_BADGES[this.quality][2]:''));d.setAttribute('aria-pressed',String(this.sel===sq));
      const ps = d.querySelector('.p');
      if (ps.dataset.k !== key) { ps.dataset.k = key; ps.innerHTML = key ? pieceSVG(key) : ''; }
      ps.classList.toggle('ghosted', !!this.drag && this.drag.on && this.drag.sq === sq);
      let mk = d.querySelector('.mk');
      if (this.marks[sq]) { if (!mk) { mk = document.createElement('span'); mk.className = 'mk'; d.appendChild(mk); } mk.style.background = this.marks[sq].c; mk.textContent = this.marks[sq].t; }
      else if (mk) mk.remove();
      const quality=this.last?.to===sq&&this.quality&&this.quality!=='unknown'?MOVE_BADGES[this.quality]:null;
      let badge=d.querySelector('.move-quality');
      if(quality){if(!badge){badge=document.createElement('span');badge.className='move-quality';badge.setAttribute('aria-hidden','true');d.appendChild(badge);}badge.dataset.kind=this.quality;badge.textContent=quality[0];badge.style.backgroundColor=quality[1];badge.title=quality[2];}
      else if(badge)badge.remove();
    }
    const turnLabel=$(this.el.id+'Turn');
    if(turnLabel)turnLabel.textContent=chk&&this.c.in_checkmate()?'Échec et mat':'Trait aux '+(this.c.turn()==='w'?'blancs':'noirs')+(chk?' · Échec':'');
    this.el.setAttribute('aria-label','Échiquier, trait aux '+(this.c.turn()==='w'?'blancs':'noirs')+'. Flèches pour naviguer, Entrée pour sélectionner ou jouer.');
    this.drawArrows();
  }
  xy(sq) { const f = FILES.indexOf(sq[0]), r = +sq[1] - 1; return this.orient === 'w' ? [f + .5, 7 - r + .5] : [7 - f + .5, r + .5]; }
  arrows(list) { this.arr = list || []; this.drawArrows(); }
  drawArrows() {
    const svg = this.el.querySelector('.arrows'); if (!svg) return;
    if(this.sel&&!this.o.guide?.()){svg.innerHTML='';return;}
    svg.innerHTML = this.arr.map(a => {
      const [x1, y1] = this.xy(a.from), [x2, y2] = this.xy(a.to);
      const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      const ex=x2-ux*.32,ey=y2-uy*.32,col=a.color||'#08744e',w=a.w||.13;
      const sx=x1+ux*.23,sy=y1+uy*.23;
      const hx=x2-ux*.02,hy=y2-uy*.02,bx=x2-ux*.42,by=y2-uy*.42;
      const path='M'+sx+' '+sy+'L'+ex+' '+ey;
      const point=hx+','+hy+' '+(bx-uy*.22)+','+(by+ux*.22)+' '+(bx+uy*.22)+','+(by-ux*.22);
      return '<g opacity="'+(a.op||.9)+'" stroke-linejoin="round"><path d="'+path+'" stroke="#fff9" stroke-width="'+(w+.045)+'" stroke-linecap="round"/><path d="'+path+'" stroke="'+col+'" stroke-width="'+w+'" '+(a.dash?'stroke-dasharray=".17 .24"':'')+' stroke-linecap="round"/><polygon points="'+point+'" fill="'+col+'" stroke="#fff9" stroke-width=".023"/></g>';
    }).join('');
  }
  can() { return !this.o.canMove || this.o.canMove(); }
  mine(p) { const my = this.o.color ? this.o.color() : this.c.turn(); return p && p.color === this.c.turn() && p.color === my; }
  legal(from, to) { return this.c.moves({ square: from, verbose: true }).filter(m => m.to === to); }
  async play(from,to,drop=null){
    if(!this.can()||!this.mine(this.c.get(from)))return false;
    const legal=this.legal(from,to);if(!legal.length)return false;
    this.sel=null;this.render();
    const board=this.c,start=board.fen();
    let promotion;
    if(legal.some(m=>m.promotion)){
      this.o.onPromotion?.(true);
      try{promotion=await askPromo(board.turn());}finally{this.o.onPromotion?.(false);}
      if(!promotion)return false;
    }
    if(this.c!==board||this.c.fen()!==start||!this.can()||!this.legal(from,to).length)return false;
    const hint=drop&&typeof drop==='object'?{...drop,from,to}:null;
    this.drop=hint;
    try{await this.o.onMove({from,to,promotion});}
    finally{if(this.drop===hint)this.drop=null;}
    return true;
  }
  squarePoint(x,y){
    const r=this.el.getBoundingClientRect();
    if(!r.width||!r.height)return null;
    const f=(x-r.left)*8/r.width,rk=(y-r.top)*8/r.height;
    if(!(f>=0&&f<8&&rk>=0&&rk<8))return null;
    const white=this.orient==='w';
    return {sq:FILES[white?Math.floor(f):7-Math.floor(f)]+(white?8-Math.floor(rk):1+Math.floor(rk)),x:f,y:rk};
  }
  sqAt(x,y){return this.squarePoint(x,y)?.sq||null;}
  down(e){
    if(e.isPrimary===false||e.button>0||this.drag||!this.can())return;
    const cell=e.target.closest('.sq');if(!cell)return;
    const sq=cell.dataset.sq,own=this.mine(this.c.get(sq)),from=this.sel;
    const target=from&&from!==sq&&this.legal(from,sq).length;
    this.clearAttempt();this.finishFlight();
    if(!own&&!target){
      if(from){this.sel=null;this.render();}
      return;
    }
    e.preventDefault();audio();cell.focus?.({preventScroll:true});
    const origin=target?from:sq;
    this.sel=origin;
    this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType!=='mouse',
      sq:origin,tap:target?sq:null,was:from===sq,on:false,fen:this.c.fen(),
      destinations:new Set(this.c.moves({square:origin,verbose:true}).map(m=>m.to))};
    try{this.el.setPointerCapture(e.pointerId);}catch{}
    this.render();
  }
  moveP(e){
    const d=this.drag;if(!d||e.pointerId!==d.id||d.tap)return;
    if(!d.on&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<(d.touch?7:4))return;
    if(!this.can()||this.position!==d.fen){this.cancelDrag();return;}
    if(!d.on){
      const p=this.c.get(d.sq);if(!this.mine(p)){this.cancelDrag();return;}
      d.on=true;
      const unit=this.el.getBoundingClientRect().width/8;
      d.w=unit*(d.touch?1.27:1.07);d.lift=d.touch?Math.min(unit*.72,42):0;
      d.g=document.createElement('div');d.g.className='dragpc';d.g.setAttribute('aria-hidden','true');
      d.g.style.width=d.g.style.height=d.w+'px';d.g.innerHTML=pieceSVG(p.color+p.type);
      (document.fullscreenElement||document.body).appendChild(d.g);
      this.el.classList.add('carrying');this.render();
    }
    d.g.style.transform='translate3d('+(e.clientX-d.w/2)+'px,'+(e.clientY-d.w/2-d.lift)+'px,0)';
    const sq=this.sqAt(e.clientX,e.clientY);
    if(sq===d.over)return;
    this.cells[d.over]?.classList.remove('hov','drop-ok');
    d.over=sq;
    if(sq&&sq!==d.sq){
      const cell=this.cells[sq];cell.classList.add('hov');
      cell.classList.toggle('drop-ok',d.destinations.has(sq));
    }
  }
  detachDrag(){
    const d=this.drag;if(!d)return;
    this.drag=null;d.g?.remove();
    this.el.classList.remove('carrying');
    this.cells[d.over]?.classList.remove('hov','drop-ok');
    try{if(this.el.hasPointerCapture?.(d.id))this.el.releasePointerCapture(d.id);}catch{}
    return d;
  }
  up(e){
    const d=this.drag;if(!d||d.id!==e.pointerId)return;
    const point=this.squarePoint(e.clientX,e.clientY);
    this.detachDrag();
    if(!this.can()||this.c.fen()!==d.fen){this.sel=null;this.render();return;}
    if(d.on||d.tap){
      const to=point?.sq;
      if(to&&(!d.tap||d.tap===to)&&d.destinations.has(to)){
        const unit=this.el.getBoundingClientRect().width/8;
        const drop=d.on?{x:point.x,y:point.y-d.lift/unit,touch:d.touch}:null;
        this.cells[to].focus?.({preventScroll:true});
        this.play(d.sq,to,drop);return;
      }
      if(!point)this.sel=null;
      this.render();
      if(d.on&&to&&to!==d.sq)this.reject(to);
      return;
    }
    if(d.was||point?.sq!==d.sq)this.sel=null;
    this.render();
  }
  cancelDrag(){
    if(!this.detachDrag())return;
    this.sel=null;this.render();
  }
}

/* ---------- Import des parties (PGN Chess.com) ---------- */
function parsePGN(txt) {
  const out = [];
  if(typeof txt!=='string'||txt.length>20*1024*1024)return out;
  const chunks = txt.replace(/\r/g, '').split(/\n\s*\n(?=\[)/);
  for (const ch of chunks) {
    if (!ch.includes('[')||ch.length>512*1024) continue;
    const H = Object.create(null); ch.replace(/\[(\w+)\s+"([^"]*)"\]/g, (m, k, v) => { H[k] = v; });
    const clk = []; ch.replace(/\[%clk (\d+):(\d+):(\d+(?:\.\d+)?)\]/g, (m, h, mi, se) => { clk.push(+h * 3600 + +mi * 60 + +se); });
    let body = ch.replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' ').replace(/^%[^\n]*/gm,' ').replace(/^\s*\[[^\]]*\]\s*$/gm, '');
    let depth=0,main='';for(const char of body){if(char==='('){if(depth===0)main+=' ';depth++;}else if(char===')'){if(!depth){depth=-1;break;}depth--;}else if(depth===0)main+=char;}if(depth!==0)continue;body=main;
    const sans = body.replace(/\$\d+/g, ' ').replace(/\d+\.(\.\.)?/g, ' ').split(/\s+/).filter(t => t && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t)).map(t => t.replace(/[!?]+$/, ''));
    if (!H.White?.trim() || !H.Black?.trim() || H.White.length>200 || H.Black.length>200 || !sans.length || sans.length > 1500) continue;
    if (H.Variant && H.Variant !== 'Standard') continue;
    if (H.FEN && H.FEN !== START || H.SetUp==='1'&&!H.FEN) continue;
    let eco = '';
    if (H.ECOUrl) { try { eco = decodeURIComponent(H.ECOUrl.split('/').pop()).replace(/-/g,' '); } catch(e) { eco = ''; } }
    const c = new Chess(); const normalized=[]; for(const san of sans){const m=c.move(san);if(!m)break;normalized.push(m.san);} if(normalized.length!==sans.length)continue;
    const result = ['1-0','0-1','1/2-1/2','*'].includes(H.Result) ? H.Result : (body.match(/(?:1-0|0-1|1\/2-1\/2|\*)\s*$/)?.[0].trim() || '*');
    const wl = clk.length >= 2 ? (clk.length % 2 ? clk[clk.length - 1] : clk[clk.length - 2]) : null, bl = clk.length >= 2 ? (clk.length % 2 ? clk[clk.length - 2] : clk[clk.length - 1]) : null;
    const bounded=x=>String(x||'').slice(0,4000),rating=x=>Number.isFinite(+x)&&+x>=0&&+x<=5000?+x:0,clock=x=>Number.isFinite(x)&&x>=0&&x<=1e12?x:null;
    const clocks=globalThis.TrainingLab?.clocks(ch,normalized);
    out.push({id:C.importedGameId(H.Link,[H.Date,H.White,H.Black,H.EndTime,normalized.join(' ')]),w:H.White,b:H.Black,we:rating(H.WhiteElo),be:rating(H.BlackElo),r:result,d:bounded(H.UTCDate||H.Date).replace(/\./g,'-'),t:bounded(H.EndTime||H.UTCTime),tc:bounded(H.TimeControl),eco:bounded(H.ECO),on:bounded(eco),url:bounded(H.Link),term:bounded(H.Termination),...(clocks?{clocks}:{}),ck:[clock(wl),clock(bl)],m:normalized});
  }
  return out;
}
function tcCat(tc) { if (!tc || tc.includes('/')) return 'daily'; const [b, i] = tc.split('+').map(Number); const t = b + 40 * (i || 0); return t < 180 ? 'bullet' : t < 600 ? 'blitz' : 'rapid'; }
const CAT = { bullet: 'Bullet', blitz: 'Blitz', rapid: 'Rapide', daily: 'Journalier' };
function userName() {
  if (profile && profile.user) return C.userKey(profile.user);
  const li=games.find(g=>C.gameAlias(g));if(li)return li.lichess;
  const cnt = Object.create(null); games.forEach(g => { cnt[g.w.toLowerCase()] = (cnt[g.w.toLowerCase()] || 0) + 1; cnt[g.b.toLowerCase()] = (cnt[g.b.toLowerCase()] || 0) + 1; });
  return Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || '';
}
const myGames = (includeUnfinished=false) => { const u = userName(); return games.filter(g => (includeUnfinished || C.result(g.r)) && C.gameSide(g,u)); };
const myColor = g => C.gameSide(g,userName())||'b';
const myRes = g => { const c = myColor(g); return g.r === '1/2-1/2' ? 'D' : (g.r === '1-0') === (c === 'w') ? 'W' : 'L'; };
function mergeGames(list) {
  const next=games.slice(),idx = new Map(next.map((g, i) => [g.id, i])); let n = 0;
  list.forEach(g => { if(!C.safeGameId(g.id))return;if (idx.has(g.id)) next[idx.get(g.id)] = g; else { idx.set(g.id, next.length); next.push(g); n++; } });
  if(next.length>10000)throw Object.assign(Error('Limite de 10 000 parties atteinte. Aucune partie supprimée.'),{limit:true});
  if(list.length)next.sort((a,b)=>(a.d+a.t).localeCompare(b.d+b.t));
  return {next,n};
}
function addGames(list) {
  const {next,n}=mergeGames(list);
  if(!store.set('games',next))throw Error('Enregistrement impossible sur cet appareil.');
  games=next;return n;
}

/* ---------- Connexion directe à Chess.com (API publique) ---------- */
const CC = 'https://api.chess.com/pub/player/';
async function ccGet(url,tries=3,signal) {
  let last;
  for(let i=0;i<tries;i++){
    if(signal?.aborted)throw Error('Import annulé');
    const controller=new AbortController(),abort=()=>controller.abort();
    signal?.addEventListener('abort',abort,{once:true});
    const timer=setTimeout(abort,15000);
    try{
      const r=await fetch(url,{signal:controller.signal,cache:'no-store',credentials:'omit'});
      if(r.ok)return await r.json();
      const nf=r.status===404||r.status===410;
      last=Object.assign(Error('HTTP '+r.status),{nf,status:r.status});
      if(r.status<500)break;
    }catch(e){last=e;}
    finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
    if(!signal?.aborted&&i<tries-1)await sleep(1200*(i+1));
  }
  throw last;
}
// Une partie peut avoir un lien avec des paramètres différents dans un PGN.
function ccLinkKey(link){
 const found=typeof link==='string'&&link.match(/^https:\/\/(?:www\.)?chess\.com\/game\/(live|daily)\/(\d+)\/?(?:[?#].*)?$/i);
 return found?'chess.com/'+found[1].toLowerCase()+'/'+found[2]:link;
}
async function ccSync(user,onP,silent,signal) {
  const owner=C.userKey(user),u=encodeURIComponent(owner),path=CC+u+'/games/';
  if(!u||u==='.'||u==='..')throw Object.assign(Error('Pseudo incorrect'),{nf:true});
  const get=(url,tries=2)=>ccGet(url,silent?1:tries,signal);
  onP?.('Recherche de ton compte…',.04);
  const ar=(await get(path+'archives'))?.archives;
  if(!Array.isArray(ar))throw Error('Réponse incomplète');
  const pages=Array.from(new Set(ar.filter(x=>typeof x==='string'&&x.toLowerCase().startsWith(path.toLowerCase())&&/^\d{4}\/(0[1-9]|1[0-2])$/.test(x.slice(path.length))).map(x=>x.slice(path.length)))).sort().reverse();
  if(ar.length&&!pages.length)throw Error('Archives indisponibles');
  const last=Number.isFinite(S.lastSync)&&S.lastSync>0&&S.lastSync<=Date.now()?new Date(S.lastSync-86400000).toISOString().slice(0,7).replace('-','/'):null;
  // Recouvrir la dernière journée pour les parties publiées tardivement près du changement de mois.
  const months=pages.slice(0,silent&&last?Math.min(6,Math.max(1,pages.filter(m=>m>=last).length)):6);
  const list=[],known=new Map(games.map(g=>[ccLinkKey(g.id),g])),seen=new Set();
  let elapsed=Date.now();
  for(let k=0;k<months.length;k++){
    onP?.('Mois '+(k+1)+' sur '+months.length+' · '+list.length+' parties',(k+1)/(months.length+1));
    const page=await get(path+months[k]);
    if(!Array.isArray(page?.games))throw Error('Archive incomplète');
    for(const item of page.games){
      if(signal.aborted)throw Error('Import annulé');
      if(!item||item.rules!=='chess'||typeof item.pgn!=='string'||item.pgn.length>512*1024)continue;
      const link=item.pgn.match(/\[Link\s+"([^"]+)"\]/)?.[1]||item.url;
      const key=ccLinkKey(link);
      if(key&&(seen.has(key)||silent&&C.result(known.get(key)?.r)))continue;
      if(Date.now()-elapsed>20){await sleep(0);elapsed=Date.now();}
      const [g]=parsePGN(item.pgn);
      if(!g||!C.result(g.r)||![g.w,g.b].some(name=>C.userKey(name)===owner))continue;
      if(!g.url&&typeof item.url==='string'&&C.safeGameId(item.url)){
        g.url=item.url;
        if(!known.has(g.id))g.id=item.url;
      }
      const id=ccLinkKey(g.id),old=known.get(id);
      if(old&&(C.userKey(old.w)!==C.userKey(g.w)||C.userKey(old.b)!==C.userKey(g.b)))continue;
      if(seen.has(id)||old&&C.result(old.r)&&(silent||old.m.join(' ')!==g.m.join(' ')))continue;
      if(old){g.id=old.id;if(!g.clocks&&old.clocks&&old.m.length===g.m.length)g.clocks=old.clocks;}
      seen.add(id);list.push(g);
    }
  }
  let stats;
  try{
    const st=await get(CC+u+'/stats'),o={};
    for(const c of ['rapid','blitz','bullet','daily']){
      const rating=st?.['chess_'+c]?.last?.rating;
      if(Number.isFinite(rating)&&rating>0&&rating<=5000)o[c]=rating;
    }
    if(Object.keys(o).length)stats=o;
  }catch{} // L’Elo est facultatif. Une panne de ce service ne bloque pas les parties.
  return {list,stats};
}
function initPzElo() { if (profile && !profile.pzInit) { const e = mainElo(); if (e) { S.pzElo = e; save(); profile.pzInit = 1; store.set('profile', profile); } } }
let syncing=false,syncJob=null,syncMessage='',syncOwner='';
function renderSyncStatus(){
 const owner=C.userKey(profile?.user),registered=!!owner;
 const last=Number.isFinite(S.lastSync)&&S.lastSync>0&&S.lastSync<=Date.now()?new Date(S.lastSync).toLocaleString(globalThis.CoachLang?.locale||'fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'';
 const status=!registered?(lichessLink?.linked()?'Lichess · Recherche à chaque retour dans l’application.':'Ajoute ton pseudo Chess.com pour retrouver tes parties.'):
  syncing?'Recherche de tes dernières parties…':
  (syncOwner===owner&&syncMessage?syncMessage:'Recherche à chaque retour dans l’application.')+(last?' · Vérifié le '+last:'');
 $('accountImportLabel').textContent=registered?'Actualiser mes parties Chess.com':'Connecter Chess.com';
 for(const id of ['accountSyncStatus','gradeSyncStatus','gamesSyncStatus']){
  const node=$(id);if(node&&node.textContent!==status)node.textContent=status;
 }
 $('gradeRefresh').textContent=registered?'Actualiser':'Lier mon pseudo';
 $('gradeAnalyze').disabled=syncing&&$('gradeAnalyze').dataset.action==='import';
 $('gradeRefresh').hidden=!registered&&$('gradeAnalyze').dataset.action==='import';
 for(const id of ['gradeRefresh','homeImport','impBtn']){const el=$(id);if(el)el.disabled=syncing;}
}
function syncFailure(e){
 if(e.limit)return e.message;
 if(e.storage)return 'Enregistrement impossible. Les parties précédentes sont conservées.';
 if(e.nf)return 'Pseudo ou archive introuvable. Vérifie ton profil Chess.com.';
 if(e.status===429)return 'Trop de demandes à Chess.com. Réessaie plus tard.';
 if(navigator.onLine===false)return 'Hors ligne. Nouvelle recherche au retour de la connexion.';
 return 'Chess.com est indisponible. Tes parties enregistrées restent accessibles.';
}
// Une seule requête d’import à la fois. N’appliquer les données qu’après
// vérification du profil et enregistrement de l’ensemble en une écriture.
function syncGames(silent,onP){
 const owner=C.userKey(profile?.user);
 if(syncJob)return syncJob.promise;
 const job={controller:new AbortController(),silent};
 syncJob=job;syncing=true;syncOwner=owner;syncMessage='';renderSyncStatus();
 job.promise=(async()=>{
  try{
   if(navigator.onLine===false)throw Error('Hors ligne');
   const {list,stats}=await ccSync(owner,onP,silent,job.controller.signal);
   if(job.controller.signal.aborted||C.userKey(profile?.user)!==owner)throw Error('Import annulé');
   const {next,n}=mergeGames(list),now=Date.now();
   const patch={lastSync:now,...(stats?{ccStats:stats}:{})};
   const changed=list.length>0||!!stats&&JSON.stringify(stats)!==JSON.stringify(S.ccStats);
   // Sans changement, ne pas réécrire tous les PGN ni provoquer un conflit
   // avec un autre onglet. La date sera incluse à la prochaine sauvegarde.
   if(changed||!S.lastSync){
    const bundle={...currentBundle(),games:next,state:{...S,...patch}};
    if(!store.replace(bundle))throw Object.assign(Error('Stockage'),{storage:true});
    games=next;
   }
   Object.assign(S,patch);
   if(changed){privateBackup?.changed();if(!profile.pzInit&&!S.attempts.length&&!Object.keys(S.pzDone).length)initPzElo();}
   syncMessage=n?(n===1?'1 nouvelle partie importée.':n+' nouvelles parties importées.'):'Aucune nouvelle partie disponible.';
   if(changed){
    if(view==='progress'||view==='home')renderHome();
    if(currentRoute==='coach/report')ciDiagnosisRender();
    if(currentRoute==='coach/lab')labView?.refreshGoal?.();
   }
   return {n,total:list.length};
  }catch(e){syncMessage=job.controller.signal.aborted?'Recherche interrompue.':syncFailure(e);throw e;}
 })().finally(()=>{if(syncJob===job){syncJob=null;syncing=false;renderSyncStatus();}});
 return job.promise;
}
async function homeSync(silent) {
 if(!C.userKey(profile?.user)||syncing)return;
 try{
  const report=silent?null:(t,p)=>workMeter.update('import',t,p,1);
  const result=await syncGames(silent,report);
  if(!silent||result.n&&['home','progress','account'].includes(view))toast(syncMessage);
  return result;
 }catch(e){if(!silent)toast(syncFailure(e));}
 finally{if(!silent)workMeter.end('import');}
}
function checkRecentGames(){
 if(document.hidden||manualImportBusy)return;
 lichessLink?.sync();
 if(!C.userKey(profile?.user))return;
 return homeSync(true);
}
$('gradeRefresh').onclick=()=>{if(lichessLink?.linked())lichessLink.sync();if(profile?.user)return homeSync(false);if(lichessLink?.linked())return lichessLink.show();openOnb(2);};
function ratings() {
  const out = {}; const mg = myGames().filter(g=>!profile?.user||!g.lichess);
  for (const g of mg) { const c = tcCat(g.tc); out[c] = { elo: myColor(g) === 'w' ? g.we : g.be, n: (out[c]?.n || 0) + 1 }; }
  for (const k in (S.ccStats || {})) out[k] = { elo: S.ccStats[k], n: out[k]?.n || 0 };
  let main = null; for (const k in out) if (!main || out[k].n > out[main].n) main = k;
  if (main && !out[main].n) main = ['rapid', 'blitz', 'bullet', 'daily'].find(k => out[k]) || main;
  return { all: out, main };
}
const mainElo = () => { const r = ratings(); return (r.main&&r.all[r.main].elo)||profile?.baseElo||null; };

/* ---------- Répertoire : choix selon tes parties ---------- */
function openingStats() {
  const mg = myGames(), st = { w: {}, be4: {}, bd4: {}, d4c6: 0, d4g6: 0 };
  const add = (o, k, res) => { o[k] = o[k] || { n: 0, s: 0 }; o[k].n++; o[k].s += res === 'W' ? 1 : res === 'D' ? .5 : 0; };
  for (const g of mg) {
    const c = myColor(g), res = myRes(g);
    if (c === 'w') add(st.w, g.m[0], res);
    else if (g.m[0] === 'e4') add(st.be4, g.m[1], res);
    else if (g.m[0] === 'd4') { add(st.bd4, g.m[1], res); if (g.m.slice(1, 6).includes('c6')) st.d4c6++; if (g.m.slice(1, 6).includes('g6')) st.d4g6++; }
  }
  return st;
}
const top = o => Object.keys(o).sort((a, b) => o[b].n - o[a].n)[0];
function chooseRep() {
  const st = openingStats(), elo = mainElo() || 1200, sel = {};
  const tw = top(st.w); sel.w = tw && ['d4', 'c4', 'Nf3'].includes(tw) ? 'w_d4' : 'w_e4';
  const te = top(st.be4); sel.be4 = { e5: 'b_e5', c6: 'b_caro', c5: 'b_sic', e6: 'b_fr', d5: 'b_scan' }[te] || (elo < 1400 ? 'b_e5' : 'b_caro');
  const td = top(st.bd4); sel.bd4 = td === 'Nf6' ? (st.d4g6 > (st.bd4.Nf6?.n || 0) / 2 ? 'b_kid' : 'b_qgd') : td === 'd5' ? (st.d4c6 > (st.bd4.d5?.n || 0) / 2 ? 'b_slav' : 'b_qgd') : 'b_qgd';
  return { sel, st };
}
function why(k) {
  const { st } = chooseRep(); const pct = o => o.n ? Math.round(o.s / o.n * 100) : 0;
  const src = k === 'w' ? st.w : k === 'be4' ? st.be4 : st.bd4;
  const tot = Object.values(src).reduce((a, b) => a + b.n, 0);
  if (!tot) return games.length ? "Pas assez de parties dans cette catégorie : répertoire solide choisi d'après ton niveau." : 'Importe tes parties pour un répertoire calqué sur ton jeu. En attendant, voici un répertoire solide et facile à jouer.';
  const t = top(src), o = src[t];
  const lab = k === 'w' ? '1.' + t : k === 'be4' ? '1.e4 ' + t : '1.d4 ' + t;
  let s = `Tu joues ${lab} dans ${Math.round(o.n / tot * 100)} % de ces parties (${o.n}), avec ${pct(o)} % de score.`;
  if (o.n >= 12 && pct(o) < 38) s += ' Ton score y est faible : les lignes ci-dessous visent justement ces positions.';
  return s;
}

/* ---------- Plan du jour ---------- */
const GOALS = [['elo', 'Gagner des points Elo'], ['open', 'Mieux jouer mes ouvertures'], ['tac', 'Progresser en tactique'], ['end', 'Maîtriser les finales']];
const TIMES = [15, 20, 30, 45, 60, 90, 120];
function plan() { return C.plan(profile,S); }
/* ---------- Navigation ---------- */
let view = 'home', currentRoute = '', dashboardDay = '';
const activities = [
  ['open','Ouvertures'], ['academy','Cours'], ['puz','Tactique'], ['end','Finales'], ['ana','Analyse']
];
const routes = new Set([
  'home','home/week','home/dashboard','train','coach','coach/prof','coach/strategy','coach/report','coach/lab',
  'progress','progress/path','progress/games','progress/goals','progress/awards','account', ...activities.map(([id])=>id)
]);

// Des pictogrammes identiques dans les menus et le programme de la semaine.
const sectionIcons = {
  back:'M15 5l-7 7 7 7',forward:'M9 5l7 7-7 7',
  board:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18m6-18v18',
  audio:'M3 8h4l5-4v16l-5-4H3zM16 8q4 4 0 8M19 5q6 7 0 14',
  mute:'M3 8h4l5-4v16l-5-4H3zM16 9l6 6m-6 0 6-6',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  train:'M12 2v4m0 12v4M2 12h4m12 0h4M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  play:'M7 4l13 8-13 8Z',
  settings:'M3 6h4m4 0h10M3 18h10m4 0h4M7 4h4v4H7zM13 16h4v4h-4zM3 12h7m4 0h7M10 10h4v4h-4z',
  account:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2Z',
  attack: 'M6 3l14 14m-5-1 4-4M3 3l4 1 11 11-3 3L4 7ZM4 18l3-3m-2-2 6 6m-2-2-4 4-2-2 4-4M14 7l3-3 4-1-1 4-3 3',
  defence: 'M12 2c2 2 5 3 8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5c3 0 6-1 8-3Zm-4 9 3 3 5-5',
  pawns: 'M8 3a3 3 0 1 0 0 6 3 3 0 1 0 0-6ZM5 11h6m-5 0c0 4-1 6-3 7v2h10v-2c-2-1-3-3-3-7m8-5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5Zm-3 7h6m-2 0c0 3 1 4 3 5v2h-5',
  sacrifice: 'M4 20h16l-1-4H6Zm3-4c0-4 2-6 5-8l-1-5 4 2 5 6-2 2-5-2m-1-7C6 4 3 9 4 15m11-7h.1',
  home: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
  'home/week': 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M7 14h1m4 0h1m4 0h.1M7 17h1m4 0h1',
  'home/dashboard': 'M3 4h7v9H3zM14 4h7v5h-7zM3 17h7v3H3zM14 13h7v7h-7z',
  coach: 'M3 6q0-2 2-2h14q2 0 2 2v9q0 2-2 2H9l-5 4v-4q-1 0-1-2ZM8 9h8m-8 4h4',
  'coach/prof':'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14M5 9h4m-4 4h3m7-4h4m-4 4h3',
  'coach/strategy': 'M3 16a3 3 0 1 0 6 0 3 3 0 1 0-6 0Zm1-12 5 5m0-5L4 9m11 7 5 5m0-5-5 5M9 15c7-1 2-10 11-10m-3-3 3 3-3 3',
  'coach/lab':'M4 4h16v12H9l-5 4zM8 8h8M8 12h5',
  'coach/report': 'M9 5H6q-2 0-2 2v12q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-3M9 3h6v4H9zM8 12h8m-8 4h5',
  progress: 'M2 12h5l3-8 4 16 3-8h5',
  'progress/path': 'M7 5h9a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h9M7 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm14 14a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  'progress/games': 'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1ZM3 9h18M3 15h18M9 3v18m6-18v18',
  'progress/goals': 'M5 22V4c6-5 9 4 15 0v10c-6 4-9-5-15 0',
  'progress/awards': 'M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 2v5m-4 2h8m-6 0 2-2 2 2',
  open: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1Zm0 0v14',
  academy: 'M2 9l10-5 10 5-10 5ZM6 11v6q6 5 12 0v-6m4-2v7',
  puz: 'M3 6h5V5a3 3 0 1 1 6 0v1h5v5h1a2.5 2.5 0 1 1 0 5h-1v5h-5v-1a3 3 0 1 0-6 0v1H3v-5h1a2.5 2.5 0 1 0 0-5H3Z',
  end: 'M5 3h3v3h3V3h2v3h3V3h3v6l-3 3v5l3 2v2H5v-2l3-2v-5L5 9ZM8 12h8m-8 5h8',
  ana: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5M7 12l3-3 2 2 2-2'
};
function sectionIcon(id) {
  return `<svg class="section-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${sectionIcons[id]}"/></svg>`;
}


// Chaque destination reste accessible par son lien, clavier et historique compris.
function showPane(route) {
  document.querySelectorAll('[data-pane]').forEach(el => { el.hidden = el.dataset.pane !== route; });
  document.querySelectorAll('.subnav [data-route]').forEach(b =>
    b.setAttribute('aria-current', b.dataset.route === route ? 'page' : 'false'));
  if(route==='coach'&&$('ciSessionFocus').value!=='auto'&&$('sessionSettings'))$('sessionSettings').open=true;
  if (route === 'home/week') $('weekPanel').open = true;
  if (route === 'home/dashboard') $('homeDetails').open = true;
  if (route === 'coach/report') $('ciDiagnosticDetails').open = true;
}
function go(route, restore=false) {
  globalThis.CoachDialogue?.cancel();
  if (!routes.has(route)) return;
  if(studyDesk)closeGen();
  const v = route.split('/')[0];
  const sameView = view === v && !!currentRoute;
  if(route!==currentRoute)narrator?.reset();
  if(view==='puz'&&v!=='puz'&&tcSession)tcStop(false);
  if(view==='coach'&&v!=='coach'){strategyClose();ciExit();}
  if(view==='end'&&v!=='end'&&eg.mode!=='legacy'&&eg.d)egClose();
  if(view==='ana'&&v!=='ana'){mentor?.leave();if(experiment)closeGen();cancelLiveAnalysis();ciSilence();if(ana.vs)vsPause(true);}
  if(view==='open'&&v!=='open'){ogStop();if(om)omClose(false);if(op.loading||(['exam','depth'].includes(opMode)&&!op.finished))resetOpening();}
  if(view!==v){releaseBoards();resetBoardSize();}
  view = v;
  document.documentElement.dataset.view=v;
  document.querySelectorAll('.view').forEach(s => s.classList.toggle('hide', s.id !== 'v-' + v));
  updateNav(v);
  showPane(route);
  if (v === 'account') renderProfileCard();
  if (v === 'train') renderResumable();
  if (v === 'train') $('portalPlayLabel').textContent = ana.vs ? 'Reprendre la partie' : 'Jouer contre Stockfish';
  window.scrollTo(0, 0);
  // Les panneaux du tableau de bord sont préparés ensemble. Conserver les
  // listes et les filtres lors d’un simple changement de sous-rubrique.
  if (v === 'home'||v==='progress') {
    if (!sameView || dashboardDay !== todayKey()) renderHome();
    else if (route === 'progress') renderPersonalStats();
  }
  if (route === 'progress/goals') renderChallenge();
  if (route === 'progress/path') renderJourney();
  const resumed=v!=='coach'&&mobile.resumeExtra(route);
  if (v === 'open'&&!sameView&&!resumed) ogStart();
  if (v === 'puz') pzInit();
  if (v === 'end') egInit();
  if (v === 'academy') renderAcademy();
  if (v === 'coach') ciEnter();
  if (v === 'ana') anaRefresh();
  else eng.cancel('ana');
  if (location.hash !== '#' + route) {
    if (restore || !currentRoute) history.replaceState(null, '', '#' + route);
    else history.pushState(null, '', '#' + route);
  }
  currentRoute = route;
  labView?.route(route);
  professor?.route(route);
  if(v==='coach')mobile.resumeExtra(route);
  if(route==='home')mobile.render();
  mobile.soon();
}
function updateNav(v=view){
 const group=['open','puz','end','ana','academy'].includes(v)?'train':null;
 document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v?'page':b.dataset.v===group?'location':'false'));
}
addEventListener('resize',()=>updateNav());
function focusView(v){const title=$('v-'+v)?.querySelector('h2');if(title){title.setAttribute('tabindex','-1');title.focus?.({preventScroll:true});}}
function navigate(route) {
  // Un deuxième appui sur l’onglet actif ne doit pas recommencer un exercice.
  if (route !== currentRoute) go(route);
  else window.scrollTo(0,0);
  focusView(view);
}
$('tabs').addEventListener('click', e => {
  const b = e.target.closest('button[data-v]');
  if (b) navigate(b.dataset.v);
});
/* Raccourcis joignables depuis le bord inférieur du téléphone */
function openThumbMenu(){
 const action=(key,title,icon)=>'<button type="button" class="thumb-action" data-thumb="'+key+'">'+sectionIcon(icon)+'<span>'+title+'</span></button>';
 const here=['open','puz','academy','ana','end'].includes(view);
 const board=$('v-'+view)?.querySelector?.('.bwrap, .ac-board-wrap');
 const active=!!board&&Array.from($('v-'+view).querySelectorAll('.bwrap,.ac-board-wrap')).find(el=>el.getClientRects?.().length);
 const actions={
  train:()=>here?showActivities():navigate('train'),
  search:openFinder,reading:()=>openSettings('reading'),settings:()=>openSettings(),
  top:()=>window.scrollTo(0,0),board:()=>active?.scrollIntoView?.({block:'center'}),
  account:()=>navigate('account')
 };
 showGen('Accès rapide','<div class="thumb-grid">'+
   (active?action('board','Échiquier','board'):action('top','Haut de page','home'))+
   action('train',here?'Activités':'Pratique','train')+
   action('search','Rechercher','search')+
   (active?action('top','Haut de page','home'):action('account','Mon profil','account'))+
   action('reading','Taille du texte','academy')+
   action('settings','Réglages','settings')+'</div>');
 $('genB').onclick=e=>{
   const key=e.target.closest('button[data-thumb]')?.dataset.thumb;
   if(!Object.hasOwn(actions,key))return;
   closeGen();actions[key]();
 };
}
$('thumbMenu').onclick=openThumbMenu;

/* Recherche locale. L'index ne contient aucune partie ni donnée de compte. */
function findText(text) {
  return String(text).toLocaleLowerCase(globalThis.CoachLang?.locale||'fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
}
function findResults(entries, query) {
  const q = findText(query);
  if (!q) return query.trim() ? [] : entries.filter(x => x.quick);
  const words = q.split(' ').map(w => w.length>4?w.replace(/s$/,''):w);
  return entries.filter(x => words.every(w => x.index.includes(w))).sort((a,b) => {
    const score = x => x.key===q ? 0 : x.key.startsWith(q) ? 1 : x.key.includes(q) ? 2 : 3;
    return score(a)-score(b);
  });
}
function searchEntries() {
  const entries = [];
  function add(label,icon,detail,terms,run,quick=false) {
    const t=globalThis.CoachLang?.t||((s)=>s);
    entries.push({label,icon,detail,run,quick,key:findText(t(label)),index:findText([label,detail,terms,t(label),t(detail),t(terms)].join(' '))});
  }
  const keywords = {academy:'apprendre leçons académie examens',open:'répertoire apprendre variante noirs blancs',end:'fin de partie classiques',puz:'puzzles problèmes combinaisons exercices',ana:'revoir parties stockfish coups erreur gaffe meilleur coup annalyse'};
  for (const [id,label] of activities) add(label,id,'Entraînement',keywords[id],()=>navigate(id),true);
  add(ana.vs?'Reprendre la partie':'Jouer contre Stockfish','play','Entraînement','ordinateur moteur entraînement',playOrResume,true);
  for (const [route,label,keywords] of [
    ['home','Accueil','aujourd hui programme'],['home/week','Semaine','planning objectifs calendrier'],
    ['home/dashboard','Synthèse','tableau de bord statistiques'],['train','Entraînement','pratique tous les exercices activités'],
    ['coach/prof','Mon cours particulier','prof professeur apprendre explications comprendre réviser carnet'],
    ['coach','Mon coach','séance corriger mes erreurs'],['coach/strategy','Stratégie','attaque défense plans'],
    ['coach/report','Bilan du coach','diagnostic'],['coach/lab','Conseils du coach','adversaire duel elo pendule préparation temps comparer discussion'],['progress','Ma progression','notes niveau sur 10 activité statistiques elo'],
    ['progress/path','Mon parcours','compétences niveaux'],['progress/games','Mes parties','historique statistiques'],
    ['progress/goals','Défis','xp missions défi du jour amis'],['progress/awards','Trophées','récompenses badges'],
    ['account','Mon profil','compte amis google connexion déconnexion paramètres']
  ]) add(label,route,'Navigation',keywords,()=>navigate(route));
  for (const [title,group,words] of [
    ['Tous les réglages','','affichage mode simple complet options paramètres'],
    ['Échiquier et son','board','couleur pièces taille animation déplacements volume sons plateau'],
    ['Lecture et affichage','reading','texte taille contraste accessibilité'],
    ['Profil et objectifs','goals','pseudo modifier durée programme'],
    ['Sauvegarde et installation','backup','exporter importer hors ligne données']
  ]) add(title,'settings','Réglages',words,()=>openSettings(group));
  add('Importer mes parties','ana','Chess.com','synchroniser pseudo',()=>$('homeImport').click());
  if (!ana.vs) add('Coller une partie ou une position','ana','Analyse','importation FEN PGN',()=>{navigate('ana');$('anaPaste').click();});
  for (const lesson of A.lessons) {
    const detail='Cours · '+AC_LEVELS[lesson.level]+' · '+A.categories[lesson.category];
    add(lesson.title,'academy',detail,'leçon '+lesson.study.ref,()=>{
      if (ac && !ac.finished && (ac.mode==='exam' || ac.lesson?.id!==lesson.id) &&
          !confirmChoice('Ouvrir ce cours mettra fin à l’exercice en cours. Continuer ?')) return;
      navigate('academy');
      if(!ac || ac.finished || ac.mode==='exam' || ac.lesson?.id!==lesson.id) acStart(lesson.id);
      $('acTitle').focus?.({preventScroll:true});
    });
  }
  return entries;
}
function openFinder() {
  const entries=searchEntries();
  showGen('Rechercher',`<div class="finder">
    <label class="find-field">${sectionIcon('search')}<input type="search" autocomplete="off" id="findInput" maxlength="90" aria-label="Cours, activité ou réglage" placeholder="Cours, activité ou réglage"></label>
    <div role="status" id="findCount" class="small mut"></div></div><div id="findResults"></div>`);
  const input=$('findInput'), list=$('findResults');
  let results=[];
  function render() {
    results=findResults(entries,input.value);
    const n=results.length;
    $('findCount').textContent=!input.value.trim()?'Accès rapide':n===0?'Aucun résultat':n===1?'1 résultat':n+' résultats';
    list.innerHTML=results.map((x,i)=>`<button type="button" class="find-item" data-find="${i}">${sectionIcon(x.icon)}<span><b>${esc(x.label)}</b><small>${esc(x.detail)}</small></span>${sectionIcon('forward')}</button>`).join('')
      || '<p class="mut">Essaie « roque », « son » ou « finales ».</p><button class="text-action" type="button" data-clear>Effacer la recherche</button>';
    list.scrollTop=0;
  }
  function select(index) {
    const entry=results[index];
    if(!entry)return;
    closeGen();
    entry.run();
  }
  input.oninput=render;
  input.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Enter' && results.length){e.preventDefault();select(0);}
    if(e.key==='ArrowDown'){e.preventDefault();list.querySelector('button')?.focus();}
  };
  list.onclick=e=>{
    if(e.target.closest('[data-clear]')){input.value='';render();input.focus();return;}
    const b=e.target.closest('[data-find]');if(b)select(Number(b.dataset.find));
  };
  list.onkeydown=e=>{
    if(e.key!=='ArrowDown' && e.key!=='ArrowUp')return;
    const b=e.target.closest('button');if(!b)return;
    e.preventDefault();
    (e.key==='ArrowUp'? b.previousElementSibling||input : b.nextElementSibling||b).focus();
  };
  render();input.focus();
}
$('uiSearch').onclick=openFinder;
document.addEventListener('keydown',e=>{
  if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey||e.key?.toLowerCase()!=='k'||e.isComposing)return;
  if(document.querySelector('.modal:not(.hide)')||document.documentElement.classList.contains('board-expanded'))return;
  e.preventDefault();openFinder();
});

/* Les cinq activités ont les mêmes commandes de retour et de confort. */
// Même menu dans les cinq ateliers. Le retour et les préférences restent accessibles.
const workshopCopy={
 open:'Apprendre une ouverture',academy:'Suivre une leçon',puz:'Résoudre un problème',
 end:'Travailler une finale',ana:'Revoir une partie ou une position'
};
function showActivities(){
 const rows=activities.map(([id,label])=>{
  const selected=view===id;
  return '<button type="button" class="workshop-row" data-workshop="'+id+'"'+(selected?' aria-current="page"':'')+'>'+
   sectionIcon(id)+'<span><b>'+label+'</b><small>'+(selected?'Activité en cours':workshopCopy[id])+'</small></span>'+
   (selected?'<span class="current-tick" aria-hidden="true">✓</span>':sectionIcon('forward'))+'</button>';
 });
 showGen('Changer d’activité','<div class="workshop-picker">'+rows.join('')+
  '<button class="workshop-row" type="button" data-workshop="train">'+sectionIcon('train')+
  '<span><b>Tous les entraînements</b><small>Reprendre, choisir ou jouer</small></span>'+sectionIcon('forward')+'</button></div>');
 $('genB').onclick=e=>{
  const id=e.target.closest('button[data-workshop]')?.dataset.workshop;
  if(!id||!routes.has(id))return;
  closeGen();if(id!==view)navigate(id);
 };
}
function activeExercises(){
 const entries=[];
 const add=(icon,title,detail,run)=>entries.push({icon,title,detail,run});
 if(ac&&!ac.finished){
  const n=ac.mode==='exam'?ac.questions.length:ac.steps.length;
  const what=ac.mode==='exam'?'Examen · '+AC_LEVELS[ac.level]:ac.lesson.title;
  add('academy',what,ac.reflecting?'Question de départ':'Étape '+(ac.step+1)+' sur '+n,()=>navigate('academy'));
 }
 const session=ciSessionCurrent();
 if(session?.items.some(x=>x.result===null)){
  const r=C.coachSessionSummary(session);
  add('coach','Séance du coach','Position '+(r.finished+1)+' sur '+r.total,()=>dailyLaunch('coach'));
 }
 if(ana.vs)add('play','Partie contre Stockfish','Revenir à l’échiquier',playOrResume);
 return entries;
}
function renderResumable(){
 const box=$('trainResume'),list=activeExercises();
 if(typeof mobile!=='undefined'){
  const item=mobile.suggested();
  if(item&&!list.some(r=>r.icon===item.icon))list.push(item);
 }
 box.classList.toggle('hide',!list.length);
 box.innerHTML=list.map((r,i)=>'<button type="button" data-resume="'+i+'">'+sectionIcon(r.icon)+
  '<span><b>'+esc(r.title)+'</b><small>'+esc(r.detail)+'</small></span><strong>Reprendre</strong></button>').join('');
 box.onclick=e=>{
  const i=e.target.closest('[data-resume]')?.dataset.resume;
  if(i!==undefined)list[Number(i)]?.run();
 };
}
$('trainSearch').onclick=()=>openFinder();

function updateSoundControls(){
  document.querySelectorAll('[data-toggle-sound]').forEach(button=>{
    button.innerHTML=sectionIcon(PREF.sound?'audio':'mute')+'<span>Son</span>';
    button.setAttribute('aria-pressed',String(PREF.sound));
    button.setAttribute('aria-label','Son des pièces');
    button.title=PREF.sound?'Couper le son des pièces':'Activer le son des pièces';
  });
}
function toggleBoardSound(){
  const next=C.validPref({...PREF,sound:!PREF.sound});
  if (!store.set('pref',next)){toast('Réglage non enregistré');return;}
  PREF=next;quietBoard();updateSoundControls();
  if(PREF.sound)sfx('mv');
  toast(PREF.sound?'Son activé':'Son désactivé');
}
document.querySelectorAll('.section-nav').forEach(nav=>{
  const current=nav.closest('.view').id.slice(2);
  const links=activities.map(([id,label])=>
    `<button type="button" data-v="${id}" aria-controls="v-${id}" aria-current="${current===id?'page':'false'}">${sectionIcon(id)}${label}</button>`).join('');
  nav.innerHTML=`<button type="button" data-back-practice aria-controls="v-train" aria-label="Retour aux entraînements">${sectionIcon('back')}</button>
    <button type="button" data-workshops aria-label="Changer d’activité" aria-haspopup="dialog" aria-controls="mGen">Activités <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    <div class="activity-links">${links}</div>
    <button type="button" data-toggle-sound></button>
    <button type="button" aria-haspopup="dialog" aria-controls="mGen" data-settings-board aria-label="Réglages de l’échiquier">${sectionIcon('board')}<span>Échiquier</span></button>`;
  nav.querySelector('.activity-links').onclick=e=>{
    const button=e.target.closest('button[data-v]');if(!button)return;
    navigate(button.dataset.v);
    if(e.detail===0)$('v-'+view).querySelector('.activity-links [aria-current=page]').focus({preventScroll:true});
  };
  nav.querySelector('[data-workshops]').onclick=showActivities;
  nav.querySelector('[data-back-practice]').onclick=()=>navigate('train');
  nav.querySelector('[data-toggle-sound]').onclick=toggleBoardSound;
  nav.querySelector('[data-settings-board]').onclick=()=>openSettings('board');
});
updateSoundControls();
$('profileBoard').onclick=()=>openSettings('board');
$('profileReading').onclick=()=>openSettings('reading');
$('profileEdit').onclick=()=>openSettings('goals');
function renderQuickLesson(){
 const path=globalThis.CoachPath;
 if(!path)return;
 const focus=path.priority(C.playerGrades(S,games,userName(),25).rows)||({tac:'tactics',end:'end',open:'open'})[profile?.goal]||'';
 const elo=mainElo()||profile?.baseElo||1000;
 const link='jouer.html?mode=timer&niveau='+(elo<900?1:elo<1500?2:3)+(focus?'&theme='+focus:'');
 $('fiveHome').href=$('fivePractice').href=link;
 $('fiveFocus').textContent=focus?CoachAcademy.categories[focus]:'';
}
function renderProfileCard(){
  renderQuickLesson();
  renderSyncStatus();
  const user=String(profile?.user||'');
  $('profileName').translate=!user;$('profileName').textContent=user||'Mon entraînement';
  $('profileInitial').textContent=Array.from(user||'C')[0].toLocaleUpperCase('fr');
  $('profileTarget').textContent=(profile?.time||30)+' min par jour'+(profile?.target?' · Objectif '+profile.target+' Elo':'');
}
document.querySelectorAll('.subnav, .quick-grid').forEach(group => {
  group.addEventListener('click', e => {
    const b = e.target.closest('[data-route]');
    if (!b) return;
    if (b.dataset.route === currentRoute) { window.scrollTo(0,0); return; }
    if (group.classList.contains('subnav')) go(b.dataset.route);
    else navigate(b.dataset.route);
  });
});
document.querySelectorAll('.subnav').forEach(nav => {
  nav.querySelectorAll('button').forEach(button => {
    const id = button.dataset.route || button.dataset.v;
    button.insertAdjacentHTML('afterbegin',sectionIcon(id));
    const panes = [...document.querySelectorAll(`[data-pane="${id}"]`)];
    if (!panes.length) panes.push($('v-'+id));
    const targets = panes.map((pane,i) => {
      if (!pane.id) pane.id = 'pane-'+id.replace('/','-')+'-'+i;
      return pane.id;
    });
    button.setAttribute('aria-controls',targets.join(' '));
  });
});
document.querySelectorAll('.subnav, .section-nav, #weekDays, #tabs').forEach(nav => {
  nav.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const buttons = [...nav.querySelectorAll('button')].filter(b=>b.getClientRects().length), i = buttons.indexOf(e.target);
    if (i < 0) return;
    const target = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:buttons.length-1};
    if (nav.id === 'tabs') Object.assign(target, {ArrowUp:i-1, ArrowDown:i+1});
    if (!Object.hasOwn(target,e.key)) return;
    e.preventDefault();
    buttons[(target[e.key]+buttons.length)%buttons.length].focus();
  });
});
$('homeProgress').onclick=()=>navigate('progress');
$('homeTrain').onclick=()=>navigate('train');
$('homeDuel').onclick=()=>navigate('progress/goals');
$('v-train').addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(b)navigate(b.dataset.v);});
function playOrResume() {
  navigate('ana');
  if (!ana.vs) $('anaVs').click();
  else if (ana.vs.paused) vsResume();
}
$('portalPlay').onclick = $('quickPlay').onclick = playOrResume;
$('homePlay').onclick=playOrResume;
$('homeAnalyse').onclick=()=>{
 navigate('ana');
 if(ana.vs){toast('Une partie est en cours. Termine-la pour analyser une autre partie.');return;}
 if(myGames(true).length)$('anaGames').click();
 else chooseAnalysisSource();
};
$('accountSettings').onclick=()=>openSettings();
$('progressPlan').onclick=()=>navigate('home/week');
document.querySelectorAll('[data-shortcut]').forEach(button=>{
  button.addEventListener('click',()=>navigate(button.dataset.shortcut));
});
let ownFullscreen=false,expandedButton=null;
function resetBoardSize(){
 const button=expandedButton;
 expandedButton=null;
 document.documentElement.classList.remove('board-expanded');
 if(button){
  button.setAttribute('aria-pressed','false');
  button.setAttribute('aria-label','Mode concentration');
  button.querySelector('.board-size-label').textContent='Concentration';
 }
 if(ownFullscreen&&document.fullscreenElement===document.documentElement)document.exitFullscreen?.().catch(()=>{});
 ownFullscreen=false;
}
function closeConcentration(){
 const button=expandedButton;
 resetBoardSize();
 if(button&&button.offsetWidth){
  button.focus({preventScroll:true});
  button.closest('.board-toolbar').scrollIntoView({block:'start'});
 }
}
document.addEventListener('fullscreenchange',()=>{if(ownFullscreen&&!document.fullscreenElement)closeConcentration();});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&expandedButton&&!document.querySelector('.modal:not(.hide)')){
  e.preventDefault();closeConcentration();
 }
});
// Si une question sans échiquier remplace la position, rétablir les menus.
if(typeof MutationObserver!=='undefined'){
 const boardVisibility=new MutationObserver(()=>{
  if(expandedButton&&!expandedButton.offsetWidth)resetBoardSize();
 });
 document.querySelectorAll('.board-size-toggle').forEach(button=>{
  for(let parent=button.parentElement;parent&&parent!==$('mainContent');parent=parent.parentElement)
   boardVisibility.observe(parent,{attributes:true,attributeFilter:['class','hidden']});
 });
}
document.querySelectorAll('.board-size-toggle').forEach(b=>{
 b.querySelector('.board-size-label').textContent='Concentration';
 b.setAttribute('aria-label','Mode concentration');
 b.addEventListener('click',()=>{
  if(expandedButton)return closeConcentration();
  expandedButton=b;
  document.documentElement.classList.add('board-expanded');
  b.setAttribute('aria-pressed','true');b.setAttribute('aria-label','Quitter le mode concentration');
  b.querySelector('.board-size-label').textContent='Quitter';
  if(document.fullscreenEnabled&&!document.fullscreenElement&&document.documentElement.requestFullscreen){
   document.documentElement.requestFullscreen().then(()=>{ownFullscreen=true;if(!expandedButton)resetBoardSize();}).catch(()=>{});
  }
  b.closest('.board-toolbar').scrollIntoView({block:'start'});
 });
});

addEventListener('hashchange',()=>{
  const route=location.hash.slice(1);
  if (route === currentRoute || !routes.has(route)) return;
  if (!$('mGen').classList.contains('hide')) closeGen();
  go(route,true);
  if ($('mOnb').classList.contains('hide')) focusView(view);
});
$('skipContent').onclick=e=>{e.preventDefault();$('mainContent').focus?.();};
function connectionStatus(){$('connectionStatus').classList.toggle('hide',navigator.onLine!==false);}
addEventListener('online',connectionStatus);addEventListener('offline',connectionStatus);connectionStatus();
let installEvent=null;
function installedMode(){return !!(window.matchMedia?.('(display-mode: standalone)').matches||navigator.standalone);}
function updateInstall(){
 const b=$('setInstall'),msg=$('installMsg');if(!b||!msg)return;
 b.classList.toggle('hide',!installEvent||installedMode());
 msg.textContent=installedMode()?'Application ouverte en mode installé.':installEvent?'Installation disponible sur cet appareil.':'Si ton navigateur le permet, ouvre son menu puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».';
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;updateInstall();});
addEventListener('appinstalled',()=>{installEvent=null;updateInstall();toast('Application installée');});

/* ---------- Accueil ---------- */
const ICO = { open: '<svg class="t-ico" viewBox="0 0 40 40"><use href="#p-wb"/></svg>', puz: '<svg class="t-ico" viewBox="0 0 40 40"><use href="#p-bn"/></svg>', end: '<svg class="t-ico" viewBox="0 0 40 40"><use href="#p-wk"/></svg>', ana: '<svg class="t-ico" viewBox="0 0 40 40"><use href="#p-bq"/></svg>' };
let rewardPeriod='day',badgeLimit=8;
const BADGE_RARITIES={common:'Commun',rare:'Rare',epic:'Épique',legendary:'Légendaire'};
function renderAchievementCollection(){
 const R=C.achievementSummary(S),filter=$('badgeFilter').value||'all',shown=R.badges.filter(b=>filter==='all'||filter==='earned'&&b.earned||filter==='locked'&&!b.earned||filter===b.rarity);
 $('badgeCount').textContent=R.earned+' / '+R.badges.length;
 $('rewardBadges').innerHTML=shown.slice(0,badgeLimit).map(b=>`<article class="reward-badge badge-${b.rarity} ${b.earned?'earned':''}"><span aria-hidden="true">${b.icon}</span><b>${esc(b.label)}</b><span class="badge-rarity">${BADGE_RARITIES[b.rarity]}</span><small>${b.earned?'Obtenu ✓':Math.min(b.n,b.target)+' / '+b.target}</small><small class="badge-condition">${esc(b.condition)}</small></article>`).join('')||'<p class="small mut">Aucun badge dans cette catégorie pour le moment.</p>';
 $('badgeMore').classList.toggle('hide',shown.length<=badgeLimit);
}
$('badgeFilter').onchange=()=>{badgeLimit=8;renderAchievementCollection();};
$('badgeMore').onclick=()=>{badgeLimit+=12;renderAchievementCollection();};
function duelLabel(date){
 return new Date(date+'T12:00:00Z').toLocaleDateString(globalThis.CoachLang?.locale||'fr-FR',{day:'numeric',month:'long',timeZone:'Europe/Paris'});
}
function duelMessage(d){
 const status=S.duels[d.date];
 const result=status==='clean'?'Résolu sans aide. ':status==='guided'?'Résolu avec aide. ':'';
 // Pas d’adresse, de pseudo, de code d’invitation, ni de paramètres de connexion dans le texte.
 return 'Chess Coach · Défi du '+duelLabel(d.date)+' · '+result+'À toi de jouer avant minuit (Paris) ! '+new URL('./#progress/goals',location.href).href;
}
function renderChallenge(){
 const d=C.dailyChallenge(PUZ);if(!d)return;
 const status=S.duels[d.date],done=status==='clean'||status==='guided';
 const solo=Object.values(S.duels).filter(x=>x==='clean').length;
 const goal=solo<3?3:7;
 $('duelDate').textContent=duelLabel(d.date);
 $('duelQuick').textContent=done?'Résolu ✓':status==='assisted'?'Réessayer →':'Jouer →';
 $('duelGoal').textContent=done?(status==='clean'?'Bravo, tu as trouvé la suite sans aide !':'Défi résolu avec aide. Rejoue-le pour retenir l’idée.'):
  'Même position pour tous. Trouve '+Math.ceil(d.moves.length/2)+' coups avec les '+(d.fen.split(' ')[1]==='w'?'Blancs':'Noirs')+'.';
 $('duelProgress').textContent=solo>=7?'Badge « Sept sans faute » obtenu.':solo+' / '+goal+' défis sans aide pour le badge « '+(goal===3?'Œil tactique':'Sept sans faute')+' ».';
 $('duelPlay').textContent=done?'Rejouer':status==='assisted'?'Réessayer':'Jouer le défi';
 $('duelCopy').textContent=done?'Copier mon résultat':'Copier l’invitation';
 $('duelNotice').textContent='';
}
$('duelCopy').onclick=async()=>{
 const message=duelMessage(C.dailyChallenge(PUZ)),notice=$('duelNotice');
 try{await navigator.clipboard.writeText(message);notice.textContent='Texte copié. Tu peux le coller dans le message de ton choix.';}
 catch{notice.textContent=message;}
};
function openChallenge(){
 const d=C.dailyChallenge(PUZ);
 if(!d||!C.legalLine(Chess,d.fen,d.moves,true))return toast('Défi indisponible pour le moment.');
 const c=new Chess(d.fen),side=c.turn(),size=Math.ceil(d.moves.length/2);
 const replay=['clean','guided'].includes(S.duels[d.date]);
 let ply=0,ended=false,locked=false,storageOK=true;
 showGen('Défi du '+duelLabel(d.date),
  '<div class="why-view"><p id="duelStep"></p><div class="why-position"><div id="duelBoard"></div></div>'+
  '<p id="duelFeedback" class="small" role="status"></p><div class="ci-actions">'+
  '<button class="btn sm sec" id="duelHint">Un indice</button><button class="btn sm sec" id="duelExplain">Voir la solution</button>'+
  '<button class="btn sm hide" id="duelDone">Terminer</button></div></div>');
 const node=$('duelBoard'),copy=$('duelFeedback'),step=$('duelStep');
 const active=()=>node.isConnected&&!$('mGen').classList.contains('hide');
 const board=new Board(node,{canMove:()=>active()&&!locked&&!ended&&c.turn()===side,color:()=>side,onMove:play});
 allBoards.delete(board);board.flip(side);board.setChess(new Chess(d.fen));
 const total=()=>{step.textContent=(side==='w'?'Blancs':'Noirs')+' · Coup '+(1+ply/2)+' sur '+size;};
 total();
 copy.textContent=replay?'Rejeu libre. Ton premier résultat est conservé.':S.duels[d.date]==='assisted'?'Tu peux terminer le défi avec aide.':'Trouve la suite de référence. Un indice ou un nouvel essai compte comme une aide.';
 function record(event){
  if(replay||!storageOK)return null;
  const before=S.duels,activity=S.dailyActivity,result=C.recordChallenge(S,d.date,event);
  if(!result)return null;
  if(!(event==='solve'?saveAchievements():save())){
   S.duels=before;S.dailyActivity=activity;storageOK=false;return null;
  }
  return result;
 }
 function finish(m){
  ended=true;
  const result=record('solve');
  const lead=G.describe(beforeMove,m,'exercise')?.lead;
  step.textContent='Défi résolu · '+d.source;
  copy.textContent=(replay?'Rejeu terminé.':result==='clean'?'Bravo, sans aide !':result==='guided'?'Bien joué, avec aide !':storageOK?'La journée a changé. Résultat hors classement.':'Résultat non enregistré sur cet appareil.')+' '+(lead||'');
  $('duelHint').classList.add('hide');$('duelExplain').textContent='Comprendre la suite';$('duelDone').classList.remove('hide');
  renderRewards();renderWeeklyCoach();
 }
 let beforeMove=d.fen;
 async function play(mv){
  if(locked||ended||!active()||c.turn()!==side)return;
  beforeMove=c.fen();
  const m=c.move(mv);if(!m)return;
  if(m.from+m.to+(m.promotion||'')!==d.moves[ply]&&!c.in_checkmate()){
   c.undo();record('assist');
   board.setChess(new Chess(beforeMove));
   copy.textContent=C.frenchSan(m.san)+' est légal. La suite du défi commence ici par un autre coup. Essaie encore.';
   return;
  }
  locked=true;ply++;
  board.setChess(new Chess(c.fen()),m,c.in_checkmate()?'mate':'solution');
  if(c.in_checkmate()||ply>=d.moves.length)return finish(m);
  copy.textContent='Bien vu ! Observe la réponse.';
  await sleep(500);
  if(!active()||ended)return;
  const reply=c.move(uciObj(d.moves[ply++]));if(!reply)return;
  board.setChess(new Chess(c.fen()),reply);locked=false;total();
  copy.textContent='Après '+C.frenchSan(reply.san)+', que joues-tu ?';
 }
 $('duelHint').onclick=()=>{
  if(ended||locked)return;
  record('assist');board.sel=d.moves[ply].slice(0,2);board.render();
  copy.textContent='Regarde les coups de la pièce en '+board.sel+'.';
 };
 $('duelExplain').onclick=()=>{
  if(!ended)record('assist');
  ended=true;
  const line=G.series(d.fen,d.moves,'exercise');
  if(line.length)openMoveGuide(line,0,side);
 };
 $('duelDone').onclick=closeGen;
}
function renderRewards(){
 renderChallenge();
 const R=C.rewardSummary(S),quests=R[rewardPeriod],A=C.achievementSummary(S),m=A.missions[rewardPeriod];
 $('rewardLevel').textContent='Niveau '+R.level;
 $('rewardXP').textContent=R.total+' XP au total';
 $('rewardNext').textContent=(100-R.progress)+' XP avant le niveau '+(R.level+1);
 $('rewardBar').style.width=R.progress+'%';
 $('rewardBarTrack').setAttribute('aria-valuenow',R.progress);
 $('rewardDay').setAttribute('aria-pressed',String(rewardPeriod==='day'));
 $('rewardWeek').setAttribute('aria-pressed',String(rewardPeriod==='week'));
 $('rewardQuests').innerHTML=quests.map(q=>`<button class="reward-quest" data-v="${q.view}"><span>${esc(q.label)}</span><b>${Math.min(q.n,q.target)} / ${q.target}${q.n>=q.target?' ✓':''}</b><span class="bar" aria-hidden="true"><i style="width:${Math.min(100,q.n/q.target*100)}%"></i></span></button>`).join('');
 $('rankName').textContent=A.rank.name;
 $('rankIcon').textContent=A.rank.icon;
 $('rankNext').textContent=A.rank.next?A.rank.next.xp+' XP avant le rang '+A.rank.next.name+' (niveau '+A.rank.next.level+')':'Rang maximum atteint !';
 $('rewardMission').innerHTML=`<div class="collection-head"><b>${rewardPeriod==='day'?'Mission du jour':'Mission de la semaine'}</b><strong>${Math.min(m.n,m.target)} / ${m.target}</strong></div><p>${m.claimed?'✓ Distinction obtenue pour cette période.':m.n>=m.target?'Mission remplie · distinction à enregistrer lors de la prochaine sauvegarde.':'Complète '+m.target+' des 4 objectifs ci-dessus.'}</p><div class="bar" role="progressbar" aria-label="Progression de la mission" aria-valuenow="${Math.min(m.n,m.target)}" aria-valuemin="0" aria-valuemax="${m.target}"><i style="width:${Math.min(100,m.n/m.target*100)}%"></i></div><p class="small mut">${m.stamps} distinction${m.stamps===1?'':'s'} ${rewardPeriod==='day'?'quotidienne(s)':'hebdomadaire(s)'} obtenue(s) au total.</p>`;
 renderAchievementCollection();
}
$('duelPlay').onclick=openChallenge;
$('rewardDay').onclick=()=>{rewardPeriod='day';renderRewards();};
$('rewardWeek').onclick=()=>{rewardPeriod='week';renderRewards();};
$('rewardQuests').addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(b)go(b.dataset.v);});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(view==='home'||view==='progress'))renderHome();});
window.addEventListener?.('coachlanguagechange',()=>{
  $('hDate').textContent=new Date().toLocaleDateString(globalThis.CoachLang.locale,{weekday:'long',day:'numeric',month:'long'});
  if(view==='progress')renderPersonalStats();
});
function renderHome() {
  if (dashboardDay !== todayKey()) weekSelection='';
  dashboardDay = todayKey();
  renderRewards();renderTrophies();renderAcademyHome();renderTrainingHome();renderWeeklyCoach();renderPersonalStats();
  renderProfileCard();
  const d = new Date();
  $('hDate').textContent = d.toLocaleDateString(globalThis.CoachLang?.locale||'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  $('hHello').textContent = 'Bonjour' + (profile?.user ? ' ' + profile.user : '') + ' !';
  const gl = GOALS.find(g => g[0] === profile?.goal);
  $('hGoal').textContent = (gl ? gl[1] : 'Progresser') + ' · ' + (profile?.time || 30) + ' min par jour';
  const r = ratings();
  renderHomeCoach(r);
  $('sElo').textContent = r.main ? r.all[r.main].elo : '—';
  $('sEloL').textContent = r.main ? 'Elo ' + CAT[r.main] : 'Elo Chess.com';
  $('sPz').textContent = Math.round(S.pzElo);
  const streak = C.streak(S);
  $('sStreak').textContent = streak;
  $('miniElo').textContent=Math.round(S.pzElo);
  $('miniStreak').textContent=streak;
  $('miniDays').textContent=streak===1?'Jour de suite':'Jours de suite';
  $('quickPlay').querySelector('span').textContent=ana.vs?'Reprendre':'Jouer';
  $('quickElo').textContent=Math.round(S.pzElo);$('quickLessons').textContent=acPassed()+' / '+A.lessons.length;
  $('quickStreak').textContent=streak;
  const P = plan(), T = today();
  $('coachReason').textContent=P.reason; $('reviewCount').textContent=P.due ? P.due+' problème(s) à revoir' : 'Révisions à jour';
  const insight=C.coachInsights(S), phaseNames={op:'ouvertures',mid:'milieu de partie',end:'finales'};
  $('coachEvidence').textContent=insight.games?('Sur '+insight.games+' parties analysées récemment : '+insight.n+' coups évalués, indice moyen '+insight.quality+'/100. '+(insight.priority?'Priorité : '+phaseNames[insight.priority]+'.':'Pas de faiblesse majeure établie sur les phases suffisamment documentées.')):'Analyse une partie pour obtenir un diagnostic plus précis.';
  renderCoachHabits();
  const targeted=C.personalQueue(S,insight.priority||'all'),allPersonal=C.personalQueue(S);
  const targetPhase=targeted.items.length?(insight.priority||'all'):'all';
  const count=targeted.items.length||allPersonal.items.length;
  $('coachAction').textContent=count?'Corriger mes erreurs ('+count+')':insight.priority?'Travailler : '+phaseNames[insight.priority]:insight.theme?'Travailler : '+thName(insight.theme):'Analyser mes parties';
  $('coachAction').onclick=()=>{if(count)openPersonal(targetPhase);else if(insight.priority==='op')go('open');else if(insight.priority==='end')go('end');else if(insight.priority==='mid'||insight.theme){pz.src='base';pz.th=insight.theme||'weak';pz.p=null;go('puz');}else{go('ana');$('anaGames').click();}};
  const pending=myGames().filter(g=>!S.reviewed[g.id]).length;
  $('coachPersonal').textContent=allPersonal.items.length?allPersonal.counts.new+' nouvelle(s) position(s) · '+allPersonal.counts.due+' à réviser':pending?pending+' partie(s) personnelle(s) non analysée(s).':S.mine.length?'Aucune correction échue pour le moment.':'Analyse tes parties pour créer tes corrections.';
  $('coachAnalyse').textContent=pending?'Analyser mes parties ('+pending+')':'Voir mes parties';
  $('coachAnalyse').onclick=()=>{if(pending){go('puz');$('pzGen').click();}else{go('ana');$('anaGames').click();}};
  $('coachTarget').textContent=profile?.target&&mainElo()?Math.max(0,profile.target-mainElo())+' points Elo avant ton objectif':'Définis un objectif Elo dans tes réglages.';
  const items = [
    ['open', 'Ouvertures', `Mon ouverture · ~${P.min[0]} min`, T.ln, P.ln, 't1'],
    ['puz', 'Problèmes', `${P.pz} problèmes à ton niveau · ~${P.min[1]} min`, T.pz, P.pz, 't2'],
    ['end', 'Finales', `${P.eg} finale${P.eg > 1 ? 's' : ''} contre Stockfish · ~${P.min[2]} min`, T.eg, P.eg, 't3'],
    ['ana', 'Analyse', `Revoir ${P.an} partie${P.an > 1 ? 's' : ''} avec le moteur · ~${P.min[3]} min`, T.an, P.an, 't4']
  ];
  let done = 0; items.forEach(i => done += Math.min(1, i[3] / i[4]));
  const pct = Math.round(done / 4 * 100);
  $('hPlanPct').textContent = pct + ' %'; $('hPlanBar').style.width = pct + '%';$('hPlanTrack').setAttribute('aria-valuenow',String(pct));
  const next=items.find(i=>i[3]<i[4]);
  $('homeStart').textContent=next?'Commencer : '+next[1]:'Revoir mes entraînements';
  $('homeStart').onclick=()=>navigate(next?next[0]:'progress');
  $('tiles').innerHTML = items.map(i => `<button class="tile ${i[5]}" data-v="${i[0]}">${ICO[i[0]]}<h3>${i[1]}</h3><p>${i[2]}</p><div class="prog">${Math.min(i[3], i[4])} / ${i[4]}${i[3] >= i[4] ? ' · fait ✓' : ''}</div><div class="bar"><i style="width:${Math.min(100, i[3] / i[4] * 100)}%"></i></div></button>`).join('');
  // Parties
  const mg = myGames();
  if (!mg.length) {
    $('insGames').innerHTML = `<h3>Parties Chess.com</h3><p class="small">Importe tes parties pour suivre tes résultats et travailler tes erreurs avec le coach.</p><button class="btn sm" id="impBtn">Importer mes parties</button>`;
  } else {
    const res = { W: 0, D: 0, L: 0 }, col = { w: { n: 0, s: 0 }, b: { n: 0, s: 0 } };
    mg.forEach(g => { const r = myRes(g); res[r]++; const c = col[myColor(g)]; c.n++; c.s += r === 'W' ? 1 : r === 'D' ? .5 : 0; });
    const rv = mg.filter(g=>S.reviewed[g.id]).length;
    const cats = Object.entries(r.all).map(([k, v]) => `<div class="kv"><span>${CAT[k]}</span><b> ${esc(v.elo)} <span class="mut tiny">(${v.n} parties)</span></b></div>`).join('');
    $('insGames').innerHTML = `<h3>Parties Chess.com · ${mg.length}</h3>
      <div class="hbar"><span>Victoires</span><div class="bar"><i style="width:${res.W / mg.length * 100}%;background:var(--ok)"></i></div><b>${res.W}</b></div>
      <div class="hbar"><span>Nulles</span><div class="bar"><i style="width:${res.D / mg.length * 100}%;background:#7a8790"></i></div><b>${res.D}</b></div>
      <div class="hbar"><span>Défaites</span><div class="bar"><i style="width:${res.L / mg.length * 100}%;background:var(--acc)"></i></div><b>${res.L}</b></div>
      <div class="kv"><span>Score avec les blancs</span><b>${col.w.n ? Math.round(col.w.s / col.w.n * 100) : 0} %</b></div>
      <div class="kv"><span>Score avec les noirs</span><b>${col.b.n ? Math.round(col.b.s / col.b.n * 100) : 0} %</b></div>
      ${cats}
      <div class="kv"><span>Parties analysées par Stockfish</span><b>${rv}</b></div>
      <div class="game-actions">${ana.vs?'':'<button class="btn sm" id="reviewImported">Revoir mes parties</button>'}<button class="btn sm sec" id="impBtn">Actualiser</button></div>`;
  }
  $('impBtn').onclick = () => profile?.user ? homeSync(false) : openOnb(2);
  if (mg.length && !ana.vs) $('reviewImported').onclick = () => { navigate('ana'); $('anaGames').click(); };
  renderSyncStatus();
  // Ouvertures jouées
  const ops = {}; mg.forEach(g => { const k = g.on ? g.on.split(' ').slice(0, 4).join(' ') : g.eco; if (!k) return; const c = myColor(g); const key = (c === 'w' ? 'Blancs · ' : 'Noirs · ') + k; ops[key] = ops[key] || { n: 0, s: 0 }; ops[key].n++; const r2 = myRes(g); ops[key].s += r2 === 'W' ? 1 : r2 === 'D' ? .5 : 0; });
  const ol = Object.entries(ops).sort((a, b) => b[1].n - a[1].n).slice(0, 6);
  renderWeak(); renderProg(); renderDiagnostic();
  $('insOpen').classList.toggle('hide', !ol.length);
  $('insOpen').innerHTML = `<h3>Tes ouvertures les plus jouées</h3>` + (ol.length ? ol.map(([k, v]) => { const p = Math.round(v.s / v.n * 100); return `<div class="hbar" style="grid-template-columns:minmax(0,1fr) 5em 3.2em"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(k)}</span><div class="bar"><i style="width:${p}%;background:${p >= 55 ? 'var(--ok)' : p < 40 ? 'var(--acc)' : 'var(--pri)'}"></i></div><b>${p} %</b></div><div class="tiny mut" style="margin:-4px 0 6px">${v.n} parties</div>`; }).join('') : '<p class="small mut" style="margin:0">Apparaîtront ici après l\'import (nom, nombre de parties et score).</p>');
}
setTimeout(() => homeRO.observe($('insProg')), 0);
$('reviewCount').onclick=()=>{pz.src='base';pz.th='review';pz.p=null;go('puz');};
$('tiles').addEventListener('click', e => { const b = e.target.closest('.tile'); if (b) navigate(b.dataset.v); });

/* Répertoire personnel : tes coups les plus joués, vérifiés par Stockfish */
const fkey = f => f.split(' ').slice(0, 4).join(' ');
function mergeMyRep() { for (const k of ['w', 'be4', 'bd4']) { if (S.myRep && S.myRep[k] && S.myRep[k].lines.length) REP['my_' + k] = S.myRep[k]; else delete REP['my_' + k]; } }
async function buildMyRep(onP) {
  const out = {};
  const parts = [['w', g => myColor(g) === 'w', 'w'], ['be4', g => myColor(g) === 'b' && g.m[0] === 'e4', 'b'], ['bd4', g => myColor(g) === 'b' && g.m[0] === 'd4', 'b']];
  let step = 0;
  for (const [k, filt, side] of parts) {
    const gs = myGames().filter(filt); step++;
    if (gs.length < 4) continue;
    const tree = {};
    for (const g of gs) {
      const c = new Chess();
      for (let i = 0; i < Math.min(g.m.length, 18); i++) {
        const f = fkey(c.fen()), nd = tree[f] = tree[f] || { n: 0, mv: {}, nm: {} };
        nd.n++; if (g.on) { const nm = g.on.split(' ').slice(0, 5).join(' '); nd.nm[nm] = (nd.nm[nm] || 0) + 1; }
        const m = c.move(g.m[i]); if (!m) break; nd.mv[m.san] = (nd.mv[m.san] || 0) + 1;
      }
    }
    const lines = [], fixes = []; let checked = 0,verified=true;
    const topName = f => { const nm = tree[f] ? tree[f].nm : {}; return Object.keys(nm).sort((a, b) => nm[b] - nm[a])[0]; };
    const emit = (sans, f) => { if (sans.length >= 4 && lines.length < 18) lines.push([topName(f) || 'Ligne ' + (lines.length + 1), sans.join(' ')]); };
    const walk = async (c, sans, depth) => {
      if (lines.length >= 18) return;
      const f = fkey(c.fen()), nd = tree[f];
      if (!nd || nd.n < 2 || depth >= 18) return emit(sans, f);
      const mv = Object.keys(nd.mv).sort((a, b) => nd.mv[b] - nd.mv[a]);
      if (c.turn() === side) {
        const san = mv[0]; if (!san || nd.mv[san] < 2) return emit(sans, f);
        checked++; onP && onP(`${k === 'w' ? 'Blancs' : k === 'be4' ? 'Noirs contre 1.e4' : 'Noirs contre 1.d4'} · ${checked} coups vérifiés`, (step - 1 + Math.min(.95, checked / 30)) / 3);
        let fix = null;
        if (eng.ok) {
          const r = await eng.run(c.fen(), { depth: 13, key: 'rep' });
          if (r && r.lines[0]) {
            const tc = new Chess(c.fen()); const pm = tc.move(san);
            const ra = await eng.run(tc.fen(), { depth: 12, key: 'rep' });
            if (ra && ra.lines[0]) {
              const sg = side === 'w' ? 1 : -1, best = scoreNum(r.lines[0].s) * sg, after = scoreNum(ra.lines[0].s) * sg;
              const bm = new Chess(c.fen()).move(uciObj(r.best));
              if (bm && pm && bm.san !== pm.san && best - after >= 80) fix = { fen: c.fen(), mv: Math.floor(sans.length / 2) + 1, side, played: pm.san, best: bm.san, loss: best - after, pv: r.lines[0].pv };
            }else verified=false;
          }else verified=false;
        }else verified=false;
        if (fix) {
          fixes.push(fix);
          const cc = new Chess(c.fen()), ext = [];
          for (const u of fix.pv.slice(0, 5)) { const m = cc.move(uciObj(u)); if (!m) break; ext.push(m.san); }
          return emit(sans.concat(ext), f);
        }
        c.move(san); await walk(c, sans.concat(san), depth + 1); c.undo(); return;
      }
      const tot = nd.n, rep = mv.filter(s => nd.mv[s] >= Math.max(2, tot * .15)).slice(0, 3);
      if (!rep.length) return emit(sans, f);
      for (const s of rep) { c.move(s); await walk(c, sans.concat(s), depth + 1); c.undo(); }
    };
    await walk(new Chess(), [], 0);
    const seen = new Set(); const uniq = lines.filter(l => !seen.has(l[1]) && seen.add(l[1]));
    if (uniq.length) out[k] = { name: 'Mon répertoire — ' + (k === 'w' ? 'Blancs' : k === 'be4' ? 'contre 1.e4' : 'contre 1.d4'), side, lines: uniq, fixes, verified, mine: 1, n: gs.length };
  }
  return out;
}

/* ---------- Bilan des faiblesses & progression ---------- */
function weakItems() {
  const mg = myGames(), out = [];
  const ph = S.phase, PH = { op: "l'ouverture", mid: 'le milieu de partie', end: 'la finale' };
  if (ph && ph.op.n + ph.mid.n + ph.end.n >= 30) {
    const rate = k => ph[k].n >= 8 ? ph[k].e / ph[k].n : -1;
    const worst = ['op', 'mid', 'end'].sort((a, b) => rate(b) - rate(a))[0];
    if (rate(worst) > 0) out.push({ t: `Tes erreurs arrivent surtout dans ${PH[worst]}`, d: `${Math.round(rate(worst) * 100)} erreurs pour 100 coups, d'après ${Object.keys(S.reviewed).length} parties analysées.`, a: worst === 'op' ? 'open' : worst === 'end' ? 'end' : 'puz', l: worst === 'op' ? 'Réviser mes ouvertures' : worst === 'end' ? 'Travailler les finales' : 'Faire des problèmes' });
  } else if (mg.length) out.push({ t: 'Fais analyser tes parties', d: 'Stockfish repère à quel moment de la partie tu fais tes erreurs.', a: 'gen', l: 'Analyser mes parties' });
  const losses = mg.filter(g => myRes(g) === 'L');
  if (losses.length >= 5) {
    const ot = losses.filter(g => /on time|au temps|temps/i.test(g.term || '')).length;
    const p = Math.round(ot / losses.length * 100);
    if (p >= 12) out.push({ t: `${p} % de tes défaites sont au temps`, d: 'Joue plus vite les coups que tu connais : un répertoire bien révisé fait gagner de précieuses minutes.', a: 'open', l: 'Réviser mes ouvertures' });
  }
  const crit = mg.filter(g => { const base = +String(g.tc).split('+')[0]; const ck = g.ck && g.ck[myColor(g) === 'w' ? 0 : 1]; return base > 0 && ck != null && ck < base * .1; }).length;
  if (mg.length >= 10 && crit / mg.length >= .25) out.push({ t: `Tu finis ${Math.round(crit / mg.length * 100)} % de tes parties en zeitnot`, d: "Il te reste moins de 10 % de ton temps à la fin. Entraîne-toi à reconnaître vite les motifs tactiques.", a: 'puz', l: 'Problèmes rapides' });
  const ops = {}; mg.forEach(g => { const k = (myColor(g) === 'w' ? 'Blancs · ' : 'Noirs · ') + (g.on ? g.on.split(' ').slice(0, 4).join(' ') : g.eco); const r = myRes(g); const o = ops[k] = ops[k] || { n: 0, s: 0 }; o.n++; o.s += r === 'W' ? 1 : r === 'D' ? .5 : 0; });
  const bad = Object.entries(ops).filter(([k, v]) => v.n >= 5 && v.s / v.n < .45).sort((a, b) => a[1].s / a[1].n - b[1].s / b[1].n)[0];
  if (bad) out.push({ t: `Ouverture à revoir : ${bad[0]}`, d: `Seulement ${Math.round(bad[1].s / bad[1].n * 100)} % de score sur ${bad[1].n} parties.`, a: 'open', l: 'Voir mon répertoire' });
  const wt = weakThemes()[0];
  if (wt) { const x = S.th[wt]; out.push({ t: `Thème tactique le plus difficile : ${thName(wt)}`, d: `${Math.round(x.ok / x.n * 100)} % de réussite sur ${x.n} problèmes.`, a: 'weak', l: 'Travailler ce thème' }); }
  const col = { w: { n: 0, s: 0 }, b: { n: 0, s: 0 } }; mg.forEach(g => { const c = col[myColor(g)], r = myRes(g); c.n++; c.s += r === 'W' ? 1 : r === 'D' ? .5 : 0; });
  if (col.w.n >= 8 && col.b.n >= 8) { const pw = col.w.s / col.w.n * 100, pb = col.b.s / col.b.n * 100; if (Math.abs(pw - pb) >= 15) { const weakC = pw < pb ? 'blancs' : 'noirs'; out.push({ t: `Tu es moins à l'aise avec les ${weakC}`, d: `${Math.round(Math.min(pw, pb))} % de score contre ${Math.round(Math.max(pw, pb))} % avec les ${pw < pb ? 'noirs' : 'blancs'}.`, a: 'open', l: 'Réviser ces ouvertures' }); } }
  return out.slice(0, 4);
}
function renderDiagnostic(){
  const insight=C.coachInsights(S),phases=insight.games?insight.phases:S.phase||{},stats=[['op','Ouvertures'],['mid','Milieu de partie'],['end','Finales']];
  const rows=stats.map(([k,label])=>{const x=phases[k],count=C.personalQueue(S,k).items.length;
    return '<div class="diagnostic-row"><div><b>'+label+'</b><div class="tiny mut">'+(x?.n>=12?Math.round(100*x.e/x.n)+' % d’erreurs majeures · '+x.e+'/'+x.n+' coups':(x?.n||0)+' coups · données insuffisantes')+'</div></div>'+(count?'<button class="btn sm sec" data-personal="'+k+'">'+count+' à travailler</button>':'')+'</div>';});
  const trend=C.coachTrend(S);
  const trendText=trend?'Erreurs majeures : '+trend.previous.rate.toFixed(1)+' % sur '+trend.previous.games+' analyses antérieures → '+trend.current.rate.toFixed(1)+' % sur '+trend.current.games+' analyses récentes. Écart '+(trend.delta>0?'+':'')+trend.delta+' points. Comparaison indicative, parties de difficulté variable.':'Comparaison disponible après au moins 3 analyses et 30 coups évalués dans chacun des deux groupes.';
  const a=(S.attempts||[]).filter(x=>x.at>=Date.now()-7*864e5),ok=a.filter(x=>x.kind==='clean').length;
  const hasEvidence = insight.games || a.length || stats.some(([k])=>phases[k]?.n) || C.personalQueue(S).items.length;
  $('insDiagnostic').classList.toggle('hide', !hasEvidence);
  $('insDiagnostic').innerHTML='<h3>Bilan des compétences</h3><div class="small mut">'+(insight.games?'Dernières '+insight.games+' analyses personnelles · erreurs majeures selon l’indice pédagogique.':'Historique antérieur · analyse de nouvelles parties pour actualiser le diagnostic.')+'</div>'+rows.join('')+'<p class="small mut">'+esc(trendText)+'</p><div class="kv"><span>Tactique · 7 jours</span><b>'+(a.length?Math.round(100*ok/a.length)+' % sans aide · '+a.length+' tentatives':'Pas encore de données')+'</b></div>';
  $('insDiagnostic').onclick=e=>{const b=e.target.closest('[data-personal]');if(b)openPersonal(b.dataset.personal);};
}
function renderWeak() {
  const it = weakItems();
  $('insWeak').classList.toggle('hide', !it.length);
  $('insWeak').innerHTML = '<h3>Tes points faibles</h3>' + (it.length ? it.map((x, i) => `<div class="weak"><b>${esc(x.t)}</b><div class="small mut">${esc(x.d)}</div><button class="btn sm sec" data-w="${i}" style="margin-top:6px">${esc(x.l)}</button></div>`).join('') : '<p class="small mut" style="margin:0">Récupère tes parties et fais quelques problèmes : l\'app repérera tes points faibles.</p>');
  $('insWeak').onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; const a = it[+b.dataset.w].a;
    if (a === 'weak') { pz.src = 'base'; pz.th = 'weak'; pz.p = null; go('puz'); }
    else if (a === 'gen') { go('puz'); setTimeout(() => $('pzGen').click(), 300); }
    else go(a); };
}
function chart(svg, pts, col) {
  const W = svg.clientWidth || 300, H = 90; svg.setAttribute('role','img');svg.setAttribute('aria-label',pts.length<2?'Pas encore assez de données':('Évolution : '+pts[0][1]+' à '+pts.at(-1)[1]+' points, '+pts.length+' relevés.')); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  if (pts.length < 2) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="13" fill="currentColor" opacity=".6">Pas encore assez de données</text>`; return; }
  const ys = pts.map(p => p[1]), mn = Math.min(...ys), mx = Math.max(...ys), sp = Math.max(20, mx - mn);
  const X = i => 4 + i / (pts.length - 1) * (W - 8), Y = v => H - 14 - (v - mn) / sp * (H - 30);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
  svg.innerHTML = `<path d="${d} L${X(pts.length - 1)} ${H} L${X(0)} ${H}Z" fill="${col}" opacity=".12"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${X(pts.length - 1)}" cy="${Y(ys[ys.length - 1])}" r="4" fill="${col}"/>` +
    `<text x="4" y="${H - 2}" font-size="11" fill="currentColor" opacity=".6">${esc(pts[0][0])}</text><text x="${W - 4}" y="${H - 2}" font-size="11" text-anchor="end" fill="currentColor" opacity=".6">${esc(pts[pts.length - 1][0])}</text><text x="${W - 4}" y="12" font-size="12" font-weight="700" text-anchor="end" fill="${col}">${esc(ys[ys.length - 1])}</text>`;
}
// Les cinq paliers restent accessibles dans n’importe quel ordre.
let pathSteps=[];
function renderJourney(){
 pathSteps=C.trainingSteps(S,A.lessons,EF.lessons);
 const ready=pathSteps.filter(step=>step.complete).length;
 const active=pathSteps.findIndex(step=>!step.complete);
 $('pathSummary').textContent=ready+' sur '+pathSteps.length;
 $('pathSteps').innerHTML=pathSteps.map((step,i)=>{
  const {title,ending,level,done,required,exam,minimum,passed,complete}=step;
  const target=ending?EF.levels[level]:'Cours de niveau '+level;
  const unit=ending?'finales sans aide':'cours validés';
  const action=step.next?(ending?'Jouer la finale':'Suivre le cours'):passed?'Repasser l’examen':'Passer l’examen';
  return `<li class="path-item ${complete?'achieved':''}" ${active===i?'aria-current="step"':''}>
   <span class="path-number" aria-hidden="true">${complete?'✓':i+1}</span>
   <div><h4>${title}${complete?'<small>Validé</small>':''}</h4>
    <p>${esc(target)}</p>
    <p>${Math.min(done,required)} / ${required} ${unit} · ${exam==null?'Examen à faire':'Examen '+exam+'/'+(ending?4:10)}</p>
    <span class="bar" aria-hidden="true"><i style="width:${100*(Math.min(done,required)+Number(passed))/(required+1)}%"></i></span>
   </div><button class="btn sm ${active===i?'primary-action':'sec'}" data-stage="${i}" aria-label="${action} · ${title}">${action}</button></li>`;
 }).join('');
 const skills=C.coachPracticeProfile(S);
 const shortLabels={mate:'Mat',material:'Prises',check:'Roi',opening:'Ouverture',ending:'Finales',calculation:'Calcul'};
 const point=(i,r)=>{
  const angle=i*Math.PI/3-Math.PI/2;
  return [120+r*Math.cos(angle),120+r*Math.sin(angle)].map(x=>x.toFixed(1));
 };
 const points=radius=>skills.map((s,i)=>point(i,radius)).join(' ');
 // Aucun score fictif pour les thèmes encore non évalués.
 const radar=skills.every(s=>s.rate!==null)?`<polygon class="radar-area" points="${skills.map((s,i)=>point(i,s.rate*.84)).join(' ')}"/>`:'';
 $('skillRadar').innerHTML=`<svg viewBox="-20 0 280 240" aria-hidden="true">
  ${[21,42,63,84].map(r=>'<polygon points="'+points(r)+'"/>').join('')}
  ${skills.map((s,i)=>`<path d="M120 120L${point(i,84)}"/>`).join('')}${radar}
  ${skills.map((s,i)=>{
    const [x,y]=point(i,i%3?118:106),[cx,cy]=point(i,s.rate*.84);
    return `<text x="${x}" y="${y}">${shortLabels[s.id]}</text>${s.rate===null?'':`<circle cx="${cx}" cy="${cy}" r="5"/>`}`;
   }).join('')}</svg>`;
 $('pathSkills').innerHTML=skills.map(s=>`<button data-topic="${s.id}"><b>${esc(s.label)}</b><strong>${s.rate===null?s.n+' / 3':s.rate+' %'}</strong><span aria-hidden="true">→</span></button>`).join('');
}
$('pathSteps').addEventListener('click',e=>{
 const button=e.target.closest('[data-stage]');
 const step=button&&pathSteps[Number(button.dataset.stage)];if(!step)return;
 if(step.ending){
  $('efLevel').value=String(step.level);navigate('end');
  if(step.next)egStart(step.next,'lesson');else efExamStart();
 }else{
  if(ac&&!ac.finished){
   if(step.next===ac.lesson?.id||(!step.next&&ac.mode==='exam'&&step.level===ac.level))return navigate('academy');
   if(!confirmChoice('Quitter le cours ou l’examen en cours pour ouvrir cette étape ?'))return;
  }
  navigate('academy');
  if(step.next)acStart(step.next);else acExamStart(step.level);
 }
});
$('pathSkills').addEventListener('click',e=>{
 const b=e.target.closest('[data-topic]');if(b)ciFocusTheme(b.dataset.topic);
});

function calendarMarkup(calendar){
 const delta=calendar.active-calendar.previous;
 let change='';
 if(delta)change=Math.abs(delta)+' j de '+(delta>0?'plus':'moins')+' sur '+calendar.days.length+' j';
 else if(calendar.active)change='Stable sur '+calendar.days.length+' j';
 const first=calendar.days[0].weekday;
 const dateLabel=key=>new Date(key+'T12:00:00').toLocaleDateString(globalThis.CoachLang?.locale||'fr-FR',{weekday:'long',day:'numeric',month:'long'});
 return `<section class="training-calendar"><div class="cal-key"><h4>${calendar.active?calendar.active+(calendar.active===1?' jour actif':' jours actifs'):'Aucun jour actif'}</h4>
  <span>${change}</span></div>
  <div class="cal-days">${Array.from({length:7},(_,i)=>new Date(2024,0,i+1).toLocaleDateString(globalThis.CoachLang?.locale||'fr-FR',{weekday:'narrow'})).map(d=>'<b aria-hidden="true">'+d.toLocaleUpperCase()+'</b>').join('')}
  ${calendar.days.map((d,i)=>`<button type="button" class="cal-day heat-${Math.min(3,d.total)}" ${i?'':'style="grid-column:'+(first+1)+'"'} data-date="${d.date}" aria-label="${dateLabel(d.date)} · ${d.total} activité${d.total>1?'s':''}" aria-pressed="${i===calendar.days.length-1}">${+d.date.slice(-2)}</button>`).join('')}</div>
  <p class="tiny mut">Les jours actifs sont en doré. Choisis une date pour voir le détail.</p>
  <div id="calendarSelection" class="small" role="status">${calendarText(calendar.days.at(-1))}</div></section>`;
}
function calendarText(day){
 const date=new Date(day.date+'T12:00:00').toLocaleDateString(globalThis.CoachLang?.locale||'fr-FR',{day:'numeric',month:'long'});
 const rows=Object.entries(day.counts).filter(([k,n])=>n).map(([k,n])=>DAILY_NAMES[k]+' × '+n);
 return date+' · '+(rows.join(' · ')||'Aucune activité');
}
$('personalStatsBody').addEventListener('click',e=>{
 const b=e.target.closest('[data-date]');if(!b)return;
 $('personalStatsBody').querySelectorAll('[data-date]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 $('calendarSelection').textContent=calendarText({date:b.dataset.date,counts:C.dailyCounts(S,b.dataset.date)});
});


/* Quatre repères sur les coups joués. Les exercices et les parties du moteur
   ont leur propre suivi. Une analyse se lance ici sans quitter les notes. */
const gradeIcons={opening:'open',tactics:'puz',strategy:'coach/strategy',ending:'end'};
const gradeTips={
 opening:'Avant de rejouer une pièce, regarde si tu peux en développer une autre et préparer le roque.',
 tactics:'Avant de jouer, vérifie les échecs et les captures possibles pour les deux camps.',
 strategy:'Dans une position calme, repère ta pièce la moins active et cherche une meilleure case.',
 ending:'Vérifie si ton roi peut se rapprocher des pions qui vont décider la partie.'
};
const gradeNumber=x=>x.toLocaleString(globalThis.CoachLang?.locale||'fr-FR',{maximumFractionDigits:1});
const gradePlural=(n,word)=>n+' '+word+(n>1?'s':'');
const gradeData=()=>C.playerGrades(S,games,userName(),+$('gradePeriod').value);
let grading=false,gradeFocus=null;
function renderGradeLesson(data){
 const plan=!grading&&gradeFocus&&professor?.planGrade(gradeFocus,data);
 $('gradeLesson').hidden=!plan;
 $('gradeAdvice').hidden=!!plan;
 $('gradeRows').querySelectorAll('[data-grade]').forEach(b=>b.setAttribute('aria-expanded',String(!!plan&&b.dataset.grade===gradeFocus)));
 if(!plan)return;
 $('gradeTopic').textContent=plan.title;
 $('gradeWhy').textContent=plan.detail;
 $('gradeSource').textContent=plan.source;
 $('gradeStart').textContent=plan.label;
}
$('gradeRows').onclick=e=>{
 const id=e.target.closest('[data-grade]')?.dataset.grade;
 if(grading||!Object.hasOwn(gradeIcons,id))return;
 gradeFocus=id===gradeFocus?null:id;
 renderGradeLesson(gradeData());
 if(gradeFocus)$('gradeLesson').scrollIntoView?.({block:'nearest'});
};
$('gradeStart').onclick=()=>{if(!grading&&gradeFocus)professor?.studyGrade(gradeFocus);};
function renderGrades(){
 const data=gradeData(),{rows,total,analyzed,pending}=data;
 $('gradePeriod').value=String(data.span);
 $('gradeSample').textContent=total?analyzed+' / '+gradePlural(total,'partie')+' analysée'+(total>1?'s':'')+' · tes coups uniquement':
  'Tes notes apparaîtront après l’analyse de tes premières parties terminées.';
 $('gradeRows').innerHTML=rows.map(row=>{
  const score=row.score===null?'—':gradeNumber(row.score);
  const changes=row.change===null?'':row.change===0?'Stable':(row.change>0?'+':'−')+gradeNumber(Math.abs(row.change))+(Math.abs(row.change)>1?' points':' point');
  const base=row.n?gradePlural(row.n,'coup')+' · '+gradePlural(row.count,'partie'):'Aucun coup évalué';
  return '<button type="button" class="grade-cell" data-grade="'+row.id+'" aria-expanded="false" aria-controls="gradeLesson"'+(grading||!professor?' disabled':'')+'>'+
   '<span class="grade-title">'+sectionIcon(gradeIcons[row.id])+row.label+'</span>'+
   '<span class="grade-score"><b>'+score+'</b> / 10</span>'+
   '<span class="bar" aria-hidden="true"><i style="width:'+(row.percent||0)+'%"></i></span>'+
   '<small>'+base+'</small>'+
   (row.n?'<small>'+(row.e?gradePlural(row.e,'erreur')+' majeure'+(row.e>1?'s':''):'Aucune erreur majeure')+'</small>':'')+
   (row.n&&!row.reliable?'<small>Provisoire</small>':'')+
   (changes?'<small class="grade-delta">'+changes+' par rapport aux '+data.span+' précédentes</small>':'')+
   (professor?'<span class="grade-link">Avec le prof <span aria-hidden="true">›</span></span>':'')+'</button>';
 }).join('');
 const weak=rows.filter(x=>x.reliable&&x.errorsIn>=2).sort((a,b)=>b.e/b.n-a.e/a.n||b.e-a.e)[0];
 $('gradeAdvice').textContent=weak?'À travailler · '+weak.label+'. '+gradeTips[weak.id]:
  pending.length?'Encore '+gradePlural(pending.length,'partie')+' à analyser pour compléter tes notes.':
  total&&!rows.some(x=>x.reliable)?'Joue et analyse d’autres parties pour confirmer ces premiers résultats.':'';
 $('gradeStop').hidden=!grading;
 $('gradeReport').hidden=!total;
 $('gradeAnalyze').hidden=grading||!!total&&!pending.length;
 $('gradeAnalyze').dataset.action=total?'analyze':'import';
 $('gradeAnalyze').textContent=total?'Analyser '+gradePlural(Math.min(5,pending.length),'partie'):'Importer mes parties';
 $('gradePeriod').disabled=grading;
 renderGradeLesson(data);
 renderSyncStatus();
}
$('gradePeriod').onchange=()=>{$('gradeResult').textContent='';renderGrades();};
$('gradeReport').onclick=()=>navigate('coach/report');
$('gradeStop').onclick=()=>{if(grading){genStop=true;eng.cancel('rev');}};
$('gradeAnalyze').onclick=async()=>{
 if(grading)return;
 const data=gradeData(),batch=data.pending.slice(0,5),note=$('gradeResult');
 if(!data.total)return openOnb(2);
 if(!batch.length)return renderGrades();
 if(reviewBusy||ana.vs){note.textContent='Termine ta partie ou l’analyse en cours avant de lancer ce calcul.';return;}
 if(!eng.ok){note.textContent='Attends que Stockfish soit prêt puis réessaie.';return;}
 grading=reviewBusy=true;genStop=false;renderGrades();
 let completed=0,failed=false;
 try{
  for(const g of batch){
   if(genStop)break;
   const label='Analyse de la partie '+(completed+1)+' sur '+batch.length;
   note.textContent=label+'…';
   const R=await reviewGame(g,10,(i,n)=>workMeter.update('grades',label,completed+i/n,batch.length));
   if(genStop)break;
   if(!R||!C.reviewSummary(R,myColor(g)).n){failed=true;break;}
   if(!saveBatchReview(g,R).ok){failed=true;break;}
   completed++;renderGrades();
  }
 }catch{failed=true;}
 finally{
  workMeter.end('grades');grading=reviewBusy=false;
  note.textContent=(failed?'Analyse incomplète. Réessaie dans un instant. ':genStop?'Analyse arrêtée. ':'')+
   (completed?'Notes actualisées après '+gradePlural(completed,'partie')+'.':'');
  renderHome();
  if(currentRoute==='coach/report')ciDiagnosisRender();
 }
};

function renderPersonalStats(){
 if(view==='progress'||grading)renderGrades();
 const s=C.personalStats(S,PREF.statsPeriod),r=s.current,calendar=C.activityCalendar(S,s.span),active=calendar.active;
 $('statsPeriod').value=PREF.statsPeriod;
 const rows=[['Problèmes','pz'],['Variantes','ln'],['Finales','eg'],['Analyses','an'],['Cours','academy'],['Coach','coach']];
 const delta=(a,b)=>a-b>0?'+'+(a-b):String(a-b);
 const date=d=>d.slice(5).split('-').reverse().join('/');
 const lessons=A.lessons.filter(l=>S.academy[l.id]?.best===3).length,exams=[1,2,3].filter(l=>S.academyExams[l]?.best>=8).length;
 $('personalStatsBody').innerHTML=`<p class="small mut stats-range">Du ${date(s.start)} au ${date(s.end)} inclus</p>
 ${calendarMarkup(calendar)}
 <div class="stats-kpis"><div><b>${active}/${s.span}</b><span>Jours actifs</span></div><div><b>${r.cleanRate===null?'—':r.cleanRate+' %'}</b><span>Problèmes sans aide ni erreur (${r.nAttempt} tentatives)</span></div><div><b>${r.quality===null?'—':r.quality+'/100'}</b><span>Indice des coups analysés (${r.n} coups)</span></div></div>
 <h4>Activités enregistrées</h4><p class="small mut">Comparaison avec les ${s.span} jours précédents.</p><div class="stats-scroll"><table class="stats-table"><thead><tr><th scope="col">Activité</th><th scope="col">Total</th><th scope="col">Écart</th></tr></thead><tbody>${rows.map(([name,k])=>`<tr><th scope="row">${name}</th><td>${calendar.totals[k]}</td><td>${delta(calendar.totals[k],calendar.prior[k])}</td></tr>`).join('')}</tbody></table></div>
 <details><summary>Données par jour</summary><div class="stats-scroll"><table class="stats-table"><thead><tr><th scope="col">Date</th><th scope="col">Activités</th></tr></thead><tbody>${calendar.days.map(d=>`<tr><th scope="row">${date(d.date)}</th><td>${d.total}</td></tr>`).join('')}</tbody></table></div></details>
 <h4>Elo tactique interne sur la période</h4><p class="small">${s.elo.length<2?'Pas encore assez de relevés pour calculer une évolution.':`Évolution : ${delta(s.elo.at(-1)[1],s.elo[0][1])} points (${s.elo.length} relevés).`}</p>
 <svg id="statsEloChart" class="chart"></svg>
 <details><summary>Relevés Elo tactique</summary>${s.elo.length?`<div class="stats-scroll"><table class="stats-table"><thead><tr><th scope="col">Date</th><th scope="col">Elo</th></tr></thead><tbody>${s.elo.map(([d,e])=>`<tr><th scope="row">${date(d)}</th><td>${e}</td></tr>`).join('')}</tbody></table></div>`:'<p class="small">Aucun relevé.</p>'}</details>
 <h4>Acquis depuis le début</h4><div class="stats-kpis"><div><b>${lessons}/${A.lessons.length}</b><span>Leçons validées</span></div><div><b>${exams}/3</b><span>Examens réussis</span></div><div><b>${C.trophySummary(S).items.length}</b><span>Trophées acquis</span></div></div>
 <p class="tiny mut">Historique local disponible uniquement ; aucune estimation des données manquantes.</p>`;
 chart($('statsEloChart'),s.elo.map(([d,e])=>[date(d),e]),'var(--pri)');
}
$('statsPeriod').onchange=()=>{
 const next=C.validPref({...PREF,statsPeriod:$('statsPeriod').value});
 if(store.set('pref',next))PREF=next;else toast('Réglage non enregistré');
 renderPersonalStats();
};
function renderProg() {
  const r = ratings(), cat = r.main;
  const eg = cat ? myGames().filter(g => tcCat(g.tc) === cat).map(g => [g.d.slice(5).split('-').reverse().join('/'), myColor(g) === 'w' ? g.we : g.be]).filter(p => p[1]) : [];
  const step = Math.max(1, Math.floor(eg.length / 60)), ep = eg.filter((p, i) => i % step === 0 || i === eg.length - 1);
  const ph = (S.pzHist || []).map(([d, e]) => [d.slice(5).split('-').reverse().join('/'), e]);
  const days = C.activityCalendar(S,30).days.slice(-28).map(day=>day.total);
  const hasStats = ep.length>1 || ph.length>1 || days.some(Boolean);
  $('insProg').classList.toggle('hide',!hasStats);
  if (!hasStats) return;
  $('insProg').innerHTML = `<h3>Ta progression</h3>
    ${ep.length>1?'<div class="lbl">Elo Chess.com · '+CAT[cat]+'</div><svg class="chart" id="chElo"></svg>':''}
    ${ph.length>1?'<div class="lbl">Elo tactique</div><svg class="chart" id="chPz"></svg>':''}
    <div class="lbl" style="margin-top:8px">Activité des 4 dernières semaines</div><div class="days" role="img" aria-label="${days.filter(Boolean).length} jours actifs sur 28, ${days.reduce((a,b)=>a+b,0)} activités">${days.map(v => `<i style="opacity:${v ? Math.min(1, .3 + v / 15) : 1}" class="${v ? 'on' : ''}" title="${v} exercices"></i>`).join('')}</div>`;
  if(ep.length>1) chart($('chElo'), ep, 'var(--pri)');
  if(ph.length>1) chart($('chPz'), ph, 'var(--acc)');
}
const homeRO = new ResizeObserver(() => { if (currentRoute === 'progress/games') { try { renderProg(); } catch (e) {} } });

/* ---------- Ouvertures ---------- */
let opRepBuildBusy=false;
function renderMyRepCard(r) {
  const R = REP[r], mg = myGames().length;
  let h = '';
  if (R.mine) {
    h += `<div class="small">Construit à partir de <b> ${esc(R.n)}</b> de tes parties : les coups que tu joues le plus souvent, avec les réponses fréquentes de tes adversaires.</div>`;
    if (R.fixes && R.fixes.length) h += `<div class="lbl" style="margin-top:10px">Corrections de Stockfish</div>` + R.fixes.map(f => `<div class="dev">Coup ${f.mv}${f.side === 'b' ? '…' : '.'} : tu joues <b>${esc(f.played)}</b>, Stockfish préfère <b>${esc(f.best)}</b> <span class="mut">(−${(f.loss / 100).toFixed(1)})</span></div>`).join('');
    else h += R.verified===true ? '<div class="small">✓ Aucune erreur importante détectée sur les coups vérifiés.</div>' : '<div class="small mut">Vérification Stockfish incomplète ou ancienne : recalcule ce répertoire.</div>';
  } else h += `<div class="small">${mg ? 'Crée un répertoire avec <b>tes propres ouvertures</b> : l\'app reprend tes coups les plus joués, et Stockfish corrige ceux qui perdent du terrain.' : 'Récupère d\'abord tes parties Chess.com (Accueil) pour créer ton répertoire personnel.'}</div>`;
  h += `<div class="row" style="margin-top:10px"><button class="btn sm" id="myRepBtn" ${mg&&!opRepBuildBusy ? '' : 'disabled'}>${S.myRep ? 'Recalculer depuis mes parties' : 'Créer mon répertoire'}</button></div><div class="small mut" id="myRepTxt" style="margin-top:6px"></div><div class="bar hide" id="myRepBar" style="margin-top:6px"><i style="width:0"></i></div>`;
  $('myRepBox').innerHTML = h;
  if(opRepBuildBusy){$('myRepTxt').textContent='Construction en cours…';$('myRepBar').classList.remove('hide');}
  $('myRepBtn').onclick=async()=>{
    if(opRepBuildBusy)return;opRepBuildBusy=true;
    const owner=profile, initialState=S;
    $('myRepBtn').disabled=true;$('myRepBar').classList.remove('hide');
    try{
      if(!eng.ok&&!(await eng.ready)){toast('Moteur indisponible : réessaie plus tard.');return;}
      const res=await buildMyRep((t,p)=>{if(profile!==owner||S!==initialState)return;const msg=$('myRepTxt'),bar=$('myRepBar');if(msg)msg.textContent=t;if(bar?.firstChild)bar.firstChild.style.width=Math.round(p*100)+'%';});
      if(profile!==owner||S!==initialState){toast('Profil modifié : calcul non enregistré.');return;}
      const n=Object.values(res).reduce((a,x)=>a+x.lines.length,0);
      if(!n){toast('Pas assez de parties répétées pour créer un répertoire');return;}
      S.myRep=res;if(S.repSel)for(const k in res)delete S.repSel[k];
      save();mergeMyRep();resetOpening();toast(n+' lignes dans ton répertoire personnel');
    }catch(e){console.warn(e);toast('Calcul du répertoire interrompu.');}
    finally{opRepBuildBusy=false;if(view==='open')openInit();}
  };
}

/* Mon ouverture. Un seul coup à retenir, la bibliothèque reste facultative. */
let og=null,ogPaused=null,ogSide='w';
const ogBoard=new Board($('ogBoard'),{
 color:()=>og?.editing?og.c.turn():og?.side,
 guide:()=>og&&!og.editing&&!og.busy&&!og.done&&(og.learning||og.revealed)?og.expected:null,
 canMove:()=>view==='open'&&!!og&&!og.busy&&!og.done&&(og.editing||og.c.turn()===og.side),
 onMove:ogMove
});
const ogNames={p:'pion',n:'cavalier',b:'fou',r:'tour',q:'dame',k:'roi'};
const ogOpponent=s=>s.side==='w'?'Les Noirs':'Les Blancs';
const ogOwn=s=>s.side==='w'?'Blancs':'Noirs';
function ogProfile(side){
 const selection=selectedRepertoires();
 for(const k in selection)if(REP[selection[k]]?.mine&&REP[selection[k]].verified!==true)selection[k]=chooseRep().sel[k];
 const games=myGames().filter(g=>(!g.start||g.start===START)&&myColor(g)===side)
  .map(g=>({side,moves:g.m,result:myRes(g)}));
 const routes=C.guidedRoutes(REP,OPENING_DEPTH_LINES,selection,side,games);
 return {side,routes,elo:mainElo(),target:S.openingDepth.target,sample:games.length};
}
function ogPick(p,prefix=[]){
 return C.guidedPlan(p.routes,p.side,S.openingDepth.records,p.elo,p.target,prefix);
}
function ogStop(){
 const old=og;og=null;ogPaused=null;
 if(old?.computing)eng.cancel('guidedOpening');
}
function ogShowLibrary(){
 const current=og&&!og.busy&&!og.editing&&!og.done?og:null;
 ogStop();resetBoardSize();
 if(current)ogPaused={current,selection:JSON.stringify(selectedRepertoires()),personal:S.myRep};
 $('ogPanel').classList.add('hide');$('opLegacy').classList.remove('hide');
 openInit();window.scrollTo(0,0);$('ogBack').focus?.({preventScroll:true});
}
function ogStart(side=ogSide,replay=null,recall=false,recovered=null){
 ogStop();ogSide=side;
 $('opLegacy').classList.add('hide');$('ogPanel').classList.remove('hide');
 $('ogTools').open=false;
 $('ogWhite').setAttribute('aria-pressed',String(side==='w'));
 $('ogBlack').setAttribute('aria-pressed',String(side==='b'));
 const p=ogProfile(side),plan=replay||ogPick(p);
 $('ogDepth').value=String(p.target);
 if(!plan){$('ogAction').textContent='Ouverture indisponible';return;}
 $('ogProfile').textContent=(p.sample?'Le coach tient compte de tes parties et de ton répertoire. ':'Le coach utilise ton répertoire. ')+
  (p.target?'La longueur choisie vaut aussi dans la bibliothèque.':'Tu commences par 5 coups, puis tu progresses jusqu’à '+C.recommendedOpeningDepth(p.elo)+' coups selon ton niveau.');
 og={...p,plan,c:new Chess(),prefix:[],last:null,helped:false,done:false,busy:false,
     learning:!recall&&!plan.record,editing:false,extra:false,owner:S};
 if(!recovered&&plan.novelty){
  for(const san of plan.moves.slice(0,plan.offset)){
   const m=og.c.move(san);if(!m)return ogError(og,'Position non disponible.');
   og.last=m;og.prefix.push(m.san);
  }
  $('ogProfile').textContent='Ta ligne personnalisée commence après '+og.prefix.map(C.frenchSan).join(' ')+'.';
 }
 if(recovered){
  Object.assign(og,{c:recovered.c,last:recovered.last,prefix:plan.moves.slice(0,recovered.ply),
   helped:recovered.helped,learning:recovered.learning,keepHint:recovered.revealed});
 }
 ogBoard.flip(side);ogBoard.setChess(og.c,og.last,null,true);
 return ogTurn(og);
}
function ogStatus(s,title,reason,last=''){
 if((s.busy||s.editing||s.failed)&&$('ogPlan'))$('ogPlan').classList.add('hide');
 if(s.busy||s.editing||s.done){$('ogReply').textContent='';whyPanel('og');}
 if(s.busy||s.editing||s.done)$('ogCoordinates').textContent='';
 $('ogLast').textContent=last||('Tu joues avec les '+ogOwn(s));
 $('ogAction').textContent=title;
 $('ogReason').textContent=reason;
 const played=s.prefix.filter((_,i)=>i%2===(s.side==='w'?0:1)).length;
 $('ogProgress').textContent=played+' / '+s.plan.actual+' coups';
 $('ogBar').max=s.plan.actual;$('ogBar').value=played;
 $('ogNext').classList.toggle('hide',!s.done);
 $('ogHint').classList.toggle('hide',s.done||s.busy||s.editing||s.learning||s.revealed);
 $('ogChange').classList.toggle('hide',!s.editing&&(s.busy||s.done&&!s.failed||!s.last||s.last.color===s.side));
 $('ogChange').textContent=s.editing?'Annuler':s.side==='w'?'Les Noirs ont joué autrement':'Les Blancs ont joué autrement';
}
function ogPrompt(s,retry=false){
 const m=s.expected,show=s.learning||s.revealed;
 const idea=openingIdeas(s,show);
 const last=s.last?ogOpponent(s)+' jouent '+C.frenchSan(s.last.san):'Tu joues avec les '+ogOwn(s);
 const label=m.flags.includes('k')?'Fais le petit roque':m.flags.includes('q')?'Fais le grand roque':
  'Joue '+(['q','r'].includes(m.piece)?'ta ':'ton ')+ogNames[m.piece]+' en '+m.to+(m.promotion?' · promotion en '+ogNames[m.promotion]:'');
 ogBoard.arrows(show?[{from:m.from,to:m.to}]:[]);
 $('ogBoard').setAttribute('aria-describedby',show?'ogAction ogReason ogCoordinates':'ogAction ogReason');
 $('ogCoordinates').textContent=show?'De '+m.from+' à '+m.to+'.':'';
 ogStatus(s,show?label:'À toi de jouer',show?
  (retry?'Ton coup est légal. Reprends la suite étudiée. ':'')+(idea?.lead||'Déplace la pièce de '+m.from+' à '+m.to+'.'):'Retrouve le coup appris. Tu peux demander un indice.',last+(s.extra?' · Stockfish':''));
}
function ogError(s,msg){
 s.done=s.failed=true;s.busy=false;ogBoard.arrows([]);
 $('ogNext').textContent='Reprendre mon ouverture';
 ogStatus(s,'Exercice en pause',msg);
}
async function ogTurn(s){
 if(s!==og||s.owner!==S||view!=='open'||s.done)return;
 const i=s.prefix.length;
 if(i===s.plan.moves.length)return ogFinish(s);
 if(s.c.game_over())return ogError(s,'La partie est terminée.');
 if(s.c.turn()!==s.side){
  s.busy=true;ogStatus(s,i?'Bien joué':'Tu joues en second',ogOpponent(s)+' réfléchissent…');
  await sleep(350);
  if(s!==og||s.owner!==S||view!=='open')return;
  const m=s.c.move(s.plan.moves[i]);
  if(!m)return ogError(s,'La réponse prévue est indisponible.');
  s.last=m;s.prefix.push(m.san);ogBoard.setChess(s.c,m,i<s.plan.theory?'book':null);
  return ogTurn(s);
 }
 s.expected=new Chess(s.c.fen()).move(s.plan.moves[i]);
 if(!s.expected)return ogError(s,'Impossible de vérifier le coup proposé.');
 s.busy=false;s.revealed=!!s.keepHint;s.keepHint=false;ogPrompt(s);mobile.soon();
}
function ogMove(mv){
 const s=og;if(!s||s.owner!==S||view!=='open'||s.done||s.busy)return;
 if(s.editing)return ogReplace(s,mv);
 if(s.c.turn()!==s.side)return;
 const m=new Chess(s.c.fen()).move(mv);if(!m)return;
 if(m.san!==s.expected.san){
  s.helped=s.revealed=true;ogBoard.setChess(s.c,s.last,s.last&&s.prefix.length<=s.plan.theory?'book':null);ogBoard.reject(m.to);ogPrompt(s,true);return;
 }
 s.last=s.c.move(mv);s.prefix.push(m.san);
 ogBoard.setChess(s.c,s.last,s.prefix.length<=s.plan.theory?'book':'solution');
 return ogTurn(s);
}
function ogFinish(s){
 mobile.soon();
 if(s.done||s!==og||s.owner!==S)return;
 s.done=true;ogBoard.arrows([]);
 if(s.plan.novelty&&!s.extra){
  let keep=!s.learning&&!s.helped;
  if(keep){
   const key=s.side+' '+s.plan.moves.slice(0,s.plan.offset).join(' ');
   const old=S.gapPractice||{},hits=(Number(old[key]?.hits)||0)+1;
   S.gapPractice=Object.fromEntries([...Object.entries(old).filter(([k])=>k!==key).slice(-59),
    [key,{hits,due:Date.now()+[1,3,7,14,30][Math.min(4,hits-1)]*86400000,moves:s.plan.moves}]]);
   if(!saveDaily('ln')){S.gapPractice=old;keep=false;}
  }
  s.repeat=!keep;$('ogNext').textContent=keep?'Continuer':'Rejouer sans aide';
  ogStatus(s,keep?'Réponse retrouvée !':'À toi de mémoriser',keep?'Continue ton répertoire ou révise cette réponse plus tard.':'Retrouve cette suite sans flèche pour programmer sa révision.');openingIdeas(s);
  return;
 }
 if(s.extra){
  $('ogNext').textContent='Reprendre mon ouverture';
  ogStatus(s,'Bien joué !','Tu as travaillé une position hors du répertoire. Ta séance habituelle reste inchangée.');openingIdeas(s);
  return;
 }
 const clean=!s.learning&&!s.helped,old=S.openingDepth;
 const saved=C.recordOpeningDepth(S,s.plan.key,clean)&&saveDaily('ln');
 if(!saved)S.openingDepth=old;
 s.repeat=!clean||!saved;
 $('ogNext').textContent=s.repeat?'Rejouer sans aide':'Continuer';
 ogStatus(s,clean?'Bravo, sans aide !':'Bien joué !',!saved?'Progression non enregistrée sur cet appareil.':
   clean?'Tu as retrouvé chaque coup. La révision est programmée.':'Rejoue les mêmes coups de mémoire, à ton rythme.');openingIdeas(s);
}
// Rejouer le coup adverse sur le même échiquier, sans menu de variantes.
$('ogChange').onclick=()=>{
 const s=og;if(!s||s.busy||s.done&&!s.failed)return;
 if(s.editing)return ogReplace(s,s.removed.san);
 if(!s.last||s.last.color===s.side)return;
 s.removed=s.c.undo();s.prefix.pop();s.editing=true;s.failed=s.done=false;
 ogBoard.setChess(s.c);
 ogStatus(s,'Joue le coup adverse','Reproduis sur l’échiquier le coup que tu as rencontré.',ogOpponent(s)+' ont le trait');
};
async function ogReplace(s,mv){
 const m=s.c.move(mv);if(!m)return;
 s.editing=false;s.prefix.push(m.san);s.last=m;s.busy=true;
 ogBoard.setChess(s.c,m);
 if(m.san===s.removed.san&&s.plan.moves[s.prefix.length-1]===m.san)return ogTurn(s);
 const plan=ogPick(s,s.prefix);
 if(plan){
  if(plan.key!==s.plan.key){s.learning=true;s.helped=true;}
  s.plan=plan;s.extra=false;
  return ogTurn(s);
 }
 if(s.c.game_over())return ogError(s,'Ce coup termine la partie. Tu peux modifier le coup adverse.');
 // Hors du livre, ne pas créer de fiche associée à une autre position.
 s.extra=s.computing=true;
 ogStatus(s,'Le coach analyse…','Cette position sort de ton répertoire.');
 const fen=s.c.fen(),moves=s.c.history({verbose:true}).map(x=>x.from+x.to+(x.promotion||'')).join(' ');
 let reply;
 try{
  if((eng.ok||await eng.ready)&&og===s&&view==='open'&&s.owner===S){
   const result=await eng.run(fen,{key:'guidedOpening',depth:13,urgent:true,position:'position fen '+START+' moves '+moves});
   reply=C.coachEngineLine(Chess,fen,result,13)?.pv;
  }
 }catch{}
 if(og!==s||s.owner!==S||view!=='open')return;
 s.computing=false;
 if(!reply?.length)return ogError(s,'Stockfish est indisponible. Reprends ton ouverture ou modifie le coup adverse.');
 // Une seule suite courte, légalement rejouée, dans la limite de la séance.
 const preview=new Chess(fen),continuation=[];
 const left=Math.max(1,s.plan.actual-Math.floor(s.prefix.length/2));
 for(const u of reply.slice(0,2*left-1)){
  const next=preview.move(uciObj(u));if(!next)break;
  continuation.push(next.san);
 }
 if(continuation.length%2===0)continuation.pop();
 if(!continuation.length)return ogError(s,'Le moteur n’a pas proposé de coup jouable.');
 s.learning=true;
 const line=s.prefix.concat(continuation);
 s.plan={moves:line,actual:Math.ceil(line.length/2),theory:0};
 return ogTurn(s);
}
$('ogHint').onclick=()=>{
 const s=og;if(!s||s.done||s.busy||s.editing)return;
 s.helped=s.revealed=true;ogBoard.render();ogPrompt(s);
};
$('ogNext').onclick=()=>{
 if(!og?.done)return;
 const result=og.repeat?ogStart(og.side,og.plan,true):ogStart();ogReturnToBoard();return result;
};
$('ogWhite').onclick=()=>{if(ogSide!=='w')return ogStart('w');};
$('ogBlack').onclick=()=>{if(ogSide!=='b')return ogStart('b');};
function ogReturnToBoard(){
 $('ogTitle').focus?.({preventScroll:true});
 if(!expandedButton)window.scrollTo(0,0);
}
$('ogReset').onclick=()=>{
 const result=ogStart(ogSide,og&&!og.extra&&!og.failed?og.plan:null,!!og&&!og.learning);
 ogReturnToBoard();return result;
};
$('ogLibrary').onclick=ogShowLibrary;
$('ogBack').onclick=()=>{
 resetBoardSize();resetOpening();
 const pause=ogPaused;ogPaused=null;
 if(pause&&pause.current.owner===S&&pause.personal===S.myRep&&pause.current.target===S.openingDepth.target&&
    pause.selection===JSON.stringify(selectedRepertoires())){
  og=pause.current;
  $('opLegacy').classList.add('hide');$('ogPanel').classList.remove('hide');$('ogTools').open=false;
  ogBoard.setChess(og.c,og.last);ogPrompt(og);
 }else ogStart();
 window.scrollTo(0,0);$('ogTitle').focus?.({preventScroll:true});
};
$('ogDepth').innerHTML=C.openingDepthTargets.map(n=>'<option value="'+n+'">'+(n?n+' de mes coups':'Progressive selon mon niveau')+'</option>').join('');
$('ogDepth').onchange=()=>{
 const target=Number($('ogDepth').value);if(!C.openingDepthTargets.includes(target))return;
 const old=S.openingDepth;S.openingDepth={...old,target};
 if(!save()){S.openingDepth=old;$('ogDepth').value=String(old.target);toast('Réglage non enregistré.');return;}
 const result=ogStart();ogReturnToBoard();return result;
};
function ogDue(){
 if(!Object.values(S.openingDepth.records).some(r=>r.due<=Date.now()))return null;
 for(const side of [ogSide,ogSide==='w'?'b':'w']){
  const plan=ogPick(ogProfile(side));if(plan?.due)return plan;
 }
 return null;
}

let opMode='depth', opScope='current', opFilter='all', opQuery='';
let op = { k: 'w', line: null, ply: 0, c: null, helped: false, errs: 0 };
const opBoard = new Board($('opBoard'), { color: () => REP[curRep()].side, canMove: () => !op.loading && opMode!=='explore' && op.line && !op.finished && op.ply < op.moves.length && op.c.turn() === REP[op.rep].side, onMove: m => opMove(m) });
// V4.5 : un entraînement de répertoire distinct, sans spoiler ni modification des acquis.
let om=null,opStyleRows=[];
const omBoard=new Board($('omBoard'),{color:()=>om?.side,canMove:()=>view==='open'&&!!om&&!om.done&&!om.lock&&om.c.turn()===om.side,onMove:omMove});
function omOverview(){
 const r=curRep(),s=S.openingMixed?.stats?.[r];
 $('omOverview').textContent=s?.attempts?s.clean+' / '+s.attempts+' séances surprises sans aide · réponses variées du répertoire sélectionné.':'Joue ton répertoire sans connaître à l’avance la réponse adverse.';
}
function omClose(restore=true){
 om=null;$('opMyRepDetails').classList.remove('hide');$('omPanel').classList.add('hide');$('opAdvanced').classList.remove('hide');$('opStandardLayout').classList.remove('hide');
 if(restore){openInit();$('opOptions').open=true;$('opAdvanced').scrollIntoView?.({block:'start'});}
}
function omFeedback(kind,msg){setFb('omFeedback',kind,esc(msg));}
function omRender(){
 if(!om)return;if(om.lab){olRender(om);return;}
 const history=G.series(START,om.prefix,'opening');
 $('omExplanation').textContent='';
 whyPanel('om',history,{side:om.side,pair:true});
 $('omTitle').textContent='Ouverture surprise';$('olNext').classList.add('hide');$('olScore').classList.add('hide');$('omHint').classList.remove('hide');$('omReplay').classList.remove('hide');
 $('omName').textContent=REP[om.rep]?.name||om.rep;$('omTurn').textContent=om.done?'Ligne terminée':om.lock?'Réponse adverse…':om.c.turn()===om.side?'À toi de jouer':'L’adversaire joue';
 $('omHistory').textContent=om.prefix.length?'Coups joués : '+om.prefix.map(C.frenchSan).join(' '):'';
 $('omHint').disabled=om.done||om.lock||om.c.turn()!==om.side;$('omHint').textContent='Indice '+Math.min(3,om.hints+1)+'/3';
 $('omContinue').classList.toggle('hide',!om.done||om.c.game_over());$('omTransition').classList.toggle('hide',!om.done);
 omBoard.flip(om.side);omBoard.setChess(om.c,om.last,om.prefix.length?(om.rep.startsWith('my_')?'repertoire':'book'):null);
}
function omStart(rep=curRep()){
 const r=REP[rep];if(!r||!C.openingGroup(rep))return;
 if(op.loading||(op.line&&!op.finished&&opMode!=='explore'))resetOpening();
 const lines=r.lines.filter(l=>C.legalLine(Chess,C.START,l[1].split(' '))&&l[1].split(' ').some((_,j)=>j%2===(r.side==='w'?0:1)));
 if(!lines.length){toast('Aucune ligne jouable pour ce répertoire.');return;}
 om={rep,side:r.side,lines,c:new Chess(),prefix:[],keys:[],hints:0,helped:false,errors:0,lock:false,done:false,moves:0,last:null};
 $('omPanel').classList.remove('hide');$('opAdvanced').classList.add('hide');$('opStandardLayout').classList.add('hide');
 $('omTransition').innerHTML='';$('omExplanation').textContent='';omRender();omFeedback('info','Joue un coup du répertoire. Il peut exister plusieurs bonnes variantes.');$('omPanel').scrollIntoView?.({block:'start'});return omAdvance(om);
}
async function omAdvance(s){
 if(om!==s||view!=='open'||s.done)return;
 const branches=C.openingMixedBranches(Chess,s.lines,s.prefix);
 if(!branches.length||s.c.game_over())return omFinish(s);
 if(s.c.turn()===s.side){s.lock=false;s.hints=0;omRender();return;}
 s.lock=true;omRender();await sleep(300);
 if(om!==s||view!=='open'||s.done)return;
 const answer=C.openingMixedReply(Chess,s.rep,s.lines,s.prefix,S.openingMixed,Math.random,S.openingLab);
 if(!answer)return omFinish(s);
 const m=s.c.move(answer.san);if(!m){omClose();return toast('Réponse non disponible.');}
 s.prefix.push(m.san);s.keys.push(answer.key);s.last=m;s.lock=false;
 omFeedback('info','L’adversaire joue '+C.frenchSan(m.san)+'. À toi de retrouver une réponse du répertoire.');
 return omAdvance(s);
}
function omMove(mv){
 const s=om;if(!s||view!=='open'||s.done||s.lock||s.c.turn()!==s.side)return;if(s.lab)return olMove(s,mv);
 const c=new Chess(s.c.fen()),m=c.move(mv);if(!m)return;
 const branches=C.openingMixedBranches(Chess,s.lines,s.prefix);
 if(!branches.some(b=>b.san===m.san)){olTrack(s.rep,s.prefix,false,s);s.errors++;omRender();omFeedback('bad',m.san+' ne figure pas dans ce répertoire à cette position. Ce n’est pas forcément une erreur échiquéenne. Essaie une autre ligne.');return;}
 olTrack(s.rep,s.prefix,true,s);const played=s.c.move(mv);s.prefix.push(played.san);s.last=played;s.moves++;s.hints=0;
 omFeedback('ok','Coup du répertoire validé.');omRender();return omAdvance(s);
}
function omHint(){
 const s=om;if(!s||s.done||s.lock||s.c.turn()!==s.side||s.lab&&s.mode==='exam')return;
 const branches=C.openingMixedBranches(Chess,s.lines,s.prefix);if(!branches.length)return;
 s.helped=true;s.hints=Math.min(3,s.hints+1);if(!s.lab)olTrack(s.rep,s.prefix,false,s);
 if(s.hints===1){const g=OPENING_GUIDES[s.rep];omFeedback('info',g?.goal||'Observe les pièces à développer, le centre et les menaces.');}
 else{
  const c=new Chess(s.c.fen()),m=c.move(branches[0].san);if(!m)return;
  omBoard.arrows([{from:m.from,to:m.to}]);
  omFeedback('info',s.hints===2?'La flèche indique une réponse possible du répertoire.':'Réponses enregistrées : '+branches.map(b=>b.san).join(', ')+'.');
 }
 $('omHint').textContent='Indice '+Math.min(3,s.hints+1)+'/3';
}
function omFinish(s){
 if(om!==s||s.done)return;s.done=true;s.lock=false;
 const clean=!s.helped&&!s.errors,old=JSON.parse(JSON.stringify(S.openingMixed));
 const saved=s.moves>0&&C.recordOpeningMixed(S,s.rep,clean,s.keys)&&saveDaily('ln');if(!saved)S.openingMixed=old;
 omRender();omFeedback(clean?'ok':'info','Variante terminée : '+(clean?'sans aide ni erreur.':'avec accompagnement.')+(saved?' Séance enregistrée, sans modifier la maîtrise des lignes exactes.':' Résultat non enregistré.'));
 const R=REP[s.rep],matched=R?.lines.findIndex(l=>l[1]===s.prefix.join(' ')),guide=OPENING_GUIDES[s.rep],trap=OPENING_TRAPS[s.rep];
 const t=C.openingTransition(Chess,s.c.fen(),s.side);
 $('omTransition').innerHTML='<h4>Transition vers le milieu de partie</h4>'+(guide?'<p>'+esc(guide.plans[matched]||guide.goal)+'</p><p class="small"><b>À surveiller :</b> '+esc(guide.risk)+'</p>':'<p class="small">Adapte ton plan à la position obtenue.</p>')+(t?'<p class="small mut">'+esc('Pions centraux : '+(t.centres.join(', ')||'aucun sur d4/e4/d5/e5')+' · colonnes ouvertes : '+(t.open.join(', ')||'aucune')+' · roi : '+t.king)+'</p><ul>'+t.advice.map(a=>'<li>'+esc(a)+'</li>').join('')+'</ul>':'')+(trap?'<details><summary>Piège illustratif : '+esc(trap.name)+'</summary><p>'+esc(trap.tip)+'</p><p class="small mut">'+esc(trap.moves)+' — exemple distinct, non forcé.</p></details>':'');
 omOverview();olOverview();
}
function opStyleRender(){
 const style=$('opStyle').value||'auto';opStyleRows=C.openingStylePlan(REP,style,myGames().map(g=>({side:myColor(g),moves:g.m})),mainElo());
 $('opStylePlan').innerHTML=opStyleRows.map(x=>'<div class="ci-row"><b>'+esc({w:'Blancs',be4:'Noirs contre e4',bd4:'Noirs contre d4'}[x.group]+' : '+REP[x.rep].name)+'</b><span class="small mut">'+(x.sample?x.first+' / '+x.sample+' parties avec le premier choix correspondant, dont '+x.matched+' débuts de ligne correspondants':'Pas de données : suggestion de catalogue')+'</span></div>').join('');
 $('opStyleApply').disabled=opStyleRows.length!==3;
}
function opStyleApply(){
 if(opStyleRows.length!==3)return;
 const old=S.repSel;S.repSel={...(old||{}),...Object.fromEntries(opStyleRows.map(x=>[x.group,x.rep]))};
 if(!save()){S.repSel=old;toast('Répertoire non enregistré.');return;}
 resetOpening();openInit();toast('Répertoires appliqués. Toutes les variantes et tes progrès restent disponibles.');
}
$('omStart').onclick=()=>omStart();$('omClose').onclick=()=>omClose();$('omReplay').onclick=()=>{if(om)omStart(om.rep);};$('omHint').onclick=omHint;
$('omContinue').onclick=()=>{if(!om?.done||om.c.game_over())return;if(ana.vs||reviewBusy){toast('Termine d’abord l’entraînement ou la revue en cours.');return;}if(!eng.ok){toast('Stockfish doit être disponible.');return;}const fen=om.c.fen(),side=om.side;go('ana');vsStart(fen,side,5,'guided');};
$('opStyle').onchange=opStyleRender;$('opStyleApply').onclick=opStyleApply;
function curRep() { const ch = chooseRep().sel; S.repSel = S.repSel || {}; const r = S.repSel[op.k]; if (r && Object.prototype.hasOwnProperty.call(REP,r) && C.openingGroup(r)===op.k) return r; return REP['my_' + op.k] ? 'my_' + op.k : ch[op.k]; }
const repKey = (r, i) => r + ':' + (REP[r] && REP[r].lines[i] ? REP[r].lines[i][1] : i);
const box = (r, i) => S.rep[repKey(r, i)]?.b || 0;
const opDepthCache=new Map();
function usesOpeningDepth(){return opMode==='depth'||opMode==='explore';}
$('opDepthTarget').innerHTML=C.openingDepthTargets.map(n=>`<option value="${n}">${n?n+' coups personnels':'Automatique selon mon Elo'}</option>`).join('');
function opDepthWanted(){return S.openingDepth?.target||C.recommendedOpeningDepth(mainElo());}
function opDepthPlan(rep,i,wanted=opDepthWanted()){
 const R=REP[rep],line=R?.lines[i];if(!line)return null;
 const ext=OPENING_DEPTH_LINES[rep]?.[i]||R.depthLines?.[i];
 const key=rep+'|'+i+'|'+wanted+'|'+line[1]+'|'+(R.depthLines?.[i]?.extension||'');
 if(opDepthCache.has(key))return opDepthCache.get(key);
 const d=C.openingDepthPlan(Chess,rep,line,R.side,ext,null,wanted);
 if(opDepthCache.size>=600)opDepthCache.clear();
 opDepthCache.set(key,d);return d;
}
function opExploreLines(){
 return REP[op.rep].lines.map((l,i)=>[l[0],opDepthPlan(op.rep,i,op.depth.wanted)?.moves||[]]);
}
function opDepthRender(){
 const visible=usesOpeningDepth(),stage=$('opDepthStage'),d=op.depth;
 $('opDepthPanel').classList.toggle('hide',!visible);
 stage.classList.toggle('hide',!visible||!d);
 $('opDepthRetry').classList.toggle('hide',!visible||!op.depthFailed);
 if(!visible)return;
 const target=S.openingDepth?.target||0;
 $('opDepthTarget').value=String(target);
 $('opDepthInfo').textContent=(target?'':('Objectif automatique de '+opDepthWanted()+' coups. '))+'Seuls tes coups comptent. Stockfish propose la suite après la ligne d’origine.';
 if(!d)return;
 if(op.loading){stage.textContent='Stockfish prépare la suite jusqu’à ton '+d.wanted+'ᵉ coup…';return;}
 const rec=S.openingDepth.records[d.key],played=REP[op.rep].side==='w'?Math.ceil(op.ply/2):Math.floor(op.ply/2);
 const short=op.depthFailed?' · Calcul indisponible, ligne limitée à '+d.actual+' coups':d.actual<d.wanted?' · Fin de partie avant le '+d.wanted+'ᵉ coup':'';
 const source=op.ply>=d.baseLength&&d.extended?'Suite illustrative Stockfish':'Répertoire d’origine';
 stage.textContent=played+' / '+d.actual+' coups personnels · '+source+short+(opMode==='explore'?'':rec?' · '+rec.clean+' / '+rec.n+' sans aide':' · Découverte guidée');
}
async function opExtendLine(session,R){
 const i=session.idx,base=session.line[1],state=S;
 const current=()=>op===session&&S===state&&REP[session.rep]===R&&view==='open';
 let result;
 try{
  result=await C.extendPersonalOpening(Chess,base,R.side,R.depthLines?.[i],session.depth.wanted,async(fen,history)=>{
   const reply=await eng.run(fen,{depth:13,key:'opDepth',position:'position fen '+START+' moves '+history});
   return current()?reply:null;
  });
 }catch(error){console.warn('Calcul de la suite interrompu',error);}
 if(!current())return false;
 session.loading=false;
 if(!result){session.depthFailed=true;return true;}
 if(result.extension){
  R.depthLines={...R.depthLines,[i]:{base,extension:result.extension,minDepth:result.minDepth}};
  if(!save())toast('Suite disponible pour cette séance uniquement.');
  session.depth=opDepthPlan(session.rep,i,session.depth.wanted);
  session.moves=session.depth.moves;
  session.learn=opMode==='depth'&&!S.openingDepth.records[session.depth.key];
 }
 return true;
}
function opOpeningBadge(){return op.depth&&op.ply>op.depth.baseLength?'unknown':op.rep.startsWith('my_')?'repertoire':'book';}
function opResults(){return C.openingSearch(REP,op.k,curRep(),opScope,opFilter,opQuery,S.rep);}
function renderOpList(){
  const reviews=openingReviews();
  $('dueOpening').classList.toggle('hide',!reviews.length);
  $('dueOpening').textContent='Réviser · '+reviews.length;
  $('dueOpening').onclick=()=>startOpeningReview(reviews[0]);
  const r=curRep(), R=REP[r], results=opResults(), due=C.dueOpenings(REP,{current:r},S.rep).length;
  const mastery=C.openingMastery(R.lines,r,S.rep),wanted=usesOpeningDepth()?opDepthWanted():0;
  $('opMastery').innerHTML=`<b>${mastery.percent}% de progression des révisions</b><div class="bar" role="progressbar" aria-label="Progression des révisions" aria-valuenow="${mastery.percent}" aria-valuemin="0" aria-valuemax="100"><i style="width:${mastery.percent}%"></i></div><div class="small mut">${mastery.mastered}/${mastery.total} maîtrisées · ${mastery.examined}/${mastery.total} examens réussis (lignes d’origine)</div>`;
  $('opFilterSummary').textContent=opScope!=='current'||opFilter!=='all'?'Filtres et maîtrise · filtres actifs':'Filtres et maîtrise';
  $('opDue').textContent=due+' à réviser dans ce répertoire';
  $('opCount').textContent=results.length+' variante'+(results.length===1?'':'s');
  $('opLines').innerHTML=results.length?results.map(x=>{
    const R2=REP[x.rep], l=R2.lines[x.i], active=op.line&&op.rep===x.rep&&op.idx===x.i;
    const depth=wanted?opDepthPlan(x.rep,x.i,wanted):null,drec=depth&&S.openingDepth.records[depth.key];
    const pending=depth&&depth.actual<wanted&&x.rep.startsWith('my_')&&(!active||op.loading);
    const depthText=!depth?'':pending?' · Objectif de '+wanted+' coups avec Stockfish':' · '+depth.actual+' coups personnels'+(drec?' · '+drec.clean+'/'+drec.n+' sans aide':'');
    return `<button class="ln" data-rep="${esc(x.rep)}" data-i="${x.i}" aria-current="${!!active}"><span class="nm">${esc(l[0])}${trophyBadge("opening",repKey(x.rep,x.i))}<span class="sb">${opScope!=='current'?esc(R2.name)+' · ':''}${opMode==='exam'?'':esc(l[1].split(' ').slice(0,6).join(' '))+'… · '}${x.due?'À réviser':x.level===0?'À découvrir':x.level===5?'Maîtrisée':'En cours'} · ${x.level*20}%${x.examined?' · 🎓 Examen réussi':''}${depthText}</span></span><span class="pips" aria-label="maîtrise ${x.level} sur 5">${[0,1,2,3,4].map(k=>`<i class="${k<x.level?'on':''}"></i>`).join('')}</span></button>`;
  }).join(''):'<p class="small mut">Aucune variante ne correspond. Essaie un autre filtre ou élargis la recherche.</p>';
  const n=results.findIndex(x=>op.line&&x.rep===op.rep&&x.i===op.idx);
  $('opPrevLine').disabled=n<=0;
  $('opNextLine').disabled=n>=results.length-1||!results.length;
}
function resetOpening(k=op.k){
  if(op.loading)eng.cancel('opDepth');
  if(om)omClose(false);
  op={k,line:null,ply:0,c:null,helped:false,errs:0};
  opBoard.setChess(new Chess()); whyPanel('op');olExplain(null);$('opMoves').innerHTML='';
  setFb('opFb','info','Choisis une variante dans la liste ou commence une révision.');
}
function opGuideRender(last){
 const visible=!!op.line&&opMode!=='exam';
 $('opGuide').classList.toggle('hide',!visible);
 if(!visible){$('opGuideContent').innerHTML='';return;}
 const guide=OPENING_GUIDES[op.rep],trap=OPENING_TRAPS[op.rep];
 const objective=guide?.goal||"Comprendre la position obtenue dans ton répertoire personnel.";
 const plan=guide?.plans[op.idx]||"Repère les cases centrales, les pièces à développer et les ruptures de pions possibles ; utilise l’analyse pour vérifier tes idées.";
 const risk=guide?.risk||"Une ligne issue de tes parties n'est pas forcément le meilleur choix : vérifie les menaces adverses.";
 const fact=last?.text||'Observe le centre et la position des pièces avant de commencer.';
 const end=op.ply===op.moves.length?C.openingTransition(Chess,op.c.fen(),REP[op.rep].side):null;
 $('opGuideContent').innerHTML=`<dl><dt>Objectif</dt><dd>${esc(objective)}</dd><dt>Plan de cette variante</dt><dd>${esc(plan)}</dd><dt>Point de vigilance</dt><dd>${esc(risk)}</dd><dt>${last?'Après '+esc(last.san):'Position de départ'}</dt><dd>${esc(fact)}</dd></dl><p class="small mut">Plans indicatifs : adapte-les à la réponse adverse.</p>${trap?`<details class="opening-trap"><summary>Piège illustratif : ${esc(trap.name)}</summary><p>${esc(trap.tip)}</p><p class="small mut">${esc(trap.moves)}</p><p class="small mut">Exemple distinct de la variante étudiée, non forcé.</p></details>`:""}`;
 if(end)$('opGuideContent').innerHTML+='<h4>Transition vers le milieu de partie</h4><p class="small mut">'+esc('Pions centraux : '+(end.centres.join(', ')||'aucun')+' · colonnes ouvertes : '+(end.open.join(', ')||'aucune'))+'</p><ul>'+end.advice.map(a=>'<li>'+esc(a)+'</li>').join('')+'</ul>';
}
function opControls(){
  const explore=opMode==='explore',exam=opMode==='exam';
  $('opTrainCtrl').classList.toggle('hide',explore);$('opExploreCtrl').classList.toggle('hide',!explore);
  $('opBranchesBox').classList.toggle('hide',!explore||!op.line||!!op.loading);
  document.querySelectorAll('#opModes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===opMode)));
  $('opLineName').textContent=op.line?op.line[0]:'Choisis une variante';
  $('opProgress').textContent=op.line&&opMode!=='depth'&&!op.loading?op.ply+' / '+op.moves.length+' demi-coups':'';
  $('opFirst').disabled=$('opPrev').disabled=!op.line||!!op.loading||op.ply===0;
  $('opForward').disabled=$('opLast').disabled=!op.line||!!op.loading||op.ply>=op.moves?.length;
  $('opAnalyse').disabled=!op.line||!!op.loading;
  $('opRestart').disabled=!op.line||!!op.loading;
  $('opRestart').textContent=exam?'Recommencer l’examen':'Rejouer';
  $('opNext').textContent=exam?'Variante suivante':opMode==='depth'?'Prochaine variante adaptée':'Révision suivante';
  $('opExamScore').textContent=exam&&op.line?('Coups personnels corrects : '+op.examHits+' / '+op.examTotal+' · '+(op.finished?(op.examPassed?'Réussi':'Non réussi'):'Sans aide')):'';
  const explained=op.line&&!exam&&!op.loading&&op.ply?G.series(START,op.moves.slice(0,op.ply),'opening'):[];
  const last=explained.at(-1),lesson=last?{san:last.san,text:last.lead}:null;
  opGuideRender(lesson);olTreeRender();olExplain(lesson);opDepthRender();
  whyPanel('op',explained,{orientation:opBoard.orient,compact:true});
  $('opHint').classList.toggle('hide',exam);$('opShow').classList.toggle('hide',exam);
  $('opHint').disabled=$('opShow').disabled=exam||!op.line||!!op.loading||op.finished||op.ply>=op.moves?.length||op.c.turn()!==REP[op.rep].side;
}
function openInit() {
  document.querySelectorAll('#opSeg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.k===op.k)));
  const r=curRep(), R=REP[r], recommend=chooseRep().sel[op.k];
  if(op.line&&op.rep!==r)resetOpening();
  $('opRepSelect').innerHTML=C.openingKeys(REP,op.k).map(k=>`<option value="${esc(k)}">${esc(REP[k].name)}${k===recommend?' (recommandé)':''} · ${REP[k].lines.length}</option>`).join('');
  $('opRepSelect').value=r;
  $('opSearch').value=opQuery;$('opScope').value=opScope;$('opFilter').value=opFilter;
  $('opName').textContent=R.name;
  $('opWhy').textContent=R.mine?(R.verified===true?'Tes propres ouvertures, vérifiées par Stockfish.':'Tes propres ouvertures · vérification à compléter.'):r===recommend?why(op.k):'Répertoire sélectionné manuellement.';
  opBoard.flip(R.side);
  if(!op.line){$('opLibrary').open=true;opBoard.setChess(new Chess());$('opMoves').innerHTML='';}
  renderOpList();opControls();renderDev(r);renderMyRepCard(r);omOverview();opStyleRender();olOverview();
}
function opSelectRep(rep){
 const k=C.openingGroup(rep);if(!k||!C.openingKeys(REP,k).includes(rep))return false;
 resetOpening(k);S.repSel=S.repSel||{};S.repSel[k]=rep;save();openInit();return true;
}
function opSelectLine(rep,i,scroll=false){
 if(!C.openingGroup(rep)||!REP[rep]?.lines[i])return;
 if(rep!==curRep()&&!opSelectRep(rep))return;
 opStart(i);
 if(scroll&&(PREF.uiMode==='simple'||window.matchMedia?.('(max-width: 899px)').matches)){$('opLibrary').open=false;$('opLineName').setAttribute('tabindex','-1');$('opLineName').focus?.({preventScroll:true});$('opBoardArea').scrollIntoView({block:'start',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
}
function opAdjacent(delta){
 const list=opResults(),at=list.findIndex(x=>op.line&&x.rep===op.rep&&x.i===op.idx),next=list[at+delta];
 if(next)opSelectLine(next.rep,next.i);
}
function renderDev(r) {
  const R = REP[r], mg = myGames(); if (opMode==='exam'||!mg.length) { $('opDevCard').classList.add('hide'); return; }
  const book = {};
  R.lines.forEach(([n, l]) => { const c = new Chess(); for (const s of l.split(' ')) { const f = c.fen().split(' ').slice(0, 4).join(' '); const m = c.move(s); if (!m) break; (book[f] = book[f] || {})[m.san] = n; } });
  const dev = {};
  mg.forEach(g => {
    if (myColor(g) !== R.side) return; const c = new Chess();
    for (let i = 0; i < Math.min(g.m.length, 30); i++) {
      const f = c.fen().split(' ').slice(0, 4).join(' '), bk = book[f];
      if (!bk) break;
      const mine = c.turn() === R.side;
      const san = g.m[i];
      if (mine && !bk[san]) { const exp = Object.keys(bk)[0]; const k = f + '|' + exp; dev[k] = dev[k] || { n: 0, fen: c.fen(), exp, played: {}, mv: Math.floor(i / 2) + 1, side: c.turn(), name: bk[exp] }; dev[k].n++; dev[k].played[san] = (dev[k].played[san] || 0) + 1; break; }
      if (!c.move(san)) break;
    }
  });
  const list = Object.values(dev).sort((a, b) => b.n - a.n).slice(0, 4);
  if (!list.length) { $('opDevCard').classList.add('hide'); return; }
  $('opDevCard').classList.remove('hide');
  $('opDev').innerHTML = list.map(d => { const pl = Object.keys(d.played).sort((a, b) => d.played[b] - d.played[a])[0]; return `<div class="dev">Coup ${d.mv}${d.side === 'b' ? '…' : '.'} — tu as joué <b>${esc(pl)}</b> au lieu de <b>${esc(d.exp)}</b> <span class="mut">(${d.n} partie${d.n > 1 ? 's' : ''}, ${esc(d.name)})</span></div>`; }).join('');
}
function setFb(id, cls, html) { const e = $(id); e.className = 'fb ' + cls; e.innerHTML = html; }
async function opStart(i,seek=0) {
  const r=curRep(), R=REP[r];
  if(i===undefined){
    const results=opResults();
    if(!results.length){toast('Aucune variante dans les filtres actuels.');return;}
    const pool=results.filter(x=>x.due);const candidates=pool.length?pool:results;
    candidates.sort((a,b)=>a.level-b.level);
    if(opMode==='depth'){
     const wanted=opDepthWanted(),dated=results.map(x=>{const d=opDepthPlan(x.rep,x.i,wanted);return {x,r:d&&S.openingDepth.records[d.key]};});
     dated.sort((a,b)=>Number(!!a.r&&a.r.due>Date.now())-Number(!!b.r&&b.r.due>Date.now())||(a.r?.clean||0)-(b.r?.clean||0)||(a.r?.due||0)-(b.r?.due||0));
     candidates.splice(0,candidates.length,...dated.map(z=>z.x));
    }
    const next=candidates[0];if(next.rep!==r)return opSelectLine(next.rep,next.i);
    i=next.i;
  }
  if(!Number.isInteger(i)||!R.lines[i])return;
  const depth=usesOpeningDepth()?opDepthPlan(r,i):null;if(usesOpeningDepth()&&!depth)return toast('Variante indisponible.');
  if(op.loading)eng.cancel('opDepth');
  op={depth,k:op.k,rep:r,idx:i,line:R.lines[i],moves:depth?depth.moves:R.lines[i][1].split(' '),ply:0,c:new Chess(),helped:false,errs:0,learn:opMode==='depth'?!S.openingDepth.records[depth.key]:opMode==='train'&&box(r,i)===0,finished:false,examHits:0,examTotal:R.lines[i][1].split(' ').filter((_,j)=>j%2===(R.side==='w'?0:1)).length,examPassed:false};
  opBoard.setChess(op.c);opBoard.flip(R.side);
  if(depth&&r.startsWith('my_')&&depth.actual<depth.wanted){
    op.loading=true;
    setFb('opFb','info','Calcul de la suite en cours…');
    renderOpList();opMovesRender();
    const session=op;
    if(!await opExtendLine(session,R)||session!==op)return;
  }
  setFb('opFb','info',opMode==='explore'?'Explore les coups librement : ta progression n’est pas modifiée.':opMode==='exam'?'Examen de la variante exacte : joue tous tes coups sans aide. Une erreur termine l’examen sans pénalité.':`<span class="turn ${R.side}"></span><span><b>${esc(op.line[0])}</b> — ${op.learn?'découverte : suis les flèches vertes':opMode==='depth'?'retrouve les coups de la suite étudiée':'joue les coups de ton répertoire'}</span>`);
  renderOpList();
  if(opMode==='explore'&&seek>0)return opSeek(Math.min(seek,op.moves.length));
  opMovesRender();if(opMode!=='explore')opAuto();
}
function opMovesRender() {
  const explore=opMode==='explore', h=op.line&&!op.loading?(explore?op.moves:op.moves.slice(0,op.ply)):[];let s='';
  h.forEach((m,i)=>{
    if(i%2===0)s+=`<span class="n">${i/2+1}.</span>`;
    s+=explore?`<button data-ply="${i+1}" aria-current="${op.ply===i+1}">${esc(m)}</button>`:`<span>${esc(m)}</span> `;
  });
  $('opMoves').className=explore?'op-steps':'mvs';
  $('opMoves').innerHTML=s||'<span class="mut">—</span>';
  opControls();
  if(explore&&op.line&&!op.loading){
    const branching=C.openingBranches(opExploreLines(),op.moves.slice(0,op.ply));
    $('opBranches').innerHTML=branching.length?branching.map(x=>`<button data-branch="${x.indices.includes(op.idx)?op.idx:x.indices[0]}" aria-label="${esc(x.san)}, ${x.indices.length} variante(s)">${esc(x.san)} · ${x.indices.length}</button>`).join(''):'<span class="small mut">Fin de la ligne.</span>';
  }
}
function opSeek(ply){
 if(opMode!=='explore'||!op.line||op.loading)return;
 const pos=C.openingPosition(Chess,op.moves,ply);if(!pos)return;
 op.ply=ply;op.c=pos.c;opBoard.setChess(op.c,pos.last,opOpeningBadge());opMovesRender();
}
function opBranch(i){olTreeJump(i,op.ply+1);}
function opSetMode(mode){
 if(!['train','depth','explore','exam'].includes(mode)||mode===opMode)return;
 const seek=opMode==='depth'&&mode==='explore'?op.ply:0;
 opMode=mode;
 if(PREF.uiMode==='simple'){$('opMovesPanel').open=mode==='explore';$('opGuide').open=mode==='explore';}
 if(op.line){opStart(op.idx,seek);}else{renderOpList();opControls();}renderDev(curRep());olOverview();
}
async function opAuto() {
  const session=op; const side = REP[op.rep].side;
  while (op.ply < op.moves.length && op.c.turn() !== side) {
    await sleep(350); if(op!==session||!op.line||opMode==='explore'||op.finished)return; const m = op.c.move(op.moves[op.ply]); op.ply++; opBoard.setChess(op.c, m,opOpeningBadge()); opMovesRender();
  }
  if(op!==session||!op.line||opMode==='explore'||op.finished)return; if (op.ply >= op.moves.length) return opDone();
  if (op.learn) { const t = new Chess(op.c.fen()).move(op.moves[op.ply]); if(!t)return;opBoard.arrows([{ from: t.from, to: t.to }]); }
}
function opMove(mv) {
  if(opMode==='explore'||!op.line||op.loading||op.finished||op.ply>=op.moves.length||op.c.turn()!==REP[op.rep].side)return;
  const played=new Chess(op.c.fen()).move(mv);const prefix=op.moves.slice(0,op.ply);
  if(opMode==='train'&&played&&played.san!==op.moves[op.ply]){const other=REP[op.rep].lines.findIndex(l=>{const parts=l[1].split(' ');return parts[op.ply]===played.san&&prefix.every((m,i)=>m===parts[i]);});if(other>=0){op.idx=other;op.line=REP[op.rep].lines[other];op.moves=op.line[1].split(' ');op.learn=op.learn||box(op.rep,other)===0;renderOpList();}}
  const exp = new Chess(op.c.fen()).move(op.moves[op.ply]);
  if(opMode==='train'&&played)olTrack(op.rep,prefix,!op.learn&&played.san===exp?.san,op);
  if (exp && exp.from === mv.from && exp.to === mv.to && (exp.promotion || undefined) === (mv.promotion || undefined)) {
    const m = op.c.move(mv); op.ply++; if(opMode==='exam')op.examHits++; opBoard.setChess(op.c, m,opOpeningBadge()); opMovesRender();
    setFb('opFb', 'ok', '✓ ' + esc(m.san) + (op.ply < op.moves.length ? ' — continue' : ''));
    opAuto();
  } else {
    if(opMode==='exam'){
      if(!played)return;
      op.errs++;op.finished=true;opBoard.arrows([]);opBoard.render();opControls();
      setFb('opFb','bad','Examen non réussi : ce coup ne correspond pas à la variante choisie (il peut rester jouable). Recommence ou repasse en entraînement.');
      return;
    }
    op.errs++; const t = new Chess(op.c.fen()).move(mv);
    setFb('opFb', 'bad', `✗ ${t ? esc(t.san) : 'Ce coup'} ${opMode==='depth'? 'ne correspond pas à la suite étudiée (il peut rester jouable).':"n'est pas dans ton répertoire."} Réessaie${op.errs >= 2 ? ' — ou touche « Montrer »' : ''}.`);
    opBoard.render();
  }
}
function opDone() {
  if(opMode==='explore'||!op.line||op.loading||op.finished)return;
  if(opMode==='depth'){
    if(!op.depth||op.ply!==op.moves.length)return;
    if(op.depthFailed){
      op.finished=true;opBoard.arrows([]);opControls();
      setFb('opFb','info','Ligne disponible terminée. Relance le calcul pour travailler les '+op.depth.wanted+' coups demandés.');
      return;
    }
    op.finished=true;const clean=!op.errs&&!op.helped&&!op.learn,old=S.openingDepth;
    const saved=C.recordOpeningDepth(S,op.depth.key,clean)&&saveDaily('ln');
    if(!saved)S.openingDepth=old;
    setFb('opFb',saved&&clean?'ok':'info',saved?(clean?'✓ Profondeur validée sans aide. Révision programmée.':'✓ Variante travaillée avec accompagnement. Rejoue-la sans aide.')+' '+op.depth.actual+' coups personnels. Les acquis de la variante originale ne sont pas modifiés.':'Résultat non enregistré.');
    opBoard.arrows([]);renderOpList();opControls();return;
  }
  if(opMode==='exam'){
    if(op.ply!==op.moves.length||op.examHits!==op.examTotal||op.errs||op.helped)return;
    op.finished=true;op.examPassed=true;
    const k=repKey(op.rep,op.idx),old=S.rep[k];
    S.rep[k]={...(old||{b:0,due:0}),examAt:Date.now()};
    const saved=saveAchievements();if(!saved){if(old)S.rep[k]=old;else delete S.rep[k];}
    setFb('opFb',saved?'ok':'info',saved?'✓ Examen réussi : tous tes coups sont corrects, sans aide. Résultat enregistré. Il compte pour les badges d’examen. Les révisions et XP restent inchangés.':'Examen réussi, mais stockage indisponible : résultat non enregistré.');
    opBoard.arrows([]);renderOpList();opControls();return;
  }
  op.finished=true;
  const r = op.rep, k = repKey(r, op.idx), e = S.rep[k] || { b: 0, due: 0 };
  const good = op.errs === 0 && !op.helped && !op.learn;
  e.b = good ? Math.min(5, e.b + 1) : Math.max(op.learn ? 1 : 0, e.b - 1);
  const days = [0, 1, 3, 7, 14, 30][e.b]; e.due = Date.now() + days * 864e5 - 36e5; S.rep[k] = e;
  const earned=good&&e.b===5&&C.unlockTrophy(S,'opening',k,op.line[0],2);
  const xp=bump('ln',{id:k,eligible:good});
  if(earned&&lastBumpSaved)announceTrophy('opening',k);
  setFb('opFb', good ? 'ok' : 'info', good ? `Ligne terminée sans faute ✓ Prochaine révision dans ${days} jour${days > 1 ? 's' : ''}.${xp?' +'+xp+' XP':''}${earned&&lastBumpSaved?' · 🏆 Trophée or !':''}` : `Ligne terminée avec ${op.errs} erreur${op.errs > 1 ? 's' : ''} : elle reviendra vite.`);
  opBoard.arrows([]);renderOpList();opControls();olOverview();
}
$('opSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!C.openingKeys(REP,b.dataset.k).length)return;resetOpening(b.dataset.k);openInit();});
$('opRepSelect').onchange=()=>opSelectRep($('opRepSelect').value);
$('opSearch').oninput=()=>{opQuery=$('opSearch').value;renderOpList();};
$('opScope').onchange=()=>{opScope=$('opScope').value;renderOpList();};
$('opFilter').onchange=()=>{opFilter=$('opFilter').value;renderOpList();};
$('opClear').onclick=()=>{opQuery='';opScope='current';opFilter='all';$('opSearch').value=opQuery;$('opScope').value=opScope;$('opFilter').value=opFilter;renderOpList();};
$('opDepthRetry').onclick=()=>opStart(op.idx,op.ply);
$('opDepthTarget').onchange=()=>{
 const target=Number($('opDepthTarget').value);if(!C.openingDepthTargets.includes(target))return;
 const old=S.openingDepth;S.openingDepth={...old,target};
 if(!save()){S.openingDepth=old;opDepthRender();toast('Réglage non enregistré.');return;}
 if(op.line&&usesOpeningDepth())opStart(op.idx,opMode==='explore'?op.ply:0);else{renderOpList();opControls();}
};
$('opModes').addEventListener('click',e=>{const b=e.target.closest('button');if(b)opSetMode(b.dataset.mode);});
$('opLines').addEventListener('click',e=>{const b=e.target.closest('.ln');if(b)opSelectLine(b.dataset.rep,+b.dataset.i,true);});
$('opMoves').addEventListener('click',e=>{const b=e.target.closest('[data-ply]');if(b)opSeek(+b.dataset.ply);});
$('opBranches').addEventListener('click',e=>{const b=e.target.closest('[data-branch]');if(b)opBranch(+b.dataset.branch);});
$('opFirst').onclick=()=>opSeek(0);$('opPrev').onclick=()=>opSeek(op.ply-1);$('opForward').onclick=()=>opSeek(op.ply+1);$('opLast').onclick=()=>opSeek(op.moves?.length);
$('opPrevLine').onclick=()=>opAdjacent(-1);$('opNextLine').onclick=()=>opAdjacent(1);
$('opBackLibrary').onclick=e=>{e.preventDefault();$('opLibrary').open=true;$('opLibrary').scrollIntoView({block:'start'});$('opLibrarySummary').focus?.({preventScroll:true});};
$('opAnalyse').onclick=()=>{if(opMode==='explore'&&op.line){anaLoadFen(op.c.fen());go('ana');}};
$('opNext').onclick=()=>{if(opMode!=='exam')return opStart();if(!op.line)return opStart();const list=opResults(),at=list.findIndex(x=>op.rep===x.rep&&op.idx===x.i);const next=list[at+1];if(next)opSelectLine(next.rep,next.i);else toast('Aucune autre variante dans cette liste.');};
$('opRestart').onclick=()=>{if(op.line)opStart(op.idx);};
$('opHint').onclick=()=>{if(!['train','depth'].includes(opMode)||!op.line||op.loading||op.finished||op.ply>=op.moves.length||op.c.turn()!==REP[op.rep].side)return;op.helped=true;if(opMode==='train')olTrack(op.rep,op.c.history(),false,op);const t=new Chess(op.c.fen()).move(op.moves[op.ply]);if(!t)return;opBoard.sel=t.from;opBoard.render();setFb('opFb','info','Indice : la pièce à jouer est sélectionnée.');};
$('opShow').onclick=()=>{if(!['train','depth'].includes(opMode)||!op.line||op.loading||op.finished||op.ply>=op.moves.length||op.c.turn()!==REP[op.rep].side)return;op.helped=true;if(opMode==='train')olTrack(op.rep,op.c.history(),false,op);const t=new Chess(op.c.fen()).move(op.moves[op.ply]);if(!t)return;opBoard.arrows([{from:t.from,to:t.to}]);setFb('opFb','info',(opMode==='depth'?'Le coup de la suite étudiée est ':'Le coup du répertoire est ')+esc(t.san)+'. À toi de le jouer.');};
$('opChange').onclick=()=>{
 const pre=C.openingKeys(REP,op.k),cur=curRep(),auto=chooseRep().sel[op.k];
 showGen('Choisir le répertoire',`<p class="small mut">Recommandé : <b>${esc(REP[auto].name)}</b></p><div style="display:grid;gap:8px">`+pre.map(k=>`<button class="ln" data-rep="${esc(k)}"><span class="nm">${esc(REP[k].name)}<span class="sb">${REP[k].lines.length} lignes</span></span>${k===cur?'✓':''}</button>`).join('')+'</div>');
 $('genB').onclick=e=>{const b=e.target.closest('[data-rep]');if(b){closeGen();opSelectRep(b.dataset.rep);}};
};

/* V4.9 : arbre par chemins, révisions ciblées et tests sur positions de répertoire. */
function olTrack(rep,prefix,clean,session){
 const key=C.openingLabKey(rep,prefix),tracked=session.tracked||(session.tracked=new Set());
 if(tracked.has(key))return;tracked.add(key);
 const old=S.openingLab.positions[key];
 if(!C.recordOpeningLab(S,key,clean))return;
 if(!save()){if(old)S.openingLab.positions[key]=old;else delete S.openingLab.positions[key];toast('Révision non enregistrée.');}
}
function olTreeRender(){
 const visible=opMode==='explore'&&!!op.line&&!op.loading;
 $('opTree').classList.toggle('hide',!visible);
 if(!visible){$('opTreeBody').innerHTML='';return;}
 const lines=opExploreLines(),steps=op.moves.slice(0,op.ply),html=[];
 for(let depth=0;depth<=steps.length;depth++){
  const prefix=steps.slice(0,depth),branches=C.openingBranches(lines,prefix);
  if(!branches.length){html.push('<p class="small mut">Fin de variante.</p>');break;}
  html.push('<div class="ol-tree-level"><span class="small mut">'+(Math.floor(depth/2)+1)+(depth%2?'… Noirs':'. Blancs')+'</span><div class="ol-tree-branches">'+branches.map(b=>{
   const selected=steps[depth]===b.san,idx=b.indices.includes(op.idx)?op.idx:b.indices[0],n=b.indices.length;
   return '<button class="btn sm '+(selected?'':'sec')+'" data-tree-i="'+idx+'" data-tree-ply="'+(depth+1)+'" aria-pressed="'+selected+'">'+esc(b.san)+' <span class="tiny">('+n+')</span></button>';
  }).join('')+'</div></div>');
 }
 $('opTreeBody').innerHTML=html.join('');
}
function olTreeJump(i,ply){
 if(opMode!=='explore'||!op.line||op.loading||!Number.isInteger(i)||!Number.isInteger(ply))return;
 const depth=opDepthPlan(op.rep,i,op.depth.wanted);
 if(!depth||ply<1||ply>op.ply+1||ply>depth.moves.length)return;
 if(!op.moves.slice(0,ply-1).every((m,j)=>depth.moves[j]===m))return;
 if(i===op.idx)opSeek(ply);else opStart(i,ply);
 $('opTreeBody').querySelector?.(`[data-tree-i="${i}"][data-tree-ply="${ply}"]`)?.focus?.({preventScroll:true});
}
function olExplain(fact){
 $('opMoveExplain').classList.toggle('hide',!fact);
 $('opMoveExplain').textContent=fact?fact.san+' — '+fact.text:'';
}
const olNodeCache=new Map();
function olNodes(rep,R){const fingerprint=R.lines.map(l=>l[1]).join('|'),old=olNodeCache.get(rep);if(old?.fingerprint===fingerprint)return old.nodes;const nodes=C.openingLabNodes(Chess,rep,R);olNodeCache.set(rep,{fingerprint,nodes});return nodes;}
function olOverview(){
 const rep=curRep(),R=REP[rep],nodes=olNodes(rep,R),now=Date.now();
 const due=C.openingLabQueue(nodes,S,R.side,'review',now).length,stat=S.openingLab.exams[rep];
 $('olOverview').textContent=(due?(due===5?'Au moins 5':due)+' position'+(due>1?'s':'')+' à réviser':'Aucune position à réviser pour le moment')+' · '+(stat?'Meilleur examen : '+stat.best+'/3':'Examen : pas encore tenté');
 $('olReview').disabled=!due;$('olExam').disabled=nodes.filter(n=>n.side===R.side&&n.prefix.length>=2).length<3;
 olCorrections();
}
let olPersonal=[];
function olCorrections(){
 $('olPersonal').classList.toggle('hide',opMode==='exam');if(opMode==='exam'){$('olErrors').innerHTML='';return;}
 const r=curRep(),R=REP[r],mg=myGames().map(g=>({id:g.id,side:myColor(g),moves:g.m,start:g.start,date:g.d,opp:myColor(g)==='w'?g.b:g.w}));
 olPersonal=C.openingGameCorrections(Chess,S.mine,mg,R.side);
 $('olErrors').innerHTML=olPersonal.length?olPersonal.map((x,i)=>'<div class="ci-row"><b>'+esc(x.game.opp||'Partie importée')+' · '+esc(x.game.date||'')+' · coup '+Math.ceil(x.p.coachEvidence.ply/2)+'</b><span>'+esc(x.played)+' : indice pédagogique −'+Math.round(x.loss)+'/100 (analyse enregistrée)</span><button class="btn sm sec" data-ol-correction="'+i+'">Corriger cette position</button></div>').join(''):'<p class="small mut">Aucune erreur d’ouverture documentée pour cette couleur. Analyse tes parties importées pour créer des corrections. Un coup hors répertoire n’est pas nécessairement mauvais.</p>';
}
function olStart(mode,rep=curRep()){
 if(!['review','exam'].includes(mode)||!REP[rep])return;
 const R=REP[rep],nodes=olNodes(rep,R),queue=C.openingLabQueue(nodes,S,R.side,mode);
 if(!queue.length||mode==='exam'&&queue.length<3){toast('Pas assez de positions disponibles.');return;}
 if(op.loading||(op.line&&!op.finished&&opMode!=='explore'))resetOpening();
 om={lab:true,mode,rep,side:R.side,queue,index:0,results:[],unsaved:false};
 $('opDevCard').classList.add('hide');$('opMyRepDetails').classList.add('hide');
 $('omPanel').classList.remove('hide');$('opAdvanced').classList.add('hide');$('opStandardLayout').classList.add('hide');
 $('omPanel').scrollIntoView?.({block:'start'});olLoad(om);
}
function olLoad(s){
 const node=s.queue[s.index],pos=C.openingPosition(Chess,node.prefix,node.prefix.length);
 if(!pos||pos.c.turn()!==s.side){omClose();return;}
 Object.assign(s,{c:pos.c,prefix:node.prefix.slice(),last:pos.last,done:false,correct:false,lock:false,helped:false,hints:0,errors:0,lines:REP[s.rep].lines});
 $('omExplanation').textContent='';whyPanel('om');olRender(s);omFeedback('info','Trouve une réponse de ton répertoire dans cette position.');
}
function olRender(s){
 $('omTitle').textContent=s.mode==='exam'?'Examen de maîtrise':'Révision de positions';
 $('omName').textContent=REP[s.rep].name+' · '+(s.index+1)+' / '+s.queue.length;
 $('omTurn').textContent=s.done?'Position terminée':'À toi de jouer';
 $('omHistory').textContent='Coups précédents · '+s.prefix.map(C.frenchSan).join(' ');
 $('omHint').classList.toggle('hide',s.mode==='exam');$('omHint').disabled=s.mode==='exam'||s.done;
 $('omHint').textContent='Indice';$('omReplay').classList.add('hide');$('omContinue').classList.add('hide');$('omTransition').classList.add('hide');
 $('olNext').classList.toggle('hide',!s.done);$('olNext').textContent=s.results.length===s.queue.length?'Terminer':'Position suivante';
 $('olScore').classList.remove('hide');$('olScore').textContent=s.results.length+' / '+s.queue.length+' terminées · '+s.results.filter(Boolean).length+' sans aide';
 omBoard.flip(s.side);omBoard.setChess(s.c,s.last,s.done&&s.correct?'solution':null);
}
function olMove(s,mv){
 if(om!==s||s.done||s.lock||view!=='open')return;
 const before=s.c.fen(),m=new Chess(before).move(mv);if(!m)return;
 const node=s.queue[s.index],correct=node.children.some(b=>b.san===m.san);
 if(correct){s.last=s.c.move(mv);s.prefix.push(m.san);}
 const clean=correct&&!s.helped;s.correct=correct;s.done=true;s.results.push(clean);
 const old=JSON.parse(JSON.stringify(S.openingLab)),trophies=JSON.parse(JSON.stringify(S.trophies));
 const stored=C.recordOpeningLab(S,node.key,clean);
 const finished=s.results.length===s.queue.length,score=s.results.filter(Boolean).length;
 let earned=false;
 if(stored&&!s.unsaved&&finished&&s.mode==='exam'&&C.recordOpeningLabExam(S,s.rep,score)&&score===3)earned=C.unlockTrophy(S,'opening','opening-lab-'+s.rep,'Maîtrise · '+REP[s.rep].name,2);
 const saved=stored&&saveDaily(correct?'ln':null);
 if(!saved){s.unsaved=true;S.openingLab=old;S.trophies=trophies;}else if(earned)announceTrophy('opening','opening-lab-'+s.rep);
 olRender(s);
 const expected=C.frenchSan(node.children[0].san);
 omFeedback(correct?'ok':'info',(correct?'Réponse du répertoire validée.':'Ce coup est légal. Le répertoire propose '+expected+'.')+(finished?' Bilan : '+score+'/'+s.queue.length+' sans aide.':'')+(!saved?' Résultat non enregistré.':''));
 const note=G.describe(before,correct?m:node.children[0].san,'opening');
 if(note)whyPanel('om',[{...note,label:correct?'Ton coup':'Coup du répertoire'}],{side:s.side});
}
function olNext(){
 const s=om;if(!s?.lab||!s.done)return;
 if(s.results.length===s.queue.length){omClose();return;}
 s.index++;olLoad(s);
}
$('olNext').onclick=olNext;$('olReview').onclick=()=>olStart('review');$('olExam').onclick=()=>olStart('exam');
$('olTreeOpen').onclick=()=>{opSetMode('explore');if(!op.line)opStart(0);$('opTree').open=true;$('opTree').scrollIntoView?.({block:'nearest'});};
$('opTreeRoot').onclick=()=>opSeek(0);
$('opTreeBody').addEventListener('click',e=>{const b=e.target.closest('[data-tree-i]');if(b)olTreeJump(+b.dataset.treeI,+b.dataset.treePly);});
$('olErrors').addEventListener('click',e=>{const b=e.target.closest('[data-ol-correction]'),p=b&&olPersonal[+b.dataset.olCorrection]?.p;if(p){go('coach');ciStart(p);}});
$('olAnalyze').onclick=()=>openPersonal('op');

/* ---------- Problèmes ---------- */
const THEMES = [['all', 'Tous'], ['weak', 'Mes points faibles'], ['review','À revoir'], ['mate2', 'Mat en 2'], ['mate3', 'Mat en 3+'], ['fork', 'Fourchette'], ['disc', 'Découverte'], ['sac', 'Sacrifice'], ['promo', 'Promotion'], ['end', 'Finale'], ['mat', 'Gain de matériel'], ['master', 'Parties de maîtres']];
const TH_BITS = ['mate1', 'mate2', 'mate3', 'fork', 'disc', 'sac', 'promo', 'end', 'mat'];
const thName = t => t==='mate1'?'Mat en 1': (THEMES.find(x => x[0] === t) || [t, t])[1];
let LDB = [];
let ldbPromise=null;
function loadPuzzleDb(){
 if(!ldbPromise){
  const meter=typeof workMeter!=='undefined'?workMeter:null;
  meter?.update('puzzles','Chargement des positions…');
  ldbPromise=fetch('puzzles-db.json').then(r=>{if(!r.ok)throw Error('Base indisponible');return r.json();}).then(d=>{if(!Array.isArray(d)||!d.length)throw Error('Base vide');LDB=d;return true;}).catch(()=>{ldbPromise=null;return false;}).finally(()=>meter?.end('puzzles'));
 }
 return ldbPromise;
}
let pzRequest=0;let pzMode='ranked';
let pz = { src: 'base', th: 'all', minePhase:'all',mineMode:'ready',mineLast:null, p: null, ply: 0, c: null, failed: false, done: false, lock: false };
const pzBoard = new Board($('pzBoard'), { color: () => pz.solver, canMove: () => pz.p && !pz.done && !pz.lock && pz.c.turn() === pz.solver, onMove: m => pzMove(m) });
function weakThemes() {
  const st = S.th || {}; return Object.keys(st).filter(t => st[t].n >= 4).sort((a, b) => st[a].ok / st[a].n - st[b].ok / st[b].n).slice(0, 2);
}
function openPersonal(phase='all'){
  if(tcSession)tcStop(false);
  pz={...pz,src:'mine',minePhase:phase,mineMode:'ready',mineLast:null,p:null};
  go('puz');$('pzFilters').open=true;
}
function renderPersonal(){
  const panel=$('pzPersonal'),replay=pz.p?.replay||pz.src==='mine'&&pz.mineMode==='replay';panel.classList.toggle('hide',pz.src!=='mine');
  $('pzDesk').classList.toggle('hide',!!tcSession?.timed||!tcSession&&!replay&&pzMode==='exam');
  const effective=tcSession||replay?'practice':pzMode;const theme=pz.src==='mine'?'Mes parties':pz.th==='all'?'':thName(pz.th);
  $('pzFilterLabel').textContent=(theme?' · '+theme:'')+' · '+({ranked:'Classé',practice:'Libre',exam:'Examen'}[effective]||'Classé');$('pzMode').value=effective;$('pzMode').disabled=replay;$('pzHint').disabled=effective==='exam';$('pzSol').disabled=effective==='exam';
  if(tcSession){$('pzHint').disabled=tcSession.timed||pz.done;$('pzSol').disabled=tcSession.timed||pz.done;$('pzAna').disabled=true;return;}
  $('pzAna').disabled=false;if(pz.src!=='mine')return;
  $('pzPhase').value=pz.minePhase||'all';$('pzPersonalMode').value=pz.mineMode||'ready';
  const q=C.personalQueue(S,pz.minePhase||'all',pz.mineMode||'ready'),c=q.counts;
  $('pzPersonalCounts').textContent=c.new+' nouvelles · '+c.due+' à revoir · '+(c.later+c.completed)+' déjà travaillées';
}
function personalLesson(p){
 if(!p?.coachEvidence)return '';
 const ev=p.coachEvidence,c=new Chess(p.fen),played=c.move(uciObj(ev.played));
 const best=new Chess(p.fen).move(uciObj(ev.best||p.moves[0]));
 const detail=C.coachMoveFacts(Chess,p.fen,ev.played,ev.best,null,p.coachPhase);
 return played&&best?(p.src.startsWith('Correction de revue')?'Dans la position étudiée, le coup joué était ':'Dans ta partie, tu as joué ')+played.san+'. Coup recommandé : '+best.san+'. Indice pédagogique : '+Math.round(ev.before)+' → '+Math.round(ev.after)+'/100 après ton coup.'+(detail?.threats.length?' '+detail.threats.join(' '):''):'';
}
function showPersonalLesson(p){
 const msg=personalLesson(p);$('pzLesson').textContent=msg;$('pzLesson').classList.toggle('hide',!msg);
}
$('pzPhase').onchange=()=>{pz={...pz,minePhase:$('pzPhase').value,mineLast:null,p:null};pzInit();};
$('pzPersonalMode').onchange=()=>{pz={...pz,mineMode:$('pzPersonalMode').value,mineLast:null,p:null};pzInit();};
function pzInit() {
  document.querySelectorAll('#pzSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === pz.src));
  $('pzThemes').classList.toggle('hide', pz.src !== 'base');
  $('pzThemes').innerHTML = THEMES.map(([k, l]) => `<button data-t="${k}" aria-pressed="${k === pz.th}">${esc(l)}</button>`).join('');
  renderPersonal();$('pzMineN').textContent = S.mine.length; $('pzElo').textContent = Math.round(S.pzElo); $('pzRun').textContent = S.pzRun; $('pzToday').textContent = today().pz;
  renderThemeStats();tcRender();
  if (!pz.p&&!tcSession) pzNext();
}
function renderThemeStats() {
  const st = S.th || {}, ks = Object.keys(st).filter(k => st[k].n);
  const counts=(S.attempts||[]).reduce((a,x)=>(a[x.kind]=(a[x.kind]||0)+1,a),{}); const attemptSummary='<div class="small mut">Tentatives : '+(counts.clean||0)+' sans aide · '+(counts.retry||0)+' après erreur · '+(counts.hint||0)+' avec indice · '+(counts.abandoned||0)+' solutions affichées</div>';
  $('pzThStats').innerHTML = attemptSummary + (ks.length ? ks.sort((a, b) => st[b].n - st[a].n).map(k => { const p = Math.max(0,Math.min(100,Math.round(st[k].ok / st[k].n * 100))); return `<div class="hbar" style="grid-template-columns:8.5em minmax(0,1fr) 5.4em"><span>${esc(thName(k))}</span><div class="bar"><i style="width:${p}%;background:${p >= 70 ? 'var(--ok)' : p < 50 ? 'var(--acc)' : 'var(--pri)'}"></i></div><b class="tiny">${p} % · ${st[k].n}</b></div>`; }).join('') : '<p class="small mut" style="margin:0">Résous quelques problèmes : tes réussites par thème apparaîtront ici.</p>');
}
function ldbObj(i) { const p = LDB[i]; return { key: 'L' + i, fen0: p[0], pre: p[1], moves: p[2].split(' '), rating: p[3], th: TH_BITS.filter((t, k) => p[4] & (1 << k)), src: 'Lichess', mate: p[4] & 7 ? 1 : 0 }; }
function pzPick() {
  if (pz.src === 'mine') {
    const q=C.personalQueue(S,pz.minePhase||'all',pz.mineMode||'ready').items;
    if(!q.length)return null;
    const prev=q.findIndex(x=>x.key===pz.mineLast),entry=q[(prev+1)%q.length];
    return {...entry.p,key:entry.key,th:entry.p.th||[],coachPhase:entry.phase};

  }
  const R = S.pzElo; let th = pz.th;
  if(th==='review'){const due=Object.entries(S.pzReview||{}).filter(([,v])=>v.due<=Date.now()).sort((a,b)=>a[1].due-b[1].due);for(const [k] of due){if(k[0]==='L'&&LDB[+k.slice(1)])return ldbObj(+k.slice(1));if(k[0]==='b'&&PUZ[+k.slice(1)]){const p=PUZ[+k.slice(1)];return {key:k,fen:p[0],moves:p[1].split(' '),rating:p[2],src:p[3],mate:p[4],th:[]};}if(k[0]==='m'){const p=S.mine.find(x=>'m'+x.id===k);if(p)return {...p,key:k,th:p.th||[]};}}return null;}
  if (th === 'weak') { const w = weakThemes(); th = w.length ? w[Math.floor(Math.random() * w.length)] : 'all'; }
  if (th === 'master' || !LDB.length) {
    const all=PUZ.map((p,i)=>({i,d:Math.abs(p[2]-R)})).sort((a,b)=>a.d-b.d);
    const fresh=all.filter(x=>!S.pzDone['b'+x.i]).slice(0,8),replay=!fresh.length,cand=replay?all.slice(0,8):fresh;
    const x=cand[Math.floor(Math.random()*cand.length)];if(!x)return null;const p=PUZ[x.i];
    return {key:'b'+x.i,fen:p[0],moves:p[1].split(' '),rating:p[2],src:p[3]+(replay?' · rejeu libre':''),mate:p[4],th:p[4]?['mate2']:[],replay};
  }
  const bit = TH_BITS.indexOf(th === 'mate3' ? 'mate3' : th);
  const okTh = i => th === 'all' || (LDB[i][4] & (1 << bit)) || (th === 'mate2' && (LDB[i][4] & 1));
  let best = [];
  for (let w = 100; w <= 1600 && best.length < 12; w *= 2) {
    best = [];
    for (let i = 0; i < LDB.length; i++) if (!S.pzDone['L' + i] && Math.abs(LDB[i][3] - R) <= w && okTh(i)) best.push(i);
  }
  if (!best.length) return null;
  return ldbObj(best[Math.floor(Math.random() * best.length)]);
}
async function pzNext(forced=null) {
  whyPanel('pz');
  if(tcSession&&!forced?.tactical)tcStop(false);
  if(!forced?.tactical)$('pzNext').textContent='Suivant';
  eng.cancel('pzAlt');const request=++pzRequest;pz=Object.assign({},pz,{mineLast:pz.src==='mine'?(pz.p?.key||pz.mineLast):null,p:null,lock:true});showPersonalLesson(null);renderPersonal();
  await loadPuzzleDb();if(request!==pzRequest)return;if(!tcSession)tcRender();
  const p = forced?.key&&(forced?.fen||forced?.fen0)&&Array.isArray(forced.moves)?forced:pzPick();
  if (!p) { pz.p = null; pzBoard.set(START); setFb('pzFb', 'info', pz.src === 'mine' ? (S.mine.length ? 'Aucun exercice correspondant à ces filtres. Change de phase, rejoue une correction ou analyse d\'autres parties.' : 'Aucun exercice tiré de tes parties : touche « Analyser mes parties » ci-dessous.') : pz.th==='review'?'Aucune révision échue pour le moment. Choisis un autre thème.':'Plus de problème dans ce thème à ton niveau. Choisis un autre thème.'); $('pzRating').textContent = '—'; $('pzSrc').textContent = ''; return; }
  pz = Object.assign({}, pz, { p, mode:p.tactical?'practice':p.replay||pz.src==='mine'&&pz.mineMode==='replay'?'practice':pzMode, ply: 0, failed: false, done: false, lock: true, hint: 0, t0: Date.now() });
  renderPersonal();
  const tags = (tcSession?.timed?[]:p.th || []).filter(t => t !== 'mate1').map(thName);
  $('pzRating').textContent = p.rating; $('pzSrc').textContent = (p.src ? 'Source : ' + p.src : '') + (tags.length ? ' · ' + tags.join(', ') : '');
  if (p.fen0) {
    pz.c = new Chess(p.fen0); pz.solver = pz.c.turn() === 'w' ? 'b' : 'w'; pzBoard.flip(pz.solver); pzBoard.setChess(pz.c);
    setFb('pzFb', 'info', 'L\'adversaire joue…');
    await sleep(600); if (pz.p !== p) return;
    const m = pz.c.move(uciObj(p.pre)); pzBoard.setChess(pz.c, m);
  } else { pz.c = new Chess(p.fen); pz.solver = pz.c.turn(); pzBoard.flip(pz.solver); pzBoard.setChess(pz.c); }
  pz.lock = false;mobile.soon();
  const n = Math.ceil(p.moves.length / 2);
  setFb('pzFb', 'info', `<span class="turn ${pz.solver}"></span><span><b>${pz.solver === 'w' ? 'Les blancs' : 'Les noirs'} jouent</b>${p.mate&&!tcSession?.timed ? ' et matent' : p.key.startsWith('m')?' et trouvent le meilleur coup proposé':' et gagnent'}${n > 1 ? ' · ' + n + ' coups à trouver' : ''}</span>`);
}
function pzResult(ok) {
  if(pz.p.tactical)return 0;
  if(pz.p.replay||pz.src==='mine'&&pz.mineMode==='replay'&&S.pzDone[pz.p.key])return 0;
  const R = S.pzElo, P = pz.p.rating, E = 1 / (1 + Math.pow(10, (P - R) / 400));
  const delta = pz.mode==='practice'?0:Math.round(24 * ((ok ? 1 : 0) - E));
  S.pzElo = Math.max(400, R + delta);
  S.pzRun = ok ? S.pzRun + 1 : 0; S.pzDone[pz.p.key] = ok ? 1 : 2;
  S.pzReview=S.pzReview||{};S.pzReview[pz.p.key]=C.reviewSchedule(S.pzReview[pz.p.key],ok?'clean':'retry');
  S.th = S.th || {};
  (pz.p.th || []).filter(t => t !== 'mate1').forEach(t => { const x = S.th[t] = S.th[t] || { n: 0, ok: 0 }; x.n++; if (ok) x.ok++; });
  const k = todayKey(); S.pzHist = S.pzHist || []; const last = S.pzHist[S.pzHist.length - 1];
  if (last && last[0] === k) last[1] = Math.round(S.pzElo); else S.pzHist.push([k, Math.round(S.pzElo)]);
  if (S.pzHist.length > 365) S.pzHist.shift();
  save(); renderThemeStats();renderPersonal();
  return delta;
}
async function pzMove(mv) {
  const session=pz; if(!pz.p||pz.lock||pz.done||tcExpired())return;
  const exp = pz.p.moves[pz.ply], uci = mv.from + mv.to + (mv.promotion || '');
  const test = new Chess(pz.c.fen()); const tm = test.move(mv);
  let ok = uci === exp || (tm && test.in_checkmate());
  let alternate=false;
  if(!ok&&tm&&eng.ok){
    pz.lock=true;setFb('pzFb','info','Vérification de ta variante avec Stockfish…');
    const fen=pz.c.fen(),side=pz.c.turn()==='w'?1:-1;
    const a=await eng.run(fen,{depth:15,searchmoves:[exp],key:'pzAlt',urgent:true});
    if(pz!==session||!pz.p||pz.done||tcExpired())return;
    const b=await eng.run(fen,{depth:15,searchmoves:[uci],key:'pzAlt',urgent:true});
    if(pz!==session||!pz.p||pz.done||tcExpired())return;pz.lock=false;
    const ar=a?.lines[0],br=b?.lines[0], remaining=pz.p.moves.length-pz.ply;
    if(ar?.d>=15&&br?.d>=15&&ar.pv[0]===exp&&br.pv[0]===uci){
      const sameMate=ar.s.mate!==undefined&&br.s.mate!==undefined&&ar.s.mate*side>0&&br.s.mate*side>0&&Math.abs(br.s.mate)<=Math.abs(ar.s.mate);
      const comparable=ar.s.cp!==undefined&&br.s.cp!==undefined&&br.s.cp*side>=ar.s.cp*side-20;
      const pv=br.pv.slice(0,remaining);
      if((sameMate||comparable)&&pv.length===remaining&&C.legalLine(Chess,fen,pv,true)){
        pz.p={...pz.p,moves:[...pz.p.moves.slice(0,pz.ply),...pv]};ok=true;alternate=true;
      }
    }
    if(!a||!b||!ar||!br||ar.d<15||br.d<15){setFb('pzFb','info',tcSession?.timed?'Vérification indisponible : réessaie.':'Vérification indisponible : réessaie ou suis la solution proposée.');pzBoard.render();return;}
  }
  if (!ok) {
    mobile.soon();pzBoard.render();pzBoard.reject(mv.to);
    if (!pz.failed) { pz.failed = true; const d = pzResult(false); $('pzElo').textContent = Math.round(S.pzElo); if(!pz.p.tactical)$('pzRun').textContent = 0; setFb('pzFb', 'bad', `✗ ${tm ? esc(C.frenchSan(tm.san)) : 'Ce coup'} ne marche pas ${pz.p.tactical?'':'('+d+' Elo)'}. Cherche encore${tcSession?.timed?'.':' ou regarde la solution.'}`); }
    else setFb('pzFb', 'bad', tcSession?.timed?'✗ Toujours pas. Cherche encore.':'✗ Toujours pas. Essaie « Indice ».');
    return;
  }
  const m = pz.c.move(mv); pz.ply++;mobile.soon(); pzBoard.setChess(pz.c, m,pz.c.in_checkmate()?'mate':'solution');
  if (pz.ply >= pz.p.moves.length || pz.c.in_checkmate()) return pzSolved();
  setFb('pzFb', 'ok', (alternate?'✓ Variante équivalente (analyse Stockfish) : ':'✓ ') + esc(C.frenchSan(m.san)) + ' — continue !');
  pz.lock = true; await sleep(450); if(pz!==session||!pz.p||pz.done||tcExpired())return;
  const r = pz.c.move(uciObj(pz.p.moves[pz.ply])); pz.ply++; pz.lock = false;mobile.soon(); pzBoard.setChess(pz.c, r,pz.c.in_checkmate()?'mate':'unknown');
  if (pz.ply >= pz.p.moves.length) return pzSolved();
}
function pzSolved() {
 mobile.soon();
  if(pz.p?.tactical){if(!tcExpired())tcFinish(pz.failed||pz.hint?'assisted':'clean');return;}
  pz.done = true;tacticalIdeas(); S.attempts=S.attempts||[]; S.attempts.push({at:Date.now(),kind:pz.hint?'hint':pz.failed?'retry':'clean'});S.attempts=S.attempts.slice(-3000); let msg = '✓ Résolu en ' + Math.round((Date.now() - pz.t0) / 1000) + ' s !';
  if (!pz.failed) { const d = pzResult(true); msg += pz.mode==='practice'?' · entraînement libre':` +${d} Elo`; } else msg += ' (après une erreur)';
  renderThemeStats();if(!pz.c.in_check()&&!pzBoard.last?.promotion)sfx('ok',.23); const xp=bump('pz',{id:pz.p.key,eligible:!pz.failed&&!pz.hint&&!pz.p.replay&&!(pz.src==='mine'&&pz.mineMode==='replay')}); if(xp)msg+=' · +'+xp+' XP'; $('pzElo').textContent = Math.round(S.pzElo); $('pzRun').textContent = S.pzRun; $('pzToday').textContent = today().pz; $('pzMineN').textContent = S.mine.length;
  setFb('pzFb', 'ok', msg + ' Touche « Suivant ».');showPersonalLesson(pz.p);
  if (S.pzAuto) {const session=pz;setTimeout(() => { if (pz===session&&pz.done&&view==='puz'&&$('mGen').classList.contains('hide')) pzNext(); }, 1400);}
}
$('pzMode').onchange=()=>{pzMode=$('pzMode').value;$('pzHint').disabled=pzMode==='exam';$('pzSol').disabled=pzMode==='exam';pz.p=null;pzNext();};
$('pzNext').onclick = () => tcSession?tcNext():pzNext();
$('pzSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pz.src = b.dataset.k; pz.mineLast=null;pz.p = null; pzInit(); });
$('pzThemes').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pz.th = b.dataset.t; pz.p = null; pzInit(); });
$('pzAuto').checked = !!S.pzAuto; $('pzAuto').onchange = () => { S.pzAuto = $('pzAuto').checked; save(); };
$('pzHint').onclick = () => { if (!pz.p || pz.done || pz.lock || pz.mode==='exam'||tcSession?.timed) return; const u = pz.p.moves[pz.ply]; if (!pz.failed) { pz.failed = true; pzResult(false); $('pzElo').textContent = Math.round(S.pzElo); } pz.hint++; if (pz.hint === 1) { pzBoard.sel = u.slice(0, 2); pzBoard.render(); setFb('pzFb', 'info', 'Indice : joue avec la pièce sélectionnée.'); } else { pzBoard.arrows([{ from: u.slice(0, 2), to: u.slice(2, 4) }]); setFb('pzFb', 'info', 'Le coup est indiqué par la flèche.'); } };
$('pzSol').onclick = async () => {
  if (!pz.p || pz.done || pz.lock || pz.mode==='exam'||tcSession?.timed) return; if(pz.p.tactical){tcFinish('skip');return;} if (!pz.failed) { pz.failed = true; pzResult(false); }
  S.attempts=S.attempts||[];S.attempts.push({at:Date.now(),kind:'abandoned'});S.attempts=S.attempts.slice(-3000);save(); const session=pz; pz.lock = true; pz.done = true; const startFen = pz.c.fen(), rest = pz.p.moves.slice(pz.ply);
  while (pz.ply < pz.p.moves.length) { const m = pz.c.move(uciObj(pz.p.moves[pz.ply])); pz.ply++; pzBoard.setChess(pz.c, m,'solution'); pzBoard.arrows([{ from: m.from, to: m.to }]); await sleep(750); if(pz!==session||!pz.p)return; }
  pz.lock = false; $('pzElo').textContent = Math.round(S.pzElo); $('pzRun').textContent = 0;
  renderThemeStats();tacticalIdeas();showPersonalLesson(pz.p);setFb('pzFb', 'info', 'Solution : ' + esc(pvSan(startFen, rest)) + '. Touche « Suivant ».');
};
$('pzAna').onclick = () => { if (!tcSession&&pz.p) { const c = pz.p.fen0 ? (() => { const x = new Chess(pz.p.fen0); x.move(uciObj(pz.p.pre)); return x.fen(); })() : pz.p.fen; anaLoadFen(c); go('ana'); } };

/* V4.8 : séance de cinq positions distinctes ; le mode classé reste indépendant. */
let tcSession=null,tcTimer=null;
const tcLabels={mix:'Séance adaptative',combo:'Combinaisons longues',review:'Révisions ciblées',timed:'Défi chronométré'};
function tcPool(){
 return [...LDB.map((_,i)=>ldbObj(i)),...PUZ.map((p,i)=>({key:'b'+i,fen:p[0],moves:p[1].split(' '),rating:p[2],src:p[3],mate:p[4],th:p[4]?['mate2']:[]})),...S.mine.map(p=>({...p,key:'m'+p.id,th:p.th||[]}))];
}
function tcRender(){
 const s=tcSession,active=!!s;
 $('tcSetup').classList.toggle('hide',active);$('tcActive').classList.toggle('hide',!active);
 $('pzFilters').classList.toggle('hide',active);$('pzPersonalTools').classList.toggle('hide',active);
 const mineKeys=new Set(S.mine.map(p=>'m'+p.id));
 const due=Object.keys({...S.pzReview,...S.tactical.items}).filter(k=>(/^L\d+$/.test(k)&&+k.slice(1)<LDB.length||/^b\d+$/.test(k)&&+k.slice(1)<PUZ.length||mineKeys.has(k))&&C.tacticalDue(S,k,Date.now())).length;
 const weak=C.tacticalWeak(S).map(thName);
 $('tcAdvice').textContent=(due?due+' révisions échues':'Aucune révision échue')+(weak.length?' · À renforcer : '+weak.join(', '):'');
 const items=Object.entries(S.tactical.themes);
 $('tcStats').innerHTML=items.length?items.sort((a,b)=>a[1].clean/a[1].n-b[1].clean/b[1].n).map(([k,r])=>'<div class="tc-stat"><span>'+esc(thName(k))+'</span><b>'+Math.round(100*r.clean/r.n)+' % · '+r.clean+'/'+r.n+' sans aide</b></div>').join(''):'<p class="small mut">Les résultats de tes séances apparaîtront ici.</p>';
 if(!s)return;
 $('tcTitle').textContent=tcLabels[s.mode]+(s.timed?' · 90 s par position':'');
 $('tcProgress').textContent=s.results.length+' / '+s.total+' terminés · '+s.results.filter(r=>r==='clean').length+' sans aide';
 $('tcTarget').textContent='Niveau visé : '+s.target;
 $('tcClock').textContent=s.timed&&s.deadline&&!pz.done?Math.max(0,Math.ceil((s.deadline-Date.now())/1000))+' s':'';
}
function tcStop(reset=true){
 if(!tcSession)return;
 clearTimeout(tcTimer);tcTimer=null;tcSession=null;++pzRequest;eng.cancel('pzAlt');
 pz={...pz,p:null,done:false,lock:false};tcRender();if(reset&&view==='puz')pzInit();
}
async function tcStart(mode,timed=false,seconds=90){
 if(!['mix','combo','review'].includes(mode))return;
 tcStop(false);++pzRequest;eng.cancel('pzAlt');const current={mode,timed:!!timed,seconds:[10,20,45,90].includes(seconds)?seconds:90,total:5,target:Math.max(600,Math.min(3000,Math.round(S.pzElo))),seen:[],results:[],deadline:0};
 tcSession=current;$('tcMenu').open=true;pz={...pz,src:'base',th:'all',p:null};tcRender();
 await loadPuzzleDb();if(tcSession!==current||view!=='puz')return;
 current.pool=tcPool();
 if(mode==='review')current.total=Math.min(5,current.pool.filter(p=>C.tacticalDue(S,p.key,Date.now())).length);
 if(!current.total){tcStop();toast('Aucune révision disponible pour le moment.');return;}
 await tcNext();
}
function tcTick(s,p){
 clearTimeout(tcTimer);if(tcSession!==s||pz!==p||p.done||view!=='puz')return;
 if(Date.now()>=s.deadline){tcFinish('timeout');return;}
 $('tcClock').textContent=Math.ceil((s.deadline-Date.now())/1000)+' s';
 tcTimer=setTimeout(()=>tcTick(s,p),Math.min(250,Math.max(1,s.deadline-Date.now())));
}
function tcExpired(){if(tcSession?.timed&&tcSession.deadline&&Date.now()>=tcSession.deadline&&!pz.done){tcFinish('timeout');return true;}return false;}
function tcFinish(kind){
 mobile.soon();
 const s=tcSession;if(!s||!pz.p?.tactical||pz.done)return;
 clearTimeout(tcTimer);tcTimer=null;pz.done=true;pz.lock=false;eng.cancel('pzAlt');s.deadline=0;
 const old=JSON.parse(JSON.stringify(S.tactical)),trophies=JSON.parse(JSON.stringify(S.trophies));
 const stored=C.recordTactical(S,pz.p,kind);
 s.results.push(kind);s.unsaved=s.unsaved||!stored;s.target=C.tacticalTarget(s.target,kind);
 const score=s.results.filter(r=>r==='clean').length,finished=s.results.length===s.total;
 let trophy=false;const mode=s.timed?'timed':s.mode;
 if(stored&&!s.unsaved&&finished&&s.total===5&&C.recordTacticalSession(S,mode,score)&&score>=3)trophy=C.unlockTrophy(S,'tactical','tactical-'+mode,tcLabels[mode],score===5?2:1);
 const saved=stored&&saveDaily(['clean','assisted'].includes(kind)?'pz':null);
 if(!saved){s.unsaved=true;S.tactical=old;S.trophies=trophies;}else if(trophy)announceTrophy('tactical','tactical-'+mode);
 tcRender();pzBoard.render();tacticalIdeas(['skip','timeout'].includes(kind));$('pzHint').disabled=true;$('pzSol').disabled=true;
 const description={clean:'✓ Résolu sans aide.',assisted:'✓ Résolu avec aide ou après erreur.',skip:'Position passée : à revoir.',timeout:'Temps écoulé : à revoir.'}[kind];
 const solution=['skip','timeout'].includes(kind)?' Suite proposée : '+pvSan(pz.c.fen(),pz.p.moves.slice(pz.ply),30)+'.':'';
 setFb('pzFb',kind==='clean'||kind==='assisted'?'ok':'info',esc(description+solution+(finished?' Bilan : '+score+'/'+s.total+' sans aide.':'')+(!saved?' Résultat non enregistré.':'')));
 $('pzNext').textContent=finished?'Terminer':'Suivant';showPersonalLesson(pz.p);
}
async function tcNext(){
 const s=tcSession;if(!s||!s.pool||s.loading)return;
 if(pz.p?.tactical&&!pz.done){if(!pz.lock&&!tcExpired())tcFinish('skip');return;}
 if(s.results.length>=s.total){tcStop();return;}
 const p=C.tacticalPick(s.pool,S,s.mode,s.target,s.seen);
 if(!p){tcStop();toast('Plus de position disponible pour cette séance.');return;}
 s.seen.push(p.key);s.deadline=0;s.loading=true;$('pzNext').textContent='Passer';
 await pzNext({...p,tactical:true});s.loading=false;
 if(tcSession!==s||!pz.p?.tactical||pz.p.key!==p.key)return;
 if(s.timed){s.deadline=Date.now()+(s.seconds||90)*1000;tcTick(s,pz);mobile.soon();}
 tcRender();
}
$('tcStart').onclick=()=>tcStart($('tcMode').value||'mix',$('tcTimed').checked);
$('tcStop').onclick=()=>tcStop();

/* Revue automatique d'une partie (sert aussi à créer les exercices) */
let genStop = false, reviewBusy=false;
async function reviewGame(g, depth, onProg) {
  const c = new Chess(); if(!C.safeFen(Chess,g.start||START)||!c.load(g.start||START)||!Array.isArray(g.m)||g.m.length>1500)return null; const fens = [c.fen()], mvs = [], terminal=[c.game_over()];
  for (const s of g.m) { const m = c.move(s); if (!m) return null; mvs.push(m); fens.push(c.fen());terminal.push(c.game_over()); }
  const ev = [];let history='';
  for (let i = 0; i < fens.length; i++) {
    if (genStop) return null;
    if(i){const m=mvs[i-1];history+=(history?' ':'')+m.from+m.to+(m.promotion||'');}
    const tc = new Chess(fens[i]);
    if (terminal[i]) { ev.push({ s: tc.in_checkmate() ? { mate: 0, cp: tc.turn() === 'w' ? -10000 : 10000 } : { cp: 0 }, pv: [] }); continue; }
    const r = await eng.run(fens[i], { depth, key: 'rev', position:'position fen '+(g.start||START)+(history?' moves '+history:'') });
    if (!r || !r.lines[0]?.s) return null;
    ev.push({ s: r.lines[0]?.s, pv: r.lines[0]?.pv || [r.best], depth:r.lines[0]?.d, requestedDepth:depth });
    onProg && onProg(i + 1, fens.length);
  }
  return { fens, mvs, ev };
}
const evNum = e => { if (!e || !e.s) return 0; if (e.s.mate === 0) return e.s.cp; return Math.max(-1500, Math.min(1500, scoreNum(e.s))); };
function classify(R) {
  return R.mvs.map((m, i) => {
    const sgn = m.color === 'w' ? 1 : -1;
    const before = evNum(R.ev[i]) * sgn, after = evNum(R.ev[i + 1]) * sgn, loss = before - after;
    const best = R.ev[i].pv[0], played = m.from + m.to + (m.promotion || '');
    if (played === best) return { k: 'best', loss: 0 };
    if (loss >= 300 && before > -400) return { k: 'blunder', loss };
    if (loss >= 140 && before > -400) return { k: 'mistake', loss };
    if (loss >= 60) return { k: 'inacc', loss };
    return { k: 'ok', loss };
  });
}
const isPersonalGame=g=>!!(g&&userName()&&C.gameSide(g,userName()));
function rememberCoach(g,R){
  if(!isPersonalGame(g)||!C.result(g.r))return;
  const me=myColor(g);if(!g.id||!['w','b'].includes(me))return;
  const summary=C.reviewSummary(R,me);if(!summary.n)return;
  S.coachReviews=(S.coachReviews||[]).filter(x=>x.id!==g.id);
  let source='pgn';try{const u=new URL(g.url);if(u.protocol==='https:'&&['chess.com','www.chess.com'].includes(u.hostname)&&/^\/game\/(live|daily)\//.test(u.pathname))source='chesscom';}catch{}
  const diagnostic=C.coachGameDiagnosis(Chess,R,me,source);
  const marks=R.coach||C.analyseMoves(R),errors=[];
  let advantage=false;
  marks.forEach((v,i)=>{
    if(R.mvs[i].color!==me||v.k==='unknown')return;
    if(v.k==='mistake'||v.k==='blunder')errors.push(i);
    if(i>=16&&evNum(R.ev[i])*(me==='w'?1:-1)>=200)advantage=true;
  });
  S.coachReviews.push({id:g.id,at:Date.now(),side:me,...summary,diagnostic,skills:C.gameSkills(Chess,R,me),
   peer:C.gameSkills(Chess,R,me==='w'?'b':'w'),errors,advantage});
  S.coachReviews=S.coachReviews.slice(-100);
}
function nonPawn(fen) { const V = { q: 9, r: 5, b: 3, n: 3 }; let t = 0; for (const ch of fen.split(' ')[0]) { const v = V[ch.toLowerCase()]; if (v) t += v; } return t; }
function harvest(g, R) {
  const cl = classify(R), coach=R.coach||C.analyseMoves(R), me = myColor(g), opp = me === 'w' ? g.b : g.w; let n = 0;
  S.phase = S.phase || { op: { n: 0, e: 0 }, mid: { n: 0, e: 0 }, end: { n: 0, e: 0 } };
  if (!S.phaseDone) S.phaseDone = {};
  if (!S.phaseDone[g.id]) { S.phaseDone[g.id] = 1;
    cl.forEach((x, i) => { if (R.mvs[i].color !== me) return; const ph = i < 24 ? 'op' : nonPawn(R.fens[i]) <= 26 ? 'end' : 'mid'; S.phase[ph].n++; if (x.k === 'blunder' || x.k === 'mistake') S.phase[ph].e++; });
  }
  cl.forEach((x, i) => {
    if (R.mvs[i].color !== me || (![x.k,coach[i].k].some(k=>k==='blunder'||k==='mistake'))) return;
    const e = R.ev[i]; if (!e.pv.length||coach[i].k==='unknown') return;
    const isMate = Number.isFinite(e.s?.mate)&&e.s.mate!==0&&e.s.mate*(me==='w'?1:-1)>0;
    const moves = isMate ? e.pv.slice(0, Math.min(e.pv.length, Math.abs(e.s.mate) * 2 - 1)) : e.pv.slice(0, 1);
    const id = g.id + ':' + i;
    if(!C.legalLine(Chess,R.fens[i],moves,true))return;
    const mark=coach[i],played=R.mvs[i].from+R.mvs[i].to+(R.mvs[i].promotion||'');
    const evidence=mark.before>=mark.after&&played!==moves[0]?{played,best:moves[0],before:mark.before,after:mark.after,ply:i+1}:null;
    if(evidence){
      const {forcing,reply}=C.skillAt(Chess,R,mark,i);
      evidence.tactical=forcing;
      if(reply)evidence.reply=reply;
    }
    const existing=S.mine.find(p=>p.id===id);
    if(existing){
      if(existing.fen===R.fens[i]&&evidence)Object.assign(existing,{moves,mate:isMate?1:0,coachEvidence:evidence,
        coachPriority:Math.round(mark.loss||0),coachPhase:mark.phase});
      return;
    }

    const elo = (me === 'w' ? g.we : g.be) || Math.round(S.pzElo);
    S.mine.push({ id, fen: R.fens[i], moves, rating: elo + (x.k === 'blunder' ? -50 : 100), src: `ta partie contre ${opp} (${g.d}), coup ${Math.floor(i / 2) + 1}`, mate: isMate ? 1 : 0, coachPriority: Math.round(coach[i].loss||0), coachPhase:coach[i].phase,...(evidence?{coachEvidence:evidence}:{}) });
    n++;
  });
  return n;
}
function harvestTraining(g,R){
 let n=0;const marks=R.coach||C.analyseMoves(R);
 marks.forEach((x,i)=>{
  if(R.mvs[i].color!==g.side||!['blunder','mistake'].includes(x.k)||!C.validUci(x.best))return;
  const id=g.id+':'+i,fen=R.fens[i],played=R.mvs[i].from+R.mvs[i].to+(R.mvs[i].promotion||'');
  if(S.mine.some(p=>p.id===id)||!C.legalLine(Chess,fen,[x.best],true)||played===x.best)return;
  S.mine.push({id,fen,moves:[x.best],rating:Math.max(400,Math.min(5000,Math.round(S.pzElo))),src:'entraînement Stockfish · '+new Date(g.at).toLocaleDateString(globalThis.CoachLang?.locale||'fr-FR')+' · demi-coup '+(i+1),mate:0,coachPriority:Math.round(x.loss),coachPhase:x.phase,coachEvidence:{played,best:x.best,before:x.before,after:x.after,ply:i+1}});n++;
 });return n;
}
// Même enregistrement pour les bilans du coach, les notes et les exercices.
function saveBatchReview(g,R){
 const made=harvest(g,R);
 rememberCoach(g,R);S.reviewed[g.id]=1;
 return {made,ok:save()};
}
let coachRefreshDetails=false;
$('pzGen').onclick = async () => {
  const refreshDetails=coachRefreshDetails;coachRefreshDetails=false;
  $('pzPersonalTools').open=true;
  $('pzBackReport').classList.toggle('hide',!refreshDetails);
  if(refreshDetails)$('pzPersonalTools').scrollIntoView?.({block:'start'});
  if(reviewBusy)return toast('Une revue de partie est déjà en cours.');
  if (!eng.ok) return toast('Le moteur n\'est pas prêt.');
  const knownDetails=new Set((S.coachReviews||[]).filter(r=>r.diagnostic&&r.skills).map(r=>r.id));
  const pendingDetails=refreshDetails?new Set(personalReport().pending.map(g=>g.id)):null;
  const mg = comparisonBatch || (refreshDetails?C.recentPersonal(myGames()).filter(g=>pendingDetails.has(g.id)||!knownDetails.has(g.id)):myGames().filter(g=>!S.reviewed[g.id]).slice(-10).reverse());
  comparisonBatch=null;
  if (!mg.length) { $('pzGenTxt').textContent = games.length ? 'Toutes tes parties récentes sont déjà analysées.' : 'Importe tes parties depuis Profil pour analyser tes erreurs.'; if (!games.length) openOnb(2); return; }
  genStop = false; reviewBusy=true; $('pzGen').disabled = true; $('pzGenStop').classList.remove('hide'); $('pzGenBar').classList.remove('hide');
  let made = 0,interrupted=false;
  try { for (let k = 0; k < mg.length && !genStop; k++) {
    const g = mg[k];
    const R = await reviewGame(g, 10, (i, n) => { workMeter.update('games','Partie '+(k+1)+' sur '+mg.length,k+i/n,mg.length);$('pzGenTxt').textContent = `Partie ${k + 1}/${mg.length} contre ${myColor(g) === 'w' ? g.b : g.w} · position ${i}/${n} · ${made} exercice${made > 1 ? 's' : ''} créé${made > 1 ? 's' : ''}`; $('pzGenBar').firstChild.style.width = ((k + i / n) / mg.length * 100) + '%'; });
    if (!R) {interrupted=true;break;}
    const saved=saveBatchReview(g,R);
    if(!saved.ok){interrupted=true;break;}
    made+=saved.made;$('pzMineN').textContent=S.mine.length;
  }}catch(e){interrupted=true;console.warn(e);}
  workMeter.end('games');reviewBusy=false; $('pzGen').disabled = false; $('pzGenStop').classList.add('hide'); $('pzGenBar').classList.add('hide');
  $('pzGenTxt').textContent = interrupted||genStop?`Analyse interrompue · ${made} exercice(s) enregistré(s).`: made > 1 ? `${made} nouveaux exercices tirés de tes parties.` : made ? '1 nouvel exercice tiré de tes parties.' : 'Aucune grosse erreur trouvée : pas de nouvel exercice.';
  if(refreshDetails){
   const report=personalReport();
   $('pzGenTxt').textContent=(interrupted||genStop?'Analyse interrompue. ':'')+report.detailed+' / '+report.total+' bilans complets. Retrouve les résultats dans Coach › Bilan.';
   renderSkillReport();
  }
  if (made) { if(tcSession)tcStop(false);pz={...pz,src:'mine',minePhase:'all',mineMode:'ready',mineLast:null,p:null};if(view==='puz')pzInit(); }renderHome();
};
$('pzBackReport').onclick=()=>navigate('coach/report');
$('pzGenStop').onclick = () => { genStop = true; eng.cancel('rev'); };

/* ---------- Finales ---------- */
const EF=globalThis.CoachFinals;
let eg = {d:null,mode:'legacy',c:null,user:'w',lock:false,over:false,hist:[]},efExam=null;
const egBoard = new Board($('egBoard'), { color: () => eg.user, canMove: () => view==='end'&&eg.d&&!eg.lock&&!eg.over&&!eg.quizActive&&eg.c.turn()===eg.user, onMove: egMove });
const GOALTXT = { mate: 'Mater', promote: 'Promouvoir', draw: 'Défendre' };
let classicFinals=false;
function selectFinals(classic){
 classicFinals=classic;
 $('endChoice').classList.remove('hide');
 $('endGuided').setAttribute('aria-pressed',String(!classic));
 $('endClassics').setAttribute('aria-pressed',String(classic));
 $('efHome').classList.toggle('hide',classic);
 $('egList').classList.toggle('hide',!classic);
}
$('endGuided').onclick=()=>selectFinals(false);
$('endClassics').onclick=()=>selectFinals(true);
function efRender(){
 const r=S.finalCourse,level=Number($('efLevel').value)||1,items=EF.lessons.filter(p=>p.level===level);
 $('efSummary').textContent=EF.lessons.filter(p=>r.lessons[p.id]?.clean).length+' / '+EF.lessons.length+' finales réussies sans aide.';
 $('efLessons').innerHTML=items.map(p=>{const rec=r.lessons[p.id];return '<button class="btn sec ef-item" data-ef-id="'+p.id+'"><span>'+esc(p.name)+'</span><span class="tiny mut">'+esc(rec?.clean?'🏆 Réussie sans aide':rec?.wins?'🥈 Réussie avec aide':'À travailler')+'</span></button>';}).join('');
 const exam=r.exams[level];$('efExamStatus').textContent=exam?'Meilleur résultat : '+exam.best+' / 4 · '+exam.attempts+' tentative(s)'+(exam.best===4?' · 🏆 Niveau validé':''):'Pas encore d’examen pour ce niveau.';
}
function egInit() {
 $('egTot').textContent=EG.length;$('egDone').textContent=EG.filter(e=>S.egDone[e.id]).length;efRender();
 if(eg.d)return;
 selectFinals(classicFinals);
 $('egList').innerHTML=[...new Set(EG.map(e=>e.g))].map(g=>'<div class="eggrp"><h3>'+esc(g)+'</h3><div class="egl">'+EG.filter(e=>e.g===g).map(e=>'<button class="eg" data-id="'+e.id+'"><span class="ck '+(S.egDone[e.id]?'on':'')+'">'+(S.egDone[e.id]?'✓':'')+'</span><span class="nm">'+esc(e.name)+trophyBadge("final",e.id)+'<span class="sb">'+(e.goal==='draw'?'Tu défends : tenir la nulle':e.goal==='mate'?'Objectif : mater':'Objectif : aller à dame')+'</span></span><svg viewBox="0 0 40 40" width="34" height="34"><use href="#p-'+e.fen.split(' ')[1]+(e.goal==='mate'?'k':e.goal==='draw'?'r':'p')+'"/></svg></button>').join('')+'</div></div>').join('');
}
function egClose(){
 eng.cancel('eg');eng.cancel('egh');efExam=null;eg={d:null,mode:'legacy',lock:false,over:false,hist:[]};
 $('egPlay').classList.add('hide');$('egList').classList.remove('hide');$('efHome').classList.remove('hide');$('efQuiz').classList.add('hide');$('efNext').classList.add('hide');
 egInit();
}
function egControls(){
 mobile.soon();
 $('egDesk').classList.toggle('hide',eg.mode==='exam'||!!eg.quizActive);
 const exam=eg.mode==='exam',quiz=eg.quizActive,disabled=eg.lock||quiz||eg.over;
 for(const id of ['egHint','egUndo','egAna','egRestart']){$(id).classList.toggle('hide',exam);$(id).disabled=(id==='egRestart'?false:id==='egAna'?quiz:disabled);}
 $('egUndo').disabled=disabled||!eg.hist.length;
 $('efQuiz').classList.toggle('hide',!quiz);
 $('efExamTrack').classList.toggle('hide',!exam);$('efNext').classList.toggle('hide',!(exam&&eg.over&&efExam&&efExam.index<efExam.items.length));
 $('egBoardTurn').textContent=eg.over?'Position terminée':eg.c.turn()==='w'?'Trait aux blancs':'Trait aux noirs';
}
function egStart(id,mode='legacy',examPosition=null) {
 const d=mode==='exam'?examPosition:mode==='lesson'?EF.lessons.find(x=>x.id===id):EG.find(x=>x.id===id);
 if(!d||!C.safeFen(Chess,d.fen)||C.trainingOutcome(new Chess(d.fen)))return toast('Position indisponible.');
 eng.cancel('eg');eng.cancel('egh');
 if(mode!=='exam')efExam=null;
 eg={d,mode,c:new Chess(d.fen),user:d.fen.split(' ')[1],lock:false,over:false,hist:[],um:0,assisted:false,quizActive:mode==='lesson',quizIndex:0,quizAnswered:false};
 $('endChoice').classList.add('hide');
 $('egList').classList.add('hide');$('efHome').classList.add('hide');$('egPlay').classList.remove('hide');
 $('egName').textContent=mode==='exam'?'Examen · '+d.g:d.name;$('egTip').textContent=mode==='exam'?'Aucune indication pendant l’examen.':d.tip;
 $('egGoal').textContent=GOALTXT[d.goal];$('egGoal').className='goal'+(d.goal==='draw'?' d':'');
 $('efExamTrack').textContent=mode==='exam'?'Position '+(efExam.index+1)+' / 4 · '+efExam.score+' réussie(s)':'';
 egBoard.flip(eg.user);egBoard.setChess(eg.c);egControls();whyPanel('eg');
 if(eg.quizActive){efQuizRender();setFb('egFb','info','Réponds aux deux questions, puis joue la finale.');}
 else egPrompt();
 window.scrollTo(0,0);
}
function egPrompt(){
 const d=eg.d;setFb('egFb','info',esc(d.goal==='draw'?'Tiens '+d.n+' tours complets sans perdre, ou obtiens la nulle.':d.goal==='mate'?'Donne mat à Stockfish.':'Amène ton pion à dame.')+' '+(eg.user==='w'?'Tu joues les Blancs.':'Tu joues les Noirs.'));
}
function efQuizRender(){
 const q=eg.d.quiz[eg.quizIndex];$('efQuestion').textContent='Question '+(eg.quizIndex+1)+' / '+eg.d.quiz.length+' · '+q.question;
 $('efChoices').innerHTML=q.choices.map((x,i)=>'<button class="btn sec" data-ef-choice="'+i+'">'+esc(x)+'</button>').join('');
 $('efExplanation').textContent='';$('efNextQuestion').classList.add('hide');
}
function efAnswer(i){
 if(!eg.quizActive||eg.quizAnswered)return;const q=eg.d.quiz[eg.quizIndex];if(!Number.isInteger(i)||i<0||i>=q.choices.length)return;eg.quizAnswered=true;eg.choice=i;for(const b of $('efChoices').querySelectorAll('button'))b.disabled=true;
 if(i!==q.correct)eg.assisted=true;
 $('efExplanation').textContent=(i===q.correct?'Bonne réponse. ':'Réponse correcte : '+q.choices[q.correct]+'. ')+q.explain;
 $('efNextQuestion').classList.remove('hide');
}
function efQuizNext(){
 if(!eg.quizActive||!eg.quizAnswered)return;eg.quizIndex++;eg.quizAnswered=false;
 if(eg.quizIndex<eg.d.quiz.length)return efQuizRender();
 eg.quizActive=false;egControls();egPrompt();egBoard.setChess(eg.c);
}
function efExamStart(){
 if(!eng.ok&&!eng.booting)return toast('Stockfish doit être disponible pour passer l’examen.');
 const level=Number($('efLevel').value)||1,items=C.finalExamPlan(EF.lessons,level);
 if(items.length!==4||!items.every(p=>C.safeFen(Chess,p.fen)&&!C.trainingOutcome(new Chess(p.fen))))return toast('Examen indisponible.');
 efExam={level,items,index:0,score:0};egStart(items[0].id,'exam',items[0]);
}
function efExamNext(){if(!efExam||!eg.over||eg.mode!=='exam'||efExam.index>=efExam.items.length)return;const p=efExam.items[efExam.index];egStart(p.id,'exam',p);}
function efFinish(ok){
 const old=JSON.parse(JSON.stringify(S.finalCourse)),trophies=JSON.parse(JSON.stringify(S.trophies));
 let earned=false,recorded=false,key='',extra='';
 if(eg.mode==='lesson'){
  key=eg.d.id;recorded=C.recordFinalLesson(S,key,ok,ok&&!eg.assisted);
  if(recorded&&ok)earned=C.unlockTrophy(S,'final',key,eg.d.name,eg.assisted?1:2);
 }else if(efExam){
  efExam.score+=Number(ok&&!eg.assisted);efExam.index++;$('efExamTrack').textContent=efExam.index+' / 4 positions terminées · '+efExam.score+' réussie(s)';
  extra=' · '+efExam.score+' / '+efExam.index+' objectifs atteints.';
  if(efExam.index<efExam.items.length)return extra;
  key='final-exam-'+efExam.level;recorded=C.recordFinalExam(S,efExam.level,efExam.score);
  if(recorded&&efExam.score===4)earned=C.unlockTrophy(S,'final',key,'Examen finales · '+EF.levels[efExam.level],2);
  extra+=' '+(efExam.score===4?'Niveau validé !':'Examen terminé : continue à travailler les positions.') ;
 }
 if(!recorded||!saveDaily(ok&&eg.mode==='lesson'||eg.mode!=='lesson'&&efExam?.score===4?'eg':null)){S.finalCourse=old;S.trophies=trophies;extra+=' Résultat non enregistré.';}
 else {if(earned)announceTrophy('final',key);extra+=' Résultat enregistré.';}
 efRender();return extra;
}
function egCheck(last){
 const d=eg.d,r=C.finalObjective(eg.c,d.goal,eg.user,eg.um,d.n||0,last);if(!r)return false;
 const labels={mate:r.ok?'Échec et mat ! Bravo.':'Tu es mat.',stalemate:'Pat : partie nulle.',material:'Matériel insuffisant : partie nulle.',repetition:'Triple répétition : partie nulle.',fifty:'Règle des 50 coups : partie nulle.',promotion:'Promotion en dame atteinte (victoire non garantie).',held:d.n+' tours complets tenus (nulle théorique non garantie).',limit:'Limite de 60 tours : objectif non atteint.'};
 return egEnd(r.ok,labels[r.reason]);
}
function egEnd(ok,msg) {
 if(eg.over)return true;eg.over=true;eg.lock=false;let extra='',xp=0,earned=false;
 if(eg.mode!=='legacy'){extra=efFinish(ok);}
 else if(ok){if(!S.egDone[eg.d.id])S.egDone[eg.d.id]=1;earned=C.unlockTrophy(S,'final',eg.d.id,eg.d.name,eg.assisted?1:2);xp=bump('eg',{id:eg.d.id,eligible:!eg.assisted});if(earned&&lastBumpSaved)announceTrophy('final',eg.d.id);egInit();}
 setFb('egFb',ok?'ok':'bad',(ok?'✓ ':'✗ ')+esc(msg+extra)+(xp?' · +'+xp+' XP':'')+(earned&&lastBumpSaved?' · '+(eg.assisted?'🥈 Trophée argent !':'🏆 Trophée or !'):''));egControls();return true;
}
function egPosition(){const moves=eg.c.history({verbose:true}).map(m=>m.from+m.to+(m.promotion||''));return 'position fen '+eg.d.fen+(moves.length?' moves '+moves.join(' '):'');}
function egRollback(){const ply=eg.hist.pop();while(eg.c.history().length>ply)eg.c.undo();eg.um=Math.max(0,eg.um-1);egBoard.setChess(eg.c);egControls();finalIdeas();}
async function egMove(mv){
 const session=eg;if(view!=='end'||eg.lock||eg.over||eg.quizActive||!eg.d||eg.c.turn()!==eg.user)return;
 const ply=eg.c.history().length,m=eg.c.move(mv);if(!m)return;eg.hist.push(ply);eg.um++;egBoard.setChess(eg.c,m,eg.c.in_checkmate()?'mate':'unknown');finalIdeas();
 if(egCheck(m))return;
 return egEngineReply(session);
}
async function egEngineReply(session){
 eg.lock=true;egControls();setFb('egFb','info','Coup '+eg.um+' · Stockfish réfléchit…');let r;
 try{r=await eng.run(eg.c.fen(),{movetime:700,key:'eg',position:egPosition(),urgent:true});}catch{}
 if(eg!==session||!eg.d)return;eg.lock=false;
 const om=r&&C.validUci(r.best)?eg.c.move(uciObj(r.best)):null;
 if(!om){egRollback();setFb('egFb','bad','Moteur interrompu : rejoue ton coup. Aucun résultat comptabilisé.');return;}
 egBoard.setChess(eg.c,om,eg.c.in_checkmate()?'mate':'unknown');finalIdeas();if(egCheck(om))return;
 egControls();setFb('egFb','info','À toi · coup '+(eg.um+1)+(eg.d.goal==='draw'?' / '+eg.d.n:''));
}
$('egList').addEventListener('click',e=>{const b=e.target.closest('.eg');if(b)egStart(b.dataset.id);});
$('efLessons').addEventListener('click',e=>{const b=e.target.closest('[data-ef-id]');if(b)egStart(b.dataset.efId,'lesson');});
$('efLevel').onchange=efRender;$('efExamStart').onclick=efExamStart;$('efNext').onclick=efExamNext;
$('efChoices').addEventListener('click',e=>{const b=e.target.closest('[data-ef-choice]');if(b)efAnswer(Number(b.dataset.efChoice));});$('efNextQuestion').onclick=efQuizNext;
$('egBack').onclick=egClose;
$('egRestart').onclick=()=>{if(eg.d&&eg.mode!=='exam')egStart(eg.d.id,eg.mode);};
$('egUndo').onclick=()=>{if(!eg.d||eg.mode==='exam'||eg.quizActive||eg.lock||eg.over||!eg.hist.length)return;eg.assisted=true;egRollback();setFb('egFb','info','Coup annulé. À toi.');};
$('egHint').onclick=async()=>{if(!eg.d||eg.mode==='exam'||eg.quizActive||eg.over||eg.lock)return;const session=eg,fen=eg.c.fen();eg.assisted=true;finalIdeas();setFb('egFb','info','Stockfish cherche…');let r;try{r=await eng.run(fen,{depth:16,key:'egh',position:egPosition()});}catch{}if(eg!==session||eg.over||eg.c.fen()!==fen)return;if(r&&C.validUci(r.best)&&new Chess(fen).move(uciObj(r.best))){egBoard.arrows([{from:r.best.slice(0,2),to:r.best.slice(2,4)}]);finalIdeas(r.best);setFb('egFb','info','La flèche verte montre le coup conseillé.');}else setFb('egFb','info','Indice indisponible.');};
$('egAna').onclick=()=>{if(eg.d&&eg.mode!=='exam'&&!eg.quizActive){anaLoadFen(eg.c.fen());go('ana');}};

/* ---------- Analyse ---------- */
let ana = { start: START, mv: [], idx: 0, rev: null, vs: null, game: null };
const VS_LEVELS={0:'Débutant',5:'Club',10:'Fort',15:'Expert',20:'Maximum'};
const VS_REASONS={mate:'Échec et mat',stalemate:'Pat',material:'Matériel insuffisant',repetition:'Triple répétition',fifty:'Règle des 50 coups',resign:'Abandon du joueur',abandon:'Entraînement interrompu'};
const trainingList=()=>S.trainingGames||[];
const currentTraining=()=>trainingList().find(g=>g.id===ana.trainingId);
const analysisSide=()=>currentTraining()?.side||(isPersonalGame(ana.game)?myColor(ana.game):null);
const anaBoard = new Board($('anaBoard'), { lockView:true,canMove: () => !ana.comparing&&!ana.vsBusy&&(!ana.vs||(!ana.vs.paused&&!anaChess().game_over()&&anaChess().turn()===ana.vs.user)), color: () => ana.vs ? ana.vs.user : anaChess().turn(), onMove: m => anaMove(m) });
function anaChess() { const c = new Chess(ana.start); for (let i = 0; i < ana.idx; i++) c.move(ana.mv[i]); return c; }
function vsCancel(){eng.cancel('vs');eng.cancel('vsCoach');eng.cancel('vsHint');eng.cancel('ana');}
function anaLoadFen(fen) { if(!C.safeFen(Chess,fen)){toast('Position FEN incohérente.');return false;}if(ana.vs)vsFinish('abandon');vsCancel();$('anaRev').classList.add('hide'); ana = { start: fen, mv: [], idx: 0, rev: null, vs: null, game: null }; anaBoard.flip(fen.split(' ')[1]);return true; }
function appendAna(m){if(ana.grades)ana.grades.length=ana.idx;ana.mv=ana.mv.slice(0,ana.idx);ana.mv.push({from:m.from,to:m.to,promotion:m.promotion,san:m.san});ana.idx++;}
function anaMove(mv) {
  if(experiment||ana.comparing||ana.vsBusy||(ana.vs&&(ana.vs.paused||anaChess().game_over()||anaChess().turn()!==ana.vs.user)))return;
  const c=anaChess(),before=c.fen(),m=c.move(mv);if(!m)return;
  if(ana.vs){
   appendAna(m);
   if(C.trainingOutcome(c))return vsFinish();if(ana.mv.length>=1500)return vsFinish('abandon');
   ana.vsBusy=true;anaRefresh();return vsAfterMove(before,m);
  }
  if(ana.mv[ana.idx]&&ana.mv[ana.idx].from===m.from&&ana.mv[ana.idx].to===m.to&&ana.mv[ana.idx].promotion===m.promotion){ana.idx++;}
  else{if(ana.idx>=1500){toast('Limite de 1 500 demi-coups atteinte.');return;}ana.trainingId=null;appendAna(m);if(ana.rev){ana.rev=null;$('anaRev').classList.add('hide');}}
  anaRefresh();
}
function vsPosition(upto=ana.idx){return 'position fen '+ana.start+(upto?' moves '+ana.mv.slice(0,upto).map(m=>m.from+m.to+(m.promotion||'')).join(' '):'');}
function vsCurrent(session,vs,ticket){return ana===session&&ana.vs===vs&&vs.ticket===ticket&&!vs.paused;}
async function vsAfterMove(before,m){
 const session=ana,vs=ana.vs,ticket=vs.ticket,after=anaChess().fen();
 if(vs.mode==='guided'){
  vs.advice='Le coach vérifie ton dernier coup…';renderVsPanel();
  try{
   const a=await eng.run(before,{depth:10,key:'vsCoach',position:vsPosition(ana.idx-1),urgent:true});
   if(!vsCurrent(session,vs,ticket))return;
   const b=await eng.run(after,{depth:10,key:'vsCoach',position:vsPosition(),urgent:true});
   if(!vsCurrent(session,vs,ticket))return;
   const convert=r=>r?.lines?.[0]?{s:r.lines[0].s,pv:r.lines[0].pv,depth:r.lines[0].d,requestedDepth:10}:null;
   const x=C.analyseMoves({fens:[before,after],mvs:[m],ev:[convert(a),convert(b)]})[0];
   if(x.k!=='unknown'){(ana.grades??=[])[ana.idx-1]=x;setAnalysisBadge();}
   vs.advice=x.k==='unknown'?'Évaluation du coup indisponible.':x.k==='blunder'||x.k==='mistake'?'Coup à revoir : indice '+Math.round(x.before)+' → '+Math.round(x.after)+'/100. Cherche les échecs, captures et menaces.':x.k==='best'?'Ton coup correspond au meilleur coup proposé par Stockfish.':'Coup joué. Vérifie la réponse et les menaces adverses.';
   const idea=G.describe(before,m,'exercise');
   if(idea)vs.advice=idea.lead+' '+vs.advice;
   const detail=C.coachMoveFacts(Chess,before,m.from+m.to+(m.promotion||''),x.best,convert(b)?.pv?.[0],x.phase);if(detail?.threats.length)vs.advice+=' '+detail.threats[0];if(x.k!=='unknown'&&x.best&&x.best!==m.from+m.to+(m.promotion||'')&&detail?.alternatives.length)vs.advice+=' Alternative : '+detail.alternatives.join(' ');
  }catch{if(vsCurrent(session,vs,ticket))vs.advice='Évaluation du coup indisponible.';}
 }
 if(vsCurrent(session,vs,ticket)){if(vs.mode==='guided')ciSay(vs.advice,G.describe(before,m,'exercise'));return anaVsReply();}
}
async function anaVsReply(){
 const session=ana,vs=ana.vs;if(!vs||vs.paused)return;
 const c=anaChess();if(C.trainingOutcome(c))return vsFinish();if(c.turn()===vs.user){ana.vsBusy=false;anaRefresh();return;}
 const fen=c.fen(),ticket=vs.ticket;ana.vsBusy=true;anaRefresh();
 let r;
 const personality=lab?.styleKey(vs.style)||'classic',styled=personality!=='classic';
 const thinkStart=Date.now();
 try{
  r=await eng.run(fen,{movetime:styled?350:500,skill:styled?20:vs.skill,multipv:styled?5:1,key:'vs',position:vsPosition(),urgent:true});
  if(r&&styled&&vsCurrent(session,vs,ticket)){
   const thinking=400+Math.round(Math.random()*(c.in_check()?580:ana.idx<8?510:1100));
   await sleep(Math.max(0,thinking-(Date.now()-thinkStart)));
   if(!vsCurrent(session,vs,ticket))return;
   if(personality==='auto'&&!vs.model){
    vs.model=lab.peerModel(myGames(),userName(),S.coachReviews,tcCat,ratings().main,mainElo());
   }
   const model=vs.model?.[C.phaseOf(fen)];
   r.best=lab.pickMove(Chess,fen,r.lines,r.best,personality,vs.skill,Math.random,false,model);

  }
 }catch{}
 if(!vsCurrent(session,vs,ticket))return;
 const m=r&&C.validUci(r.best)&&anaChess().fen()===fen?c.move(uciObj(r.best)):null;
 ana.vsBusy=false;
 if(!m){vs.paused=true;vs.advice='Moteur interrompu ou coup indisponible. Reprends quand le moteur est prêt.';anaRefresh();return;}
 appendAna(m);
 if(C.trainingOutcome(c))return vsFinish();if(ana.mv.length>=1500)return vsFinish('abandon');
 if(vs.mode==='guided'){
  if(m.captured){const names={p:'un pion',n:'un cavalier',b:'un fou',r:'une tour',q:'une dame'};vs.advice+=(vs.advice?' ':'')+'Stockfish a capturé '+(names[m.captured]||'une pièce')+'.';}
  if(c.in_check())vs.advice+=(vs.advice?' ':'')+'Ton roi est en échec : réponds à cette menace.';
 }
 anaRefresh();
}
function vsPause(silent=false){
 const vs=ana.vs;if(!vs||vs.paused)return;vs.paused=true;vs.ticket++;ana.vsBusy=false;vsCancel();if(!silent)anaRefresh();
}
function vsResume(){
 const vs=ana.vs;if(!vs||!vs.paused)return;
 if(!eng.ok){toast('Le moteur n’est pas prêt.');return;}
 vs.paused=false;vs.ticket++;vs.advice='Entraînement repris.';anaRefresh();if(anaChess().turn()!==vs.user)return anaVsReply();
}
function vsFinish(reason){
 const vs=ana.vs;if(!vs)return;
 const c=anaChess(),terminal=C.trainingOutcome(c);
 const outcome=terminal||(reason==='resign'?{result:vs.user==='w'?'0-1':'1-0',reason:'resign'}:{result:'*',reason:'abandon'});
 const g={id:vs.id,at:Date.now(),start:ana.start,m:ana.mv.map(m=>m.san),side:vs.user,skill:vs.skill,mode:vs.mode,style:vs.style||'classic',...outcome};
 vs.ticket++;ana.vs=null;ana.vsBusy=false;vsCancel();
 if((g.m.length||g.reason==='resign')&&C.recordTraining(S,g,Chess)){ana.trainingId=g.id;save();}else ana.trainingId=null;
 renderTrainingHome();anaRefresh();
}
function vsStart(start,user,skill,mode,style="classic"){
 const c=new Chess();if(!C.safeFen(Chess,start)||!c.load(start)||C.trainingOutcome(c))return toast('Choisis une position non terminée.');
 if(!eng.ok)return toast('Le moteur n’est pas prêt.');
 if(reviewBusy)return toast('Attends la fin de la revue.');
 if(ana.vs)vsFinish('abandon');vsCancel();
 ana={start,mv:[],idx:0,rev:null,game:null,vs:{id:'training-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10),user,skill,mode,style:lab?.styleKey(style)||"classic",paused:false,ticket:0,advice:mode==='guided'?'Compare les échecs, captures et menaces avant de jouer.':'',},vsBusy:false};
 $('anaRev').classList.add('hide');anaBoard.flip(user);anaRefresh();if(c.turn()!==user)return anaVsReply();
}
function vsResultText(g){return g.result==='*'?'Interrompu':g.result==='1/2-1/2'?'Nulle':g.result===(g.side==='w'?'1-0':'0-1')?'Victoire':'Défaite';}
function renderTrainingHome(){
 const count=trainingList().length;
 const status=ana.vs?'Une partie est en cours.':count?(count===1?'1 partie enregistrée':count+' parties enregistrées'):'Joue à ton niveau, avec ou sans conseils. Tu pourras ensuite revoir chaque coup.';
 $('trainingStatus').textContent=$('trainingHome').textContent=status;
 $('trainingPlay').textContent=$('trainingHomeGo').textContent=ana.vs?'Reprendre la partie':'Jouer une partie';
 $('trainingPlay').onclick=$('trainingHomeGo').onclick=playOrResume;
 $('trainingReview').classList.toggle('hide', !count || !!ana.vs);
 $('trainingReview').onclick=()=>{navigate('ana');$('vsHistory').click();};
}
function renderVsPanel(){
 const vs=ana.vs,g=currentTraining();$('vsPanel').classList.toggle('hide',!vs&&!g);
 $('anaEngineCard').classList.toggle('hide',!!vs);
 for(const id of ['anaFirst','anaPrev','anaNext','anaLast','anaReview','anaGames','anaNew','anaPaste','vsHistory'])$(id).disabled=!!vs;
 $('vsControls').classList.toggle('hide',!vs);$('vsReview').classList.toggle('hide',!!vs||!g||!g.m.length);$('vsReview').disabled=reviewBusy;
 if(vs){$('vsTitle').textContent='Partie d’entraînement';$('vsLevel').textContent=(lab&&vs.style&&vs.style!=='classic'?lab.styles[vs.style]+' · ':'')+VS_LEVELS[vs.skill]+' · '+(vs.mode==='guided'?'Guidé':'Sans aide');
  $('vsStatus').textContent=vs.paused?'En pause':ana.vsBusy?'Stockfish calcule…':anaChess().turn()===vs.user?'À toi de jouer':'Stockfish joue';
  $('vsAdvice').textContent=vs.advice||'';$('vsHint').disabled=vs.paused||ana.vsBusy||vs.mode!=='guided'||anaChess().turn()!==vs.user;$('vsPause').textContent=vs.paused?'Reprendre':'Pause';$('vsReviewInfo').textContent='';}
 else if(g){$('vsTitle').textContent='Bilan d’entraînement';$('vsLevel').textContent=VS_LEVELS[g.skill];$('vsStatus').textContent=vsResultText(g)+' · '+VS_REASONS[g.reason];$('vsAdvice').textContent=g.m.length+' demi-coups · '+(g.side==='w'?'Blancs':'Noirs');$('vsReviewInfo').textContent=g.review?'Indice pédagogique '+g.review.quality+'/100 · '+g.review.major+' erreur(s) majeure(s) sur '+g.review.n+' coups évalués.':'Lance la revue pour obtenir tes corrections personnelles.';}
}
$('vsPause').onclick=()=>ana.vs?.paused?vsResume():vsPause();
$('vsResign').onclick=()=>{if(!ana.vs)return;showGen('Abandonner la partie ?', '<p>Cette partie sera enregistrée comme une défaite par abandon.</p><button class="btn" id="vsConfirmResign">Confirmer</button>');$('vsConfirmResign').onclick=()=>{closeGen();vsFinish('resign');};};
$('vsHint').onclick=async()=>{
 const session=ana,vs=ana.vs;if(!vs||vs.paused||vs.mode!=='guided'||ana.vsBusy||anaChess().turn()!==vs.user)return;
 const c=anaChess(),fen=c.fen(),ticket=vs.ticket;
 if(vs.hintFen!==fen){vs.hintFen=fen;vs.hintStage=0;vs.hintMove=null;}
 vs.hintStage=Math.min(4,vs.hintStage+1);
 if(vs.hintStage===1){vs.advice=ciPlan(c.in_check()?'check':C.phaseOf(fen)==='op'?'opening':C.phaseOf(fen)==='end'?'ending':'calculation');renderVsPanel();ciSay(vs.advice);return;}
 ana.vsBusy=true;vs.advice='Recherche d’un conseil…';renderVsPanel();
 let r;try{if(!vs.hintMove)r=await eng.run(fen,{depth:12,key:'vsHint',position:vsPosition(),urgent:true});}catch{}
 if(!vsCurrent(session,vs,ticket))return;ana.vsBusy=false;
 const u=vs.hintMove||r?.best,best=C.validUci(u)&&anaChess().fen()===fen?c.move(uciObj(u)):null;
 if(best){vs.hintMove=u;vs.advice=vs.hintStage===2?'Cherche un coup avec le '+CI_PIECES[best.piece]+' en '+best.from+'.':vs.hintStage===3?'La flèche indique la destination.':'Suggestion Stockfish : '+C.frenchSan(best.san)+(best.captured?' (capture)':'')+(best.san.includes('+')?' (échec)':'')+'. Le choix reste à toi.';}else{vs.hintStage=1;vs.advice='Conseil indisponible. Réessaie.';}
 anaRefresh();if(best&&vs.hintStage>=3)anaBoard.arrows([{from:best.from,to:best.to}]);ciSay(vs.advice);
};
$('vsReview').onclick=()=>{if(!ana.vs&&currentTraining())$('anaReview').click();};
function anaLoadTraining(g){
 if(ana.vs)return;
 vsCancel();const c=new Chess(g.start),mv=[];for(const san of g.m){const m=c.move(san);if(!m)return;mv.push({from:m.from,to:m.to,promotion:m.promotion,san:m.san});}
 ana={start:g.start,mv,idx:mv.length,rev:null,vs:null,game:null,trainingId:g.id};$('anaRev').classList.add('hide');anaBoard.flip(g.side);anaRefresh();
}
$('vsHistory').onclick=()=>{
 if(ana.vs)return;const list=trainingList().slice().reverse();
 showGen('Historique des entraînements',list.length?'<div class="glist">'+list.map((g,i)=>`<button class="gi" data-training="${i}"><span class="res">${esc(vsResultText(g))}</span><span style="flex:1"><b>${esc(VS_LEVELS[g.skill])}</b><br><span class="small mut">${esc(new Date(g.at).toLocaleDateString(globalThis.CoachLang?.locale||'fr-FR'))} · ${g.m.length} demi-coups · ${g.side==='w'?'Blancs':'Noirs'}${g.review?' · analysé':''}</span></span></button>`).join('')+'</div>':'<p>Aucun entraînement enregistré.</p>');
 $('genB').onclick=e=>{const b=e.target.closest('[data-training]');if(b){closeGen();anaLoadTraining(list[+b.dataset.training]);}};
};
$('anaGradeLegend').innerHTML=['best','excellent','ok','inacc','mistake','blunder','book','mate','unknown'].map(k=>{
 const [symbol,color,label]=MOVE_BADGES[k];
 return '<span><b class="grade-icon" aria-hidden="true" style="background-color:'+color+'">'+symbol+'</b>'+label+'</span>';
}).join('');
const MK = { blunder: ['??', '#ae2424'], mistake: ['?', '#a4430a'], inacc: ['?!', '#946000'], best: ['★', '#146b3c'] };
const BOOK_PREFIXES=C.openingPrefixes(REP),BOOK_MAX=Math.max(0,...Array.from(BOOK_PREFIXES,p=>p.split(' ').length));
function anaBook(i){return i>=0&&i<BOOK_MAX&&ana.start===START&&BOOK_PREFIXES.has(ana.mv.slice(0,i+1).map(m=>m.san).join(' '));}
function anaBadge(i){
 const m=ana.mv[i];if(!m||ana.vs?.mode==='free')return null;
 const x=ana.rev?.coach?.[i]||ana.grades?.[i];
 // Une ligne connue peut aussi être évaluée. La théorie reste un second repère.
 return C.moveBadgeKind(x,(!x||x.k==='unknown')&&anaBook(i),m.san.endsWith('#'));
}
function gradeDisplay(i,working=false){
 const guided=ana.vs?.mode==='guided',side=ana.start.split(' ')[1];
 const mover=ply=>ply%2?(side==='w'?'b':'w'):side;
 if(guided&&i>=0&&mover(i)!==ana.vs.user)i--;
 const kind=anaBadge(i),move=ana.mv[i],box=$('anaGrade'),btn=$('anaCompare');
 const label=$('anaMoveQuality'),note=$('anaGradeNote'),icon=$('anaGradeIcon');
 btn.classList.add('hide');btn.setAttribute('aria-pressed','false');
 $('anaCompareKey').classList.add('hide');
 box.classList.toggle('hide',!kind);label.textContent='';note.textContent='';icon.textContent='';
 if(!kind)return;
 const x=ana.rev?.coach?.[i]||ana.grades?.[i];
 const pending=working&&(!x||x.k==='unknown')&&kind!=='mate';
 const [symbol,color,title]=MOVE_BADGES[kind];
 icon.style.backgroundColor=color;icon.textContent=pending&&kind==='unknown'?'…':symbol;
 box.dataset.kind=kind;
 const san=C.frenchSan(move.san),text=pending&&kind==='unknown'?'Calcul en cours…':title;
 label.textContent=(guided?'Ton coup · ':'')+san+' · '+text;
 const known=x&&x.k!=='unknown';
 if(kind==='mate'){note.textContent='Aucune défense légale ne reste au roi.';return;}
 if(!known){
  note.textContent=kind==='book'?'Coup présent dans le répertoire.':pending?'Stockfish compare les deux positions.':!guided&&!$('anaOn').checked?'Moteur désactivé.':'Évaluation indisponible pour ce coup.';
  return;
 }
 const context=coachContext(i),different=x.best!==move.from+move.to+(move.promotion||'');
 const alt=context&&different&&C.validUci(x.best)?new Chess(context.fen).move(uciObj(x.best)):null;
 const details=[];
 if(anaBook(i))details.push('Théorie');
 if(kind==='best')details.push('Premier choix de Stockfish');
 else if(alt)details.push('Stockfish propose '+C.frenchSan(alt.san));
 if(x.missesMate&&kind==='ok')details.push('Suite de mat manquée');
 if(['inacc','mistake','blunder'].includes(kind)){
  if(x.allowsMate)details.push('Mat adverse annoncé');
  else if(x.missesMate)details.push('Mat manqué');
  if(Number.isFinite(x.before)&&Number.isFinite(x.after))details.push('Indice '+Math.round(x.before)+' → '+Math.round(x.after)+'/100');
 }
 if(!details.length)details.push(kind==='excellent'?'Très proche du premier choix.':'La position reste proche du meilleur résultat évalué.');
 note.textContent=details.join(' · ');
 if(alt&&!ana.vs){
  btn.classList.remove('hide');btn.textContent='Comparer';
  btn.setAttribute('aria-label','Comparer '+san+' et '+C.frenchSan(alt.san));
 }
}
function setAnalysisBadge(){
 const kind=anaBadge(ana.idx-1);
 anaBoard.setQuality(kind);renderCoachLesson();gradeDisplay(ana.idx-1);
 const mark=$('anaMoves').querySelector('[data-i="'+ana.idx+'"] .ana-notation-quality');
 if(mark&&kind){
  const [symbol,color,label]=MOVE_BADGES[kind];mark.textContent=kind==='unknown'?'':symbol;
  mark.style.backgroundColor=color;mark.title=label;mark.setAttribute('aria-label',label);
 }
}
$('anaCompare').onclick=()=>{
 if(ana.vs||ana.idx<1)return;
 if(ana.comparing){anaRefresh();return;}
 const ctx=coachContext(ana.idx-1);if(!ctx?.x?.best||ctx.x.k==='unknown')return;
 const before=new Chess(ctx.fen),best=new Chess(ctx.fen).move(uciObj(ctx.x.best)),played=ctx.move;
 if(!best||best.san===played.san)return;
 narrator?.stop();cancelLiveAnalysis();ana.comparing=true;mentor?.onBoard();
 anaBoard.setChess(before,null,null,true);
 anaBoard.arrows([{from:played.from,to:played.to,color:'#ae392b',w:.135,op:.9,dash:true},{from:best.from,to:best.to,color:'#006844',w:.145,op:.94}]);
 $('anaBoardTurn').textContent='Avant le coup · '+(played.color==='w'?'Blancs':'Noirs');
 $('anaCompare').textContent='Retour';$('anaCompare').setAttribute('aria-pressed','true');
 $('anaCompare').setAttribute('aria-label','Revenir à la position jouée');
 $('anaCompareKey').classList.remove('hide');
 $('anaComparePlayed').textContent='Joué · '+C.frenchSan(played.san);
 $('anaCompareBest').textContent='Conseillé · '+C.frenchSan(best.san);
 $('anaEngineCard').classList.add('hide');$('anaBar').parentElement?.classList.add('comparing');
 $('anaBoard').scrollIntoView?.({block:'nearest'});
};
function gradeSummary(R){
 const counts={},side=analysisSide();
 for(let i=0;i<R.coach.length;i++){
  if(side&&R.mvs[i].color!==side)continue;
  const k=anaBadge(i)||'unknown';counts[k]=(counts[k]||0)+1;
 }
 $('anaSum').innerHTML=['best','excellent','ok','inacc','mistake','blunder','mate','book','unknown']
 .filter((k,i)=>i<6||counts[k]).map(k=>{
  const [symbol,color,label]=MOVE_BADGES[k];
  return '<div><span class="grade-icon" aria-hidden="true" style="background-color:'+color+'">'+symbol+'</span><b>'+(counts[k]||0)+'</b><small>'+label+'</small></div>';
 }).join('');
}
function anaRefresh() {
  mobile.soon();
  if(experiment){if(experiment.session===ana&&!ana.vs)return;closeGen();}
  const c = anaChess(); const last = ana.idx ? ana.mv[ana.idx - 1] : null;
  const wasComparing=!!ana.comparing;ana.comparing=false;
  $('anaBar').parentElement?.classList.remove('comparing');
  anaBoard.setChess(c,last,anaBadge(ana.idx-1),wasComparing);
  gradeDisplay(ana.idx-1,!!ana.vsBusy&&ana.vs?.mode==='guided');
  $('anaFen').textContent = c.fen();
  const activeMove=document.activeElement?.closest?.('#anaMoves')?document.activeElement?.dataset?.i:null;
  let s = ''; const n0 = +ana.start.split(' ')[5] || 1, t0 = ana.start.split(' ')[1];
  ana.mv.forEach((m, i) => {
    const ply = i + (t0 === 'b' ? 1 : 0);
    if (ply % 2 === 0) s += `<span class="n">${n0 + ply / 2}.</span>`; else if (i === 0) s += `<span class="n">${n0}…</span>`;
    const k=anaBadge(i),badge=k&&k!=='unknown'?MOVE_BADGES[k]:null;const mk=` <b class="ana-notation-quality" ${badge?'title="'+esc(badge[2])+'" aria-label="'+esc(badge[2])+'" style="background-color:'+badge[1]+'"':''}>${badge?badge[0]:''}</b>`;
    s += `<button type="button" data-i="${i + 1}" class="${i + 1 === ana.idx ? 'cur' : ''}" aria-current="${i+1===ana.idx?'step':'false'}" ${ana.vs?'disabled':''}>${esc(C.frenchSan(m.san))}${mk}</button> `;
  });
  if (c.in_checkmate()) s += ' <b>Échec et mat</b>'; else if (c.in_draw()) s += ' <b>Nulle</b>';
  $('anaMoves').innerHTML = s || '<span class="mut">Joue un coup sur l\'échiquier ou charge une partie.</span>';
  if(activeMove)$('anaMoves').querySelector(`[data-i="${activeMove}"]`)?.focus?.({preventScroll:true});
  $('anaVs').textContent = ana.vs ? 'Arrêter la partie' : 'Jouer';
  $('anaVs').setAttribute('aria-label',ana.vs?'Arrêter la partie':'Jouer contre Stockfish');
  $('anaVs').classList.toggle('stop-playing',!!ana.vs);
  renderVsPanel();
  if (ana.rev) {anaGraph();renderReviewFocus();}renderCoachLesson();
  if(view==='ana'){mentor?.onBoard(c);narrator?.position();}
  if (view === 'ana'&&!ana.vs) anaEval(c);else if(ana.vs){eng.cancel('ana');$('anaDepth').textContent='';$('anaBar').style.width='50%';}
}
const COACH_MOVE_NAMES={blunder:'Gaffe',mistake:'Erreur',inacc:'Imprécision',best:'Meilleur coup proposé',ok:'Bon coup',unknown:'Non évalué'};
let habitCache={key:null,result:null};
function renderCoachHabits(){
 const key=JSON.stringify((S.mine||[]).slice(-80).map(p=>[p.id,p.src,p.fen,p.coachEvidence,p.coachPhase]));
 if(habitCache.key!==key)habitCache={key,result:C.coachHabits(Chess,S.mine)};
 const h=habitCache.result,top=h.patterns[0];
 $('coachHabits').textContent=top?top.label+' : '+top.n+' corrections distinctes sur '+h.sample+' observées. Ce n’est pas un taux d’erreur général.':h.sample?'Pas de motif récurrent suffisamment documenté dans tes corrections ('+h.sample+' positions).':'Les motifs concrets apparaîtront après plusieurs corrections personnelles.';
 $('coachHabitLesson').classList.toggle('hide',!top);
 $('coachHabitLesson').onclick=()=>{if(top){go('academy');acStart(top.lesson);}};
}
function coachContext(i){
 if(i<0||!ana.mv[i])return null;
 const R=ana.rev;if(R)return {fen:R.fens[i],move:R.mvs[i],x:R.coach[i],pv:R.ev[i]?.pv||[],reply:R.ev[i+1]?.pv?.[0],replyPv:R.ev[i+1]?.pv||[]};
 const c=new Chess(ana.start);for(const m of ana.mv.slice(0,i))c.move(m);const fen=c.fen(),move=c.move(ana.mv[i]),x=ana.grades?.[i];
 return move?{fen,move,x,pv:x?.pv||[],reply:x?.reply,replyPv:x?.replyPv||[]}:null;
}
function renderReviewFocus(){
 const R=ana.rev,el=$('anaFocus');if(!R){el.innerHTML='';return;}
 const focus=C.coachReviewFocus(R,analysisSide());
 if(!focus.length){el.innerHTML='<p class="small mut">Aucune erreur significative parmi les coups évalués.</p>';return;}
 el.innerHTML='<h4>Les coups à revoir en priorité</h4>'+focus.map(row=>{
  const {i,san,color,kind}=row,fen=R.fens[i],mark=R.coach[i];
  const played=R.mvs[i].from+R.mvs[i].to+(R.mvs[i].promotion||'');
  const alternative=mark.best!==played&&mark.before>=mark.after&&C.validUci(mark.best)&&C.legalLine(Chess,fen,[mark.best],true);
  const number=Number(fen.split(' ')[5])+(color==='b'?'…':'.');
  return `<article class="focus-move">
    <button class="coach-focus-row" data-focus="${i+1}"><b>${number} ${esc(C.frenchSan(san))}</b><span>${esc(COACH_MOVE_NAMES[kind])} · −${Math.round(row.loss)} points</span><span aria-hidden="true">→</span></button>
    ${alternative?`<div><details><summary>Meilleur coup</summary><b>${esc(pvSan(fen,[mark.best]))}</b></details>
    <button type="button" class="btn sm sec" data-show-error="${i}" aria-haspopup="dialog">Comprendre</button>
    <button type="button" class="btn sm" data-replay="${i}" aria-label="Rejouer le coup ${number} ${esc(C.frenchSan(san))} avec le coach">Rejouer</button>
    ${professor&&mark.before>mark.after?`<button type="button" class="btn sm sec" data-prof-error="${i}">Étudier avec le prof</button>`:''}</div>`:''}</article>`;
 }).join('');
}
$('anaFocus').addEventListener('click',e=>{
 if(!ana.rev||ana.vs)return;
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.showError!==undefined){
  openExperiment('demo',Number(b.dataset.showError));
 }else if(b.dataset.profError!==undefined&&professor){
  const i=Number(b.dataset.profError),ctx=coachContext(i);
  if(ctx){const p=ensureCoachCorrection(ctx,i);if(p)professor.correction(p);}
 }else if(b.dataset.replay!==undefined){
  const i=Number(b.dataset.replay),ctx=coachContext(i);
  if(ctx)ciOpenFromAnalysis(ctx,i);
 }else if(b.dataset.focus){
  ana.idx=Number(b.dataset.focus);anaRefresh();
  $('anaBoard').scrollIntoView?.({block:'center'});
 }
});

function renderCoachLesson(){
 const i=ana.idx-1,lesson=$('anaLesson'),R=ana.rev;
 $('anaCoachCard').classList.toggle('hide',!!ana.vs);
 if(ana.vs){exploreControls(null);guidedIdeas();return;}
 if(R){
  const critical=R.coach.map((m,j)=>['blunder','mistake'].includes(m.k)&&(!analysisSide()||R.mvs[j].color===analysisSide())?j+1:0).filter(Boolean);
  $('anaCriticalPrev').disabled=!critical.some(j=>j<ana.idx);$('anaCriticalNext').disabled=!critical.some(j=>j>ana.idx);
 }
 const ctx=coachContext(i),ideas=analysisIdeas(ctx);exploreControls(ctx);if(!ctx){lesson.textContent='Joue ou sélectionne un coup pour comprendre la position.';return;}
 const {fen,move,x,pv,reply}=ctx,played=move.from+move.to+(move.promotion||'');
 const detail=C.coachMoveFacts(Chess,fen,played,x?.k!=='unknown'?x?.best:null,reply,x?.phase);
 if(!detail){lesson.textContent='Position indisponible.';return;}
 const known=x&&x.k!=='unknown',different=known&&detail.best&&x.best!==played;
 const heading=anaBadge(i)==='mate'?'Échec et mat':known?(x.k==='best'?COACH_MOVE_NAMES.best:MOVE_BADGES[anaBadge(i)][2]):anaBook(i)?'Coup du répertoire local':'Observation de la position';
 const block=(title,lines)=>lines.length?`<section class="coach-explain-block"><h4>${esc(title)}</h4><ul>${lines.map(t=>'<li>'+esc(t)+'</li>').join('')}</ul></section>`:'';
 let html='<h3>'+esc(heading)+' · '+esc(C.frenchSan(move.san))+'</h3>';
 html+=known?'<p class="small mut">Indice de position pour '+(move.color==='w'?'les blancs':'les noirs')+' : '+Math.round(x.before)+' → '+Math.round(x.after)+'/100.</p>':'<p class="small mut">Pas de classement moteur pour ce coup. Les observations suivantes reposent sur les coups légaux.</p>';
 const playedIdea=ideas.played,alternative=ideas.best;
 const immediate=playedIdea?.theme==='Mat en un à surveiller';
 const reasons=playedIdea?[playedIdea.lead,playedIdea.extra].filter(Boolean):detail.facts;
 html+=block('Ce qui change',reasons);
 if(!immediate&&playedIdea?.theme!=='Pièce en prise')html+=block('Menaces immédiates à surveiller',playedIdea?.risk?[playedIdea.risk]:detail.threats);
 if(ideas.next&&!immediate)html+=block('Réponse possible · '+ideas.next.san,[ideas.next.lead]);
 if(different&&alternative){
  const line=pvSan(fen,pv,6);
  const comparison=ideas.comparison;
  html+=block('Alternative Stockfish · '+alternative.san,[comparison,alternative.lead,alternative.extra].filter(Boolean));
  if(line)html+='<p class="small mut">Suite envisagée · '+esc(line)+'</p>';
 }
 const advice=detail.topic==='mate'?'Avant de jouer, vérifie les échecs et les mats possibles des deux camps.':detail.topic==='material'?'Vérifie les captures et recaptures légales ; une capture n’est pas forcément avantageuse.':detail.topic==='check'?'Compare les réponses légales à l’échec et la sécurité du roi.':detail.topic==='opening'?'Compare le développement, le contrôle du centre et la sécurité du roi.':detail.topic==='ending'?'Compare l’activité du roi, des pièces et des pions passés.':'Compare les échecs, captures et menaces des deux camps.';
 const target=A.lessons.find(l=>l.id===detail.lesson);
 html+='<section class="coach-explain-block"><h4>À travailler : '+esc(detail.label)+'</h4><p>'+esc(advice)+'</p></section><div class="coach-explain-actions"><button class="btn sm ghost" id="anaBeforeLesson">Revoir la position avant ce coup</button>';
 if(different&&x.before>=x.after&&['blunder','mistake','inacc'].includes(x.k))html+='<button class="btn sm" id="anaCoachCorrection">Corriger avec le coach</button><button class="btn sm sec" id="anaPracticeCorrection">Ajouter et travailler la correction</button>';
 if(target)html+='<button class="btn sm sec" id="anaRelatedLesson">Leçon : '+esc(target.title)+'</button>';
 html+='</div>';lesson.innerHTML=html;
 $('anaBeforeLesson').onclick=()=>{ana.idx=i;anaRefresh();};
 if(target)$('anaRelatedLesson').onclick=()=>{go('academy');acStart(target.id);};
 if(different&&x.before>=x.after&&['blunder','mistake','inacc'].includes(x.k)){$('anaPracticeCorrection').onclick=()=>practiceCoachCorrection(ctx,i);$('anaCoachCorrection').onclick=()=>ciOpenFromAnalysis(ctx,i);}
}
function ensureCoachCorrection(ctx,i){
 const {fen,move,x}=ctx,played=move.from+move.to+(move.promotion||'');
 if(!x||!['blunder','mistake','inacc'].includes(x.k)||x.before<x.after||played===x.best||!C.legalLine(Chess,fen,[x.best],true)||!C.legalLine(Chess,fen,[played],true))return;
 let p=S.mine.find(z=>z.fen===fen&&z.moves?.[0]===x.best&&z.coachEvidence?.played===played);
 if(!p){
  const id='correction:'+fen+'|'+played+'|'+x.best;
  p={id,fen,moves:[x.best],rating:Math.max(400,Math.min(5000,Math.round(S.pzElo))),src:'Correction de revue · coup '+(i+1),mate:0,coachPriority:Math.round(x.loss),coachPhase:x.phase,coachEvidence:{played,best:x.best,before:x.before,after:x.after,ply:i+1}};
  S.mine.push(p);if(!save()){S.mine.pop();toast('Correction non enregistrée.');return;}
 }
 return p;
}
function practiceCoachCorrection(ctx,i){
 const p=ensureCoachCorrection(ctx,i);if(!p)return;
 pz={...pz,src:'mine',minePhase:'all',mineMode:'replay',mineLast:null,p:null};
 go('puz');pzNext({...p,key:'m'+p.id,replay:true,th:p.th||[]});
 toast('Correction disponible dans tes problèmes personnels.');
}
function nextCritical(direction){
 const R=ana.rev;if(!R)return;
 const ids=R.coach.map((m,j)=>['blunder','mistake'].includes(m.k)&&(!analysisSide()||R.mvs[j].color===analysisSide())?j+1:0).filter(Boolean);
 const idx=direction>0?ids.find(j=>j>ana.idx):ids.filter(j=>j<ana.idx).pop();
 if(idx!==undefined){ana.idx=idx;anaRefresh();}
}
$('anaCriticalPrev').onclick=()=>nextCritical(-1);
$('anaCriticalNext').onclick=()=>nextCritical(1);
let liveTimer=null,liveTicket=0;
function cancelLiveAnalysis(){clearTimeout(liveTimer);liveTimer=null;liveTicket++;eng.cancel('ana');}
function anaEval(c) {
  cancelLiveAnalysis();
  if(experiment||ana.vs||ana.comparing)return;
  const fen=c.fen(),session=ana,idx=ana.idx,ticket=liveTicket,position=vsPosition();
  const current=()=>ticket===liveTicket&&view==='ana'&&ana===session&&ana.idx===idx&&!ana.vs&&$('anaOn').checked&&!document.hidden;
  if(!$('anaOn').checked){$('anaPv').textContent='Moteur désactivé.';$('anaDepth').textContent='';anaBoard.arrows([]);return;}
  if(c.game_over()){$('anaPv').textContent=c.in_checkmate()?'Échec et mat.':'Partie nulle.';$('anaBar').style.width=c.in_checkmate()?(c.turn()==='w'?'0%':'100%'):'50%';$('anaDepth').textContent='';anaBoard.arrows([]);return;}
  $('anaDepth').textContent='';$('anaPv').textContent=reviewBusy?'Revue complète en cours…':'Analyse de la position…';$('anaBar').style.width='50%';anaBoard.arrows([]);
  if(reviewBusy)return;
  const needsGrade=idx>0&&!session.rev&&!session.grades?.[idx-1];
  if(needsGrade)gradeDisplay(idx-1,true);
  liveTimer=setTimeout(async()=>{
   if(!current())return;
   if(!eng.ok){$('anaPv').textContent='Moteur en cours de chargement…';if(!await eng.ready){if(current()){gradeDisplay(idx-1);$('anaPv').textContent='Moteur indisponible. Touche son indicateur pour réessayer.';}return;}}
   if(!current())return;
   if(needsGrade){
    const beforeBoard=new Chess(session.start);for(const move of session.mv.slice(0,idx-1))beforeBoard.move(move);
    const before=beforeBoard.fen(),m=beforeBoard.move(session.mv[idx-1]);
    if(m){
     const cv=r=>r?.lines?.[0]?{s:r.lines[0].s,pv:r.lines[0].pv,depth:r.lines[0].d,requestedDepth:12}:null;
     try{
      const a=await eng.run(before,{depth:12,key:'ana',position:vsPosition(idx-1)});
      if(!current())return;
      const b=await eng.run(fen,{depth:12,key:'ana',position});
      if(!current())return;
      const grade=C.analyseMoves({fens:[before,fen],mvs:[m],ev:[cv(a),cv(b)]})[0];
      if(grade.k!=='unknown'){(session.grades??=[])[idx-1]={...grade,pv:cv(a)?.pv||[],reply:cv(b)?.pv?.[0],replyPv:cv(b)?.pv?.slice(0,6)||[]};setAnalysisBadge();}
     }catch{}
     if(!current())return;
    }
   }
   if(needsGrade&&!session.grades?.[idx-1])gradeDisplay(idx-1);
   let lastRender=-Infinity;
   function render(lines,d,force=false){
    if(!current()||!lines[0]||!force&&Date.now()-lastRender<120)return;
    const activePV=document.activeElement?.closest?.('#anaPv')?document.activeElement?.dataset?.u:null;lastRender=Date.now();$('anaDepth').textContent='profondeur '+d;
    $('anaPv').innerHTML=lines.filter(Boolean).map(l=>`<button type="button" class="pv" data-u="${esc(l.pv[0])}" aria-label="Jouer ${esc(pvSan(fen,l.pv,1))}"><b class="${scoreNum(l.s)<0?'neg':''}">${scoreTxt(l.s)}</b><span>${esc(pvSan(fen,l.pv,8))}</span></button>`).join('');
    if(activePV&&C.validUci(activePV))$('anaPv').querySelector(`[data-u="${activePV}"]`)?.focus?.({preventScroll:true});
    const v=scoreNum(lines[0].s),p=50+50*(2/(1+Math.exp(-0.004*v))-1);$('anaBar').style.width=p+'%';
    const b=lines[0].pv?.[0];if(C.validUci(b))anaBoard.arrows([{from:b.slice(0,2),to:b.slice(2,4),color:'#285f9a',op:.78}]);
   }
   // Laisse passer une question du joueur avant de poursuivre les trois variantes de fond.
   const live={depth:20,multipv:3,key:'ana',position};
   do{
    live.deferred=false;
    const result=await eng.run(fen,live,render);
    if(!current())return;
    if(result?.lines[0]){render(result.lines,result.depth,true);return;}
    if(!live.deferred){$('anaPv').textContent='Analyse interrompue.';return;}
    await sleep(180);
   }while(current()&&!reviewBusy);
  },160);
}
function anaGraph() {
  const svg = $('anaGraph'), W = svg.clientWidth || 300, H = 70, ev = ana.rev.ev, n = ev.length;
  const y = e => H / 2 - (2 / (1 + Math.exp(-0.004 * evNum(e))) - 1) * (H / 2 - 4);
  const pts = ev.map((e, i) => [(i / Math.max(1, n - 1)) * W, y(e)]);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const xi = (ana.idx / Math.max(1, n - 1)) * W;
  svg.innerHTML = `<path d="M0 ${H} ${pts.map(p => 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')} L${W} ${H}Z" fill="#f4f4f4"/><path d="M0 ${H / 2}H${W}" stroke="#888" stroke-dasharray="3 3"/>` +
    ana.rev.coach.map((x, i) => MK[x.k] && x.k !== 'best' && x.k !== 'inacc' ? `<circle cx="${pts[i + 1][0]}" cy="${pts[i + 1][1]}" r="3.5" fill="${MK[x.k][1]}"/>` : '').join('') +
    `<line x1="${xi}" x2="${xi}" y1="0" y2="${H}" stroke="#e3120b" stroke-width="2"/>`;
}
$('anaGraph').addEventListener('click', e => { if (ana.vs||!ana.rev) return; const r = e.currentTarget.getBoundingClientRect(); ana.idx = Math.max(0,Math.min(ana.mv.length,Math.round((e.clientX-r.left)/r.width*ana.mv.length))); anaRefresh(); });
$('anaPv').addEventListener('click', e => { if(ana.vs||ana.comparing)return;const p = e.target.closest('.pv'); if (p) anaMove(uciObj(p.dataset.u)); });
$('anaMoves').addEventListener('click', e => { const s = e.target.closest('[data-i]'); if (s&&!ana.vs) { ana.idx = +s.dataset.i; anaRefresh(); } });
$('anaFirst').onclick = () => { if(ana.vs)return;ana.idx = 0; anaRefresh(); };
$('anaPrev').onclick = () => { if(ana.vs)return;ana.idx = Math.max(0, ana.idx - 1); anaRefresh(); };
$('anaNext').onclick = () => { if(ana.vs)return;ana.idx = Math.min(ana.mv.length, ana.idx + 1); anaRefresh(); };
$('anaLast').onclick = () => { if(ana.vs)return;ana.idx = ana.mv.length; anaRefresh(); };
$('anaFlip').onclick = () => { anaBoard.flip(); anaRefresh(); };
$('anaOn').onchange = () => anaRefresh();
$('anaNew').onclick = () => { anaLoadFen(START); anaRefresh(); };
$('anaCopyFen').onclick = () => copy(anaChess().fen());
$('anaCopyPgn').onclick = () => { const c = new Chess(ana.start); if (ana.start !== START) { c.header('SetUp', '1', 'FEN', ana.start); } ana.mv.forEach(m => c.move(m)); if (ana.game) c.header('White', ana.game.w, 'Black', ana.game.b, 'Date', ana.game.d, 'Result', ana.game.r);const g=currentTraining();if(g)c.header('White',g.side==='w'?'Joueur':'Stockfish','Black',g.side==='b'?'Joueur':'Stockfish','Result',g.result);copy(c.pgn()); };
document.addEventListener('keydown', e => { if (e.defaultPrevented||view !== 'ana'||ana.vs||['mGen','mOnb','mPromo'].some(id=>!$(id).classList.contains('hide'))||/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement?.tagName||'')) return; if (e.key === 'ArrowLeft') $('anaPrev').click(); if (e.key === 'ArrowRight') $('anaNext').click(); });
$('anaPaste').onclick = () => {
  showGen('Coller une position ou une partie', `<textarea id="pasteT" rows="6" placeholder="FEN ou PGN"></textarea><button class="btn" id="pasteOk" style="width:100%;margin-top:10px">Charger</button><div class="small" id="pasteMsg" style="margin-top:6px"></div>`);
  $('pasteOk').onclick = () => {
    const t = $('pasteT').value.trim(); if (!t) return;
    if(t.length>512*1024){$('pasteMsg').textContent='Import trop volumineux.';return;}
    if(/^[prnbqkPRNBQK1-8]+\//.test(t)){if(C.safeFen(Chess,t)){anaLoadFen(t);closeGen();anaRefresh();}else $('pasteMsg').textContent='Position FEN invalide ou incohérente (rois, roque, pions ou trait).';return;}
    const gs = parsePGN(t.includes('[') ? t : '[White "?"]\n[Black "?"]\n\n' + t);
    if (gs.length) { anaLoadGame(gs[0]); closeGen(); return; }
    $('pasteMsg').textContent = 'Format non reconnu.';
  };
};
function anaLoadGame(g) {
  if(ana.vs)vsFinish('abandon');vsCancel();
  const c = new Chess(); const mv = [];
  for (const s of g.m) { const m = c.move(s); if (!m) break; mv.push({ from: m.from, to: m.to, promotion: m.promotion, san: m.san }); }
  ana = { start: START, mv, idx: mv.length, rev: null, vs: null, game: g };
  anaBoard.flip(C.gameSide(g,userName())||'w');
  $('anaRev').classList.add('hide'); anaRefresh();
}
function chooseAnalysisSource(){
 showGen('Analyser une partie','<div class="workshop-picker">'+
  '<button type="button" class="workshop-row" id="startGameImport">'+sectionIcon('board')+'<span><b>Mes parties Chess.com</b><small>Utiliser mon pseudo ou un fichier PGN</small></span>'+sectionIcon('forward')+'</button>'+
  '<button type="button" class="workshop-row" id="startLichess"><span aria-hidden="true">♞</span><span translate="no">Lichess</span></button>'+
  '<button type="button" class="workshop-row" id="startPositionImport">'+sectionIcon('ana')+'<span><b>Coller une partie ou une position</b><small>Texte PGN ou code FEN</small></span>'+sectionIcon('forward')+'</button>'+
  '<button type="button" class="workshop-row" id="startFreeAnalysis">'+sectionIcon('play')+'<span><b>Jouer les coups moi-même</b><small>Continuer sur l’échiquier affiché</small></span>'+sectionIcon('forward')+'</button></div>');
 if(lichessLink)$('startLichess').onclick=lichessLink.show;
 $('startGameImport').onclick=()=>{closeGen();openOnb(2);};
 $('startPositionImport').onclick=()=>{closeGen();$('anaPaste').click();};
 $('startFreeAnalysis').onclick=()=>{closeGen();$('anaBoard').scrollIntoView?.({block:'center'});};
}
$('anaGames').onclick = () => {
  const mg = myGames(true).slice().reverse();
  if (!mg.length) { chooseAnalysisSource(); return; }
  showGen('Mes parties', `<div class="glist">` + mg.slice(0, 120).map((g, i) => { const r = myRes(g), me = myColor(g); return `<button class="gi" data-i="${i}"><span class="res ${r}">${!C.result(g.r) ? '—' : r === 'W' ? 'G' : r === 'L' ? 'P' : 'N'}</span><span style="flex:1"><b>${esc(me === 'w' ? g.b : g.w)}</b> <span class="mut">(${esc(me === 'w' ? g.be : g.we)})</span><br><span class="tiny mut">${esc(g.d)} · ${CAT[tcCat(g.tc)]} · ${me === 'w' ? 'Blancs' : 'Noirs'} · ${esc((g.on || g.eco).slice(0, 40))}</span></span>${S.reviewed[g.id] ? '<span class="tiny mut">analysée</span>' : ''}</button>`; }).join('') + '</div>');
  $('genB').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; closeGen(); anaLoadGame(mg[+b.dataset.i]); };
};
$('anaReviewStop').onclick=()=>{if(reviewBusy){genStop=true;eng.cancel('rev');}};
$('anaReview').onclick = async () => {
  if(ana.vs)return toast('Termine ou arrête la partie avant la revue.');
  if(reviewBusy)return toast('Une revue de partie est déjà en cours.');
  if (!ana.mv.length) return toast('Charge d\'abord une partie ou joue des coups.');
  if (!eng.ok) return toast('Le moteur n\'est pas prêt.');
  narrator?.stop();eng.cancel('ana'); $('anaReview').disabled = true; $('anaReviewDepth').disabled=true;$('anaReviewStop').classList.remove('hide');genStop = false;reviewBusy=true;mentor?.onBoard();
  const session=ana; const g = { start:ana.start,m:ana.mv.map(m=>m.san) };const stamp=JSON.stringify(g.m);
  workMeter.update('review','Analyse des positions',0,g.m.length+1);
  const btn = $('anaReview'),depth=[12,15,18].includes(+$('anaReviewDepth').value)?+$('anaReviewDepth').value:12;
  let R;try{R=await reviewGame(g,depth,(i,n)=>{workMeter.update('review','Analyse · position '+i+' sur '+n,i,n);btn.textContent='Analyse · '+Math.round(i/n*100)+' %';});}catch(e){console.warn(e);}finally{workMeter.end('review');reviewBusy=false;btn.disabled=false;btn.textContent='Revue complète';$('anaReviewDepth').disabled=false;$('anaReviewStop').classList.add('hide');}
  if (genStop||!R||ana!==session||JSON.stringify(ana.mv.map(m=>m.san))!==stamp) {toast('Revue annulée ou interrompue.');return anaRefresh();}
  R.cl = classify(R); R.coach=C.analyseMoves(R); ana.rev = R; $('anaRev').classList.remove('hide');
  gradeSummary(R);
  const sides=analysisSide()?[analysisSide()]:['w','b'];
  $('anaQuality').textContent=sides.map(side=>{const s=C.reviewSummary(R,side);return (side==='w'?'Blancs':'Noirs')+' : '+(s.n?s.quality+'/100 · '+s.n+(s.n===1?' coup':' coups'):'non évalués');}).join(' | ')+' — indice pédagogique interne, pas une précision Chess.com ni une probabilité de victoire.';
  if (isPersonalGame(ana.game) && C.result(ana.game.r) && ana.game.m.join(' ')===g.m.join(' ')) { const made = harvest(ana.game, R); rememberCoach(ana.game,R); S.reviewed[ana.game.id] = 1; save(); if (made) toast(made + ' exercice(s) ajouté(s) aux Problèmes'); }
  const training=currentTraining();if(training&&training.start===g.start&&training.m.join(' ')===g.m.join(' ')){
   const sum=C.reviewSummary(R,training.side);if(sum.n){C.recordTraining(S,{...training,review:{n:sum.n,quality:sum.quality,major:sum.major}},Chess);const made=harvestTraining(training,R);save();if(made)toast(made+' correction(s) d’entraînement créée(s)');}
  }
  const xp=bump('an',{id:g.start+'|'+g.m.join(' '),eligible:R.coach.filter(x=>x.k!=='unknown').length>=10});if(xp)toast('Revue terminée · +'+xp+' XP'); anaRefresh();
};
$('anaVs').onclick=()=>{
 if(ana.vs){showGen('Arrêter l’entraînement ?', '<p>Les coups joués seront conservés sans résultat de victoire ou défaite.</p><button id="vsStop" class="btn">Arrêter et enregistrer</button>');$('vsStop').onclick=()=>{closeGen();vsFinish('abandon');};return;}
 if(reviewBusy)return toast('Attends la fin de la revue.');
 const current=anaChess().fen();
 showGen('Jouer contre Stockfish',`<h3>Partenaires d’entraînement</h3><div class="bot-picks" id="botPicks"></div><p class="small mut">Le niveau proposé s’adapte à tes derniers résultats.</p><div class="field"><label for="vsStartPos">Position de départ</label><select id="vsStartPos"><option value="initial">Position initiale</option><option value="current">Position affichée</option></select></div><div class="field"><label for="vsColor">Ta couleur</label><select id="vsColor"><option value="w">Blancs</option><option value="b">Noirs</option></select></div><div class="field"><label for="vsStyle">Style de jeu</label><select id="vsStyle">${Object.entries(lab?.styles||{classic:'Stockfish classique'}).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')}</select><p class="small mut" id="vsAbout"></p></div><div class="field"><label for="vsDifficulty">Difficulté indicative</label><select id="vsDifficulty">${Object.entries(VS_LEVELS).map(([v,l])=>`<option value="${v}"${v==='5'?' selected':''}>${l}</option>`).join('')}</select></div><div class="field"><label for="vsMode">Mode</label><select id="vsMode"><option value="guided">Guidé (conseils et évaluation des coups)</option><option value="free">Sans aide pendant la partie</option></select></div><p class="small mut">Une partie depuis la position affichée démarre un nouvel historique. Aucun Elo Chess.com n’est modifié.</p><button class="btn" id="vsGo" style="width:100%">Commencer</button>`);
 if(lab){
  $('vsDifficulty').value=String(lab.skillFor(mainElo()));
  const describe=()=>{
   const descriptions={classic:'Le moteur joue au niveau choisi.',auto:'Le niveau de départ suit ton Elo. Avec assez de parties analysées, le moteur s’inspire des erreurs de tes adversaires de niveau proche, selon la phase de jeu.',attack:'Privilégie les échecs et les attaques sur ton roi.',defense:'Recherche les échanges et la sécurité de son roi.',plan:'Privilégie la mise en jeu des pièces et le contrôle du centre.',surprise:'Varie ses réponses parmi les coups envisagés par le moteur.'};
   $('vsAbout').textContent=descriptions[$('vsStyle').value];
  };
  $('vsStyle').onchange=describe;describe();
  globalThis.CoachClub?.rivals({$,skill:lab.skillFor(mainElo()),history:trainingList(),describe});
 }
 $('vsGo').onclick=()=>{const start=$('vsStartPos').value==='current'?current:START,user=$('vsColor').value==='b'?'b':'w',skill=Number($('vsDifficulty').value),mode=$('vsMode').value==='free'?'free':'guided',style=$('vsStyle')?.value;closeGen();vsStart(start,user,Object.hasOwn(VS_LEVELS,skill)?skill:5,mode,style);};
};
/* Les exemples se jouent dans une fenêtre indépendante. On ne touche jamais
   à la position, au trait, aux compteurs ou aux indices de la partie. */
function whyPanel(key,steps=[],options={}){
 const box=$(key+'WhyCard'),read=$(key+'WhyRead'),button=$(key+'WhyDiagram');
 const list=steps.filter(Boolean);
 if(!list.length&&key!=='ana')narrator?.sample($(key+'WhyListen'),[]);
 box.classList.toggle('hide',!list.length);
 if(!list.length){read.innerHTML='';button.onclick=null;return;}
 const index=Math.max(0,Math.min(list.length-1,options.index??list.length-1)),current=list[index];
 const pair=options.pair&&current.m.color!==options.side&&list[index-1]?.m.color===options.side;
 const selected=pair?[list[index-1],current]:[current];
 if(key!=='ana')narrator?.sample($(key+'WhyListen'),selected);
 const title=x=>x.label||(options.side?x.m.color===options.side?'Ton coup':'Réponse adverse':x.theme);
 read.innerHTML=options.compact?'':selected.map(x=>
  '<div class="why-row"><strong>'+esc(title(x))+' · '+esc(x.san)+'</strong><p>'+esc(x.lead)+'</p></div>'
 ).join('');
 box.classList.toggle('why-simple',!!options.compact);
 button.textContent=options.action||(list.length>1?'Revoir les coups expliqués':'Voir l’idée sur l’échiquier');
 button.onclick=()=>openMoveGuide(list,index,options.orientation||options.side||'w');
}
function openMoveGuide(list,index,orientation){
 showGen('Le coup expliqué',
  '<div class="why-view"><div class="why-navigator" id="whyNav">'+
  '<button class="btn sm sec" id="whyPrev" aria-label="Explication précédente">‹</button>'+
  '<div><strong id="whyLabel"></strong><small class="mut" id="whyCount"></small></div>'+
  '<button class="btn sm sec" id="whyNext" aria-label="Explication suivante">›</button></div>'+
  '<div class="why-position"><div id="whyBoard"></div></div>'+
  '<div class="seg why-phase" role="group" aria-label="Position du diagramme">'+
  '<button id="whyBefore" type="button">Avant</button><button id="whyAfter" type="button">Après</button></div>'+
  '<button class="btn sec sm talk-inline" type="button" id="whyListen" hidden>Écouter</button>'+
  '<div id="whyCopy" aria-live="polite" aria-atomic="true"></div></div>');
 const board=new Board($('whyBoard'),{canMove:()=>false});
 // Diagramme temporaire, retiré de la liste des échiquiers permanents.
 allBoards.delete(board);board.flip(orientation);
 const colors={attack:'#ad302a',guard:'#006747',focus:'#215788'};
 const nav=list.length>1;
 for(const id of ['whyPrev','whyNext'])$(id).classList.toggle('hide',!nav);
 function draw(before=false){
  const step=list[index],m=step.m;
  narrator?.sample($('whyListen'),[step]);
  const label=step.label||(m.color==='w'?'Blancs':'Noirs');
  $('whyLabel').textContent=label+' · '+step.san;
  $('whyCount').textContent=(nav?(index+1)+' / '+list.length+' · ':'')+step.theme;
  $('whyPrev').disabled=index===0;$('whyNext').disabled=index===list.length-1;
  $('whyBefore').setAttribute('aria-pressed',String(before));
  $('whyAfter').setAttribute('aria-pressed',String(!before));
  board.setChess(new Chess(before?step.fen:step.after),before?null:m,null,true);
  board.arrows(before?[{from:m.from,to:m.to,color:colors.focus}]:step.arrows.map(a=>({...a,color:colors[a.kind],w:.115,op:.88})));
  $('whyBoard').setAttribute('role','img');
  $('whyBoard').setAttribute('aria-label',(before?'Avant ':'Après ')+step.san+'. '+step.lead);
  for(const d of Object.values(board.cells))d.tabIndex=-1;
  const name={k:'Le roi',q:'La dame',b:'Le fou',n:'Le cavalier',p:'Le pion',r:'La tour'}[m.piece];
  const act=name+' part de '+m.from+' et arrive en '+m.to+'.';
  $('whyCopy').innerHTML='<p class="why-main">'+esc(before?act:step.lead)+'</p>'+
   (before?'<p>'+esc(step.lead)+'</p>':(step.extra?'<p>'+esc(step.extra)+'</p>':'')+
    (step.risk?'<p class="why-warning"><strong>À surveiller</strong> '+esc(step.risk)+'</p>':''));
 }
 $('whyPrev').onclick=()=>{if(index>0){index--;draw();}};
 $('whyNext').onclick=()=>{if(index<list.length-1){index++;draw();}};
 $('whyBefore').onclick=()=>draw(true);$('whyAfter').onclick=()=>draw(false);
 draw();
 $('genT').parentElement?.scrollTo?.(0,0);
}
// Prévoir le contre-jeu sur une copie de la position, sans toucher à la partie.
function predictionBoard(steps){
 const [first,answer]=steps;
 if(!answer||first.after!==answer.fen||!C.safeFen(Chess,answer.fen))return;
 const initial=new Chess(answer.fen),side=initial.turn(),ref=new Chess(answer.fen).move(answer.m);
 if(!ref||initial.game_over())return;
 const label=side==='w'?'les Blancs':'les Noirs';
 showGen('Prévois la réponse',
  '<div class="why-view"><p id="anticipateGoal"></p><div class="why-position"><div id="anticipateBoard"></div></div>'+
  '<p id="anticipateCopy" class="small" role="status"></p><div class="ci-actions">'+
  '<button class="btn sm sec" id="anticipateHint">Un indice</button><button class="btn sm" id="anticipateShow">Voir la réponse</button>'+
  '<button class="btn sm sec hide" id="anticipateRetry">Recommencer</button><button class="btn sm sec hide" id="anticipateLine">Revoir la suite</button></div></div>');
 const node=$('anticipateBoard'),copy=$('anticipateCopy');
 const goal='Après '+first.san+', joue avec '+label+'. Quelle réponse prévoir ?';
 $('anticipateGoal').textContent=goal;
 let ended=false;
 const board=new Board(node,{canMove:()=>!ended&&node.isConnected&&!$('mGen').classList.contains('hide'),color:()=>side,onMove:mv=>{
  const c=new Chess(answer.fen),m=c.move(mv);if(!m)return;
  if(m.san===ref.san||c.in_checkmate())return reveal(m);
  const note=G.describe(answer.fen,m,'practice');
  copy.textContent=C.frenchSan(m.san)+' est légal. '+(note?.lead||'')+' La variante du moteur prévoit une autre réponse. Essaie encore.';
  board.setChess(new Chess(answer.fen),first.m);ciSay(copy.textContent);
 }});
 allBoards.delete(board);board.flip(side);
 function toggle(done){
  ended=done;
  for(const id of ['anticipateShow','anticipateHint'])$(id).classList.toggle('hide',done);
  for(const id of ['anticipateRetry','anticipateLine'])$(id).classList.toggle('hide',!done);
 }
 function start(){
  toggle(false);board.setChess(new Chess(answer.fen),first.m);
  copy.textContent=initial.in_check()?'Il faut d’abord répondre à l’échec.':'Imagine les échecs, les prises et les menaces possibles. Cet essai ne modifie pas ta partie.';
 }
 function reveal(played){
  const c=new Chess(answer.fen),m=c.move(played||ref);if(!m)return;
  toggle(true);board.setChess(c,m,c.in_checkmate()?'mate':'solution');
  const same=m.san===ref.san,note=same?answer:G.describe(answer.fen,m);
  const message=(played?(same?'Bien vu ! ':'Tu as trouvé un autre mat ! '):'Réponse du moteur · ')+C.frenchSan(m.san)+'. ';
  copy.textContent=message+(note?.lead||'')+(same&&steps[2]&&ciLevel()!=='beginner'?' La suite possible est '+steps[2].san+'. '+steps[2].lead:'');
  ciSay(copy.textContent);
 }
 $('anticipateHint').onclick=()=>{board.sel=ref.from;board.render();copy.textContent='Examine les possibilités depuis '+ref.from+'.';};
 $('anticipateShow').onclick=()=>reveal(null);
 $('anticipateRetry').onclick=start;
 $('anticipateLine').onclick=()=>openMoveGuide(steps,1,anaBoard.orient);
 start();
}
function guidedAdvice(s,show){
 const box=$('ogPlan');if(!box)return;
 box.classList.add('hide');
 if(s.busy||s.editing||s.extra||s.failed||!show&&!s.done)return;
 const route=s.routes?.find(r=>s.plan.moves.every((san,i)=>r.moves[i]===san));
 const guide=route&&OPENING_GUIDES[route.key];
 if(!guide)return;
 const plan=guide.plans?.[route.i]||guide.goal;
 const trap=OPENING_TRAPS[route.key];
 // Un piège du répertoire peut s'écarter de la ligne à apprendre.
 const relevant=trap&&trap.moves.split(' ').slice(0,2).every((m,i)=>s.plan.moves[i]===m);
 const examples=relevant?G.series(START,trap.moves.split(' '),'opening'):[];
 $('ogPlanIdea').textContent=plan;
 $('ogPlanRisk').textContent=guide.risk;
 const button=$('ogTrap');button.classList.toggle('hide',!examples.length);
 if(examples.length){
  button.textContent='Piège à reconnaître · '+trap.name;
  button.onclick=()=>openMoveGuide(examples,Math.max(0,examples.length-3),s.side);
 }
 box.classList.remove('hide');
}
function openingIdeas(s,show=false){
 guidedAdvice(s,show);
 if(!show&&!s.done){$('ogReply').textContent='';whyPanel('og');return null;}
 const steps=G.series(START,s.prefix,'opening');
 const next=show&&G.describe(s.c.fen(),s.expected,'opening');
 const last=steps.at(-1);
 $('ogReply').textContent=show&&last&&last.m.color!==s.side?last.lead:'';
 if(next)steps.push({...next,label:'Coup à jouer'});
 whyPanel('og',steps,{side:s.side,compact:!s.done,action:next?'Pourquoi ce coup ?':'Revoir les coups expliqués'});
 return next;
}
function finalIdeas(hint=null){
 if(eg.mode==='exam'||eg.quizActive||!eg.d)return whyPanel('eg');
 const steps=G.series(eg.d.fen,eg.c.history({verbose:true}),'end');
 if(hint){
  const example=G.describe(eg.c.fen(),hint,'end');
  if(example)steps.push({...example,label:'Indice de Stockfish'});
 }
 whyPanel('eg',steps,{side:eg.user,pair:!hint});
}
function tacticalIdeas(showLine=false){
 if(!pz.p||!pz.c||!pz.done)return whyPanel('pz');
 const start=pz.p.fen0||pz.p.fen,moves=pz.c.history({verbose:true});
 if(showLine)moves.push(...pz.p.moves.slice(pz.ply));
 const steps=G.series(start,moves,'exercise').slice(pz.p.fen0?1:0);
 whyPanel('pz',steps,{side:pz.solver,index:0,action:'Comprendre la solution'});
}
function analysisIdeas(ctx){
 if(!ctx||ana.vs?.mode==='free'){whyPanel('ana');return {};}
 const {fen,move,x,reply}=ctx,known=x&&x.k!=='unknown';
 const played=G.describe(fen,move);
 if(!played){whyPanel('ana');return {};}
 const next=known&&reply&&G.describe(played.after,reply);
 const best=known&&x.best!==move.from+move.to+(move.promotion||'')&&G.describe(fen,x.best);
 const list=[{...played,label:'Coup joué'}];
 if(next)list.push({...next,label:'Réponse envisagée'});
 const comparison=G.contrast(played,best,reply);
 if(best)list.push({...best,label:'Alternative de Stockfish',lead:comparison||best.lead,extra:comparison?best.lead:best.extra});
 whyPanel('ana',list,{index:0,orientation:anaBoard.orient,action:'Voir l’explication sur l’échiquier'});
 return {played,next,best,comparison};
}
function guidedIdeas(){
 if(ana.vs?.mode!=='guided'||!ana.idx)return whyPanel('ana');
 const ctx=coachContext(ana.idx-1),side=ana.vs.user;
 const start=ctx.move.color!==side&&ana.idx>=2?ana.idx-2:ana.idx-1;
 const steps=G.series(coachContext(start).fen,ana.mv.slice(start,ana.idx),'exercise');
 whyPanel('ana',steps,{side,pair:true,orientation:anaBoard.orient});
}

/* Analyse · démonstration et variantes indépendantes.
   Ne jamais appeler anaMove ou appendAna depuis cet échiquier. */
let experiment=null;
function exploreControls(ctx){
 const cause=$('anaCause'),tryMove=$('anaWhatIf');
 const bad=!ana.vs&&['inacc','mistake','blunder'].includes(ctx?.x?.k)&&
  C.validUci(ctx.x.best)&&ctx.x.best!==ctx.move.from+ctx.move.to+(ctx.move.promotion||'')&&
  C.legalLine(Chess,ctx.fen,[ctx.x.best],true);
 $('anaDesk').classList.toggle('hide',!!ana.vs);
 $('anaExplore').classList.toggle('hide',!!ana.vs||(!ctx&&anaBoard.c.game_over()));
 cause.classList.toggle('hide',!bad);
 cause.textContent=ctx?.x?.k==='inacc'?'Pourquoi cette imprécision ?':
  analysisSide()&&ctx?.move.color!==analysisSide()?'Pourquoi cette erreur ?':'Pourquoi mon coup est-il mauvais ?';
 tryMove.textContent=bad?'Et si…':'Et si… Essayer un autre coup';
 cause.onclick=bad?()=>openExperiment('demo'):null;
 tryMove.onclick=ana.vs?null:()=>openExperiment('try');
}
function stopExample(s){
 clearTimeout(s.timer);s.timer=null;s.playing=false;
}
function stopTrial(s){
 s.ticket++;s.busy=false;eng.cancel('trial');
 s.board?.cancelDrag();s.board?.finishFlight();
}
function disposeExperiment(){
 const s=experiment;if(!s)return;
 experiment=null;stopExample(s);stopTrial(s);
 allBoards.delete(s.board);
 if(promoResolve&&s.promotion){
  $('mPromo').classList.add('hide');promoResolve(null);promoResolve=null;promoFocus=null;
 }
 $('genClose').textContent='Fermer';$('genB').innerHTML='';
 return s;
}
function openExperiment(mode,i=ana.idx-1){
 if(view!=='ana'||ana.vs||experiment||i< -1||i>=ana.mv.length)return;
 if(reviewBusy){toast('Termine ou arrête la revue avant de faire un essai.');return;}
 const ctx=coachContext(i),lesson=G.explainMistake(ctx);
 if(mode==='demo'&&!lesson)return;
 const at=ctx?i:0,fen=ctx?.fen||ana.start;
 if(!ctx&&new Chess(fen).game_over())return;
 mentor?.leave();cancelLiveAnalysis();
 showGen('Et si…',`
  <div class="experiment">
   <button id="trialClose" type="button" aria-label="Retour à la partie">×</button>
   <div id="trialChoice" class="seg" role="group" aria-label="Position de départ">
    <button type="button" id="trialFirst"></button><button type="button" id="trialSecond"></button>
   </div>
   <div class="trial-top"><strong id="trialStep"></strong><span id="trialTurn"></span></div>
   <div class="trial-position"><div id="trialBoard"></div></div>
   <div id="trialPlayback" class="trial-keys">
    <button id="trialPrev" type="button" class="btn sec" aria-label="Reculer d’un coup">‹</button>
    <button id="trialPlay" type="button" class="btn sec">Lire</button>
    <button id="trialNext" type="button" class="btn sec" aria-label="Avancer d’un coup">›</button>
   </div>
   <div id="trialTools" class="trial-tools">
    <button id="trialUndo" type="button" class="btn sm sec">Annuler</button>
    <button id="trialReset" type="button" class="btn sm sec">Recommencer</button>
    <button id="trialFlip" type="button" class="btn sm sec">Retourner</button>
   </div>
   <div id="trialText" aria-live="polite" aria-atomic="true"></div>
   <button type="button" id="trialSwitch" class="btn">Essayer un autre coup</button>
   <div id="trialOptions" class="trial-options">
    <label><input id="trialAuto" type="checkbox"> Réponse de Stockfish</label>
    <button type="button" id="trialHint" class="btn sm sec"></button>
   </div>
   <button type="button" id="trialReview" class="why-link">Revoir l’erreur</button>
  </div>`);
 const s=experiment={session:ana,ctx,lesson,at,fen,mode:'',ticket:0,cache:new Map(),busy:false,auto:$('anaOn').checked,after:false};
 s.board=new Board($('trialBoard'),{lockView:true,
  canMove:()=>experiment===s&&s.mode==='try'&&!s.busy&&!s.error&&!s.line?.c.game_over(),
  color:()=>s.line?.c.turn(),onMove:m=>playTrial(s,m),
  onPromotion:active=>s.promotion=active
 });
 s.board.flip(anaBoard.orient);
 $('trialAuto').checked=s.auto;
 $('trialClose').onclick=closeGen;
 $('genClose').textContent='Retour à ma partie';
 $('trialFirst').onclick=()=>s.mode==='demo'?startDemo(s,false):startTrial(s,false);
 $('trialSecond').onclick=()=>s.mode==='demo'?startDemo(s,true):startTrial(s,true);
 $('trialSwitch').onclick=()=>startTrial(s,false);
 $('trialReview').onclick=()=>startDemo(s,false);
 $('trialPrev').onclick=()=>seekDemo(s,s.step-1);
 $('trialNext').onclick=()=>seekDemo(s,s.step+1);
 $('trialPlay').onclick=()=>{
  if(s.playing){stopExample(s);updatePlayback(s);return;}
  if(s.step===s.steps.length)seekDemo(s,0);
  scheduleDemo(s,s.step?240:700);
 };
 $('trialUndo').onclick=()=>{
  if(experiment!==s||s.mode!=='try')return;
  stopTrial(s);s.error='';s.line.undo();drawTrial(s,true);
 };
 $('trialReset').onclick=()=>startTrial(s,s.after);
 $('trialFlip').onclick=()=>s.board.flip();
 $('trialAuto').onchange=()=>{
  if(experiment!==s||s.mode!=='try')return;
  const waiting=s.busy||!!s.error;
  stopTrial(s);s.auto=$('trialAuto').checked;s.error='';
  if(!s.auto&&waiting){const r=s.line.records.at(-1);if(r)r.manual=true;}
  drawTrial(s,true);
 };
 if(mode==='demo')startDemo(s,false);else startTrial(s,false);
}
function experimentMode(s,demo){
 s.mode=demo?'demo':'try';
 $('trialTools').classList.toggle('hide',demo);
 $('trialOptions').classList.toggle('hide',demo);
 $('trialPlayback').classList.toggle('hide',!demo);
 $('trialSwitch').classList.toggle('hide',!demo);
 $('trialReview').classList.toggle('hide',demo||!s.lesson);
 $('trialChoice').classList.toggle('hide',!s.ctx);
 $('trialBoard').setAttribute('role',demo?'img':'group');
 $('genT').parentElement?.scrollTo?.(0,0);
}
function chooseTrialSide(second){
 $('trialFirst').setAttribute('aria-pressed',String(!second));
 $('trialSecond').setAttribute('aria-pressed',String(second));
}
function startDemo(s,better){
 if(experiment!==s||!s.lesson)return;
 stopTrial(s);stopExample(s);experimentMode(s,true);
 s.better=better;s.steps=better?s.lesson.better:s.lesson.actual;
 $('genT').textContent='Comprendre '+C.frenchSan(s.ctx.move.san);
 $('trialFirst').textContent='Coup joué · '+s.lesson.actual[0].san;
 $('trialSecond').textContent='Conseil · '+s.lesson.better[0].san;
 $('trialSecond').disabled=false;chooseTrialSide(better);
 seekDemo(s,0,true);
 if(movingPieces()&&!document.hidden)scheduleDemo(s,1050);
}
function scheduleDemo(s,delay){
 if(experiment!==s||s.mode!=='demo'||document.hidden)return;
 s.playing=true;updatePlayback(s);
 s.timer=setTimeout(()=>{
  if(experiment!==s||!s.playing||s.mode!=='demo')return;
  seekDemo(s,s.step+1);
  if(s.step<s.steps.length)scheduleDemo(s,2200);
 },delay);
}
function updatePlayback(s){
 $('trialPrev').disabled=s.step===0;
 $('trialNext').disabled=s.step===s.steps.length;
 $('trialPlay').textContent=s.playing?'Pause':s.step===s.steps.length?'Rejouer':'Lire';
 $('trialPlay').setAttribute('aria-pressed',String(s.playing));
}
function seekDemo(s,k,quiet=false){
 if(experiment!==s||s.mode!=='demo')return;
 stopExample(s);
 const n=s.steps.length;
 s.step=Math.min(n,Math.max(0,k));
 const j=s.step,step=s.steps[j-1],next=s.steps[j],end=j===n;
 const title=j===0?'Avant le coup':(j===1?s.better?'Conseil':'Coup joué':s.better&&s.lesson.parade?(j===2?'Même menace':'Parade'):j===2?'Réponse possible':'Suite possible')+' · '+step.san;
 const target=next?.m;
 const badge=j===1?s.better?'best':s.ctx.x.k:step?.san.endsWith('#')?'mate':null;
 const color=s.better?(s.lesson.parade&&j===1?'#af3026':'#006746'):j<=1?'#af3026':'#215788';
 s.board.setChess(new Chess(step?.after||s.fen),step?.m,badge,quiet);
 s.board.arrows(target?[{from:target.from,to:target.to,color,w:.135,op:.9}]:
  step.arrows.map(a=>({...a,color:a.kind==='attack'?'#ae3829':a.kind==='guard'?'#006746':'#215788'})));
 for(const cell of Object.values(s.board.cells))cell.tabIndex=-1;
 $('trialBoard').setAttribute('aria-label',title+'. '+(step?.lead||'Position de départ.'));
 $('trialStep').textContent=title;
 $('trialTurn').textContent=j+' / '+n;
 const main=s.better?s.lesson.remedy:s.lesson.why;
 const trade=s.better?s.lesson.betterTrade:s.lesson.trade;
 const note=end&&trade?trade:j>1?step.lead:j===1&&step.lead!==main?step.lead:j===1?step.extra:'';
 const x=s.ctx.x,indices=Number.isFinite(x.before)&&Number.isFinite(x.after)?' · Indice '+Math.round(x.before)+' → '+Math.round(x.after)+'/100':'';
 const heading=s.better?'Ce que change '+s.steps[0].san:MOVE_BADGES[x.k][2]+indices;
 $('trialText').innerHTML='<strong>'+esc(heading)+'</strong><p>'+esc(main)+'</p>'+
  (note&&note!==main?'<p class="trial-detail">'+esc(note)+'</p>':'')+
  (end?'<p class="trial-habit"><b>À retenir</b> '+esc(s.lesson.habit)+'</p>':'');
 updatePlayback(s);
}

function startTrial(s,after=false){
 if(experiment!==s||after&&!s.ctx)return;
 const list=s.session.mv.slice(0,s.at+(after?1:0));
 const line=G.variation(s.session.start,list);
 if(!line)return toast('Impossible de reprendre cette position.');
 if(after&&line.c.game_over())return;
 stopExample(s);stopTrial(s);
 s.line=line;s.after=after;s.error='';experimentMode(s,false);
 $('genT').textContent='Et si…';
 if(s.ctx){
  const san=C.frenchSan(s.ctx.move.san);
  $('trialFirst').textContent='Au lieu de '+san;
  $('trialSecond').textContent='Après '+san;
  const next=after?line:G.variation(s.session.start,s.session.mv.slice(0,s.at+1));
  $('trialSecond').disabled=!next||next.c.game_over();
  chooseTrialSide(after);
 }
 Object.values(s.board.cells).forEach((cell,j)=>cell.tabIndex=j===0?0:-1);
 drawTrial(s,true);
}
function trialLabel(s){
 const item=s.line.records.at(-1),c=s.line.c;
 if(!item)return s.line.side==='w'?'Aux Blancs de jouer':'Aux Noirs de jouer';
 const outcome=C.trainingOutcome(c);
 if(outcome)return VS_REASONS[outcome.reason];
 return s.busy?'Stockfish réfléchit…':s.error?'Calcul interrompu':c.in_check()?'Échec':c.turn()==='w'?'Trait aux Blancs':'Trait aux Noirs';
}
function drawTrial(s,quiet=false){
 if(experiment!==s||s.mode!=='try')return;
 const line=s.line,records=line.records,count=records.length,last=records.at(-1),mine=last?.engine?records.at(-2):last;
 const c=line.c,done=C.trainingOutcome(c),turn=c.turn()==='w'?'Blancs':'Noirs';
 s.board.setChess(c,last?.m,c.in_checkmate()?'mate':last?.kind,quiet);
 $('trialStep').textContent=trialLabel(s);
 $('trialTurn').textContent=count?count+' coup'+(count>1?'s':''):'Essai libre';
 $('trialUndo').disabled=$('trialReset').disabled=!count;
 const tip=$('trialHint');
 tip.classList.add('hide');tip.onclick=null;
 let html='';
 if(!last){
  html='<strong>'+esc(s.ctx&&!s.after?'Remplace '+C.frenchSan(s.ctx.move.san)+' par le coup de ton choix.':'Joue un coup pour tester ton idée.')+'</strong>'+
   '<p>'+(s.auto?'Stockfish répondra.':'Tu joues les deux camps.')+' Ta partie reste intacte.</p>';
  const best=s.ctx?.x?.best;
  if(!s.after&&s.ctx?.x?.k!=='unknown'&&C.validUci(best)){
   const suggestion=G.describe(line.base,best);
   if(suggestion&&suggestion.san!==C.frenchSan(s.ctx.move.san)){
    tip.textContent='Essayer '+suggestion.san;tip.classList.remove('hide');
    tip.onclick=()=>playTrial(s,uciObj(best));
   }
  }
 }else{
  const side=mine.m.color==='w'?'Blancs':'Noirs',grade=mine.kind&&MOVE_BADGES[mine.kind];
  const comparison=mine===records[0]&&!s.after&&s.ctx&&mine.note?
    G.contrast(G.describe(s.fen,s.ctx.move),mine.note,s.ctx.reply):'';
  const label=mine.manual?side:'Ton essai';
  html='<strong>'+label+' · '+esc(C.frenchSan(mine.m.san))+(grade?' · '+esc(grade[2]):'')+'</strong>';
  const result=done&&done.reason!=='mate'?'Partie nulle. '+VS_REASONS[done.reason]+'.':'';
  const reason=comparison||mine.note?.lead;
  if(reason&&(last.engine||!result))html+='<p>'+esc(reason)+'</p>';
  if(last.engine)html+='<strong>Réponse de Stockfish · '+esc(C.frenchSan(last.m.san))+'</strong>'+
    (result?'':'<p>'+esc(last.note?.lead||'')+'</p>');
  if(result)html+='<p>'+esc(result)+'</p>';
  if(s.error){
   html+='<p class="trial-habit">'+esc(s.error)+' Réessaie ou désactive la réponse de Stockfish pour jouer les deux camps.</p>';
   tip.textContent='Réessayer';tip.classList.remove('hide');tip.onclick=()=>replyTrial(s,mine);
  }
  if(!s.auto&&!done)html+='<p class="trial-detail">'+turn+' au trait.</p>';
 }
 $('trialText').innerHTML=html;
}
function playTrial(s,mv){
 if(experiment!==s||s.mode!=='try'||s.busy||s.error)return;
 const rec=s.line.play(mv);
 if(!rec)return;
 rec.manual=!s.auto;
 if(!s.auto||s.line.c.game_over())return drawTrial(s);
 return replyTrial(s,rec);
}
async function replyTrial(s,rec){
 if(experiment!==s||s.busy||!s.auto||s.mode!=='try'||rec!==s.line.records.at(-1)||rec.engine)return;
 const line=s.line,ticket=++s.ticket;
 const active=()=>experiment===s&&s.mode==='try'&&s.ticket===ticket&&s.session===ana&&line===s.line&&view==='ana'&&!ana.vs;
 s.error='';s.busy=true;drawTrial(s);
 const evaluate=async pos=>{
  const key=pos.fen+'|'+pos.position;
  if(s.cache.has(key))return s.cache.get(key);
  const r=await eng.run(pos.fen,{key:'trial',depth:12,urgent:true,position:pos.position});
  if(!active()||!C.validUci(r?.best)||!C.legalLine(Chess,pos.fen,[r.best],true))return null;
  const a=r.lines?.[0],ev=a?.s&&a.pv?.[0]===r.best?{s:a.s,pv:a.pv,depth:a.d,requestedDepth:12}:null;
  const entry={best:r.best,ev};
  if(s.cache.size>=32)s.cache.delete(s.cache.keys().next().value);
  s.cache.set(key,entry);
  return entry;
 };
 try{
  // Les deux calculs comparent le même camp à profondeur identique.
  const before=await evaluate(rec.before);
  if(!active())return;
  const response=await evaluate(rec.after);
  if(!active())return;
  if(!response)throw Error('engine');
  const grade=C.analyseMoves({fens:[rec.before.fen,rec.after.fen],mvs:[rec.m],ev:[before?.ev,response.ev]})[0];
  const reply=line.play(response.best,true);
  if(!reply)throw Error('reply');
  if(grade.k!=='unknown')rec.kind=C.moveBadgeKind(grade);
 }catch{
  if(active())s.error='Stockfish n’a pas pu proposer de réponse.';
 }finally{
  if(active()){s.busy=false;drawTrial(s);}
 }
}
function pauseExperiment(){
 const s=experiment;if(!s)return;
 if(s.mode==='demo'){stopExample(s);updatePlayback(s);}
 else if(s.busy){stopTrial(s);s.error='Le calcul a été mis en pause.';drawTrial(s,true);}
}

/* Questions sur une copie de la position. La partie d’origine reste intacte. */
let studyDesk=null;
const deskUci=m=>m.from+m.to+(m.promotion||'');
function deskClose(){
 const t=studyDesk;if(!t)return;
 studyDesk=null;t.serial++;eng.cancel('desk');ciSilence();
 t.board.cancelDrag();t.board.finishFlight();allBoards.delete(t.board);
 if(t.promotion&&promoResolve){$('mPromo').classList.add('hide');promoResolve(null);promoResolve=null;promoFocus=null;}
 $('genB').innerHTML='';$('genClose').textContent='Fermer';$('mGen').classList.remove('study-window');
}
function deskSource(key){
 if(reviewBusy||(key==='ana'&&ana.vs)||experiment)return null;
 const pair={
  ana:()=>view==='ana'&&!ana.comparing&&anaBoard,
  ac:()=>view==='academy'&&ac&&ac.mode!=='exam'&&!ac.replying&&!ac.finished&&!ac.reflecting&&(ac.example?acDemoBoard:ac.steps[ac.step].kind!=='quiz'&&acBoard),
  ci:()=>view==='coach'&&ci&&!ci.lock&&ciBoard,
  prof:()=>professor?.source(),
  og:()=>view==='open'&&og&&!og.busy&&!og.editing&&ogBoard,
  pz:()=>view==='puz'&&pz.p&&!pz.lock&&pz.mode!=='exam'&&!tcSession?.timed&&pzBoard,
  eg:()=>view==='end'&&eg.d&&!eg.lock&&eg.mode!=='exam'&&!eg.quizActive&&egBoard
 }[key]?.();
 if(!pair?.c)return null;
 let last=null;
 if(key==='ac'&&!ac.example&&ac.rejected?.fen===pair.c.fen())last=ac.rejected;
 else if(key==='ci'&&ci.lastRejected?.fen===pair.c.fen())last=ci.lastRejected;
 else if(key==='ana'&&ana.idx){
  const n=ana.idx-1,side=analysisSide();
  const ctx=coachContext(side&&ana.mv[n]?.color!==side&&n>0?n-1:n);
  if(ctx?.move)last={fen:ctx.fen,played:deskUci(ctx.move)};
 }
 if(!last&&key!=='ana'){
  const h=pair.c.history({verbose:true}),side=key==='ac'?pair.orient:pair.o.color?.()||pair.orient;
  let i=h.length-1;while(i>=0&&h[i].color!==side)i--;
  if(i>=0){
   const copy=new Chess(); // Une séquence peut partir d’une FEN arbitraire.
   if(copy.load_pgn(pair.c.pgn())&&copy.fen()===pair.c.fen()){
    for(let n=h.length-1;n>=i;n--)copy.undo();
    last={fen:copy.fen(),played:deskUci(h[i])};
   }
  }
 }
 return {board:pair,fen:pair.c.fen(),side:pair.orient,last};
}
function openDesk(key){
 const src=deskSource(key);
 if(!src){toast('Disponible en entraînement libre, hors examen, partie ou calcul en cours.');return;}
 if(key==='ana'){mentor?.pause();cancelLiveAnalysis();}
 const free=key==='ana'||key==='prof'&&professor?.free()||key==='ac'&&(ac.example||ac.answered)||key==='ci'&&ci.done||key==='og'&&og.done||key==='pz'&&pz.done||key==='eg'&&eg.over;
 showGen('Question au coach',`
 <div class="desk-layout">
  <div class="desk-play"><div class="board-toolbar"><span class="board-turn" id="deskBoardTurn"></span><button class="text-action" id="deskReset">Position de départ</button></div>
   <div class="bwrap"><div id="deskBoard"></div></div>
   <div class="desk-nav"><button id="deskPrev" class="btn sm sec">‹ Précédent</button><span id="deskCount"></span><button id="deskNext" class="btn sm sec">Suivant ›</button></div>
  </div>
  <div class="desk-talk">
   <div id="deskQuestions" class="desk-choices">
    <button data-ask="last">Mon coup</button><button data-ask="take">Pourquoi ne pas prendre ?</button>
    <button data-ask="threat">Menaces</button><button data-ask="plan">Plan de jeu</button>
   </div>
   <form id="deskForm" class="desk-form"><input id="deskText" aria-label="Ta question" maxlength="160" placeholder="Et si je joue Cf3 ?" autocomplete="off"><button type="submit" class="btn sm">Demander</button></form>
   <p class="small mut" id="deskWarning"></p>
   <div id="deskAnswer" aria-live="polite"></div><div class="desk-choices" id="deskChoices"></div>
  </div></div>`);
 $('mGen').classList.add('study-window');$('genClose').textContent='Retour à ma position';
 const t=studyDesk={...src,key,serial:0,helped:free,base:src.fen,line:[],index:0,cache:new Map(),original:src.board};
 t.board=new Board($('deskBoard'),{lockView:true,canMove:()=>studyDesk===t&&!t.c?.game_over(),color:()=>t.c?.turn(),onMove:m=>deskAsk(t,'try',deskUci(m)),onPromotion:x=>t.promotion=x});
 t.board.flip(t.side);
 $('deskWarning').textContent=free?'Essaie un coup ou choisis une question.':'Poser une question ou essayer un coup compte comme une aide.';
 $('deskForm').onsubmit=e=>{e.preventDefault();const q=$('deskText').value.trim();if(q)deskAsk(t,'text',q);};
 $('deskQuestions').onclick=e=>{const b=e.target.closest('[data-ask]');if(b)deskAsk(t,b.dataset.ask);};
 $('deskReset').onclick=()=>{deskCancel(t);t.base=t.fen;t.line=[];t.index=0;t.options=null;t.intro=null;deskRender(t);};
 $('deskPrev').onclick=()=>deskStep(t,-1);$('deskNext').onclick=()=>deskStep(t,1);
 deskRender(t);
}
function deskCancel(t){++t.serial;eng.cancel('desk');}
function deskStep(t,delta){
 if(studyDesk!==t||t.index+delta<0||t.index+delta>t.line.length)return;
 deskCancel(t);t.index+=delta;deskRender(t);
}
function deskReply(title,body,buttons=[]){
 $('deskAnswer').innerHTML='<b>'+esc(title)+'</b>'+(body?'<p>'+esc(body)+'</p>':'');
 $('deskChoices').innerHTML=buttons.map(([label],i)=>'<button data-choice="'+i+'">'+esc(label)+'</button>').join('');
 $('deskChoices').onclick=e=>{const b=e.target.closest('[data-choice]');if(b)buttons[Number(b.dataset.choice)]?.[1]();};
}
function deskRender(t){
 const c=t.c=new Chess(t.base);let last;
 for(const u of t.line.slice(0,t.index))last=c.move(uciObj(u));
 t.board.setChess(c,last,null,true);
 const next=t.line[t.index],arrows=next?[uciObj(next)]:[];
 if(!t.index&&t.threat?.from)arrows.unshift({...t.threat,color:'#c43731'});
 t.board.arrows(arrows);
 $('deskPrev').disabled=t.index===0;$('deskNext').disabled=!next;
 $('deskCount').textContent=t.line.length?t.index+' / '+t.line.length:'Essai libre';
 const note=t.index?G.series(t.base,t.line.slice(0,t.index),'exercise').at(-1):null;
 const options=(t.options||[]).map(o=>[o.title,()=>{deskCancel(t);t.line=o.moves;t.index=0;t.intro=o.intro;deskRender(t);}]);
 deskReply(note?note.san+' · '+(last.color==='w'?'Blancs':'Noirs'):t.intro?.title||'À toi de jouer',
  note?note.lead+' '+(note.extra||''):t.intro?.body||'Déplace une pièce sur cette copie pour comparer ton idée à la suite conseillée. Tu peux reprendre la main à chaque coup.',options);
}
function deskAssist(t){
 if(t.helped)return;
 t.helped=true;
 if(t.key==='ac'&&ac&&!ac.answered)ac.independent=false;
 if(t.key==='ci'&&ci)ci.assisted=true;
 if(t.key==='prof')professor?.help();
 if(t.key==='eg'&&eg)eg.assisted=true;
 if(t.key==='og'&&og)og.helped=true;
 if(t.key==='pz'&&pz&&!pz.failed&&!pz.done)$('pzHint').onclick();
 $('deskWarning').textContent='Aide utilisée pour cette position.';
}
async function deskAsk(t,kind,raw=''){
 if(t!==studyDesk)return;
 deskCancel(t);const id=t.serial,live=()=>studyDesk===t&&id===t.serial;
 let fen=t.c.fen(),move=kind==='try'?raw:null;
 const c=new Chess(fen);
 if(kind==='text'){
  const advice=labView?.personal(raw);
  if(advice)return deskReply(advice.title,advice.lead);
  const parsed=mentor?.parseQuestion(fen,raw);
  if(!parsed)return deskReply('Question sur la position','Tu peux utiliser les boutons ou jouer ton idée sur le plateau.');
  if(parsed.square){
   deskAssist(t);const q=parsed.square;
   t.board.arrows(parsed.arrows);return deskReply(q.title,q.lead+' '+(q.more||''));
  }
  if(parsed.moves){
   if(parsed.moves.length!==1){
    if(parsed.moves.length)deskAssist(t);
    return deskReply(parsed.moves.length?'Quelle pièce ?':'Ce coup est impossible ici',parsed.moves.length?'Précise ton choix.':'Vérifie le trait, la trajectoire et la sécurité du roi.',parsed.moves.map(m=>[C.frenchSan(m.san),()=>deskAsk(t,'try',deskUci(m))]));
   }
   move=deskUci(parsed.moves[0]);kind='try';
  }else kind=parsed.kind;
 }
 if(kind==='last'){
  let last=t.last;
  if(t.index>0){const prev=new Chess(t.base);for(const u of t.line.slice(0,t.index-1))prev.move(uciObj(u));last={fen:prev.fen(),played:t.line[t.index-1]};}
  if(!last)return deskReply('Quel coup ?', 'Joue ton idée sur cette copie ou écris les deux cases, par exemple e2e4.');
  fen=last.fen;move=last.played;
 }
 if(kind==='take'){
  const list=c.moves({verbose:true}).filter(m=>m.captured);
  if(!list.length)return deskReply('Aucune prise légale','Regarde si une pièce bloque le trajet ou si le roi serait exposé.');
  deskAssist(t);
  if(list.length>1){
   t.board.arrows(list.slice(0,5).map(m=>({from:m.from,to:m.to})));
   return deskReply('Quelle prise veux-tu vérifier ?','Je comparerai ce que l’adversaire peut répondre.',list.map(m=>[C.frenchSan(m.san),()=>deskAsk(t,'try',deskUci(m))]));
  }
  move=deskUci(list[0]);
 }
 if(!move&&!['plan','threat','best'].includes(kind))return deskReply('Précise ton idée','Essaie « Qui défend e4 ? », « Quel est le plan ? » ou déplace une pièce.');
 const original=new Chess(fen);
 if(original.game_over())return deskReply('Position terminée',original.in_checkmate()?'Échec et mat.':original.in_stalemate()?'Pat.':'Partie nulle.');
 if(move&&!C.legalLine(Chess,fen,[move],true))return deskReply('Coup indisponible','Reviens à la position précédente.');
 deskAssist(t);
 t.threat=kind==='threat'?C.positionThreat(Chess,fen):null;
 const danger=kind==='threat'?t.threat?.text||mentor?.pressure(original)||'Pas de mat en un ni de pièce non protégée repérée.':'';
 const first=move?G.describe(fen,move,'exercise'):null;
 if(first)t.board.arrows([{from:first.m.from,to:first.m.to}]);
 const search=async candidate=>{
  const key=fen+'|'+(candidate||'');
  if(t.cache.has(key))return t.cache.get(key);
  if(!eng.ok||!live()||reviewBusy)return null;
  try{
   const r=await eng.run(fen,{key:'desk',depth:13,urgent:true,...(candidate?{searchmoves:[candidate]}:{})});
   const line=C.coachEngineLine(Chess,fen,r,13,candidate);
   if(live()&&line){if(t.cache.size>=32)t.cache.clear();t.cache.set(key,line);}
   return line;
  }catch{return null;}
 };
 deskReply('Calcul en cours…',first?.lead||danger);
 const ref=await search(null);if(!live())return;
 const trial=move&&ref?.pv[0]!==move?await search(move):ref;if(!live())return;
 const line=trial?.pv||(move?[move]:[]);
 if(!line.length){
  if(t.threat?.from)t.board.arrows([{...t.threat,color:'#c43731'}]);
  return deskReply('Observation du plateau',danger||'Stockfish indisponible. Essaie un coup sur l’échiquier pour voir son effet.');
 }
 const notes=G.series(fen,line,'exercise'),[a,b,d]=notes;
 const end=new Chess(a.after);
 const same=ref?.pv[0]===move,comparable=ref&&trial?C.comparableCoachScore(ref.s,trial.s,original.turn()):null;
 const verdict=end.in_checkmate()?'Mat':end.in_stalemate()?'Pat':same?'Premier choix':comparable===true?'Alternative solide':comparable===false?'Coup moins favorable':'Effet du coup';
 const title=move?a.san+' · '+verdict:kind==='threat'?'Menace et défense':kind==='plan'?'Plan pour les '+(original.turn()==='w'?'Blancs':'Noirs'):'Coup conseillé';
 const proof=move&&b?C.coachMoveFacts(Chess,fen,move,ref?.pv[0],line[1]):null;
 const response=b?'Après '+a.san+', une réponse possible est '+b.san+'. '+b.lead:'';
 const plan=d?'Tu peux ensuite jouer '+d.san+'. '+d.lead:'';
 const alternative=move&&!same&&ref&&!end.in_checkmate()?G.describe(fen,ref.pv[0],'exercise'):null;
 const detail=[danger,t.threat?.from?'En rouge, la menace. En vert, une réponse possible.':'',(move?'':a.san+' · ')+a.lead,proof?.threats?.[0],response,plan,alternative?'Autre idée · '+alternative.san+'. '+alternative.lead:'',trial?'':'Sans calcul complet, je décris uniquement ce coup.'].filter(Boolean).join(' ');
 t.intro={title,body:detail};t.base=fen;t.line=line;t.index=0;t.options=[];
 if(alternative)t.options=[{title:'Mon idée · '+a.san,moves:line,intro:t.intro},{title:'Conseil · '+alternative.san,moves:ref.pv,intro:{title:alternative.san,body:alternative.lead+' '+(alternative.extra||'')}}];
 deskRender(t);
 if(window.innerWidth<=760)$('deskAnswer').scrollIntoView?.({block:'nearest'});
 ciSay(title+'. '+detail);
}
for(const key of ['ana','ci','ac','og','eg','pz'])$(key+'Desk').onclick=()=>openDesk(key);

/* ---------- Fenêtres ---------- */
let genReturnFocus=null;
function showGen(t, html) {
 narrator?.stop();
 arenaView?.stop();labView?.leaveDialog();deskClose();
 if(experiment)disposeExperiment();
 if($('mGen').classList.contains('hide'))genReturnFocus=document.activeElement;
 $('mGen').querySelector?.('.sheet')?.scrollTo?.(0,0);
 $('genT').textContent=t;$('genB').innerHTML=html;$('genB').onclick=null;$('mGen').classList.remove('hide');$('genT').focus?.({preventScroll:true});
}
function closeGen() {
 narrator?.stop();
 arenaView?.stop();labView?.leaveDialog();
 const resumeDesk=studyDesk?.key==='ana';deskClose();
 if(resumeDesk&&view==='ana'&&!ana.vs&&!document.hidden)anaEval(anaChess());
 const prev=disposeExperiment();
 $('mGen').classList.add('hide');if(genReturnFocus?.isConnected)genReturnFocus.focus?.({preventScroll:true});genReturnFocus=null;
 if(prev?.session===ana&&view==='ana'&&!ana.vs&&!ana.comparing&&!document.hidden){mentor?.onBoard();anaEval(anaChess());}
}
document.addEventListener('keydown',e=>{
 const mod=['mPromo','mGen','mOnb'].map($).find(m=>!m.classList.contains('hide'));if(!mod)return;
 if(e.key==='Escape'&&mod.id==='mGen'){e.preventDefault();closeGen();return;}
 if(e.key!=='Tab')return;
 const items=[...mod.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]')].filter(el=>el.getClientRects().length&&el.tabIndex>=0);
 if(!items.length){e.preventDefault();return;}
 const index=items.indexOf(document.activeElement);
 if(index<0||(e.shiftKey&&index===0)||(!e.shiftKey&&index===items.length-1)){e.preventDefault();items[e.shiftKey?items.length-1:0].focus();}
});
$('dialogClose').onclick = $('genClose').onclick = closeGen;
$('mGen').addEventListener('click', e => { if (e.target.id === 'mGen') closeGen(); });

/* ---------- Accueil : fenêtre de démarrage ---------- */
let onb = { time: 30, goal: 'elo' };
function opts(el, list, val, key) {
  el.innerHTML = list.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(val)}">${esc(l)}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; onb[key] = key === 'time' ? +b.dataset.v : b.dataset.v; el.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
}
function openOnb(step,creating=false) {
  onb = { creating,importing:step===2,time: profile?.time || 30, goal: profile?.goal || 'elo' };
  $('fUser').value = profile?.user || ''; $('fTarget').value = profile?.target || '';
  opts($('fTime'), TIMES.map(t => [t, t < 60 ? t + ' min' : Math.floor(t / 60) + ' h' + (t % 60 ? ' ' + (t % 60) : '')]), onb.time, 'time');
  opts($('fGoal'), GOALS, onb.goal, 'goal');
  $('onbMsg').textContent = ''; $('fPaste').value = ''; $('fPgn').value = '';
  $('onbExtras').open=!!(profile?.user||onb.importing||creating);
  if(creating)$('fUser').value='';
  $('onbCancel').classList.toggle('hide',!profile);
  $('mOnb').classList.remove('hide');
  onbStep(step===2&&profile?.user?2:1);
}
let syncOk = 0;
function refreshOnboarding(){
 const user=$('fUser').value.trim(),required=!!(onb.importing||onb.creating||profile?.user);
 $('onbT').textContent=onb.creating?'Nouveau joueur':onb.importing?'Mes parties Chess.com':profile?'Mon programme':'Ton entraînement';
 $('onbIntro').textContent=onb.creating?'Choisis un pseudo pour séparer les progressions sur cet appareil.':
  onb.importing?'Indique ton pseudo pour retrouver tes parties et tes erreurs.':'Choisis ton rythme et ton objectif. Tu pourras les modifier dans Profil.';
 $('onbNotice').textContent='';
 $('onbNext').textContent=user||required?'Continuer':profile?'Enregistrer':'Commencer';
 $('onbOptional').classList.toggle('hide',required);
 $('onbUsernameHint').textContent=required?'Avec ton pseudo Chess.com, le coach recherche tes parties publiques à chaque retour.':'Avec ton pseudo Chess.com, le coach recherche tes parties publiques à chaque retour. Tu peux aussi l’ajouter plus tard.';
 $('fUser').required=required;
 $('onb1').classList.toggle('just-import',onb.importing);
}
$('fUser').addEventListener('input',refreshOnboarding);
$('onbCancel').onclick=()=>{if(!manualImportBusy&&profile)$('mOnb').classList.add('hide');};
function onbStep(n) {
  $('onbStage').textContent=n===2?'Mes parties':onb.importing?'Mon pseudo':'Mon programme';
  $('mOnb').setAttribute('aria-labelledby',n===1?'onbT':'onbImportTitle');
  if(n===1)refreshOnboarding();
  $('onb1').classList.toggle('hide', n !== 1); $('onb2').classList.toggle('hide', n !== 2);
  $('st2').classList.toggle('on', n === 2);
  $('mOnb').querySelector?.('.sheet')?.scrollTo?.(0,0);
  $(n===1?'onbT':'onbImportTitle').focus?.({preventScroll:true});
  if (n === 2) {
    const u = ($('fUser').value || profile?.user || '').trim();
    if (!u) { $('onbLinks').innerHTML = '<p class="small mut">Indique ton pseudo à l\'étape précédente pour voir tes liens.</p>'; return; }
    const d = new Date(), L = [];
    for (let k = 0; k < 4; k++) { const x = new Date(d.getFullYear(), d.getMonth() - k, 1); const y = x.getFullYear(), m = String(x.getMonth() + 1).padStart(2, '0'); L.push(`<a class="mlink" href="https://api.chess.com/pub/player/${encodeURIComponent(u.toLowerCase())}/games/${y}/${m}/pgn" target="_blank" rel="noopener">${x.toLocaleDateString(globalThis.CoachLang?.locale||'fr-FR', { month: 'long', year: 'numeric' })}<span>Télécharger ↓</span></a>`); }
    L.push(`<a class="mlink" href="https://www.chess.com/games/archive/${encodeURIComponent(u)}" target="_blank" rel="noopener">Toutes mes parties sur Chess.com<span>Ouvrir ↗</span></a>`);
    $('onbLinks').innerHTML = L.join('');
    onbSync(u);
  }
}
async function onbSync(u) {
  if(C.userKey(u)!==C.userKey(profile?.user))return;
  syncOk=0;
  $('syncDot').className = 'dot busy'; $('syncT').textContent = 'Connexion à Chess.com…'; $('syncS').textContent = ''; $('syncBar').style.width = '3%'; $('syncRetry').classList.add('hide');
  try {
    const {n,total}=await syncGames(false,(t,p)=> { $('syncS').textContent = t+' · '+Math.floor(p*100)+' %'; $('syncBar').style.width = Math.round(p * 100) + '%'; });
    initPzElo();
    $('syncDot').className = 'dot on'; $('syncT').textContent = '✓ Connecté à Chess.com'; $('syncBar').style.width = '100%';
    $('syncS').textContent = total ? total+' partie(s) récupérée(s) dont '+n+' nouvelle(s). Touche « Terminer ».' : myGames().length?'Tes parties sont à jour. Touche « Terminer ».':'Compte trouvé, mais aucune partie récente.';
    syncOk = n || 1;
  } catch (e) {
    $('syncDot').className = 'dot';
    if (e.nf) { $('syncT').textContent = 'Compte introuvable'; $('syncS').textContent = `Aucun joueur « ${u} » sur Chess.com. Vérifie l'orthographe avec « Retour ».`; }
    else { $('syncT').textContent = 'Import interrompu'; $('syncS').textContent = syncFailure(e); $('manBox').open = true; }
    $('syncRetry').classList.remove('hide');
  }
}
$('syncRetry').onclick = () => onbSync(($('fUser').value || profile?.user || '').trim());
function currentBundle(){return {profile,state:S,games,pref:PREF};}
let manualImportBusy=false;
function canChangeProfile(){
 if(ana.vs){toast('Arrête ou termine ton entraînement avant de changer de profil.');return false;}
 if(manualImportBusy||(syncing&&!syncJob?.silent)||reviewBusy||opRepBuildBusy||eg.lock||ana.vsBusy||pz.lock&&pz.p){toast('Attends la fin du calcul ou de la synchronisation avant de changer de profil.');return false;}
 return true;
}
function reloadProfile(){lichessLink?.stop();syncJob?.controller.abort();mobile.halt();location.hash='home';location.reload();}
function saveProfile() {
  const t=+$('fTarget').value,user=$('fUser').value.trim();
  if(user.length>100||(!user&&(onb.creating||onb.importing||profile?.user))){
   $('onbExtras').open=true;$('onbNotice').textContent='Indique ton pseudo Chess.com pour continuer.';$('fUser').focus?.();return false;
  }
  const next={user,time:onb.time,goal:onb.goal,baseElo:profile?.user===user?(profile?.baseElo??null):null,target:t>=400&&t<=3000?t:null};
  if((profile?.user&&C.userKey(profile.user)!==C.userKey(user))||(!profile?.user&&user&&(onb.creating||store.hasArchive(user)))){
    if(!canChangeProfile())return false;
    if(!confirmChoice('Changer de joueur ? La progression actuelle sera conservée séparément sur cet appareil.'))return false;
    try{
      const old=store.archived(user);
      if(!old&&store.hasArchive(user))throw Error('Ce profil archivé est illisible. Aucun changement effectué.');
      const target=old||{profile:next,state:C.defaults(),games:[],pref:PREF};
      C.activateLocal(store,currentBundle(),target,Chess);reloadProfile();return false;
    }catch(e){toast(e.message);return false;}
  }
  if(profile?.pzInit)next.pzInit=profile.pzInit;
  if(!store.set('profile',next))return false;
  const before=profile;profile=next;if(typeof mobile!=='undefined')mobile.changePlayer(before);return true;
}
$('onbNext').onclick = () => {
 if(!saveProfile())return;
 if(!profile.user){finishOnb(0);return;}
 onbStep(2);
};
$('onbBack').onclick = () => onbStep(1);
$('onbSkip').onclick = () => { if (!profile&&!saveProfile())return; finishOnb(0); };
$('onbDone').onclick=async()=>{
 if(manualImportBusy)return;manualImportBusy=true;
 const owner=profile,btn=$('onbDone');btn.disabled=true;
 try{
  let txt=$('fPaste').value;
  const files=[...$('fPgn').files];if(txt.length+files.reduce((n,f)=>n+f.size,0)>20*1024*1024)throw Error('Import limité à 20 Mo par lot.');
  for(const f of files)txt+='\n\n'+await f.text();
  if(profile!==owner)return;
  let n=0;
  if(txt.trim()){
    const list=parsePGN(txt),u=userName();
    const matching=list.filter(g=>u&&[g.w,g.b].some(name=>name.toLowerCase()===u));
    if(!list.length){$('onbMsg').textContent='Aucune partie reconnue dans ce fichier ou ce texte.';return;}
    if(!matching.length){$('onbMsg').textContent='Aucune partie ne correspond au pseudo « '+(profile?.user||'')+' ». Aucune partie enregistrée.';return;}
    n=addGames(matching);
    if(matching.length<list.length)toast((list.length-matching.length)+' partie(s) d’autres joueurs ignorée(s).');
  }else if(!syncOk){$('onbMsg').textContent=syncing?'Patiente, la récupération est en cours…':'Aucune partie récupérée : réessaie, importe un fichier, ou touche « Plus tard ».';return;}
  initPzElo();finishOnb(n||(syncOk>1?syncOk:0));
 }catch(e){$('onbMsg').textContent='Import impossible : '+e.message;}
 finally{manualImportBusy=false;btn.disabled=false;}
};
function finishOnb(n) {
  $('mOnb').classList.add('hide');
  if (n) toast(n + ' partie' + (n > 1 ? 's' : '') + ' importée' + (n > 1 ? 's' : '') + ' · répertoire mis à jour');
  op.line = null; renderHome();
  if(view==='account')renderProfileCard();
  if(view==='ana'&&onb.importing&&n&&!ana.vs&&myGames(true).length)$('anaGames').click();
  if(currentRoute==='coach/report')ciDiagnosisRender();
}
$('engChip').onclick=async()=>{if(eng.ok){toast(eng.name+' tourne dans ton navigateur.');return;}if(!eng.booting)eng.ready=eng.boot();toast('Chargement du moteur…');if(await eng.ready){toast(eng.name+' prêt');if(view==='ana')anaRefresh();}else toast('Moteur indisponible : vérifie la connexion ou le cache.');};

/* ---------- Réglages, sauvegarde, restauration ---------- */
// Le transfert local reste disponible même sans le service de sauvegarde.
function updateBackupPanel({info,active,busy,dirty,needsProfile},message){
 const note=$('cloudMessage'),summary=$('deviceStatus');
 if(summary)summary.textContent=active?(dirty||busy?'Sauvegarde en attente…':'Copie privée à jour dans cet onglet'):info?.modified_at?'Dernière copie du '+new Date(info.modified_at).toLocaleString(globalThis.CoachLang?.locale||'fr-FR'):'Copie privée ou transfert par fichier';
 if(!note||$('mGen').classList.contains('hide')){if(message&&!busy&&!dirty)toast(message);return;}
 const date=info?.modified_at?new Date(info.modified_at).toLocaleString(globalThis.CoachLang?.locale||'fr-FR'):'aucune copie';
 note.textContent=message||(info?info.nickname+' · '+date+(active?' · Enregistrement automatique activé':''):'');
 for(const id of ['cloudCheck','cloudStart','cloudRead','cloudDelete','cloudStop'])$(id).disabled=busy;
 $('cloudCheck').classList.toggle('hide',!!info);
 $('cloudProfile').classList.toggle('hide',!needsProfile);
 $('cloudStart').classList.toggle('hide',!info||active);
 $('cloudStop').classList.toggle('hide',!active);
 for(const id of ['cloudRead','cloudDelete'])$(id).classList.toggle('hide',!info?.revision||active);
}
function openTransfer(){
 showGen('Changer d’appareil',`<div class="transfer-panel">
  <h3>Transfert par fichier</h3>
  <p class="small mut">Exporte le profil actif, puis ouvre ce fichier depuis ton autre appareil. Il contient tes parties et tes réglages. Conserve-le dans un endroit privé.</p>
  <div class="ci-actions"><button class="btn sm" id="deviceSave">Exporter</button><button class="btn sm sec" id="deviceRestore">Restaurer</button></div>
  <input type="file" id="deviceFile" accept=".json,application/json" class="hide">
  <p id="deviceMessage" class="small mut" role="status"></p>
  <div id="privateBackup" class="hide">
   <h3>Sauvegarde privée</h3>
   <p class="small mut">Une seule copie par compte Chess Coach. L’activation envoie ton profil actif, tes parties, ta progression et tes réglages à Supabase. Seul ton compte y a accès. Les modifications sont ensuite enregistrées jusqu’au rechargement ou à la fermeture de la page. Pour les retrouver ailleurs, choisis « Récupérer ».</p>
   <p id="cloudMessage" class="small" role="status"></p>
   <div class="game-actions">
    <a class="btn sm sec hide" id="cloudProfile" href="amis.html">Choisir mon pseudo</a>
    <button class="btn sm" id="cloudCheck">Vérifier mon compte</button>
    <button class="btn sm hide" id="cloudStart">Activer pour cette session</button>
    <button class="btn sm sec hide" id="cloudRead">Récupérer</button>
    <button class="btn sm sec hide" id="cloudStop">Désactiver</button>
    <button class="btn sm ghost hide" id="cloudDelete">Supprimer la copie en ligne</button>
   </div>
  </div></div>`);
 $('deviceSave').onclick=()=>downloadBackup(C.asBackup(currentBundle()),'chess-coach-'+todayKey()+'.json',$('deviceMessage'));
 $('deviceRestore').onclick=()=>{if(canChangeProfile())$('deviceFile').click();};
 $('deviceFile').onchange=()=>readBackupFile($('deviceFile'),$('deviceMessage'));
 if(!privateBackup)return;
 $('privateBackup').classList.remove('hide');
 const box=$('privateBackup');box.parentNode.prepend(box);
 updateBackupPanel(privateBackup.state());
 $('cloudCheck').onclick=()=>privateBackup.request('info');
 $('cloudStart').onclick=()=>{
  const {info}=privateBackup.state();if(!info||!canChangeProfile())return;
  const question=info.revision?'Remplacer la copie privée déjà enregistrée et activer la sauvegarde automatique':'Envoyer le profil actif et activer la sauvegarde automatique';
  if(confirmChoice(question+' sur le compte « '+info.nickname+' » pour cette session ?'))privateBackup.request('start');
 };
 $('cloudRead').onclick=async()=>{
  if(!canChangeProfile())return;
  const panel=$('privateBackup'),payload=await privateBackup.request('read');
  if(!payload||!panel.isConnected||$('mGen').classList.contains('hide'))return;
  try{C.validateBackup(payload,Chess);showBackupPreview([payload]);}
  catch{$('cloudMessage').textContent='Copie invalide. La progression locale est conservée.';}
 };
 $('cloudStop').onclick=()=>privateBackup.request('stop');
 $('cloudDelete').onclick=()=>{
  if(confirmChoice('Supprimer définitivement la sauvegarde en ligne ? La progression sur cet appareil est conservée.'))privateBackup.request('delete');
 };
}
async function readBackupFile(input,msg){
 const file=input.files[0];if(!file)return;
 try{
  if(file.size>20*1024*1024)throw Error('Fichier trop volumineux (20 Mo maximum par import).');
  const entries=C.backupEntries(JSON.parse(await file.text()));
  if(input.isConnected&&!$('mGen').classList.contains('hide')&&canChangeProfile())showBackupPreview(entries);
 }catch(e){msg.textContent='Restauration impossible · '+e.message;}
}
$('deviceTransfer').onclick=openTransfer;


function downloadBackup(data,name,msg){
 try{
   const json=JSON.stringify(data),blob=new Blob([json],{type:'application/json'});if(blob.size>20*1024*1024)throw Error('Cette sauvegarde dépasse 20 Mo : exporte les profils séparément si possible.');const a=document.createElement('a'),url=URL.createObjectURL(blob);
   a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
   if(msg)msg.textContent='Téléchargement demandé. Vérifie le fichier dans tes téléchargements.';
 }catch(e){if(msg)msg.textContent='Export impossible : '+e.message;}
}
function openProfiles(){
 const active=C.userKey(profile?.user), archived=store.archives().filter(x=>x.user!==active);
 showGen('Profils sur cet appareil',`<p class="small mut">Les profils sont séparés, sans compte en ligne ni mot de passe. Ils ne sont pas protégés des autres personnes utilisant ce navigateur.</p>
 <div class="card"><b>${esc(profile?.user||'Sans pseudo')}</b><div class="small mut">Profil actif · ${games.length} parties · ${Object.keys(S.rep).length} lignes révisées</div></div>
 <div class="row" style="margin-top:12px"><button class="btn sm" id="profileNew">Ajouter un profil</button><button class="btn sm sec" id="profilesBack">Retour aux réglages</button></div>
 <h3 style="margin-top:16px;font-size:20px">Profils sauvegardés</h3><div id="profilesList">`+
 (archived.length?archived.map((x,i)=>`<div class="card" style="margin-top:8px"><b>${esc(x.value?.profile?.user||x.user||'Sans pseudo')}</b><div class="small mut">${x.error?esc(x.error):esc((x.value?.games?.length||0)+' parties')}</div>${x.error?'':`<div class="row" style="margin-top:8px"><button class="btn sm" data-local="switch" data-i="${i}">Activer</button><button class="btn sm sec" data-local="export" data-i="${i}">Exporter</button></div>`}</div>`).join(''):'<p class="small mut">Aucun autre profil sauvegardé.</p>')+'</div><div class="small" id="profilesMsg" role="status"></div>');
 $('profilesBack').onclick=openSettings;
 $('profileNew').onclick=()=>{if(!canChangeProfile())return;closeGen();openOnb(1,true);$('fUser').focus();};
 $('genB').onclick=e=>{
  const b=e.target.closest('[data-local]');if(!b)return;
  const x=archived[+b.dataset.i],msg=$('profilesMsg');if(!x?.value)return;
  if(b.dataset.local==='export'){downloadBackup(C.asBackup(x.value),'coach-echecs-profil-'+todayKey()+'.json',msg);return;}
  if(!canChangeProfile())return;
  try{
    if(!confirmChoice('Activer '+(x.value.profile?.user||x.user)+' ? Ton profil actuel sera sauvegardé séparément.'))return;
    const fresh=store.archived(x.user);if(!fresh)throw Error('Profil indisponible.');
    C.activateLocal(store,currentBundle(),fresh,Chess);reloadProfile();
  }catch(err){msg.textContent=err.message;}
 };
}
function showBackupPreview(entries){
 showGen('Vérifier la sauvegarde',`<p class="small mut">Sélectionne le profil à restaurer. Le profil actif sera conservé avant tout remplacement. L’import ne fusionne pas automatiquement les données.</p><div id="backupList">`+
 entries.map((b,i)=>`<button class="ln" data-backup="${i}"><span class="nm">${esc(b.profile?.user||'Sans pseudo')}<span class="sb">${esc(Array.isArray(b.games)?b.games.length:'?')} parties · ${esc(typeof b.date==='string'?b.date.slice(0,10):'date inconnue')}</span></span></button>`).join('')+'</div><div id="backupDetail" class="small mut" style="margin-top:10px">Choisis un profil pour vérifier son contenu.</div><button class="btn sm hide" id="backupApply" style="margin-top:10px">Restaurer ce profil</button><button class="btn sm ghost" id="backupCancel" style="margin-top:10px">Retour</button>');
 $('backupCancel').onclick=openSettings;let selected=null,busy=false;
 $('genB').onclick=e=>{
   const b=e.target.closest('[data-backup]');if(!b||busy)return;
   try{const entry=entries[+b.dataset.backup];const v=C.validateBackup(entry,Chess);selected=entry;
     $('backupDetail').textContent=(v.profile?.user||'Sans pseudo')+' · '+v.games.length+' parties · '+Object.keys(v.state.pzDone).length+' exercices tentés · '+Object.keys(v.state.rep).length+' lignes de répertoire. Format validé.';
     $('backupApply').classList.remove('hide');
   }catch(err){selected=null;$('backupDetail').textContent='Sauvegarde invalide : '+err.message;$('backupApply').classList.add('hide');}
 };
 $('backupApply').onclick=()=>{
   if(!selected||busy||!canChangeProfile())return;
   if(!confirmChoice('Restaurer ce profil ? La progression active sera conservée avant le remplacement.'))return;
   busy=true;
   try{C.restoreLocal(store,currentBundle(),selected,Chess);mobile.forget(selected.profile?.user);reloadProfile();}
   catch(err){$('backupDetail').textContent=err.message;busy=false;}
 };
}
async function refreshOfflineStatus(){
 const msg=$('cacheStatus');if(!msg)return;
 try{
  const sw=navigator.serviceWorker?.controller;if(!sw)throw Error('Recharge la page pour activer le mode hors connexion.');
  const result=await new Promise((resolve,reject)=>{const channel=new MessageChannel();const timer=setTimeout(()=>{channel.port1.close();reject(Error('État non vérifié'));},2500);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data);};sw.postMessage({type:'OFFLINE_STATUS'},[channel.port2]);});
  msg.textContent=result.total?result.ready?'Ressources disponibles hors connexion.':result.cached+' / '+result.total+' ressources en cache. Télécharge les fichiers manquants.':'État du cache non vérifié.';
 }catch(e){msg.textContent=e.message;}
}
function openSettings(group) {
  const opt = (k, list) => `<div class="opts" data-k="${k}">` + list.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${String(PREF[k]) === String(v)}">${esc(l)}</button>`).join('') + '</div>';
  const boardsAvailable=[['bois','Érable'],['noyer','Noyer'],['sauge','Sauge'],['ocean','Océan'],['graphite','Graphite'],['lavande','Lavande']];
  if(!boardsAvailable.some(([key])=>key===PREF.board))boardsAvailable.push([PREF.board,'Palette actuelle']);
  const preview='<div class="settings-preview" aria-hidden="true">'+['wp','bn','','bk','','wn','bp','wk'].map((piece,i)=>'<span class="'+(i===1?'preview-last':i===2?'preview-target':'')+'">'+(piece?pieceSVG(piece):'')+'</span>').join('')+'</div>';
  showGen('Réglages', `
<div data-language-slot="settings"></div>
<div class="field ui-mode-setting"><label>Affichage</label>${opt('uiMode',[['simple','Simple (conseillé)'],['full','Complet']])}<p class="tiny mut">En mode simple, les détails restent accessibles en ouvrant les rubriques.</p></div><details class="settings-group"><summary id="pref-reading">Apparence et lisibilité</summary>
<div class="field text-sizing"><label>Taille du texte</label>${opt('textSize',[['100','100 %'],['110','110 %'],['120','120 %'],['135','135 %']])}
<p id="textSample" aria-live="polite">Le cavalier attaque le pion e5 · ${PREF.textSize} %</p></div>
<div class="field"><label>Bouton « Plus » sur téléphone</label>${opt('hand',[['left','Main gauche'],['right','Main droite']])}<p class="tiny mut">Les raccourcis se placent du côté de ton pouce.</p></div>    <div class="field"><label>Accueil : priorité d’affichage</label>${opt('dashboard',[['balanced','Équilibré'],['learning','Académie et jeu'],['coach','Coach et programme']])}<p class="tiny mut">Les mêmes sections restent accessibles, dans un ordre différent.</p></div><div class="field"><label>Accessibilité</label>${opt('contrast',[[false,'Contraste standard'],[true,'Contraste renforcé']])}</div></details>
<details class="settings-group"><summary id="pref-goals">Profil et objectifs</summary>    <div class="field"><label>Profil</label><div class="small mut">${esc(profile?.user || 'Aucun pseudo')} · ${esc(profile?.time || 30)} min par jour</div><div class="row"><button class="btn sm sec" id="setProf">Modifier mon profil</button><button class="btn sm" id="setProfiles">Gérer les profils</button></div></div>    <div class="field"><label>Programme du coach</label><button class="btn sm sec" id="setGoals">Mes objectifs hebdomadaires</button></div></details>
<details class="settings-group board-choices"><summary id="pref-board">Échiquier et commandes</summary>
 <div class="field"><label>Couleur de l’échiquier</label>
 <div class="board-settings-preview">${preview}<div class="small mut">Touche une pièce puis sa destination, ou fais-la glisser. Les cercles indiquent les prises possibles.</div></div>
 ${opt('board',boardsAvailable)}</div>
 <div class="field"><label>Style des pièces</label>${opt('pieces',[['classic','Classiques'],['tokens','Médaillons'],['geometry','Géométriques']])}<p class="tiny mut">R = roi, D = dame, T = tour, F = fou, C = cavalier, P = pion.</p></div>
 <div class="field"><label>Taille de l’échiquier</label>${opt('boardSize',[['compact','Compact'],['standard','Standard'],['large','Grand']])}</div>
 <div class="field"><label>Repères</label>${opt('targets',[[true,'Coups possibles visibles'],[false,'Masquer les coups possibles']])}${opt('lastMove',[[true,'Dernier coup visible'],[false,'Masquer le dernier coup']])}${opt('coords',[[true,'Coordonnées'],[false,'Sans coordonnées']])}</div>
 <div class="field"><label>Déplacements</label>${opt('anim', [[true, 'Coups animés'], [false, 'Sans animation']])}<div id="boardMotionOptions" class="${PREF.anim?'':'hide'}">${opt('motion',[['souple','Fluides'],['rapide','Rapides']])}</div><p class="tiny mut">Le réglage de réduction des animations de ton appareil reste prioritaire.</p></div>
 <div class="field"><label>Sons des pièces</label>${opt('sound', [[true, 'Sons activés'], [false, 'Sans son']])}
 <div id="boardSoundOptions" class="${PREF.sound?'':'hide'}">
 ${opt('soundStyle',[['bois','Bois'],['feutre','Feutré']])}
 <label>Volume</label>${opt('volume',[['bas','Doux'],['normal','Normal'],['haut','Fort']])}
 <label>Écouter un exemple</label>
 <div class="board-samples">${[['mv','Déplacement'],['cap','Prise'],['castle','Roque'],['chk','Échec'],['promo','Promotion'],['mate','Mat']].map(([key,title])=>'<button type="button" class="btn sec sm" data-sound-test="'+key+'">'+title+'</button>').join('')}</div>
 </div></div>
</details>
<details class="settings-group"><summary id="pref-backup">Sauvegarde et installation</summary>    <div class="field"><label>Sauvegarde</label><div class="small mut">Ta progression est enregistrée sur cet appareil. Exporte-la pour la garder ou la transférer sur un autre téléphone.</div>
      <button class="btn sm sec" id="setPersist">Protéger le stockage local</button><div class="small mut" id="persistMsg" role="status"></div><div class="row"><button class="btn sm" id="setExp">Exporter ma progression</button><button class="btn sm sec" id="setImp">Importer une sauvegarde</button><button class="btn sm ghost" id="setExpAll">Exporter tous les profils</button></div>
      <input type="file" id="setFile" accept=".json,application/json" class="hide"><div class="small" id="setMsg" role="status"></div><button class="btn sm ghost hide" id="setRecover">Annuler la dernière restauration</button></div>    <div class="field"><label>Installation</label><button class="btn hide" id="setInstall">Installer Chess Coach</button><div id="installMsg" class="small mut" role="status"></div></div>    <div class="field"><label>Hors connexion</label><div class="small mut" id="cacheStatus" role="status">Vérification des ressources…</div><button class="btn sm sec" id="setOffline">Télécharger les ressources hors ligne</button><div class="small mut" id="offlineMsg" role="status"></div></div></details>
<details class="settings-group"><summary>Réinitialisation</summary>    <div class="field"><label>Réinitialiser</label><button class="btn sm ghost" id="setReset" style="justify-self:start;color:var(--acc)">Tout effacer sur cet appareil</button></div>
</details>
    <p class="tiny mut" style="margin-top:16px">Moteur : ${esc(eng.name || '—')} · Problèmes : Lichess et parties de maîtres · Pièces classiques : Cburnett (CC BY-SA 3.0) ; diagrammes alternatifs originaux. Application indépendante, non affiliée à Chess.com. · Version 8.2 · <a href="confidentialite.html" target="_blank" rel="noopener">Confidentialité</a></p>`);
  if(typeof group==='string' && group){
    const summary=$('pref-'+group);
    if(summary?.parentElement){
      summary.parentElement.open=true;
      summary.focus?.({preventScroll:true});
      summary.scrollIntoView?.({block:'start'});
    }
  }
  $('genB').onclick = e => {
    const sample=e.target.closest('[data-sound-test]');
    if(sample){
      const k=sample.dataset.soundTest;quietBoard();
      if(['promo','mate','chk'].includes(k))sfx('mv');
      sfx(k,['promo','mate','chk'].includes(k) ? .06 : 0);return;
    }
    const b = e.target.closest('.opts[data-k] button'); if (!b) return;
    const k = b.parentElement.dataset.k, v = b.dataset.v; if(!Object.hasOwn(C.prefDefaults(),k))return;
    const next=C.validPref({...PREF,[k]:v==='true'?true:v==='false'?false:v});
    if(!store.set('pref',next)){toast('Réglage non enregistré');return;}PREF=next;applyPref();
    b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    if(['sound','soundStyle','volume'].includes(k)){
      quietBoard();updateSoundControls();$('boardSoundOptions').classList.toggle('hide',!PREF.sound);
      if(PREF.sound)sfx('mv');
    }
    if(k==='anim'){
      $('boardMotionOptions').classList.toggle('hide',!PREF.anim);
      if(!PREF.anim)for(const board of allBoards)board.finishFlight();
    }
  };
  updateInstall();
  $('setInstall').onclick=async()=>{if(!installEvent)return;const req=installEvent;installEvent=null;try{await req.prompt();await req.userChoice;}catch(e){toast('Installation indisponible');}finally{updateInstall();}};
  refreshOfflineStatus();
  $('setProf').onclick = () => { if(canChangeProfile()){closeGen();openOnb(1);} };
  $('setProfiles').onclick=openProfiles;
  $('setGoals').onclick=openCoachGoals;
  $('setOffline').onclick=async()=>{const btn=$('setOffline'),msg=$('offlineMsg');btn.disabled=true;msg.textContent='Téléchargement des ressources…';try{if(!navigator.serviceWorker)throw Error('Service worker indisponible');const reg=await navigator.serviceWorker.getRegistration();const sw=reg?.active;if(!sw)throw Error('Recharge la page avant de télécharger');await new Promise((resolve,reject)=>{const channel=new MessageChannel();const timer=setTimeout(()=>reject(Error('Délai dépassé')),90000);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();e.data.ok?resolve():reject(Error(e.data.error||'Téléchargement incomplet'));};sw.postMessage({type:'OFFLINE_DOWNLOAD'},[channel.port2]);});msg.textContent='Ressources téléchargées.';refreshOfflineStatus();}catch(e){msg.textContent='Échec : '+e.message;}finally{btn.disabled=false;}};

  $('setPersist').onclick=async()=>{const msg=$('persistMsg');try{if(!navigator.storage?.persist)throw Error('Non disponible sur ce navigateur.');const ok=await navigator.storage.persist();msg.textContent=ok?'Stockage persistant accordé. Garde toutefois une sauvegarde externe.':'Protection non accordée : exporte régulièrement ta progression.';}catch(e){msg.textContent=e.message;}};
  $('setExp').onclick=()=>downloadBackup(C.asBackup(currentBundle()),'coach-echecs-'+todayKey()+'.json',$('setMsg'));
  $('setExpAll').onclick=()=>{try{downloadBackup(C.deviceBackup(currentBundle(),store.archives()),'coach-echecs-tous-profils-'+todayKey()+'.json',$('setMsg'));}catch(e){$('setMsg').textContent=e.message;}};
  $('setImp').onclick=()=>{if(canChangeProfile())$('setFile').click();};
  $('setFile').onchange=()=>readBackupFile($('setFile'),$('setMsg'));
  const recover=store.recovery(profile?.user);
  $('setRecover').classList.toggle('hide',!recover);
  $('setRecover').onclick=()=>{if(recover&&canChangeProfile())showBackupPreview([C.asBackup(recover)]);};
  let armed = false;
  $('setReset').onclick = () => {
    if (!armed) { armed = true; $('setReset').textContent = 'Touche encore pour confirmer : tout sera effacé'; return; }
    if(canChangeProfile()&&store.reset()){syncJob?.controller.abort();mobile.halt();location.reload();}
  };
}
$('profChip').onclick = () => openSettings();
if ('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1') && !/claude|anthropic/.test(location.hostname)) {
  let requested=false,waiting=null,timer;
  const banner=$('updateBanner'),apply=$('updateApply');
  function offer(reg){if(reg.waiting&&navigator.serviceWorker.controller){waiting=reg.waiting;banner.classList.remove('hide');}}
  apply.onclick=()=>{
    if(!waiting||!canChangeProfile())return;
    if(storageWarning||!store.isCurrent()){toast('Exporte ta progression avant de recharger.');return;}
    if(!confirmChoice('Installer la mise à jour ? Les exercices en cours non terminés seront réinitialisés.'))return;
    requested=true;apply.disabled=true;waiting.postMessage({type:'UPDATE_NOW'});
    timer=setTimeout(()=>{requested=false;apply.disabled=false;toast('Mise à jour non confirmée. Réessaie.');},15000);
  };
  $('updateLater').onclick=()=>banner.classList.add('hide');
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(requested){clearTimeout(timer);location.reload();}});
  const registerWorker=()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
    offer(reg);reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')offer(reg);});});
  }).catch(()=>{});
  if(document.readyState==='complete')registerWorker();else addEventListener('load',registerWorker,{once:true});
}

addEventListener('storage',e=>{if(e.key===null||e.key==='cc_bundle_v2'||['cc_profile','cc_state','cc_pref','cc_games'].includes(e.key))store.isCurrent();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){mentor?.pause();cancelLiveAnalysis();pauseExperiment();if(ana.vs)vsPause(true);}else if(view==='ana'&&!experiment)anaRefresh();});

/* ---------- Académie, leçons interactives hors ligne ---------- */
const A=CoachAcademy,D=CoachAcademyDeep,AC_LEVELS=['','Débutant','Intermédiaire','Avancé'];
let acFilter='all',ac=null;
const acBoard=new Board($('acBoard'),{lockView:true,canMove:()=>view==='academy'&&!!ac&&!ac.reflecting&&!ac.example&&!ac.finished&&!ac.answered&&!ac.replying&&(ac.mode==='exam'?ac.questions[ac.step]?.kind==='board':['board','sequence'].includes(ac.steps[ac.step]?.kind)),color:()=>ac?.c?.turn(),onMove:mv=>acMove(mv,true)});
const acProgress=()=>S.academy||{};
const acCompleted=()=>A.lessons.filter(l=>acProgress()[l.id]?.attempts).length;
const acPassed=()=>A.lessons.filter(l=>acProgress()[l.id]?.best===3).length;
const acDeep=()=>S.academyDeep||{};
const acDeepPassed=()=>A.lessons.filter(l=>acDeep()[l.id]?.best===D.TOTAL).length;
const acDeepProgress=()=>Object.fromEntries(Object.entries(acDeep()).map(([id,p])=>[id,{...p,best:p.best===D.TOTAL?3:p.best>=8?2:p.best>0?1:0}]));
function personalReport(){
 return C.skillReport(S,myGames(),userName());
}
function skillLesson(priority){
 if(!priority||S.academyPath.category!=='auto')return null;
 const chosen=S.academyPath.level==='auto'?null:Number(S.academyPath.level);
 const level=chosen||A.suggestedLevel(mainElo());
 const category={opening:'open',tactics:'tactics',ending:'end',strategy:'strategy'}[priority.id];
 const matches=A.lessons.filter(l=>(!chosen||chosen===l.level)&&acDeep()[l.id]?.best!==D.TOTAL&&
  (category?l.category===category:/^(roque|open-groque|defense-|roi-capture)/.test(l.id)));
 return matches.sort((a,b)=>Math.abs(a.level-level)-Math.abs(b.level-level)||Number(!!acDeep()[b.id])-Number(!!acDeep()[a.id]))[0]||null;
}
function acPath(){
 const list=A.learningPath(acDeepProgress(),mainElo(),C.coachInsights(S),S.academyPath);
 const suggested=skillLesson(personalReport().priority);
 return suggested?[suggested,...list.filter(l=>l.id!==suggested.id)].slice(0,6):list;
}
function renderSkillReport(){
 const r=personalReport(),weak=r.priority;
 $('skillCount').textContent=r.total?r.analyzed+' / '+r.total+' parties analysées · '+r.detailed+' bilans complets':'Importe tes parties pour construire ton bilan personnel.';
 $('skillRows').innerHTML=r.rows.map(s=>
  '<div class="skill-row'+(s===weak?' focus':'')+'"><div><b>'+s.label+'</b><strong>'+(s.score===null?'— / 10':gradeNumber(s.score)+' / 10')+'</strong></div>'+
  '<span class="bar" aria-hidden="true"><i style="width:'+(s.percent||0)+'%"></i></span>'+
  '<small>'+(s.n?s.percent+' % · '+s.e+' erreur'+(s.e===1?'':'s')+' sur '+s.n+' coup'+(s.n===1?'':'s')+' · '+s.count+' partie'+(s.count===1?'':'s')+(s.reliable?'':' · Provisoire'):'Aucun coup évalué')+'</small></div>').join('');
 $('skillPriority').textContent=weak?'Priorité du coach · '+weak.label+'. Des erreurs dans '+weak.errorsIn+' parties.':r.total?'Le coach attend au moins huit coups évalués et des erreurs dans deux parties avant de changer ta priorité.':'';
 $('skillTrain').classList.toggle('hide',!weak);
 $('skillTrain').textContent=weak?'Travailler · '+weak.label:'';
 $('skillTrain').onclick=()=>{
  if(!weak)return;
  if(ciSessionCurrent()?.items.some(i=>i.result===null)){dailyLaunch('coach');return;}
  if(ac&&!ac.finished){navigate('academy');toast('Termine ou quitte le cours en cours pour commencer le suivant.');return;}
  const lesson=skillLesson(weak);
  if(lesson){navigate('academy');acStart(lesson.id);}
  else if(weak.id==='strategy')dailyLaunch('strategy');
  else ciFocusTheme(weak.topic);
 };
 $('skillAnalyze').classList.toggle('hide',r.total>0&&!r.missing);
 $('skillAnalyze').textContent=r.total?'Compléter le bilan · '+r.missing+' partie'+(r.missing===1?'':'s'):'Importer mes parties';
 $('skillAnalyze').onclick=()=>{if(!r.total)openOnb(2);else $('ciDiagAnalyze').onclick();};
}

const acRecommend=()=>acPath()[0]||null;
function renderAcademyHome(){
 const rec=acRecommend();$('academyHomeProgress').textContent=acPassed()+' / '+A.lessons.length+' compétences validées · '+acDeepPassed()+' approfondies';
 $('academyHomeRec').textContent=rec?'Conseillé : '+rec.title:'Aucun cours restant dans ton parcours. Tu peux modifier tes choix ou réviser.';
 $('academyHomeGo').onclick=()=>{ac=null;go('academy');};
}
function renderAcademy(){
 mobile.soon();
 $('acTotal').textContent=A.lessons.length+' leçons · 3 niveaux';
 $('acCatalog').classList.toggle('hide',!!ac);$('acLesson').classList.toggle('hide',!ac);
 if(ac){renderAcStep();return;}
 acRenderMemory();
 const path=acPath(),rec=path[0],elo=mainElo(),level=S.academyPath.level==='auto'?A.suggestedLevel(elo):Number(S.academyPath.level);
 $('acPathLevel').value=S.academyPath.level;$('acPathCategory').value=S.academyPath.category;
 $('acPathList').innerHTML=path.map((l,i)=>`<button class="ac-card" data-lesson="${esc(l.id)}"><b>${i+1}. ${esc(l.title)}</b><span class="ac-state">${AC_LEVELS[l.level]} · ${acDeep()[l.id]?.attempts?'À revoir':'À découvrir'}</span></button>`).join('')||'<p class="small mut">Parcours terminé ou aucun cours dans ce choix. Change les critères pour continuer.</p>';
 $('acExamList').innerHTML=[1,2,3].map(lv=>{const courses=A.lessons.filter(l=>l.level===lv),n=courses.filter(l=>acProgress()[l.id]?.best===3).length,e=S.academyExams[lv];return `<button class="ac-card ${e?.best>=8?'passed':''}" data-exam="${lv}"><b>${AC_LEVELS[lv]} · ${e?.best>=8?'✓ Réussi':'Examen'}</b><span class="ac-state">${n}/${courses.length} cours validés · ${e?'Meilleur score : '+e.best+'/10':'Non passé'} · ${n===courses.length?'Prêt à réviser':'Accessible à tout moment'}</span></button>`;}).join('');
 $('acLevel').textContent=(rec?AC_LEVELS[rec.level]+' · '+A.categories[rec.category]+' · 12 étapes':AC_LEVELS[level]);
 $('acRecTitle').textContent=rec?rec.title:'Parcours terminé ou aucun cours correspondant';
 $('acRecText').textContent=rec?rec.theory.split(/(?<=[.!?])\s/)[0]:'Modifie ton parcours ou rejoue un cours à tout moment. Les niveaux sont indicatifs.';
 $('acRecGo').textContent=rec?(acDeep()[rec.id]?'Revoir le cours':'Commencer le cours'):'Parcours terminé';
 $('acRecGo').disabled=!rec;$('acRecGo').onclick=()=>{if(rec)acStart(rec.id);};
 $('acProgress').textContent=acDeepPassed()+' / '+A.lessons.length;$('acProgressBar').style.width=(100*acDeepPassed()/A.lessons.length)+'%';$('acProgressTrack').setAttribute('aria-valuenow',acDeepPassed());$('acProgressTrack').setAttribute('aria-valuemax',A.lessons.length);
 $('acFilters').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.level===acFilter)));
 const groups=A.catalog(acDeepProgress(),{level:acFilter,category:$('acCategory').value,status:$('acStatus').value,query:$('acSearch').value});
 const count=groups.reduce((n,g)=>n+g.groups.reduce((m,c)=>m+c.lessons.length,0),0);
 const expanded=new Set(Array.from($('acList').querySelectorAll('details.ac-group[open]'),el=>el.dataset.level));
 const filtered=acFilter!=='all'||$('acCategory').value!=='all'||$('acStatus').value!=='all'||!!$('acSearch').value.trim();
 $('acReset').classList.toggle('hide',!filtered);
 $('acCount').textContent=count?count+' leçon'+(count!==1?'s':'')+' sur '+A.lessons.length:'Aucun cours trouvé.';
 $('acList').innerHTML=groups.map(g=>`<details class="card ui-disclosure ac-group" data-level="${g.level}"${PREF.uiMode==='full'||filtered||expanded.has(String(g.level))?' open':''}><summary>${AC_LEVELS[g.level]} · ${g.groups.reduce((n,c)=>n+c.lessons.length,0)} leçons</summary>${g.groups.map(c=>`<div class="ac-category"><h4>${esc(c.label)}</h4><div class="ac-category-grid">${c.lessons.map(l=>{const p=acDeep()[l.id],legacy=acProgress()[l.id];return `<button class="ac-card ${p?.best===D.TOTAL?'passed':''}" data-lesson="${l.id}"><b>${esc(l.title)}${trophyBadge('lesson',l.id)}</b><span class="ac-ref">${esc(l.study.ref)}</span><span class="ac-state">${p?.best===D.TOTAL?'✓ Approfondi · 12/12':p?'À revoir · '+p.best+'/12':legacy?.best===3?'✓ Déjà validé · parcours approfondi à faire':'À découvrir'}</span></button>`;}).join('')}</div></div>`).join('')}</details>`).join('')||'<p class="small mut">Essaie un autre mot ou efface les filtres.</p>';

}
// Une démonstration a son propre échiquier et ne modifie ni la position jouée, ni la note.
let acDemoBoard=null;
function acScroll(id){
 const element=$(id);
 if(!element.getBoundingClientRect||!element.scrollIntoView)return;
 element.scrollIntoView({block:'start'});
}
function acReflectRender(){
 const q=ac.lesson.observation;
 $('acTheory').textContent='';
 $('acStudy').classList.add('hide');$('acModel').classList.add('hide');
 $('acStepLabel').textContent='Question de départ';$('acStepBar').innerHTML='';$('acScore').textContent='Sans note';
 $('acScene').textContent='Observe l’échiquier';$('acSituation').textContent='';
 $('acQuestion').textContent=q.prompt;
 $('acBoardWrap').classList.remove('hide');$('acQuiz').classList.remove('hide');
 acBoard.flip(ac.c.turn());acBoard.setChess(ac.c,null,null,true);
 $('acBoardTurn').textContent=ac.c.turn()==='w'?'Aux Blancs de jouer':'Aux Noirs de jouer';
 acShowQuiz(q);
 $('acHint').textContent='Passer à l’exercice';$('acHint').classList.toggle('hide',ac.answered);$('acHint').disabled=ac.answered;
 $('acNext').textContent='Jouer la position';$('acNext').disabled=!ac.answered;
 acFeedback(ac.answered?'ok':ac.wrong.length?'bad':'info',ac.answered?q.explanation:ac.wrong.length?'Observe à nouveau les cases et les trajectoires. Essaie une autre réponse.':'Choisis une réponse avant de déplacer les pièces.');
}
function acReflectAnswer(i){
 const q=ac.lesson.observation;
 if(!Number.isInteger(i)||i<0||i>=q.choices.length||ac.wrong.includes(i))return;
 if(i===q.correct)ac.answered=true;
 else{ac.wrong.push(i);ac.observeMiss=true;}
 acReflectRender();
}
function acBeginPlay(){
 ac.reflecting=false;acPrepare();renderAcStep();acScroll('acPractice');$('acQuestion').focus?.({preventScroll:true});
}
function memoryDate(entry){
 return new Date(entry.due).toLocaleDateString(globalThis.CoachLang?.locale||'fr-FR',{weekday:'long',day:'numeric',month:'long'});
}
function acRenderMemory(){
 const due=C.memoryQueue(S,A.lessons),entries=A.lessons.map(l=>S.lessonMemory?.[l.id]).filter(Boolean).sort((a,b)=>a.due-b.due);
 $('acMemory').classList.toggle('hide',!entries.length);
 $('acMemoryCount').textContent=due.length?due.length+(due.length===1?' notion à revoir':' notions à revoir'):entries.length?'Prochaine révision le '+memoryDate(entries[0]):'';
 $('acMemoryList').innerHTML=due.map(l=>'<button class="btn sec" data-memory="'+esc(l.id)+'">'+esc(l.title)+' · Réviser</button>').join('');
}
$('acMemoryList').addEventListener('click',e=>{
 const id=e.target.closest('[data-memory]')?.dataset.memory;if(id)acMemoryStart(id);
});
function acMemoryStart(id){
 const lesson=C.memoryQueue(S,A.lessons).find(l=>l.id===id);if(!lesson)return;
 const step=D.memory(lesson,Chess,S.lessonMemory[id].turn);
 ac={mode:'memory',lesson,indices:[7],steps:[step],demoLine:lesson.study,review:true,missed:[],step:0,score:0,finished:false};
 $('acNote').open=false;resetBoardSize();acPrepare();renderAcademy();window.scrollTo(0,0);
}
function acMemoryResult(){
 const next=C.memoryQueue(S,A.lessons).find(l=>l.id!==ac.lesson.id);
 $('acResultTitle').textContent=ac.score?'Notion retrouvée':'Encore un peu de pratique';
 $('acResultScore').textContent=ac.score?'Réussite sans aide':'Position corrigée avec aide';
 $('acTakeaway').textContent=ac.steps[0].goal;
 $('acResultText').textContent=ac.saved?'Prochaine position le '+memoryDate(ac.memory)+'. Ton score de cours est conservé.':'Révision non enregistrée sur cet appareil.';
 $('acRetryMissed').classList.add('hide');
 $('acFollow').classList.toggle('hide',!next);
 $('acFollow').textContent=next?'Réviser « '+next.title+' »':'';
 $('acFollow').onclick=()=>{if(next)acMemoryStart(next.id);};
 $('acResultAgain').textContent='Revoir le cours complet';
}

function acStart(id,missed=null){
 const lesson=A.lessons.find(l=>l.id===id);if(!lesson)return;
 const full=D.course(lesson,Chess),indices=missed?.length?[...new Set(missed)].filter(i=>full[i]):full.map((_,i)=>i);
 if(!indices.length)return;
 ac={lesson,reflecting:!missed,indices,steps:indices.map(i=>full[i]),demoLine:lesson.study,review:!!missed,missed:[],step:0,score:0,finished:false};
 $('acNote').open=false;
 resetBoardSize();acPrepare();renderAcademy();window.scrollTo(0,0);
}
function acPrepare(){
 Object.assign(ac,{ply:0,last:null,grade:null,replying:false,hints:0,independent:true,answered:false,feedback:'',feedbackKind:'info',wrong:[],example:false,otherMate:false,rejected:null});
 const s=ac.steps[ac.step],fen=s.fen||s.task?.fen||s.quiz?.fen;
 ac.c=fen?new Chess(fen):null;
}
function acFeedback(kind,msg){
 mobile.soon();
 ac.feedback=msg;ac.feedbackKind=kind;
 setFb('acFeedback',kind,esc(msg));$('acFeedback').classList.add('ac-feedback');
}
function acDemo(){
 mobile.soon();
 const study=ac.demoLine,alternative=study.comparison;
 const seq=ac.compare?{...study,...alternative}:study;
 const frames=ac.frames??=D.frames(Chess,seq),i=ac.frame,frame=frames[i-1];
 $('acCompare').classList.toggle('hide',!alternative);
 $('acCompare').textContent=ac.compare?'Retour à la suite principale':alternative?.title||'';
 $('acCompare').setAttribute('aria-pressed',String(!!ac.compare));
 acDemoBoard??=new Board($('acDemoBoard'),{canMove:()=>false});
 acDemoBoard.flip(seq.fen.split(' ')[1]);
 acDemoBoard.setChess(new Chess(frame?.fen||seq.fen),frame?.m);
 if(i===0)acDemoBoard.arrows([uciObj(seq.line[0])]);
 $('acFrame').textContent=i?'Coup '+i+' sur '+frames.length:'Position de départ';
 $('acIntent').textContent=ac.compare?alternative.title:(i?frame.intent:seq.prompts[0]);
 $('acCaption').textContent=i?frame.caption:'Observe la flèche. Avant de jouer, imagine ce que l’adversaire pourrait répondre.';
 const shown=i&&G.describe(i>1?frames[i-2].fen:seq.fen,frame.m,'exercise');
 narrator?.sample($('acExplainVoice'),shown?[{...shown,lead:frame.caption,extra:''}]:[]);
 $('acOrigin').classList.toggle('hide',!seq.setup?.length);
 $('acPrevMove').disabled=!i;$('acNextMove').textContent=i===frames.length?'Revoir du début':i?'Coup suivant':'Voir le coup';
}
function acToggleExample(){
 if(ac?.reflecting)return;
 if(ac?.mode==='memory'&&!ac.answered)ac.independent=false;
 if(!ac||ac.mode==='exam'||ac.finished||ac.replying)return;
 narrator?.stop();ac.example=!ac.example;ac.compare=false;ac.frames=null;ac.frame=0;$('acNote').open=false;
 renderAcStep();acScroll(ac.example?'acDemo':'acPractice');
}
$('acSee').onclick=$('acPlay').onclick=acToggleExample;
$('acCompare').onclick=()=>{
 if(!ac?.example||!ac.demoLine.comparison)return;
 ac.compare=!ac.compare;ac.frame=0;ac.frames=null;acDemo();acScroll('acDemo');
};
$('acOrigin').onclick=()=>{
 if(!ac?.example||!ac.demoLine.setup?.length)return;
 const seq=ac.demoLine,history=G.series(C.START,seq.setup,'exercise');
 if(history.length)openMoveGuide(history,0,seq.fen.split(' ')[1]);
};
$('acPrevMove').onclick=()=>{if(ac?.example&&ac.frame>0){ac.frame--;acDemo();}};
$('acNextMove').onclick=()=>{if(ac?.example){ac.frame=(ac.frame+1)%(ac.frames.length+1);acDemo();}};
function acResult(){
 const total=ac.steps.length,perfect=ac.score===total;
 $('acReview').classList.remove('hide');
 if(ac.mode==='memory')return acMemoryResult();
 $('acResultTitle').textContent=ac.review?'Révision terminée':perfect?'Cours réussi !':'Cours terminé';
 $('acResultScore').textContent=ac.score+' / '+total+' sans aide';
 $('acTakeaway').textContent=ac.lesson.study.goal+' '+ac.lesson.trap;
 const n=ac.missed.length;
 $('acResultText').textContent=(ac.review?'Cette révision ne modifie pas ton meilleur score. ':perfect?'Tu as réussi chaque étape au premier essai. ':'')+
 (n?n+(n===1?' étape peut être retravaillée':' étapes peuvent être retravaillées')+' sans refaire tout le cours. ':'')+
 (ac.review?'':ac.saved?(ac.trophy?(perfect?'Trophée or obtenu.':'Trophée argent obtenu.'):'Progression enregistrée.'):'Progression non enregistrée sur cet appareil.');
 if(ac.memory&&ac.saved)$('acResultText').textContent+=' Prochaine révision le '+memoryDate(ac.memory)+'.';
 $('acRetryMissed').classList.toggle('hide',!n);
 $('acRetryMissed').textContent=n===1?'Reprendre l’étape à revoir':'Reprendre les '+n+' étapes à revoir';
 const next=acPath().find(l=>l.id!==ac.lesson.id);
 $('acFollow').classList.toggle('hide',!next);
 $('acFollow').textContent=next?'Continuer avec « '+next.title+' »':'';
 $('acFollow').onclick=()=>{if(next)acStart(next.id);};
}
$('acRetryMissed').onclick=()=>{if(ac?.finished&&ac.missed?.length)acStart(ac.lesson.id,ac.missed);};
function acShowQuiz(q){
 $('acQuiz').innerHTML=q.choices.map((x,i)=>{
  const bad=ac.wrong.includes(i),ok=ac.answered&&i===q.correct;
  return '<button type="button" class="'+(bad?'mistake':ok?'correct':'')+'" data-answer="'+i+'"'+(ac.answered||bad?' disabled':'')+'>'+ (ok?'✓ ':bad?'✕ ':'')+esc(x)+'</button>';
 }).join('');
}
function renderAcStep(){
 const exam=ac.mode==='exam';
 whyPanel('ac');
 $('acDesk').classList.toggle('hide',exam||ac.finished||!!ac.reflecting||ac.steps?.[ac.step]?.kind==='quiz');
 $('acStudy').classList.toggle('hide',exam||ac.finished);
 $('acModel').classList.toggle('hide',exam||ac.finished);
 $('acReview').classList.add('hide');
 $('acDemo').classList.toggle('hide',!ac.example);
 $('acTopic').textContent=exam?'Évaluation sans aide':A.categories[ac.lesson.category]+' · '+AC_LEVELS[ac.lesson.level]+(ac.review?' · Révision ciblée':'');
 if(exam){$('acLesson').dataset.mode='exam';return renderAcExam();}
 $('acExamCorrections').classList.add('hide');$('acResultAgain').textContent='Refaire le cours';
 const l=ac.lesson,step=ac.steps[ac.step],total=ac.steps.length,seq=step.kind==='sequence',board=step.kind!=='quiz',q=step.quiz;
 $('acTitle').textContent=l.title;
 $('acLessonIdea').textContent=l.theory;
 $('acTheory').textContent=ac.finished?'':l.theory;
 $('acLesson').dataset.mode=ac.mode==='memory'?'memory':'lesson';
 $('acModel').textContent=l.study.kind+' · '+l.study.ref;
 $('acMethod').textContent=l.method;$('acTrap').textContent=l.trap;
 $('acSee').disabled=!!ac.replying;$('acDesk').disabled=!!ac.replying;
 $('acSee').textContent=ac.example?'Retour à l’exercice':'Voir la leçon';
 $('acSee').setAttribute('aria-expanded',String(!!ac.example));
 $('acPractice').classList.toggle('hide',ac.finished||ac.example);$('acResult').classList.toggle('hide',!ac.finished);
 if(ac.finished)return acResult();
 if(ac.reflecting)return acReflectRender();
 if(ac.mode==='memory'){
  $('acTheory').textContent='Retrouve le plan. Une aide ou une erreur programme une nouvelle position demain.';
  $('acModel').classList.add('hide');
 }
 if(ac.example)return acDemo();
 const phase=ac.indices[ac.step],segment=phase<3?'Comprendre':phase<7?'Calculer':'Appliquer';
 const turn=seq?Math.min(Math.ceil(step.line.length/2),Math.floor(ac.ply/2)+1):0;
 $('acStepLabel').textContent=segment+' · '+(ac.step+1)+' sur '+total+(seq?' · Coup '+turn+'/'+Math.ceil(step.line.length/2):'');
 $('acScore').textContent=ac.score+' / '+total;
 $('acStepBar').innerHTML=ac.indices.map((n,i)=>'<i class="'+(ac.missed.includes(n)?'retry':i<=ac.step?'on':'')+'"></i>').join('');
 const source=step.task?.source||step.ref||q?.source;
 $('acScene').textContent=source===l.study.ref&&phase===0?'À toi de jouer':source||(seq?'Variante d’entraînement':'Question de cours');
 $('acSituation').textContent=step.task?.context||q?.position||'';
 $('acQuestion').textContent=seq?(ac.answered?(ac.otherMate?'Autre mat trouvé':step.goal):step.prompts[Math.floor(ac.ply/2)]):board?step.task.prompt:q.prompt;
 if(ac.mode==='memory'){
  $('acStepLabel').textContent='Révision · Coup '+turn+'/'+Math.ceil(step.line.length/2);
  $('acScene').textContent='Retrouve l’idée';$('acSituation').textContent=step.context||'';
 }else if(phase===7&&!ac.ply&&!ac.answered){
  $('acScene').textContent='Nouvelle position · À toi de trouver le plan';
  $('acQuestion').textContent=l.observation.challenge;
 }else if(phase===2||phase===11)$('acScene').textContent='Explique ton choix · '+$('acScene').textContent;
 $('acBoardWrap').classList.toggle('hide',!board&&!q?.fen);$('acQuiz').classList.toggle('hide',board);
 $('acHint').classList.toggle('hide',ac.answered);$('acHint').disabled=ac.answered;
 $('acHint').textContent=ac.hints?(board?'Montrer le coup':'Afficher la réponse'):'Indice';
 $('acNext').disabled=!ac.answered;$('acNext').textContent=ac.step===total-1?'Voir le bilan':'Continuer';
 if(board||q.fen){
  acBoard.flip(q?.orientation||(step.fen||step.task?.fen||q.fen).split(' ')[1]);
  if(q?.fen&&ac.answered&&q.move){
   const c=new Chess(q.fen);let last=c.move(uciObj(q.move));
   acBoard.setChess(c,last);
   $('acBoardTurn').textContent='Position après le coup';
  }else{
   acBoard.setChess(ac.c,ac.last||(q?.last?uciObj(q.last):null),ac.grade,!!q?.last);
   if(q?.fen)$('acBoardTurn').textContent='Observe sans déplacer les pièces';
   else if(ac.answered)$('acBoardTurn').textContent=ac.c.in_checkmate()?'Échec et mat':'Coup réussi';
  }
 }
 if(board&&ac.last&&ac.answered&&!ac.replying){
  const start=step.fen||step.task?.fen;
  whyPanel('ac',G.series(start,ac.c.history({verbose:true}),'exercise'),{orientation:acBoard.orient,compact:true});
 }
 if(!board)acShowQuiz(q);
 const guidance=seq?'Suis cette variante. En partie, d’autres coups sont possibles.':board?
  (l.id==='pion-double'?'Touche le pion, puis la case où tu veux le placer.':'Joue le coup sur l’échiquier.')+' Un indice retire le point de cette étape.':
  q.fen?(q.type==='choice'?'Compare les trois coups proposés, puis choisis une réponse.':'Observe la position obtenue et choisis la réponse qui explique le coup.'):'Choisis une réponse. Tu peux te corriger.';
 acFeedback(ac.feedbackKind||'info',ac.feedback||guidance);
}
function acComplete(msg){
 if(ac.independent)ac.score++;
 else ac.missed.push(ac.indices[ac.step]);
 if(!ac.review&&(!ac.independent||ac.observeMiss)&&!ac.scheduled){
  const before=S.lessonMemory;
  C.recordLessonMemory(S,ac.lesson.id,false);
  ac.scheduled=save();if(!ac.scheduled)S.lessonMemory=before;
 }
 ac.answered=true;ac.feedbackKind='ok';ac.feedback=msg;
 renderAcStep();
 if(window.innerWidth<840)$('acNext').scrollIntoView?.({block:'nearest'});
}
function acError(step,mv){
 const c=new Chess(ac.c.fen()),m=c.move(mv);if(!m)return;
 ac.rejected={fen:ac.c.fen(),played:deskUci(m)};ac.independent=false;acBoard.render();acBoard.reject(m.to);
 const seq=step.kind==='sequence',expected=seq?step.line[ac.ply]:step.task.answers[0];
 let why;
 if(!seq&&ac.lesson.id==='pion-double'&&m.from===expected.slice(0,2)&&m.piece==='p')why='Ton pion avance d’une seule case. Il part de sa case initiale et le chemin est libre. Jusqu’où peut-il aller en un coup ?';
 else if(c.in_stalemate())why='Tu obtiens un pat. L’adversaire ne peut plus jouer mais son roi n’est pas attaqué.';
 else if(step.task?.goal==='mate'){
  const escape=c.moves({verbose:true})[0];
  why=c.in_check()&&escape?'L’échec laisse une réponse possible. Essaie de retirer la fuite ou la défense par '+D.describe(escape)+'.':'Le roi adverse reste hors d’échec. Cherche une attaque directe.';
 }else if(c.in_checkmate())why='Tu as trouvé un mat. Pour travailler ce thème, essaie aussi la suite demandée.';
 else if(seq)why='Ton coup est légal. Pour suivre cet exemple, observe la pièce en '+expected.slice(0,2)+'. '+step.prompts[ac.ply/2];
 else if(m.promotion&&ac.lesson.study.comparison?.line[0]===uci)why=ac.lesson.study.comparison.notes[0]+' Dans « Voir la leçon », tu peux essayer cette suite.';
 else if(m.promotion)why='Ta promotion en '+({q:'dame',b:'fou',r:'tour',n:'cavalier'})[m.promotion]+' est légale. Compare les déplacements des quatre pièces.';
 else if(ac.lesson.id==='centre')why='Tu dois occuper une case centrale avec un pion. Compare les déplacements des pions des colonnes d et e.';
 else if(ac.lesson.id==='developpement'&&m.piece==='n'&&m.from===expected.slice(0,2))why='Ce cavalier se développe, mais combien de cases parmi d4, e4, d5 et e5 contrôle-t-il depuis '+m.to+' ? Cherche un saut qui en couvre deux.';
 else if(['fourchette','fork-fou','fork-tour','fork-pion','fork-cavalier-b','double-attaque'].includes(ac.lesson.id)&&ac.indices[ac.step]===0&&m.from===expected.slice(0,2)){
  const victims=D.targets(c,m.to).filter(s=>c.get(s)?.color===c.turn());
  why='Depuis '+m.to+', ta pièce '+(victims.length?'attaque '+victims.join(' et '):'ne menace aucune pièce adverse')+'. Cherche la case qui menace les deux cibles demandées à la fois.';
 }
 else if(!step.task.answers.some(u=>u.slice(0,2)===m.from))why='Le coup est légal. Pour cet exercice, regarde plutôt la pièce en '+expected.slice(0,2)+'.';
 else why='Tu as choisi la bonne pièce. '+D.impact(c,m)+' Revois la case d’arrivée en fonction du but.';
 acFeedback('bad',C.frenchSan(m.san)+' · '+why);
 if(window.innerWidth<840)$('acFeedback').scrollIntoView?.({block:'nearest'});
}
function acMove(mv,interactive=false){
 if(ac?.mode==='exam')return acExamMove(mv);
 if(!ac||ac.reflecting||ac.finished||ac.answered||ac.example||ac.replying||view!=='academy')return;
 const step=ac.steps[ac.step],uci=mv.from+mv.to+(mv.promotion||'');
 if(step.kind==='quiz')return;
 const seq=step.kind==='sequence';
 if(seq?!D.accepts(Chess,step,ac.ply,ac.c.fen(),uci):!A.evaluate(Chess,step.task,uci))return acError(step,mv);
 const m=ac.c.move(mv);if(!m)return;
 ac.hints=0;
 ac.last=m;ac.grade=ac.c.in_checkmate()?'mate':'solution';
 if(seq&&++ac.ply<step.line.length){
  const session=ac;
  const replyMove=()=>{
   if(session!==ac)return;
   ac.replying=false;
   const reply=ac.c.move(uciObj(step.line[ac.ply++]));
   ac.last=reply;ac.grade=null;
   ac.feedback='Tu as joué '+C.frenchSan(m.san)+'. '+(reply.color==='w'?'Les Blancs':'Les Noirs')+' répondent avec '+(reply.piece==='q'||reply.piece==='r'?'la ':'le ')+D.describe(reply)+'.';
   if(step.notes)ac.feedback+=' '+step.notes[ac.ply-1];
   ac.feedbackKind='ok';renderAcStep();
  };
  if(!interactive)return replyMove();
  ac.replying=true;whyPanel('ac');
  acBoard.setChess(ac.c,m,ac.grade);
  $('acHint').disabled=true;$('acSee').disabled=true;
  $('acQuestion').textContent='Réponse de l’adversaire…';
  acFeedback('ok',C.frenchSan(m.san)+' · Coup validé.');
  return sleep(PREF.motion==='rapide'?215:365).then(replyMove);
 }
 const expected=seq?step.line[ac.ply-1]:step.task.answers[0];
 ac.otherMate=ac.c.in_checkmate()&&expected!==uci;
 const feedback=ac.otherMate?'Tu as trouvé un autre mat. '+D.impact(ac.c,m):seq?D.impact(ac.c,m):step.task.explanation;
 acComplete(C.frenchSan(m.san)+' · '+feedback);
 $('acBoardTurn').textContent=ac.c.in_checkmate()?'Échec et mat':'Coup réussi';
}
function acAnswer(i){
 if(ac?.mode==='exam')return acExamAnswer(i);
 if(!ac||ac.finished||ac.answered||ac.example||view!=='academy')return;
 if(ac.reflecting)return acReflectAnswer(i);
 const q=ac.steps[ac.step].quiz;
 if(!q||!Number.isInteger(i)||i<0||i>=q.choices.length||ac.wrong.includes(i))return;
 if(i!==q.correct){
  ac.independent=false;ac.wrong.push(i);acShowQuiz(q);
  let reason=q.hint||q.explanation;
  if(q.type==='study')reason='Regarde à nouveau la position. '+q.explanation;
  if(q.type==='choice'){
   const c=new Chess(q.fen),m=c.move(uciObj(q.candidates[i]));
   reason=C.frenchSan(m.san)+' est légal. '+D.impact(c,m)+' Compare cet effet au but demandé.';
  }
  acFeedback('bad',reason);
  if(window.innerWidth<840)$('acFeedback').scrollIntoView?.({block:'nearest'});
  return;
 }
 acComplete((ac.independent?'Bonne réponse. ':'Voici la correction. ')+q.explanation);
}
function acNext(){
 if(ac?.mode==='exam')return acExamNext();
 if(!ac||ac.example||ac.finished||!ac.answered)return;
 if(ac.reflecting)return acBeginPlay();
 if(ac.step===ac.steps.length-1){
  ac.finished=true;
  const previousMemory=S.lessonMemory;
  if(ac.mode==='memory'){
   ac.memory=C.recordLessonMemory(S,ac.lesson.id,ac.score===1,Date.now(),true);
   ac.saved=saveDaily('academy');
  }else if(!ac.review){
   const perfect=ac.score===D.TOTAL;
   ac.memory=C.recordLessonMemory(S,ac.lesson.id,perfect&&!ac.observeMiss);
   C.recordDeepLesson(S,ac.lesson.id,ac.score);C.recordLesson(S,ac.lesson.id,perfect?3:ac.score>=8?2:ac.score>0?1:0);
   ac.trophy=C.unlockTrophy(S,'lesson',ac.lesson.id,ac.lesson.title,perfect?2:1);ac.saved=saveDaily('academy',saveAchievements);
   if(ac.trophy&&ac.saved)announceTrophy('lesson',ac.lesson.id);
  }
  if(ac.memory&&!ac.saved)S.lessonMemory=previousMemory;
  resetBoardSize();renderAcademyHome();renderAcademy();renderTrophies();renderRewards();window.scrollTo(0,0);return;
 }
 ac.step++;acPrepare();$('acNote').open=false;
 if(ac.steps[ac.step].quiz&&!ac.steps[ac.step].quiz.fen)resetBoardSize();
 renderAcStep();acScroll('acPractice');$('acQuestion').focus?.({preventScroll:true});
}
function acHelp(){
 if(!ac||ac.example||ac.replying||ac.mode==='exam'||ac.finished||ac.answered)return;
 if(ac.reflecting){ac.observeMiss=true;return acBeginPlay();}
 const s=ac.steps[ac.step],q=s.quiz,u=s.line?.[ac.ply]||s.task?.answers[0];ac.independent=false;ac.hints++;
 if(ac.hints===1){
  const msg=q?(q.hint||ac.lesson.method):s.task?.goal==='mate'?'Compte toutes les fuites du roi avant de choisir ton échec.':'Observe la pièce en '+u.slice(0,2)+'. '+(s.line?s.prompts[ac.ply/2]:ac.lesson.trap);
  $('acHint').textContent=q?'Afficher la réponse':'Montrer le coup';acFeedback('info',msg);return;
 }
 if(q){acFeedback('info','Choisis « '+q.choices[q.correct]+' ». '+q.explanation);return;}
 const m=new Chess(ac.c.fen()).move(uciObj(u));acBoard.arrows([uciObj(u)]);acFeedback('info','Joue le coup indiqué sur l’échiquier avec '+(m.piece==='q'||m.piece==='r'?'la ':'le ')+D.describe(m)+'.');
}

$('acFilters').addEventListener('click',e=>{const b=e.target.closest('button[data-level]');if(b){acFilter=b.dataset.level;renderAcademy();}});
$('acCategory').onchange=$('acStatus').onchange=$('acSearch').oninput=renderAcademy;
$('acReset').onclick=()=>{$('acClear').click();$('acSearch').focus?.();};
$('acClear').onclick=()=>{acFilter='all';$('acCategory').value='all';$('acStatus').value='all';$('acSearch').value='';if(PREF.uiMode==='simple')$('acList').querySelectorAll('details.ac-group').forEach(d=>d.open=false);renderAcademy();};
$('acList').addEventListener('click',e=>{const b=e.target.closest('[data-lesson]');if(b)acStart(b.dataset.lesson);});
$('acQuiz').addEventListener('click',e=>{const b=e.target.closest('[data-answer]');if(b)acAnswer(+b.dataset.answer);});
$('acHint').onclick=acHelp;
$('acNext').onclick=acNext;
$('acBack').onclick=$('acResultBack').onclick=()=>{resetBoardSize();ac=null;renderAcademy();window.scrollTo(0,0);};
$('acRestart').onclick=$('acResultAgain').onclick=()=>{if(ac?.mode==='exam')acExamStart(ac.level);else if(ac?.mode==='memory'&&!ac.finished)acMemoryStart(ac.lesson.id);else if(ac)acStart(ac.lesson.id);};

/* V3.7 — examens indépendants des scores de leçons et de l’XP. */
function acExamStart(level){
 const questions=A.examQuestions(level,S.academyExams[level]?.attempts||0);
 if(questions.length!==10)return;
 resetBoardSize();$('acNote').open=false;
 ac={mode:'exam',level,questions,step:0,score:0,answered:false,finished:false,results:[],c:new Chess(questions[0].task.fen)};
 renderAcademy();window.scrollTo(0,0);
}
function renderAcExam(){
 mobile.soon();
 const q=ac.questions[ac.step],board=q.kind==='board';
 if(!board&&!q.quiz?.fen&&expandedButton)resetBoardSize();
 $('acTitle').textContent='Examen · '+AC_LEVELS[ac.level];
 $('acTheory').textContent='10 questions sans aide. La première réponse compte, et les corrections sont révélées à la fin. Réussite à partir de 8/10.';
 $('acPractice').classList.toggle('hide',ac.finished);$('acResult').classList.toggle('hide',!ac.finished);
 $('acExamCorrections').classList.toggle('hide',!ac.finished);$('acResultAgain').textContent='Refaire l’examen';
 if(ac.finished){
  $('acResultTitle').textContent=ac.score>=8?'Examen réussi !':'Examen à revoir';
  $('acResultScore').textContent=ac.score+' / 10';
  $('acResultText').textContent=(ac.score>=8?'Ton certificat interne de niveau est validé.':'Tu peux retravailler les notions ci-dessous puis réessayer.')+(ac.saved?' Meilleur score enregistré.':' Résultat non enregistré.');
  $('acExamCorrections').innerHTML='<details open><summary>Correction des 10 questions</summary>'+ac.results.map((r,i)=>`<article class="ac-exam-correction"><b>${r.ok?'✓':'✗'} ${i+1}. ${esc(r.title)}</b><p>${esc(r.prompt)}</p><p>Ta réponse : ${esc(r.played)} · Réponse attendue : ${esc(r.expected)}</p><p class="small mut">${esc(r.explanation)}</p></article>`).join('')+'</details>';
  return;
 }
 $('acStepLabel').textContent=(ac.step+1)+' / 10 · '+(board?'Position à jouer':'Question');
 $('acScore').textContent=ac.results.length+' / 10 répondues';
 $('acStepBar').innerHTML=Array.from({length:10},(_,i)=>'<i class="'+(i<=ac.step?'on':'')+'"></i>').join('');
 $('acScene').textContent=board?'Coup à jouer':'Position à observer';
 $('acSituation').textContent=q.quiz?.position||'';
 $('acQuestion').textContent=board?q.task.prompt:q.quiz.prompt;
 $('acBoardWrap').classList.toggle('hide',!board&&!q.quiz?.fen);$('acQuiz').classList.toggle('hide',board);
 $('acHint').classList.add('hide');$('acHint').disabled=true;$('acNext').disabled=!ac.answered;$('acNext').textContent=ac.step===9?'Voir mon résultat':'Continuer';
 if(board){acBoard.flip(q.task.fen.split(' ')[1]);acBoard.setChess(ac.c,ac.answered?ac.last:null);}
 else {
  if(q.quiz.fen){
   acBoard.flip(q.quiz.orientation||q.quiz.fen.split(' ')[1]);
   acBoard.setChess(new Chess(q.quiz.fen),q.quiz.last?uciObj(q.quiz.last):null,null,true);
   $('acBoardTurn').textContent='Observe sans déplacer les pièces';
  }
  $('acQuiz').innerHTML=q.quiz.choices.map((x,i)=>'<button data-answer="'+i+'"'+(ac.answered?' disabled':'')+'>'+esc(x)+'</button>').join('');
 }
 setFb('acFeedback','info',ac.answered?'Réponse enregistrée. Correction à la fin.':'Réponds sans aide. Seule ta première réponse compte.');$('acFeedback').classList.add('ac-feedback');
}
function submitExamInput(input,kind){
 if(!ac||ac.finished||ac.answered||view!=='academy')return;
 const q=ac.questions[ac.step];if(q.kind!==kind)return;
 const answer=examResponse(q,input,ac.c);if(!answer)return;
 ac.results.push(answer.result);if(answer.result.ok)ac.score++;
 ac.answered=true;ac.last=answer.move||null;renderAcExam();
}
function acExamMove(mv){submitExamInput(deskUci(mv),'board');}
function acExamAnswer(i){submitExamInput(i,'quiz');}
function acExamNext(){
 if(!ac||ac.finished||!ac.answered||view!=='academy')return;
 if(ac.step===9){
  ac.finished=true;const old=S.academyExams[ac.level];
  C.recordAcademyExam(S,ac.level,ac.score);ac.saved=saveAchievements();
  if(!ac.saved){if(old)S.academyExams[ac.level]=old;else delete S.academyExams[ac.level];}
  resetBoardSize();window.scrollTo(0,0);
  if(ac.saved&&ac.score>=8&&!(old?.best>=8))celebrate('Examen '+AC_LEVELS[ac.level]+' réussi !');
  renderAcademy();return;
 }
 ac.step++;ac.answered=false;const q=ac.questions[ac.step];ac.c=q.kind==='board'?new Chess(q.task.fen):null;renderAcExam();acScroll('acPractice');
}
function acChangePath(){
 const next={level:$('acPathLevel').value,category:$('acPathCategory').value};
 if(!C.validAcademyPath(next))return;
 const old=S.academyPath;S.academyPath=next;if(!save())S.academyPath=old;
 renderAcademyHome();renderAcademy();
}
$('acPathLevel').onchange=$('acPathCategory').onchange=acChangePath;
$('acPathList').addEventListener('click',e=>{const b=e.target.closest('[data-lesson]');if(b)acStart(b.dataset.lesson);});
$('acExamList').addEventListener('click',e=>{const b=e.target.closest('[data-exam]');if(b)acExamStart(Number(b.dataset.exam));});

/* ---------- V2.9 : programme de semaine, bilan, objectifs ---------- */
const COACH_DAY=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const COACH_NAMES={ln:'Ouvertures',pz:'Tactique',eg:'Finales',an:'Analyse'};
const COACH_PHASE={op:'Ouverture',mid:'Milieu de partie',end:'Finale'};

function selectedRepertoires(){
 const selection=chooseRep().sel;
 for(const k of ['w','be4','bd4']){
  const chosen=S.repSel?.[k];
  if(chosen&&C.openingKeys(REP,k).includes(chosen))selection[k]=chosen;
  else if(REP['my_'+k])selection[k]='my_'+k;
 }
 return selection;
}
function openingReviews(){
 const now=Date.now(),records=S.openingDepth?.records||{};
 const due=r=>Number.isFinite(r?.due)&&r.due<=now;
 const depthDue=Object.values(records).some(due);
 if(!depthDue&&!Object.values(S.rep||{}).some(due))return [];
 const selection=selectedRepertoires();
 const list=C.dueOpenings(REP,selection,S.rep,now);
 if(!depthDue)return list;
 const wanted=opDepthWanted();
 for(const rep of new Set(Object.values(selection))){
  REP[rep]?.lines.forEach(([name],i)=>{
   const d=opDepthPlan(rep,i,wanted),rec=d&&records[d.key];
   if(due(rec))list.push({rep,i,name,due:rec.due,depth:true});
  });
 }
 return list.sort((a,b)=>a.due-b.due);
}
function startOpeningReview(item){
 if(!item)return;
 if(view!=='open')navigate('open');
 resetOpening();
 opScope=$('opScope').value='current';opFilter=$('opFilter').value='all';opQuery=$('opSearch').value='';
 opSetMode(item.depth?'depth':'train');
 opSelectLine(item.rep,item.i,true);
}
$('treeShortcut').onclick=()=>$('olTreeOpen').click();
function coachLaunch(kind,phase='all'){
 if(kind==='ln')return launchCoachOpening();
 if(kind==='pz'){
  if(C.personalQueue(S,phase).items.length){openPersonal(phase);return;}
  if(phase==='all'&&C.personalQueue(S).items.length){openPersonal('all');return;}
  const theme=C.recurringWeaknesses(S).themes[0]?.theme||'all';
  pz={...pz,src:'base',th:theme,p:null};go('puz');return;
 }
 if(kind==='eg'){go('end');return;}
 if(kind==='an'){go('ana');$('anaGames').click();}
}
function launchCoachOpening(){
 const due=ogDue();if(due)ogSide=due.side;
 if(view==='open')return ogStart();
 navigate('open');
}
const DAILY_NAMES={ln:'Ouvertures',pz:'Tactique',eg:'Finales',an:'Analyse de partie',academy:'Cours interactif',coach:'Révision avec le coach',strategy:'Stratégie'};
function dailyLaunch(kind){
 if(kind==='strategy'){
  navigate('coach/strategy');
  if(!strategy||strategy.phase==='done')strategyStart();
 } else if(kind==='academy'){
  const resume=ac&&!ac.finished;
  if(!resume)ac=null;
  navigate('academy');
  if(!resume&&!$('acRecGo').disabled)$('acRecGo').click();
 } else if(kind==='coach'){
  navigate('coach');
  if(ciSessionCurrent()?.items.some(i=>i.result===null))ciSessionResume();
  else if(!ci||ci.done||ci.mode!=='practice')ciRunTraining();
 } else coachLaunch(kind);
}
function dailySuggestion(task){
 if(!['session','lesson'].includes(task.kind)){
  const due=C.memoryQueue(S,A.lessons)[0];
  if(due)return ['Révision du jour',due.title+' · Une autre position à résoudre.', 'Réviser',()=>{navigate('academy');acMemoryStart(due.id);}];
  if(!['complete','rest'].includes(task.kind)&&!S.dailyActivity?.[todayKey()]?.academy){
   const priority=personalReport().priority,lesson=skillLesson(priority);
   if(lesson)return [priority.label,lesson.title+' · Priorité repérée dans tes parties.', 'Commencer',()=>{navigate('academy');acStart(lesson.id);}];
  }
 }
 const remaining=task.total-task.done;
 const queue=C.personalQueue(S).items;
 const weak=C.recurringWeaknesses(S).themes[0];
 const pending=task.kind==='ln'&&ogDue();
 const visit=()=>dailyLaunch(task.kind);
 const part=task.done?'Continuer':'Commencer';
 switch(task.kind){
  case 'strategy':
   return ['Stratégie','Choisis un plan et joue les coups qui le réalisent.',part,visit];
  case 'session':
   return ['Séance du coach',C.COACH_LABELS[task.topic], 'Reprendre',()=>dailyLaunch('coach')];
  case 'lesson':
   return [ac.mode==='exam'?'Examen en cours':'Cours en cours',ac.lesson?.title||AC_LEVELS[ac.level], 'Reprendre',()=>navigate('academy')];
  case 'complete':
   return ['Séance terminée','Tes objectifs du jour sont atteints. Tu peux continuer en pratique libre.', 'Continuer',()=>navigate('train')];
  case 'rest':
   return ['Jour de repos','Aucune séance prévue. Entraîne-toi à ton rythme.', 'Continuer',()=>navigate('train')];
  case 'pz': {
   const hint=queue.length?'Rejoue une position tirée de tes parties.':weak?thName(weak.theme)+' · '+weak.rate+' % de réussite sur '+weak.n+' essais.':
     remaining+(remaining===1?' problème à résoudre':' problèmes à résoudre')+' à ton niveau.';
   return ['Tactique',hint,part,visit];
  }
  case 'ln':
   return ['Ouvertures',pending?'Retrouve les coups de ton ouverture.':'Apprends un coup à la fois sur l’échiquier.',pending?'Réviser':part,visit];
  case 'eg':
   return ['Finales','Joue une position jusqu’au bout contre Stockfish.',part,visit];
  case 'an':
   return ['Analyse','Repère les coups décisifs dans une de tes parties.', 'Choisir une partie',visit];
  case 'academy':
   return ['Cours interactif',acRecommend()?.title||'Choisis un cours à réviser.',part,visit];
  default:
   return ['Avec le coach',C.COACH_LABELS[ciPriority()],'Voir la séance',visit];
 }
}
function renderDailyProgram(plan,now){
 const week=C.dailyWeekSummary(S,now),task=C.nextActivity(S,plan,ac);
 const [title,subtitle,label,action]=dailySuggestion(task);
 const resume=task.kind==='session'||task.kind==='lesson';
 $('dailyKicker').textContent=resume?(task.kind==='session'?'Position ':'Étape ')+(task.done+1)+' sur '+task.total:
  task.minutes?'Aujourd’hui · '+task.minutes+' min':plan.scheduled?'Aujourd’hui · '+plan.minutes+' min':'Aujourd’hui';
 $('dailyTitle').textContent=title;
 $('dailyStatus').textContent=subtitle;
 $('dailyStart').textContent=resume?(task.kind==='session'?'Reprendre ma séance':ac.mode==='exam'?'Reprendre l’examen':ac.mode==='memory'?'Reprendre la révision':'Reprendre le cours'):
  ['complete','rest'].includes(task.kind)?'Choisir une activité':label==='Réviser'?'Réviser maintenant':
  label==='Commencer'?'Commencer ma séance':label==='Continuer'?'Continuer ma séance':label;
 $('homePlayTitle').textContent=ana.vs?'Reprendre ma partie':'Jouer une partie';
 $('homePlayHint').textContent=ana.vs?'Partie en pause':'Contre Stockfish';
 $('homeAnalyseHint').textContent=myGames(true).length?'Revoir mes coups':'Chess.com, fichier ou texte PGN';
 $('dailyStart').onclick=action;
 const done=resume?task.done:plan.completed,count=resume?task.total:plan.tasks.length;
 $('dailyMeter').innerHTML=Array.from({length:count},(_,i)=>'<i class="'+((resume?i<done:plan.tasks[i].complete)?'complete':'')+'"></i>').join('');
 $('dailyDetail').classList.toggle('hide',!plan.tasks.length);
 $('dailySummary').textContent='Programme · '+plan.minutes+' min';
 $('dailyCount').textContent=plan.completed+' / '+plan.tasks.length;
 $('dailyTasks').innerHTML=plan.tasks.map(t=>{
  const label=t.complete?'Revoir':t.done?'Continuer':'Commencer';
  return `<div class="daily-task"><div><b>${DAILY_NAMES[t.kind]}</b><span class="small mut">${t.minutes} min · ${t.done} / ${t.target}${t.complete?' · terminé':''}</span></div><button class="btn sm sec" data-daily-kind="${t.kind}" aria-label="${label} · ${DAILY_NAMES[t.kind]}">${label}</button></div>`;
 }).join('');
 $('dailyWeek').textContent=week.active+(week.active===1?' jour actif':' jours actifs');
 $('dailyWeekCounts').innerHTML=Object.entries(week.totals).map(([k,n])=>'<div class="daily-stat"><b>'+n+'</b><span>'+DAILY_NAMES[k]+'</span></div>').join('');
}
function renderHomeCoach(rating){
 const score=rating.main&&rating.all[rating.main]?.elo,target=profile?.target;
 $('eloGoal').classList.toggle('hide',!target);
 if(target){
  const hasScore=Number.isFinite(score)&&score>0;
  $('eloGoalLabel').textContent='Objectif · '+target+' Elo';
  $('eloGoalStatus').textContent=hasScore?(score>=target?'Atteint · ': '')+score+' en '+(CAT[rating.main]||'partie').toLowerCase():'Relier Chess.com pour suivre ton Elo';
  $('eloTrack').classList.toggle('hide',!hasScore);
  $('eloFill').style.width=(hasScore?Math.min(100,100*score/target):0)+'%';
  $('eloGoal').onclick=()=>hasScore?navigate('progress/games'):$('homeImport').click();
 }
 const corrections=C.coachPracticeQueue(S).filter(row=>row.status!=='later');
 const weakness=C.coachPersonalDiagnosis(S).topics.find(t=>t.recurring);
 const due=ogDue();
 const skill=C.coachPracticeProfile(S).filter(s=>s.rate!==null&&s.rate<70).sort((a,b)=>a.rate-b.rate)[0];
 let tip=null;
 if(corrections.length){
  const next=corrections[0].p;
  tip=['Corriger mes erreurs',C.COACH_LABELS[ciTopic(next)]+' · '+corrections.length+(corrections.length>1?' positions':' position'),()=>ciStart(next)];
 }else if(weakness){
  tip=[C.COACH_LABELS[weakness.id],weakness.count+' erreurs sur '+weakness.games+' parties. Travailler ce thème',()=>ciFocusTheme(weakness.id)];
 }else if(due){
  tip=['Mon ouverture','Retrouve les coups appris, sans aide.',()=>launchCoachOpening()];
 }else if(skill){
  tip=[skill.label,skill.clean+' / '+skill.n+' sans aide. Revoir ce thème',()=>ciFocusTheme(skill.id)];
 }
 $('coachTip').classList.toggle('hide',!tip);
 if(tip){
  $('coachTipTitle').textContent=tip[0];$('coachTipWhy').textContent=tip[1];$('coachTip').onclick=tip[2];
 }
}

$('dailyTasks').addEventListener('click',e=>{const b=e.target.closest('button[data-daily-kind]');if(b)dailyLaunch(b.dataset.dailyKind);});
// Le jour consulté sert à lire le programme. Une activité lancée compte toujours
// pour le jour où elle est effectivement réalisée.
let weekPrograms=[],weekSelection='';
const taskDestinations={pz:'puz',ln:'open',eg:'end',an:'ana',academy:'academy',coach:'coach',strategy:'coach/strategy'};
function showWeekDay(key) {
 const day=weekPrograms.find(d=>d.key===key);
 if(!day)return;
 weekSelection=key;
 $('weekDays').querySelectorAll('button').forEach(button=>{
  button.setAttribute('aria-pressed',String(button.dataset.weekDate===key));
 });
 $('weekDayTitle').textContent=day.current?'Aujourd’hui':day.title;
 $('weekDayTime').textContent=day.scheduled?day.minutes+' min':'Jour libre';
 const note=day.current?'':'<p class="tiny mut week-note">Si tu commences maintenant, tes résultats compteront pour aujourd’hui.</p>';
 $('weekToday').innerHTML=day.scheduled?'<div class="week-task-list">'+day.tasks.map(task=>{
  const action=!day.current?'Pratiquer':task.complete?'Revoir':task.done?'Continuer':'Commencer';
  const score=day.future?'':' · '+task.done+' / '+task.target;
  return `<button type="button" class="week-exercise" data-week-task="${task.kind}">
   ${sectionIcon(taskDestinations[task.kind])}
   <span><b>${DAILY_NAMES[task.kind]}</b><small>${task.minutes} min${score}</small></span>
   <span class="week-go">${action} <span aria-hidden="true">→</span></span></button>`;
 }).join('')+'</div>'+note:
 '<div class="week-rest"><p class="small mut">Aucune séance prévue ce jour-là.</p><button class="btn sm sec" type="button" data-week-free>Entraînement libre</button></div>';
}
function renderWeekDays(week,program,todayPlan){
 weekPrograms=week.map(d=>{
  const current=d.date===todayPlan.key;
  const date=new Date(d.date+'T12:00:00');
  const title=COACH_DAY[d.day]+' '+date.toLocaleDateString(globalThis.CoachLang?.locale||'fr-FR',{day:'numeric',month:'short'});
  const active=Object.values(C.dailyCounts(S,d.date)).some(n=>n>0);
  const plan=current?todayPlan:program(date);
  const summary=plan.scheduled?plan.tasks.map(t=>DAILY_NAMES[t.kind]+' '+t.minutes+' min').join(', '):'Jour libre';
  return {...plan,title,summary,current,active,future:d.date>todayPlan.key};
 });
 $('weekOverview').innerHTML=weekPrograms.map(day=>`<button type="button" data-week-open="${day.key}">
  <b>${esc(day.title)}</b><span>${esc(day.summary)}</span><span aria-hidden="true">→</span>
 </button>`).join('');
 $('weekDays').innerHTML=weekPrograms.map(day=>{
  const label=day.title+' · '+day.summary+(day.active?' · Activité enregistrée':'');
  return `<button type="button" class="week-day ${day.current?'current':''}" data-week-date="${day.key}"
    aria-current="${day.current?'date':'false'}" aria-controls="weekSelection" aria-label="${esc(label)}" title="${esc(label)}">
    <span>${day.title.slice(0,3)}</span><b>${Number(day.key.slice(-2))}</b>
    <i class="${day.active?'trained':day.scheduled?'planned':'free'}" aria-hidden="true"></i>
  </button>`;
 }).join('');
 const keep=weekPrograms.some(d=>d.key===weekSelection);
 showWeekDay(keep?weekSelection:todayPlan.key);
}

function renderWeeklyCoach(){
 const now=new Date(),elo=mainElo(),P=C.weeklyCoachPlan(profile,S,elo,now),R=C.weeklyCoachReport(S,now),goals=R.goals;
 const fmt=k=>new Date(k+'T12:00:00').toLocaleDateString(globalThis.CoachLang?.locale||'fr-FR',{day:'numeric',month:'short'});
 const rate=(v,n)=>v===null?'—':v+' % ('+n+')';
 // Comme sur l’accueil, inclure les cours et les séances guidées dans le temps prévu.
 const hasGames=myGames().length>0;
 const program=date=>C.dailyProgram(profile,S,elo,hasGames,date,P);
 const todayPlan=program(now);
 renderDailyProgram(todayPlan,now);
 $('weekSubtitle').textContent=fmt(R.start)+' – '+fmt(P.week[6].date)+' · '+P.weeklyMinutes+' min proposées';
 $('weekBasis').textContent=(P.elo===null?'Elo de partie indisponible : programme équilibré.':'Elo de partie : '+P.elo+' · niveau pédagogique '+P.level+'.')+(P.phase?' Priorité '+(P.manual?'choisie':'suggérée')+' : '+COACH_PHASE[P.phase]+'.':'')+' Les durées sont indicatives.';
 const milestone=C.coachMilestone(profile,elo,S);
 $('weekAdaptTitle').textContent=P.daily+' min par séance · '+(milestone.reached?'Objectif de '+P.target+' Elo atteint':milestone.next?'Prochain palier à '+milestone.next+' Elo':'Objectif Elo à définir');
 const observation=P.last.n<5?'Le rythme s’adapte à partir de 5 positions travaillées avec le coach la semaine précédente.':
  'La semaine dernière, tu as résolu '+P.last.clean+' position'+(P.last.clean>1?'s':'')+' sur '+P.last.n+' sans aide au premier essai. '+
  ({review:'On renforce les révisions.',steady:'On garde le même rythme.',deeper:'Prends plus de temps pour calculer chaque variante.'})[P.pace];
 $('weekAdaptNote').textContent=observation+(P.near?' Il te reste '+P.gap+' point'+(P.gap>1?'s':'')+' avant ton objectif.':'');
 renderWeekDays(P.week,program,todayPlan);
 const rows=[['Jours planifiés avec activité',R.plannedActive,R.targetDays],...Object.keys(COACH_NAMES).map(k=>[COACH_NAMES[k],R.current.totals[k],goals[k]])];
 $('weekGoals').innerHTML=rows.map(([name,value,target])=>`<div class="week-goal"><div class="row"><b>${name}</b><span>${target?value+' / '+target:value+' · sans objectif'}</span></div>${target?'<div class="bar" role="progressbar" aria-label="'+esc(name)+'" aria-valuemin="0" aria-valuemax="'+target+'" aria-valuenow="'+Math.min(value,target)+'"><i style="width:'+Math.min(100,value/target*100)+'%"></i></div>':''}</div>`).join('');
 const c=R.current,p=R.previous;
 const delta=v=>v===null?'Échantillon insuffisant pour comparer.':(v>0?'+':'')+v+' points de pourcentage par rapport à la période précédente.';
 const eloText=t=>t?t.delta===null?t.last+' (1 relevé)':t.first+' → '+t.last+' ('+(t.delta>0?'+':'')+t.delta+')':'—';
 const statRows=[['Elo tactique interne (relevés)',eloText(c.tacticalElo),eloText(p.tacticalElo)],['Jours actifs',c.active.length,p.active.length],['Problèmes résolus',c.totals.pz,p.totals.pz],['Variantes terminées',c.totals.ln,p.totals.ln],['Finales réussies',c.totals.eg,p.totals.eg],['Revues terminées',c.totals.an,p.totals.an],['Tentatives tactiques sans aide ni erreur',rate(c.cleanRate,c.nAttempt),rate(p.cleanRate,p.nAttempt)],['Parties personnelles évaluées',c.reviews,p.reviews],['Erreurs majeures par coup évalué',rate(c.errorRate,c.n),rate(p.errorRate,p.n)]];
 $('weekReport').innerHTML=`<p class="small mut">Du ${fmt(R.start)} au ${fmt(R.through)} (aujourd’hui inclus, journée en cours) comparé aux mêmes jours de la semaine précédente, du ${fmt(R.prevStart)} au ${fmt(R.prevThrough)}.</p><div class="week-report-table" role="table" aria-label="Bilan comparatif"><div role="row" class="week-report-row"><b role="columnheader">Activité</b><b role="columnheader">Cette semaine</b><b role="columnheader">Précédente</b></div>${statRows.map(([name,a,b])=>`<div class="week-report-row" role="row"><span role="rowheader">${name}</span><span role="cell">${a}</span><span role="cell">${b}</span></div>`).join('')}</div><p class="tiny mut">Tactique : ${delta(R.compare.clean)} Erreurs majeures : ${delta(R.compare.errors)} Pour l’Elo tactique interne, variation entre le premier et le dernier relevé de chaque période. Pour les pourcentages, les parenthèses indiquent la taille d’échantillon. Les tentatives peuvent inclure du rejeu (historique limité aux 3 000 dernières) ; les abandons n’entrent pas dans les problèmes résolus. Les analyses sont comptées à leur dernière date d’évaluation (100 dernières), pas à la date des parties ; les entraînements contre Stockfish ne sont pas inclus dans les parties personnelles.</p>`;
 const W=P.weak;
 $('weekWeakness').innerHTML=(W.phases.length?W.phases.map(x=>`<div class="week-weak"><b>${COACH_PHASE[x.phase]}</b><span class="small">${x.e} erreurs majeures sur ${x.n} coups évalués, dans ${x.games} parties distinctes.</span><button class="btn sm sec" data-week-phase="${x.phase}">Travailler cette phase</button></div>`).join(''):'<p class="small mut">Pas de phase récurrente établie sur les dix dernières parties personnelles analysées. Il faut au moins trois erreurs dans deux parties et douze coups évalués dans la phase.</p>')+(W.themes.length?W.themes.slice(0,3).map(x=>`<div class="week-weak"><b>${esc(thName(x.theme))}</b><span class="small">${x.rate} % de réussites · ${x.n} exercices enregistrés pour ce thème.</span><button class="btn sm sec" data-week-theme="${esc(x.theme)}">Exercices ciblés</button></div>`).join(''):'<p class="small mut">Pas de thème tactique faible suffisamment documenté (8 exercices minimum).</p>');
 $('weekOpening').innerHTML='<button class="btn sec" type="button" data-week-opening="guided">Travailler mon ouverture</button>';
}
$('weekPanel').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.weekDate){showWeekDay(b.dataset.weekDate);return;}
 if(b.dataset.weekOpen){
  showWeekDay(b.dataset.weekOpen);
  $('weekDays').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  $('weekDays').scrollIntoView({block:'start'});
  return;
 }
 if(b.hasAttribute('data-week-free')){navigate('train');return;}
 if(b.dataset.weekTask){dailyLaunch(b.dataset.weekTask);return;}
 if(b.dataset.weekPhase){
  const ph=b.dataset.weekPhase;
  if(C.personalQueue(S,ph).items.length)openPersonal(ph);
  else if(ph==='op')coachLaunch('ln');else if(ph==='end')coachLaunch('eg');else coachLaunch('pz',ph);
  return;
 }
 if(b.dataset.weekTheme&&THEMES.some(x=>x[0]===b.dataset.weekTheme)){pz={...pz,src:'base',th:b.dataset.weekTheme,p:null};go('puz');return;}
 if(b.dataset.weekOpening!==undefined)launchCoachOpening();
});
function openCoachGoals(){
 const g=C.coachGoals(S.coachGoals);
 showGen('Mes objectifs hebdomadaires',`<div class="week-profile">
 <label class="field">Temps par séance<select id="weekTime">${[15,20,30,45,60,90,120].map(t=>'<option value="'+t+'" '+(t===(profile?.time||30)?'selected':'')+'>'+t+' min</option>').join('')}</select></label>
 <label class="field">Elo actuel sans import<input id="weekStartElo" type="number" inputmode="numeric" min="100" max="3200" placeholder="Ex. 1500" value="${esc(profile?.baseElo??'')}"></label>
 <label class="field">Objectif Elo (facultatif)<input id="weekTarget" type="number" inputmode="numeric" min="400" max="3000" placeholder="Ex. 1600" value="${esc(profile?.target??'')}"></label></div>
 <p class="small mut">Le classement importé est prioritaire. Sans import, saisis ton niveau actuel pour adapter les séances.</p><fieldset class="field week-field"><legend>Jours planifiés</legend><div class="week-checks">${[1,2,3,4,5,6,0].map(d=>`<label><input type="checkbox" id="weekDay${d}" ${g.days.includes(d)?'checked':''}> ${COACH_DAY[d]}</label>`).join('')}</div></fieldset><div class="field"><label for="weekFocus">Priorité</label><select id="weekFocus">${[['auto','Automatique'],['op','Ouvertures'],['mid','Milieu de partie'],['end','Finales']].map(([v,n])=>`<option value="${v}" ${g.focus===v?'selected':''}>${n}</option>`).join('')}</select></div><div class="week-goal-inputs">${Object.keys(COACH_NAMES).map(k=>`<div class="field"><label for="weekGoal${k}">${COACH_NAMES[k]} / semaine</label><input id="weekGoal${k}" type="number" min="0" max="200" step="1" value="${g[k]}" inputmode="numeric"></div>`).join('')}</div><p class="tiny mut">0 = pas d’objectif pour cette activité. La rotation des activités s’adapte au nombre de jours choisis. Les modifications s’appliquent à la semaine en cours.</p><div class="row"><button id="weekSave" class="btn">Enregistrer</button><button id="weekReset" class="btn sec">Valeurs par défaut</button></div><p id="weekMsg" role="status" class="small"></p>`);
 const fill=x=>{for(let d=0;d<7;d++)$('weekDay'+d).checked=x.days.includes(d);$('weekFocus').value=x.focus;for(const k of Object.keys(COACH_NAMES))$('weekGoal'+k).value=x[k];};
 $('weekTime').value=String(profile?.time||30);$('weekTarget').value=String(profile?.target??'');
 $('weekReset').onclick=()=>{$('weekStartElo').value='';fill(C.coachGoalDefaults());$('weekTime').value='30';$('weekTarget').value='';};
 $('weekSave').onclick=()=>{
  const days=[0,1,2,3,4,5,6].filter(d=>$('weekDay'+d).checked),next={days,focus:$('weekFocus').value};
  for(const k of Object.keys(COACH_NAMES)){const input=$('weekGoal'+k).value;next[k]=String(input).trim()===''?NaN:Number(input);}
  if(!C.validCoachGoals(next)){$('weekMsg').textContent='Choisis au moins un jour et des objectifs entiers entre 0 et 200.';return;}
  const time=Number($('weekTime').value),v=$('weekTarget').value.trim(),target=v===''?null:Number(v);
  if(![15,20,30,45,60,90,120].includes(time)||$('weekTarget').validity?.badInput||target!==null&&(!Number.isInteger(target)||target<400||target>3000)){$('weekMsg').textContent='Vérifie la durée et saisis un objectif entier entre 400 et 3 000 Elo, ou laisse le champ vide.';return;}
  const current=$('weekStartElo')?.value?.trim(),baseElo=current?Number(current):null;
  if($('weekStartElo')?.validity?.badInput||baseElo!==null&&(!Number.isInteger(baseElo)||baseElo<100||baseElo>3200)){$('weekMsg').textContent='Indique un Elo actuel entre 100 et 3 200.';return;}
  const updated={...(profile||{user:'',goal:'elo'}),time,target,baseElo};

  const bundle={...currentBundle(),profile:updated,state:{...S,coachGoals:C.coachGoals(next)}};
  if(!store.replace(bundle)){$('weekMsg').textContent='Enregistrement impossible. Réessaie.';return;}
  profile=updated;S.coachGoals=bundle.state.coachGoals;privateBackup?.changed();
  closeGen();renderHome();labView?.route(currentRoute);toast('Objectifs enregistrés');
 };
}
$('weekEdit').onclick=openCoachGoals;

/* ---------- Démarrage ---------- */
/* Trophées individuels : acquis permanents et indépendants de l'XP. */
const TROPHY_LABELS={opening:'Ouverture',lesson:'Leçon',final:'Finale',tactical:'Tactique'};
let trophyLimit=8;
function trophyBadge(kind,key){const t=C.trophyFor(S,kind,key);return t?` <span class="trophy-mini" aria-label="Trophée ${t.rank===2?'or':'argent'}" title="Trophée ${t.rank===2?'or':'argent'}">${t.rank===2?'🏆':'🥈'}</span>`:'';}
function announceTrophy(kind,key){const t=C.trophyFor(S,kind,key);if(t){const message=(t.rank===2?'Trophée or : ':'Trophée argent : ')+t.title;toast((t.rank===2?'🏆 ':'🥈 ')+message);if($('achievementNotice').className.includes('hide'))celebrate(message);}}
function migrateTrophies(){
 if(!C.validTrophies(S.trophies))return;
 let changed=false;
 for(const [r,R] of Object.entries(REP))R.lines.forEach((l,i)=>{const k=repKey(r,i);if(S.rep[k]?.b===5)changed=C.unlockTrophy(S,'opening',k,l[0],2,null)||changed;});
 for(const l of A.lessons){const p=S.academy[l.id];if(p?.attempts)changed=C.unlockTrophy(S,'lesson',l.id,l.title,p.best===3?2:1,null)||changed;}
 for(const e of EG)if(S.egDone[e.id])changed=C.unlockTrophy(S,'final',e.id,e.name,1,null)||changed;
 for(const e of EF.lessons){const r=S.finalCourse.lessons[e.id];if(r?.wins)changed=C.unlockTrophy(S,'final',e.id,e.name,r.clean?2:1,null)||changed;}
 for(const [level,r] of Object.entries(S.finalCourse.exams))if(r.best===4)changed=C.unlockTrophy(S,'final','final-exam-'+level,'Examen finales · '+EF.levels[level],2,null)||changed;
 for(const [mode,r] of Object.entries(S.tactical.sessions))if(r.best>=3)changed=C.unlockTrophy(S,'tactical','tactical-'+mode,tcLabels[mode],r.best===5?2:1,null)||changed;
 for(const [rep,r] of Object.entries(S.openingLab.exams))if(r.best===3&&REP[rep])changed=C.unlockTrophy(S,'opening','opening-lab-'+rep,'Maîtrise · '+REP[rep].name,2,null)||changed;
 if(changed)save();
}
function renderTrophies(){
 const {counts,items,gold}=C.trophySummary(S),filter=$('trophyFilter').value||'all',visible=items.filter(t=>filter==='all'||t.kind===filter);
 $('quickTrophies').textContent=$('miniTrophies').textContent=items.length;
 $('homeTrophyCount').textContent=items.length===1?'Trophée':'Trophées';
 $('trophySummary').textContent=items.length?items.length+(items.length===1?' trophée · ':' trophées · ')+gold+' or · '+(items.length-gold)+' argent':'Ta collection est encore vide.';
 $('trophyCounts').classList.toggle('hide',!items.length);
 $('trophyCounts').textContent=counts.opening+' ouvertures · '+counts.lesson+' leçons · '+counts.final+' finales · '+counts.tactical+' tactiques';
 $('trophyList').innerHTML=visible.slice(0,trophyLimit).map(t=>`<article class="trophy-card"><span class="trophy-medal" aria-hidden="true">${t.rank===2?'🏆':'🥈'}</span><div><b>${esc(t.title)}</b><span class="small mut">${TROPHY_LABELS[t.kind]} · ${t.rank===2?'Or':'Argent'}</span></div></article>`).join('');
 $('trophyEmpty').classList.toggle('hide',!!visible.length);
 $('trophyList').classList.toggle('hide',!visible.length);
 if(!visible.length){
  const paths={
    opening:['open','Atteins le niveau 5 avec une variante de ton répertoire.','Travailler une ouverture'],
    lesson:['academy','Termine une leçon pour gagner l’argent. Vise 12/12 pour décrocher l’or.','Choisir une leçon'],
    final:['end','Réussis une finale avec aide pour gagner l’argent ou sans aide pour décrocher l’or.','Choisir une finale'],
    tactical:['puz','Réussis au moins trois positions dans une séance tactique de cinq exercices.','Préparer une séance']
  };
  const [route,hint,label]=paths[filter]||paths.lesson;
  $('trophyAim').textContent=items.length?'Un trophée à débloquer':'Ton premier trophée';
  $('trophyHint').textContent=hint;
  $('trophyGo').textContent=label;
  $('trophyGo').onclick=()=>{
    navigate(route);
    if(route==='puz'){$('tcMenu').open=true;$('tcMenu').querySelector('summary').focus();}
  };
 }
 $('trophyMore').classList.toggle('hide',visible.length<=trophyLimit);
}
$('trophyFilter').onchange=()=>{trophyLimit=8;renderTrophies();};
$('trophyMore').onclick=()=>{trophyLimit+=12;renderTrophies();};
/* V4.2 — Coach interactif. Les analyses et l'historique restent locaux. */
const CI_TOPICS={
 opening:['centre','developpement','roque','open-italienne','open-londres','open-cavalier-proteger'],
 mate:['mat','couloir','mat-escaliers','mat-promotion','mat-dame-face'],
 material:['prise','fourchette','fork-fou','fork-cavalier-b','enfilade'],
 check:['parer-echecs','defense-tour','defense-cavalier','interposition','double-echecs'],
 ending:['pion-passe','opposition','tour-derriere','end-carre-pion','end-roi-devant','end-pion-course'],
 calculation:['double-attaque','decouverte','clouage','fourchette','rupture','strategy-double-tour']
};
const CI_PIECES={p:'pion',n:'cavalier',b:'fou',r:'tour',q:'dame',k:'roi'};
const CI_QUESTIONS=[['why','Pourquoi ce coup ?'],['threat','Quelle est la menace ?'],['plan','Quel plan suivre ?'],['trade','Échanger les dames ?'],['improve','Comment m’améliorer ?'],['engine','Pourquoi ce choix du moteur ?']];
let ci=null,ciRows=[],ciQueueOpen=false;
const ciBoard=new Board($('ciBoard'),{canMove:()=>view==='coach'&&ci?.mode==='practice'&&!ci.done&&!ci.lock&&ci.c.turn()===ci.side,color:()=>ci?.side,onMove:ciMove});
function ciLevel(){
 return PREF.coachLevel==='auto'?(mainElo()==null?'intermediate':mainElo()<1000?'beginner':mainElo()<1600?'intermediate':'advanced'):PREF.coachLevel;
}
function ciVoiceAvailable(){return !!globalThis.ChessVoice?.available(globalThis);}
function ciSilence(){narrator?.reset();}
function ciSay(text,note){narrator?.say(text,note);}
function ciReply(text){if(text&&!PREF.coachVoice)narrator?.say(text,null,true);}
function ciPref(key,value){
 const next=C.validPref({...PREF,[key]:value});if(!store.set('pref',next)){toast('Réglage non enregistré');return false;}PREF=next;return true;
}
function ciExit(){eng.cancel('ci');ciSilence();ci=null;ciQueueOpen=false;}
function ciCurrent(session){return ci===session&&view==='coach';}
function ciMsg(kind,msg,speak=true,review=null){
 setFb('ciFeedback',kind,esc(msg));
 if(!speak)return;
 // Ne lire que les coups déjà joués. Les indices et la suite restent à la demande.
 if(review?.history.length&&globalThis.ChessVoice){
  const steps=G.series(review.p.fen,review.history,review.done?'exercise':'practice');
  const last=steps.slice(steps.at(-1)?.m.color===review.side?-1:-2);
  const words=last.map(step=>ChessVoice.announce(step.m)+' '+step.lead);
  return ciSay([...words,msg].join(' '));
 }
 ciSay(msg);
}
function ciTopic(p){if(p.topic&&Object.hasOwn(C.COACH_LABELS,p.topic))return p.topic;const e=p.coachEvidence;if(e){const detail=C.coachMoveFacts(Chess,p.fen,e.played,e.best,null,p.coachPhase);if(detail)return detail.topic;}return p.coachPhase==='op'?'opening':p.coachPhase==='end'?'ending':'calculation';}
function ciPriority(){
 const due=C.coachPracticeQueue(S).find(r=>r.status!=='later');if(due)return ciTopic(due.p);
 const focus=personalReport().priority;if(focus)return focus.topic;
 const priority=C.coachPersonalDiagnosis(S).priority;if(priority)return priority;
 const habit=C.coachHabits(Chess,S.mine).patterns[0]?.id;if(habit)return habit;
 const weak=C.recurringWeaknesses(S),phase=weak.phases[0]?.phase;
 if(phase)return phase==='op'?'opening':phase==='end'?'ending':'calculation';
 if(weak.themes[0]){const k=weak.themes[0].theme;return /^mate/.test(k)?'mate':k==='mat'?'material':k==='end'||k==='promo'?'ending':'calculation';}
 const stats=C.coachPracticeProfile(S).filter(x=>x.rate!==null&&x.rate<70).sort((a,b)=>a.rate-b.rate);if(stats.length)return stats[0].id;
 return profile?.goal==='open'?'opening':profile?.goal==='end'?'ending':profile?.goal==='tac'?'calculation':'calculation';
}
const CI_SKILL_STATUS={reinforce:'À renforcer',consolidated:'Consolidée sur exercices',measure:'À évaluer'};
function ciDiagnosisRender(){
 renderSkillReport();
 const d=C.coachPersonalDiagnosis(S),m=C.coachMilestone(profile,mainElo(),S,d),w=C.coachWeeklyPractice(S),r=C.weeklyCoachReport(S);
 const rating=ratings(),cat=CAT[rating.main]||'';
 $('ciDiagEvidence').textContent=d.detailed?d.detailed+' partie(s) diagnostiquée(s) sur '+d.games+' revues récentes, dont '+d.chesscom+' avec lien Chess.com · '+d.classified+' erreurs majeures classées.':d.games?'Les anciennes revues sont conservées. Complète leur diagnostic pour identifier les motifs.':'Analyse tes parties pour connaître tes faiblesses réelles.';
 $('ciDiagPriority').textContent=d.priority?'Habitude à corriger : '+C.COACH_LABELS[d.priority]+'.':d.detailed?'Aucune habitude confirmée (au moins 3 erreurs sur 2 parties).':'Pas encore de diagnostic détaillé.';
 $('ciDiagTopics').innerHTML=d.topics.filter(x=>x.count).map(x=>'<button class="btn sec ci-diag-btn" data-ci-focus="'+x.id+'"><b>'+esc(C.COACH_LABELS[x.id])+'</b><span>'+x.count+' erreur(s) · '+x.games+' partie(s)'+(x.recurring?' · récurrent':' · observation')+'</span></button>').join('')||'<p class="small mut">Aucun motif détaillé disponible.</p>';
 $('ciWeekNow').textContent=w.current.n?w.current.clean+' / '+w.current.n+' positions réussies sans aide (première tentative terminée)':'Aucune position évaluée cette semaine.';
 $('ciWeekPrev').textContent=w.previous.n?w.previous.clean+' / '+w.previous.n+' positions réussies sans aide':'Aucune donnée comparable la semaine passée.';
 $('ciWeekDelta').textContent=w.delta===null?'Évolution des exercices : au moins 5 positions distinctes par période sont nécessaires.':'Évolution des exercices : '+(w.delta>0?'+':'')+w.delta+' points de pourcentage.';
 $('ciWeekGames').textContent='Revues : '+r.current.reviews+' cette semaine · '+r.previous.reviews+' la semaine précédente (mêmes jours). '+(r.compare.errors===null?'Échantillon insuffisant pour comparer les taux d’erreurs majeures.':'Évolution du taux d’erreurs majeures : '+(r.compare.errors>0?'+':'')+r.compare.errors+' points.');
 $('ciMilestoneText').textContent=m.rating===null?'Aucun Elo connu : importe tes parties pour suivre ton objectif.':m.reached?'Objectif de '+m.target+' Elo atteint ('+m.rating+' '+cat+').':m.rating+' Elo '+cat+' · prochain palier : '+m.next+' ('+m.gap+' points)'+(m.target?' · objectif final '+m.target:'')+'.';
 $('ciSkills').innerHTML=m.skills.map(x=>'<button class="btn sec ci-diag-btn" data-ci-focus="'+x.id+'"><b>'+esc(C.COACH_LABELS[x.id])+'</b><span>'+CI_SKILL_STATUS[x.status]+' · '+x.mastered+' consolidée(s)'+(x.errors?' · '+x.errors+' erreur(s) sur '+x.games+' partie(s)':'')+'</span></button>').join('');
}
function ciFocusTheme(topic){
 if(!Object.hasOwn(C.COACH_LABELS,topic))return;
 if(currentRoute!=='coach')go('coach');
 if(ciSessionCurrent()){toast('Termine ou clôture ta séance actuelle avant de choisir un autre thème.');$('ciSessionCard').scrollIntoView?.({block:'start'});return;}
 $('ciSessionFocus').value=topic;renderSessionChoice();$('sessionSettings').open=true;mentor?.onSession(null);$('ciSessionCard').scrollIntoView?.({block:'start'});$('ciSessionStart').focus?.();
}
function ciProfile(){
 const stat=C.coachPracticeProfile(S);$('ciStats').innerHTML=stat.map(x=>'<div class="ci-row"><div class="row"><b>'+esc(x.label)+'</b><span>'+ (x.rate===null?'—':x.rate+' %')+'</span></div><div class="small mut">'+(x.n?x.clean+' / '+x.n+' positions réussies sans aide lors de la dernière séance · '+x.mastered+' consolidées · '+x.due+' à revoir'+(x.next?' · Prochaine révision : '+esc(new Date(x.next).toLocaleDateString(globalThis.CoachLang?.locale||'fr-FR')):''):'Pas encore de position évaluée')+'</div>'+(x.rate===null?'':'<div class="bar" role="progressbar" aria-label="'+esc(x.label)+'" aria-valuenow="'+x.rate+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+x.rate+'%"></i></div>')+'</div>').join('');
 $('ciBadges').innerHTML=stat.filter(x=>x.badge!==null).map(x=>'<div class="ci-row"><b>🏆 '+esc(x.label)+'</b><span class="small mut">Trois positions consolidées sans aide</span></div>').join('')||'<p class="small mut">Aucun trophée du coach pour le moment.</p>';
}
function ciQueueRender(){
 const rows=C.coachPracticeQueue(S),ready=rows.filter(r=>r.status!=='later');
 $('ciQueueSummary').textContent=ready.length+' nouvelles ou à revoir · '+rows.length+' positions personnelles uniques';
 ciRows=($('ciFilter').value==='all'?rows:ready).slice(0,24);
 $('ciQueueList').innerHTML=ciRows.map((r,i)=>{
  const e=r.p.coachEvidence,m=new Chess(r.p.fen).move(uciObj(e.played)),label=r.status==='due'?'À revoir':r.status==='new'?'Nouvelle':'Révision planifiée';
  return '<button class="btn sec" data-ci-row="'+i+'">'+esc((m?.san||'Position')+' · '+C.COACH_LABELS[ciTopic(r.p)]+' · '+label)+'</button>';
 }).join('')||'<p class="small mut">'+(rows.length?'Aucune révision échue. Tu peux revoir toutes les positions.':'Aucune erreur personnelle enregistrée. Lance l’analyse de tes parties ou travaille un exemple.')+'</p>';
 if(($('ciFilter').value==='all'?rows:ready).length>24)$('ciQueueSummary').textContent+=' · 24 affichées en priorité';
}
function ciEnter(){
 $('ciGreeting').textContent='À la carte';
 const due=C.coachPracticeQueue(S).filter(x=>x.status!=='later').length,level=ciLevel();
 $('ciRecommendation').textContent='Priorité conseillée : '+C.COACH_LABELS[ciPriority()]+(due?' · '+due+' correction(s) disponible(s)':' · exercices guidés disponibles')+' · '+({beginner:'débutant',intermediate:'intermédiaire',advanced:'avancé'}[level]);
 $('ciLevel').value=PREF.coachLevel;$('ciVoice').checked=PREF.coachVoice&&ciVoiceAvailable();$('ciVoice').disabled=!ciVoiceAvailable();
 $('ciVoiceStatus').textContent=ciVoiceAvailable()?'La qualité dépend des voix disponibles sur ton appareil.':'Synthèse vocale non disponible sur ce navigateur.';
 $('ciPractice').classList.toggle('hide',!ci);$('ciQueue').classList.toggle('hide',!ciQueueOpen);if(ciQueueOpen)ciQueueRender();ciProfile();ciSessionRender();ciDiagnosisRender();strategySummary();
}
let ciCatalog=null;
function ciTrainingCatalog(){
 if(ciCatalog)return ciCatalog;
 ciCatalog=[];
 for(const [topic,ids] of Object.entries(CI_TOPICS))for(const id of ids){
  const l=A.lessons.find(x=>x.id===id);if(!l)continue;
  for(const step of D.course(l,Chess).filter(x=>x.kind==='sequence'))if(C.legalLine(Chess,step.fen,step.line,true)){
   ciCatalog.push({id:'coach:'+id+':'+step.fen,fen:step.fen,moves:step.line.slice(),topic,src:'Exercice guidé · '+l.title,coachPhase:l.phase,level:l.level,goal:step.goal,lessonId:l.id});
  }
 }
 return ciCatalog;
}
function ciPool(){
 return [...C.coachPracticeQueue(S).map(r=>({...r.p,topic:ciTopic(r.p)})),...ciTrainingCatalog()];
}
function ciPickTraining(){
 const topic=ciPriority(),level={beginner:1,intermediate:2,advanced:3}[ciLevel()];
 const choices=ciTrainingCatalog().filter(p=>p.topic===topic).map(p=>{const rec=S.coachPractice[C.coachPracticeKey(C.coachPositionId(p))];return {p,rec,due:rec?.due||0,dist:Math.abs(p.level-level)};});
 const now=Date.now();choices.sort((a,b)=>Number(C.coachPositionId(a.p)===C.coachPositionId(ci?.p))-Number(C.coachPositionId(b.p)===C.coachPositionId(ci?.p))||Number(a.due>now)-Number(b.due>now)||Number(!a.rec)-Number(!b.rec)||a.dist-b.dist||a.due-b.due);return choices[0]?.p;
}
function ciSessionCurrent(){return C.validCoachSession(S.coachSession)?S.coachSession:null;}
function renderSessionChoice(){
 const s=ciSessionCurrent(),key=$('ciSessionFocus').value||'auto';
 $('sessionChoice').textContent=s?'':($('ciSessionSize').value||5)+' positions · '+(C.COACH_LABELS[key]||'Choix du coach');
}
$('ciSessionSize').addEventListener('change',renderSessionChoice);
$('ciSessionFocus').addEventListener('change',renderSessionChoice);
$('ciBackToPlan').onclick=()=>{
 $('ciSessionCard').scrollIntoView?.({block:'start'});
 $('ciSessionCard').focus?.({preventScroll:true});
};
function ciSessionRender(){
 const ses=ciSessionCurrent(),r=C.coachSessionSummary(ses),pending=ses?.items.find(x=>x.result===null);
 $('sessionSettings').classList.toggle('hide',!!ses);
 $('ciSessionOptions').classList.toggle('hide',!!ses);$('ciSessionProgress').classList.toggle('hide',!ses);
 $('ciSessionStart').classList.toggle('hide',!!ses);$('ciSessionResume').classList.toggle('hide',!pending);$('ciSessionSkip').classList.toggle('hide',!pending);$('ciSessionReset').classList.toggle('hide',!ses);
 $('ciSessionResume').textContent=r.finished?'Position suivante':'Reprendre la séance';
 renderSessionChoice();
 $('ciSessionIntro').textContent=ses?(pending?'Ta séance est sauvegardée. Tu peux reprendre quand tu veux.':'Séance terminée. Voici tes résultats.'):'Choisis un thème ou suis le conseil du coach.';
 mentor?.onSession(ses);
 if(!ses)return;
 $('ciSessionCount').textContent=r.finished+' / '+r.total+' positions traitées';
 const pc=Math.round(r.finished/r.total*100);$('ciSessionBar').setAttribute('aria-valuenow',String(pc));$('ciSessionBar').firstChild.style.width=pc+'%';
 const labels={clean:'Réussie sans aide',assisted:'Réussie avec aide',partial:'Incomplète',skipped:'Passée'};
 $('ciSessionItems').innerHTML=ses.items.map(x=>'<li'+(x===pending?' aria-current="step"':'')+'>'+esc(C.COACH_LABELS[x.topic]+' · '+(x.kind==='personal'?'Correction personnelle':'Exercice guidé')+' · '+(labels[x.result]||(x===pending?'À faire maintenant':'À venir')) )+'</li>').join('');
 $('ciSessionGoal').textContent=ses.goal?'Objectif : '+C.COACH_LABELS[ses.goal.topic]+' en priorité · '+ses.goal.clean+' position(s) sans aide sur '+r.total+(pending?'':r.clean>=ses.goal.clean?' — objectif atteint !':' — objectif à retravailler.'):'';
 $('ciSessionSummary').textContent=r.finished?r.clean+' sans aide · '+r.assisted+' avec aide · '+r.partial+' incomplète(s) · '+r.skipped+' passée(s)':'';
}
function ciSessionSave(next){
 const previous=S.coachSession;S.coachSession=next;if(!save()){S.coachSession=previous;toast('Séance non enregistrée.');return false;}ciSessionRender();return true;
}
function ciSessionStart(){
 if(ciSessionCurrent())return ciSessionResume();
 const n=Number($('ciSessionSize').value)||5,focus=$('ciSessionFocus').value||'auto',level={beginner:1,intermediate:2,advanced:3}[ciLevel()];
 const ses=C.coachSessionPlan(S,ciPool(),focus,ciPriority(),level,n);
 if(!ses){toast('Aucune nouvelle position ni révision échue pour ce thème. Essaie un autre thème ou un entraînement libre.');return;}
 if(ciSessionSave(ses))return ciSessionResume();
}
function ciSessionResume(){
 const ses=ciSessionCurrent(),item=ses?.items.find(x=>x.result===null);if(!item){ciSessionRender();$('ciSessionCard').scrollIntoView?.({block:'start'});return;}
 if(ci?.sessionStarted===ses.started&&ci.sessionKey===item.key&&!ci.done){$('ciPractice').scrollIntoView?.({block:'start'});return;}
 const pool=ciPool();const p=pool.find(x=>x.id===item.sourceId&&C.coachPracticeKey(C.coachPositionId(x))===item.key)||pool.find(x=>C.coachPracticeKey(C.coachPositionId(x))===item.key&&x.topic===item.topic&&!!x.coachEvidence===(item.kind==='personal'))||pool.find(x=>C.coachPracticeKey(C.coachPositionId(x))===item.key);
 if(!p){toast('Cette position n’est plus disponible. Passe-la pour poursuivre la séance.');return;}
 return ciStart(p,{key:item.key,started:ses.started});
}
function ciSessionSkip(){
 const ses=ciSessionCurrent(),item=ses?.items.find(x=>x.result===null);if(!item)return;
 const next=JSON.parse(JSON.stringify(ses));if(!C.coachSessionResult(next,item.key,'skipped')||!ciSessionSave(next))return;
 if(ci?.sessionStarted===ses.started&&ci.sessionKey===item.key){eng.cancel('ci');ciSilence();ci=null;$('ciPractice').classList.add('hide');}
 return ciSessionResume();
}
function ciSessionReset(){
 const ses=ciSessionCurrent();if(!ses)return;
 if(ses.items.some(x=>x.result===null)&&!confirmChoice('Abandonner la séance en cours ? Les corrections déjà enregistrées seront conservées.'))return;
 if(!ciSessionSave(null))return;
 if(ci?.sessionStarted===ses.started){eng.cancel('ci');ciSilence();ci=null;$('ciPractice').classList.add('hide');}
}
function ciRunTraining(){
 const due=C.coachPracticeQueue(S).find(x=>x.status!=='later'&&C.coachPositionId(x.p)!==C.coachPositionId(ci?.p));
 const p=due?.p||ciPickTraining();if(p)ciStart(p);else ciMsg('info','Aucun exemple disponible.');
}
function ciRenderPractice(){
 mobile.soon();
 if(!ci)return;
 mentor?.onTraining(ci);
 if(ci.mode==='practice'){
  const steps=G.series(ci.p.fen,ci.history,ci.done?'exercise':'practice');
  whyPanel('ci',steps,{side:ci.side,pair:true});
 }else whyPanel('ci');
 $('ciPractice').classList.remove('hide');$('ciPracticeTitle').textContent=ci.mode==='understand'?'Comprendre la position':C.COACH_LABELS[ci.topic];
 $('ciCounter').textContent=ci.mode==='practice'?Math.min(ci.moves+1,ci.target)+' / '+ci.target+' coups':'Position analysée';
 $('ciBoardTurn').textContent=ci.c.turn()==='w'?'Trait aux blancs':'Trait aux noirs';
 $('ciPositionInfo').textContent=ci.mode==='understand'?'Position avant le coup étudié.':(ci.p.src||'Correction personnelle')+(ci.p.goal?' · '+ci.p.goal:'');
 $('ciLine').textContent=ci.history.length?'Coups joués : '+ci.history.map(C.frenchSan).join(' '):'';
 $('ciHint').classList.toggle('hide',ci.mode!=='practice');$('ciHint').disabled=ci.lock||ci.done||!ci.ref;$('ciHint').textContent=ci.hint>=4?'Solution affichée':'Indice '+(ci.hint+1)+'/4';if(ci.hint>=4)$('ciHint').disabled=true;
 $('ciRetry').classList.toggle('hide',ci.mode!=='practice');$('ciRetry').disabled=false;$('ciNext').classList.toggle('hide',ci.mode!=='practice'||!ci.done);$('ciNext').textContent=ci.sessionKey?'Continuer la séance':'Autre position';
 ciBoard.flip(ci.side);ciBoard.setChess(ci.c,ci.lastMove,ci.lastMove?.color===ci.side?(ci.c.in_checkmate()?'mate':'solution'):null);$('ciAskShow').setAttribute('aria-expanded',String(!$('ciDialog').classList.contains('hide')));$('ciAskShow').disabled=ci.lock;const lesson=A.lessons.find(l=>l.id===(ci.p.lessonId||CI_TOPICS[ci.topic]?.[0]));$('ciRelatedLesson').classList.toggle('hide',!lesson);if(lesson)$('ciRelatedLesson').textContent='Leçon : '+lesson.title;
}
function ciStoredLine(fen,line){return Array.isArray(line)&&line.length&&C.legalLine(Chess,fen,line,true)?line.slice(0,5):null;}
async function ciStart(p,session=null,recovered=null){
 if(!p||!C.safeFen(Chess,p.fen)||!C.legalLine(Chess,p.fen,p.moves,true))return toast('Position de correction indisponible.');
 if(currentRoute!=='coach')go('coach');strategyClose();eng.cancel('ci');ciSilence();
 const personal=!!p.coachEvidence;
 ci={p,topic:ciTopic(p),mode:'practice',c:new Chess(p.fen),side:p.fen.split(' ')[1],moves:0,target:personal?3:Math.min(3,Math.ceil(p.moves.length/2)),history:[],hint:0,assisted:false,done:false,lock:true,ref:null,fallback:p.moves.slice(0,5),personal,recorded:false,sessionKey:session?.key||null,sessionStarted:session?.started??null};
 if(recovered)Object.assign(ci,{c:recovered.c,moves:recovered.history.length/2,history:recovered.history.map(m=>m.san),
  lastMove:recovered.last,assisted:recovered.assisted,fallback:recovered.fallback,resumeHints:recovered.hints});
 $('ciDialog').classList.add('hide');$('ciAnswer').textContent='Choisis une question.';$('ciMoveExplain').textContent='';ciRenderPractice();$('ciPractice').scrollIntoView?.({block:'start'});return ciPrepare(ci);
}
async function ciPrepare(s){
 if(!ciCurrent(s)||s.done)return;
 const fen=s.c.fen();s.lock=true;s.hint=0;s.ref=null;ciRenderPractice();ciMsg('info','Recherche du coup de référence…',false);
 let line=null;
 // Training examples preserve their pedagogical line. Personal corrections are refreshed by Stockfish.
 if(s.personal&&eng.ok){try{line=C.coachEngineLine(Chess,fen,await eng.run(fen,{depth:15,key:'ci',urgent:true}),15);}catch{}}
 if(!ciCurrent(s))return;
 if(!line){const pv=ciStoredLine(fen,s.fallback);if(pv)line={pv,s:null,d:0};}
 if(!line&&eng.ok){try{line=C.coachEngineLine(Chess,fen,await eng.run(fen,{depth:15,key:'ci',urgent:true}),15);}catch{}}
 if(!ciCurrent(s))return;
 if(!line){ciFinish(s,false,'Suite indisponible. Aucune maîtrise supplémentaire enregistrée.');return;}
 s.ref=line;s.lock=false;ciRenderPractice();
 if(s.resumeHints){const n=s.resumeHints;delete s.resumeHints;for(let i=0;i<n;i++)ciHint();return;}
 ciMsg('info',(s.moves?'À toi de continuer. ':'Trouve un bon coup. ')+(line.d?'Variante Stockfish, profondeur 15.':'Variante enregistrée. Les autres coups seront vérifiés si le moteur répond.'),true,s);
}
function ciHint(){
 const s=ci;if(!s||s.mode!=='practice'||s.done||s.lock||!s.ref||s.hint>=4)return;
 s.assisted=true;s.hint++;const u=s.ref.pv[0],m=new Chess(s.c.fen()).move(uciObj(u)),piece=CI_PIECES[m.piece];
 if(s.hint===1)ciMsg('info',mentor?.hint(s)||ciPlan(s.topic));
 else if(s.hint===2){ciBoard.sel=m.from;ciBoard.render();ciMsg('info','Cherche un coup avec '+(['q','r'].includes(m.piece)?'la ':'le ')+piece+' en '+m.from+'.');}
 else if(s.hint===3){ciBoard.arrows([{from:m.from,to:m.to,color:'#27884e'}]);ciMsg('info','La flèche verte montre la destination du coup de référence.');}
 else{const detail=C.coachMoveFacts(Chess,s.c.fen(),u,u,null,s.p.coachPhase);ciBoard.arrows([{from:m.from,to:m.to,color:'#27884e'}]);ciMsg('info','Solution : '+C.frenchSan(m.san)+'. '+(G.describe(s.c.fen(),u)?.lead||detail?.facts.join(' ')||'Rejoue ce coup et observe la réponse adverse.'));}
 $('ciHint').textContent=s.hint>=4?'Solution affichée':'Indice '+(s.hint+1)+'/4';$('ciHint').disabled=s.hint>=4;
}
async function ciMove(mv){
 const s=ci;if(!s||!ciCurrent(s)||s.mode!=='practice'||s.done||s.lock||!s.ref||s.c.turn()!==s.side)return;
 const fen=s.c.fen(),test=new Chess(fen),m=test.move(mv);if(!m)return;
 const u=m.from+m.to+(m.promotion||''),exp=s.ref.pv[0];let chosen=s.ref,accepted=u===exp||test.in_checkmate(),alternative=u!==exp,alt=null,base=s.ref.d>=15?s.ref:null;
 if(!accepted&&eng.ok){
  s.lock=true;ciRenderPractice();ciMsg('info','Stockfish compare les deux coups à profondeur 15…',false);
  try{if(!base)base=C.coachEngineLine(Chess,fen,await eng.run(fen,{depth:15,key:'ci',searchmoves:[exp],urgent:true}),15,exp);if(!ciCurrent(s))return;
   alt=C.coachEngineLine(Chess,fen,await eng.run(fen,{depth:15,key:'ci',searchmoves:[u],urgent:true}),15,u);}catch{}
  if(!ciCurrent(s))return;s.lock=false;
  const comparable=base&&alt?C.comparableCoachScore(base.s,alt.s,s.side):null;
  if(comparable===null){ciRenderPractice();ciMsg('info','Comparaison indisponible : aucune pénalité. Réessaie ou suis le coup de référence.');return;}
  if(comparable===true){accepted=true;chosen=alt;}
 }else if(!accepted){ciRenderPractice();ciMsg('info','Autre variante non vérifiable sans Stockfish. Aucune pénalité ; tu peux suivre le coup de référence.');return;}
 if(!accepted){
  s.assisted=true;s.lastRejected={fen,played:u,best:exp,reply:alt?.pv[1],before:base?.s,after:alt?.s,pv:base?.pv||s.ref.pv,replyPv:alt?.pv.slice(1)||[]};
   $('ciAnswer').textContent='Tu peux me demander pourquoi ce coup pose problème.';ciRenderPractice();
  const facts=C.coachMoveFacts(Chess,fen,u,exp,alt?.pv[1],s.p.coachPhase);
  ciMsg('bad',mentor?.retryTip(s)||('Ce coup est moins favorable dans la comparaison moteur. '+(facts?.threats[0]||ciPlan(s.topic))+' Essaie une autre solution.'));return;
 }
 s.lastRejected=null;$('ciAnswer').textContent='Choisis une question sur la position actuelle.';
 $('ciMoveExplain').textContent='';
 s.lock=true;const played=s.c.move(mv);s.moves++;s.history.push(played.san);s.lastMove=played;
 ciRenderPractice();
 if(s.c.game_over()||s.moves>=s.target){ciFinish(s,true,alternative?'Variante validée : bon travail !':'Correction terminée : bon travail !');return;}
 let reply=chosen.pv[1];
 if(!reply&&eng.ok){try{const r=C.coachEngineLine(Chess,s.c.fen(),await eng.run(s.c.fen(),{depth:15,key:'ci',urgent:true}),15);if(r)reply=r.pv[0];}catch{}}
 if(movingPieces())await sleep(PREF.motion==='rapide'?175:310);
 if(!ciCurrent(s))return;
 if(!reply){ciFinish(s,false,'La suite adverse n’est pas disponible. La position reste à revoir.');return;}
 const om=s.c.move(uciObj(reply));if(!om){ciFinish(s,false,'Suite interrompue : réponse adverse non valide.');return;}
 s.history.push(om.san);s.lastMove=om;s.fallback=chosen.pv[1]===reply?chosen.pv.slice(2):[];ciRenderPractice();
 ciMsg('ok',(alternative?'Bon coup alternatif vérifié. ':'Coup juste. ')+'Réponse adverse · '+C.frenchSan(om.san)+'.',false);
 if(s.c.game_over()){ciFinish(s,true,'La variante a atteint une position terminale.');return;}
 return ciPrepare(s);
}
function ciFinish(s,complete,msg){
 if(!ciCurrent(s)||s.recorded)return;s.done=true;s.lock=false;s.recorded=true;
 const kind=complete?(s.assisted?'assisted':'clean'):'partial',old=JSON.parse(JSON.stringify({practice:S.coachPractice,badges:S.coachBadges,session:S.coachSession,log:S.coachPracticeLog}));
 const result=C.recordCoachPractice(S,C.coachPositionId(s.p),s.topic,kind,s.moves);
 const previousMemory=S.lessonMemory;
 if(result&&kind!=='clean'&&A.lessons.some(l=>l.id===s.p.lessonId))C.recordLessonMemory(S,s.p.lessonId,false);
 const ses=ciSessionCurrent();if(result&&s.sessionKey&&ses?.started===s.sessionStarted)C.coachSessionResult(ses,s.sessionKey,kind);
 const saved=!!result&&saveDaily(complete?'coach':null);if(!saved){S.coachPractice=old.practice;S.coachBadges=old.badges;S.coachSession=old.session;S.coachPracticeLog=old.log;S.lessonMemory=previousMemory;}ciSessionRender();ciDiagnosisRender();
 ciRenderPractice();ciProfile();if(ciQueueOpen)ciQueueRender();
 ciMsg(complete?'ok':'info',msg+(complete?(s.assisted?' Réussite avec accompagnement.':' Réussite sans aide.'):'')+(saved?' Révision planifiée selon ton résultat.':' Résultat non enregistré.')+(saved&&result.earned?' 🏆 Trophée du coach gagné !':''),true,s);
 mentor?.onFinish(s,saved?result.entry:null,complete);
 if(saved&&result.earned)celebrate(['Trophée du coach : '+C.COACH_LABELS[s.topic]]);
}
function ciPlan(topic){
 const word={opening:'Développe une pièce utile, contrôle le centre et vérifie la sécurité du roi.',mate:'Cherche d’abord les échecs et les cases de fuite des deux rois.',material:'Examine les captures légales et les recaptures avant de déplacer une pièce.',check:'Repère les échecs possibles et vérifie la sécurité de ton roi.',ending:'Compare l’activité des rois, des pièces et les possibilités de promotion.',calculation:'Compare les échecs, captures et menaces ; calcule aussi la réponse adverse.'}[topic]||'Compare les échecs, captures et menaces.';
 return ciLevel()==='beginner'?word:ciLevel()==='advanced'?word+' Compare au moins deux lignes candidates sans supposer la réponse forcée.':word+' Calcule une réponse de l’adversaire avant de te décider.';
}
function ciUnderstand(ctx=null){
 if(!ctx){if(ana.vs||ana.idx<1){go('ana');toast('Charge une partie ou joue un coup, puis ouvre le coach.');return;}ctx=coachContext(ana.idx-1);}
 if(!ctx?.move){go('ana');return;}
 const played=ctx.move.from+ctx.move.to+(ctx.move.promotion||''),x=ctx.x,known=x&&x.k!=='unknown',best=known&&C.validUci(x.best)?x.best:null;
 const detail=C.coachMoveFacts(Chess,ctx.fen,played,best,ctx.reply,x?.phase);if(!detail)return toast('Position indisponible.');
 if(currentRoute!=='coach')go('coach');strategyClose();eng.cancel('ci');ciSilence();$('ciMoveExplain').textContent='';
 ci={mode:'understand',p:{fen:ctx.fen,src:'Position étudiée',moves:best?[best]:[played]},c:new Chess(ctx.fen),side:ctx.fen.split(' ')[1],topic:detail.topic,history:[],lock:false,done:false,hint:0,ref:best?{pv:[best],s:null,d:0}:null,ctx:{...ctx,played,best,detail}};
 $('ciDialog').classList.remove('hide');ciRenderPractice();$('ciPractice').scrollIntoView?.({block:'start'});ciAsk('why');
}
function ciThreatArrows(fen){
 const c=new Chess(fen),out=[];
 for(const m of c.moves({verbose:true})){
  if(m.san.endsWith('#'))out.push({from:m.from,to:m.to,color:'#b93842',rank:20});
  else if(m.captured&&['q','r','b','n'].includes(m.captured)){
   const z=new Chess(fen);z.move(m);if(!z.moves({verbose:true}).some(r=>r.to===m.to&&r.captured))out.push({from:m.from,to:m.to,color:'#b93842',rank:m.captured==='q'?9:m.captured==='r'?5:3});
  }
 }
 return out.sort((a,b)=>b.rank-a.rank).slice(0,3);
}
function ciAsk(key){
 const s=ci;if(!s||s.lock||!CI_QUESTIONS.some(q=>q[0]===key))return;
 if(s.mode==='practice'&&!s.done)s.assisted=true;
 const review=s.ctx||s.lastRejected,fen=review?.fen||s.c.fen(),played=review?.played,best=review?.best||s.ref?.pv[0],detail=review?.detail||(played?C.coachMoveFacts(Chess,fen,played,best,review?.reply,s.p.coachPhase):null);
 const c=new Chess(fen),m=best?c.move(uciObj(best)):null;let msg='';const plan=ciPlan(s.topic);
 if(s.mode==='understand'){ciBoard.setChess(new Chess(fen));$('ciBoardTurn').textContent=new Chess(fen).turn()==='w'?'Trait aux blancs':'Trait aux noirs';$('ciPositionInfo').textContent='Position avant le coup étudié.';}
 if(key==='why'){
  const grade=s.ctx?.x;
  msg=grade&&grade.k!=='unknown'?'Indice pédagogique : '+Math.round(grade.before)+' → '+Math.round(grade.after)+'/100. ':s.mode==='understand'?'Pas encore d’évaluation fiable de ce coup. Voici les faits observables. ':'';
  const reason=played&&G.describe(fen,played);
  msg+=reason?[reason.lead,reason.extra,reason.risk].filter(Boolean).join(' '):'Observe la position et les pièces actives. '+plan;
 }else if(key==='threat'){
  msg=detail?.threats.length?detail.threats.join(' '):'Aucune menace immédiate de mat ou de capture majeure non recapturable détectée dans la position étudiée. Vérifie aussi les autres menaces.';
  if(!detail)msg='Pour connaître la menace adverse, calcule sa réponse après ton coup. '+plan;
  if(s.mode==='understand'&&detail){ciBoard.setChess(new Chess(detail.after));$('ciBoardTurn').textContent=new Chess(detail.after).turn()==='w'?'Trait aux blancs':'Trait aux noirs';$('ciPositionInfo').textContent='Position après '+C.frenchSan(detail.played)+' · flèches rouges : menaces immédiates détectées.';ciBoard.arrows(ciThreatArrows(detail.after));}
 }else if(key==='plan')msg=plan;
 else if(key==='trade'){
  const before=new Chess(fen),queens=new Set(before.board().flat().filter(p=>p?.type==='q').map(p=>p.color));
  const qcaps=before.moves({verbose:true}).filter(x=>x.piece==='q'&&x.captured==='q');
  msg=queens.size<2?'Les deux camps ne disposent pas chacun d’une dame dans cette position.':qcaps.length?'Un échange direct est envisageable ('+qcaps.map(x=>C.frenchSan(x.san)).join(', ')+'). Calcule la recapture, la sécurité du roi et la finale obtenue. Il n’est pas automatiquement favorable.':'Aucune capture directe de dame par une dame n’est légale au trait. Cherche les échanges possibles uniquement s’ils améliorent ta position.';
 }else if(key==='improve')msg=plan+' Entraîne-toi ensuite avec la leçon associée, puis reviens à la correction sans indice.';
 else if(key==='engine'){
  const ref=m&&G.describe(fen,best);
  msg=ref?'Coup de référence · '+ref.san+'. '+[ref.lead,ref.extra,ref.risk].filter(Boolean).join(' '):'Aucun coup de référence disponible dans cette position.';
 }
 if(s.mode==='understand'&&key==='engine'&&m)ciBoard.arrows([{from:m.from,to:m.to,color:'#27884e'},...(played&&played!==best?[{from:played.slice(0,2),to:played.slice(2,4),color:'#b93842'}]:[])]);
 if(s.mode==='practice'&&!s.done&&key==='engine'&&m&&fen===s.c.fen())ciBoard.arrows([{from:m.from,to:m.to,color:'#27884e'}]);
 msg=mentor?.practiceAnswer(s,key)||msg;
 $('ciAnswer').textContent=msg;ciSay(msg);
}
function ciOpenFromAnalysis(ctx,i){
 const p=ensureCoachCorrection(ctx,i);if(p)ciStart(p);
}
$('coachHomeOpen').onclick=()=>navigate('coach');
$('anaCoachOpen').onclick=()=>{
 if(mentor&&view==='ana'&&!ana.vs&&!ana.comparing&&!experiment)return mentor.focusAnalysis();
 if(ana.idx&&!ana.vs)ciUnderstand();else navigate('coach');
};
$('ciAnalysis').onclick=()=>navigate('ana');
$('ciUnderstand').onclick=()=>ciUnderstand();
// V4.6 — choix d'un plan puis application sur l'échiquier.
const ST=globalThis.CoachStrategy;
let strategy=null;
const stBoard=new Board($('stBoard'),{color:()=>strategy?.side,canMove:()=>view==='coach'&&strategy?.phase==='move'&&!strategy.lock,onMove:strategyMove});
// Le diagramme montre la position proposée, avec les pièces choisies dans les réglages.
function strategyDiagram(fen){
 const position=new Chess(fen);
 const squares=position.board().flat();
 if(position.turn()==='b')squares.reverse();
 return squares.map((piece,i)=>`<span class="${(i+Math.floor(i/8))%2?'dark':''}">${piece?pieceSVG(piece.color+piece.type):''}</span>`).join('');
}
function strategyPick(theme,previous){
 const level={beginner:1,intermediate:2,advanced:3}[ciLevel()];
 return C.strategyPick(ST.positions,S.strategy,theme,level,previous);
}
function strategySummary(){
 if($('stCard').hidden)return;
 const r=S.strategy||{},now=Date.now(),positions=ST.positions;
 const mastered=ps=>ps.filter(p=>r[p.id]?.box>=2).length;
 const reviews=ps=>ps.filter(p=>r[p.id]&&r[p.id].due<=now).length;
 $('stSummary').textContent=mastered(positions)+' / '+positions.length+' plans consolidés · '+reviews(positions)+' à revoir';
 const recommended=strategyPick('auto');
 $('stPlan').textContent=recommended.title;
 $('stPlanType').textContent=ST.themes[recommended.theme]+' · '+(recommended.fen.split(' ')[1]==='w'?'Trait aux blancs':'Trait aux noirs');
 $('stDiagram').innerHTML=strategyDiagram(recommended.fen);
 $('stStart').onclick=()=>strategyStart(recommended);
 $('stStats').innerHTML=Object.entries(ST.themes).map(([key,name])=>{
  const pool=positions.filter(p=>p.theme===key),done=mastered(pool),due=reviews(pool);
  return `<button type="button" class="theme-choice" data-st-theme="${key}">
    <span class="theme-top">${sectionIcon(key)}<span aria-hidden="true">→</span></span>
    <b>${esc(name)}</b>
    <small>${done} / ${pool.length}${due?' · '+due+' à revoir':' consolidés'}</small>
    <span class="bar" aria-hidden="true"><i style="width:${100*done/pool.length}%"></i></span>
   </button>`;
 }).join('');
}

function strategyClose(){strategy=null;$('stPractice').classList.add('hide');$('stOptions').classList.remove('hide');}
function strategyMsg(kind,msg){setFb('stFeedback',kind,esc(msg));ciSay(msg);}
function strategyRender(){
 mobile.soon();
 const s=strategy;if(!s)return;const p=s.p,step=Math.floor(s.ply/2),done=s.phase==='done',moving=s.phase==='move';
 $('stTitle').textContent=p.title;
 $('stTurn').textContent=(s.side==='w'?'Blancs':'Noirs')+' · '+ST.themes[p.theme]+' · '+['','Initiation','Intermédiaire','Avancé'][p.level]+(moving?' · Coup '+(step+1)+' / '+p.goals.length:'');
 whyPanel('st',G.series(p.fen,p.line.slice(0,s.ply),done?'exercise':'practice'),{side:s.side,compact:s.last?.color===s.side});
 stBoard.flip(s.side);stBoard.setChess(s.c,s.last,s.last?.color===s.side?(s.c.in_checkmate()?'mate':'solution'):null);
 $('stChoices').classList.toggle('hide',s.phase!=='quiz');
 $('stHint').classList.toggle('hide',!moving);$('stHint').disabled=!moving||s.lock;
 $('stNext').classList.toggle('hide',!done);$('stContinue').classList.toggle('hide',!done||s.c.game_over());
 if(s.phase==='quiz'){$('stPrompt').textContent=p.question;$('stChoices').innerHTML=p.choices.map((x,i)=>'<button class="btn sec" data-st-choice="'+i+'">'+esc(x)+'</button>').join('');}
 else if(done)$('stPrompt').textContent='Bilan du plan';
 else $('stPrompt').textContent=s.lock?'Réponse illustrative de l’adversaire…':p.level===1?p.goals[step]:'À toi : applique le plan ('+(step+1)+'/'+p.goals.length+').';
}
function strategyStart(p=null,theme='auto'){
 if(currentRoute!=='coach/strategy')go('coach/strategy');
 if(ci?.mode==='practice'&&!ci.done){if(!confirmChoice('Quitter la position du coach en cours ? Ta séance sauvegardée reste disponible.'))return;}
 ciExit();$('ciPractice').classList.add('hide');$('ciQueue').classList.add('hide');
 p=p||strategyPick(theme,strategy?.p.id);
 if(!p||!C.safeFen(Chess,p.fen)||!C.legalLine(Chess,p.fen,p.line,true))return toast('Aucune position disponible.');
 strategy={p,theme,c:new Chess(p.fen),side:p.fen.split(' ')[1],phase:'quiz',ply:0,assisted:false,errors:0,lock:false,last:null,hint:0};
 $('stOptions').classList.add('hide');$('stPractice').classList.remove('hide');$('stExplain').textContent='';
 strategyRender();strategyMsg('info','Observe la position et choisis le plan avant de jouer.');
 $('stTitle').setAttribute('tabindex','-1');
 $('stTitle').focus?.({preventScroll:true});
 $('stPractice').scrollIntoView?.({block:'start'});
}
function strategyAnswer(i){
 const s=strategy;if(!s||s.phase!=='quiz'||!Number.isInteger(i)||i<0||i>=s.p.choices.length)return;
 if(i!==s.p.correct){s.errors++;strategyMsg('bad','Regarde de nouveau les pièces et les pions concernés. Essaie une autre proposition.');return;}
 s.phase='move';$('stExplain').textContent=s.p.explain;strategyRender();strategyMsg('ok','Plan validé. Joue maintenant le premier coup.');
}
function strategyHint(){
 const s=strategy;if(!s||s.phase!=='move'||s.lock)return;
 s.assisted=true;s.hint++;
 const u=s.p.line[s.ply],m=new Chess(s.c.fen()).move(C.uciObj(u));if(!m)return;
 if(s.hint>=2)stBoard.arrows([{from:m.from,to:m.to}]);
 strategyMsg('info',s.hint===1?s.p.goals[Math.floor(s.ply/2)]:s.hint===2?'La flèche indique le coup de la variante.':'Solution de cette variante : '+m.san+'.');
}
async function strategyMove(move){
 const s=strategy;if(!s||s.phase!=='move'||s.lock||view!=='coach'||s.c.turn()!==s.side)return;
 const m=new Chess(s.c.fen()).move(move);if(!m)return;
 if(m.from+m.to+(m.promotion||'')!==s.p.line[s.ply]){s.errors++;strategyRender();stBoard.reject(move.to);strategyMsg('bad','Ce coup ne correspond pas au plan étudié. Il n’est pas forcément mauvais en partie réelle.');return;}
 s.last=s.c.move(move);const explanation=s.p.feedback[Math.floor(s.ply/2)];s.ply++;s.hint=0;
 $('stExplain').textContent=explanation;strategyMsg('ok',explanation);
 if(s.ply===s.p.line.length)return strategyFinish(s);
 s.lock=true;strategyRender();await sleep(300);
 if(strategy!==s||view!=='coach'||s.phase!=='move')return;
 const reply=s.c.move(C.uciObj(s.p.line[s.ply]));if(!reply){strategyClose();return toast('Suite indisponible.');}
 s.last=reply;s.ply++;s.lock=false;strategyRender();strategyMsg('info','L’adversaire joue '+C.frenchSan(reply.san)+' dans cet exemple. À toi de continuer.');
}
function strategyFinish(s){
 if(strategy!==s||s.phase!=='move')return;s.phase='done';s.lock=false;
 const clean=!s.assisted&&!s.errors,old=JSON.parse(JSON.stringify(S.strategy)),saved=C.recordStrategy(S,s.p.id,clean)&&saveDaily('strategy');
 if(!saved)S.strategy=old;
 strategyRender();strategySummary();
 $('stExplain').textContent=s.p.feedback.at(-1)+' '+s.p.takeaway;
 const rec=S.strategy[s.p.id];
 strategyMsg(clean?'ok':'info',(clean?'Plan réussi sans aide.':'Plan travaillé avec aide ou nouvelle tentative.')+' '+(saved?'Révision conseillée : '+new Date(rec.due).toLocaleString(globalThis.CoachLang?.locale||'fr-FR',{dateStyle:'short',timeStyle:'short'})+(rec.box>=2?' · Plan consolidé.':''):'Résultat non enregistré.'));
}
$('stStats').addEventListener('click',e=>{
 const button=e.target.closest('button[data-st-theme]');
 if(button)strategyStart(null,button.dataset.stTheme);
});
$('stNext').onclick=()=>strategyStart(null,strategy?.theme);
$('stReplay').onclick=()=>{if(strategy)strategyStart(strategy.p,strategy.theme);};
$('stClose').onclick=()=>{
 const previous=strategy?.theme;
 strategyClose();
 const button=$('stStats').querySelector('[data-st-theme="'+previous+'"]')||$('stStart');
 button.focus();
};
$('stHint').onclick=strategyHint;
$('stChoices').addEventListener('click',e=>{const b=e.target.closest('[data-st-choice]');if(b)strategyAnswer(Number(b.dataset.stChoice));});
$('stContinue').onclick=()=>{if(strategy?.phase!=='done'||strategy.c.game_over())return;if(ana.vs||reviewBusy)return toast('Termine d’abord l’entraînement ou la revue en cours.');if(!eng.ok)return toast('Stockfish doit être disponible.');const fen=strategy.c.fen(),side=strategy.side;go('ana');vsStart(fen,side,5,'guided');};
$('ciTrain').onclick=ciRunTraining;$('ciNext').onclick=()=>ci?.sessionKey?ciSessionResume():ciRunTraining();
$('ciSessionStart').onclick=ciSessionStart;$('ciSessionResume').onclick=ciSessionResume;$('ciSessionSkip').onclick=ciSessionSkip;$('ciSessionReset').onclick=ciSessionReset;
$('ciCorrect').onclick=()=>{ciQueueOpen=true;$('ciQueue').classList.remove('hide');ciQueueRender();$('ciQueue').scrollIntoView?.({block:'start'});};
$('ciFilter').onchange=ciQueueRender;
$('ciQueueList').addEventListener('click',e=>{const b=e.target.closest('[data-ci-row]');if(b){const r=ciRows[Number(b.dataset.ciRow)];if(r)ciStart(r.p);}});
$('ciProgressGo').onclick=()=>{navigate('coach/report');$('ciProfileDetails').open=true;$('ciProfile').scrollIntoView?.({block:'start'});};
$('ciImport').onclick=()=>{openPersonal();$('pzGen').click();};
$('ciDiagAnalyze').onclick=()=>{if(reviewBusy){toast('Une revue de partie est déjà en cours.');return;}coachRefreshDetails=true;openPersonal();$('pzGen').click();};
for(const id of ['ciDiagTopics','ciSkills'])$(id).addEventListener('click',e=>{const b=e.target.closest('[data-ci-focus]');if(b)ciFocusTheme(b.dataset.ciFocus);});
$('ciGuidedGame').onclick=()=>{go('ana');if(ana.vs){toast('Reprends ta partie d’entraînement en cours.');return;}if(reviewBusy){toast('Attends la fin de la revue.');return;}$('anaVs').click();if(!$('vsDifficulty')||!$('vsMode'))return;$('vsDifficulty').value=String({beginner:0,intermediate:5,advanced:10}[ciLevel()]);$('vsMode').value='guided';};
$('ciLevel').onchange=()=>{if(ciPref('coachLevel',$('ciLevel').value))ciEnter();};

$('ciHint').onclick=ciHint;
$('ciRetry').onclick=()=>{if(ci){const ses=ciSessionCurrent(),pending=ses?.items.find(x=>x.key===ci.sessionKey&&x.result===null);ciStart(ci.p,pending&&ses.started===ci.sessionStarted?{key:pending.key,started:ses.started}:null);}};
$('ciRelatedLesson').onclick=()=>{const l=ci&&A.lessons.find(x=>x.id===(ci.p.lessonId||CI_TOPICS[ci.topic]?.[0]));if(l){go('academy');acStart(l.id);}};
$('ciAskShow').onclick=()=>{
 $('ciDialog').classList.toggle('hide');
 const expanded=!$('ciDialog').classList.contains('hide');
 $('ciAskShow').setAttribute('aria-expanded',String(expanded));
 if(expanded)$('ciDialog').scrollIntoView?.({block:'nearest'});
};
$('ciQuestions').innerHTML=CI_QUESTIONS.map(([id,label])=>'<button class="btn sec sm" data-ci-q="'+id+'">'+esc(label)+'</button>').join('');
$('ciQuestions').addEventListener('click',e=>{const b=e.target.closest('[data-ci-q]');if(b)ciAsk(b.dataset.ciQ);});

if(globalThis.privateBackupRpc&&globalThis.ChessCoachBackup){
 privateBackup=globalThis.ChessCoachBackup({
  rpc:globalThis.privateBackupRpc,owner:()=>C.userKey(profile?.user),
  readLocal:()=>{
   if(!store.isCurrent())throw Error('profile');
   return C.asBackup(currentBundle());
  },
  notify:updateBackupPanel
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)privateBackup.flush();});
 window.addEventListener('pagehide',()=>privateBackup.stop());
}
// Le module facultatif reçoit les coups légaux et les bilans du profil actif.
// Les calculs passent par la file existante. Aucune deuxième instance de Stockfish.
globalThis.attachChessMentor = create => {
 delete globalThis.attachChessMentor;
 const api={
  Chess,C,G,level:ciLevel,speak:ciSay,reply:ciReply,quiet:ciSilence,diagram:openMoveGuide,personal:q=>labView?.personal(q),
  orientation:()=>anaBoard.orient,predict:predictionBoard,
  position(current){
   if(view!=='ana'||ana.vs||ana.comparing||experiment)return null;
   const board=current||anaChess();
   return {fen:board.fen(),position:vsPosition(),over:board.game_over(),idx:ana.idx,total:ana.mv.length,
    fromStart:ana.start===START,history:ana.mv.slice(0,ana.idx).map(m=>m.san),
    side:analysisSide(),busy:reviewBusy,review:ana.rev,engine:$('anaOn').checked};
  },
  context:i=>coachContext(i),history:vsPosition,
  reviewGame:()=>$(reviewBusy?'anaReviewStop':'anaReview').click(),
  opening:side=>ogProfile(side).routes,
  async search(fen,position,depth,candidate){
   if(view!=='ana'||ana.vs||ana.comparing||experiment||reviewBusy||!$('anaOn').checked)return null;
   const opt={depth,position,key:'mentor'};
   const live=eng.cur?.opt;
   if(live?.key==='ana'&&live.multipv===3&&!eng.cur.stale&&!eng.booting){
    live.deferred=true;opt.urgent=true;
   }
   if(candidate)opt.searchmoves=[candidate];
   return C.coachEngineLine(Chess,fen,await eng.run(fen,opt),depth,candidate);
  },
  cancel:()=>eng.cancel('mentor'),
  replay(ctx,i){
   if(view!=='ana'||ana.vs||reviewBusy||experiment||ana.comparing)return;
   const current=coachContext(i);
   if(current&&current.fen===ctx.fen&&current.move.san===ctx.move.san)ciOpenFromAnalysis(ctx,i);
  },
  inspect(i){
   if(view!=='ana'||ana.vs||reviewBusy||experiment||!ana.mv[i])return;
   ana.idx=i+1;anaRefresh();$('anaBoard').scrollIntoView?.({block:'center'});
  },
  practice:()=>view==='coach'&&currentRoute==='coach'?ci:null,
  ask:ciAsk,topic:ciPriority,
  stats(){
   const diagnostic=C.coachPersonalDiagnosis(S);
   const practice=C.coachPracticeProfile(S);
   const queue=C.coachPracticeQueue(S).filter(row=>row.status!=='later');
   return {diagnostic,practice,ready:queue.length,due:queue.filter(row=>row.status==='due').length};
  },
  train(topic){
   if(!Object.hasOwn(C.COACH_LABELS,topic))return;
   if(view!=='coach'||currentRoute!=='coach')navigate('coach');
   const session=ciSessionCurrent();
   if(session?.items.some(x=>x.result===null))return ciSessionResume();
   if(ci?.mode==='practice'&&!ci.done){$('ciPractice').scrollIntoView?.({block:'start'});return;}
   const pool=ciPool(),level={beginner:1,intermediate:2,advanced:3}[ciLevel()];
   const first=C.coachSessionPlan(S,pool,topic,topic,level,3)?.items[0];
   const p=first&&pool.find(x=>x.id===first.sourceId&&C.coachPracticeKey(C.coachPositionId(x))===first.key);
   if(p)return ciStart(p);
   const example=ciTrainingCatalog().filter(x=>x.topic===topic).sort((a,b)=>Math.abs(a.level-level)-Math.abs(b.level-level))[0];
   if(example)return ciStart(example);
   ciRunTraining();
  },
  session:ciSessionCurrent,week:()=>C.coachWeeklyPractice(S),
  startAnalysis:()=>{navigate('ana');}
 };
 mentor=create(api);
 if(view==='ana')mentor.onBoard();
 if(view==='coach'){mentor.onSession(ciSessionCurrent());mentor.onTraining(ci);}
};
/* Reprise locale. Ne pas sérialiser le moteur, le DOM ou les identifiants de connexion.
   On reconstruit les positions en rejouant les coups, y compris les roques et les promotions. */
const draftInt=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
const draftText=(s,max=1600)=>typeof s==='string'&&s.length<=max?s:'';
const draftMoves=c=>c?c.history({verbose:true}).map(deskUci):[];
function draftBoard(start,moves,limit=1500){
 if(!C.safeFen(Chess,start)||!Array.isArray(moves)||moves.length>limit)return null;
 const c=new Chess(start),history=[];
 for(const uci of moves){
  if(!C.validUci(uci))return null;
  const m=c.move(uciObj(uci));if(!m)return null;
  history.push(m);
 }
 return {c,history,last:history.at(-1)||null};
}
function gameDraft(){
 const v=ana.vs;
 if(!v&&(!ana.mv.length&&ana.start===START||ana.trainingId&&ana.idx===ana.mv.length))return null;
 const vs=v?{id:v.id,user:v.user,mode:v.mode,skill:v.skill,style:v.style}:null;
 return {vs,start:ana.start,moves:ana.mv.map(deskUci),idx:ana.idx,orientation:anaBoard.orient,
  gameId:ana.game?.id,trainingId:ana.trainingId};
}
function restoreGameDraft(raw){
 if(!raw||!draftInt(raw.idx,raw.moves?.length))return false;
 const board=draftBoard(raw.start,raw.moves);if(!board)return false;
 const mv=board.history.map(m=>({from:m.from,to:m.to,promotion:m.promotion,san:m.san}));
 let vs=null;
 if(raw.vs){
  const {id,user,skill,mode}=raw.vs;
  if(!/^training-[a-z0-9-]+$/.test(draftText(id,100))||!['w','b'].includes(user)||
    ![0,5,10,15,20].includes(skill)||!['guided','free'].includes(mode)||
    mv.length!==raw.idx||mv.length>=1500||C.trainingOutcome(board.c)||trainingList().some(g=>g.id===id))return false;
  vs={id,user,skill,mode,style:lab?.styleKey(raw.vs.style)||"classic",ticket:0,paused:true,advice:'Position retrouvée. Reprends la partie quand tu veux.'};
 }
 const same=g=>g&&g.m?.length===mv.length&&g.m.every((m,i)=>m===mv[i].san);
 const game=!vs&&raw.gameId&&games.find(g=>g.id===raw.gameId&&same(g));
 const training=!vs&&raw.trainingId&&trainingList().find(g=>g.id===raw.trainingId&&same(g));
 ana={start:raw.start,mv,idx:raw.idx,rev:null,game:game||null,trainingId:training?.id||null,vs,vsBusy:false};
 anaBoard.flip(raw.orientation==='b'?'b':'w');
 return true;
}
function courseDraft(){
 if(!ac||ac.finished)return null;
 if(ac.mode==='exam')return {mode:'exam',level:ac.level,round:S.academyExams[ac.level]?.attempts||0,
   step:ac.step,answers:ac.results.map(x=>x.input)};
 const id=ac.lesson.id;
 return {mode:ac.mode==='memory'?'memory':'lesson',id,indices:ac.indices,step:ac.step,review:!!ac.review,
  turn:S.lessonMemory?.[id]?.turn,score:ac.score,missed:ac.missed,wrong:ac.wrong,
  reflecting:!!ac.reflecting,observeMiss:!!ac.observeMiss,scheduled:!!ac.scheduled,independent:!!ac.independent,
  answered:!!ac.answered,hints:ac.hints,otherMate:!!ac.otherMate,replying:!!ac.replying,
  moves:draftMoves(ac.c),feedback:ac.feedback,kind:ac.feedbackKind,
  example:!!ac.example,compare:!!ac.compare,frame:ac.frame,note:$('acNote').open};
}
function examSnapshot(raw){
 const {level,step,answers}=raw;
 if(![1,2,3].includes(level)||!draftInt(step,9)||raw.round!==(S.academyExams[level]?.attempts||0)||
    !Array.isArray(answers)||![step,step+1].includes(answers.length))return null;
 const questions=A.examQuestions(level,raw.round),q=questions[step];
 if(questions.length!==10||!q)return null;
 const results=[];let c=q.kind==='board'?new Chess(q.task.fen):null,last=null;
 for(let i=0;i<answers.length;i++){
  const item=questions[i],input=answers[i],board=item.kind==='board'?new Chess(item.task.fen):null;
  const answer=examResponse(item,input,board);if(!answer)return null;
  if(i===step&&board){c=board;last=answer.move;}
  results.push(answer.result);
 }
 return {mode:'exam',level,step,answers,questions,results,c,last,score:results.filter(x=>x.ok).length,answered:answers.length>step,finished:false};
}
function courseSnapshot(raw){
 if(!raw)return null;
 if(raw.mode==='exam')return examSnapshot(raw);
 const lesson=A.lessons.find(l=>l.id===raw.id),memory=raw.mode==='memory';
 if(!lesson||!['lesson','memory'].includes(raw.mode))return null;
 const {step,indices,score,missed,wrong}=raw;
 if(memory&&(!S.lessonMemory?.[lesson.id]||S.lessonMemory[lesson.id].turn!==raw.turn))return null;
 const full=D.course(lesson,Chess);
 if(!Array.isArray(indices)||!indices.length||indices.length>full.length||
   !indices.every(i=>draftInt(i,full.length-1))||new Set(indices).size!==indices.length||
   !draftInt(step,indices.length-1)||!draftInt(score,step+1)||!Array.isArray(missed)||
   !missed.every(i=>indices.includes(i))||!Array.isArray(wrong)||wrong.length>10||!draftInt(raw.hints,12))return null;
 if(memory&&(indices.length!==1||indices[0]!==7)||!raw.review&&!memory&&indices.some((v,i)=>v!==i))return null;
 if(!memory&&!raw.review&&indices.length!==full.length)return null;
 const steps=memory?[D.memory(lesson,Chess,raw.turn)]:indices.map(i=>full[i]);
 const task=steps[step],quiz=raw.reflecting?lesson.observation:task.quiz;
 if(!task||raw.reflecting&&(step!==0||memory)||wrong.some(i=>!draftInt(i,quiz?.choices?.length-1)))return null;
 const earned=step+(raw.answered&&!raw.reflecting?1:0);
 if(score+missed.length!==earned||missed.some(i=>!indices.slice(0,earned).includes(i)))return null;
 const fen=task.fen||task.task?.fen||task.quiz?.fen;
 const state=fen?draftBoard(fen,raw.moves,100):{c:null,last:null};
 if(!state||!Array.isArray(raw.moves))return null;
 const seq=task.kind==='sequence';let ply=seq?raw.moves.length:0;
 if(quiz&&raw.moves.length)return null;
 if(seq&&!raw.reflecting){
  if(ply>task.line.length||(!raw.answered&&ply===task.line.length))return null;
  if(raw.moves.some((u,i)=>u!==task.line[i]&&!(raw.answered&&i===ply-1&&state.c.in_checkmate())))return null;
  if(!raw.answered&&ply%2===1){
   if(!raw.replying||!task.line[ply])return null;
   state.last=state.c.move(uciObj(task.line[ply++]));if(!state.last)return null;
  }
 }else if(!quiz&&(!raw.answered&&raw.moves.length||raw.answered&&
  (raw.moves.length!==1||!A.evaluate(Chess,task.task,raw.moves[0]))))return null;
 let frame=0,compare=false;
 if(raw.example){
  compare=!!(raw.compare&&lesson.study.comparison);
  const max=D.frames(Chess,compare?{...lesson.study,...lesson.study.comparison}:lesson.study).length;
  if(draftInt(raw.frame,max))frame=raw.frame;
 }
 $('acNote').open=!!raw.note;
 return {mode:memory?'memory':undefined,lesson,indices,steps,demoLine:lesson.study,review:!!raw.review,missed,step,score,
  finished:false,reflecting:!!raw.reflecting,scheduled:!!raw.scheduled,observeMiss:!!raw.observeMiss,
  independent:!!raw.independent,answered:!!raw.answered,hints:raw.hints,wrong,otherMate:!!raw.otherMate,
  c:state.c,last:state.last,ply,replying:false,grade:raw.answered&&state.last?(state.c.in_checkmate()?'mate':'solution'):null,
  feedback:raw.replying?'Réponse jouée. À toi de continuer.':draftText(raw.feedback),
  feedbackKind:['ok','bad','info'].includes(raw.kind)?raw.kind:'info',example:!!raw.example,compare,frame};
}
function examResponse(q,input,c){
 if(q.kind==='board'){
  if(!C.validUci(input)||!c)return null;
  const move=c.move(uciObj(input));if(!move)return null;
  const expected=q.task.goal==='mate'?'Tout mat légal en un coup':q.task.answers.map(x=>C.frenchSan(new Chess(q.task.fen).move(uciObj(x)).san)).join(' ou ');
  return {move,result:{input,title:q.title,prompt:q.task.prompt,played:C.frenchSan(move.san),expected,explanation:q.task.explanation,ok:A.evaluate(Chess,q.task,input)}};
 }
 const quiz=q.quiz;
 if(!draftInt(input,quiz.choices.length-1))return null;
 return {result:{input,title:q.title,prompt:quiz.prompt,played:quiz.choices[input],expected:quiz.choices[quiz.correct],explanation:quiz.explanation,ok:input===quiz.correct}};
}
function extraDraft(){
 if(view==='open'&&og&&!og.done&&!og.editing&&!og.extra&&og.prefix.length<og.plan.moves.length){
  return {route:'open',side:og.side,line:og.plan.moves,offset:og.plan.novelty?og.plan.offset:null,ply:og.prefix.length,helped:!!og.helped,learning:!!og.learning,revealed:!!og.revealed};
 }
 if(view==='end'&&eg.d&&!eg.over){
  return {route:'end',id:eg.d.id,mode:eg.mode,moves:draftMoves(eg.c),assisted:!!eg.assisted,
   exam:efExam?{level:efExam.level,index:efExam.index,score:efExam.score}:null,
   quiz:!!eg.quizActive,index:eg.quizIndex,choice:eg.quizAnswered?eg.choice:null};
 }
 if(currentRoute==='coach/strategy'&&strategy&&strategy.phase!=='done'){
  const {p,theme,phase,ply,errors,hint,assisted}=strategy;
  return {route:'coach/strategy',id:p.id,phase,ply,errors,hint,assisted,theme};
 }
 if(view==='puz'&&pz.p&&(!pz.done||tcSession&&tcSession.results.length<tcSession.total)){
  const p=pz.p;
  let session=null;
  if(tcSession&&p.tactical){
   const {mode,timed,total,target,seen,results,deadline,unsaved}=tcSession;
   session={mode,timed,total,target,seen,results,deadline,unsaved,seconds:tcSession.seconds,between:pz.done};
  }
  return {route:'puz',session,src:p.key.startsWith('m')?'mine':pz.src,mode:pzMode,theme:pz.th,phase:pz.minePhase,filter:pz.mineMode,
   key:p.key,start:p.fen0||p.fen,pre:p.pre,moves:p.moves,replay:!!p.replay,
   ply:pz.ply,failed:!!pz.failed,hint:pz.hint||0,elapsed:Math.max(0,Date.now()-pz.t0)};
 }
 if(currentRoute==='coach'&&ci?.mode==='practice'&&!ci.done){
  const moves=draftMoves(ci.c);
  if(moves.length%2&&ci.ref?.pv?.[0]===moves.at(-1)&&ci.ref.pv[1])moves.push(ci.ref.pv[1]);
  return {route:'coach',key:C.coachPracticeKey(C.coachPositionId(ci.p)),started:ci.sessionStarted,
   id:ci.p.id,moves,assisted:ci.assisted,hints:ci.hint,fallback:ci.fallback};
 }
 return null;
}
function restoreOpening(raw){
 const {side,line,ply}=raw;
 if(!['w','b'].includes(side)||!Array.isArray(line)||line.length>100||!draftInt(ply,line.length-1))return false;
 const profile=ogProfile(side),source=profile.routes.find(r=>line.every((m,i)=>r.moves[i]===m));
 const novelty=Number.isInteger(raw.offset)&&raw.offset>=1&&raw.offset<=16&&raw.offset<=ply&&line.length>raw.offset&&line.length<=raw.offset+5&&
  (raw.offset%2===0?'w':'b')===side&&(line.length-raw.offset)%2===1&&C.legalLine(Chess,C.START,line);
 if(!source&&!novelty)return false;
 const key=C.guidedKey(side,line),record=S.openingDepth.records[key];
 const plan={key,moves:line,side,theory:source?.theory||0,personal:source?.personal,novelty,offset:novelty?raw.offset:undefined,actual:Math.ceil(line.length/2),record,due:record?.due<=Date.now()};
 const c=new Chess();let last=null;
 for(const san of line.slice(0,ply)){last=c.move(san);if(!last)return false;}
 ogStart(side,plan,!raw.learning,{c,last,ply,helped:!!raw.helped,learning:!!raw.learning,revealed:!!raw.revealed});
 return true;
}
function restoreFinal(raw){
 const mode=raw.mode;if(!['exam','lesson','legacy'].includes(mode))return false;
 let exam=null,d;
 if(mode==='exam'){
  const {level,index,score}=raw.exam||{};
  if(![1,2,3].includes(level)||!draftInt(index,3)||!draftInt(score,index))return false;
  const items=C.finalExamPlan(EF.lessons,level);
  d=items[index];exam={level,index,score,items};
 }else d=(mode==='lesson'?EF.lessons:EG).find(item=>item.id===raw.id);
 if(!d||d.id!==raw.id)return false;
 const b=draftBoard(d.fen,raw.moves,600);
 if(!b||C.trainingOutcome(b.c)||raw.quiz&&(mode!=='lesson'||raw.moves.length||!draftInt(raw.index,d.quiz.length-1)))return false;
 efExam=exam;egStart(d.id,mode,d);
 eg.assisted=!!raw.assisted;eg.c=b.c;eg.quizActive=!!raw.quiz;
 eg.um=Math.ceil(raw.moves.length/2);eg.hist=Array.from({length:eg.um},(_,i)=>i*2);
 if(eg.quizActive){
  eg.quizIndex=raw.index;efQuizRender();
  if(raw.choice!=null)efAnswer(raw.choice);
 }else{
  egBoard.setChess(eg.c,b.last,null,true);egPrompt();finalIdeas();
 }
 egControls();
 if(eg.c.turn()!==eg.user)egEngineReply(eg);
 return true;
}
function restoreStrategy(raw){
 const p=ST.positions.find(item=>item.id===raw.id);
 if(!p||!['quiz','move'].includes(raw.phase)||!draftInt(raw.ply,p.line.length-1))return false;
 const ply=raw.ply+raw.ply%2;
 const b=draftBoard(p.fen,p.line.slice(0,ply));if(!b||ply>=p.line.length)return false;
 strategyStart(p,raw.theme==='auto'?'auto':p.theme);
 if(strategy?.p!==p)return false;
 Object.assign(strategy,{phase:raw.phase,assisted:!!raw.assisted,errors:draftInt(raw.errors,10000)?raw.errors:0,ply,c:b.c,last:b.last});
 if(raw.phase==='move'){
  $('stExplain').textContent=p.explain;strategyRender();
  if(draftInt(raw.hint,3)&&raw.hint){strategy.hint=raw.hint-1;strategyHint();}
  else strategyMsg('info','Plan retrouvé. À toi de continuer.');
 }
 return true;
}
function tacticalSnapshot(s,key){
 if(!s||!['mix','combo','review'].includes(s.mode)||!draftInt(s.total,5)||!s.total||
    !draftInt(s.target,3000)||s.target<600||!Array.isArray(s.results)||s.results.length>=s.total||
    s.results.some(r=>!['clean','assisted','skip','timeout'].includes(r))||!Array.isArray(s.seen)||
    s.seen.length!==s.results.length+(s.between?0:1)||s.seen.at(-1)!==key||
    s.seen.some(k=>!draftText(k,4100))||new Set(s.seen).size!==s.seen.length)return null;
 return {mode:s.mode,timed:!!s.timed,seconds:[10,20,45,90].includes(s.seconds)?s.seconds:90,total:s.total,target:s.target,seen:s.seen,results:s.results,
  deadline:s.timed&&!s.between?Math.min(Date.now()+90000,Number(s.deadline)||Date.now()):0,unsaved:!!s.unsaved};
}
function activateTactics(session,between){
 tcSession=session;$('tcMenu').open=true;$('tcMode').value=session.mode;$('tcTimed').checked=session.timed;
 $('pzNext').textContent=between?'Suivant':'Passer';
 loadPuzzleDb().then(()=>{
  if(session!==tcSession)return;
  session.pool=tcPool();
  if(between)tcNext();
 });
 if(!between&&session.timed)tcTick(session,pz);
}
function restorePuzzle(raw){
 const {key,src,mode,start,pre,moves}=raw;
 const session=tacticalSnapshot(raw.session,key);
 if(raw.session&&!session)return false;
 if(session&&raw.session.between){activateTactics(session,true);return true;}
 if(typeof key!=='string'||!['base','mine'].includes(src)||!['ranked','practice','exam'].includes(mode)||
    !Array.isArray(moves)||!moves.length||moves.length>100||!draftInt(raw.ply,moves.length-1)||!C.safeFen(Chess,start))return false;
 const mine=src==='mine'&&S.mine.find(p=>p.fen===start&&('m'+p.id===key||p.id===key));
 if(src==='mine'&&!mine||src==='base'&&!/^[Lb]\d+$/.test(key))return false;
 const first=new Chess(start);let last=null;
 if(pre){if(!C.validUci(pre)||!(last=first.move(uciObj(pre))))return false;}
 if(!C.legalLine(Chess,first.fen(),moves,true))return false;
 const solver=first.turn(),ply=raw.ply+raw.ply%2;
 if(ply>=moves.length)return false;
 for(const u of moves.slice(0,ply)){last=first.move(uciObj(u));if(!last)return false;}
 if(first.game_over())return false;
 const master=key[0]==='b'?PUZ[Number(key.slice(1))]:null;
 const p={...(mine||{}),key,moves,replay:!!raw.replay,tactical:!!session,
   ...(pre?{fen0:start,pre}:{fen:start}),rating:mine?.rating||master?.[2]||'—',src:mine?.src||master?.[3]||'Lichess',th:mine?.th||[]};
 const th=THEMES.some(x=>x[0]===raw.theme)?raw.theme:'all';
 pzRequest++;pzMode=mode;
 pz={src,th,minePhase:draftText(raw.phase,30)||'all',mineMode:draftText(raw.filter,30)||'ready',mineLast:null,
  p,c:first,ply,solver,hint:draftInt(raw.hint,12)?raw.hint:0,done:false,failed:!!raw.failed,
  mode:p.replay||session?'practice':mode,lock:false,t0:Date.now()-(draftInt(raw.elapsed,86400000)?raw.elapsed:0)};
 pzBoard.flip(solver);pzBoard.setChess(first,last,null,true);
 $('pzRating').textContent=p.rating;$('pzSrc').textContent='Source · '+p.src;
 setFb('pzFb','info',(solver==='w'?'Aux Blancs':'Aux Noirs')+' de jouer · position retrouvée.');
 if(session)activateTactics(session,false);
 if(key[0]==='L')loadPuzzleDb().then(()=>{
  const i=Number(key.slice(1));
  if(pz.p!==p||!LDB[i]||LDB[i][0]!==start)return;
  const db=ldbObj(i);p.rating=db.rating;p.th=db.th;p.src=db.src;$('pzRating').textContent=p.rating;
 });
 return true;
}
function restoreCoach(raw){
 const p=ciPool().find(x=>x.id===raw.id&&C.coachPracticeKey(C.coachPositionId(x))===raw.key);
 if(!p)return false;
 const live=ciSessionCurrent();
 if(raw.started&&(live?.started!==raw.started||live.items.find(x=>x.result===null)?.key!==raw.key))return false;
 const b=draftBoard(p.fen,raw.moves,5);
 if(!b||raw.moves.length%2||b.c.game_over()||raw.moves.length>=2*(p.coachEvidence?3:Math.min(3,Math.ceil(p.moves.length/2))))return false;
 ciStart(p,raw.started?{key:raw.key,started:raw.started}:null,{...b,assisted:!!raw.assisted,
  hints:draftInt(raw.hints,4)?raw.hints:0,fallback:ciStoredLine(b.c.fen(),raw.fallback)||p.moves.slice(raw.moves.length,5)});
 return true;
}
function createResumeController(){
 const owner=globalThis.chessCoachLocalId;
 const scoped=user=>'cc_resume_v1:'+JSON.stringify([owner,C.userKey(user)]);
 const max=160000;
 let key=null,stamp=null,focus='',pending=null,ready=false,stopped=false,waiting=false;
 const labels={open:'Ouverture guidée',puz:'Problème tactique',end:'Finale en cours',coach:'Séance du coach','coach/strategy':'Plan stratégique'};
 function warn(message){$('mobileNotice').textContent=message;$('mobileNotice').classList.remove('hide');}
 function read(){
  if(!profile||!owner)return;
  key=scoped(profile.user);
  try{
   stamp=local.getItem(key);ready=true;
   if(!stamp)return;
   if(stamp.length>max)throw Error();
   const data=JSON.parse(stamp);if(data?.v!==1)throw Error();
   let skipped=false;
   if(data.game)try{if(!restoreGameDraft(data.game))skipped=true;}catch{skipped=true;}
   if(data.course)try{ac=courseSnapshot(data.course);if(!ac)skipped=true;}catch{skipped=true;}
   if(data.extra&&Object.hasOwn(labels,data.extra.route))pending=data.extra;
   focus=routes.has(data.focus)?data.focus:'';
   if(skipped)warn('Une position enregistrée n’a pas pu être rouverte. Tes résultats restent disponibles.');
  }catch{warn('La reprise est indisponible sur cet appareil. Tes résultats sont conservés séparément.');}
 }
 function write(){
  if(!ready||stopped||!profile||key!==scoped(profile.user))return;
  try{
   const game=gameDraft(),course=courseDraft(),extra=extraDraft()||pending;
   if(view==='ana'&&game||view==='academy'&&course||extra&&currentRoute===extra.route)focus=currentRoute;
   const content=game||course||extra?JSON.stringify({v:1,game,course,extra,focus}):null;
   if(content===stamp)return;
   if(content?.length>max)throw Error();
   if(local.getItem(key)!==stamp||!store.isCurrent()){
    stopped=true;warn('Une autre fenêtre a modifié la progression. Recharge cette page pour reprendre la dernière position.');return;
   }
   if(content)local.setItem(key,content);else local.removeItem(key);
   stamp=content;
  }catch{warn('Impossible d’enregistrer la reprise. Vérifie l’espace disponible avant de fermer cette page.');}
 }
 function soon(){
  if(!ready||stopped||waiting)return;
  waiting=true;
  Promise.resolve().then(()=>{waiting=false;write();});
 }
 function changePlayer(before){
  if(!owner||!profile||stopped)return;
  const next=scoped(profile.user);
  if(next===key)return;
  try{
   const old=key;key=next;stamp=local.getItem(key);
   if(stamp){stopped=true;warn('Recharge le profil pour retrouver son activité en cours.');return;}
   ready=true;write();
   if(old&&!before?.user&&stamp)local.removeItem(old);
  }catch{warn('Le programme est enregistré, mais la reprise locale est indisponible.');}
 }
 function resumeExtra(route){
  if(!pending||pending.route!==route)return false;
  const data=pending;pending=null;
  try{
   const ok=({open:restoreOpening,puz:restorePuzzle,end:restoreFinal,coach:restoreCoach,'coach/strategy':restoreStrategy})[route](data);
   if(ok)return true;
  }catch{}
  warn('Cette position n’est plus disponible. Choisis un autre exercice pour continuer.');
  return false;
 }
 function suggested(){
  if(pending){
   const route=pending.route;
   return {icon:route,title:labels[route],detail:pending.session?.timed?'Le chronomètre continue pendant ton absence.':'Position enregistrée sur cet appareil',run:()=>navigate(route)};
  }
  if(!ana.vs&&(ana.mv.length||ana.start!==START)&&!ana.trainingId)
   return {icon:'ana',title:'Analyse en cours',detail:ana.mv.length?'Position '+ana.idx+' sur '+ana.mv.length:'Position libre',run:()=>navigate('ana')};
  return null;
 }
 function render(){
  const item=suggested();
  const match=ana.vs?{title:'Partie contre Stockfish',detail:(ana.vs.user==='w'?'Blancs':'Noirs')+' · '+VS_LEVELS[ana.vs.skill]+' · coup '+(1+Math.floor(ana.idx/2)),run:playOrResume}:null;
  const current=focus==='academy'&&ac&&!ac.finished?null:focus==='ana'?match||item:item||match;
  const button=$('homeResume');
  button.classList.toggle('hide',!current);
  button.onclick=current?.run||null;
  if(current){$('resumeTitle').textContent=current.title;$('resumeDetail').textContent=current.detail;}
 }
 function halt(){stopped=true;}
 function forget(user){
  try{local.removeItem(scoped(user));}catch{}
 }
 return {read,write,soon,changePlayer,resumeExtra,suggested,render,halt,forget};
}
const mobile=createResumeController();
addEventListener('pagehide',mobile.write);
document.addEventListener('visibilitychange',()=>{if(document.hidden)mobile.write();});
document.addEventListener('click',mobile.soon);
document.addEventListener('change',mobile.soon);

// La lecture avance uniquement le curseur d'analyse. L'entraînement libre
// reste silencieux et les questions du prof ne révèlent pas les solutions.
if(globalThis.ChessVoice)narrator=globalThis.ChessVoice.mount(globalThis,{
 $,G,settings:()=>PREF,level:ciLevel,save:ciPref,view:()=>view,session:()=>ana,
 current:()=>coachContext(ana.idx-1),moveTo:i=>{ana.idx=i;anaRefresh();},
 blocked:()=>reviewBusy||!!experiment||!!studyDesk||document.hidden,
 intro:()=>{
  const source=id=>globalThis.CoachLang?.sourceText?.($(id))??$(id).textContent;
  if(currentRoute==='coach/prof')return !$('profIntro').hidden?[source('profTitle'),source('profReason')].join('. '):source('profQuestion');
  if(currentRoute==='coach/report')return [source('ciDiagPriority'),source('ciDiagEvidence')].join('. ');
  if(currentRoute==='coach/strategy')return source('stPrompt')||'Choisis un exercice de stratégie pour commencer.';
  if(currentRoute==='coach/lab')return 'Pose-moi une question et je pourrai te lire mon conseil.';
  return source('ciRecommendation')||'Choisis une position et je t’expliquerai le coup.';
 },toast
});
globalThis.CoachDialogue?.attach($('profVoiceQuestion'),q=>{
 const words=globalThis.CoachLang?.question(q)||q;
 const b=$(/indice|aide|montr|plus simple|help|hint/i.test(words)?'profHint':'profExplain');
 if(!b.hidden&&!b.disabled)b.click();
 const caption=$('profFeedback');
 const text=globalThis.CoachLang.sourceText(caption)||globalThis.CoachLang.sourceText($('profQuestion'));
 ciReply(text);
},ciSilence);
// Le cours particulier garde son propre état. Une séance classique, un cours
// de l'Académie ou une partie en pause restent à leur place.
if(globalThis.createProfessor&&globalThis.createProfessorView){
 professor=globalThis.createProfessorView({
  $,C,D,A,G,Chess,eng,esc,get:()=>S,routeNow:()=>currentRoute,go:navigate,
  grades:gradeData,games:myGames,grading:()=>grading,
  makeBoard:(el,o)=>new Board(el,o),diagram:strategyDiagram,
  level:()=>({beginner:1,intermediate:2,advanced:3})[ciLevel()],priority:ciPriority,
  say:ciSay,silence:ciSilence,desk:()=>openDesk('prof'),toast,save,finish:()=>saveDaily('coach')
 });
 $('acProf').onclick=()=>{if(ac?.lesson&&ac.mode!=='exam'&&!ac.finished)professor.teach(ac.lesson.id);};
}
// Passer uniquement les données du profil courant aux modules d'entraînement.
if(lab&&globalThis.createTrainingView){
 const stopReview=()=>{
  if(ana.vs||reviewBusy){toast('Termine la partie ou la revue en cours avant de changer de position.');return true;}
  return false;
 };
 const context=()=>({games:myGames(),user:userName(),state:S,profile,cadence:ratings().main||'rapid',elo:mainElo()});
 labView=globalThis.createTrainingView({
  $,C,Chess,G,eng,esc,get:context,category:tcCat,showGen,closeGen,toast,go:navigate,
  fetch:ccGet,parse:parsePGN,edit:openCoachGoals,opening:ogProfile,own:()=>ogSide,say:ciSay,reply:ciReply,quiet:ciSilence,
  lesson:(q,previous)=>professor?.question(q,previous),
  importGames(){closeGen();openOnb(2);},
  play(){navigate('ana');if(!ana.vs)$('anaVs').click();else toast('Tu as une partie en cours.');},
  analyze(batch){
   if(!eng.ok||reviewBusy)return toast('Attends que le moteur soit disponible.');
   if(!batch.length)return;
   closeGen();comparisonBatch=batch;
   try{$('ciDiagAnalyze').onclick();}finally{comparisonBatch=null;}
  },
  sprint(seconds){
   if(tcSession){closeGen();navigate('puz');return toast('Termine ou arrête la série en cours.');}
   closeGen();navigate('puz');return tcStart('mix',true,seconds);
  },
  position(g,i,q){
   if(stopReview()||!games.includes(g))return;
   closeGen();navigate('ana');anaLoadGame(g);ana.idx=i;anaRefresh();
   if(q){openDesk('ana');if(studyDesk){$('deskText').value=q;deskAsk(studyDesk,'text',q);}}
  },
  guide(side,moves,offset,recall){
   closeGen();navigate('open');
   const plan=moves?{key:C.guidedKey(side,moves),moves,side,theory:offset,actual:Math.ceil(moves.length/2),novelty:true,offset}:null;
   ogStart(side,plan,recall);ogReturnToBoard();
  },
  spar(prefix,own){
   if(stopReview())return;
   if(!eng.ok)return toast('Attends le chargement du moteur.');
   const c=new Chess();for(const m of prefix)if(!c.move(m))return toast('Suite incomplète.');
   if(c.game_over()||c.turn()!==own)return toast('Cette position ne permet pas de continuer.');
   closeGen();navigate('ana');vsStart(c.fen(),own,lab.skillFor(mainElo()),'guided','auto');
  }
 });
}
globalThis.CoachClub?.mount({$,local,owner:globalThis.chessCoachLocalId||'device',profile:()=>C.userKey(profile?.user),showGen,Chess,lessons:A.lessons});
if(globalThis.CoachLichess){
 lichessLink=globalThis.CoachLichess.mount({$,local,user:()=>C.userKey(profile?.user),uid:globalThis.chessCoachLocalId||'device',games:()=>games,
  commit:list=>{try{addGames(list);}catch(e){throw Object.assign(e,{storage:true});}},
  parse:parsePGN,showGen,refresh:()=>{renderSyncStatus();if(view==='home'||view==='progress')renderHome();if(currentRoute==='coach/report')ciDiagnosisRender();}
 });
}
if(globalThis.createFriendArena){
 arenaView=globalThis.createFriendArena({$,esc,showGen,closeGen,Chess,C,toast,makeBoard(el,opts){
  const board=new Board(el,opts);allBoards.delete(board);return board;
 }});
}

// L’application est chargée par la porte de connexion après validation de la session.
// Un retour sur une page conservée en mémoire déclenche déjà un rechargement dans auth-gate.
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkRecentGames();});
addEventListener('online',checkRecentGames);
addEventListener('pagehide',()=>syncJob?.controller.abort());
function start(snap) {
  mergeMyRep();migrateTrophies();if(C.advanceAchievements(S).events.length)saveAchievements(false);
  mobile.read();
  const v = (snap && snap.view) || location.hash.slice(1);
  go(routes.has(v) ? v : 'home',true);
  if (!profile) openOnb(1);
  else checkRecentGames();
}
window.claude?.hot?.snapshot?.(() => ({ view: currentRoute }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
eng.ready.then(() => { if (view === 'ana') anaRefresh(); });
}
