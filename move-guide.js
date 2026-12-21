/* Explications locales. Toutes les positions sont rejouées sur un échiquier isolé.
   Les motifs décrivent des effets observables. Seul le moteur évalue les coups. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else root.CoachMoveGuide=factory;
})(typeof globalThis!=='undefined'?globalThis:this,function(Chess,C,D){
'use strict';
const names={k:'roi',q:'dame',r:'tour',n:'cavalier',b:'fou',p:'pion'};
const files='abcdefgh',center=['d4','e4','d5','e5'];
const squares=[...files].flatMap(f=>Array.from({length:8},(_,i)=>f+(i+1)));
const value={k:100,q:9,r:5,b:3,n:3,p:1};
const side=c=>c==='w'?'les Blancs':'les Noirs';
const up=s=>s[0].toUpperCase()+s.slice(1);
const piece=t=>(t==='q'||t==='r'?'la ':'le ')+names[t];
const at=(c,sq)=>piece(c.get(sq).type)+' en '+sq;
const join=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a.at(-1);
const delta=(a,b)=>[files.indexOf(b[0])-files.indexOf(a[0]),+b[1]-a[1]];
const distance=(a,b)=>Math.max(...delta(a,b).map(Math.abs));
const code=m=>m.from+m.to+(m.promotion||'');
const posKey=fen=>fen.split(' ').slice(0,4).join(' ');
const arrow=(from,to,kind='focus')=>({from,to,kind});
const readMove=(c,raw)=>{
 if(!raw)return null;
 const u=typeof raw==='string'?raw:code(raw);
 if(!C.validUci(u))return typeof raw==='string'&&raw.length<=10?c.move(raw):null;
 const m=c.move(C.uciObj(u));
 if(m&&code(m)!==u){c.undo();return null;}
 return m;
};

// Les coups commentés à la main ne s'appliquent qu'à la position exacte,
// y compris les droits de roque, le trait et la prise en passant.
const study=[
 ['e4','Le pion occupe la case centrale e4 et contrôle d5. Il ouvre aussi la diagonale du fou f1.','Le fou peut maintenant sortir en c4. Depuis cette case, il viserait le pion f7.','e4d5 f1c4'],
 ['d4','Le pion d4 contrôle e5 et libère la diagonale du fou c1.','La dame d1 soutient déjà le pion d4 le long de la colonne d.','d4e5 d1d4'],
 ['c4','Le pion c4 contrôle d5 depuis le côté.','Le pion d peut encore avancer. Si les Noirs occupent d5, le pion c4 peut contester cette case.','c4d5'],
 ['Nf3','Le cavalier sort en f3 et contrôle les deux cases centrales d4 et e5.','La case g1 est libre. Il reste à sortir le fou f1 pour dégager le chemin du petit roque.','f3d4 f3e5'],
 ['e4 e5','Le pion e5 contrôle d4 et ouvre la diagonale du fou f8.','Le pion e5 manque encore de défense. Une attaque par le cavalier f3 demandera une réponse.','e5d4 f8c5'],
 ['e4 e5 Nf3','Le cavalier attaque le pion e5 et libère la case g1 pour le petit roque.','Le cavalier contrôle aussi d4. Si les Noirs défendent e5, les Blancs auront déjà développé une pièce.','f3e5 f3d4'],
 ['e4 e5 Nf3 Nc6','Le cavalier c6 défend e5 contre le cavalier f3.','Si les Blancs prennent le pion, le cavalier c6 peut reprendre en e5. Il contrôle aussi d4.','c6e5 c6d4'],
 ['e4 e5 Nf3 Nc6 Bc4','Le fou vise le pion f7, que seul le roi défend, et dégage le petit roque.','Regarde la diagonale c4–d5–e6–f7. Une pièce interposée en d5 ou en e6 couperait cette pression.','c4f7'],
 ['e4 e5 Nf3 Nc6 Bc4 Bc5','Le fou noir vise f2 et contrôle d4, une case où les Blancs aimeraient pousser leur pion.','Le cavalier g8 doit encore sortir pour dégager le petit roque noir.','c5f2 c5d4'],
 ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3','Le pion c3 soutient la poussée d4. Il pourra reprendre en d4 si le pion e5 capture.','Le cavalier b1 perd sa case naturelle c3. Le gain de contrôle sur d4 a donc un coût.','c3d4'],
 ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6','Le cavalier attaque le pion e4. Les Blancs doivent tenir compte de cette menace avant de pousser d4.','Le chemin entre le roi e8 et la tour h8 est maintenant libre.','f6e4'],
 ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3','Le pion d3 protège e4, attaqué par le cavalier f6.','Il ouvre aussi la diagonale du fou c1. Le pion c3 reste prêt à soutenir d4 plus tard.','d3e4 c1g5'],
 ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4','Le pion d4 attaque à la fois le fou c5 et le pion e5.','Si le pion e5 prend en d4, le pion c3 est prêt à reprendre.','d4c5 d4e5'],
 ['e4 e5 Nf3 Nc6 Bc4 Bc5 d3','Le pion d3 défend e4 et permet au fou c1 de sortir.','Le pion blanc e4 garde le contrôle de d5.','d3e4 c1g5'],
 ['e4 e5 Nf3 Nc6 Bc4 Bc5 b4','Le pion b4 attaque le fou c5. Les Blancs proposent un pion pour gagner du temps au centre.','Si le fou prend en b4, le pion c pourra avancer en c3 en attaquant de nouveau le fou.','b4c5'],
 ['e4 e5 Nf3 Nc6 Bc4 Nf6','Le cavalier f6 attaque le pion e4 et participe au contrôle de d5.','Le pion f7 reste dans la ligne de mire du fou blanc c4.','f6e4 c4f7'],
 ['e4 e5 Nf3 Nc6 Bc4 Nf6 d3','Le pion d3 défend e4 contre le cavalier f6. Le fou c1 peut maintenant sortir.','Si le cavalier prend en e4, le pion d3 pourra le reprendre.','d3e4 c1g5'],
 ['e4 e5 Nf3 Nc6 Bb5','Le fou b5 attaque le cavalier c6, qui défend le pion e5.','Avant de prendre en c6, vérifie quelle pièce ou quel pion pourra reprendre.','b5c6 c6e5'],
 ['e4 e5 Nf3 Nc6 Bc4 Be7','Le fou quitte f8 pour faciliter le roque. Il laisse d4 aux Blancs pour le moment.','Le cavalier g8 doit encore quitter sa case de départ.','e7d6'],
 ['e4 e5 Nf3 d6','Le pion d6 défend e5. En contrepartie, il limite la diagonale du fou f8.','Le fou c8 peut maintenant se développer.','d6e5 c8g4'],
 ['e4 e5 Nf3 Nf6','Le cavalier f6 attaque à son tour e4. Les deux pions centraux sont visés.','Le cavalier blanc f3 attaque e5 tandis que le cavalier noir f6 attaque e4.','f6e4 f3e5'],
 ['e4 c5','Le pion c5 contrôle d4 depuis le côté. Il pourra échanger un pion de l’aile contre un pion du centre.','Le pion e4 reste en place. La lutte porte maintenant sur la case d4.','c5d4'],
 ['e4 c5 c3','Le pion c3 prépare d4. Si le pion noir c5 prend en d4, le pion c3 pourra reprendre.','Les Blancs veulent garder deux pions au centre. En échange, le cavalier b1 ne peut plus sortir en c3.','c3d4 c5d4'],
 ['e4 c5 c3 d5','Le pion d5 attaque e4 avant que les Blancs aient installé leurs deux pions au centre.','Le pion c3 empêche le cavalier b1 de sortir en c3 pour attaquer une dame qui reprendrait en d5.','d5e4'],
 ['e4 c5 c3 Nf6','Le cavalier f6 attaque le pion e4. La poussée d4 demanderait de recalculer la défense de ce pion.','Le pion c3 occupe la case que le cavalier b1 utilise habituellement pour protéger e4.','f6e4'],
 ['e4 c5 c3 Nf6 e5','Le pion échappe à la prise et attaque le cavalier f6.','Le cavalier doit tenir compte de cette attaque pendant que les Blancs préparent d4.','e5f6 c3d4'],
 ['e4 c5 Nf3','Le cavalier f3 soutient d4 et pourra y reprendre si le pion c5 capture.','Il contrôle aussi e5 et libère g1 pour le petit roque.','f3d4 f3e5'],
 ['e4 c5 Nf3 d6','Le pion d6 contrôle e5 et libère la diagonale du fou c8.','Une poussée blanche en e5 peut maintenant être contestée par ce pion.','d6e5 c8g4'],
 ['e4 c5 Nf3 d6 d4','Le pion d4 attaque c5 et ouvre la diagonale du fou c1.','Après une prise du pion c5 en d4, le cavalier f3 peut reprendre au centre.','d4c5 f3d4'],
 ['e4 c5 Nf3 d6 d4 cxd4','Les Noirs échangent leur pion c contre le pion central d et libèrent leur colonne c.','Le cavalier blanc f3 peut reprendre en d4.','f3d4'],
 ['e4 c5 Nf3 d6 d4 cxd4 Nxd4','Le cavalier reprend le pion et s’installe au centre. Il vise c6 et e6.','La dame d1 soutient ce cavalier sur la colonne d.','d4c6 d1d4'],
 ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6','Le pion a6 empêche les pièces blanches de s’installer tranquillement en b5.','Il soutient aussi une future avancée du pion b7 en b5.','a6b5'],
 ['e4 e6','Le pion e6 prépare d5 en protégeant cette case. Il réduit aussi la liberté du fou c8.','Si le pion blanc e4 prend en d5 après cette poussée, le pion e6 pourra reprendre.','e6d5'],
 ['e4 e6 d4','Le pion d4 rejoint e4 au centre et soutient la case e5.','Les deux pions contrôlent ensemble c5, d5, e5 et f5.','d4e5 e4d5'],
 ['e4 e6 d4 d5','Le pion d5 attaque e4 avec le soutien du pion e6.','Les Blancs doivent décider ce qu’ils veulent faire de leur pion attaqué.','d5e4 e6d5'],
 ['e4 e6 d4 d5 e5','Le pion avance hors de l’attaque et prive le cavalier g8 de la case f6.','Le pion d4 soutient e5. Si les Noirs attaquent d4, ils remettent aussi en cause la solidité de e5.','e5f6 d4e5'],
 ['e4 e6 d4 d5 e5 c5','Le pion c5 attaque d4, le pion qui soutient e5.','Si le pion d4 disparaît, le pion e5 perd un défenseur.','c5d4 d4e5'],
 ['e4 c6','Le pion c6 prépare d5 sans occuper e6, une case utile au fou c8.','Si le pion blanc e4 prend en d5 après la poussée, le pion c6 pourra reprendre.','c6d5'],
 ['e4 c6 d4','Les Blancs occupent le centre avec les pions d4 et e4. Le pion d4 soutient une avancée en e5.','Le fou c1 dispose maintenant de sa diagonale.','d4e5 c1f4'],
 ['e4 c6 d4 d5','Le pion d5 attaque e4. Le pion c6 le protège et peut reprendre en cas d’échange.','La diagonale du fou c8 est maintenant ouverte.','d5e4 c6d5'],
 ['e4 c6 d4 d5 e5','Le pion avance en e5 avec le soutien de d4. Il contrôle f6 et gagne de l’espace.','Le cavalier g8 devra tenir compte de cette attaque s’il vient en f6.','e5f6 d4e5'],
 ['e4 c6 d4 d5 e5 Bf5','Le fou sort en f5 avant que le pion e7 avance en e6 et ferme sa diagonale.','Le fou regarde vers c2 en passant par e4 et d3.','f5c2'],
 ['e4 d5','Les Noirs attaquent tout de suite le pion e4. La dame d8 soutient d5.','Le départ du pion d7 ouvre aussi la diagonale du fou c8.','d5e4 d8d5'],
 ['e4 d5 exd5','Le pion blanc prend en d5 et libère la colonne e du côté blanc.','La dame noire peut reprendre, mais elle s’exposera alors à une attaque du cavalier b1 en c3.','d8d5'],
 ['e4 d5 exd5 Qxd5','La dame récupère le pion. Au centre, elle peut devenir une cible pour le cavalier b1.','Regarde comment une sortie du cavalier en c3 attaquerait d5.','b1c3'],
 ['e4 d5 exd5 Qxd5 Nc3','Le cavalier se développe en attaquant la dame d5. Les Noirs doivent en tenir compte.','Pendant que la dame se déplace, les Blancs gagnent du temps pour occuper le centre.','c3d5'],
 ['e4 d6','Le pion d6 contrôle e5 et ouvre la diagonale du fou c8.','Cette protection de e5 aidera le cavalier g8 à se développer en f6.','d6e5 c8g4'],
 ['e4 Nf6','Le cavalier f6 attaque e4 dès le premier coup.','Une avancée blanche en e5 attaquerait le cavalier à son tour.','f6e4'],
 ['d4 d5','Le pion d5 contrôle e4 et limite l’expansion des Blancs au centre.','Le fou c8 dispose de sa diagonale pour se développer.','d5e4 c8f5'],
 ['d4 d5 Bf4','Le fou sort en f4 avant que le pion e2 avance en e3 et bloque sa diagonale.','Il contrôle e5 et regarde vers c7 en passant par d6.','f4e5 f4c7'],
 ['d4 Nf6','Le cavalier f6 contrôle e4 et d5. Les Noirs freinent le centre blanc en développant une pièce.','Le pion d7 garde le choix de son avancée.','f6e4 f6d5'],
 ['d4 Nf6 Bf4','Le fou se développe devant les pions et vise e5.','Les Blancs pourront soutenir d4 par e3 sans enfermer le fou c1.','f4e5 f4c7'],
 ['d4 d5 Bf4 Nf6','Le cavalier f6 soutient d5 et contrôle e4.','Le fou blanc f4 et le cavalier noir f6 surveillent chacun une case centrale différente.','f6d5 f6e4'],
 ['d4 d5 Bf4 Nf6 e3','Le pion e3 soutient à la fois le fou f4 et le pion d4.','Le fou f1 peut se développer sur la diagonale ouverte.','e3f4 e3d4'],
 ['d4 d5 Bf4 Nf6 e3 c5','Le pion c5 attaque le pion central d4. Les Noirs cherchent à fragiliser le centre blanc.','Le pion e3 peut reprendre si les Noirs échangent en d4.','c5d4 e3d4'],
 ['d4 d5 c4','Le pion c4 attaque d5. Les Blancs proposent un pion de l’aile pour écarter un pion central noir.','Si les Noirs prennent en c4, leur pion quitte la case d5 et cesse de contrôler e4.','c4d5 d5e4'],
 ['d4 d5 c4 e6','Le pion e6 défend d5 contre le pion c4.','Cette défense ouvre la voie au fou f8 mais gêne le fou c8.','e6d5'],
 ['d4 d5 c4 c6','Le pion c6 soutient d5 tout en gardant la diagonale du fou c8 ouverte.','Après une prise blanche en d5, le pion c6 peut reprendre et rester au centre.','c6d5 c8f5'],
 ['d4 Nf6 c4','Le pion c4 renforce le contrôle de d5. Les Blancs gagnent de l’espace sur l’aile dame.','Le cavalier noir f6 vise cette même case.','c4d5 f6d5'],
 ['d4 Nf6 c4 g6','Le pion libère g7 pour le fou f8 et contrôle f5.','Le fou pourra se placer sur la grande diagonale noire. Le cavalier f6 y occupe encore une case.','f8g7 g6f5'],
 ['d4 Nf6 c4 g6 Nc3','Le cavalier c3 soutient e4 et augmente la pression sur d5.','Le cavalier noir f6 contrôle lui aussi e4.','c3e4 f6e4'],
 ['d4 Nf6 c4 g6 Nc3 Bg7','Le fou g7 protège le cavalier f6 et dégage la dernière case du petit roque.','Si le cavalier quitte f6, le fou pourra porter son action plus loin sur la grande diagonale.','g7f6'],
 ['f3','Le pion f quitte f2. La diagonale qui va de h4 au roi e1 devient accessible et le cavalier g1 perd la case f3.','Le pion g2 peut encore avancer en g3 pour bloquer un échec sur cette diagonale.','g1f3'],
 ['f3 e5','Le pion noir e5 libère la diagonale de la dame d8 vers h4.','Le pion blanc f a quitté f2. La diagonale h4–e1 mène donc directement au roi blanc.','d8h4'],
];
let book;
function buildBook(){
 const out=new Map();
 for(const [path,lead,extra,arcs] of study){
  let fen=C.START,prefix='',last;
  for(const san of path.split(' ')){
   prefix=(prefix+' '+san).trim();
   const c=new Chess(fen);
   last=c.move(san);
   if(!last||last.san!==san)throw Error('Coup de référence invalide '+prefix);

   if(prefix===path){
    const arrows=arcs.split(' ').map(u=>arrow(u.slice(0,2),u.slice(2)));
    if(arrows.some(a=>!c.get(a.from)||!D.targets(c,a.from).includes(a.to)))throw Error('Flèche invalide '+path);
    out.set(posKey(fen)+' '+code(last),{lead,extra,arrows});
   }
   fen=c.fen();
  }
 }
 return out;
}
const rays=(sq,list,kind)=>list.slice(0,2).map(to=>arrow(sq,to,kind));
const sorted=(c,list)=>list.slice().sort((x,y)=>value[c.get(y).type]-value[c.get(x).type]);
// Une partie rejouée ou une longue ouverture réutilise les explications des positions déjà vues.
const recent=new Map();
function describe(placement,raw,phase=''){
 if(!raw||typeof placement!=='string')return null;
 const key=placement+'|'+phase+'|'+(typeof raw==='string'?raw:code(raw));
 if(recent.has(key))return recent.get(key);
 const note=compute(placement,raw,phase);
 if(note){
  if(recent.size>=256)recent.delete(recent.keys().next().value);
  recent.set(key,note);
 }
 return note;
}
function compute(placement,raw,phase){
 if(!C.safeFen(Chess,placement))return null;
 const old=new Chess(placement),c=new Chess(placement),m=readMove(c,raw);
 if(!m)return null;
 const {color,from,to}=m,enemy=c.turn(),type=m.promotion||m.piece,san=C.frenchSan(m.san);
 const board=squares.filter(s=>c.get(s)),friends=board.filter(s=>c.get(s).color===color),foes=board.filter(s=>c.get(s).color===enemy);
 const king=foes.find(s=>c.get(s).type==='k'),own=friends.find(s=>c.get(s).type==='k');
 const legal=c.moves({verbose:true}),check=c.in_check();
 const kingMoves=legal.filter(x=>x.piece==='k'&&!/[kq]/.test(x.flags));
 const memo=new Map(),targets=s=>{
  if(!memo.has(s))memo.set(s,D.targets(c,s));
  return memo.get(s);
 };
 const range=targets(to),before=D.targets(old,from);
 const reaches=(sq,list)=>list.filter(s=>targets(s).includes(sq));
 const attacks=sorted(c,range.filter(s=>foes.includes(s)&&s!==king));
 const defenders=sorted(c,range.filter(s=>friends.includes(s)&&s!==own));
 const threatened=defenders.find(s=>reaches(s,foes).length&&!before.includes(s));
 const moved=up(piece(type)),attackers=reaches(king,friends);
 const pawnSquare=m.flags.includes('e')?to[0]+from[1]:to;
 const capture=m.captured?up(piece(m.piece))+' prend '+piece(m.captured)+' en '+pawnSquare+'. ':'';
 const enemyName=enemy==='w'?'blanc':'noir';
 const end=phase==='end'||board.reduce((sum,s)=>sum+(c.get(s).type==='k'?0:value[c.get(s).type]),0)<=13;
 const mateInOne=phase==='practice'?null:legal.find(r=>r.san.endsWith('#'));
 const takes=legal.filter(r=>r.captured).sort((a,b)=>value[b.captured]-value[a.captured]||value[a.piece]-value[b.piece]);
 const hit=takes.find(r=>r.to===to||r.flags.includes('e')&&r.to[0]+r.from[1]===to);
 function answer(r){
  const z=new Chess(c.fen());z.move(r);
  return z.moves({verbose:true}).find(x=>x.captured&&x.to===r.to);
 }
 const danger=()=>{
  if(mateInOne)return up(side(enemy))+' peuvent jouer '+C.frenchSan(mateInOne.san)+' et mater en un coup.';
  const grab=takes.find(x=>value[x.captured]>=3&&(!answer(x)||value[x.piece]<value[x.captured]));
  if(grab){
   const rec=answer(grab);
   return up(side(enemy))+' peuvent prendre '+piece(grab.captured)+' par '+C.frenchSan(grab.san)+'. '+
    (rec?'Une reprise par '+C.frenchSan(rec.san)+' est possible.':'Aucune reprise immédiate sur '+grab.to+' n’est légale.');
  }
  return '';
 };
 const result=(theme,lead,extra='',arrows=[],risk='')=>({
  fen:placement,after:c.fen(),m,san,theme,lead,extra,risk,
  arrows:arrows.filter(a=>a.from!==a.to).slice(0,3)
 });
 const checking=attackers.map(s=>arrow(s,king,'attack'));
 const checkLine=()=>{
  if(!check)return '';
  if(legal.length===1)return 'Seul '+C.frenchSan(legal[0].san)+' permet de parer cet échec.';
  if(!kingMoves.length)return 'Le roi ne peut pas bouger. Son camp doit capturer la pièce qui donne échec ou couper la ligne.';
  if(legal.length===kingMoves.length)return 'Seul le roi peut répondre. Ses cases possibles sont '+join(kingMoves.map(x=>x.to))+'.';
  return 'Il reste '+legal.length+' réponses légales à cet échec.';
 };
 const supporters=sq=>reaches(sq,friends.filter(s=>s!==sq));
 if(!legal.length){
  if(!check)return result('Pat','Le roi '+enemyName+' en '+king+' échappe à l’échec, mais son camp ne peut plus jouer. La partie est nulle.','Avant de bloquer la dernière case de fuite, vérifie si le coup donne échec.');
  const checker=attackers[0],protection=checker&&supporters(checker)[0];
  const explain=protection&&distance(checker,king)===1?
   up(at(c,protection))+' protège la pièce qui donne échec en '+checker+'. Le roi ne peut donc pas la prendre.':
   'Aucune fuite, capture ou interposition légale ne permet de sauver le roi.';
  return result('Échec et mat',(m.promotion?'Le pion se transforme en '+names[type]+'. ':'')+
   (checker?up(at(c,checker)):'La pièce qui vient de jouer')+' donne échec au roi '+enemyName+' en '+king+'. Toutes les défenses échouent.',explain,
   protection&&distance(checker,king)===1?[...checking,arrow(protection,checker,'guard')]:checking);
 }
 if(c.insufficient_material())return result('Partie nulle',capture+(m.promotion?'Le pion devient '+names[type]+'. ':'')+'Avec ce matériel, aucun des deux camps ne peut mater.','Avant l’échange, vérifie quelles pièces resteront sur l’échiquier.');
 if(c.in_draw())return result('Partie nulle','La position atteint la limite des 50 coups sans prise ni déplacement de pion.','L’application compte cette position comme une nulle.');
 if(mateInOne){
  const r=mateInOne,z=new Chess(c.fen());z.move(r);
  const attackers=squares.filter(s=>z.get(s)?.color===enemy&&D.targets(z,s).includes(own));
  const parts=[arrow(r.from,r.to,'attack')];
  if(attackers[0])parts.push(arrow(attackers[0],own,'attack'));
  const detail=posKey(placement)===posKey(foolsFen)&&code(m)==='g2g4'?
   'Le pion f a déjà quitté f2. En allant directement en g4, le pion g perd la possibilité de bloquer la diagonale h4–e1 en g3.':
   'Après '+C.frenchSan(r.san)+', '+(attackers[0]?at(z,attackers[0]):'la pièce adverse')+' donne échec en visant '+own+'. Aucune défense légale ne reste.';
  return result('Mat en un à surveiller',capture+'Après '+san+', '+side(enemy)+' peuvent mater immédiatement avec '+C.frenchSan(r.san)+'.',detail,parts);
 }
 const risk=['exercise','practice'].includes(phase)?'':danger();
 const known=(book??=buildBook()).get(posKey(placement)+' '+code(m));
 if(known)return result('Idée d’ouverture',known.lead,known.extra,known.arrows,risk);
 if(m.promotion)return result('Promotion',(m.captured?'Le pion prend '+piece(m.captured)+' et devient ':'Le pion devient ')+names[type]+' en '+to+(check?' avec échec.':'.'),
  check?checkLine():hit?'La nouvelle pièce peut être prise par '+C.frenchSan(hit.san)+'.':attacks.length?'Depuis '+to+', '+piece(type)+' vise '+at(c,attacks[0])+'.':'La partie continue. Vérifie les cases de fuite du roi en '+king+'.',check?checking:rays(to,attacks,'attack'),risk);
 if(m.flags.includes('e'))return result('Prise en passant','Le pion quitte '+from+' pour '+to+' et retire le pion adverse en '+pawnSquare+'.',
  check?checkLine():'Cette prise était possible seulement juste après le double pas du pion adverse.',check?checking:rays(to,range),risk);
 if(/[kq]/.test(m.flags)){
  const short=m.flags.includes('k'),rook=(short?'f':'d')+to[1];
  const shield=range.filter(s=>c.get(s)?.type==='p'&&c.get(s).color===color);
  return result(short?'Petit roque':'Grand roque','Le roi quitte le centre pour '+to+'. La tour rejoint '+rook+' dans le même coup.'+(check?' Elle donne échec.':''),
   check?checkLine():shield.length?'Devant le roi, surveille les pions en '+join(shield)+'. Les avancer change les cases qu’ils protègent.':'Le roi a peu de couverture. Vérifie les lignes qui mènent à '+to+'.',
   check?checking:rays(to,shield,'guard'),risk);
 }
 if(check){
  const discovered=!attackers.includes(to),extraVictim=attacks[0];
  const heading=attackers.length>=2?'Échec double':discovered?'Échec à la découverte':extraVictim?'Double attaque':'Échec';
  let lead=attackers.length>=2?up(join(attackers.map(s=>at(c,s))))+' donnent échec ensemble. Seul un déplacement du roi peut le sauver.':
   discovered&&attackers.length?'En quittant '+from+', '+piece(type)+' libère la ligne pour '+at(c,attackers[0])+' vers le roi en '+king+'.':
   moved+' donne échec au roi en '+king+(extraVictim?' et attaque aussi '+at(c,extraVictim)+'.':'.');
  if(extraVictim&&attackers.length===1)checking.push(arrow(to,extraVictim,'attack'));
  return result(heading,capture+lead,checkLine(),checking,risk);
 }
 if(old.in_check()){
  const lead=m.piece==='k'?capture+'Le roi quitte la case attaquée '+from+' et trouve refuge en '+to+'.':
   m.captured?capture+'Le roi en '+own+' est maintenant hors d’échec.':moved+' s’interpose en '+to+' et coupe la ligne d’échec vers '+own+'.';
  return result('Sortir de l’échec',lead,attacks.length?'La réponse vise aussi '+at(c,attacks[0])+'.':'Observe maintenant les pièces qui ont changé de ligne.',rays(to,attacks,'attack'),risk);
 }
 // Une capture possible est vérifiée dans la liste des coups légaux, y compris si une pièce est clouée.
 if(hit&&type!=='k'&&(!answer(hit)||value[hit.piece]<value[type])){
  const rec=answer(hit),take=C.frenchSan(hit.san);
  return result('Pièce en prise',capture+up(side(enemy))+' peuvent prendre '+piece(type)+' en '+to+' par '+take+'.',
   rec?'Après '+take+', une reprise comme '+C.frenchSan(rec.san)+' est possible. Compare la valeur des pièces échangées.':
   'Aucune reprise immédiate sur '+hit.to+' n’est possible. Vérifie ce que tu obtiens en échange.',[arrow(hit.from,hit.to,'attack')]);
 }
 if(attacks.length>1&&value[c.get(attacks[0]).type]>=3){
  return result('Double attaque',capture+moved+' en '+to+' vise à la fois '+join(attacks.slice(0,2).map(s=>at(c,s)))+'.',
   'Regarde si une seule réponse peut protéger les deux cibles ou attaquer '+piece(type)+' en '+to+'.',rays(to,attacks,'attack'),risk);
 }
 // Un clouage sur le roi exige une ligne réellement dégagée de part et d’autre de la cible.
 if(['q','b','r'].includes(type))for(const sq of attacks){
  const [df,dr]=delta(to,sq),[kf,kr]=delta(to,king);
  if(df*kr!==dr*kf||df*kf+dr*kr<=0||distance(to,king)<=distance(to,sq))continue;
  const z=new Chess(c.fen());z.remove(sq);
  if(!D.targets(z,to).includes(king))continue;
  return result('Clouage',capture+moved+' en '+to+' cloue '+at(c,sq)+' devant le roi en '+king+'.',
   'Cette pièce ne peut pas quitter la ligne '+to+'–'+king+' si elle expose son roi à l’échec.',[arrow(to,sq,'attack'),arrow(sq,king)],risk);
 }
 if(m.captured){
  const rec=hit?up(side(enemy))+' peuvent reprendre par '+C.frenchSan(hit.san)+'. Le bilan dépend de la suite.':'Aucune reprise immédiate sur '+to+' n’est légale.';
  return result(hit?'Échange possible':'Capture',capture.trim(),rec+(attacks.length?' Depuis '+to+', cette pièce vise aussi '+at(c,attacks[0])+'.':''),
   hit?[arrow(hit.from,to,'attack')]:rays(to,attacks,'attack'),risk);
 }
 if(end){
  const ending=explainEnd(c,m,king,own,kingMoves,targets,attacks,friends,foes);
  if(ending)return result(...ending,risk);
 }
 if(threatened&&!attacks.length){
  const pressing=reaches(threatened,foes)[0];
  return result('Défense',moved+' en '+to+' soutient '+at(c,threatened)+', que vise '+at(c,pressing)+'.',
   'En cas d’échange sur '+threatened+', vérifie l’ordre des prises et des reprises.',[arrow(to,threatened,'guard'),arrow(pressing,threatened,'attack')],risk);
 }
 if(attacks.length){
  const dest=attacks[0],guards=reaches(dest,foes);
  return result('Pression sur '+dest,moved+' en '+to+' vise '+at(c,dest)+'.',
   threatened?'Ce coup soutient également '+at(c,threatened)+'.':
   guards.length?up(at(c,guards[0]))+' couvre cette case. Calcule la reprise avant de capturer.':
   'Aucune autre pièce adverse ne couvre directement '+dest+'. Vérifie si la cible peut fuir ou se faire protéger.',
   [arrow(to,dest,'attack'),...(threatened?[arrow(to,threatened,'guard')]:guards.length?[arrow(guards[0],dest,'guard')]:[])],risk);
 }
 const opened=friends.filter(s=>s!==to&&'brq'.includes(c.get(s).type)&&old.get(s)?.color===color).map(s=>{
  const previous=D.targets(old,s),newSquares=targets(s).filter(k=>!previous.includes(k)&&k!==from&&c.get(k)?.color!==color);
  return {s,newSquares};
 }).filter(x=>x.newSquares.length).sort((a,b)=>b.newSquares.length-a.newSquares.length);
 const line=opened[0],openedTarget=line?.newSquares.find(s=>foes.includes(s))||line?.newSquares.at(-1);
 const opens=line?'En quittant '+from+', '+piece(m.piece)+' ouvre une ligne pour '+at(c,line.s)+' vers '+openedTarget+'.':'';
 const middle=range.filter(s=>center.includes(s)),support=defenders.find(s=>!before.includes(s))||defenders[0];
 const central=middle.length?'Depuis '+to+', '+piece(type)+' contrôle '+join(middle)+' au centre.':'';
 const helps=support?moved+' en '+to+' soutient '+at(c,support)+'.':'';
 const home=color==='w'?'1':'8',development='bn'.includes(type)&&from[1]===home&&to[1]!==home;
 const space=type==='p'&&center.includes(to);
 const useful=range.filter(s=>!c.get(s)).sort((a,b)=>distance(a,king)-distance(b,king));
 const fallback=useful.length?'Depuis '+to+', '+piece(type)+' contrôle notamment '+join(useful.slice(0,2))+'.':
  type==='p'?'Les deux diagonales du pion sont à surveiller avant le prochain échange.':'Observe les pièces autour de '+to+' avant d’avancer à nouveau.';
 const neutral=type==='p'?'Le pion quitte '+from+' et gagne du terrain en '+to+'. Il ne pourra plus revenir couvrir les mêmes cases.':
  'Observe les pièces qui peuvent désormais passer par '+from+'.';
 if(development){
  const freeCastle=['f','g'].includes(from[0])&&own==='e'+home&&c.fen().split(' ')[2].includes(color==='w'?'K':'k');
  return result('Développement',central||helps||opens||fallback,
   moved+' quitte sa rangée de départ'+(freeCastle?' et libère '+from+' pour le petit roque.':'.'),rays(to,middle.length?middle:support?[support]:useful),risk);
 }
 if(space||middle.length){
  return result(space?'Occupation du centre':'Contrôle du centre',space?'Le pion occupe la case centrale '+to+'. '+central:central,
   opens||helps||neutral,[...rays(to,middle),...(line?[arrow(line.s,openedTarget)]:[])],risk);
 }
 if(line)return result('Ouverture d’une ligne',opens,helps||fallback,[arrow(line.s,openedTarget)],risk);
 if(support)return result('Coordination',helps,neutral,[arrow(to,support,'guard')],risk);
 if(type==='r'){
  const sameFile=board.filter(s=>s[0]===to[0]&&c.get(s).type==='p');
  if(!sameFile.some(s=>friends.includes(s)))return result('Activité de la tour','La tour occupe la colonne '+to[0]+(sameFile.length?', où aucun pion de son camp ne la gêne.':', ouverte car il ne reste aucun pion sur cette colonne.'),fallback,rays(to,useful),risk);
 }
 return result(type==='p'?'Structure de pions':'Activité des pièces',fallback,neutral,rays(to,useful),risk);
}
function explainEnd(c,m,king,own,kingMoves,targets,attacks,friends,foes){
 const {piece:type,to,from,color}=m;
 const other=c.turn()==='w'?'blanc':'noir',ally=color==='w'?'blanc':'noir';
 const pawns=friends.filter(s=>c.get(s).type==='p'),opposed=foes.filter(s=>c.get(s).type==='p');
 const goal=s=>s[0]+(c.get(s).color==='w'?8:1);
 const ahead=s=>s[0]+(+s[1]+(c.get(s).color==='w'?1:-1));
 const flights=kingMoves.map(x=>x.to);
 const nearby=squares.filter(s=>distance(king,s)===1);
 const guarded=targets(to).filter(s=>nearby.includes(s)&&!flights.includes(s)&&!foes.includes(s));
 const cut=guarded.length?'Depuis '+to+', '+piece(type)+' contrôle '+join(guarded.slice(0,2))+' près du roi '+other+'.':'';
 const mobility=flights.length===1?'Le roi '+other+' ne peut aller qu’en '+flights[0]+'.':
  flights.length?'Le roi '+other+' dispose de '+flights.length+' cases de fuite.':'Le roi '+other+' ne peut pas bouger. Son camp a encore un autre coup légal.';
 const threat=attacks[0]?'La pièce vise aussi '+at(c,attacks[0])+'.':'';
 if(type==='p'){
  const dest=goal(to),n=distance(to,dest),block=c.get(ahead(to));
  const passer=!opposed.some(s=>Math.abs(delta(to,s)[0])<=1&&(+s[1]-to[1])*(color==='w'?1:-1)>0);
  const close=targets(own).includes(to),line=passer?'Aucun pion adverse ne se trouve devant lui sur sa colonne ou une colonne voisine.':'';
  return [passer?'Pion passé':'Course à la promotion','Le pion '+ally+' arrive en '+to+'. Il lui reste '+(n===1?'une rangée':n+' rangées')+' à franchir pour atteindre '+dest+' en avançant tout droit.',
   block?up(at(c,ahead(to)))+' bloque sa progression.':close?'Le roi en '+own+' protège ce pion. '+line:threat||line||'Regarde si le roi adverse peut rejoindre '+dest+' avant le pion.',
   close?[arrow(own,to,'guard')]:[arrow(to,ahead(to))]];
 }
 if(type==='k'){
  const [df,dr]=delta(to,king);
  const between=files[files.indexOf(to[0])+Math.sign(df)]+(+to[1]+Math.sign(dr));
  if((!df||!dr)&&distance(to,king)===2&&!c.get(between))
   return ['Opposition directe','Les rois se font face de part et d’autre de '+between+'. C’est au camp '+other+' de jouer.',
    'Les deux rois contrôlent '+between+'. '+(foes.length===1?'Le roi '+other+' doit se déplacer.':'Vérifie si une autre pièce peut jouer sans obliger le roi à reculer.'),[arrow(to,between),arrow(king,between)]];
  const escort=pawns.find(s=>targets(to).includes(s)||targets(to).includes(ahead(s)));
  const block=opposed.find(s=>to===goal(s)||to===ahead(s));
  if(block)return ['Blocage','Le roi '+ally+' se place sur '+to+', devant le pion '+other+' en '+block+'.',
   to===ahead(block)?'Ce pion ne peut plus avancer tout droit tant que le roi occupe '+to+'.':'Le roi occupe la case de promotion en '+to+'.',[arrow(block,to,'attack')]];
  if(escort){
   const def=targets(to).includes(escort),sq=def?escort:ahead(escort);
   return ['Escorte du pion','Le roi '+ally+' en '+to+' protège '+(def?'le pion '+escort:'la case '+sq+' devant le pion '+escort)+'.',
    to===ahead(escort)?'Le roi occupe aussi la case devant le pion. Il devra la libérer pour le laisser avancer.':'La case de promotion à surveiller est '+goal(escort)+'.',[arrow(to,sq,'guard')]];
  }
  if(opposed.length){
   const p=opposed.slice().sort((a,b)=>distance(a,goal(a))-distance(b,goal(b)))[0],sq=goal(p);
   if(targets(to).includes(p))return ['Attaque du pion','Le roi en '+to+' attaque le pion adverse en '+p+'.','Vérifie si ce pion peut avancer ou si une autre pièce le protège.',[arrow(to,p,'attack')]];
   const dist=distance(to,sq);
   return ['Course du roi','Depuis '+to+', il faut au moins '+dist+' coup'+(dist>1?'s':'')+' de roi pour atteindre '+sq+', la case de promotion du pion '+p+'.',
    'Compte les avancées du pion et les cases interdites au roi. Le pion '+p+' est à '+distance(p,sq)+' rangée'+(distance(p,sq)>1?'s':'')+' de la promotion.',rays(to,targets(to).filter(s=>distance(s,sq)<dist))];
  }
  if(cut)return ['Coordination des rois',cut,mobility,rays(to,guarded)];
  if(friends.length===1&&foes.length>1){
   const exits=squares.filter(s=>distance(to,s)===1&&!c.get(s)&&!foes.some(q=>targets(q).includes(s)));
   const barrier=foes.find(q=>q!==king&&targets(q).some(s=>distance(to,s)===1));
   const blocked=barrier?targets(barrier).filter(s=>distance(to,s)===1).slice(0,2):[];
   const doors=exits.length?'Depuis '+to+', le roi '+ally+' garde '+exits.length+' case'+(exits.length>1?'s voisines libres et hors d’attaque.':' voisine libre et hors d’attaque.'):
    'Le roi '+ally+' se place en '+to+'. Aucune case voisine vide n’est à l’abri des attaques adverses.';
   return ['Mobilité du roi',doors,barrier?
    up(at(c,barrier))+' lui interdit '+join(blocked)+'. Surveille le rapprochement du roi en '+king+'.':
    'Le roi adverse se trouve en '+king+'. Observe comment il peut s’approcher pour limiter les fuites.',
    barrier?rays(barrier,blocked,'attack'):rays(to,exits,'guard')];
  }
  const closer=distance(to,king)<distance(from,king);
  return ['Activité du roi','Le roi '+ally+' '+(closer?'se rapproche du roi adverse en '+king:'rejoint '+to+' et contrôle '+targets(to).length+' cases voisines')+'.',
   threat||mobility,rays(to,targets(to).slice().sort((a,b)=>distance(a,king)-distance(b,king)))];
 }
 if('rq'.includes(type)){
  const block=opposed.find(s=>targets(to).includes(goal(s))||to===goal(s));
  if(block)return ['Freiner le pion',up(piece(type))+' en '+to+(to===goal(block)?' occupe ':' contrôle ')+goal(block)+', la case de promotion du pion '+block+'.',
   threat||'Vérifie la sécurité de '+piece(type)+' avant de déplacer le roi.',to===goal(block)?[]:[arrow(to,goal(block),'guard')]];
  const behind=pawns.concat(opposed).find(s=>to[0]===s[0]&&targets(to).includes(s)&&(+s[1]-to[1])*(c.get(s).color==='w'?1:-1)>0);
  if(behind)return ['Derrière le pion',up(piece(type))+' se place derrière le pion '+behind+' et '+(pawns.includes(behind)?'le soutient.':'l’attaque.'),
   'Si ce pion avance tout droit, sa colonne reste utile tant que la ligne est libre.',[arrow(to,behind,pawns.includes(behind)?'guard':'attack')]];
  if(cut)return ['Limiter les fuites',cut,mobility+(foes.length===1?' Garde une case de fuite tant que tu ne donnes pas échec pour éviter le pat.':''),rays(to,guarded)];
  if(foes.length===1){
   const file=targets(to).filter(s=>s[0]===to[0]),rank=targets(to).filter(s=>s[1]===to[1]);
   const line=file.length>=rank.length?file:rank;
   return ['Réduire l’espace',up(piece(type))+' contrôle '+line.length+' cases sur '+(line===file?'la colonne '+to[0]:'la rangée '+to[1])+'.',
    mobility+' Observe comment rapprocher ton roi de cette ligne.',rays(to,line.sort((a,b)=>distance(to,b)-distance(to,a)))];
  }
 }
 return null;
}
const foolsFen=(()=>{const c=new Chess();c.move('f3');c.move('e5');return c.fen();})();
function series(fen,moves,phase=''){
 const list=[];
 for(const raw of moves){
  const step=describe(fen,raw,phase);
  if(!step)break;
  list.push(step);fen=step.after;
 }
 return list;
}
// N'expliquer un écart concret que si la même réponse a été rejouée sur
// les deux branches. Une capture ou une parade est une possibilité locale.
function contrast(played,other,reply,parade){
 if(!played||!other||played.fen!==other.fen||code(played.m)===code(other.m))return '';
 const a=new Chess(played.after),b=new Chess(other.after);
 if(a.game_over()||b.game_over())return '';
 const options=a.moves({verbose:true});
 const threat=options.find(x=>x.san.endsWith('#'))||
  options.find(x=>code(x)===reply&&(x.captured||x.san.endsWith('+')))||
  options.find(x=>x.captured&&x.to===played.m.to);
 if(!threat)return '';
 const alternative=b.moves({verbose:true});
 const same=alternative.find(x=>code(x)===code(threat));
 const who=up(side(played.m.color));
 if(threat.san.endsWith('#')&&!alternative.some(x=>x.san.endsWith('#'))){
  if(same?.san.endsWith('+')){
   b.move(same);
   const defenses=b.moves({verbose:true}),def=defenses.find(x=>x.piece==='p')||defenses[0];
   if(def)parade?.(code(same),code(def));
   if(def)return 'Ce coup évite le mat immédiat. Sur '+C.frenchSan(same.san)+', '+side(played.m.color)+' peuvent répondre '+C.frenchSan(def.san)+'.';
  }
  return 'Ce coup évite le mat immédiat par '+C.frenchSan(threat.san)+'.';
 }
 if(threat.captured){
  if(!same?.captured&&threat.to===played.m.to&&other.m.to!==played.m.to)
   return 'La prise '+C.frenchSan(threat.san)+' sur '+threat.to+' disparaît dans cette position.';
  if(same?.captured&&same.captured===threat.captured&&!same.san.endsWith('#')){
   const recapture=(board,move)=>{
    board.move(move);
    return board.moves({verbose:true}).find(m=>m.captured&&m.to===move.to);
   };
   const rec=recapture(b,same);
   if(rec&&!recapture(a,threat)){
    parade?.(code(same),code(rec));
    return who+' peuvent maintenant répondre à '+C.frenchSan(same.san)+' par '+C.frenchSan(rec.san)+' et reprendre la pièce.';
   }
  }
 }
 if(threat.san.endsWith('+')&&!same)return 'Cette fois, l’échec '+C.frenchSan(threat.san)+' est impossible.';
 return '';
}

// Conserver la partie jusqu’au point choisi, y compris les répétitions.
// Les seuls coups annulables sont ceux de cet essai.
function variation(start,prefix=[]){
 if(!C.safeFen(Chess,start)||!Array.isArray(prefix))return null;
 const c=new Chess(start),history=[],turns=[];
 for(const raw of prefix){
  const m=readMove(c,raw);if(!m)return null;
  history.push(code(m));
 }
 const base=c.fen(),side=c.turn(),records=[];
 function position(){
  const moves=history.concat(records.map(r=>code(r.m)));
  return {fen:c.fen(),position:moves.length>1500?'position fen '+c.fen():
   'position fen '+start+(moves.length?' moves '+moves.join(' '):'')};
 }
 function play(raw,engine=false){
  if(c.game_over()||engine&&!records.length)return null;
  const before=position(),m=readMove(c,raw);
  if(!m)return null;
  if(!engine)turns.push(records.length);
  const rec={m,before,note:describe(before.fen,m),engine};
  records.push(rec);
  rec.after=position();
  return rec;
 }
 function undo(){
  if(!turns.length)return false;
  const n=turns.pop();
  while(records.length>n){c.undo();records.pop();}
  return true;
 }
 return {c,base,side,position,play,undo,records};
}
// Décrire les prises à l’écran, sans extrapoler une perte définitive
// au-delà de la ligne calculée (compensation, sacrifice, reprise ultérieure).
function tradeSummary(steps){
 const sideToMove=steps[0]?.m.color;
 if(!sideToMove||steps.some(step=>step.m.promotion)||steps.at(-1).san.endsWith('#'))return '';
 const taken=[],lost=[];
 for(const {m} of steps){
  if(!m.captured)continue;
  const name=(m.captured==='q'||m.captured==='r'?'une ':'un ')+names[m.captured];
  (m.color===sideToMove?taken:lost).push(name);
 }
 if(lost.length+taken.length<2)return '';
 const words=[lost.length?'perdu '+join(lost):'',taken.length?'pris '+join(taken):''].filter(Boolean);
 return 'À ce stade, '+side(sideToMove)+' ont '+join(words)+'.';
}
// Les deux branches partent de la même position. Il s’agit d’exemples
// calculés, jamais de coups attribués à l’adversaire de la partie.
function explainMistake(ctx){
 if(!ctx||!['inacc','mistake','blunder'].includes(ctx.x?.k))return null;
 const {fen,move,x}=ctx,played=describe(fen,move),best=C.validUci(x.best)&&describe(fen,x.best);
 if(!played||!best||code(played.m)===x.best)return null;
 const uciList=list=>Array.isArray(list)?list.slice(0,6):[];
 const predicted=uciList(ctx.replyPv),alternative=uciList(ctx.pv);
 const opponent=new Chess(played.after);
 const mate=opponent.game_over()?null:opponent.moves({verbose:true}).find(m=>m.san.endsWith('#'));
 const reply=mate?code(mate):ctx.reply;
 const branch=(start,line)=>{
  const c=new Chess(start),steps=[];
  for(const u of line){
   if(c.game_over()||!C.validUci(u))break;
   const note=describe(c.fen(),u);
   if(!note||!readMove(c,u))break;
   steps.push(note);
  }
  return steps;
 };
 const actual=branch(fen,[code(played.m),...(predicted[0]===reply?predicted:[reply])].slice(0,6));
 let parade=null;
 const contrastText=contrast(played,best,reply,(attack,defense)=>{parade=[x.best,attack,defense];});
 // Si le texte décrit une parade, montrer exactement la même attaque et la défense
 // sur le diagramme. Ce court exemple reste distinct de la variante principale du moteur.
 const better=branch(fen,parade||(alternative[0]===x.best?alternative:[x.best]));
 const answer=actual[1],last=actual.at(-1);
 const opponentName=up(side(opponent.turn()));
 let why='',habit='';
 if(mate){
  why=played.lead;
  habit='Avant de jouer, cherche les échecs adverses. Pour chaque échec, trouve une fuite, une prise ou une case où interposer une pièce.';
 }else if(opponent.in_draw()){
  why=played.lead;
  habit='Vérifie si le camp adverse dispose encore d’un coup légal après ta manœuvre.';
 }else if(x.missesMate&&better.at(-1)?.san.endsWith('#')&&better.at(-1).m.color===played.m.color){
  why='Un mat était possible. La suite qui commence par '+best.san+' se termine par '+better.at(-1).san+'.';
  habit='Avant un échange, regarde si tu peux donner échec et fermer les dernières cases de fuite.';
 }else if(x.allowsMate){
  why=opponentName+' ont une suite de mat selon le moteur.'+(answer?' Elle commence par '+answer.san+'.':'');
  habit='Repère la première case où le roi manque de défense et cherche comment couvrir cette case.';
 }else if(last.san.endsWith('#')&&last.m.color!==played.m.color){
  why='Dans cet exemple, '+side(last.m.color)+' finissent par mater avec '+last.san+'.';
  habit='Cherche la première menace sur le roi et les cases de fuite qui lui restent.';
 }else if(answer?.m.captured){
  const r=answer.m,board=new Chess(answer.after);
  const rec=board.moves({verbose:true}).find(m=>m.captured&&m.to===r.to);
  const target=r.flags.includes('e')?r.to[0]+r.from[1]:r.to;
  why=opponentName+' peuvent prendre '+piece(r.captured)+' en '+target+' par '+answer.san+'. ';
  why+=rec?'Une reprise comme '+C.frenchSan(rec.san)+' est possible. Compare les échanges.':'Aucune reprise immédiate sur '+r.to+' n’est légale.';
  habit=rec?'Compte ce que chaque camp prend jusqu’à la fin des échanges.':'Vérifie qui défend la pièce et si ce défenseur peut vraiment reprendre.';
 }else if(answer?.san.endsWith('+')||['Double attaque','Clouage','Échec à la découverte'].includes(answer?.theme)){
  why=opponentName+' peuvent répondre '+answer.san+'. '+answer.lead;
  habit=answer.san.endsWith('+')?'Cherche les échecs qui gagnent du temps pour attaquer une autre pièce.':'Vérifie si une seule pièce adverse peut créer deux menaces.';
 }else if(x.missesMate){
  why='Stockfish voyait une suite de mat en commençant par '+best.san+'. Après '+played.san+', il ne la retrouve plus.';
  habit='Teste les échecs et les réponses forcées avant de déplacer une autre pièce.';
 }else{
  why=answer?'Sur '+played.san+', '+side(answer.m.color)+' peuvent répondre '+answer.san+'. '+answer.lead:played.lead;
  habit=x.phase==='opening'?'Compare le développement et la sécurité des rois après les deux coups.':
   x.phase==='ending'?'Compare les cases accessibles aux rois et les pions qui peuvent avancer.':
   'Avant de choisir ton coup, imagine la meilleure réponse adverse. Compare ensuite les deux positions.';
 }
 return {actual,better,why,habit,parade:!!parade,remedy:contrastText||best.lead,
  trade:tradeSummary(actual),betterTrade:tradeSummary(better)};
}

return {describe,series,contrast,variation,explainMistake,openingCount:()=> (book??=buildBook()).size};
});
