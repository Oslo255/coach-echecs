/* Coach d'échecs : parcours original de finales, positions pédagogiques. */
(function(root,factory){const s=factory();if(typeof module==='object'&&module.exports)module.exports=s;else root.CoachFinals=s;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const q=(question,choices,correct,explain)=>({question,choices,correct,explain});
const levels={1:'Fondations',2:'Technique de club',3:'Finales avancées'};
const lessons=[
{id:'fin-1-mate',level:1,g:'Mats élémentaires',name:'Dame : enfermer puis mater',fen:'k7/8/2K5/3Q4/8/8/8/8 w - - 0 1',goal:'mate',tip:'Réduis les cases du roi noir. Ton roi protège les cases proches de la dame. Ne crée jamais de pat.',quiz:[
q('Quel rôle joue ton roi c6 ?', ['Il protège les cases b7, c7 et d7','Il doit rester loin de la dame','Il menace de promouvoir'],0,'Le roi blanc contrôle ces trois cases, ce qui aide la dame à mater.'),
q('Quand la partie est-elle gagnée ?', ['Dès que le roi noir est au bord','Quand le roi est en échec sans réponse légale','Quand le roi ne peut pas bouger, même sans échec'],1,'Sans échec, aucune réponse légale signifie pat et non victoire.')]},
{id:'fin-1-pawn',level:1,g:'Finales de pions',name:'Transformer un pion en victoire',fen:'8/4P3/4K3/8/8/8/7k/8 w - - 0 1',goal:'mate',tip:'Le pion e7 est à une case de la promotion. Choisis la pièce utile, puis transforme l’avantage en mat.',quiz:[
q('Où peut se promouvoir le pion e7 ?', ['e6','d8 sans pièce adverse','e8'],2,'Un pion blanc avance vers la huitième rangée ; la capture diagonale nécessite une cible.'),
q('Après avoir obtenu une dame, quel est le danger ?', ['Le pat si le roi adverse n’a plus de coup mais n’est pas en échec','La dame disparaît après dix coups','Le roi ne peut plus bouger'],0,'La promotion n’est pas la victoire : vérifie les cases de fuite jusqu’au mat.')]},
{id:'fin-1-rook',level:1,g:'Finales de tours',name:'Tour contre pion dangereux',fen:'8/8/8/8/3k4/3p4/5K2/R7 w - - 0 1',goal:'mate',tip:'Le pion noir d3 avance vers d1. Utilise la tour pour contrôler les cases de promotion, rapproche ton roi, puis gagne le pion.',quiz:[
q('Sur quelle case le pion noir d3 se promeut-il s’il avance tout droit ?', ['d8','d1','d4'],1,'Les pions noirs progressent vers la première rangée.'),
q('Pourquoi faut-il réfléchir avant de sacrifier la tour pour le pion ?', ['Roi contre roi est une nulle','La tour ne peut jamais capturer un pion','Une capture de pion impose le pat'],0,'La tour est nécessaire pour mater : vise une capture sans la perdre.')]},
{id:'fin-1-defence',level:1,g:'Défense',name:'Le mauvais fou et le pion de tour',fen:'7k/8/7P/5K2/8/8/8/5B2 b - - 0 1',goal:'draw',n:10,tip:'Tu joues les Noirs. Le fou blanc f1 ne contrôle pas h8, la case de promotion. Reste au voisinage du coin.',quiz:[
q('Quelle est la case de promotion du pion h6 ?', ['g8','h1','h8'],2,'Le pion blanc de la colonne h vise h8.'),
q('Le fou f1 peut-il contrôler h8 ?', ['Non, ces cases sont de couleurs opposées','Oui, après un détour','Oui, s’il est protégé par le roi'],0,'Un fou reste toujours sur la même couleur de cases.')]},
{id:'fin-2-mate',level:2,g:'Mats élémentaires',name:'La boîte de la tour, avec les Noirs',fen:'r7/4k3/8/8/4K3/8/8/8 b - - 0 1',goal:'mate',tip:'Coupe le roi blanc avec la tour. Rapproche ton roi en évitant les cases adverses ; réduis progressivement la boîte.',quiz:[
q('Quel rôle la tour a8 peut-elle jouer ?', ['Changer de couleur comme un fou','Couper une rangée ou une colonne','Forcer le mat sans aide du roi'],1,'Elle contrôle des lignes entières tant qu’aucune pièce ne les bloque.'),
q('À quoi sert ton roi noir ?', ['Soutenir la tour et contrôler les cases de fuite','Rester sur e7 tout le temps','Se sacrifier pour gagner'],0,'La tour et le roi doivent travailler ensemble.')]},
{id:'fin-2-pawn',level:2,g:'Finales de pions',name:'Le roi devant son pion',fen:'4k3/8/4K3/3P4/8/8/8/8 w - - 0 1',goal:'mate',tip:'Ton roi e6 est sur la sixième rangée. Escorte le pion d5, surveille l’opposition et choisis le bon moment pour avancer.',quiz:[
q('Quel est le pion que tu dois escorter ?', ['e6','d5','e8'],1,'Le roi e6 précède le pion d5 vers la zone de promotion.'),
q('Pourquoi le roi doit-il rester actif ?', ['Pour contrôler les cases vers d8','Pour éviter toute promotion','Pour occuper d1'],0,'Le contrôle des cases en avant du pion l’aide à avancer sans être capturé.')]},
{id:'fin-2-rook',level:2,g:'Finales de tours',name:'Coordonner le roi, la tour et le pion',fen:'8/3P1k2/8/3K4/8/8/8/1R6 w - - 0 1',goal:'mate',tip:'Le pion d7 est avancé, mais surveille les cases de capture. Utilise la tour pour couper le roi adverse et promouvoir en sécurité.',quiz:[
q('Le pion d7 menace quelle case ?', ['d8, pour promouvoir','d6, pour reculer','e7, pour capturer'],0,'La promotion du pion blanc se fait en d8 s’il avance tout droit.'),
q('Avant de donner un échec avec la tour, que vérifier ?', ['Que la tour change de couleur','Que le coup ne sacrifie pas inutilement le pion ou la tour','Que le roi noir est toujours sur f7'],1,'L’échec doit servir la conversion ; surveille les captures et le pat.')]},
{id:'fin-2-defence',level:2,g:'Défense',name:'Reprendre l’opposition',fen:'8/4k3/8/8/4K3/4P3/8/8 b - - 0 1',goal:'draw',n:12,tip:'Tu défends avec les Noirs. Cherche à empêcher l’arrivée du roi blanc sur les cases clés devant son pion. Observe l’opposition.',quiz:[
q('Quel déplacement amène les deux rois face à face, une case entre eux ?', ['Ke8','Ke6','Kf8'],1,'Après Ke6, les rois e6 et e4 sont séparés par e5.'),
q('Quelle intention est prioritaire ?', ['Maintenir le roi devant le pion, si possible','S’enfuir vers a8','Laisser le roi blanc atteindre la sixième rangée'],0,'Garde le roi actif pour contester les cases clés.')]},
{id:'fin-3-mate',level:3,g:'Mats élémentaires',name:'Fou et cavalier : le bon coin',fen:'7k/8/5K2/4N3/8/2B5/8/8 w - - 0 1',goal:'mate',tip:'Le fou c3 contrôle les cases sombres. Le mat doit se construire dans un coin sombre, avec le cavalier pour fermer les dernières fuites.',quiz:[
q('Quel coin le fou c3 peut-il contrôler ?', ['h1','a8','h8'],2,'Le fou c3 et h8 sont sur des cases sombres.'),
q('Quel est le rôle du cavalier ?', ['Contrôler des cases que le fou ne peut pas couvrir','Se placer toujours sur c3','Empêcher le roi blanc d’avancer'],0,'Roi, fou et cavalier coordonnent des contrôles complémentaires.')]},
{id:'fin-3-pawn',level:3,g:'Finales de pions',name:'Percée de trois pions, avec les Noirs',fen:'7k/5K2/8/8/ppp5/8/PPP5/8 b - - 0 1',goal:'mate',tip:'Trois pions noirs avancés font face à trois pions blancs. Calcule une percée par le pion central et les réponses de capture. Puis convertis le pion passé.',quiz:[
q('Dans quelle direction avancent tes pions noirs ?', ['Vers la huitième rangée','Vers la première rangée','Latéralement'],1,'Les Noirs se rapprochent de la première rangée.'),
q('Que cherches-tu à obtenir en sacrifiant un pion ?', ['Un pion passé éloigné des défenseurs','Un pion bloqué par ton roi','Un changement de couleur du roi'],0,'Une rupture peut détourner les pions adverses et ouvrir une voie de promotion.')]},
{id:'fin-3-rook',level:3,g:'Finales de tours',name:'Construire le pont de Lucena',fen:'1K6/1P2k3/8/8/8/8/r7/3R4 w - - 0 1',goal:'mate',tip:'Le roi blanc b8 gêne son propre pion b7. Coupe le roi noir avec la tour, prépare un abri contre les échecs latéraux, puis promeus et termine la partie.',quiz:[
q('Pourquoi le pion b7 ne peut-il pas avancer immédiatement ?', ['Le roi blanc occupe b8','Le pion est sur la mauvaise colonne','La tour noire interdit toute promotion'],0,'Un pion ne peut pas avancer sur une case occupée, même par une pièce amie.'),
q('À quoi sert le pont de tour dans la technique de Lucena ?', ['À donner les pièces restantes','À interposer la tour contre les échecs pour protéger le roi','À bloquer définitivement son propre pion'],1,'Le pont permet au roi de s’abriter des échecs de la tour adverse.')]},
{id:'fin-3-defence',level:3,g:'Défense',name:'Défense de Philidor',fen:'4k3/8/r7/3KP3/8/8/7R/8 b - - 0 1',goal:'draw',n:15,tip:'La tour noire coupe déjà la sixième rangée. Garde le roi devant le pion ; si le pion avance sur la sixième, cherche des échecs par derrière.',quiz:[
q('Quelle rangée la tour a6 contrôle-t-elle actuellement ?', ['La huitième','La sixième','La première'],1,'Elle empêche le roi blanc de traverser librement la sixième rangée.'),
q('Quand le pion blanc atteint e6, quelle idée défensive devient utile ?', ['Les échecs par derrière, si les cases et les menaces le permettent','Quitter le pion pour attaquer h2 coûte que coûte','Sacrifier immédiatement la tour'],0,'Le pion avancé ne permet plus au roi de s’abriter derrière lui de la même façon.')]}
];
return {levels,lessons};
});
