/* Exercices guidés originaux ; positions de mat Lichess CC0 identifiées ci-dessous. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CoachAcademyDeep=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
// Sélection par leçon : deux situations du motif étudié, puis couleurs inversées.
const S={
"v5-knight-a":{"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "line": ["g1f3", "d7d5", "d2d4"], "prompts": ["Développe ton cavalier du roi vers f3.", "Occupe d4 pour contester le pion adverse."], "goal": "Développement puis occupation du centre."},
"v5-knight-b":{"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "line": ["g1f3", "g8f6", "c2c4"], "prompts": ["Développe ton cavalier du roi.", "Avance le pion c de deux cases pour contrôler d5."], "goal": "Contrôler le centre à distance après le développement."},
"v5-check-a":{"fen": "4k3/8/8/8/8/8/4r3/4K2R w - - 0 1", "line": ["e1e2", "e8d7", "h1h7"], "prompts": ["Capture la tour non protégée qui donne échec.", "Après la réponse illustrée, donne échec avec ta tour sur h7."], "goal": "Neutraliser l’échec puis donner un nouvel échec."},
"v5-check-b":{"fen": "4k3/8/8/8/8/8/3r4/3K3R w - - 0 1", "line": ["d1d2", "e8e7", "h1h7"], "prompts": ["Capture l’attaquant non protégé avec ton roi.", "Donne échec sur la rangée du roi adverse avec ta tour."], "goal": "Reprendre l’initiative seulement après avoir retrouvé la sécurité."},
"v5-rook-a":{"fen": "7k/8/4P3/8/8/8/8/R5K1 w - - 0 1", "line": ["a1e1", "h8g7", "e6e7"], "prompts": ["Place ta tour derrière ton pion e.", "Avance ton pion soutenu vers la promotion."], "goal": "Soutenir le pion puis le faire avancer."},
"v5-rook-b":{"fen": "7k/8/3P4/8/8/8/8/R5K1 w - - 0 1", "line": ["a1d1", "h8g7", "d6d7"], "prompts": ["Place la tour derrière ton pion d.", "Avance le pion soutenu d’une case."], "goal": "Illustrer le même principe sur une autre colonne."},
 "centre-a": {
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "line": [
   "e2e4",
   "e7e5",
   "g1f3",
   "b8c6",
   "d2d4"
  ],
  "prompts": [
   "Occupe le centre avec le pion du roi.",
   "Développe ton cavalier en attaquant le pion central adverse.",
   "Conteste directement le centre avec le pion dame."
  ],
  "goal": "Occuper le centre puis le contester par un développement utile."
 },
 "centre-b": {
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "line": [
   "d2d4",
   "d7d5",
   "g1f3",
   "g8f6",
   "c2c4"
  ],
  "prompts": [
   "Occupe le centre avec le pion dame.",
   "Développe le cavalier du roi.",
   "Propose un échange central avec le pion c."
  ],
  "goal": "Le gambit dame illustre la pression sur le pion d."
 },
 "dev-n": {
  "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2",
  "line": [
   "g1f3",
   "b8c6",
   "b1c3",
   "g8f6",
   "d2d4"
  ],
  "prompts": [
   "Développe le cavalier du roi en attaquant le pion central.",
   "Sors l’autre cavalier vers le centre.",
   "Ouvre le centre avec le pion dame."
  ],
  "goal": "Les deux cavaliers développés soutiennent le jeu central."
 },
 "protect-n": {
  "fen": "rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2",
  "line": [
   "b1c3",
   "e7e5",
   "g1f3",
   "b8c6",
   "f1b5"
  ],
  "prompts": [
   "Développe le cavalier dame pour protéger le pion e.",
   "Développe le cavalier roi en attaquant le pion ennemi.",
   "Sors le fou en visant le cavalier qui défend le centre."
  ],
  "goal": "Développement et protection se combinent."
 },
 "roque-petit": {
  "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
  "line": [
   "e1g1",
   "g8f6",
   "d2d3",
   "d7d6",
   "b1c3"
  ],
  "prompts": [
   "Mets ton roi à l’abri par le petit roque.",
   "Soutiens ton pion e avec le pion d.",
   "Sors le second cavalier pour terminer ton développement."
  ],
  "goal": "Après le roque, consolide le centre et développe les pièces restantes."
 },
 "roque-grand": {
  "fen": "r3k2r/ppp2ppp/2n1bn2/3pp3/3PP3/2N1BN2/PPP2PPP/R3K2R w KQkq - 0 8",
  "line": [
   "e1c1",
   "e8c8",
   "e4d5",
   "f6d5",
   "c3d5"
  ],
  "prompts": [
   "Effectue le grand roque, si la traversée est sûre.",
   "Capture le pion central adverse avec le pion e.",
   "Reprends avec le cavalier qui protège le centre."
  ],
  "goal": "Le roque est suivi par un calcul des échanges centraux."
 },
 "promotion-dame": {
  "fen": "7k/p3P3/8/8/8/8/8/7K w - - 0 1",
  "line": [
   "e7e8q",
   "h8h7",
   "e8e7",
   "h7g6",
   "e7a7"
  ],
  "prompts": [
   "Promeus en dame (avec échec).",
   "Continue par un échec sur la rangée de la dame.",
   "Capture le pion éloigné."
  ],
  "goal": "Après la promotion, exploite la portée de la nouvelle pièce."
 },
 "pion-course": {
  "fen": "7k/p7/8/4P3/8/8/8/7K w - - 0 1",
  "line": [
   "e5e6",
   "a7a6",
   "e6e7",
   "a6a5",
   "e7e8q"
  ],
  "prompts": [
   "Avance le pion passé e.",
   "Poursuis jusqu’à l’avant-dernière rangée.",
   "Promeus le pion en dame."
  ],
  "goal": "Calcule le nombre de temps nécessaires à la promotion."
 },
 "mate-dame-roi": {
  "fen": "7k/p7/4QK2/8/8/8/8/8 w - - 0 1",
  "line": [
   "e6e7",
   "h8g8",
   "e7g7"
  ],
  "prompts": [
   "Place la dame sur l’avant-dernière rangée sans faire pat.",
   "Donne mat en plaçant la dame sous la protection de ton roi."
  ],
  "goal": "La dame est soutenue par le roi allié."
 },
 "mat-roi-tour": {
  "fen": "k7/8/8/1K6/8/8/8/7R w - - 0 1",
  "line": [
   "b5b6",
   "a8b8",
   "h1h8"
  ],
  "prompts": [
   "Place le roi sur {to} pour contrôler les cases de fuite.",
   "Utilise la tour pour mater sur la dernière rangée."
  ],
  "goal": "Le roi contrôle les sorties et la tour réalise le mat."
 },
 "fourchette-r": {
  "fen": "r3k3/7p/4N3/8/8/8/8/7K w - - 0 1",
  "line": [
   "e6c7",
   "e8d7",
   "c7a8"
  ],
  "prompts": [
   "Donne un échec de cavalier attaquant aussi la tour.",
   "Exploite la fourchette : capture la tour."
  ],
  "goal": "Le roi doit répondre à l’échec avant de défendre la tour."
 },
 "fourchette-d": {
  "fen": "q3k3/7p/4N3/8/8/8/8/6K1 w - - 0 1",
  "line": [
   "e6c7",
   "e8d7",
   "c7a8"
  ],
  "prompts": [
   "Fourche le roi et la dame avec ton cavalier.",
   "Capture la dame après le déplacement du roi."
  ],
  "goal": "Le gain de matériel suit la menace avec tempo."
 },
 "clouage": {
  "fen": "4k3/7p/2n5/8/8/8/4B3/7K w - - 0 1",
  "line": [
   "e2b5",
   "h7h6",
   "b5c6"
  ],
  "prompts": [
   "Cloue le cavalier au roi avec le fou.",
   "Exploite le clouage en capturant le cavalier avec échec."
  ],
  "goal": "Un clouage peut permettre un gain de matériel, mais vérifie les protections."
 },
 "clouage-tour": {
  "fen": "4k3/4n2p/8/8/1B6/8/8/R6K w - - 0 1",
  "line": [
   "a1e1",
   "h7h6",
   "e1e7"
  ],
  "prompts": [
   "Cloue le cavalier sur la colonne du roi.",
   "Capture le cavalier sur la ligne de clouage."
  ],
  "goal": "Le roi et la pièce clouée restent alignés."
 },
 "prise-b": {
  "fen": "k7/p4r2/8/8/2B5/8/8/7K w - - 0 1",
  "line": [
   "c4f7",
   "a7a6",
   "f7c4",
   "a6a5",
   "c4b5"
  ],
  "prompts": [
   "Capture la tour non protégée avec le fou.",
   "Retire le fou sur une diagonale sûre vers {to}.",
   "Place le fou sur {to}."
  ],
  "goal": "Identifie la pièce gratuite et vérifie que le fou reste en sécurité."
 },
 "tour-capture-2": {
  "fen": "4k3/7p/8/r7/8/8/8/R3K3 w - - 0 1",
  "line": [
   "a1a5",
   "h7h6",
   "a5a7",
   "h6h5",
   "a7a8"
  ],
  "prompts": [
   "Prends la tour adverse sur la colonne ouverte.",
   "Remonte la colonne vers l’avant-dernière rangée.",
   "Donne un échec en ligne droite."
  ],
  "goal": "La tour capture sur une ligne sans obstacle."
 },
 "tour-colonne": {
  "fen": "4k3/p1p1p1pp/8/8/8/8/P1P1P1PP/R3K3 w - - 0 1",
  "line": [
   "a1d1",
   "a7a6",
   "d1d5",
   "h7h6",
   "d5d7"
  ],
  "prompts": [
   "Occupe la colonne ouverte d.",
   "Remonte la colonne jusqu’à {to}.",
   "Infiltre-toi sur l’avant-dernière rangée."
  ],
  "goal": "Une colonne ouverte est une voie vers le camp adverse."
 },
 "tour-double": {
  "fen": "7k/p7/8/8/8/8/4R3/R6K w - - 0 1",
  "line": [
   "a1e1",
   "a7a6",
   "e2e6",
   "a6a5",
   "e6h6"
  ],
  "prompts": [
   "Double les tours sur la colonne e.",
   "Active la tour avancée sur {to}.",
   "Transfère-la pour donner un échec horizontal."
  ],
  "goal": "Le doublement soutient l’activité, puis une tour peut se transférer."
 },
 "opposition": {
  "fen": "8/8/4k3/8/8/4K3/P7/8 w - - 0 1",
  "line": [
   "e3e4",
   "e6d6",
   "e4f5",
   "d6d5",
   "a2a4"
  ],
  "prompts": [
   "Prends l’opposition directe.",
   "Avance ton roi du côté opposé au roi adverse.",
   "Mobilise le pion éloigné."
  ],
  "goal": "L’opposition est un moyen de gagner du terrain, pas une fin en soi."
 },
 "opp-dist": {
  "fen": "4k3/8/8/8/8/8/P7/4K3 w - - 0 1",
  "line": [
   "e1e2",
   "e8d7",
   "e2d3",
   "d7c6",
   "d3c4"
  ],
  "prompts": [
   "Prends l’opposition distante sur la même colonne.",
   "Rapproche-toi du centre en suivant le roi adverse.",
   "Prends une opposition directe face au roi."
  ],
  "goal": "L’opposition distante peut préparer une opposition directe."
 },
 "roi-escorte": {
  "fen": "7k/8/8/4P3/8/4K3/8/8 w - - 0 1",
  "line": [
   "e3e4",
   "h8g7",
   "e5e6",
   "g7f6",
   "e4d5"
  ],
  "prompts": [
   "Rapproche ton roi de son pion.",
   "Avance le pion passé.",
   "Soutiens le pion avancé avec ton roi depuis {to}."
  ],
  "goal": "Le roi peut accompagner un pion en contrôlant les cases clés."
 },
 "chaine": {
  "fen": "4k3/8/8/8/4P3/8/3P4/4K3 w - - 0 1",
  "line": [
   "d2d3",
   "e8d7",
   "e4e5",
   "d7c6",
   "d3d4"
  ],
  "prompts": [
   "Soutiens ton pion e avec le pion d.",
   "Avance le pion de tête.",
   "Reforme la chaîne d’une rangée plus haut."
  ],
  "goal": "Fais avancer la base pour maintenir le soutien du pion de tête."
 },
 "pion-soutien": {
  "fen": "k7/8/8/4P3/8/3P4/8/7K w - - 0 1",
  "line": [
   "d3d4",
   "a8b7",
   "d4d5",
   "b7c7",
   "e5e6"
  ],
  "prompts": [
   "Protège le pion avancé avec le pion de soutien.",
   "Avance le pion de soutien pour préparer le prochain soutien.",
   "Pousse le pion avancé qui est maintenant défendu."
  ],
  "goal": "Les deux pions avancent en coordination."
 },
 "tour-trajet": {
  "fen": "7k/p7/8/8/2p5/8/8/R6K w - - 0 1",
  "line": [
   "a1a4",
   "a7a6",
   "a4c4",
   "a6a5",
   "c4c8"
  ],
  "prompts": [
   "Déplace la tour sur la rangée du pion adverse.",
   "Capture le pion en ligne droite.",
   "Donne un échec sur la dernière rangée."
  ],
  "goal": "La tour combine lignes horizontales et verticales."
 },
 "lateral": {
  "fen": "4k3/p7/8/8/R7/8/8/7K w - - 0 1",
  "line": [
   "a4h4",
   "a7a6",
   "h4h8"
  ],
  "prompts": [
   "Transfère la tour latéralement sur la colonne h.",
   "Exploite la nouvelle colonne pour donner échec."
  ],
  "goal": "Le transfert utilise une rangée puis une nouvelle colonne."
 },
 "fou-trajet": {
  "fen": "7k/p7/8/5p2/8/8/2B5/7K w - - 0 1",
  "line": [
   "c2f5",
   "a7a6",
   "f5e6",
   "a6a5",
   "e6c4"
  ],
  "prompts": [
   "Capture le pion en diagonale.",
   "Déplace ton fou vers {to}, sans changer de couleur de case.",
   "Replace le fou sur {to} pour prolonger la diagonale."
  ],
  "goal": "Le fou reste toujours sur la même couleur de cases."
 },
 "fou-capture-2": {
  "fen": "7k/p7/8/5r2/8/8/2B5/4K3 w - - 0 1",
  "line": [
   "c2f5",
   "a7a6",
   "f5e6",
   "a6a5",
   "e6d5"
  ],
  "prompts": [
   "Capture la tour en diagonale.",
   "Déplace le fou vers {to}.",
   "Repositionne-le sur la même couleur, vers {to}."
  ],
  "goal": "Une capture du fou suit la diagonale jusqu’à la première cible."
 },
 "cavalier-trajet": {
  "fen": "7k/p7/8/4r3/8/3N4/3P4/7K w - - 0 1",
  "line": [
   "d3e5",
   "a7a6",
   "e5c4",
   "a6a5",
   "c4a5"
  ],
  "prompts": [
   "Capture la tour grâce au saut du cavalier.",
   "Recentre le cavalier sur {to}.",
   "Capture le pion a avancé avec le cavalier."
  ],
  "goal": "Le cavalier peut changer de direction à chaque saut."
 },
 "knight-centre": {
  "fen": "4k3/p7/8/N7/8/8/8/7K w - - 0 1",
  "line": [
   "a5c4",
   "a7a6",
   "c4e5",
   "a6a5",
   "e5d3"
  ],
  "prompts": [
   "Recentre le cavalier en quittant la colonne de bord.",
   "Poursuis vers une case centrale.",
   "Réoriente le cavalier vers {to}."
  ],
  "goal": "Le recentrage améliore les options du cavalier."
 },
 "dame-trajet": {
  "fen": "7k/p7/8/8/4r3/8/2Q5/7K w - - 0 1",
  "line": [
   "c2e4",
   "a7a6",
   "e4e8",
   "h8h7",
   "e8e7"
  ],
  "prompts": [
   "Capture la tour en diagonale.",
   "Donne un échec en ligne droite sur la dernière rangée.",
   "Poursuis par un échec depuis {to}."
  ],
  "goal": "La dame alterne les déplacements droits et diagonaux."
 },
 "dame-check": {
  "fen": "4k3/8/8/8/8/8/8/Q6K w - - 0 1",
  "line": [
   "a1e1",
   "e8d7",
   "e1d2"
  ],
  "prompts": [
   "Donne échec avec la dame sur la colonne du roi.",
   "Déplace la dame pour donner un échec sur la nouvelle colonne."
  ],
  "goal": "La dame peut changer de ligne pour maintenir une menace."
 },
 "roi-trajet": {
  "fen": "7k/p7/8/8/8/4p3/4K3/8 w - - 0 1",
  "line": [
   "e2e3",
   "a7a6",
   "e3d4",
   "a6a5",
   "d4c5"
  ],
  "prompts": [
   "Prends le pion adjacent non défendu.",
   "Active ton roi vers le centre sur {to}.",
   "Rapproche le roi du pion adverse."
  ],
  "goal": "Le roi doit toujours éviter les cases attaquées."
 },
 "king-flee": {
  "fen": "k3r3/7p/8/8/8/8/8/4K3 w - - 0 1",
  "line": [
   "e1d1",
   "h7h6",
   "d1c2"
  ],
  "prompts": [
   "Quitte la colonne attaquée avec le roi.",
   "Après la réponse adverse, active ton roi vers {to}."
  ],
  "goal": "Un déplacement du roi pare l’échec seulement si la destination est sûre."
 },
 "pion-capture": {
  "fen": "7k/p7/2p5/3p4/4P3/8/8/7K w - - 0 1",
  "line": [
   "e4d5",
   "a7a6",
   "d5c6",
   "a6a5",
   "c6c7"
  ],
  "prompts": [
   "Capture le pion devant et sur la colonne adjacente.",
   "Capture à nouveau en diagonale.",
   "Avance vers la promotion si la case est libre."
  ],
  "goal": "Une capture change de colonne ; une avancée ne capture rien."
 },
 "pion-bloque-2": {
  "fen": "7k/p7/8/3pp3/4P3/8/8/7K w - - 0 1",
  "line": [
   "e4d5",
   "a7a6",
   "d5d6",
   "a6a5",
   "d6d7"
  ],
  "prompts": [
   "Le pion devant toi bloque le passage : capture en diagonale.",
   "Avance le pion désormais libéré.",
   "Continue vers la promotion."
  ],
  "goal": "Une capture diagonale peut débloquer un pion."
 },
 "passant": {
  "fen": "7k/8/8/3pP3/8/8/P7/7K w - d6 0 2",
  "line": [
   "e5d6",
   "h8g7",
   "d6d7",
   "g7f7",
   "d7d8q"
  ],
  "prompts": [
   "Prends en passant immédiatement.",
   "Avance le pion passé.",
   "Promeus en dame."
  ],
  "goal": "Le droit de prise en passant est immédiat."
 },
 "prise-passant-2": {
  "fen": "4k3/p7/8/3pP3/8/8/8/4K3 w - d6 0 2",
  "line": [
   "e5d6",
   "e8d7",
   "e1d2"
  ],
  "prompts": [
   "Prends le pion en passant avant de perdre ce droit.",
   "Rapproche ton roi pour soutenir le pion passé."
  ],
  "goal": "Le pion en d5 disparaît lors de la prise en passant."
 },
 "defense-capture": {
  "fen": "k7/p7/8/8/8/8/4r3/4K3 w - - 0 1",
  "line": [
   "e1e2",
   "a8b7",
   "e2d3"
  ],
  "prompts": [
   "Capture la pièce qui donne échec.",
   "Une fois l’échec paré, active ton roi vers {to}."
  ],
  "goal": "La priorité est de supprimer l’échec avant de poursuivre le plan."
 },
 "dame-double": {
  "fen": "r3k3/7p/8/8/2Q5/8/8/7K w - - 0 1",
  "line": [
   "c4c6",
   "e8f7",
   "c6a8"
  ],
  "prompts": [
   "Donne échec avec la dame tout en menaçant la tour.",
   "Exploite la double attaque : capture la tour."
  ],
  "goal": "Le roi doit répondre à l’échec avant de défendre la tour."
 },
 "enfilade": {
  "fen": "4q3/4k3/7p/8/8/8/8/R6K w - - 0 1",
  "line": [
   "a1e1",
   "e7d7",
   "e1e8"
  ],
  "prompts": [
   "Donne échec sur la colonne alignée avec la dame.",
   "Capture la dame quand le roi libère la ligne."
  ],
  "goal": "L’enfilade force le déplacement de la pièce de devant."
 },
 "decouverte-echec": {
  "fen": "4k3/8/8/8/4B3/8/8/4R2K w - - 0 1",
  "line": [
   "e4c6",
   "e8f7",
   "e1e3"
  ],
  "prompts": [
   "Libère la colonne de la tour par le fou vers {to}.",
   "La tour a donné échec ; maintiens-la active sur {to}."
  ],
  "goal": "Le déplacement du fou libère l’échec de la tour."
 },
 "mate-couloir": {
  "fen": "6k1/5ppp/4r3/8/8/8/8/R3R2K w - - 0 1",
  "line": [
   "e1e5",
   "e6e8",
   "e5e8"
  ],
  "prompts": [
   "Monte la tour sur la colonne e pour presser la tour adverse.",
   "Capture la tour sur la rangée arrière avec mat."
  ],
  "goal": "Le roi enfermé derrière ses pions est maté sur sa rangée arrière."
 },
 "mate-couloir2": {
  "fen": "6k1/p4ppp/8/8/8/8/8/1R2R2K w - - 0 1",
  "line": [
   "e1e7",
   "a7a6",
   "b1b8"
  ],
  "prompts": [
   "Active la tour sur l’avant-dernière rangée pour attaquer les pions.",
   "Mate sur la rangée arrière avec l’autre tour."
  ],
  "goal": "Le roi ne peut pas fuir hors de sa rangée."
 },
 "defense-fou": {
  "fen": "k3r3/7p/8/8/8/8/3B1P2/4K3 w - - 0 1",
  "line": [
   "d2e3",
   "e8e3",
   "f2e3"
  ],
  "prompts": [
   "Interpose le fou soutenu par le pion sur la colonne attaquée.",
   "Reprends la tour adverse avec le pion qui soutenait le fou."
  ],
  "goal": "Une interposition protégée permet parfois un échange favorable."
 },
 "defense-tour": {
  "fen": "1k2r3/7p/8/8/8/8/R7/4K3 w - - 0 1",
  "line": [
   "a2e2",
   "e8e2",
   "e1e2"
  ],
  "prompts": [
   "Interpose la tour sur la colonne du roi.",
   "Reprends la tour adverse si la case est sûre."
  ],
  "goal": "L’interposition peut conduire à un échange."
 },
 "defense-n": {
  "fen": "k7/8/8/8/8/4r3/P7/4KN2 w - - 0 1",
  "line": [
   "f1e3",
   "a8b7",
   "e3d5"
  ],
  "prompts": [
   "Capture la tour qui donne échec avec le cavalier.",
   "Recentre le cavalier sur {to}."
  ],
  "goal": "La capture supprime l’échec ; on peut ensuite reprendre le développement."
 },
 "fou-roi": {
  "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2",
  "line": [
   "f1c4",
   "b8c6",
   "g1f3",
   "g8f6",
   "e1g1"
  ],
  "prompts": [
   "Développe le fou du roi vers le centre.",
   "Développe le cavalier du roi.",
   "Roque du côté où le fou a libéré la place."
  ],
  "goal": "Un fou développé facilite la mise à l’abri du roi."
 },
 "fou-dame": {
  "fen": "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq d6 0 2",
  "line": [
   "c1f4",
   "g8f6",
   "e2e3",
   "e7e6",
   "g1f3"
  ],
  "prompts": [
   "Sors le fou de la dame avant de fermer sa diagonale.",
   "Soutiens le pion dame avec le pion e.",
   "Développe le cavalier du roi."
  ],
  "goal": "Le fou de la dame reste actif à l’extérieur de la chaîne."
 },
 "recapture": {
  "fen": "4k3/7p/8/8/3p4/2P5/8/4K3 w - - 0 1",
  "line": [
   "c3d4",
   "h7h6",
   "d4d5",
   "h6h5",
   "d5d6"
  ],
  "prompts": [
   "Reprends au centre avec ton pion.",
   "Avance le pion passé vers la promotion.",
   "Poursuis son avance si la voie reste libre."
  ],
  "goal": "L’échange peut transformer un pion central en pion passé."
 },
 "centre-tension": {
  "fen": "4k3/8/8/4p3/3P4/8/8/4K3 w - - 0 1",
  "line": [
   "d4e5",
   "e8d7",
   "e1d2",
   "d7e6",
   "d2e3"
  ],
  "prompts": [
   "Résous la tension par la capture centrale.",
   "Rapproche le roi du pion central.",
   "Soutiens sa progression avec le roi."
  ],
  "goal": "Après la capture, évalue la nouvelle structure et l’activité du roi."
 },
 "roi-actif-2": {
  "fen": "8/8/6k1/8/3P4/8/4K3/8 w - - 0 1",
  "line": [
   "e2d3",
   "g6f5",
   "d3c4",
   "f5e6",
   "d4d5"
  ],
  "prompts": [
   "Rapproche le roi du pion allié.",
   "Active le roi pour contrôler le centre.",
   "Avance le pion soutenu par le roi."
  ],
  "goal": "Le roi actif facilite l’avancée de son pion."
 },
 "tour-derriere": {
  "fen": "2k5/8/8/4P3/8/8/8/R6K w - - 0 1",
  "line": [
   "a1e1",
   "c8d7",
   "e5e6",
   "d7d6",
   "e6e7"
  ],
  "prompts": [
   "Place la tour derrière le pion passé.",
   "Pousse le pion avec le soutien de la tour.",
   "Avance encore le pion si la case reste libre."
  ],
  "goal": "La tour garde le pion sous protection en restant derrière."
 },
 "avant-poste": {
  "fen": "4k3/7p/8/8/2P2N2/8/8/4K3 w - - 0 1",
  "line": [
   "f4d5",
   "h7h6",
   "e1f2",
   "h6h5",
   "f2e3"
  ],
  "prompts": [
   "Installe le cavalier sur la case soutenue par le pion.",
   "Active ton roi en conservant l’avant-poste.",
   "Rapproche le roi du centre sans déplacer le cavalier."
  ],
  "goal": "Le cavalier reste sur une case stable pendant que le roi s’active."
 },
 "levier-c": {
  "fen": "4k3/8/8/3p4/4P3/2P5/8/4K3 w - - 0 1",
  "line": [
   "c3c4",
   "d5c4",
   "e1d2"
  ],
  "prompts": [
   "Conteste le pion central avec le pion c.",
   "Après la prise, rapproche le roi du pion adverse."
  ],
  "goal": "Une rupture modifie la chaîne de pions."
 },
 "levier": {
  "fen": "7k/8/3p4/4p3/8/5P2/8/7K w - - 0 1",
  "line": [
   "f3f4",
   "e5f4",
   "h1g2"
  ],
  "prompts": [
   "Conteste le pion avancé avec le pion f.",
   "Après la capture, rapproche ton roi du pion adverse."
  ],
  "goal": "Un levier demande de calculer la prise et la position résultante."
 },
 "echange-dames": {
  "fen": "8/7p/4k3/4q3/8/8/P3Q3/4K3 w - - 0 1",
  "line": [
   "e2e5",
   "e6e5",
   "a2a4"
  ],
  "prompts": [
   "Propose l’échange des dames avec échec.",
   "Après la reprise du roi, avance ton pion éloigné."
  ],
  "goal": "Les dames disparaissent ; le rôle des rois et des pions devient central."
 },
 "dames-2": {
  "fen": "8/7p/4k3/4q3/8/8/P3Q3/4K3 w - - 0 1",
  "line": [
   "e2e5",
   "e6e5",
   "e1d2"
  ],
  "prompts": [
   "Échange les dames avec échec.",
   "Une fois les dames échangées, active ton roi."
  ],
  "goal": "La finale de pions obtenue demande l’activité du roi."
 },
 "tour-sept": {
  "fen": "4k3/1p3p2/8/8/2B5/8/8/R6K w - - 0 1",
  "line": [
   "a1a7",
   "e8f8",
   "a7b7",
   "f8g7",
   "b7f7"
  ],
  "prompts": [
   "Infiltre ta tour sur l’avant-dernière rangée.",
   "Capture le pion de l’aile dame.",
   "Capture le pion de l’autre aile avec échec."
  ],
  "goal": "La tour active sur la septième attaque plusieurs pions."
 },
 "pion-exterieur-2": {
  "fen": "8/6k1/8/P7/8/4P3/4K3/8 w - - 0 1",
  "line": [
   "a5a6",
   "g7f6",
   "a6a7",
   "f6e6",
   "a7a8q"
  ],
  "prompts": [
   "Avance le pion extérieur éloigné.",
   "Continue tant que le roi ne peut pas rattraper le pion.",
   "Promeus le pion extérieur."
  ],
  "goal": "Un pion extérieur peut être une menace éloignée de l’autre secteur."
 },
 "pion-pas": {
  "fen": "7k/p7/8/8/8/8/4P3/7K w - - 0 1",
  "line": [
   "e2e4",
   "a7a6",
   "e4e5",
   "a6a5",
   "e5e6"
  ],
  "prompts": [
   "Utilise le double pas depuis la case initiale.",
   "Avance ensuite d’une seule case.",
   "Poursuis le déplacement du même pion."
  ],
  "goal": "Le double pas n’est autorisé que depuis la case de départ."
 },
 "tour-check": {
  "fen": "4k3/8/8/8/8/8/8/R6K w - - 0 1",
  "line": [
   "a1e1",
   "e8d7",
   "e1d1"
  ],
  "prompts": [
   "Donne échec sur la colonne du roi adverse.",
   "Change de colonne pour donner un nouvel échec à distance."
  ],
  "goal": "La tour donne échec sur une ligne droite dégagée."
 },
 "fou-check": {
  "fen": "4k3/p7/8/8/8/8/4B3/7K w - - 0 1",
  "line": [
   "e2b5",
   "e8f7",
   "b5c4"
  ],
  "prompts": [
   "Donne échec sur la diagonale libre.",
   "Cherche un nouvel échec de fou après le déplacement du roi."
  ],
  "goal": "Les échecs du fou suivent les diagonales."
 },
 "fou-active": {
  "fen": "4k3/6p1/8/8/8/8/4B3/7K w - - 0 1",
  "line": [
   "e2b5",
   "e8d8",
   "b5c6",
   "g7g6",
   "c6d5"
  ],
  "prompts": [
   "Active le fou sur une diagonale d’échec.",
   "Replace le fou sur {to}.",
   "Garde une diagonale active en allant vers {to}."
  ],
  "goal": "Un fou actif contrôle des cases depuis une diagonale dégagée."
 },
 "knight-check": {
  "fen": "4k3/p7/8/3N4/8/8/8/7K w - - 0 1",
  "line": [
   "d5c7",
   "e8d7",
   "c7a6"
  ],
  "prompts": [
   "Donne échec avec le saut vers {to}.",
   "Après la fuite du roi, place le cavalier vers {to}."
  ],
  "goal": "L’échec de cavalier ne peut pas être interposé."
 },
 "promotion-tour": {
  "fen": "7k/p3P3/8/8/8/8/8/7K w - - 0 1",
  "line": [
   "e7e8r",
   "h8h7",
   "e8e7",
   "h7g6",
   "e7a7"
  ],
  "prompts": [
   "Promeus en tour avec échec.",
   "Donne un échec horizontal.",
   "Capture le pion sur cette rangée."
  ],
  "goal": "La tour promue agit sur les rangées et colonnes."
 },
 "promotion-fou": {
  "fen": "7k/p3P3/8/8/8/8/8/7K w - - 0 1",
  "line": [
   "e7e8b",
   "a7a6",
   "e8g6",
   "a6a5",
   "g6d3"
  ],
  "prompts": [
   "Choisis une promotion en fou.",
   "Active le fou sur {to}.",
   "Reviens sur {to}, sur la même diagonale."
  ],
  "goal": "Un fou promu conserve les règles du fou."
 },
 "promotion-cavalier": {
  "fen": "7k/p3P3/8/8/8/8/8/7K w - - 0 1",
  "line": [
   "e7e8n",
   "a7a6",
   "e8c7",
   "a6a5",
   "c7d5"
  ],
  "prompts": [
   "Sous-promeus en cavalier.",
   "Saute sur {to}.",
   "Recentre le cavalier sur {to}."
  ],
  "goal": "Le cavalier promu utilise le déplacement en L."
 },
 "d-pion": {
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "line": [
   "d2d4",
   "d7d5",
   "c2c4",
   "e7e6",
   "b1c3"
  ],
  "prompts": [
   "Occupe le centre avec le pion dame.",
   "Conteste le pion central adverse avec le pion c.",
   "Développe le cavalier de la dame."
  ],
  "goal": "Le pion dame ouvre des possibilités de jeu central."
 },
 "italien": {
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "line": [
   "e2e4",
   "e7e5",
   "g1f3",
   "b8c6",
   "f1c4"
  ],
  "prompts": [
   "Libère la diagonale du fou du roi.",
   "Développe le cavalier qui attaque le pion adverse.",
   "Développe le fou sur la diagonale qui vise le pion f adverse."
  ],
  "goal": "Le développement prépare le roque tout en créant des menaces."
 },
 "londres": {
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "line": [
   "d2d4",
   "d7d5",
   "c1f4",
   "g8f6",
   "e2e3"
  ],
  "prompts": [
   "Joue le pion dame au centre.",
   "Sors le fou de la dame avant de fermer sa diagonale.",
   "Soutiens le pion dame avec le pion e."
  ],
  "goal": "Le fou sort avant la formation de la chaîne de pions."
 },
 "roque-2": {
  "fen": "r3k2r/ppp2ppp/2n1bn2/3pp3/3PP3/2N1BN2/PPP2PPP/R3K2R w KQkq - 0 8",
  "line": [
   "e1c1",
   "e8g8",
   "e4d5",
   "f6d5",
   "c3d5"
  ],
  "prompts": [
   "Effectue le grand roque.",
   "Après le roque adverse, capture le pion central.",
   "Reprends avec le cavalier."
  ],
  "goal": "Le grand roque relie le roi à la tour de la colonne d."
 },
 "fianchetto": {
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "line": [
   "g2g3",
   "d7d5",
   "f1g2",
   "g8f6",
   "g1f3"
  ],
  "prompts": [
   "Libère la case de fianchetto du fou du roi.",
   "Place ton fou sur la grande diagonale.",
   "Développe le cavalier du roi pour préparer le roque."
  ],
  "goal": "Le fianchetto nécessite un développement coordonné."
 },
 "fianchetto-b": {
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "line": [
   "b2b3",
   "d7d5",
   "c1b2",
   "g8f6",
   "e2e3"
  ],
  "prompts": [
   "Prépare le fianchetto côté dame.",
   "Place le fou sur la grande diagonale.",
   "Libère le développement du deuxième fou."
  ],
  "goal": "Le fianchetto est possible sur les deux ailes."
 },
 "support-c": {
  "fen": "4k3/8/8/8/3P4/8/2P5/4K3 w - - 0 1",
  "line": [
   "c2c3",
   "e8d7",
   "e1d2",
   "d7d6",
   "d2d3"
  ],
  "prompts": [
   "Protège le pion central avec le pion c.",
   "Rapproche le roi vers le centre.",
   "Active le roi sans rompre la chaîne."
  ],
  "goal": "Le pion d reste soutenu par le pion c."
 },
 "italien-centre": {
  "fen": "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 3",
  "line": [
   "c2c3",
   "g8f6",
   "d2d4",
   "e5d4",
   "c3d4"
  ],
  "prompts": [
   "Prépare la poussée du pion dame avec le pion c.",
   "Ouvre le centre avec le pion dame.",
   "Reconstitue ton centre en reprenant avec le pion c."
  ],
  "goal": "Le pion c prépare puis soutient l’ouverture du centre."
 },
 "fourchette-p": {
  "fen": "7k/8/2r1n3/8/3P4/8/8/7K w - - 0 1",
  "line": [
   "d4d5",
   "e6d4",
   "d5c6"
  ],
  "prompts": [
   "Avance le pion pour attaquer deux pièces.",
   "Le cavalier s’est retiré : capture l’autre cible."
  ],
  "goal": "Une fourchette sans échec suppose de vérifier la réponse adverse."
 },
 "fourchette-f": {
  "fen": "7k/8/4n3/1r6/8/3B4/8/7K w - - 0 1",
  "line": [
   "d3c4",
   "e6d4",
   "c4b5"
  ],
  "prompts": [
   "Joue le fou pour attaquer les deux pièces.",
   "Le cavalier s’est retiré : prends la tour."
  ],
  "goal": "Une double attaque gagne seulement si les menaces persistent."
 },
 "fourchette-t": {
  "fen": "7k/8/8/3b4/6n1/8/3R4/6K1 w - - 0 1",
  "line": [
   "d2d4",
   "g4e3",
   "d4d5"
  ],
  "prompts": [
   "Joue la tour sur l’intersection des deux lignes.",
   "Le cavalier s’éloigne : prends le fou."
  ],
  "goal": "La tour peut attaquer sur deux axes à la fois."
 },
 "relatif": {
  "fen": "7k/8/q7/1n6/8/8/4B3/7K w - - 0 1",
  "line": [
   "e2c4",
   "b5d4",
   "c4a6"
  ],
  "prompts": [
   "Aligne le cavalier et la dame adverse avec ton fou.",
   "Le cavalier a quitté la diagonale : capture la dame."
  ],
  "goal": "Dans un clouage relatif, le déplacement est légal mais peut coûter du matériel."
 },
 "mat-roi-tour2": {
  "fen": "k7/8/8/1K6/8/8/8/6R1 w - - 0 1",
  "line": [
   "b5b6",
   "a8b8",
   "g1g8"
  ],
  "prompts": [
   "Place le roi pour contrôler les cases de fuite.",
   "Mate avec la tour sur la dernière rangée."
  ],
  "goal": "La tour et le roi coordonnent leurs contrôles."
 },
 "mat-deux-tours": {
  "fen": "7k/8/R7/8/8/8/8/1R5K w - - 0 1",
  "line": [
   "a6a7",
   "h8g8",
   "b1b8"
  ],
  "prompts": [
   "Avance la première tour sur l’avant-dernière rangée.",
   "Donne mat avec la deuxième tour sur la dernière rangée."
  ],
  "goal": "Les deux tours travaillent sur des rangées voisines."
 },
 "mate-promo-q": {
  "fen": "7k/p7/5PK1/8/8/8/8/8 w - - 0 1",
  "line": [
   "f6f7",
   "a7a6",
   "f7f8q"
  ],
  "prompts": [
   "Avance le pion sur l’avant-dernière rangée en laissant un coup de pion à l’adversaire.",
   "Promeus en dame pour mater."
  ],
  "goal": "Le roi soutient le mat par promotion."
 },
 "mate-promo-r": {
  "fen": "7k/p7/5PK1/8/8/8/8/8 w - - 0 1",
  "line": [
   "f6f7",
   "a7a5",
   "f7f8r"
  ],
  "prompts": [
   "Avance le pion sur l’avant-dernière rangée.",
   "Promeus en tour pour mater sur la rangée arrière."
  ],
  "goal": "Une promotion en tour peut également donner mat."
 },
 "mate-dame-roi-pat": {
  "fen": "7k/8/4QK2/8/8/8/8/8 w - - 0 1",
  "line": [
   "e6e7",
   "h8g8",
   "e7g7"
  ],
  "prompts": [
   "Place la dame sur l’avant-dernière rangée en laissant une fuite au roi.",
   "Donne mat avec la dame protégée par le roi."
  ],
  "goal": "Sans échec, il faut préserver un coup légal pour éviter le pat."
 },
 "diagonal-block": {
  "fen": "k7/7p/8/4B3/1b6/8/1P6/4K3 w - - 0 1",
  "line": [
   "e5c3",
   "b4c3",
   "b2c3"
  ],
  "prompts": [
   "Interpose le fou sur la diagonale attaquée.",
   "Reprends le fou adverse avec le pion qui protégeait la case."
  ],
  "goal": "Un fou interposé et protégé peut permettre un échange équilibré."
 },
 "decouverte": {
  "fen": "4q2k/7p/8/8/4B3/8/8/4R2K w - - 0 1",
  "line": [
   "e4c2",
   "h7h6",
   "e1e8"
  ],
  "prompts": [
   "Libère la ligne de la tour en reculant ton fou vers {to}.",
   "Capture la dame que la tour attaquait à la découverte."
  ],
  "goal": "Le déplacement d’une pièce ouvre l’attaque d’une autre."
 },
 "double-echec": {
  "fen": "4k3/7p/8/8/8/8/4B3/4R2K w - - 0 1",
  "line": [
   "e2b5",
   "e8d8",
   "e1e8"
  ],
  "prompts": [
   "Déplace le fou pour donner échec tout en libérant la tour.",
   "Continue à utiliser la tour active pour donner un échec."
  ],
  "goal": "Après un double échec, seul un déplacement du roi est possible."
 },
 "defendre": {
  "fen": "k7/8/8/4r3/8/4N3/6K1/7R w - - 0 1",
  "line": [
   "h1e1",
   "e5e3",
   "e1e3"
  ],
  "prompts": [
   "Soutiens le cavalier attaqué avec ta tour.",
   "L’adversaire prend le cavalier : reprends sa tour."
  ],
  "goal": "Une pièce défendue peut être échangée plutôt que perdue gratuitement."
 },
 "defendre-2": {
  "fen": "k7/8/8/4r3/8/4N3/6K1/7R w - - 0 1",
  "line": [
   "h1e1",
   "a8a7",
   "g2f3"
  ],
  "prompts": [
   "Défends le cavalier avec la tour.",
   "Rapproche le roi pour ajouter une protection au cavalier."
  ],
  "goal": "Une pièce peut être défendue sans devoir reculer."
 },
 "sauver-dame": {
  "fen": "7k/8/8/3n4/8/4Q3/8/7K w - - 0 1",
  "line": [
   "e3e1",
   "h8g7",
   "e1e5"
  ],
  "prompts": [
   "Soustrais la dame à l’attaque du cavalier en reculant sur sa colonne.",
   "Après le déplacement du roi, trouve un échec depuis {to}."
  ],
  "goal": "Retirer la dame ne signifie pas renoncer à toute activité."
 },
 "protect-dame-2": {
  "fen": "7k/8/8/3n4/8/4Q3/8/7K w - - 0 1",
  "line": [
   "e3e1",
   "h8g7",
   "e1g3"
  ],
  "prompts": [
   "Retire la dame attaquée par le cavalier.",
   "Réactive la dame sur une ligne d’échec."
  ],
  "goal": "La sécurité de la dame passe avant son activité."
 },
 "echange-centre": {
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "line": [
   "d2d4",
   "d7d5",
   "c2c4",
   "e7e6",
   "c4d5"
  ],
  "prompts": [
   "Place un pion au centre.",
   "Mets le pion dame adverse sous pression.",
   "Choisis l’échange avec le pion c."
  ],
  "goal": "Un échange de pions change la structure et les colonnes accessibles."
 },
 "protect-n-2": {
  "fen": "rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2",
  "line": [
   "b1c3",
   "d7d5",
   "e4d5",
   "f6d5",
   "g1f3"
  ],
  "prompts": [
   "Développe le cavalier pour défendre e4.",
   "Réponds à la contestation du centre par la capture.",
   "Développe l’autre cavalier."
  ],
  "goal": "Le développement prépare les échanges centraux."
 },
 "italien-centre-2": {
  "fen": "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 3",
  "line": [
   "c2c3",
   "d7d6",
   "d2d4",
   "e5d4",
   "c3d4"
  ],
  "prompts": [
   "Prépare d4 avec c3.",
   "Conteste le centre avec ton pion dame.",
   "Reprends avec le pion c."
  ],
  "goal": "Le pion c soutient la reconstruction du centre."
 },
 "rooks-connect": {
  "fen": "4k3/p7/8/8/8/8/6K1/R2B3R w - - 0 1",
  "line": [
   "d1e2",
   "a7a6",
   "a1a5",
   "e8d7",
   "h1h4"
  ],
  "prompts": [
   "Libère la rangée arrière en développant le fou.",
   "Active la tour dame sur {to}.",
   "Active la tour roi sur {to}."
  ],
  "goal": "Les tours communiquent une fois la rangée dégagée."
 },
 "semi-open": {
  "fen": "4k3/3p4/8/8/8/8/P7/R3K3 w - - 0 1",
  "line": [
   "a1d1",
   "e8f7",
   "d1d7"
  ],
  "prompts": [
   "Occupe la colonne semi-ouverte face au pion.",
   "Capture le pion cible avec échec."
  ],
  "goal": "La colonne devient ouverte après la prise du pion."
 },
 "attaque-base": {
  "fen": "7k/8/3p4/4p3/8/8/8/R6K w - - 0 1",
  "line": [
   "a1d1",
   "h8g7",
   "d1d6",
   "g7f7",
   "d6d5"
  ],
  "prompts": [
   "Place la tour face à la base de la chaîne.",
   "Capture la base qui n’est plus protégée.",
   "Attaque maintenant le second pion par la rangée {to}."
  ],
  "goal": "La perte de la base fragilise le pion avancé."
 },
 "majorite": {
  "fen": "7k/p7/8/8/PP6/8/8/7K w - - 0 1",
  "line": [
   "a4a5",
   "a7a6",
   "b4b5",
   "a6b5",
   "a5a6"
  ],
  "prompts": [
   "Avance le pion a de la majorité.",
   "Pousse le pion b pour provoquer un échange.",
   "Avance le pion a devenu passé."
  ],
  "goal": "Les poussées coordonnées et l’échange créent un pion passé."
 },
 "bloquer-isole": {
  "fen": "7k/8/8/3p4/8/5N2/8/7K w - - 0 1",
  "line": [
   "f3d4",
   "h8g7",
   "h1g2"
  ],
  "prompts": [
   "Bloque le pion isolé avec le cavalier.",
   "Active ensuite ton roi sur {to}."
  ],
  "goal": "Le bloqueur empêche le pion isolé d’avancer."
 },
 "couper-roi": {
  "fen": "4k3/8/8/8/8/8/8/R3K3 w - - 0 1",
  "line": [
   "a1a5",
   "e8d7",
   "e1d2"
  ],
  "prompts": [
   "Coupe le roi adverse sur la cinquième rangée de ton camp.",
   "Approche ton roi pour soutenir la tour."
  ],
  "goal": "La tour restreint le roi adverse ; ton roi vient en renfort."
 },
 "roi-devant": {
  "fen": "7k/8/8/8/4K3/4P3/8/8 w - - 0 1",
  "line": [
   "e4e5",
   "h8g7",
   "e5e6",
   "g7g6",
   "e3e4"
  ],
  "prompts": [
   "Place le roi devant son pion.",
   "Gagne du terrain vers les cases clés.",
   "Fais avancer le pion derrière le roi."
  ],
  "goal": "Le roi ouvre la voie au pion."
 },
 "roi-rattrape": {
  "fen": "8/p7/8/8/1p6/8/5K2/7k w - - 0 1",
  "line": [
   "f2e3",
   "b4b3",
   "e3d3",
   "b3b2",
   "d3c2"
  ],
  "prompts": [
   "Rapproche ton roi du trajet du pion b.",
   "Continue vers la colonne b.",
   "Entre dans le voisinage immédiat de la case de promotion."
  ],
  "goal": "Compte les temps, puis vérifie où le roi peut intercepter le pion."
 },
 "roi-rattrape-2": {
  "fen": "8/8/8/8/1p6/8/5K2/7k w - - 0 1",
  "line": [
   "f2e3",
   "b4b3",
   "e3d3",
   "b3b2",
   "d3c2"
  ],
  "prompts": [
   "Rapproche le roi du trajet du pion.",
   "Poursuis vers la colonne b.",
   "Contrôle la case de promotion."
  ],
  "goal": "Le roi atteint le carré à temps."
 },
 "under-check": {
  "fen": "8/p3P3/5k2/8/8/8/8/7K w - - 0 1",
  "line": [
   "e7e8n",
   "f6e7",
   "e8c7",
   "a7a6",
   "c7d5"
  ],
  "prompts": [
   "Sous-promeus en cavalier pour donner échec.",
   "Active le cavalier vers {to}.",
   "Recentre le cavalier sur {to}."
  ],
  "goal": "La promotion en cavalier crée un échec spécifique grâce au saut."
 },
 "pion-course-2": {
  "fen": "k7/6P1/8/8/8/8/p7/7K w - - 0 1",
  "line": [
   "g7g8q",
   "a8b7",
   "g8a2"
  ],
  "prompts": [
   "Promeus le pion avant celui de l’adversaire.",
   "Capture le pion adverse avant sa promotion."
  ],
  "goal": "Une promotion avec échec donne un tempo pour arrêter l’autre pion."
 },
 "tour-pion": {
  "fen": "7k/8/8/8/8/3p4/8/R6K w - - 0 1",
  "line": [
   "a1d1",
   "d3d2",
   "d1d2"
  ],
  "prompts": [
   "Place la tour devant le pion, sur sa colonne.",
   "Capture le pion quand il avance sans protection."
  ],
  "goal": "Bloquer puis capturer est une autre manière de stopper un pion."
 },
 "tour-stop-2": {
  "fen": "7k/8/8/8/8/3p4/P7/R6K w - - 0 1",
  "line": [
   "a1d1",
   "h8g7",
   "d1d3"
  ],
  "prompts": [
   "Bloque le pion en plaçant la tour devant lui.",
   "Capture le pion resté sans soutien."
  ],
  "goal": "Une tour peut bloquer le pion puis le prendre."
 }
};
const M={
"v5-cavalier-centre":["v5-knight-a", "v5-knight-b"],
"v5-contre-echec":["v5-check-a", "v5-check-b"],
"v5-tour-pion-passe":["v5-rook-a", "v5-rook-b"],
 "centre": [
  "centre-a",
  "centre-b"
 ],
 "developpement": [
  "dev-n",
  "protect-n"
 ],
 "roque": [
  "roque-petit",
  "roque-grand"
 ],
 "promotion": [
  "promotion-dame",
  "pion-course"
 ],
 "mat": [
  "mate-dame-roi",
  "mat-roi-tour"
 ],
 "fourchette": [
  "fourchette-r",
  "fourchette-d"
 ],
 "clouage": [
  "clouage",
  "clouage-tour"
 ],
 "prise": [
  "prise-b",
  "tour-capture-2"
 ],
 "colonne": [
  "tour-colonne",
  "tour-double"
 ],
 "opposition": [
  "opposition",
  "opp-dist"
 ],
 "pion-passe": [
  "pion-course",
  "roi-escorte"
 ],
 "chaine": [
  "chaine",
  "pion-soutien"
 ],
 "tour-regles": [
  "tour-trajet",
  "lateral"
 ],
 "fou-regles": [
  "fou-trajet",
  "fou-capture-2"
 ],
 "cavalier-regles": [
  "cavalier-trajet",
  "knight-centre"
 ],
 "dame-regles": [
  "dame-trajet",
  "dame-check"
 ],
 "roi-regles": [
  "roi-trajet",
  "king-flee"
 ],
 "capture-pion": [
  "pion-capture",
  "pion-bloque-2"
 ],
 "en-passant": [
  "passant",
  "prise-passant-2"
 ],
 "parer-echecs": [
  "king-flee",
  "defense-capture"
 ],
 "double-attaque": [
  "dame-double",
  "dame-double"
 ],
 "enfilade": [
  "enfilade",
  "enfilade"
 ],
 "decouverte": [
  "decouverte-echec",
  "decouverte-echec"
 ],
 "couloir": [
  "mate-couloir",
  "mate-couloir2"
 ],
 "interposition": [
  "defense-fou",
  "defense-tour"
 ],
 "capture-echec": [
  "defense-capture",
  "defense-n"
 ],
 "developper-fou": [
  "fou-roi",
  "fou-dame"
 ],
 "recapture": [
  "recapture",
  "italien-centre"
 ],
 "roi-actif": [
  "roi-actif-2",
  "roi-escorte"
 ],
 "pion-protege": [
  "pion-soutien",
  "pion-soutien"
 ],
 "tour-derriere": [
  "tour-derriere",
  "tour-derriere"
 ],
 "avant-poste": [
  "avant-poste",
  "avant-poste"
 ],
 "rupture": [
  "levier-c",
  "levier"
 ],
 "echanger-dames": [
  "echange-dames",
  "dames-2"
 ],
 "tour-septieme": [
  "tour-sept",
  "tour-sept"
 ],
 "pion-exterieur": [
  "pion-exterieur-2",
  "pion-exterieur-2"
 ],
 "pion-double": [
  "pion-pas",
  "pion-pas"
 ],
 "pion-bloque": [
  "pion-bloque-2",
  "pion-bloque-2"
 ],
 "tour-capture": [
  "tour-capture-2",
  "tour-trajet"
 ],
 "fou-capture": [
  "fou-capture-2",
  "fou-trajet"
 ],
 "dame-capture": [
  "dame-trajet",
  "dame-double"
 ],
 "cavalier-capture": [
  "cavalier-trajet",
  "fourchette-r"
 ],
 "roi-capture": [
  "roi-trajet",
  "defense-capture"
 ],
 "tour-echecs": [
  "tour-check",
  "tour-trajet"
 ],
 "dame-echecs": [
  "dame-check",
  "dame-trajet"
 ],
 "fou-echecs": [
  "fou-check",
  "fou-active"
 ],
 "cavalier-echecs": [
  "knight-check",
  "fourchette-r"
 ],
 "echec-fuite": [
  "defense-capture",
  "defense-capture"
 ],
 "promotion-tour": [
  "promotion-tour",
  "promotion-tour"
 ],
 "promotion-fou": [
  "promotion-fou",
  "promotion-fou"
 ],
 "promotion-cavalier": [
  "promotion-cavalier",
  "promotion-cavalier"
 ],
 "open-pion-d": [
  "d-pion",
  "centre-b"
 ],
 "open-fou-roi": [
  "fou-roi",
  "italien"
 ],
 "open-fou-dame": [
  "fou-dame",
  "londres"
 ],
 "open-groque": [
  "roque-grand",
  "roque-2"
 ],
 "open-fianchetto": [
  "fianchetto",
  "fianchetto-b"
 ],
 "open-preparer-c": [
  "support-c",
  "italien-centre"
 ],
 "open-recuperer-centre": [
  "recapture",
  "italien-centre"
 ],
 "fork-pion": [
  "fourchette-p",
  "fourchette-p"
 ],
 "fork-fou": [
  "fourchette-f",
  "fourchette-f"
 ],
 "fork-tour": [
  "fourchette-t",
  "fourchette-t"
 ],
 "fork-cavalier-b": [
  "fourchette-d",
  "fourchette-d"
 ],
 "clouage-relatif": [
  "relatif",
  "relatif"
 ],
 "clouage-tour": [
  "clouage-tour",
  "clouage-tour"
 ],
 "mat-tour-protegee": [
  "mat-roi-tour",
  "mat-roi-tour2"
 ],
 "mat-escaliers": [
  "mat-deux-tours",
  "mat-deux-tours"
 ],
 "mat-promotion": [
  "mate-promo-q",
  "mate-promo-r"
 ],
 "mat-dame-face": [
  "mate-dame-roi",
  "mate-dame-roi-pat"
 ],
 "mat-tour-ligne": [
  "mate-couloir",
  "mate-couloir2"
 ],
 "defense-interposer-fou": [
  "diagonal-block",
  "diagonal-block"
 ],
 "defense-tour": [
  "defense-tour",
  "defense-tour"
 ],
 "defense-cavalier": [
  "defense-n",
  "defense-n"
 ],
 "attaque-decouverte": [
  "decouverte",
  "decouverte"
 ],
 "double-echecs": [
  "double-echec",
  "double-echec"
 ],
 "defendre-piece": [
  "defendre",
  "defendre-2"
 ],
 "sauver-dame": [
  "sauver-dame",
  "protect-dame-2"
 ],
 "open-tension-d4": [
  "centre-tension",
  "echange-centre"
 ],
 "open-cavalier-proteger": [
  "protect-n",
  "protect-n-2"
 ],
 "open-italienne": [
  "italien-centre",
  "italien-centre-2"
 ],
 "open-londres": [
  "londres",
  "fou-dame"
 ],
 "strategy-rooks-connected": [
  "rooks-connect",
  "rooks-connect"
 ],
 "strategy-double-tour": [
  "tour-double",
  "tour-double"
 ],
 "strategy-semi-open": [
  "semi-open",
  "semi-open"
 ],
 "strategy-rook-lateral": [
  "lateral",
  "tour-double"
 ],
 "strategy-cavalier-recentraliser": [
  "knight-centre",
  "cavalier-trajet"
 ],
 "strategy-fou-diagonale": [
  "fou-active",
  "fou-trajet"
 ],
 "strategy-attaque-base": [
  "attaque-base",
  "attaque-base"
 ],
 "strategy-rupture-levier": [
  "levier",
  "levier-c"
 ],
 "strategy-majorite": [
  "majorite",
  "majorite"
 ],
 "strategy-pion-isole": [
  "bloquer-isole",
  "bloquer-isole"
 ],
 "end-tour-coupe": [
  "couper-roi",
  "mat-roi-tour"
 ],
 "end-roi-escorte": [
  "roi-escorte",
  "roi-devant"
 ],
 "end-carre-pion": [
  "roi-rattrape",
  "roi-rattrape-2"
 ],
 "end-opposition-distante": [
  "opp-dist",
  "opp-dist"
 ],
 "end-roi-devant": [
  "roi-devant",
  "roi-devant"
 ],
 "end-promotion-choix": [
  "under-check",
  "under-check"
 ],
 "end-maitrise-pat": [
  "mate-dame-roi-pat",
  "mate-dame-roi-pat"
 ],
 "end-pion-course": [
  "pion-course-2",
  "pion-course"
 ],
 "end-tour-vs-pion": [
  "tour-pion",
  "tour-stop-2"
 ],
 "end-mat-coordination": [
  "mat-roi-tour",
  "mat-roi-tour2"
 ]
};
const Q={
"v5-cavalier-centre":[["Après 1.Cf3, le développement empêche-t-il les poussées centrales ultérieures ?", "Non, il les prépare selon la position", "Oui, les pions centraux sont bloqués définitivement", "Oui, il faut seulement déplacer les cavaliers"], ["Quel pion peut contester d5 en avançant sur c4 ?", "Le pion c", "Le pion h", "Le pion f"], ["Pourquoi les deux suites illustrées peuvent-elles différer ?", "Le choix dépend de la réponse adverse", "Une ouverture ne permet qu’une seule réponse", "Le cavalier change ses règles de déplacement"]],
"v5-contre-echec":[["Que vérifier avant de capturer la pièce qui donne échec avec le roi ?", "La case d’arrivée ne doit pas être attaquée", "La tour doit avoir déjà bougé deux fois", "La dame alliée doit être présente"], ["Si une menace de contre-attaque laisse ton roi en échec, est-elle autorisée ?", "Non, un tel coup est illégal", "Oui si elle gagne une tour", "Oui si elle donne aussi échec"], ["La réponse adverse illustrée après la capture est-elle obligatoirement jouée ?", "Non, elle illustre une suite légale", "Oui, chaque réponse de roi est forcée", "Oui, la capture impose toujours ce déplacement"]],
"v5-tour-pion-passe":[["Quand le pion avance, que permet une tour placée derrière lui sur la même colonne libre ?", "Continuer à le soutenir à distance", "Bloquer son propre trajet", "Transformer le pion en roi"], ["Le placement derrière le pion est-il une règle sans exception ?", "Non, les menaces concrètes peuvent imposer un autre coup", "Oui dans toutes les finales", "Oui même si la tour est immédiatement perdue"], ["Avant de pousser un pion soutenu, quelle vérification reste nécessaire ?", "Calculer les captures, les échecs et les réponses adverses", "Vérifier uniquement la couleur de la case", "Ignorer le roi adverse"]],
 "centre": [
  [
   "Quelles sont les quatre cases du centre immédiat ?",
   "d4, e4, d5, e5",
   "a1, h1, a8, h8",
   "c2, f2, c7, f7"
  ],
  [
   "Un pion en e4 contrôle quelles cases ?",
   "d5 et f5",
   "e5 et e6",
   "d4 et f4"
  ],
  [
   "Pourquoi ne pas chercher à occuper toutes les cases centrales ?",
   "On peut aussi les contrôler à distance",
   "Seuls les rois peuvent les occuper",
   "Une pièce au centre ne peut pas être attaquée"
  ]
 ],
 "developpement": [
  [
   "Quelles cases sont souvent naturelles pour les cavaliers blancs au début ?",
   "c3 et f3",
   "a3 et h3",
   "c1 et f1"
  ],
  [
   "Pourquoi un cavalier en bord est-il généralement moins actif ?",
   "Il contrôle moins de cases",
   "Il ne peut plus sauter",
   "Il doit toujours reculer"
  ],
  [
   "Avant de sortir un cavalier, que vérifier ?",
   "Les menaces et les pièces qu’il attaque ou défend",
   "La couleur de sa case uniquement",
   "Le nombre de coups de dame"
  ]
 ],
 "roque": [
  [
   "Après le petit roque blanc, où sont le roi et la tour ?",
   "Roi g1, tour f1",
   "Roi f1, tour g1",
   "Roi c1, tour d1"
  ],
  [
   "Une tour ayant déjà bougé puis revenu peut-elle roquer ?",
   "Non, le droit de roquer est perdu",
   "Oui si la colonne est libre",
   "Oui si le roi n’a pas bougé"
  ],
  [
   "Si le roi est actuellement en échec, que faire ?",
   "Parer l’échec avant d’envisager un roque ultérieur",
   "Roquer immédiatement",
   "Déplacer la tour seule de deux cases"
  ]
 ],
 "promotion": [
  [
   "Sur quelle rangée un pion blanc doit-il arriver pour promouvoir ?",
   "La huitième",
   "La septième",
   "La première"
  ],
  [
   "Faut-il avoir perdu une dame pour en créer une ?",
   "Non, on peut avoir plusieurs dames",
   "Oui, une seule dame autorisée",
   "Oui, sauf en finale"
  ],
  [
   "Pourquoi choisir la dame le plus souvent ?",
   "Elle combine les mouvements de la tour et du fou",
   "Elle peut sauter les pièces",
   "Elle ne risque jamais le pat"
  ]
 ],
 "mat": [
  [
   "Que vérifier après un échec supposé mat ?",
   "Fuites, captures et interpositions légales",
   "Seulement les déplacements de la dame",
   "Le nombre de pions adverses"
  ],
  [
   "Si une pièce peut bloquer l’échec, est-ce un mat ?",
   "Non, une réponse légale existe",
   "Oui si le roi ne peut pas bouger",
   "Oui si la pièce qui attaque est une dame"
  ],
  [
   "Une position de mat en un demande combien de coups du joueur ?",
   "Un seul",
   "Deux, obligatoirement",
   "Autant que de pièces restantes"
  ]
 ],
 "fourchette": [
  [
   "Quel avantage a le saut du cavalier pour fourcher ?",
   "Il atteint des cases malgré les obstacles",
   "Il peut capturer deux pièces en un seul coup",
   "Il attaque en ligne droite"
  ],
  [
   "Le cavalier attaque le roi et une tour non protégée. Quelle priorité pour l’adversaire ?",
   "Parer l’échec",
   "Sauver la tour avant le roi",
   "Déplacer un pion libre"
  ],
  [
   "Après la réponse du roi, que vérifier ?",
   "Que la deuxième cible reste prenable",
   "Que le cavalier change de couleur deux fois",
   "Que le roi adverse a roqué"
  ]
 ],
 "clouage": [
  [
   "Une pièce clouée à son roi peut-elle bouger sur la ligne ?",
   "Oui si son roi reste protégé",
   "Jamais, même sur la ligne",
   "Toujours, même si le roi est exposé"
  ],
  [
   "Quelle pièce se trouve derrière un clouage absolu ?",
   "Le roi",
   "La dame nécessairement",
   "Un pion"
  ],
  [
   "Comment lever un clouage absolu ?",
   "Déplacer légalement le roi hors de la ligne ou supprimer l’attaque",
   "Jouer la pièce clouée au hasard",
   "Ignorer le roi"
  ]
 ],
 "prise": [
  [
   "Que signifie une pièce non protégée ?",
   "Aucune pièce alliée ne la défend actuellement",
   "Elle ne peut jamais déplacer",
   "Elle est forcément clouée"
  ],
  [
   "Une pièce non protégée est-elle toujours gagnable sans risque ?",
   "Non, il peut y avoir une menace intermédiaire",
   "Oui, toute capture est bonne",
   "Oui si c’est une tour"
  ],
  [
   "Après une capture, que calculer ?",
   "Les recaptures et échecs adverses",
   "Uniquement le matériel avant le coup",
   "Le nombre de cases blanches"
  ]
 ],
 "colonne": [
  [
   "Une colonne avec un pion noir mais aucun blanc est-elle ouverte ?",
   "Non, elle est semi-ouverte pour les blancs",
   "Oui, totalement ouverte",
   "Non, fermée pour les deux camps"
  ],
  [
   "Quelle pièce profite souvent d’une colonne ouverte ?",
   "La tour",
   "Le cavalier uniquement",
   "Le pion bloqué"
  ],
  [
   "Que chercher après avoir occupé une colonne ouverte ?",
   "Des cases d’infiltration sûres",
   "Un déplacement diagonal de la tour",
   "Un échange obligatoire"
  ]
 ],
 "opposition": [
  [
   "En opposition directe, combien de cases séparent les deux rois alignés ?",
   "Une",
   "Aucune",
   "Quatre"
  ],
  [
   "Si les deux rois sont opposés et que l’autre camp doit jouer, qui possède l’opposition ?",
   "Le camp qui n’a pas le trait",
   "Toujours les blancs",
   "Le camp qui doit jouer"
  ],
  [
   "Que peut permettre l’opposition dans une finale de pions ?",
   "Gagner du terrain vers une case clé",
   "Faire un mat avec deux rois",
   "Sauter au-dessus du roi adverse"
  ]
 ],
 "pion-passe": [
  [
   "Que faut-il examiner devant un pion passé ?",
   "Les pions sur sa colonne et les deux colonnes voisines",
   "Les pions derrière lui uniquement",
   "Seulement les rois"
  ],
  [
   "Un pion passé peut-il être arrêté par une pièce ?",
   "Oui, par exemple un roi ou une tour",
   "Non, il est invulnérable",
   "Seulement par un autre pion passé"
  ],
  [
   "Quand accélérer son avancée ?",
   "Si la promotion est possible sans perdre le pion",
   "Dès qu’il est attaqué par une tour",
   "Toujours, même si une capture est forcée"
  ]
 ],
 "chaine": [
  [
   "Dans une chaîne blanche d3-e4, quel pion est à la base ?",
   "d3",
   "e4",
   "Un pion en e5"
  ],
  [
   "Le pion e4 protège-t-il d3 ?",
   "Non, il protège d5 et f5",
   "Oui, vers l’arrière",
   "Oui, sur la même rangée"
  ],
  [
   "Pourquoi une chaîne peut-elle être fragilisée ?",
   "Une attaque de sa base ou un levier adverse",
   "Les pions se soutiennent verticalement",
   "Elle empêche tous les échanges"
  ]
 ],
 "tour-regles": [
  [
   "La tour en a1 peut-elle aller en a6 si le trajet est libre ?",
   "Oui, sur la même colonne",
   "Non, elle doit avancer d’une case",
   "Non, elle doit aller en diagonale"
  ],
  [
   "Une tour en d4 attaque quelle case sur la même rangée ?",
   "h4 si le chemin est libre",
   "e5",
   "c6"
  ],
  [
   "Une pièce alliée se trouve sur le trajet d’une tour. Que peut-elle faire ?",
   "S’arrêter avant l’obstacle",
   "Traverser la pièce",
   "Capturer sa propre pièce"
  ]
 ],
 "fou-regles": [
  [
   "Un fou en c1 peut-il aller en f4 si la diagonale est libre ?",
   "Oui",
   "Non, il avance seulement d’une case",
   "Non, il se déplace horizontalement"
  ],
  [
   "De quelle couleur est la case d’arrivée d’un fou ?",
   "Toujours la même que celle de départ",
   "Toujours l’autre couleur",
   "Cela dépend du nombre de cases"
  ],
  [
   "Une pièce alliée bloque une diagonale. Que fait le fou ?",
   "Il ne peut pas la traverser",
   "Il saute par-dessus",
   "Il capture son allié"
  ]
 ],
 "cavalier-regles": [
  [
   "Quel déplacement est un véritable saut de cavalier ?",
   "Deux cases puis une perpendiculairement",
   "Deux cases en diagonale",
   "Trois cases tout droit"
  ],
  [
   "Depuis b1, quelle case est accessible au cavalier ?",
   "c3",
   "b3",
   "c2"
  ],
  [
   "Que se passe-t-il si des pièces occupent le trajet entre départ et arrivée ?",
   "Le cavalier peut les survoler",
   "Le cavalier est bloqué",
   "Le cavalier les capture toutes"
  ]
 ],
 "dame-regles": [
  [
   "Une dame en d4 peut-elle aller en h4 ?",
   "Oui si le trajet est libre",
   "Non, elle doit aller en diagonale",
   "Non, elle se déplace d’une case"
  ],
  [
   "La dame peut-elle aller de d4 à f6 ?",
   "Oui, en diagonale",
   "Non, déplacement en L uniquement",
   "Non, elle doit rester sur d"
  ],
  [
   "Que se passe-t-il si une pièce alliée bloque sa route ?",
   "La dame ne peut pas la traverser",
   "La dame saute",
   "La dame peut la capturer"
  ]
 ],
 "roi-regles": [
  [
   "De combien de cases le roi se déplace-t-il normalement ?",
   "Une",
   "Deux ou trois",
   "Autant qu’il veut"
  ],
  [
   "Les deux rois peuvent-ils être sur des cases adjacentes ?",
   "Non, ils s’attaqueraient",
   "Oui, s’ils ne capturent pas",
   "Oui, en finale uniquement"
  ],
  [
   "Une case vide suffit-elle pour déplacer le roi ?",
   "Non, elle doit aussi être non attaquée",
   "Oui toujours",
   "Oui si elle est sur une colonne"
  ]
 ],
 "capture-pion": [
  [
   "Depuis e4, quelles cases un pion blanc peut-il capturer ?",
   "d5 et f5",
   "e5 et e6",
   "d3 et f3"
  ],
  [
   "Un pion noir situé en e5 capture vers quelles cases ?",
   "d4 et f4",
   "d6 et f6",
   "e4 et e3"
  ],
  [
   "Une prise diagonale normale vers une case vide est-elle possible ?",
   "Non, sauf la règle spéciale en passant",
   "Oui toujours",
   "Oui si le pion a déjà joué"
  ]
 ],
 "en-passant": [
  [
   "Un pion adverse avance d’une seule case. Peut-on le prendre en passant ?",
   "Non, il faut son double pas",
   "Oui si les pions sont voisins",
   "Oui si le roi est en échec"
  ],
  [
   "Après e5xd6 en passant, de quelle case disparaît le pion noir ?",
   "d5",
   "d6",
   "e5"
  ],
  [
   "Si tu joues un autre coup après le double pas adverse, que se passe-t-il ?",
   "Le droit de prise en passant disparaît",
   "Il reste jusqu’à la fin",
   "Il reste tant que les pions sont voisins"
  ]
 ],
 "parer-echecs": [
  [
   "Le roi en échec peut-il jouer un coup qui ne supprime pas l’attaque ?",
   "Non, ce serait illégal",
   "Oui si le coup gagne une dame",
   "Oui s’il donne lui-même échec"
  ],
  [
   "Quelles parades sont possibles contre une tour à distance ?",
   "Fuite, capture ou interposition légale",
   "Seulement fuir",
   "Seulement roquer"
  ],
  [
   "Un roi en échec peut-il roquer ?",
   "Non",
   "Oui côté dame seulement",
   "Oui si sa tour est protégée"
  ]
 ],
 "double-attaque": [
  [
   "Comment une dame peut-elle viser deux cibles à la fois ?",
   "Sur des lignes ou diagonales différentes",
   "En sautant deux fois",
   "En capturant deux pièces simultanément"
  ],
  [
   "Si une cible est le roi, que doit faire l’adversaire ?",
   "Parer l’échec",
   "Sauver l’autre pièce d’abord",
   "Proposer une nulle automatiquement"
  ],
  [
   "Avant de jouer une double attaque de dame, que vérifier ?",
   "Que la dame ne soit pas capturable sans compensation",
   "Que le roi ait roqué",
   "Que les cibles soient de même couleur de case"
  ]
 ],
 "enfilade": [
  [
   "Que révèle la fuite de la pièce de devant ?",
   "Une cible placée derrière elle",
   "Une case de promotion",
   "Une attaque de cavalier nécessairement"
  ],
  [
   "Quelle différence avec un clouage absolu ?",
   "Dans l’enfilade le roi est devant la seconde cible",
   "Dans l’enfilade le roi est toujours derrière",
   "Aucune différence"
  ],
  [
   "Quelle pièce peut créer une enfilade sur une colonne ?",
   "Une tour",
   "Un cavalier",
   "Un pion seul"
  ]
 ],
 "decouverte": [
  [
   "Dans un échec à la découverte, qui donne l’échec ?",
   "La pièce dont on a dégagé la ligne",
   "Toujours la pièce déplacée",
   "Le roi allié"
  ],
  [
   "Que doit faire la pièce qui masque la ligne ?",
   "Quitter le rayon d’attaque",
   "Rester devant l’attaquant",
   "Capturer la tour alliée"
  ],
  [
   "Pourquoi l’adversaire ne peut-il pas répondre à une autre menace en premier ?",
   "Son roi est en échec",
   "Il est forcément mat",
   "Il a perdu ses droits de roque"
  ]
 ],
 "couloir": [
  [
   "Qu’est-ce qui enferme typiquement le roi dans le mat du couloir ?",
   "Ses propres pions sur la rangée devant lui",
   "Un cavalier allié au centre",
   "Une tour adverse derrière ses pions"
  ],
  [
   "Où la tour donne-t-elle généralement le mat du couloir ?",
   "Sur la dernière rangée du roi",
   "Sur la quatrième rangée",
   "Sur une diagonale"
  ],
  [
   "Si le roi peut fuir par une case libre et sûre, est-ce un mat du couloir ?",
   "Non",
   "Oui si la tour est protégée",
   "Oui si les pions n’ont pas bougé"
  ]
 ],
 "interposition": [
  [
   "Une interposition doit se placer où ?",
   "Entre l’attaquant à distance et le roi",
   "Derrière le roi",
   "Sur n’importe quelle case de la ligne"
  ],
  [
   "Peut-on interposer si l’attaquant est sur une case adjacente au roi ?",
   "Non, aucune case entre les deux",
   "Oui avec un pion",
   "Oui uniquement avec une dame"
  ],
  [
   "Après interposition, que vérifier ?",
   "Que le roi ne soit plus attaqué",
   "Que le fou contrôle le centre",
   "Que la pièce reste sur sa rangée de départ"
  ]
 ],
 "capture-echec": [
  [
   "Le roi peut-il prendre la pièce qui l’attaque si elle est défendue ?",
   "Non si la case est attaquée",
   "Oui, une capture de roi passe toujours",
   "Oui si c’est une tour"
  ],
  [
   "Une autre pièce peut-elle prendre l’attaquant ?",
   "Oui si cela supprime tout échec",
   "Non, seul le roi peut",
   "Oui même si le roi reste en échec"
  ],
  [
   "Après avoir capturé l’attaquant, quel test est essentiel ?",
   "Vérifier toutes les attaques restantes contre le roi",
   "Vérifier uniquement la valeur de l’attaquant",
   "Vérifier si on peut roquer immédiatement"
  ]
 ],
 "developper-fou": [
  [
   "Quel coup libère souvent le fou f1 ?",
   "Avancer le pion e",
   "Avancer le pion a",
   "Déplacer la tour h1"
  ],
  [
   "Pourquoi choisir une diagonale active ?",
   "Pour influencer le centre et des cibles utiles",
   "Pour enfermer son fou",
   "Pour changer la couleur de ses cases"
  ],
  [
   "Faut-il sortir un fou sur une case où il sera pris gratuitement ?",
   "Non, vérifier la sécurité",
   "Oui pour développer vite",
   "Oui si c’est avant le roque"
  ]
 ],
 "recapture": [
  [
   "Que signifie recapturer ?",
   "Reprendre après une prise adverse",
   "Jouer deux fois de suite",
   "Refuser tout échange"
  ],
  [
   "Une recapture est-elle obligatoire ?",
   "Non, sauf si c’est l’unique parade légale à un échec",
   "Oui, toujours",
   "Oui si un pion a été pris"
  ],
  [
   "Après c3xd4, quel type de ligne a changé ?",
   "La colonne c est libérée du pion qui a capturé",
   "La colonne e est automatiquement ouverte",
   "Aucune structure ne change"
  ]
 ],
 "roi-actif": [
  [
   "Quand le roi peut-il souvent quitter son abri ?",
   "Quand les menaces des pièces lourdes diminuent",
   "Dès le premier coup de la partie",
   "Quand il est en échec sans parades"
  ],
  [
   "Comment un roi actif aide-t-il un pion ?",
   "En contrôlant ses cases d’avance",
   "En sautant par-dessus le pion",
   "En le déplaçant de deux cases"
  ],
  [
   "Quelle règle reste valable en finale ?",
   "Le roi ne peut jamais entrer en échec",
   "Le roi peut ignorer les attaques",
   "Les deux rois peuvent se toucher"
  ]
 ],
 "pion-protege": [
  [
   "Qu’est-ce qu’un pion passé protégé ?",
   "Un pion passé défendu par un pion allié",
   "Un pion passé sur sa case initiale",
   "Un pion protégé par le roi adverse"
  ],
  [
   "Dans une chaîne d4-e5 blanche, quel pion soutient e5 ?",
   "d4",
   "e5 lui-même",
   "d5"
  ],
  [
   "Pourquoi conserver le pion de soutien ?",
   "Pour empêcher que le pion avancé soit gagné facilement",
   "Pour empêcher sa promotion",
   "Pour bloquer sa colonne"
  ]
 ],
 "tour-derriere": [
  [
   "Une tour derrière un pion allié sur la même colonne fait quoi ?",
   "Elle le soutient en remontant sa colonne",
   "Elle bloque toujours son avance",
   "Elle l’attaque comme une pièce ennemie"
  ],
  [
   "Si le pion avance et que la colonne reste libre, que devient le soutien ?",
   "Il se maintient à distance",
   "Il disparaît nécessairement",
   "Il change de couleur"
  ],
  [
   "Que vérifier avant de placer la tour derrière le pion ?",
   "La sécurité de la tour et les attaques adverses",
   "Seulement le nombre de cases",
   "Si le cavalier adverse a bougé"
  ]
 ],
 "avant-poste": [
  [
   "Quelle pièce bénéficie souvent d’un avant-poste ?",
   "Un cavalier",
   "Un pion qui recule",
   "Un roi adverse"
  ],
  [
   "Qu’est-ce qui peut chasser un cavalier de son avant-poste ?",
   "Un pion adverse capable de l’attaquer",
   "Le simple fait qu’il soit au centre",
   "Une promotion alliée"
  ],
  [
   "Pourquoi un soutien de pion est-il précieux ?",
   "Le cavalier peut rester actif sans être facilement gagné",
   "Il rend le cavalier absolument invincible",
   "Il permet une capture en L au pion"
  ]
 ],
 "rupture": [
  [
   "Lors d’une rupture, quelle structure cherche-t-on à modifier ?",
   "La chaîne ou le centre de pions",
   "La disposition des pièces dans la boîte",
   "Les droits de roque uniquement"
  ],
  [
   "Après la poussée de rupture, que peut faire l’adversaire ?",
   "Capturer, avancer ou maintenir la tension",
   "Toujours capturer obligatoirement",
   "Jamais répondre par un pion"
  ],
  [
   "Pourquoi calculer la recapture ?",
   "Les lignes ouvertes peuvent favoriser un camp",
   "Une recapture donne toujours mat",
   "Elle ne change pas la position"
  ]
 ],
 "echanger-dames": [
  [
   "Quelle position obtient-on souvent après un échange de dames ?",
   "Une position simplifiée avec moins de menaces directes",
   "Un mat automatique",
   "Une obligation de roquer"
  ],
  [
   "Quand refuser l’échange de dames peut-il être judicieux ?",
   "Si garder sa dame maintient une attaque avantageuse",
   "Toujours quand on est en tête",
   "Jamais, les échanges sont obligatoires"
  ],
  [
   "Avant de proposer l’échange, que comparer ?",
   "La finale obtenue et l’activité restante",
   "Seulement la valeur identique des dames",
   "La couleur des cases des dames"
  ]
 ],
 "tour-septieme": [
  [
   "Pour les blancs, quelle rangée est la septième ?",
   "La rangée 7",
   "La rangée 2",
   "La rangée 1"
  ],
  [
   "Pourquoi une tour sur la septième peut-elle être active ?",
   "Elle menace plusieurs pions adverses horizontalement",
   "Elle peut se déplacer en diagonale",
   "Elle est toujours protégée par le roi"
  ],
  [
   "Avant d’infiltrer la tour, que vérifier ?",
   "Qu’elle ne soit pas piégée ou capturée",
   "Que tous les pions soient promus",
   "Que le roi adverse soit sur la colonne a"
  ]
 ],
 "pion-exterieur": [
  [
   "Qu’appelle-t-on un pion passé extérieur ?",
   "Un pion passé éloigné des autres pions",
   "Tout pion situé au centre",
   "Un pion qui ne peut plus avancer"
  ],
  [
   "Pourquoi peut-il détourner le roi adverse ?",
   "Il oblige le roi à se rapprocher de son aile",
   "Il interdit au roi de bouger",
   "Il donne échec à distance"
  ],
  [
   "Quel avantage chercher sur l’autre aile ?",
   "Créer une invasion ou une seconde menace",
   "Déplacer tous ses pions vers le pion extérieur",
   "Faire reculer son pion passé"
  ]
 ],
 "pion-double": [
  [
   "Le pion blanc peut-il avancer e2-e4 si e3 est occupée ?",
   "Non",
   "Oui si e4 est libre",
   "Oui si e3 contient un ennemi"
  ],
  [
   "Depuis e4, peut-il encore jouer e4-e6 ?",
   "Non",
   "Oui si les cases sont libres",
   "Oui après une capture"
  ],
  [
   "Quelle conséquence spéciale un double pas peut-il créer ?",
   "Un droit immédiat de prise en passant",
   "Une promotion",
   "Un droit de roque"
  ]
 ],
 "pion-bloque": [
  [
   "Que fait un pion si une pièce occupe sa case avant ?",
   "Il ne peut pas avancer droit",
   "Il peut la capturer droit",
   "Il saute par-dessus"
  ],
  [
   "Une pièce ennemie se trouve sur une diagonale avant librement accessible. Que peut faire le pion bloqué ?",
   "La capturer",
   "Reculer",
   "Sauter de deux cases"
  ],
  [
   "Un pion bloqué a-t-il forcément perdu toute mobilité ?",
   "Non, une capture diagonale peut être possible",
   "Oui toujours",
   "Non, il peut avancer au travers de l’obstacle"
  ]
 ],
 "tour-capture": [
  [
   "Une tour en a1 peut-elle capturer en a5 si la colonne est libre ?",
   "Oui",
   "Non, seulement sur a2",
   "Non, elle capture en diagonale"
  ],
  [
   "Si un pion allié se trouve en a3, peut-elle prendre en a5 ?",
   "Non, le trajet est bloqué",
   "Oui, elle le survole",
   "Oui, les deux pièces disparaissent"
  ],
  [
   "Après la capture, où se trouve la tour ?",
   "Sur la case de la pièce capturée",
   "Sur sa case de départ",
   "Sur la case derrière la cible"
  ]
 ],
 "fou-capture": [
  [
   "Un fou en c2 peut-il prendre en f5 si la diagonale est libre ?",
   "Oui",
   "Non, il ne capture que sur c3",
   "Non, il capture en ligne horizontale"
  ],
  [
   "Une pièce ennemie bloque la diagonale avant une autre cible. Quelle pièce peut être prise ?",
   "La première pièce ennemie",
   "La deuxième en sautant la première",
   "Les deux à la fois"
  ],
  [
   "Après la capture, la couleur de case du fou change-t-elle ?",
   "Non",
   "Oui toujours",
   "Oui si le fou capture une tour"
  ]
 ],
 "dame-capture": [
  [
   "Une dame peut-elle prendre sur sa colonne ?",
   "Oui si aucune pièce ne bloque",
   "Non, uniquement en diagonale",
   "Oui en sautant un pion"
  ],
  [
   "Une dame en c2 peut-elle prendre en e4 si le trajet est libre ?",
   "Oui, en diagonale",
   "Non, ce serait un saut de cavalier",
   "Non, uniquement en ligne droite"
  ],
  [
   "Après avoir pris une tour, que faut-il vérifier ?",
   "Si la dame peut être recapturée",
   "Si la tour prise peut roquer",
   "Si la dame a changé de couleur"
  ]
 ],
 "cavalier-capture": [
  [
   "Un cavalier depuis d3 peut-il prendre une pièce en e5 ?",
   "Oui",
   "Non, e5 est trop loin",
   "Non, il doit aller droit"
  ],
  [
   "Que doit contenir sa case d’arrivée pour une capture ?",
   "Une pièce adverse",
   "Une pièce alliée",
   "Une case vide"
  ],
  [
   "Si une autre pièce ennemie se trouve sur son trajet, disparaît-elle ?",
   "Non, seule la pièce sur la case d’arrivée est prise",
   "Oui, les deux sont prises",
   "Oui seulement si c’est un pion"
  ]
 ],
 "roi-capture": [
  [
   "Un roi peut-il capturer une pièce à deux cases de lui ?",
   "Non, seulement une case adjacente hors roque",
   "Oui si elle n’est pas défendue",
   "Oui en diagonale"
  ],
  [
   "Pourquoi le roi ne peut-il pas prendre un pion protégé ?",
   "Il entrerait sur une case attaquée",
   "Le pion serait promu",
   "La capture serait une prise en passant"
  ],
  [
   "Une pièce adverse adjacente non défendue peut-elle être prise ?",
   "Oui si aucune autre attaque ne vise la case",
   "Non, un roi ne capture jamais",
   "Oui même si le roi adverse contrôle la case"
  ]
 ],
 "tour-echecs": [
  [
   "Pour donner échec, où doit se trouver le roi adverse par rapport à la tour ?",
   "Sur une même rangée ou colonne libre",
   "En diagonale seulement",
   "À deux cases et une de côté"
  ],
  [
   "Une pièce se place entre la tour et le roi. Que devient l’échec ?",
   "Il est paré si aucune autre attaque ne subsiste",
   "Il continue à travers la pièce",
   "Le roi est automatiquement mat"
  ],
  [
   "Comment poursuivre un échec de tour ?",
   "Calculer les fuites, captures et interpositions",
   "Jouer systématiquement la tour en diagonale",
   "Ignorer la réponse adverse"
  ]
 ],
 "dame-echecs": [
  [
   "La dame peut-elle donner échec le long d’une diagonale ?",
   "Oui si elle est libre",
   "Non, uniquement sur une colonne",
   "Oui en sautant une pièce"
  ],
  [
   "Si l’adversaire interpose une pièce sur sa ligne, que se passe-t-il ?",
   "L’échec peut être paré",
   "La dame attaque à travers toute pièce",
   "La dame est automatiquement promue"
  ],
  [
   "Donner échec avec la dame près du roi exige quoi ?",
   "Vérifier qu’elle ne peut pas être prise sans compensation",
   "Qu’elle soit sur la rangée de départ",
   "Que le roi adverse soit forcément mat"
  ]
 ],
 "fou-echecs": [
  [
   "Sur quelle ligne un fou donne-t-il échec ?",
   "Une diagonale libre jusqu’au roi",
   "Une colonne libre",
   "Une rangée libre"
  ],
  [
   "Une interposition est-elle possible contre un fou à distance ?",
   "Oui si elle supprime l’échec",
   "Non, le fou saute",
   "Oui même si le roi reste attaqué"
  ],
  [
   "Si le roi quitte la diagonale, que vérifier ?",
   "Si une nouvelle attaque est possible sans perdre le fou",
   "Si le roi a changé de couleur de pièce",
   "Si le fou a le droit de roquer"
  ]
 ],
 "cavalier-echecs": [
  [
   "Pourquoi ne peut-on pas bloquer un échec de cavalier ?",
   "Il attaque directement sa case cible en sautant",
   "Il attaque sur toutes les colonnes",
   "Il est toujours protégé"
  ],
  [
   "Pourquoi le roi ne peut-il pas prendre directement le cavalier qui lui donne échec ?",
   "Le cavalier attaque à une distance de saut en L",
   "Le cavalier est toujours défendu",
   "Le roi ne peut jamais capturer"
  ],
  [
   "Quel est le rôle d’une autre pièce dans la défense ?",
   "Elle peut capturer le cavalier si cela pare l’échec",
   "Elle peut bloquer son trajet",
   "Elle peut ignorer l’échec"
  ]
 ],
 "echec-fuite": [
  [
   "Si la tour qui donne échec est en prise, quelle solution envisager ?",
   "La capturer si le roi reste sûr",
   "Roquer dans l’échec",
   "Avancer un pion sans parer"
  ],
  [
   "Si elle est protégée et que le roi ne peut pas la prendre, que chercher ?",
   "Une fuite sûre, une autre capture ou une interposition légale",
   "Une capture illégale quand même",
   "Une obligation de perdre la partie"
  ],
  [
   "Pourquoi vérifier la case de capture ?",
   "Une autre pièce peut la défendre",
   "La tour change de valeur",
   "Le roi ne peut jamais prendre"
  ]
 ],
 "promotion-tour": [
  [
   "Une tour promue se déplace comment ?",
   "En ligne droite horizontale ou verticale",
   "En diagonale",
   "En L"
  ],
  [
   "Peut-on promouvoir en tour même avec deux tours déjà présentes ?",
   "Oui",
   "Non",
   "Uniquement si une tour a été capturée"
  ],
  [
   "Pourquoi choisir parfois une tour plutôt qu’une dame ?",
   "Pour éviter un pat dans certaines positions",
   "Pour acquérir le déplacement diagonal",
   "Pour déplacer deux pièces"
  ]
 ],
 "promotion-fou": [
  [
   "Un fou promu peut-il quitter la couleur de sa case de promotion ?",
   "Non",
   "Oui après un échec",
   "Oui après une capture"
  ],
  [
   "Peut-on choisir le fou même si on possède déjà deux fous ?",
   "Oui",
   "Non",
   "Seulement après avoir perdu une dame"
  ],
  [
   "Quel déplacement aura le nouveau fou ?",
   "Diagonal sans sauter",
   "Horizontal et vertical",
   "En L"
  ]
 ],
 "promotion-cavalier": [
  [
   "Un cavalier promu peut-il donner un échec que la dame ne donnerait pas ?",
   "Oui, grâce à son saut en L",
   "Non, la dame possède tous ses déplacements",
   "Seulement si le roi est adjacent"
  ],
  [
   "Peut-on choisir le cavalier même avec deux cavaliers ?",
   "Oui",
   "Non",
   "Seulement si le pion a capturé"
  ],
  [
   "Quel mouvement devient possible après la promotion en cavalier ?",
   "Sauter en L",
   "Avancer comme un pion",
   "Se déplacer en ligne droite sans limite"
  ]
 ],
 "open-pion-d": [
  [
   "Quelles cases le pion blanc en d4 contrôle-t-il ?",
   "c5 et e5",
   "d5 et d6",
   "c3 et e3"
  ],
  [
   "Quel fou est libéré par d2-d4 ?",
   "Le fou de la dame en c1",
   "Le fou du roi en f1",
   "Aucun"
  ],
  [
   "Quelle poussée peut contester le pion d5 noir ?",
   "c2-c4",
   "h2-h3",
   "a2-a3"
  ]
 ],
 "open-fou-roi": [
  [
   "Depuis f1, quelle diagonale est ouverte par e2-e4 ?",
   "f1-e2-d3-c4",
   "f1-g2-h3 uniquement",
   "f1-f8"
  ],
  [
   "Quelle cible le fou en c4 vise-t-il souvent ?",
   "f7 si la diagonale est libre",
   "a7",
   "h7"
  ],
  [
   "Pourquoi développer ce fou avant de roquer ?",
   "Il libère f1 tout en devenant actif",
   "Il assure que le roque est toujours légal",
   "Il permet au roi de roquer de trois cases"
  ]
 ],
 "open-fou-dame": [
  [
   "Quel fou commence en c1 chez les blancs ?",
   "Le fou de la dame",
   "Le fou du roi",
   "Le cavalier de la dame"
  ],
  [
   "Quelle diagonale s’ouvre après d2-d4 ?",
   "c1-d2-e3-f4",
   "c1-b2-a3 seulement",
   "c1-c8"
  ],
  [
   "Pourquoi développer le fou avant e3 dans une structure de Londres ?",
   "Pour éviter que le pion e ne bloque sa diagonale",
   "Pour permettre au fou de sauter",
   "Pour préparer un déplacement du fou en L"
  ]
 ],
 "open-groque": [
  [
   "Après le grand roque blanc, où sont roi et tour ?",
   "Roi c1, tour d1",
   "Roi g1, tour f1",
   "Roi b1, tour c1"
  ],
  [
   "Quelles cases doivent être libres entre roi et tour côté dame blanc ?",
   "b1, c1, d1",
   "f1, g1",
   "a2, b2, c2"
  ],
  [
   "Le fait que b1 soit attaquée interdit-il à lui seul le grand roque blanc ?",
   "Non, le roi ne traverse pas b1",
   "Oui toujours",
   "Oui parce que la tour traverse b1"
  ]
 ],
 "open-fianchetto": [
  [
   "Comment réaliser un fianchetto côté roi blanc ?",
   "g3 puis Fg2",
   "e4 puis Fc4",
   "d4 puis Ff4"
  ],
  [
   "Quelle grande diagonale le fou g2 vise-t-il ?",
   "g2-f3-e4-d5-c6-b7-a8",
   "g2-h2",
   "g2-g8"
  ],
  [
   "Que risque-t-on si l’on échange le fou de fianchetto près de son roi ?",
   "Des cases de sa couleur peuvent s’affaiblir",
   "Le roi perd automatiquement le roque",
   "Les pions ne peuvent plus avancer"
  ]
 ],
 "open-preparer-c": [
  [
   "Quel pion central un pion blanc en c3 soutient-il directement ?",
   "d4",
   "d2",
   "c4"
  ],
  [
   "Que peut apporter c3 après le développement du fou ?",
   "Un soutien au centre et la possibilité de reprendre en d4",
   "Un roque immédiat",
   "Un contrôle de h8"
  ],
  [
   "Quel compromis implique c3 ?",
   "La case c3 n’est plus disponible pour le cavalier b1",
   "Il interdit définitivement le développement du cavalier",
   "Il ferme toutes les diagonales"
  ]
 ],
 "open-recuperer-centre": [
  [
   "Après d4xc5, où se retrouve le pion blanc d ?",
   "c5",
   "d5",
   "c4"
  ],
  [
   "Pourquoi vérifier l’ouverture des colonnes après une recapture ?",
   "La structure et l’activité des tours peuvent changer",
   "Les tours perdent leurs mouvements légaux",
   "La recapture annule le roque"
  ],
  [
   "Une recapture par un pion est-elle toujours préférable à une recapture par une pièce ?",
   "Non, cela dépend de la structure et des menaces",
   "Oui toujours",
   "Non, elle est toujours mauvaise"
  ]
 ],
 "fork-pion": [
  [
   "Depuis d5, quelles cases attaque un pion blanc ?",
   "c6 et e6",
   "d6 et d7",
   "c4 et e4"
  ],
  [
   "Quand une poussée de pion devient-elle une fourchette ?",
   "Quand elle attaque deux cibles en diagonale",
   "Quand elle avance de deux cases",
   "Quand elle ferme une colonne"
  ],
  [
   "Que faire si une cible s’échappe ?",
   "Calculer la capture de l’autre cible",
   "Capturer les deux pièces en même temps",
   "Reculer le pion"
  ]
 ],
 "fork-fou": [
  [
   "Comment un fou peut-il attaquer deux pièces ?",
   "Sur deux diagonales partant de sa case",
   "Sur une ligne horizontale et une colonne",
   "En sautant par-dessus elles"
  ],
  [
   "Que vérifier sur les deux diagonales ?",
   "Qu’aucune pièce ne masque les cibles",
   "Que les deux cibles soient de couleurs de cases différentes",
   "Que le fou puisse aller en ligne droite"
  ],
  [
   "Si l’une des pièces fuit après la fourchette ?",
   "Examiner si l’autre cible reste prenable",
   "Le fou ne peut plus bouger",
   "La deuxième capture est obligatoire"
  ]
 ],
 "fork-tour": [
  [
   "Comment une tour peut-elle attaquer simultanément deux pièces ?",
   "En se plaçant à l’intersection de leurs lignes",
   "En attaquant en diagonale",
   "En sautant deux fois"
  ],
  [
   "Une pièce qui s’interpose peut-elle casser une des attaques ?",
   "Oui",
   "Non, la tour saute",
   "Non, une fourchette est forcément mat"
  ],
  [
   "Avant de prendre l’autre cible, que vérifier ?",
   "La sécurité de la tour et la recapture",
   "Que le cavalier adverse ait roqué",
   "La couleur de la nouvelle case"
  ]
 ],
 "fork-cavalier-b": [
  [
   "Pourquoi viser le roi et la dame ensemble ?",
   "Le roi doit se sauver avant la dame",
   "La dame ne peut jamais bouger",
   "Le cavalier capture les deux à la fois"
  ],
  [
   "Quelle pièce est généralement la plus précieuse après le roi ?",
   "La dame",
   "Le pion",
   "Le cavalier"
  ],
  [
   "Après la fuite du roi, que vérifier avant de prendre la dame ?",
   "Que la dame soit toujours accessible et que la capture soit légale",
   "Que le cavalier ait changé d’aile",
   "Que le roi n’ait plus de tour"
  ]
 ],
 "clouage-relatif": [
  [
   "Qu’est-ce qui se trouve derrière une pièce relativement clouée ?",
   "Une pièce de valeur autre que le roi",
   "Toujours le roi",
   "Une case vide uniquement"
  ],
  [
   "Le déplacement d’une pièce relativement clouée est-il parfois bon ?",
   "Oui, si une tactique compense la cible menacée",
   "Non, il est illégal",
   "Oui, sans calcul nécessaire"
  ],
  [
   "Comment exploiter ce clouage ?",
   "Augmenter la pression ou prendre la cible si la ligne se libère",
   "Faire roquer le roi adverse",
   "Déplacer la pièce ennemie soi-même"
  ]
 ],
 "clouage-tour": [
  [
   "Quel alignement permet un clouage de tour absolu ?",
   "Tour, pièce ennemie, roi ennemi sur une même ligne",
   "Trois pièces sur une diagonale",
   "Tour et roi distants d’un saut de cavalier"
  ],
  [
   "Un cavalier cloué sur la colonne e peut-il sauter ailleurs ?",
   "Non si cela expose son roi",
   "Oui, le saut annule le clouage",
   "Oui, à condition de donner échec"
  ],
  [
   "Que vérifier avant de capturer la pièce clouée ?",
   "Sa protection et les réponses du roi",
   "Si le cavalier a déjà bougé",
   "Si toutes les colonnes sont ouvertes"
  ]
 ],
 "mat-tour-protegee": [
  [
   "Quand une tour mate à distance, pourquoi le roi allié compte-t-il ?",
   "Il contrôle les cases de fuite",
   "Il transforme la tour en dame",
   "Il donne deux coups consécutifs"
  ],
  [
   "La tour doit-elle être adjacente au roi ennemi pour le mater ?",
   "Non, elle peut mater à distance",
   "Oui toujours",
   "Seulement si elle est sur une diagonale"
  ],
  [
   "Si le roi adverse peut se rapprocher et capturer la tour, que vérifier ?",
   "Que la tour soit protégée ou hors d’atteinte",
   "Que la tour soit sur une case blanche",
   "Que le roi allié soit au coin"
  ]
 ],
 "mat-escaliers": [
  [
   "Comment deux tours se répartissent-elles les rôles ?",
   "Une coupe les fuites, l’autre donne échec",
   "Les deux doivent rester sur la même case",
   "Une se déplace en diagonale"
  ],
  [
   "Pourquoi avancer progressivement les tours ?",
   "Pour repousser le roi vers un bord",
   "Pour obliger le roi allié à reculer",
   "Pour créer un pion passé"
  ],
  [
   "Que vérifier avant de déplacer une tour vers le roi ?",
   "Qu’il ne puisse pas la capturer",
   "Que l’autre tour soit en a1",
   "Que l’échiquier soit vide"
  ]
 ],
 "mat-promotion": [
  [
   "Une promotion en dame qui donne échec est-elle toujours mat ?",
   "Non, il faut vérifier toutes les parades",
   "Oui toujours",
   "Seulement si le pion a avancé de deux cases"
  ],
  [
   "Quelle pièce peut contrôler une rangée entière après promotion ?",
   "Une tour ou une dame",
   "Un cavalier uniquement",
   "Un pion"
  ],
  [
   "Dans un mat par promotion, quel rôle peut jouer le roi allié ?",
   "Couvrir les cases de fuite",
   "Se placer en échec",
   "Promouvoir lui-même"
  ]
 ],
 "mat-dame-face": [
  [
   "Une dame non protégée peut-elle être prise par un roi adjacent ?",
   "Oui si la case est sûre pour ce roi",
   "Non, une dame est intouchable",
   "Oui même si elle est défendue"
  ],
  [
   "Pourquoi rapprocher le roi allié ?",
   "Pour soutenir la dame et contrôler les fuites",
   "Pour donner le droit de roquer",
   "Pour changer la couleur de la dame"
  ],
  [
   "Si la dame donne échec et le roi dispose d’une fuite légale ?",
   "Ce n’est pas encore mat",
   "C’est un mat en un",
   "C’est un pat"
  ]
 ],
 "mat-tour-ligne": [
  [
   "Quelle pièce donne classiquement l’échec sur la rangée arrière ?",
   "Une tour",
   "Un pion depuis la deuxième rangée",
   "Un cavalier en a1"
  ],
  [
   "Qu’est-ce qu’une case de fuite ?",
   "Une case non attaquée où le roi peut se déplacer légalement",
   "Une case vide quelconque",
   "Une case occupée par une pièce alliée"
  ],
  [
   "Pourquoi vérifier les interpositions avant d’annoncer mat ?",
   "Une pièce adverse pourrait couper la ligne de la tour",
   "Une tour ne donne jamais échec de loin",
   "Le roi peut traverser les pions"
  ]
 ],
 "defense-interposer-fou": [
  [
   "Sur quelle case doit se placer le fou pour parer un échec diagonal ?",
   "Une case entre le roi et l’attaquant sur la diagonale",
   "N’importe quelle case de sa couleur",
   "Derrière le roi"
  ],
  [
   "Peut-on interposer un fou si sa diagonale de déplacement est bloquée ?",
   "Non",
   "Oui s’il y a échec",
   "Oui, seulement sur c3"
  ],
  [
   "Après l’interposition, quel risque anticiper ?",
   "La capture du fou interposé",
   "La promotion immédiate du fou",
   "Un changement de couleur de case"
  ]
 ],
 "defense-tour": [
  [
   "En interposant une tour contre une tour adverse, quel événement est possible ?",
   "Un échange des tours",
   "Un saut de tour",
   "Une prise en passant"
  ],
  [
   "Pourquoi contrôler la protection de la case d’interposition ?",
   "Pour prévoir une capture et une reprise",
   "Pour rendre le roi intouchable",
   "Pour changer la valeur de la tour"
  ],
  [
   "Une interposition est-elle légale si un second échec reste ?",
   "Non",
   "Oui si la tour est protégée",
   "Oui si elle donne échec au roi adverse"
  ]
 ],
 "defense-cavalier": [
  [
   "Le cavalier peut-il capturer une pièce qui donne échec malgré un obstacle intermédiaire ?",
   "Oui si son saut est légal et supprime l’échec",
   "Non, il ne peut pas sauter en défense",
   "Oui même si le roi reste en échec"
  ],
  [
   "Que vérifier si le cavalier est cloué à son propre roi ?",
   "Que la capture n’expose pas le roi à un autre échec",
   "Qu’il donne forcément mat",
   "Qu’il change de couleur"
  ],
  [
   "Que faire si la capture est impossible ?",
   "Chercher une autre parade légale",
   "Ignorer l’échec",
   "Bouger le cavalier quand même"
  ]
 ],
 "attaque-decouverte": [
  [
   "Quelle pièce devient active après le déplacement du fou qui masque une tour ?",
   "La tour dont la ligne est libérée",
   "Le roi adverse",
   "Le pion derrière le roi"
  ],
  [
   "Une attaque à la découverte doit-elle donner échec ?",
   "Non, elle peut viser une autre pièce",
   "Oui toujours",
   "Oui, sauf en finale"
  ],
  [
   "Comment obtenir deux menaces dans un même coup découvert ?",
   "La pièce déplacée crée une menace et la pièce derrière en révèle une autre",
   "Les deux pièces jouent chacune un coup",
   "On capture obligatoirement les deux cibles"
  ]
 ],
 "double-echecs": [
  [
   "Combien de pièces attaquent le roi dans un double échec ?",
   "Deux",
   "Une",
   "Trois obligatoirement"
  ],
  [
   "Une interposition qui bloque une seule ligne suffit-elle ?",
   "Non",
   "Oui, le second échec disparaît automatiquement",
   "Oui si c’est une dame"
  ],
  [
   "Une réponse du roi peut-elle consister à capturer l’une des pièces ?",
   "Oui si le déplacement du roi est légal et supprime les deux échecs",
   "Non, le roi ne capture jamais",
   "Oui même s’il reste en échec"
  ]
 ],
 "defendre-piece": [
  [
   "Quel est le but d’ajouter un défenseur ?",
   "Pouvoir reprendre si l’adversaire capture",
   "Empêcher toute attaque ennemie",
   "Permettre à la pièce défendue de sauter"
  ],
  [
   "Une pièce attaquée doit-elle toujours reculer ?",
   "Non, on peut parfois la défendre correctement",
   "Oui, tout échange est défavorable",
   "Non, elle peut ignorer toutes les menaces"
  ],
  [
   "Pourquoi comparer les valeurs des pièces échangées ?",
   "Pour éviter qu’une recapture laisse une perte matérielle",
   "Parce que le matériel ne compte jamais",
   "Parce que toutes les pièces valent pareil"
  ]
 ],
 "sauver-dame": [
  [
   "Pourquoi retirer une dame attaquée par un cavalier peut être utile ?",
   "Pour préserver une pièce de grande valeur",
   "Pour obliger une promotion",
   "Pour bloquer le déplacement du cavalier"
  ],
  [
   "Une case libre est-elle forcément sûre pour la dame ?",
   "Non, une pièce adverse peut l’attaquer",
   "Oui si elle est sur la première rangée",
   "Oui si elle est blanche"
  ],
  [
   "Comment conserver l’activité de la dame pendant un repli ?",
   "Choisir une destination sûre qui garde des menaces utiles",
   "La mettre en prise à nouveau",
   "Recule toujours dans le coin"
  ]
 ],
 "open-tension-d4": [
  [
   "Que signifie maintenir la tension centrale ?",
   "Ne pas résoudre immédiatement la possibilité d’échange entre pions",
   "Bloquer tous les pions pour toujours",
   "Jouer uniquement sur les ailes"
  ],
  [
   "Après d4xe5, quelle colonne est libérée du pion blanc d ?",
   "La colonne d",
   "La colonne h",
   "La colonne a"
  ],
  [
   "Pourquoi différer un échange central ?",
   "Pour conserver des options ou améliorer ses pièces d’abord",
   "Parce que les captures de pions sont interdites",
   "Parce que les pions peuvent se déplacer en arrière"
  ]
 ],
 "open-cavalier-proteger": [
  [
   "Après e4, quel coup de cavalier blanc défend directement e4 ?",
   "Cc3",
   "Cf3",
   "Ch3"
  ],
  [
   "Pourquoi est-ce un coup efficace ?",
   "Il développe et protège à la fois",
   "Il donne deux échecs",
   "Il permet de jouer deux fois"
  ],
  [
   "Avant de choisir un défenseur, que vérifier ?",
   "Que la défense suffise aux attaques et que la pièce soit sûre",
   "Que le défenseur soit une dame",
   "Que la case soit noire"
  ]
 ],
 "open-italienne": [
  [
   "Que prépare généralement c3 dans la partie italienne ?",
   "La poussée d4",
   "La poussée h4 uniquement",
   "Le grand roque immédiatement"
  ],
  [
   "Après c3, quel pion peut reprendre une prise en d4 ?",
   "Le pion c3",
   "Le pion a2",
   "Le pion h2"
  ],
  [
   "Pourquoi ne pas toujours pousser d4 immédiatement ?",
   "Il faut calculer les échanges et la sécurité du centre",
   "Le pion d ne peut jamais avancer",
   "Le fou c4 serait obligé de reculer"
  ]
 ],
 "open-londres": [
  [
   "Quel fou est souvent développé en f4 dans le système de Londres ?",
   "Le fou de la dame",
   "Le fou du roi",
   "Le fou noir"
  ],
  [
   "Quel est l’effet de e3 après le développement du fou f4 ?",
   "Le pion soutient d4 et libère l’autre fou",
   "Le pion défend directement f4",
   "Le pion ferme la diagonale du fou déjà développé"
  ],
  [
   "Quel plan peut compléter cette structure ?",
   "Développer les cavaliers et mettre le roi à l’abri",
   "Ramener toutes les pièces sur leur case initiale",
   "Avancer tous les pions de l’aile roi immédiatement"
  ]
 ],
 "strategy-rooks-connected": [
  [
   "Que signifie connecter les tours ?",
   "Leur permettre de se soutenir sur une ligne libre",
   "Les mettre sur la même case",
   "Les échanger immédiatement"
  ],
  [
   "Qu’est-ce qui peut empêcher leur connexion sur la rangée arrière ?",
   "Une pièce alliée placée entre elles",
   "Un pion adverse sur une autre colonne",
   "Le nombre de pions passés"
  ],
  [
   "Après avoir connecté les tours, quel plan rechercher ?",
   "Les activer sur des lignes utiles",
   "Les garder immobiles toute la partie",
   "Les déplacer en diagonale"
  ]
 ],
 "strategy-double-tour": [
  [
   "Comment deux tours se doublent-elles sur une colonne ?",
   "Une derrière l’autre sur la même colonne",
   "Sur deux diagonales différentes",
   "Sur la même case"
  ],
  [
   "Pourquoi choisir une colonne portant une cible ?",
   "Les deux tours peuvent renforcer la pression",
   "Les tours deviennent invulnérables",
   "La colonne devient automatiquement ouverte"
  ],
  [
   "Que vérifier avant de doubler ?",
   "La sécurité des cases et les possibilités d’infiltration",
   "Que la tour de devant donne toujours mat",
   "Que les deux tours soient adjacentes au roi"
  ]
 ],
 "strategy-semi-open": [
  [
   "Une colonne semi-ouverte pour les blancs peut contenir quoi ?",
   "Un pion noir mais aucun pion blanc",
   "Un pion blanc mais aucun noir",
   "Obligatoirement deux pions blancs"
  ],
  [
   "Quelle pièce peut exercer une pression de loin sur le pion noir ?",
   "Une tour sur cette colonne",
   "Un cavalier placé n’importe où",
   "Le pion blanc absent"
  ],
  [
   "Quel plan peut transformer la colonne semi-ouverte en colonne ouverte ?",
   "Gagner ou échanger le pion adverse qui l’occupe",
   "Ajouter un pion allié sur la colonne",
   "Retirer sa tour"
  ]
 ],
 "strategy-rook-lateral": [
  [
   "Un transfert latéral de tour utilise quelle ligne ?",
   "Une rangée libre",
   "Une diagonale libre",
   "Un saut en L"
  ],
  [
   "Pourquoi déplacer une tour d’une aile à l’autre ?",
   "Rejoindre une attaque ou une défense utile",
   "Changer la couleur du roi",
   "Créer un droit au roque"
  ],
  [
   "Une pièce bloque le trajet latéral. Que faire ?",
   "Chercher un autre trajet légal",
   "Sauter au-dessus",
   "Capturer une pièce alliée"
  ]
 ],
 "strategy-cavalier-recentraliser": [
  [
   "Quel avantage a souvent une case centrale de cavalier ?",
   "Plus de cases contrôlées",
   "Le cavalier devient une dame",
   "Une protection automatique"
  ],
  [
   "Depuis a5, quel saut rapproche le cavalier du centre ?",
   "Cc4",
   "Cc7",
   "Ca4"
  ],
  [
   "Faut-il recentrer sur n’importe quelle case centrale ?",
   "Non, vérifier les attaques et le rôle de la pièce",
   "Oui, toute case centrale est sûre",
   "Non, le cavalier doit rester au bord"
  ]
 ],
 "strategy-fou-diagonale": [
  [
   "Qu’est-ce qui rend une diagonale de fou active ?",
   "Un trajet dégagé vers des cases ou des cibles utiles",
   "Une diagonale bloquée par ses propres pions",
   "La présence de son roi en bout de ligne"
  ],
  [
   "Pourquoi un fou enfermé derrière ses pions est-il moins actif ?",
   "Sa portée est réduite",
   "Il change de couleur",
   "Il ne peut plus capturer même à côté"
  ],
  [
   "Comment améliorer ce fou ?",
   "Ouvrir une diagonale ou le redéployer sur la même couleur",
   "Lui faire changer de couleur de case",
   "Le faire sauter"
  ]
 ],
 "strategy-attaque-base": [
  [
   "Dans une chaîne noire d6-e5, quel pion est à la base ?",
   "d6",
   "e5",
   "e4"
  ],
  [
   "Pourquoi viser la base avec une tour ?",
   "Sa perte peut rendre le pion de tête vulnérable",
   "Elle est forcément protégée par tous les pions",
   "La tour peut capturer les deux à la fois"
  ],
  [
   "Après la prise de la base, que rechercher ?",
   "La pression sur le pion qui a perdu son soutien",
   "Un roque automatique",
   "Un changement de couleur de la tour"
  ]
 ],
 "strategy-rupture-levier": [
  [
   "Quand un pion blanc avance f3-f4 contre un pion noir e5, que crée-t-il ?",
   "Une tension diagonale entre les pions",
   "Un mat immédiat",
   "Une prise en passant automatiquement"
  ],
  [
   "Pourquoi calculer la prise adverse ?",
   "Elle peut ouvrir une colonne ou créer un pion passé",
   "Elle ne modifie jamais la structure",
   "Elle interdit les coups de tour"
  ],
  [
   "Un levier doit-il toujours être joué immédiatement ?",
   "Non, le timing dépend du soutien et des menaces",
   "Oui, toujours",
   "Non, une rupture est toujours mauvaise"
  ]
 ],
 "strategy-majorite": [
  [
   "Avec deux pions contre un sur une aile, quel objectif chercher ?",
   "Créer un pion passé",
   "Garder tous les pions bloqués",
   "Promouvoir les deux en même temps"
  ],
  [
   "Comment mobiliser une majorité efficacement ?",
   "Coordonner les poussées et calculer les échanges",
   "Pousser les deux pions sans regarder le roi",
   "Éviter tous les échanges systématiquement"
  ],
  [
   "Quelle difficulté le roi adverse peut-il créer ?",
   "Bloquer ou capturer les pions avant promotion",
   "Sauter au-dessus des pions comme un cavalier",
   "Promouvoir un pion ennemi"
  ]
 ],
 "strategy-pion-isole": [
  [
   "Pourquoi un pion est-il isolé ?",
   "Aucun pion allié sur les colonnes adjacentes",
   "Il n’a aucun pion devant lui dans le camp adverse",
   "Il est toujours sur une colonne de bord"
  ],
  [
   "Quel emplacement choisit souvent le bloqueur ?",
   "La case directement devant le pion",
   "La case derrière son propre roi",
   "Une case au hasard sur l’autre aile"
  ],
  [
   "Pourquoi le pion isolé peut-il néanmoins être utile ?",
   "Il peut offrir activité et lignes ouvertes",
   "Il est impossible à attaquer",
   "Il peut reculer si bloqué"
  ]
 ],
 "end-tour-coupe": [
  [
   "Comment la tour coupe-t-elle le roi adverse ?",
   "En contrôlant une ligne qu’il ne peut pas traverser légalement",
   "En attaquant en L",
   "En capturant le roi"
  ],
  [
   "Pourquoi approcher le roi allié après avoir coupé le roi ennemi ?",
   "Réduire encore le territoire et préparer le mat",
   "Permettre au roi de sauter",
   "Échanger les rois"
  ],
  [
   "Que vérifier pour la tour de coupure ?",
   "Qu’elle ne puisse pas être gagnée par le roi adverse",
   "Qu’elle reste toujours en a1",
   "Qu’elle soit sur la même couleur que son roi"
  ]
 ],
 "end-roi-escorte": [
  [
   "Quelle mission principale remplit le roi qui escorte un pion ?",
   "Contrôler les cases importantes de son avance",
   "Bloquer le pion allié sur sa case",
   "Donner échec en restant loin"
  ],
  [
   "Quand faut-il parfois avancer le roi avant le pion ?",
   "Pour gagner une case clé ou assurer le passage",
   "Toujours si le pion est sur la septième",
   "Jamais, le roi doit rester loin"
  ],
  [
   "Que faut-il respecter face au roi adverse ?",
   "La distance légale entre les rois",
   "Une distance maximale de deux cases",
   "L’obligation de rester sur la même colonne"
  ]
 ],
 "end-carre-pion": [
  [
   "Comment construire le carré d’un pion ?",
   "Compter ses coups jusqu’à promotion puis tracer le carré correspondant",
   "Compter les pièces autour du roi",
   "Tracer un carré fixe de huit cases"
  ],
  [
   "Si le roi atteint le carré à temps, que peut-il souvent faire ?",
   "Rattraper le pion sans obstacle",
   "Le capturer immédiatement quel que soit le trait",
   "Empêcher toutes les promotions de la partie"
  ],
  [
   "Pourquoi le trait est-il déterminant ?",
   "Un seul tempo peut décider si le roi entre dans le carré",
   "Le roi change de mouvement selon le trait",
   "Le pion peut reculer si le roi joue"
  ]
 ],
 "end-opposition-distante": [
  [
   "En opposition distante, combien de cases séparent les rois alignés ?",
   "Un nombre impair, supérieur à un",
   "Toujours deux",
   "Toujours zéro"
  ],
  [
   "Quel objectif peut préparer l’opposition distante ?",
   "Approcher puis obtenir l’opposition directe",
   "Faire un mat avec deux rois",
   "Créer un droit de roque"
  ],
  [
   "Si un autre coup de pion est disponible, pourquoi compter les tempos ?",
   "Il peut modifier qui devra céder l’opposition",
   "Il ne peut rien changer",
   "Il permet aux rois de se toucher"
  ]
 ],
 "end-roi-devant": [
  [
   "Pourquoi placer le roi devant un pion passé ?",
   "Pour contrôler les cases clés vers la promotion",
   "Pour l’empêcher définitivement d’avancer",
   "Pour obliger l’adversaire à roquer"
  ],
  [
   "Que doit éviter le roi allié ?",
   "Bloquer durablement la propre marche du pion",
   "Quitter la case de départ",
   "Défendre le pion"
  ],
  [
   "Que gagne la maîtrise des cases clés ?",
   "Des chances de faire avancer le pion malgré le roi adverse",
   "Une promotion automatique quel que soit le trait",
   "Une victoire même si le pion est perdu"
  ]
 ],
 "end-promotion-choix": [
  [
   "Si la promotion en cavalier donne échec mais pas la dame, pourquoi ?",
   "Le cavalier attaque une case en L",
   "La dame ne peut jamais donner échec à sa promotion",
   "Le cavalier se déplace comme un roi"
  ],
  [
   "Quand préférer une sous-promotion ?",
   "Quand son effet tactique est supérieur dans la position",
   "Toujours, quel que soit le matériel",
   "Jamais, c’est illégal"
  ],
  [
   "Quelles réponses compter après la promotion avec échec ?",
   "Les fuites et captures légales du roi ou d’autres pièces",
   "Les droits de roque exclusivement",
   "Les coups avant la promotion uniquement"
  ]
 ],
 "end-maitrise-pat": [
  [
   "Un roi sans coup légal qui n’est pas en échec, et aucun autre coup légal : quel résultat ?",
   "Nulle par pat",
   "Victoire du camp qui a la dame",
   "Défaite du roi immobilisé"
  ],
  [
   "Comment éviter un pat avec dame et roi ?",
   "Laisser une case légale tant que l’on ne mate pas",
   "Enfermer totalement le roi sans échec",
   "Échanger la dame contre rien"
  ],
  [
   "Avant un coup de dame non forçant, que vérifier ?",
   "Que l’adversaire garde au moins un coup légal",
   "Que la dame contrôle toutes les cases autour du roi",
   "Que le roi adverse soit sur la première rangée"
  ]
 ],
 "end-pion-course": [
  [
   "Dans une course de pions, quelle mesure compter ?",
   "Les tempos jusqu’à chaque promotion",
   "Les cases horizontales entre les pions seulement",
   "La couleur de la case d’arrivée"
  ],
  [
   "Pourquoi une promotion avec échec peut-elle être décisive ?",
   "Elle retarde l’autre promotion en forçant une parade",
   "Elle supprime automatiquement le pion adverse",
   "Elle autorise deux coups de suite"
  ],
  [
   "Si l’adversaire promeut un coup après toi, que calculer ?",
   "Les échecs, captures et menaces de la nouvelle pièce",
   "Supposer la victoire automatique",
   "Ignorer sa promotion"
  ]
 ],
 "end-tour-vs-pion": [
  [
   "Comment une tour peut-elle bloquer un pion avancé ?",
   "En occupant une case sur son trajet ou en contrôlant la promotion",
   "En se plaçant toujours en diagonale",
   "En sautant par-dessus le pion"
  ],
  [
   "Quand prendre le pion avec la tour ?",
   "Si la capture est sûre et ne permet pas une tactique adverse",
   "Dès que possible même si le roi reprend",
   "Seulement après sa promotion"
  ],
  [
   "Que vérifier si le roi adverse soutient le pion ?",
   "Les cases de capture, les échecs et le risque de perdre la tour",
   "La couleur de la tour",
   "Si la tour peut roquer"
  ]
 ],
 "end-mat-coordination": [
  [
   "Quel rôle joue la tour lors du mat roi-tour ?",
   "Donner l’échec sur la ligne de bord",
   "Sauter sur le roi adverse",
   "Couvrir toutes les cases en diagonale"
  ],
  [
   "Quel rôle joue le roi allié ?",
   "Contrôler les cases de fuite intérieures",
   "Rester volontairement en échec",
   "Promouvoir une tour"
  ],
  [
   "Pourquoi patienter avant l’échec final ?",
   "Pour obtenir une position où aucune fuite légale ne subsiste",
   "Pour faire jouer le roi adverse deux fois",
   "Pour laisser le roi capturer la tour"
  ]
 ]
};
const TOTAL=12;
function flipSquare(s){return s[0]+(9-Number(s[1]));}
function flipUci(u){return flipSquare(u.slice(0,2))+flipSquare(u.slice(2,4))+u.slice(4);}
function mirrorFen(fen){
 const [p,t,c,e,h,n]=fen.split(' '),swap=s=>s.replace(/[a-zA-Z]/g,x=>x===x.toUpperCase()?x.toLowerCase():x.toUpperCase());
 return [swap(p.split('/').reverse().join('/')),t==='w'?'b':'w',c==='-'?c:[...'KQkq'].filter(x=>swap(c).includes(x)).join(''),e==='-'?e:flipSquare(e),h,n].join(' ');
}
const fileFlip=f=>'abcdefgh'[7-'abcdefgh'.indexOf(f)];
const flipFileSquare=s=>fileFlip(s[0])+s[1];
function horizontal(s){
 // Reflection of a motif, never used for positions with castling rights.
 const [p,t,c,e,h,n]=s.fen.split(' ');if(c!=='-')throw Error('Réflexion horizontale interdite avec roque');
 const format=p=>p.replace(/\b[a-h][1-8]\b/g,x=>flipFileSquare(x)).replace(/\b(colonne|pion|tour) ([a-h])\b/g,(_,w,f)=>w+' '+fileFlip(f)).replace(/aile (dame|roi)/g,(_,a)=>'aile '+(a==='dame'?'roi':'dame'));
 return {...s,fen:[p.split('/').map(r=>[...r].reverse().join('')).join('/'),t,c,e==='-'?e:flipFileSquare(e),h,n].join(' '),line:s.line.map(u=>flipFileSquare(u.slice(0,2))+flipFileSquare(u.slice(2,4))+u.slice(4)),prompts:s.prompts.map(format),goal:format(s.goal)};
}
function sequence(id,mirror,reflect=false){
 const sample=reflect?horizontal(S[id]):S[id],line=mirror?sample.line.map(flipUci):sample.line.slice();
 return {kind:'sequence',fen:mirror?mirrorFen(sample.fen):sample.fen,line,prompts:sample.prompts.map((p,i)=>{const text=mirror?p.replace(/\b[a-h][1-8]\b/g,flipSquare):p;return text.replaceAll('{from}',line[i*2].slice(0,2)).replaceAll('{to}',line[i*2].slice(2,4));}),goal:mirror?sample.goal.replace(/\b[a-h][1-8]\b/g,flipSquare):sample.goal,source:sample.source};
}
function question(prompt,correct,wrong,seed,explanation=correct){
 const choices=[correct,...wrong],n=seed%choices.length;return {kind:'quiz',quiz:{prompt,choices:n?choices.slice(-n).concat(choices.slice(0,-n)):choices,correct:n,explanation}};
}
function concept(q,seed){return question(q[0],q[1],q.slice(2),seed,q[1].replace(/[.!?]$/,'')+'.');}
const uci=m=>m.from+m.to+(m.promotion||'');
const pieceNames={p:'Pion',r:'Tour',n:'Cavalier',b:'Fou',q:'Dame',k:'Roi'};
function taskAnswer(Chess,task,u){
 const c=new Chess(task.fen),m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});
 return !!m&&(task.goal==='mate'?c.in_checkmate():task.answers.includes(u));
}
function positionQuestion(task,Chess,seed){
 const c=new Chess(task.fen),answer=task.answers[0],from=answer.slice(0,2),p=c.get(from);
 const candidates=c.moves({verbose:true}).sort((a,b)=>Number(b.from===from)-Number(a.from===from)).map(uci).filter(u=>!taskAnswer(Chess,task,u));
 // If legal alternatives are scarce (e.g. forced check defence), add tempting but invalid destinations.
 if(candidates.length<2)for(const file of 'abcdefgh')for(const rank of '12345678'){const u=from+file+rank;if(u.slice(0,2)!==u.slice(2,4)&&!candidates.includes(u)&&!taskAnswer(Chess,task,u))candidates.push(u);}
 if(candidates.length<2)throw Error('Choix insuffisants');
 const wrong=candidates.slice(0,2),format=u=>pieceNames[c.get(u.slice(0,2))?.type||p.type]+' '+u.slice(0,2)+' → '+u.slice(2,4)+(u[4]?' = '+pieceNames[u[4]]:'');
 const q=question('Observe la position. '+task.prompt+' Quel coup correspond à la consigne ?',format(answer),wrong.map(format),seed,task.explanation);
 const values=[answer,...wrong],n=seed%3;
 q.quiz.fen=task.fen;q.quiz.candidates=n?values.slice(-n).concat(values.slice(0,-n)):values;
 return q;
}
function course(l,Chess){
 const [a,b]=M[l.id],bank=Q[l.id],seed=l.id.length,sa=sequence(a,false),sb=sequence(b,false,a===b),ma=sequence(a,true),mb=sequence(b,true,a===b);
 return [{kind:'board',task:l.tasks[0]},{kind:'board',task:l.tasks[1]},{kind:'quiz',quiz:l.quiz},sa,concept(bank[0],seed),sb,concept(bank[1],seed+1),ma,positionQuestion(l.tasks[0],Chess,seed+2),mb,positionQuestion(l.tasks[1],Chess,seed+3),concept(bank[2],seed+4)];
}
return {TOTAL,course,mirrorFen};
});
