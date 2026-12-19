/* Exercices guidés originaux ; positions de mat Lichess CC0 identifiées ci-dessous. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CoachAcademyDeep=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const S={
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
 "defense-fou": {
  "fen": "k3r3/7p/8/8/8/8/3B4/4K3 w - - 0 1",
  "line": [
   "d2e3",
   "e8e3",
   "e1f2"
  ],
  "prompts": [
   "Interpose le fou sur la colonne attaquée.",
   "L’adversaire prend avec échec : sors le roi sur une case sûre, {to}."
  ],
  "goal": "Il faut vérifier la réponse à une interposition."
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
 "avant-poste": {
  "fen": "4k3/7p/8/8/2P2N2/8/8/4K3 w - - 0 1",
  "line": [
   "f4d5",
   "h7h6",
   "d5e7",
   "h6h5",
   "e7c6"
  ],
  "prompts": [
   "Place le cavalier sur l’avant-poste soutenu par le pion.",
   "Utilise sa mobilité pour aller sur {to}.",
   "Recentre le cavalier vers {to}."
  ],
  "goal": "Un avant-poste facilite la mobilité ; il n’interdit pas de repartir."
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
 "majorite": {
  "fen": "7k/p7/8/8/PP6/8/8/7K w - - 0 1",
  "line": [
   "b4b5",
   "h8g7",
   "b5b6",
   "a7b6",
   "a4a5"
  ],
  "prompts": [
   "Avance le pion b de la majorité.",
   "Poursuis sa progression pour créer un choix difficile.",
   "Après l’échange, avance l’autre pion."
  ],
  "goal": "Deux pions peuvent se coordonner pour créer une menace."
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
 "mate-q": {
  "fen": "5rk1/3p3p/2p1pqp1/p1P2r2/8/6B1/PP2R1PP/2Q2RK1 b - - 5 26",
  "line": [
   "f5f1",
   "c1f1",
   "f6f1"
  ],
  "prompts": [
   "Calcule un mat en deux coups. Essaie le premier coup de la variante proposée.",
   "Achève la combinaison par un échec et mat."
  ],
  "goal": "Le roi adverse ne dispose plus d’aucune réponse légale.",
  "source": "Problème Lichess CC0, index local 45"
 },
 "mate-r": {
  "fen": "1r4k1/5p2/6pp/p1BbR3/p1pP4/2P5/P4PPP/6K1 b - - 3 31",
  "line": [
   "b8b1",
   "e5e1",
   "b1e1"
  ],
  "prompts": [
   "Calcule un mat en deux coups. Essaie le premier coup de la variante proposée.",
   "Achève la combinaison par un échec et mat."
  ],
  "goal": "Le roi adverse ne dispose plus d’aucune réponse légale.",
  "source": "Problème Lichess CC0, index local 3"
 },
 "mate-n": {
  "fen": "5Q2/1kp1N3/1b2p3/3p3p/P3P3/3Pq2p/6P1/7K w - - 6 45",
  "line": [
   "f8c8",
   "b7a7",
   "e7c6"
  ],
  "prompts": [
   "Calcule un mat en deux coups. Essaie le premier coup de la variante proposée.",
   "Achève la combinaison par un échec et mat."
  ],
  "goal": "Le roi adverse ne dispose plus d’aucune réponse légale.",
  "source": "Problème Lichess CC0, index local 372"
 },
 "mate-b": {
  "fen": "8/4k3/1R1p1p2/p1pP1Pp1/4PpKb/1b1B3P/1P6/8 b - - 3 49",
  "line": [
   "b3d1",
   "d3e2",
   "d1e2"
  ],
  "prompts": [
   "Calcule un mat en deux coups. Essaie le premier coup de la variante proposée.",
   "Achève la combinaison par un échec et mat."
  ],
  "goal": "Le roi adverse ne dispose plus d’aucune réponse légale.",
  "source": "Problème Lichess CC0, index local 385"
 }
};
Object.assign(S,{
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
 }
});
const M={
 "centre": [
  "centre-a",
  "centre-b",
  "centre"
 ],
 "developpement": [
  "centre-a",
  "centre-b",
  "centre"
 ],
 "open-cavalier-proteger": [
  "centre-a",
  "centre-b",
  "centre"
 ],
 "developper-fou": [
  "italien",
  "italien-centre",
  "dev"
 ],
 "open-fou-roi": [
  "italien",
  "italien-centre",
  "dev"
 ],
 "open-italienne": [
  "italien",
  "italien-centre",
  "dev"
 ],
 "open-pion-d": [
  "londres",
  "centre-b",
  "dev"
 ],
 "open-fou-dame": [
  "londres",
  "centre-b",
  "dev"
 ],
 "open-londres": [
  "londres",
  "centre-b",
  "dev"
 ],
 "roque": [
  "roque-petit",
  "roque-grand",
  "roque"
 ],
 "open-groque": [
  "roque-petit",
  "roque-grand",
  "roque"
 ],
 "strategy-rooks-connected": [
  "roque-petit",
  "roque-grand",
  "roque"
 ],
 "open-fianchetto": [
  "fianchetto",
  "italien",
  "dev"
 ],
 "open-preparer-c": [
  "italien-centre",
  "echange-centre",
  "pions"
 ],
 "open-recuperer-centre": [
  "italien-centre",
  "echange-centre",
  "pions"
 ],
 "open-tension-d4": [
  "italien-centre",
  "echange-centre",
  "pions"
 ],
 "promotion": [
  "promotion-dame",
  "pion-course",
  "promotion"
 ],
 "promotion-tour": [
  "promotion-tour",
  "promotion-dame",
  "promotion"
 ],
 "promotion-fou": [
  "promotion-fou",
  "promotion-dame",
  "promotion"
 ],
 "promotion-cavalier": [
  "promotion-cavalier",
  "promotion-fou",
  "promotion"
 ],
 "end-promotion-choix": [
  "promotion-cavalier",
  "promotion-fou",
  "promotion"
 ],
 "tour-regles": [
  "tour-trajet",
  "tour-colonne",
  "tour"
 ],
 "tour-capture": [
  "tour-trajet",
  "tour-colonne",
  "tour"
 ],
 "tour-echecs": [
  "tour-trajet",
  "tour-colonne",
  "tour"
 ],
 "fou-regles": [
  "fou-trajet",
  "clouage",
  "fou"
 ],
 "fou-capture": [
  "fou-trajet",
  "clouage",
  "fou"
 ],
 "fou-echecs": [
  "fou-trajet",
  "clouage",
  "fou"
 ],
 "strategy-fou-diagonale": [
  "fou-trajet",
  "clouage",
  "fou"
 ],
 "cavalier-regles": [
  "cavalier-trajet",
  "fourchette-r",
  "cavalier"
 ],
 "cavalier-capture": [
  "cavalier-trajet",
  "fourchette-r",
  "cavalier"
 ],
 "cavalier-echecs": [
  "cavalier-trajet",
  "fourchette-r",
  "cavalier"
 ],
 "strategy-cavalier-recentraliser": [
  "cavalier-trajet",
  "fourchette-r",
  "cavalier"
 ],
 "dame-regles": [
  "dame-trajet",
  "promotion-dame",
  "dame"
 ],
 "dame-capture": [
  "dame-trajet",
  "promotion-dame",
  "dame"
 ],
 "dame-echecs": [
  "dame-trajet",
  "promotion-dame",
  "dame"
 ],
 "sauver-dame": [
  "dame-trajet",
  "promotion-dame",
  "dame"
 ],
 "roi-regles": [
  "roi-trajet",
  "roi-escorte",
  "roi"
 ],
 "roi-capture": [
  "roi-trajet",
  "roi-escorte",
  "roi"
 ],
 "roi-actif": [
  "roi-trajet",
  "roi-escorte",
  "roi"
 ],
 "capture-pion": [
  "pion-capture",
  "pion-pas",
  "pions"
 ],
 "pion-double": [
  "pion-capture",
  "pion-pas",
  "pions"
 ],
 "pion-bloque": [
  "pion-capture",
  "pion-pas",
  "pions"
 ],
 "en-passant": [
  "passant",
  "pion-capture",
  "pions"
 ],
 "parer-echecs": [
  "defense-capture",
  "defense-tour",
  "defense"
 ],
 "capture-echec": [
  "defense-capture",
  "defense-tour",
  "defense"
 ],
 "echec-fuite": [
  "defense-capture",
  "defense-tour",
  "defense"
 ],
 "defense-cavalier": [
  "defense-capture",
  "defense-tour",
  "defense"
 ],
 "interposition": [
  "defense-fou",
  "defense-tour",
  "defense"
 ],
 "defense-interposer-fou": [
  "defense-fou",
  "defense-tour",
  "defense"
 ],
 "defense-tour": [
  "defense-fou",
  "defense-tour",
  "defense"
 ],
 "mat": [
  "mate-q",
  "mate-r",
  "mat"
 ],
 "mat-dame-face": [
  "mate-q",
  "mate-r",
  "mat"
 ],
 "end-maitrise-pat": [
  "mate-q",
  "mate-r",
  "mat"
 ],
 "couloir": [
  "mate-r",
  "mate-q",
  "mat"
 ],
 "mat-tour-protegee": [
  "mate-r",
  "mate-q",
  "mat"
 ],
 "mat-escaliers": [
  "mate-r",
  "mate-q",
  "mat"
 ],
 "mat-tour-ligne": [
  "mate-r",
  "mate-q",
  "mat"
 ],
 "end-mat-coordination": [
  "mate-r",
  "mate-q",
  "mat"
 ],
 "mat-promotion": [
  "mate-q",
  "promotion-dame",
  "mat"
 ],
 "fourchette": [
  "fourchette-r",
  "fourchette-d",
  "fourchette"
 ],
 "fork-cavalier-b": [
  "fourchette-r",
  "fourchette-d",
  "fourchette"
 ],
 "fork-pion": [
  "fourchette-p",
  "fourchette-r",
  "fourchette"
 ],
 "fork-fou": [
  "fourchette-f",
  "fourchette-p",
  "fourchette"
 ],
 "fork-tour": [
  "fourchette-t",
  "fourchette-d",
  "fourchette"
 ],
 "double-attaque": [
  "fourchette-t",
  "fourchette-d",
  "fourchette"
 ],
 "prise": [
  "fourchette-t",
  "fourchette-d",
  "fourchette"
 ],
 "clouage": [
  "clouage",
  "clouage-tour",
  "clouage"
 ],
 "clouage-relatif": [
  "clouage",
  "clouage-tour",
  "clouage"
 ],
 "clouage-tour": [
  "clouage",
  "clouage-tour",
  "clouage"
 ],
 "enfilade": [
  "enfilade",
  "clouage-tour",
  "clouage"
 ],
 "decouverte": [
  "decouverte",
  "double-echec",
  "decouverte"
 ],
 "attaque-decouverte": [
  "decouverte",
  "double-echec",
  "decouverte"
 ],
 "double-echecs": [
  "decouverte",
  "double-echec",
  "decouverte"
 ],
 "recapture": [
  "recapture",
  "echange-centre",
  "pions"
 ],
 "colonne": [
  "tour-colonne",
  "tour-double",
  "tour"
 ],
 "strategy-semi-open": [
  "tour-colonne",
  "tour-double",
  "tour"
 ],
 "strategy-rook-lateral": [
  "tour-colonne",
  "tour-double",
  "tour"
 ],
 "strategy-double-tour": [
  "tour-colonne",
  "tour-double",
  "tour"
 ],
 "tour-septieme": [
  "tour-sept",
  "tour-colonne",
  "tour"
 ],
 "chaine": [
  "chaine",
  "attaque-base",
  "pions"
 ],
 "strategy-attaque-base": [
  "chaine",
  "attaque-base",
  "pions"
 ],
 "rupture": [
  "levier",
  "attaque-base",
  "pions"
 ],
 "strategy-rupture-levier": [
  "levier",
  "attaque-base",
  "pions"
 ],
 "strategy-pion-isole": [
  "levier",
  "attaque-base",
  "pions"
 ],
 "strategy-majorite": [
  "majorite",
  "pion-course",
  "finale"
 ],
 "pion-exterieur": [
  "majorite",
  "pion-course",
  "finale"
 ],
 "avant-poste": [
  "avant-poste",
  "chaine",
  "dev"
 ],
 "defendre-piece": [
  "avant-poste",
  "chaine",
  "dev"
 ],
 "echanger-dames": [
  "defense-tour",
  "echange-centre",
  "defense"
 ],
 "opposition": [
  "opposition",
  "roi-escorte",
  "roi"
 ],
 "end-opposition-distante": [
  "opposition",
  "roi-escorte",
  "roi"
 ],
 "end-roi-devant": [
  "opposition",
  "roi-escorte",
  "roi"
 ],
 "pion-passe": [
  "roi-escorte",
  "pion-course",
  "finale"
 ],
 "pion-protege": [
  "roi-escorte",
  "pion-course",
  "finale"
 ],
 "end-roi-escorte": [
  "roi-escorte",
  "pion-course",
  "finale"
 ],
 "tour-derriere": [
  "tour-derriere",
  "tour-pion",
  "finale"
 ],
 "end-tour-vs-pion": [
  "tour-derriere",
  "tour-pion",
  "finale"
 ],
 "end-tour-coupe": [
  "tour-derriere",
  "tour-pion",
  "finale"
 ],
 "end-carre-pion": [
  "roi-rattrape",
  "pion-course",
  "finale"
 ],
 "end-pion-course": [
  "roi-rattrape",
  "pion-course",
  "finale"
 ]
};
Object.assign(M,{
 "sauver-dame": [
  "sauver-dame",
  "dame-trajet",
  "dame"
 ],
 "echanger-dames": [
  "echange-dames",
  "defense-tour",
  "defense"
 ],
 "defendre-piece": [
  "defendre",
  "chaine",
  "dev"
 ],
 "defense-cavalier": [
  "defense-n",
  "defense-capture",
  "defense"
 ],
 "end-tour-coupe": [
  "couper-roi",
  "mat-roi-tour",
  "finale"
 ],
 "strategy-pion-isole": [
  "bloquer-isole",
  "attaque-base",
  "pions"
 ],
 "clouage-relatif": [
  "relatif",
  "clouage",
  "clouage"
 ],
 "end-mat-coordination": [
  "mat-roi-tour",
  "mate-r",
  "mat"
 ],
 "mat-escaliers": [
  "mat-deux-tours",
  "mate-r",
  "mat"
 ]
});
const Q={
 centre:[['Comment contester un pion central ?','L’attaquer avec une pièce ou un pion','Sortir uniquement la dame','Ne jouer que sur les bords'],['Quel avantage donne le contrôle central ?','Plus de cases utiles aux pièces','Une immunité contre les échecs','Une promotion immédiate']],
 dev:[['Comment choisir une case de développement ?','Elle améliore l’activité et la coordination','Elle éloigne toujours la pièce du centre','Elle doit être occupée par un pion allié'],['Avant un coup de développement, que vérifier ?','Les menaces adverses et la sécurité de la pièce','Seulement la couleur de la case','Le nombre de pions en réserve']],
 roque:[['Quand le roi ne peut-il pas roquer ?','Quand il est en échec ou traverse une case attaquée','Quand la dame a déjà joué','Quand un cavalier adverse a bougé'],['Que gagne-t-on généralement avec le roque ?','Un roi plus sûr et une tour activée','Un pion supplémentaire','Le droit de déplacer deux tours']],
 promotion:[['Quelles pièces peut-on choisir à la promotion ?','Dame, tour, fou ou cavalier','Roi, dame ou pion','Seulement la dame'],['Pourquoi parfois choisir un cavalier ?','Son saut peut créer un échec ou une fourchette unique','Il vaut toujours plus qu’une dame','Il se déplace comme une tour']],
 tour:[['Qu’est-ce qu’une colonne ouverte ?','Une colonne sans pion des deux camps','Une colonne sans roi','Une diagonale libre'],['Deux tours sur la même colonne peuvent-elles se soutenir ?','Oui, si rien ne coupe leur ligne','Non, jamais','Uniquement après une promotion']],
 fou:[['Le fou peut-il changer de couleur de case ?','Non, il reste sur sa couleur','Oui, après une capture','Oui, si le roi est en échec'],['Qu’est-ce qui limite la portée du fou ?','Les pièces qui bloquent sa diagonale','Le nombre de coups joués','La présence d’un cavalier ailleurs']],
 cavalier:[['Quelle pièce peut sauter par-dessus les autres ?','Le cavalier','La dame','Le fou'],['Pourquoi un cavalier central est-il souvent utile ?','Il contrôle davantage de cases','Il peut avancer comme un pion','Il ne peut plus être attaqué']],
 dame:[['Que faut-il contrôler avant une capture de dame ?','Les réponses et recaptures adverses','Uniquement la valeur de la cible','Si la case est noire'],['Comment la dame se déplace-t-elle ?','En ligne droite ou en diagonale','En L uniquement','Comme un pion']],
 roi:[['Quand le roi peut-il capturer ?','Si la case d’arrivée n’est pas attaquée','Dès que la cible est à côté','Seulement sur une diagonale'],['Quel rôle prend souvent le roi en finale ?','Soutenir les pions et contrôler les cases clés','Rester immobile tout le temps','Donner un échec à chaque coup']],
 pions:[['Comment un pion capture-t-il normalement ?','En diagonale vers l’avant','En ligne droite','En arrière'],['Que vérifier avant de pousser un pion ?','Les captures possibles et les cases affaiblies','Seulement la couleur de la case','Si la dame a déjà bougé']],
 defense:[['Quelles réponses peuvent parer un échec simple ?','Fuite, capture ou interposition si légale','Un coup quelconque loin du roi','Une offre de nulle uniquement'],['Avant de capturer l’attaquant, que vérifier ?','Que le roi n’est plus en échec après le coup','Que la pièce capturée est une dame','Que le pion du roi n’a pas bougé']],
 mat:[['Quand y a-t-il échec et mat ?','Roi en échec sans réponse légale','Roi sans déplacement mais pas en échec','Dame capturée'],['Que faut-il vérifier dans un calcul de mat ?','Toutes les fuites, captures et interpositions légales','Seulement le premier échec','La valeur totale du matériel']],
 fourchette:[['Qu’est-ce qu’une fourchette ?','Une pièce attaque deux cibles à la fois','Deux pions se soutiennent','Une tour bloque son roi'],['Pourquoi une fourchette avec échec est-elle forte ?','Le roi doit d’abord répondre à l’échec','Elle rend toutes les captures obligatoires','Elle interdit la promotion']],
 clouage:[['Dans un clouage absolu, pourquoi la pièce ne peut-elle pas libérer la ligne ?','Cela exposerait son roi à un échec','Elle a perdu sa mobilité définitivement','Elle ne peut jamais capturer'],['Avant d’exploiter un alignement, que vérifier ?','Les protections et les réponses adverses','Seulement la valeur de la pièce de devant','La couleur de la tour']],
 decouverte:[['Quel est le principe d’une attaque à la découverte ?','Une pièce se déplace et révèle l’attaque d’une autre','Une pièce capture deux fois de suite','Le roi change de couleur'],['Comment parer un double échec ?','Par un déplacement légal du roi','En interposant n’importe quelle pièce','En poussant un pion quelconque']],
 finale:[['Comment reconnaître un pion passé ?','Aucun pion adverse ne peut le bloquer sur sa colonne ou le capturer depuis les colonnes voisines','Il a déjà fait deux captures','Il est forcément protégé par une tour'],['Que calculer avant une course de pions ?','Le nombre de temps, les échecs et les interceptions','Uniquement le nombre de pions','Le résultat de l’ouverture']]
};
const TOTAL=12;
function flipSquare(s){return s[0]+(9-Number(s[1]));}
function flipUci(u){return flipSquare(u.slice(0,2))+flipSquare(u.slice(2,4))+u.slice(4);}
function mirrorFen(fen){
 const [p,t,c,e,h,n]=fen.split(' '),swap=s=>s.replace(/[a-zA-Z]/g,x=>x===x.toUpperCase()?x.toLowerCase():x.toUpperCase());
 return [swap(p.split('/').reverse().join('/')),t==='w'?'b':'w',c==='-'?c:[...'KQkq'].filter(x=>swap(c).includes(x)).join(''),e==='-'?e:flipSquare(e),h,n].join(' ');
}
function sequence(id,mirror){
 const s=S[id],line=mirror?s.line.map(flipUci):s.line.slice();
 return {kind:'sequence',fen:mirror?mirrorFen(s.fen):s.fen,line,prompts:s.prompts.map((p,i)=>p.replaceAll('{from}',line[i*2].slice(0,2)).replaceAll('{to}',line[i*2].slice(2,4))),goal:s.goal,source:s.source};
}
function question(prompt,correct,wrong,seed,explanation=correct){
 const choices=[correct,...wrong],n=seed%choices.length;return {kind:'quiz',quiz:{prompt,choices:n?choices.slice(-n).concat(choices.slice(0,-n)):choices,correct:n,explanation}};
}
function concept(q,seed){return question(q[0],q[1],q.slice(2),seed,q[1]+'.');}
function effect(c,m){
 if(c.in_checkmate())return 'Échec et mat';
 if(m.promotion)return 'Promotion'+(c.in_check()?' avec échec':'');
 if(c.in_check())return m.captured?'Capture avec échec':'Échec sans capture';
 if(m.captured)return 'Capture sans échec';
 if(m.flags.includes('k')||m.flags.includes('q'))return 'Roque';
 return 'Déplacement sans capture ni échec';
}
function calculation(s,Chess,seed){
 const c=new Chess(s.fen),last=s.line.length-1,played=[];
 for(let i=0;i<last;i++){const u=s.line[i],m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});played.push(m.san);}
 const u=s.line[last],m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}),answer=effect(c,m);
 const wrong=['Échec et mat','Capture avec échec','Capture sans échec','Échec sans capture','Déplacement sans capture ni échec','Promotion'].filter(x=>x!==answer).slice(0,2);
 return question('Dans la variante '+played.join(' ')+' '+m.san+', quel est l’effet du dernier coup ?',answer,wrong,seed,'Le dernier coup '+m.san+' produit : '+answer.toLowerCase()+'.');
}
function course(l,Chess){
 const [a,b,k]=M[l.id],seed=l.id.length,sa=sequence(a,false),sb=sequence(b,false),ma=sequence(a,true),mb=sequence(b,true),bank=Q[k];
 const review=question('Quel principe retiens-tu de la première position du cours « '+l.title+' » ?',l.tasks[0].explanation,['Il faut jouer sans vérifier les réponses adverses.','Le seul objectif est de donner échec à tout prix.'],seed+2);
 return [{kind:'board',task:l.tasks[0]},{kind:'board',task:l.tasks[1]},{kind:'quiz',quiz:l.quiz},sa,concept(bank[0],seed),sb,concept(bank[1],seed+1),ma,calculation(ma,Chess,seed+2),mb,calculation(mb,Chess,seed+3),review];
}
return {TOTAL,course,mirrorFen};
});
