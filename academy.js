/* Leçons originales de Coach d'échecs. Aucune analyse distante nécessaire. */
(function(root,factory){const a=factory();if(typeof module==='object'&&module.exports)module.exports=a;else root.CoachAcademy=a;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const start='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const blackStart='rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
const move=(fen,prompt,answers,explanation,goal='moves')=>({fen,prompt,answers,explanation,goal});
const quiz=(prompt,choices,correct,explanation)=>({prompt,choices,correct,explanation});
const lessons=[
{id:'centre',level:1,phase:'op',title:'Contrôler le centre',theory:'Les cases d4, e4, d5 et e5 sont stratégiques. Les contrôler facilite le développement des pièces. Un pion central peut occuper le centre ou simplement le contrôler.',tasks:[
move(start,'Avec les blancs, occupe d4 ou e4 avec un pion en un coup.',['d2d4','e2e4'],'Un pion central ouvre des lignes aux pièces.'),
move(blackStart,'Avec les noirs, joue un pion sur e5 ou d5.',['e7e5','d7d5'],'Les noirs contestent immédiatement le centre.')],quiz:quiz('Pourquoi contrôler le centre ?',['Pour faciliter la mobilité des pièces','Pour déplacer la dame à chaque coup','Pour éviter tout échange'],0,'Le contrôle central donne souvent davantage de mobilité.')},
{id:'developpement',level:1,phase:'op',title:'Développer les cavaliers',theory:'Développer signifie sortir une pièce vers une case utile. Les cavaliers vers le centre contrôlent davantage de cases que sur le bord, mais il faut aussi vérifier les menaces adverses.',tasks:[
move('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2','Développe un cavalier blanc en f3 ou c3.',['g1f3','b1c3'],'Le cavalier contrôle des cases centrales.'),
move('rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 1','Développe un cavalier noir en f6 ou c6.',['g8f6','b8c6'],'Tu développes une pièce sans multiplier les coups de pion.')],quiz:quiz('Que faut-il éviter en général au début ?',['Développer les pièces','Déplacer plusieurs fois la même pièce sans raison','Contrôler le centre'],1,'Chaque tempo compte ; une répétition doit répondre à un besoin concret.')},
{id:'roque',level:1,phase:'op',title:'Protéger le roi par le roque',theory:'Le petit roque déplace le roi de deux cases et la tour vient à côté. Il faut que le roi et la tour concernés n’aient pas bougé, que les cases soient libres et que le roi ne soit ni en échec ni ne traverse ou atteigne une case attaquée.',tasks:[
move('4k3/8/8/8/8/8/8/4K2R w K - 0 1','Réalise le petit roque blanc.',['e1g1'],'Le roi est en g1 et la tour en f1.'),
move('r3k3/8/8/8/8/8/8/4K3 b q - 0 1','Réalise le grand roque noir.',['e8c8'],'Le roi est en c8 et la tour en d8.')],quiz:quiz('Peut-on roquer en traversant une case attaquée avec le roi ?',['Oui si la tour est protégée','Oui si le roi n’est pas actuellement en échec','Non'],2,'Le roi ne doit traverser aucune case attaquée.')},
{id:'promotion',level:1,phase:'end',title:'Promouvoir un pion',theory:'À sa dernière rangée, un pion devient une dame, une tour, un fou ou un cavalier de sa couleur. La dame est souvent le choix le plus fort, mais une sous-promotion peut parfois éviter un pat ou donner un échec utile.',tasks:[
move('k7/4P3/8/8/8/8/8/7K w - - 0 1','Promeus le pion blanc en dame.',['e7e8q'],'Le pion atteint la huitième rangée et devient une dame.'),
move('7k/8/8/8/8/8/4p3/K7 b - - 0 1','Promeus le pion noir en dame.',['e2e1q'],'Les noirs promeuvent sur la première rangée.')],quiz:quiz('Une promotion en cavalier est-elle autorisée ?',['Non','Oui','Seulement après une capture'],1,'Le cavalier est un des quatre choix autorisés.')},
{id:'mat',level:2,phase:'mid',theme:'mate2',title:'Reconnaître le mat en un',theory:'Un mat est un échec auquel aucun coup légal ne peut répondre. Vérifie les fuites du roi, les captures de la pièce qui donne échec et les interpositions. Attention : le pat est une nulle, pas un mat.',tasks:[
move('7k/5Q2/6K1/8/8/8/8/8 w - - 0 1','Mate en un coup avec les blancs.',['f7g7'],'Le roi adverse est en échec et n’a aucun coup légal.','mate'),
move('8/8/8/8/8/6k1/5q2/7K b - - 0 1','Mate en un coup avec les noirs.',['f2g2'],'Le roi adverse ne peut ni fuir ni prendre la dame.','mate')],quiz:quiz('Le roi n’est pas en échec, mais aucun coup n’est légal. Quel résultat ?',['Mat','Pat','Victoire au matériel'],1,'Le pat donne une partie nulle.')},
{id:'fourchette',level:2,phase:'mid',theme:'fork',title:'La fourchette de cavalier',theory:'Une fourchette attaque deux cibles à la fois. Avec un cavalier, viser le roi et une pièce de valeur force souvent le roi à répondre à l’échec avant de sauver l’autre pièce.',tasks:[
move('r3k3/8/4N3/8/8/8/8/7K w - - 0 1','Place le cavalier pour attaquer simultanément le roi e8 et la tour a8.',['e6c7'],'Cc7+ attaque e8 et a8.'),
move('7k/8/8/8/8/4n3/8/R3K3 b - - 0 1','Attaque simultanément le roi e1 et la tour a1.',['e3c2'],'Cc2+ attaque e1 et a1.')],quiz:quiz('Pourquoi une fourchette avec échec est-elle puissante ?',['Le roi doit répondre à l’échec','Le cavalier devient une dame','Les tours ne peuvent plus bouger'],0,'La réponse à l’échec prime sur la défense de l’autre cible.')},
{id:'clouage',level:2,phase:'mid',title:'Le clouage absolu',theory:'Dans un clouage absolu, une pièce ne peut pas quitter la ligne d’attaque parce qu’elle exposerait son propre roi. Elle peut parfois se déplacer sur cette ligne si le roi reste protégé.',tasks:[
move('4k3/8/2n5/8/8/8/4B3/7K w - - 0 1','Cloue le cavalier c6 au roi e8 avec le fou.',['e2b5'],'Le fou b5, le cavalier c6 et le roi e8 sont alignés.'),
move('7k/4b3/8/8/8/2N5/8/4K3 b - - 0 1','Cloue le cavalier c3 au roi e1.',['e7b4'],'Le fou b4 contrôle la diagonale b4–e1.')],quiz:quiz('Pourquoi le cavalier absolument cloué ne peut-il pas quitter sa case ?',['Il exposerait son roi','Le fou a plus de valeur','Le cavalier n’a plus ses règles habituelles'],0,'Exposer son propre roi à un échec est illégal.')},
{id:'prise',level:2,phase:'mid',theme:'mat',title:'Repérer les pièces non protégées',theory:'Une pièce en prise peut être capturée. Avant de prendre, vérifie les échecs intermédiaires, les recaptures et la sécurité de ton roi. Une pièce apparemment gratuite peut être un piège.',tasks:[
move('k7/5r2/8/8/2B5/8/8/7K w - - 0 1','Capture la tour noire f7 avec ton fou.',['c4f7'],'Le fou capture la tour sur la diagonale c4–f7.'),
move('7k/8/8/2b5/8/8/5R2/K7 b - - 0 1','Capture la tour blanche f2 avec le fou noir.',['c5f2'],'Le fou capture la tour sur la diagonale c5–f2.')],quiz:quiz('Avant de capturer, que vérifier ?',['Uniquement la valeur de la pièce','Les recaptures et menaces de l’adversaire','Uniquement le temps restant'],1,'Une capture rentable en apparence peut laisser une menace décisive.')},
{id:'colonne',level:3,phase:'mid',title:'Occuper une colonne ouverte',theory:'Une colonne ouverte ne comporte aucun pion des deux camps. Une tour peut y gagner de l’activité, contrôler des cases et parfois pénétrer dans le camp adverse. Ne sacrifie pas la sécurité du roi pour autant.',tasks:[
move('4k3/p1p1p1pp/8/8/8/8/P1P1P1PP/R3K3 w - - 0 1','Place ta tour sur la colonne ouverte d.',['a1d1'],'La tour contrôle la colonne d.'),
move('r3k3/p1p1p1pp/8/8/8/8/P1P1P1PP/4K3 b - - 0 1','Place ta tour noire sur la colonne d.',['a8d8'],'La colonne d est libre de tout pion.')],quiz:quiz('Qu’est-ce qu’une colonne ouverte ?',['Une colonne sans pion des deux camps','Une colonne occupée par une tour','Une colonne sans pièce du tout'],0,'Des pièces peuvent être présentes ; les pions sont le critère.')},
{id:'opposition',level:3,phase:'end',title:'Prendre l’opposition',theory:'Dans une finale de rois, l’opposition directe place les deux rois sur une même ligne avec une seule case entre eux. Le camp au trait doit céder l’opposition si aucun autre coup utile n’existe. Le contexte de pions reste important.',tasks:[
move('8/8/4k3/8/8/4K3/P7/8 w - - 0 1','Avance ton roi pour laisser une seule case entre les deux rois.',['e3e4'],'Roi e4 et roi e6 : une case les sépare, aux noirs de jouer.'),
move('8/p7/4k3/8/8/4K3/8/8 b - - 0 1','Prends l’opposition avec le roi noir.',['e6e5'],'Roi e5 et roi e3 : une case les sépare, aux blancs de jouer.')],quiz:quiz('Deux rois seuls sur l’échiquier peuvent-ils se mater ?',['Oui avec l’opposition','Non, c’est matériel insuffisant','Oui si un roi arrive au bord'],1,'L’opposition est un outil des finales avec du matériel, notamment des pions.')},
{id:'pion-passe',level:3,phase:'end',title:'Faire avancer un pion passé',theory:'Un pion passé n’a aucun pion adverse devant lui sur sa colonne ou les colonnes adjacentes. Il peut créer une menace de promotion ; vérifie néanmoins les pièces adverses, le carré du pion et la sécurité de l’avancée.',tasks:[
move('k7/8/p7/4P3/8/8/8/7K w - - 0 1','Avance le pion passé blanc e5 d’une case.',['e5e6'],'Le pion e avance vers la promotion.'),
move('7k/8/8/8/4p3/P7/8/K7 b - - 0 1','Avance le pion passé noir e4 d’une case.',['e4e3'],'Le pion e noir se rapproche de la première rangée.')],quiz:quiz('Un pion sans adversaire sur sa colonne est-il forcément passé ?',['Oui','Non, les colonnes adjacentes comptent aussi','Seulement s’il est isolé'],1,'Un pion adverse sur une colonne adjacente peut encore le capturer.')},
{id:'chaine',level:3,phase:'mid',title:'Construire une chaîne de pions',theory:'Des pions de même couleur peuvent se soutenir en diagonale. La base d’une chaîne est souvent un objectif adverse. Ne confonds pas soutien et invulnérabilité : une attaque de pièce ou une rupture de pion reste possible.',tasks:[
move('4k3/8/8/8/4P3/8/3P4/4K3 w - - 0 1','Avance le pion d2 pour qu’il défende e4.',['d2d3'],'Le pion d3 protège e4.'),
move('4k3/3p4/8/4p3/8/8/8/4K3 b - - 0 1','Avance le pion d7 pour qu’il défende e5.',['d7d6'],'Le pion d6 protège e5.')],quiz:quiz('Comment un pion protège-t-il un autre pion ?',['Sur la case juste devant','Sur une case diagonale vers l’avant','Sur toutes les cases adjacentes'],1,'Un pion capture et protège diagonalement vers l’avant.')}
];
// Les niveaux sont des recommandations pédagogiques, pas des seuils certifiés.
function suggestedLevel(elo){return Number.isFinite(elo)&&elo>=1500?3:Number.isFinite(elo)&&elo>=1000?2:1;}
function recommend(progress={},elo=null,focus={}){
 const level=suggestedLevel(elo),left=lessons.filter(l=>(progress[l.id]?.best||0)<3);
 const pool=left.filter(l=>l.level===level);const candidates=pool.length?pool:left;
 const near=[...left].sort((a,b)=>Math.abs(a.level-level)-Math.abs(b.level-level));
 return near.find(l=>focus.theme&&l.theme===focus.theme)||candidates.find(l=>focus.priority&&l.phase===focus.priority)||near.find(l=>focus.priority&&l.phase===focus.priority)||candidates[0]||null;
}
function evaluate(Chess,task,uci){
 if(typeof uci!=='string'||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci))return false;
 const c=new Chess(task.fen),m=c.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||undefined});
 return !!m&&(task.goal==='mate'?c.in_checkmate():task.answers.includes(uci));
}
return {lessons,suggestedLevel,recommend,evaluate};
});
