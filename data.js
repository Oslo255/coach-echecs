/* Données : répertoires, problèmes (vérifiés Stockfish), finales */
// Répertoires : chaque ligne = suite de coups SAN depuis la position initiale
const REP = {
  w_e4: { name: "1.e4 — Italienne & lignes actives", side: "w", lines: [
    ["Italienne – Giuoco Piano", "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 h3"],
    ["Italienne – Deux cavaliers", "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 c3 Na5 Bb5 a6 Ba4 b5 Bc2"],
    ["Italienne – contre ...Be7", "e4 e5 Nf3 Nc6 Bc4 Be7 d4 d6 d5 Nb8 Bd3 Nf6 c4 O-O Nc3"],
    ["Philidor", "e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Be2 O-O O-O Re8 Bf4"],
    ["Petrov", "e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7 c4 Nb4 Be2"],
    ["Sicilienne Alapin – ...d5", "e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 e6 Be2 Nc6 O-O cxd4 cxd4 Be7 Nc3 Qd6"],
    ["Sicilienne Alapin – ...Nf6", "e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4 Nb6 Bb5 dxe5 Nxe5"],
    ["Sicilienne Alapin – ...e6", "e4 c5 c3 e6 d4 d5 exd5 exd5 Nf3 Nc6 Be2 Nf6 O-O Be7 Be3"],
    ["Française Avance", "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5 Be2 Bd7 O-O"],
    ["Caro-Kann Avance", "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7 O-O Ne7 c4"],
    ["Scandinave", "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6 Qe2"],
    ["Pirc / Moderne", "e4 d6 d4 Nf6 Nc3 g6 Be3 Bg7 Qd2 O-O f3 c6 O-O-O b5 h4"],
    ["Alekhine", "e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6 h3 Bh5 Nc3"]
  ]},
  w_d4: { name: "1.d4 — Système de Londres", side: "w", lines: [
    ["Londres – contre ...d5 ...c5", "d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3 b6 Ne5"],
    ["Londres – contre ...Bf5", "d4 d5 Bf4 Nf6 e3 Bf5 c4 e6 Nc3 c6 Qb3 Qb6 c5 Qxb3 axb3"],
    ["Londres – contre ...Qb6", "d4 d5 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2 Nf6 Nd2 Bg4 Ngf3"],
    ["Londres – contre Est-Indienne", "d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3 c5 c3 Nc6 O-O"],
    ["Londres – contre ...e6 ...b6", "d4 Nf6 Bf4 e6 e3 b6 Nf3 Bb7 h3 Be7 Bd3 c5 c3 O-O Nbd2 d6 O-O"],
    ["Contre la Hollandaise", "d4 f5 Bf4 Nf6 e3 e6 Nf3 b6 Bd3 Bb7 Nbd2 Be7 h3 O-O O-O"],
    ["Contre ...c5 Benoni", "d4 c5 d5 Nf6 Nc3 d6 e4 g6 Nf3 Bg7 Be2 O-O O-O"]
  ]},
  b_e5: { name: "Contre 1.e4 : 1...e5", side: "b", lines: [
    ["Italienne – Giuoco Piano", "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O a6 a4 O-O Re1 Ba7 h3 h6"],
    ["Italienne – d4 central", "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 e5 d5 Bb5 Ne4 cxd4 Bb6"],
    ["Contre Ng5 prématuré", "e4 e5 Nf3 Nc6 Bc4 Bc5 Ng5 Nh6 Nxf7 Nxf7 Bxf7+ Kxf7 Qh5+ g6 Qf3+ Qf6 Qxf6+ Kxf6"],
    ["Espagnole – Berlin", "e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 Nd6 Nxe5 Be7 Bf1 Nxe5 Rxe5 O-O d4 Bf6 Re1 Re8"],
    ["Espagnole – d3", "e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Bc5 c3 O-O O-O d6 h3 a6 Ba4 Ba7"],
    ["Écossaise", "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4 Ne5 Be2 Qg6"],
    ["Viennoise", "e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d3 Nxc3 bxc3 c5"],
    ["Gambit du Roi refusé", "e4 e5 f4 Bc5 Nf3 d6 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2"],
    ["Coup du Berger", "e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 Ne2 Bg7 Nbc3 d6 d3 Bg4"]
  ]},
  b_caro: { name: "Contre 1.e4 : Caro-Kann", side: "b", lines: [
    ["Avance", "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7 O-O Ne7 c4 dxc4"],
    ["Avance – Short", "e4 c6 d4 d5 e5 Bf5 Nc3 e6 g4 Bg6 Nge2 c5 h4 h5 Nf4 Bh7"],
    ["Classique", "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6"],
    ["Échange", "e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 Qd7 Nd2 e6"],
    ["Panov", "e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 cxd5 Nxd5 Bd3 Nc6 O-O O-O"],
    ["Deux cavaliers", "e4 c6 Nc3 d5 Nf3 Bg4 h3 Bxf3 Qxf3 e6 d4 Nf6 Bd3 dxe4 Nxe4 Qxd4"],
    ["Fantaisie", "e4 c6 d4 d5 f3 e6 Nc3 Nd7 Be3 Qb6 Qd2 Ngf6"]
  ]},
  b_sic: { name: "Contre 1.e4 : Sicilienne", side: "b", lines: [
    ["Ouverte – Najdorf Be2", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O Be3 Be6"],
    ["Ouverte – Najdorf Be3", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O"],
    ["Alapin", "e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 e6 cxd4 d6 Bc4 Nc6 O-O Be7"],
    ["Rossolimo-type (Bb5+)", "e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7 O-O Nc6 c3 Nf6 Re1 e6 d4 cxd4 cxd4 d5"],
    ["Fermée", "e4 c5 Nc3 d6 g3 Nc6 Bg2 g6 d3 Bg7 f4 e6 Nf3 Nge7 O-O O-O"],
    ["Grand Prix", "e4 c5 Nc3 d6 f4 Nc6 Nf3 g6 Bc4 Bg7 O-O e6 d3 Nge7"],
    ["Gambit Smith-Morra", "e4 c5 d4 cxd4 c3 Nf6 e5 Nd5 cxd4 d6 Nf3 Nc6 Bc4 Nb6 Bb5 dxe5"]
  ]},
  b_fr: { name: "Contre 1.e4 : Française", side: "b", lines: [
    ["Avance", "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5 Be2 Bd7 O-O Ne7"],
    ["Échange", "e4 e6 d4 d5 exd5 exd5 Nf3 Bd6 Bd3 Ne7 O-O O-O Re1 Bg4"],
    ["Tarrasch", "e4 e6 d4 d5 Nd2 c5 exd5 Qxd5 Ngf3 cxd4 Bc4 Qd6 O-O Nf6 Nb3 Nc6 Nbxd4 Nxd4 Nxd4"],
    ["Winawer", "e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 O-O Nf3 Nbc6 Bd3 f5"]
  ]},
  b_scan: { name: "Contre 1.e4 : Scandinave", side: "b", lines: [
    ["Principale Qa5", "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6 Qe2 Bb4"],
    ["Contre d4 direct", "e4 d5 exd5 Qxd5 d4 Nf6 Nf3 Bg4 Be2 e6 O-O Nc6 c4 Qd7"]
  ]},
  b_qgd: { name: "Contre 1.d4 : Gambit Dame refusé", side: "b", lines: [
    ["Orthodoxe", "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6 cxd5 Nxd5 Bxe7 Qxe7 Nxd5 exd5"],
    ["Échange", "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Qc2 O-O Nge2 Re8"],
    ["Bf4", "d4 d5 c4 e6 Nc3 Nf6 Nf3 Be7 Bf4 O-O e3 c5 dxc5 Bxc5 a3 Nc6"],
    ["Contre le Londres", "d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3 Qe7"],
    ["Colle", "d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6 O-O O-O dxc5 Bxc5 e4 Qc7"],
    ["Catalane", "d4 d5 c4 e6 Nf3 Nf6 g3 Be7 Bg2 O-O O-O dxc4 Qc2 a6 Qxc4 b5 Qc2 Bb7"]
  ]},
  b_slav: { name: "Contre 1.d4 : Slave", side: "b", lines: [
    ["Principale a4", "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O Qe2 Nbd7"],
    ["e3 calme", "d4 d5 c4 c6 Nf3 Nf6 e3 Bf5 Nc3 e6 Nh4 Bg6 Nxg6 hxg6 Bd3 Nbd7"],
    ["Échange", "d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5 Nf3 e6 Bb5 Nd7"],
    ["Contre le Londres", "d4 d5 Bf4 Nf6 e3 c6 Nf3 Bf5 c4 e6 Nc3 Nbd7 Qb3 Qb6"]
  ]},
  b_kid: { name: "Contre 1.d4 : Est-Indienne", side: "b", lines: [
    ["Classique", "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1 Nd7"],
    ["Sämisch", "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 d5 Nh5 Qd2 f5"],
    ["Fianchetto", "d4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7 Nc3 e5 e4 c6"],
    ["Contre le Londres", "d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3 c5 c3 Nc6 O-O"],
    ["Quatre pions", "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 O-O Nf3 c5 d5 e6 Be2 exd5 cxd5"]
  ]}
};


// Variantes pédagogiques complémentaires (coups légaux vérifiés, pas une preuve d'optimalité).
REP.w_e4.lines.push(
  ["Italienne – Pianissimo avec d3", "e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O d6 c3 O-O Re1 a6 Bb3 Ba7"],
  ["Sicilienne Alapin – échange au centre", "e4 c5 c3 d5 exd5 Qxd5 d4 cxd4 cxd4 Nc6 Nf3 Bg4 Be2 e6 O-O"],
  ["Française – échange", "e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O O-O Re1"]
);
REP.w_d4.lines.push(
  ["Londres – développement classique", "d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3"],
  ["Londres – contre ...Nh5", "d4 Nf6 Bf4 g6 e3 Nh5 Be5 f6 Bg3 Nxg3 hxg3 Bg7 Nf3"]
);
REP.b_e5.lines.push(
  ["Quatre cavaliers – Espagnole", "e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6 Bg5 Bxc3"],
  ["Écossaise – quatre cavaliers", "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 Nxc6 bxc6 Bd3 O-O"]
);
REP.b_caro.lines.push(["Échange – développement calme", "e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 Qd7"]);
REP.b_sic.lines.push(["Ouverte – Najdorf, attaque anglaise", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Nbd7"]);
REP.b_qgd.lines.push(["Orthodoxe – développement classique", "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6 Bd3"]);

// V3.5 : fiches pédagogiques originales. Les plans sont indicatifs, jamais des coups forcés.
REP.w_e4.lines.push(["Italienne – gambit Evans", "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O"]);
REP.w_d4.lines.push(["Londres – contre ...c6", "d4 d5 Bf4 c6 e3 Nf6 Nf3 Bf5 c4 e6 Nc3"]);
REP.b_e5.lines.push(["Espagnole – échange", "e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4 exd4 Nxd4"]);
REP.b_caro.lines.push(["Avance – attaque Tal", "e4 c6 d4 d5 e5 Bf5 h4 h5 Bd3 Bxd3 Qxd3 e6"]);
REP.b_sic.lines.push(["Ouverte – variante du Dragon", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2"]);
REP.b_fr.lines.push(["Classique – développement du cavalier", "e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7"]);
REP.b_scan.lines.push(["Principale Qd8", "e4 d5 exd5 Qxd5 Nc3 Qd8 d4 Nf6 Nf3 c6"]);
REP.b_qgd.lines.push(["Gambit Dame refusé – Cambridge Springs", "d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 e3 c6 Nf3 Qa5"]);
REP.b_slav.lines.push(["Semi-Slave – développement calme", "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4"]);
REP.b_kid.lines.push(["Averbakh", "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5 c5"]);

const OPENING_GUIDES={
 w_e4:{goal:"Prendre de l'espace au centre et développer rapidement les pièces.",risk:"Ne lance pas d'attaque avant d'avoir sécurisé le roi et vérifié la réponse adverse.",plans:[
 "Prépare d4 avec c3 et d3. Replace le fou sur b3 si nécessaire et mobilise les tours.",
 "Face au cavalier f6, consolide e4 avec d3. Le fou peut se replier vers c2.",
 "Profite de l'espace gagné par d5 et c4 ; développe le cavalier c3 et surveille les ruptures noires.",
 "Occupe le centre avec d4 ; après les échanges, développe les pièces sur des cases actives.",
 "Ne cherche pas à garder un pion à tout prix : développe-toi et conteste le centre avec c4.",
 "Avec c3 puis d4, construis un centre de pions ; gagne du temps sur la dame exposée.",
 "Fixe de l'espace avec e5 ; protège le centre et développe le fou c4.",
 "Après les échanges centraux, utilise le développement rapide et surveille les colonnes ouvertes.",
 "Soutiens e5 par d4 et c3 ; surveille les pressions sur d4 et b2.",
 "Conserve l'espace de e5 ; développe et prépare c4 pour contester d5.",
 "Développe Nc3 avec tempo sur la dame ; occupe d4 et protège ton roi.",
 "Avec le grand roque, prépare une attaque à l'aile roi seulement si le centre est sûr.",
 "Gagne de l'espace avec e5 et d4, puis défends tes pions avancés contre les ruptures.",
 "Construis progressivement le centre avec d3 et c3 ; prépare d4 au bon moment.",
 "Après l'échange en d4, protège le pion isolé et utilise l'activité des pièces.",
 "La structure symétrique exige du jeu actif : utilise la colonne e et cherche des déséquilibres.",
 "Le pion b sacrifié doit être compensé par le développement, c3 puis d4 ; ne chasse pas les pions."
 ]},
 w_d4:{goal:"Construire un centre solide avec des pièces bien coordonnées.",risk:"Ne joue pas le système automatiquement : surveille b2 et les attaques sur le fou f4.",plans:[
 "Soutiens d4 par c3 et e3, puis envisage Ne5 lorsque les pièces sont prêtes.",
 "Avec c4 et Qb3, mets la pression sur le centre et b7 ; veille à la structure après l'échange des dames.",
 "Face à Qb6, protège b2 ; réorganise les pièces si le pion noir arrive en c4.",
 "Contre le fianchetto, termine le développement et surveille les ruptures c5 ou e5.",
 "Développe calmement et surveille la diagonale du fou b7.",
 "Face à f5, contrôle e5 ; prépare une rupture centrale sans affaiblir ton roi.",
 "Avec d5 et e4, utilise l'espace ; protège le centre contre les ruptures noires.",
 "Coordonne Bd3, Nbd2 et Nf3, puis envisage e4 ou Ne5 selon la position.",
 "Après Nh5, préserve le fou ou accepte l'échange si la structure et l'activité le justifient.",
 "Conteste d5 par c4, développe Nc3 et surveille les tensions centrales."
 ]},
 b_e5:{goal:"Disputer immédiatement le centre blanc et développer les pièces.",risk:"Surveille f7, les échecs de dame et les ouvertures de lignes avant le roque.",plans:[
 "Prépare le roque et conserve un centre flexible ; le fou peut se replier sur a7.",
 "Conteste le centre blanc par d5 et cherche l'activité des pièces après les échanges.",
 "Calcule les menaces sur f7 avant toute capture ; la ligne illustre une défense concrète, non forcée.",
 "Après Nxe4 et Nd6, calcule les échanges centraux ; développe les fous et sécurise le roi.",
 "Contre d3, développe ton fou, roque et consolide e5.",
 "Pression sur d4 avec Bc5 ; calcule avant d'exposer la dame sur f6.",
 "Réponds au gambit par d5 pour ouvrir le centre ; développe les pièces rapidement.",
 "Refuser le pion f4 permet de développer Bc5 ; conteste d4 et sécurise ton roi.",
 "Défends e5 puis f7 avec Nc6 et g6 lorsque la dame est en h5 et le fou en c4.",
 "Développe les cavaliers et roque ; surveille les clouages sur les cavaliers.",
 "Après l'échange en c6, exploite les colonnes et l'activité plutôt que la seule structure.",
 "Après dxc6, utilise la paire de fous et défends e5 ; f6 demande de la vigilance sur le roi."
 ]},
 b_caro:{goal:"Contester e4 avec d5, en gardant une structure solide.",risk:"Ne bloque pas inutilement le fou c8 et ne néglige pas les attaques contre le fou sorti.",plans:[
 "Après Bf5, conteste la chaîne blanche avec c5 ; surveille les prises en c4.",
 "Face à g4 et h4, protège le fou et calcule les poussées de pions avant de roquer.",
 "Après les échanges en e4, développe le fou puis les cavaliers ; garde le centre sous contrôle.",
 "Profite des colonnes et développe le fou hors de la chaîne de pions.",
 "Face au pion isolé d4, vise le contrôle de d5 et l'activité des pièces.",
 "Le clouage Bg4 peut gêner le développement ; calcule les prises avant de gagner un pion.",
 "Face à f3, attaque le centre et développe sans chercher un gain immédiat.",
 "Dans la structure d'échange, fais sortir les pièces et protège b7 quand la dame blanche arrive en b3.",
 "Face à h4, conserve le contrôle du centre et calcule le sort du fou avant de pousser h5."
 ]},
 b_sic:{goal:"Créer un déséquilibre central grâce à c5 et obtenir du contre-jeu.",risk:"Évite les poussées d'aile automatiques si le centre ou le roi est vulnérable.",plans:[
 "Dans la Najdorf avec Be2, e5 gagne de l'espace ; surveille d5 et développe Be7.",
 "Face à Be3 et f3, prépare le développement et le contre-jeu à l'aile dame.",
 "Contre c3, Nf6 attaque e4 ; conteste le centre avec d6 ou e6.",
 "Après Bb5+, développe avec tempo et prépare la rupture d5 si elle est possible.",
 "Contre le dispositif fermé, fianchetto et contrôle de d4 ; surveille f4.",
 "Face à f4 et Bc4, préserve f7 et conteste le centre avant d'attaquer.",
 "Refuse le gambit par Nf6 ; attaque e4 et vise un développement rapide.",
 "Face à l'attaque anglaise, surveille le roque opposé et les poussées de pions ; cherche du contre-jeu.",
 "Dans le Dragon, le fou g7 vise la grande diagonale ; utilise la colonne c et surveille l'attaque à l'aile roi."
 ]},
 b_fr:{goal:"Attaquer le centre blanc avec d5 puis chercher des ruptures.",risk:"Le fou c8 peut manquer d'espace : prépare son développement et évite de subir la chaîne de pions.",plans:[
 "Attaque la base d4 avec c5 et Qb6 ; cherche du jeu avant que le centre blanc se stabilise.",
 "Après l'échange symétrique, développe les pièces et conteste la colonne e.",
 "Avec c5 contre Nd2, ouvre le centre et développe avec vigilance lorsque la dame est exposée.",
 "Après Bxc3, joue contre la structure blanche ; surveille la menace Qg4 sur g7.",
 "Face à e5, retraite du cavalier et préparation de c5 ; organise la sortie du fou c8."
 ]},
 b_scan:{goal:"Échanger le pion e4 puis développer vers un centre stable.",risk:"La dame sortie tôt peut être attaquée avec tempo : évite de la déplacer inutilement.",plans:[
 "Qa5 maintient une présence sur la diagonale ; développe Nf6, c6 et Bf5.",
 "Face à d4 direct, développe Nf6 et Bg4 ; calcule le repli de la dame.",
 "Le retour Qd8 évite les nouvelles attaques de dame ; récupère le temps par un développement efficace."
 ]},
 b_qgd:{goal:"Soutenir d5 par e6 et construire une position robuste.",risk:"Surveille les clouages sur f6 et la sortie du fou c8 avant de libérer le centre.",plans:[
 "Développe puis prépare une libération centrale ; les échanges peuvent laisser le pion d5 isolé.",
 "Dans la structure d'échange, surveille l'attaque de minorité blanche ; active le fou c8.",
 "Face à Bf4, c5 conteste le centre ; développe activement après dxc5.",
 "Contre le Londres, attaque d4 avec c5 et développe Bd6.",
 "Face au Colle, anticipe e4 et calcule les échanges centraux.",
 "Contre la Catalane, dxc4 et b5 cherchent du jeu à l'aile dame ; surveille le fou g2.",
 "Coordonne les tours et prépare c5 ou e5 selon la structure.",
 "Qa5 crée des pressions sur c3 et la diagonale a5-e1 ; vérifie les clouages avant toute combinaison."
 ]},
 b_slav:{goal:"Soutenir d5 avec c6 tout en gardant le fou c8 disponible.",risk:"Ne cherche pas à conserver le pion c4 au prix du développement.",plans:[
 "Après dxc4 et a4, développe Bf5 et termine le développement.",
 "Sors le fou avant e6 ; surveille Nh4 et les conséquences de l'échange en g6.",
 "Structure symétrique : cherche l'activité des pièces et des colonnes ouvertes.",
 "Contre le Londres, développe Bf5 et surveille la pression de Qb3 sur b7.",
 "Dans la Semi-Slave, termine le développement et calcule dxc4 avant de préparer une rupture."
 ]},
 b_kid:{goal:"Laisser les blancs avancer au centre pour mieux le contester ensuite.",risk:"Ne lance pas une attaque à l'aile roi sans tenir compte des ruptures au centre.",plans:[
 "Prépare e5, développe les pièces et adapte le jeu d'aile à la structure centrale.",
 "Face à f3, surveille l'attaque blanche ; calcule les ruptures e5 et f5.",
 "Contre le fianchetto blanc, construis une pression centrale avec e5 et c6.",
 "Face au Londres, c5 conteste d4 ; développe avant d'ouvrir le centre.",
 "Face aux quatre pions, conteste immédiatement le centre avec c5 et e6.",
 "Face à Bg5, c5 attaque d4 ; calcule les échanges et évite de subir l'espace blanc."
 ]}
};

// Illustrations de pièges : suites légales, non forcées, distinctes de la variante étudiée.
const OPENING_TRAPS={
 w_e4:{name:"Mat de Légal (exemple)",moves:"e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#",tip:"Le clouage apparent du cavalier n'est pas absolu. La prise de dame permet ici un mat, mais il faut calculer toutes les réponses avant Nxe5."},
 b_e5:{name:"Coup du Berger : erreur à éviter",moves:"e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#",tip:"Nf6 attaque la dame mais laisse f7 sans défense dans cette position. Repère d’abord la menace de mat."},
 b_caro:{name:"Mat sur d6",moves:"e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6 Nd6#",tip:"La dame e2 cloue le pion e7. Avant Ngf6, repère la menace Nd6#."},
 b_qgd:{name:"Piège de l’éléphant",moves:"d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8",tip:"La prise du cavalier d5 suivie de la prise de dame ne gagne pas de matériel pour les blancs : l’échec intermédiaire sur b4 retourne la combinaison."}
};

const PUZ=[["4rrk1/Q4ppp/2p5/8/3p1q2/3P1N2/PP2PP1n/4RRK1 w - - 0 24","f3h2 e8e6 e2e3 f4g5 g1h1",1055,"Morozevich, Alexander – Naiditsch, Arkadij, 2009",0],["r3r1k1/pp1qppb1/2p3p1/7p/3PpP2/BPP1P1Pb/P3Q1BP/3R1RK1 b - - 4 17","h3g4 e2c2 g4d1",925,"Bartel, Mateusz – Malakhov, V, 2015",0],["r3r1k1/pp3p2/3p1npQ/1P1P3p/P2Pp1b1/6R1/3NBP1q/2K3R1 w - - 0 23","e2g4 h2g1 g3g1",1590,"Timmermans, Mark – Van Wely, Loek, 2016",0],["r1bq2k1/1pp2ppp/5n2/4r3/2p5/pP1BP3/P2QNPPP/R4RK1 w - - 0 16","d3h7 g8h7 d2d8",925,"Nakamura, Hikaru – Carlsen, Magnus, 2018",0],["2r2bk1/pp3ppp/2r5/1q2P3/3P1P2/PP1R2PP/1B5K/2RQ4 b - - 2 27","c6c1 b2c1 c8c1",1305,"Vachier-Lagrave, Maxime – Nakamura, Hikaru, 2018",0],["r2q1rk1/p5bp/1pn1b1p1/3npp2/1p6/P1NPP1P1/1B2NPBP/2RQ1RK1 w - - 0 15","c3d5 e6d5 e3e4 f5e4 d3e4 d5e6 c1c6 d8d1 f1d1",1885,"Nielsen, Peter Heine – Svidler, Peter, 2010",0],["r4r2/p5k1/2p3p1/2Rqpb2/4N2R/1P2P3/P2P1P2/3QK3 b - - 0 22","d5d8 h4h2 f5e4",925,"Jobava, Baadur – Stephan, Victor, 2019",0],["r2qr3/2pp1pkp/b1p3p1/p7/P7/1PnBPQ2/2PN1PPP/R4RK1 w - - 4 15","d3a6 a8a6 e3e4 d8f6 f3d3 c6c5 e4e5 e8e5 d3c3",1790,"Bellon Lopez, Juan Manuel – Ljubojevic, Ljubomir, 1972",0],["rnbqk1nr/ppp2ppp/3b4/8/3P4/8/PPP1P1PP/RNBQKBNR b KQkq - 0 4","d8h4 g2g3 d6g3 h2g3 h4h1",1340,"Bird, Henry – Steinitz, Wilhelm, 1866",0],["b4rk1/5pbp/1p2pnp1/QP1pn3/2pP1P2/2P1PN2/1BB3PP/5RK1 b - - 0 22","e5f3 g2f3 b6a5",925,"Bird, Henry – Lasker, Emanuel, 1890",0],["4r1k1/p3bp1p/1p4p1/3q1p2/8/1P2PR1Q/PBr3PP/R5K1 w - - 2 27","h3h7 g8h7 f3h3 e7h4 h3h4 h7g8 h4h8",2135,"Van Vliet, Louis – Passmore, S., 1900",1],["3qr2r/1b4k1/pn1pp1p1/3n1BNp/1p1P3P/5RN1/PPP2PP1/1KQ1R3 b - - 0 24","e6f5 g3f5 g6f5",925,"Kramnik, Vladimir – McShane, Luke J, 2012",0],["2rn2k1/p3q2p/3pp3/3p2p1/1r1Pp3/R1P1P1P1/3N1P1P/2Q1R1K1 w - - 0 24","c3b4 c8c1 e1c1",1685,"Urkedal, Frode Olav Olsen – Ivanchuk, Vassily, 2014",0],["3rr1k1/1q4bp/p3p1p1/Q1B1p3/2P1N3/6PP/1Pn2PK1/3RR3 b - - 2 25","d8d1 e1d1 b7e4",925,"Danielian, Elina – Hou, Yifan, 2012",0],["r4rk1/ppN3pp/2n1pnq1/8/2B2P2/4P1b1/PP4P1/R1BQ1R1K w - - 5 19","c4e6 g8h8 c7a8",925,"Kaidanov, Gregory – Umetsubo, Cesar Hidemitsu, 2017",0],["5rk1/5ppp/b1p1p3/2PnP3/1q1B4/6P1/4rP1P/1BQRR1K1 w - - 9 29","e1e2 a6e2 c1c2 f8b8 c2e2 b4b1 d1b1 b8b1 g1g2",2075,"Wojtkiewicz, Aleksander – Privman, Boris, 2003",0],["r4rk1/pp1b2bp/1q2ppp1/1PnpP3/3Q1P2/2N1P1P1/P5BP/1RB2RK1 w - - 0 18","c1a3 f6e5 d4c5 f8c8 c5b6",1055,"Timman, Jan H – Borm, Frans, 1975",0],["1rbq1r1k/ppn3bp/3p2P1/2p1p3/2Pn3N/3PN1PB/PP3P1P/1RBQR1K1 b - - 0 17","c8h3 d1h5 h7h6",1875,"Iba – Soltis, Andrew, 1988",0],["r1bq1rk1/ppp1npbp/3p2p1/4p3/3nP3/3PBNP1/PPPQNPBP/R3K2R b KQ - 8 9","c8h3 e1g1 d4f3 g2f3 h3f1",1150,"Barcza, Gedeon – Tal, Mikhail, 1971",0],["5rk1/p2rqppp/bp2pn2/4B3/2p5/PP2P1P1/3Q1PBP/R2R2K1 w - - 2 19","e5f6 d7d2 f6e7 d2d1 a1d1",1910,"Nakamura, Hikaru – Kramnik, Vladimir, 2018",0],["1r3rk1/ppp2pbp/3p2p1/3Nn2q/2P2P2/1P2R1PP/PB1Q4/R5K1 b - - 0 18","e5f3 e3f3 h5f3 d5e7 g8h8 b2g7 h8g7",1185,"Meier, Georg – Korobov, A, 2014",0],["3rr1k1/pp3pb1/nqb2npp/2p5/8/1PN1PNP1/PBQ2PBP/R2R2K1 b - - 4 18","a6b4 c2e2 f6e4 c3e4 c6b5 e2e1 b4c2 d1d8 c2e1 d8e8 b5e8 f3e1 g7b2",1575,"Ehlvest, Jaan – Howell, David W L, 2016",0],["2br2k1/2p2pnp/ppNq1bp1/8/3PrP2/PQN3P1/1P5P/3RR1K1 w - - 0 23","c3e4 d6c6 d4d5 c6c5 e4c5",1055,"Sasikiran, Krishnan – Shabalov, A, 2015",0],["r4k2/pp1b1p1p/6p1/2np4/3N4/2P3P1/PP1rBP1P/1R2R1K1 w - - 6 21","d4f3 d2e2 e1e2",1780,"Stefanova, Antoaneta – Dornbusch, Tatiana, 2019",0],["rnbqnrk1/pp3pbp/2pp2p1/4p3/2P5/1P1P1NP1/PB1NPPBP/R2Q1RK1 b - - 2 9","e5e4 b2g7 e4f3 g7f8 f3g2 g1g2 g8f8",2135,"Malakhov, Vladimir – Ab Rahman, M., 1992",0],["3r1rk1/p4ppp/1p2p3/q2n4/NnpP1P2/PP4P1/1Q3PBP/2RR2K1 b - - 0 20","b4d3 d1d3 c4d3",925,"Eljanov, Pavel – Najer, Evgeniy, 2017",0],["4k3/1p3p1p/p3pqr1/7Q/4P3/1P6/PpP2P1P/3R1K2 w - - 2 24","h5c5 f6d8 d1d8",925,"Jones, G – Bacrot, Etienne, 2018",0],["4r1k1/pp2qp1p/6p1/2P2p2/QP6/P1b1rN1P/6P1/2R1R2K w - - 1 26","e1e3 e7e3 c1c3",1590,"Nakamura, Hikaru – Kacheishvili, Giorgi, 2009",0],["1rrb4/3k1ppp/p2Pp3/4P2b/5P2/2N3P1/Pn4BP/R1B2RK1 w - - 0 23","c1b2 b8b2 c3a4 b2g2 g1g2",1720,"Pelletier, Yannick – Morozevich, Alexander, 2012",0],["r2qr1k1/pp4pp/2nb1p2/1N1pN2b/8/3PB1PP/PP3PB1/2RQ1RK1 b - - 0 16","h5d1 g2d5 g8f8",1590,"Maiwald, Jens-Uwe – Sokolov, I, 2003",0],["r3k2r/pp1nnppp/4b3/3pb1q1/8/BPN1NBP1/P2PP2P/R2Q1RK1 b kq - 2 15","e5c3 d2c3 g5e3",925,"Belous, Vladimir – Dreev, Aleksey, 2013",0],["5r2/pp1kq1p1/2pbp3/3n2P1/1P2Q1B1/8/P2PP2P/2B1K2R b K - 4 23","f8f4 e4e6 e7e6 g4e6 d7e6",1340,"Dizdarevic, Emir – Vaganian, Rafael A, 1999",0],["2b1q3/2p2p1k/6pp/1P3B2/Q1Nb4/3P2P1/nP3P1P/3R2K1 b - - 0 27","e8e2 d1f1 c8f5",1780,"Mammadov, Z – Sokolov, Ivan, 2016",0],["3rr1k1/2p2pbp/bpnq2p1/p2np1N1/P7/2PP1QP1/1P3PBP/R1B1R1K1 w - - 0 16","f3f7 g8h8 f7e8 d8e8 g5f7 h8g8 f7d6",1850,"Vasiukov, Evgeni – Alburt, Lev, 1972",0],["4r1k1/1p3ppb/3q3p/Q2p1P2/Pb1n4/BP1P1N2/2P3BP/5R1K b - - 1 28","d4f3 g2f3 b4a3",925,"Gomes, Mary Ann – Van Wely, Loek, 2016",0],["r2r1k2/1p3pp1/1pp1q3/4p2R/1PP1PbP1/P4Q2/5PK1/R1B5 b - - 10 26","d8d3 c1f4 d3f3",1495,"Phillips, Roy – Timman, Jan H, 1998",0],["2k4r/pp3p2/2p2qr1/2bnpN1R/4P3/1P3PP1/PBP1Q2K/3R4 w - - 1 28","f3f4 g6g8 b2e5 f6e5 f4e5",1720,"Miles, Anthony J – Perecz, Laszlo, 1979",0],["3r2k1/ppq1prb1/2p3pp/4Nb2/8/2n3P1/PP2QPBP/R1B1R1K1 w - - 0 20","b2c3 g7e5 e2e5 c7e5 e1e5 d8d1 g2f1",1185,"Stein, Leonid – Berger, Bela, 1964",0],["r1b2rk1/ppq1npp1/2nbp2p/2pp4/4P3/3P1NP1/PPPNQPBP/R1B1R1K1 w - - 0 10","e4e5 d6e5 f3e5 c7e5 e2e5 c6e5 e1e5",1280,"Kiik, Kalle – Psakhis, Lev, 1988",0],["r1b2rk1/p1q1npp1/1pnbp2p/2pp4/4P3/3P1NP1/PPP1QPBP/R1B1RNK1 w - - 0 11","e4e5 c6e5 f3e5",1020,"Kiik, Kalle – Psakhis, Lev, 1988",0],["1rb2rk1/p1q1npp1/1pnbp2p/2pp4/4P2P/3P1NP1/PPP1QPB1/R1B1RNK1 w - - 1 12","e4e5 c6e5 f3e5",1020,"Kiik, Kalle – Psakhis, Lev, 1988",0],["3qrrk1/pb3ppp/1p2p1n1/2p1n1P1/3p1P2/3P2PB/PPPB3N/R2QR1K1 w - - 0 19","f4e5 d8d5 e1e4",925,"Botvinnik, Mikhail URS – Letzelter, Jean-Claude, 1968",0],["3rbr1k/pp4p1/1bn1pp1p/1Nq5/2B2PQ1/PPB1P3/6PP/3R1R1K b - - 0 27","e8h5 d1d8 h5g4 d8f8 c5f8",1055,"Adly, A – Sokolov, Ivan1, 2008",0],["2r1r1k1/2b2ppp/2p3q1/p1np4/P2P4/4BB1P/4QPP1/1R3RK1 w - - 0 24","d4c5 d5d4 f3g4 d4e3 g4c8 e3f2 e2f2",1185,"Yu, Yangyi – Lin Chen, 2015",0],["3q2k1/pp1r2b1/2p1r1p1/2P1ppnp/8/3PP1Q1/P4PPP/B1R1RBK1 b - - 0 28","h5h4 g3g5 d8g5",1685,"Tate, Alan – Abel, D, 2019",0],["r4Nk1/pbp3pp/1p1p1n2/4n3/2P1P3/1P2b1qP/P3NPB1/R2Q1RK1 b - - 1 17","e5f3 g1h1 g3h2",925,"Smejkal, Jan – Kavalek, Lubomir, 1997",1],["r1b2rk1/pp2qppp/8/4n3/2B1p3/1P2P1P1/PBQP3P/R4RK1 b - - 2 18","e5f3 f1f3 e4f3",1305,"Popov, Val – Inarkiev, Ernesto, 2011",0],["rbbq1rk1/pp3ppp/5n2/1N1p4/8/1P1BPQ2/PB3PPP/R4RK1 b - - 0 13","c8g4 b2f6 d8d7 f3g4 d7g4",2290,"Mikhalevski, Victor – Motylev, Alexander, 2015",0],["3r2k1/1p3ppp/1Bp2n2/4N3/1b2PP2/1bNn2P1/1P4BP/2R3K1 b - - 4 24","b4c5 b6c5 d3c1",925,"Ostermeyer, Peter, Dr. – Pachman, Ludek, 1975",0],["qr4k1/1b3ppp/r4n2/p3B3/1pp5/1Q4P1/4PPBP/R2R2K1 w - - 0 20","e5b8 a8b8 b3c4",1780,"Szabo, Laszlo – Felmeri, Janos, 1963",0],["3rr1k1/ppb2pp1/2p1qnbp/2P1p3/1Pn1P3/P1N1N1P1/1B3PBP/2QRR1K1 w - - 1 22","c3d5 c4e3 d5c7 d8d1 e1d1 e6b3 f2e3",2135,"Reti, Richard – Villegas, Benito, 1924",0],["q1r3k1/1b2bppp/4p3/1Nn3B1/6n1/5NP1/1PQ1PPBP/2R3K1 b - - 3 18","c5e4 c2c8 b7c8",2065,"Li Chao – Giri, Anish, 2013",0],["5rk1/pb1n3p/1p1r2p1/2pPqp2/2P1p1P1/PP2P1Q1/1R4BP/3R1NK1 b - - 6 26","f5f4 e3f4 e5b2",925,"Granda Zuniga, Julio E – Narciso Dublan, Marc, 2013",0],["2r3k1/1qr2pp1/1p2pn1p/p2bQ3/8/1P2PN1P/P3BPP1/2R2RK1 w - - 4 23","e2a6 c7c1 a6b7",925,"Alekseev, Evgeny – Rusanov, Michail, 2014",0],["2r2rk1/1b2bppp/pp2p3/2n5/P2RPB2/2q2NP1/5PBP/1R1Q2K1 w - - 4 19","f4d2 c3a3 d2b4 a3a2 d4d2 a2a4 d1a4 c5a4 b4e7",1980,"Bu, Xiangzhi – Li, Wenliang, 2002",0],["rnbqr1k1/pp3ppp/5n2/2p5/2PpPR1N/1P1P2P1/PB4BP/R2Q2K1 b - - 0 15","g7g5 f4f5 g5h4",1115,"Heimann, Al – Wolff, Patrick, 2017",0],["r2r2k1/p4ppp/5n2/3q1b2/2QN4/3P2P1/P2N1P1P/R3R1K1 w - - 1 22","d4c6 d5d3 c6d8",1685,"Flohr, Salo – Estrin, Yakov, 1955",0],["r2q1rk1/pbpnbppp/1p6/4N3/2p5/1P2P1P1/PB3PBP/R2Q1RK1 b - - 1 13","b7g2 e5d7 g2f1",925,"Chatalbashev, Boris – Georgiev, Ki, 2015",0],["1rb2rk1/p6p/1p1N1p2/2p1n3/2Pp1R2/3P2qP/PP1Q2B1/4R1K1 w - - 0 23","d6c8 b8c8 e1e5 f6e5 f4g4 g3g4 h3g4",2400,"Kramnik, Vladimir – Ivanchuk, Vassily, 2009",0],["r1q1k2r/p3ppb1/1p1p1n1p/3Nn3/2PN2pQ/1P4P1/P3PPKP/R1BR4 b kq - 0 16","f6d5 c4d5 e5g6 h4h5 g7d4 d1d4 c8c3 d4c4 c3a1",2170,"Wang, Yue – Karjakin, Sergey, 2013",0],["2r3k1/pq1r2bp/1p4p1/3Np3/1BPnQ3/6P1/P4PKP/2R1R3 w - - 1 26","d5e7 d7e7 b4e7 b7e4 e1e4",2385,"Dominguez Perez, Leinier – Kasimdzhanov, Rustam, 2014",0],["6k1/1b1n1p1p/1p2N1p1/2rP4/2p5/6P1/P1R2PBP/6K1 b - - 8 24","c5b5 c2c1 f7e6 d5e6 d7c5 g2b7 c5b7",1850,"Domogaev, Sergey – Le, Quang Liem, 2013",0],["3rr1k1/p4pb1/1pb4p/2pNnqp1/P3Pp2/2NP4/1P5P/R1BQ1R1K w - - 0 26","e4f5 d8d5 c3d5",925,"Wang, Hao – Ma, Qun, 2010",0],["2rq1rk1/pb2pp1p/3p2p1/1P6/1n2n3/1PB1QNP1/P3PPBP/2RR2K1 b - - 0 16","b4a2 c3b2 a2c1",1115,"Ushenina, Anna – Zhao, Xue, 2016",0],["r4rk1/ppp2p1p/1q4pP/5b2/2BP1Qn1/4Pp2/PP1B1P2/R3K2R w KQ - 0 21","h1g1 a8e8 g1g4 f5g4 f4g4",2100,"Yermolinsky, Alex – Bora, Safal, 2014",0],["2r5/r1NnQpkp/6p1/5q2/5P2/P7/6PP/R1R4K w - - 1 26","c7e8 c8e8 e7e8",1780,"Krasenkow, Michal – Van Meegen, Ruud, 2016",0],["2r2b1r/1q1n2k1/p5p1/1pp1ppB1/4N1Pp/3P4/PP1QPP1P/2RR2K1 w - - 2 26","g4f5 g6f5 g5f6 g7h7 e4g5 h7g6 f6h8 f8h6 f2f4",1885,"Tomashevsky, Evgeny – Zhou, Jianchao, 2009",0],["r1bq1rk1/ppp1nNbp/6p1/2p5/8/2n3P1/PP2PPBP/R1BQ1RK1 w - - 0 12","d1d8 f8d8 f7d8 c3e2 g1h1 e2c1 a1c1",2135,"Smirin, Ilia – Arnarsson, Hrannar, 2000",0],["2r3k1/p4p1p/1p2pQ2/3q4/3NR1P1/5P1b/PP5P/6K1 b - - 0 27","d5e4 f3e4 c8c1 g1f2 c1f1 f2g3 f1f6",1945,"Beliavsky, Alexander G – Khamrakulov, Ibragim S., 2007",0],["rnq2rk1/pp3ppp/2pb4/3PpbB1/2P1B3/2P2N2/P4PPP/R2Q1RK1 w - - 1 14","e4f5 c8f5 d5c6 b8c6 d1d6",2005,"Korchnoi, Viktor – Jussupow, Artur, 1990",0],["5rk1/pp5p/2p2r2/2QB2pq/2n2P2/2P3P1/P3P2P/R3R1K1 b - - 0 19","c6d5 c5d5 h5f7",925,"Hergott, Deen – Shirov, Alexei, 1994",0],["r2qk2r/ppp2ppp/1nn2b2/4p3/4P1b1/1P1P1NPP/P4PB1/RNBQ1RK1 b kq - 0 10","g4f3 g2f3 d8d4 c1e3 d4a1 d1d2 c6d4",1945,"Reinderman, Dimitri – Korobov, A, 2008",0],["r2qk2r/ppp3b1/3p2pn/2nPp3/2P1p1P1/2N1Q1Pp/PP2N2P/R1B1KB1R b KQkq - 0 14","h6g4 e3c5 d6c5",925,"Sokolov, Ivan – Tseshkovsky, Vitaly, 1989",0],["6k1/p4ppp/Qp6/2p5/2P5/3q2P1/PB2r1BP/2R3K1 b - - 0 27","d3e3 g1h1 e2e1 g2f1 e3f3 h1g1 f3f1",1755,"Cekro, Ekrem – Timman, Jan H, 2005",1],["r5k1/7p/1b4p1/1P1R1p2/1rn2P2/4pKP1/1P2P2P/NRB5 b - - 3 30","c4a3 c1e3 a3b1 e3b6 a8a1",1340,"Gorlanov, Vladislav – Zvjaginsev, Vadim, 2014",0],["r5k1/pp1qn1pp/6n1/3N1b2/3Pp3/2N1P1P1/PP1Q2BP/5RK1 b - - 0 17","e7d5 f1f5 d5c3",925,"Bellon Lopez, Juan Manuel – Cardoso, Radolfo Tan, 1975",0],["r4br1/pp2k3/2qpbnBp/4p1pP/1nP5/1PN2NP1/P3QP2/R1B1K2R w KQ - 1 20","e1g1 g8g6 h5g6",1400,"Quinteros, Miguel A. – Munoz, Miguel, 1993",0],["1rbr2k1/1pp1npp1/pbQ5/4p3/1P2n2p/P2BPPP1/1B1P1N1P/3R1RK1 b - - 0 18","e4f2 d3h7 g8h7 c6c4 f2d1",1910,"Staunton, Howard – Williams, Elijah, 1851",0],["r4rk1/pb3p1p/1p1p2p1/4bn2/1PP4q/P1N3P1/1B1QBP1P/R3R1K1 b - - 0 16","f5g3 f2g3 e5d4 d2d4 h4d4",1530,"Sergeev, A. – Sozin, Veniamin, 1924",0],["r1bqk1nr/1pp3pp/3p4/p2N1p2/1PPPp3/2QnP1P1/1P2KPBP/R1B3NR b kq - 2 12","a5b4 d5b4 a8a1 b4d3 e4d3",1055,"Hodgson, Julian M – Wolff, Patrick, 1989",0],["7r/pp2nk2/n1pQbbp1/q3pp2/2P5/BPN1P1P1/P3NPB1/2K4R b - - 1 18","e7c8 h1h7 f6g7 h7g7 f7g7 d6e6 a5a3",2325,"Tsarouhas, Konstantinos – Georgiev, Kiril, 1991",0],["r4r1k/pp1bb1pp/1qpp1n2/3P2N1/2P3p1/1P2P1P1/PBQ1N2P/R4RK1 b - - 7 17","b6e3 g1h1 e3g5",925,"Tal, Mikhail – Semenikhin, V., 1954",0],["q6k/p4Q1p/6p1/5p2/5P2/3P4/Pb2rN1P/1R4K1 w - - 0 24","g1f1 a8e8 f7e8 e2e8 b1b2",1720,"Kavalek, Lubomir – Fabian, J, 1963",0],["4r1k1/pp2b2p/3p2pB/2pNn3/2P5/3q2P1/PP4KP/R4Q2 w - - 0 22","d5e7 e8e7 f1f8",925,"Zvjaginsev, Vadim – Ponomarenko, A, 2015",1],["1q4k1/p3r1pp/1p2np2/1P2p3/2P5/3R1NP1/P1Q1PP1P/6K1 b - - 1 26","e5e4 d3d5 e4f3",925,"Carpenter, Romie – Seirawan, Yvette, 1994",0],["r4rk1/p1p1qpp1/1n3n2/1Q1P1b1p/1b2pP2/2N1P3/P2PN1PP/R1B1KB1R w KQ - 0 13","d5d6 e7d6 b5f5",1305,"Keres, Paul – Schmidt, Paul Felix, 1936",0],["3r1rk1/ppp1q1pp/2n5/8/2PpBN2/1P4Pb/P2QP2K/R4R2 w - - 0 20","e4d5 d8d5 f4d5",1400,"Pleci, Isaias – De Ronde, Chris, 1939",0],["2r3k1/pp2bppp/1q3n2/8/6b1/PrN3P1/1PQ2PBP/1RB2RK1 b - - 2 20","c8c3 b2c3 b3b1",925,"Radulov, Ivan – Ribli, Zoltan, 1977",0],["r1b1qrk1/ppp3b1/3p3p/4P2n/1PP5/2BP1N2/P4PBP/1R1Q1RK1 b - - 0 18","h5f4 f3e1 f4h3 g1h1 h3f2 f1f2 f8f2",1280,"Nunez Vallina, Jose Antonio – Nunn, John D M, 1992",0],["r6k/p1pq2pp/1p1pR1b1/3P4/2P5/1PQ3P1/PB2r2P/R5K1 b - - 1 23","g6e4 a1e1 e2g2 g1h1 g2g3 e6e4 g3c3 b2c3 a8g8",1980,"Ljubojevic, Ljubomir – Adams, Michael, 1992",0],["3rr1k1/pp3pb1/2P3pp/8/2P5/P2RB3/1q3PPP/3Q1K1R b - - 0 20","d8d3 d1d3 b2a1 f1e2 a1h1",1055,"Bistric, Faruk – Bareev, Evgeny, 1999",0],["3r1rk1/1R3ppp/p7/8/B4Q2/q4bP1/P4P1P/R5K1 w - - 2 23","b7b3 a3a2 b3a3 a2a3 a1a3",1055,"Gurevich, Mikhail – Rychagov, Mikhail, 1996",0],["4rrk1/ppp2qp1/2n1b2p/b1P1p3/5pP1/PN1P3P/4PPB1/1R1QNK1R w - - 1 22","g2c6 b7c6 b3a5",925,"Blackburne, Joseph – Marshall, Frank, 1901",0],["4rrk1/pp4qp/3p1b1R/1p1b4/P1PP1P2/4B1P1/3QNP2/1R2K3 w - - 7 25","h6f6 f8f6 c4d5",925,"Hartston, William R – Littlewood, Norman, 1965",0],["1r3rk1/Rp4b1/3Rb2p/1P2p1pq/2P3n1/5NP1/1B2PPB1/2Q3K1 b - - 0 25","e5e4 a7b7 b8b7",1875,"Seirawan, Yasser – Lobron, Eric, 1981",0],["r4r1k/1pp3p1/p2p1bq1/3P3p/1P3P2/P1Nb1Q1P/3B2PK/4RR2 w - - 1 24","f4f5 d3f5 f3f5 f6e5 e1e5 f8f5 e5f5",1185,"Filippov, Va – Van Wely, Loek, 2004",0],["2r3k1/5pb1/p1p2qpp/1p2r3/1P2P1b1/P3B1P1/3Q1PBP/R2R2K1 w - - 0 24","f2f3 g4f3 d1f1 c8d8 d2e1 e5e4 g2f3 e4e7 e1f2 f6a1 f1a1",2395,"Kovalyov, A – Shabalov, A, 2012",0],["r1bq1rk1/pppp1ppp/2n2n2/3N4/1bPNp3/4P3/PP1P1PPP/R1BQKB1R w KQ - 2 7","d4c6 d7c6 d5b4",925,"Vaulin, Alexander – Rublevsky, Sergei, 1997",0],["3r2k1/1pp4p/p1n1q1p1/2Q5/1P2B3/P3P1Pb/3N1R1P/6K1 b - - 1 27","e6e4 f2f8 d8f8 c5f8 g8f8",2005,"Korchnoi, Viktor – Krush, Irina, 2007",0],["5rk1/2p4p/2Q1br2/P2p2p1/N3p3/P3PqP1/3R2BP/R4q1K w - - 0 29","a1f1 f3e3 f1d1 e6g4 c6d5",1055,"Djuric, Stefan – Kupreichik, Viktor D, 1984",0],["r3kb1r/ppp4q/2n5/3Bp1p1/1P6/P2PB1p1/2Q1PP1P/R4RK1 w kq - 0 16","d5c6 e8d8 e3g5 f8e7 g5e7",1055,"Larsen, Bent – Larsen, Alfonso, 1992",0],["r1b2rk1/ppp1qp1p/2p2p2/8/2PQ4/2P1P3/P4PPP/R3KB1R b KQ - 0 11","f8d8 d4d8 e7d8",1115,"Golombek, Harry – Flohr, Salo, 1935",0],["4r1k1/1Rpq1pp1/7p/8/3P4/5QP1/P4P1P/4rRK1 b - - 6 25","e1f1 g1f1 d7h3 f3g2 e8e1 f1e1 h3g2",1755,"Luckis, Marcos – Graf-Stevenson, Sonja, 1942",0],["6k1/2pb1ppp/2nP4/1R4N1/2Pp1P1K/3nr3/Q5BP/2r5 b - - 3 26","h7h6 a2a8 e3e8 a8e8 d7e8",1340,"Van Wely, Loek – Van den Doel, Erik, 2016",0],["3r1rk1/6pp/5p2/1p2q3/2b5/P1Q2BP1/4PP1P/R1R3K1 b - - 5 24","d8d1 c1d1 e5c3",925,"Vaganian, Rafael A – Psakhis, Lev, 1982",0],["r1bqkb1r/ppp3pp/2n5/8/3P1P2/2P1pP2/P3P1BP/R1BQK1NR b KQkq - 0 11","d8h4 e1f1 h4f2",925,"Azmaiparashvili, Zurab – Abbasov, Farid, 2007",1],["r5k1/p1pp1pp1/1p5p/7q/8/1PPQBpPP/P3r3/3R1BK1 b - - 3 26","e2e3 d3e3 f3f2 g1g2 h5d1 e3f3 d1f3",2040,"Hernandez Onna, Roman – Olafsson, Fridrik, 1975",0],["r3qrk1/pp2bppp/1n6/1Np5/5Bb1/1Q4P1/PP2PPBP/2RR2K1 b - - 3 17","g4e6 b5c7 e6b3",1305,"Bisguier, Arthur B – Kevitz, Alexander, 1955",0],["r2q1rk1/4npbp/Ppp1b1p1/4p3/3n4/Q1NP1NP1/P3PPBP/R1BR2K1 b - - 0 16","d4c2 a3b2 c2a1",925,"Forintos, Gyozo V – Szabo, Laszlo, 1958",0],["3q1rk1/r3npbp/Ppp1b1p1/4p3/3n4/Q1NP1NP1/P2BPPBP/R2R2K1 b - - 2 17","d4c2 a3b2 c2a1",925,"Forintos, Gyozo V – Szabo, Laszlo, 1958",0],["2r3k1/4qpb1/1pp3pp/8/r2pN1b1/3P2PP/1Q2PPB1/2RR2K1 b - - 0 25","a4b4 b2b4 e7b4",925,"Forintos, Gyozo V – Szabo, Laszlo, 1958",0],["r3k2r/1p4p1/1Rn2p2/p7/P3q3/1Q3NP1/1P2P1KP/2R5 b kq - 0 23","e4e2 g2g1 c6d4 b6e6 e2e6 f3d4 e6b3",2135,"Hawley, RW. – Miles, Anthony J, 1969",0],["2r2k2/p1npqpb1/1p4p1/3B4/2P1N3/3Q2P1/P3PPK1/3R4 w - - 12 24","d5f7 e7f7 e4d6 c8e8 d6f7",1720,"Tomashevsky, Evgeny – Carlsen, Magnus, 2012",0],["rn1q1rk1/pb3pp1/1p1ppb1p/8/2P5/2NQ1NP1/PP2PPBP/R4RK1 w - - 2 12","f3g5 h6g5 g2b7 b8d7 b7a8",1910,"Illescas Cordoba, Miguel – Adams, Michael, 1992",0],["r3k2r/2Rn1ppp/pp1Qpn2/3b4/1P2P3/5NP1/P3q1BP/3R3K w kq - 2 24","d1e1 e2e4 e1e4",1780,"Wojtkiewicz, Aleksander – Hjartarson, Johann, 1989",0],["1nq1r1k1/5ppp/pp2pb2/3r4/P2NQ3/1P4PB/3RPP1P/3R2K1 w - - 2 22","e4d5 e6d5 h3c8",925,"Krush, Irina – Cramling, Pia, 2012",0],["3q1r1k/r1nnb1p1/pp1p3p/3QppN1/2P5/1P2B1P1/P2NPPKP/R2R4 w - - 4 20","g5f7 f8f7 d5f7",925,"Wojtkiewicz, Aleksander – Sofrigin, Alexej, 1996",0],["3r2k1/pp2n1pp/4bp2/2P5/q2N4/2B3P1/P1Q1PP1P/R5K1 b - - 5 23","d8d4 c2a4 d4a4",925,"Logothetis, Sotiris – Cramling Bellon, Anna, 2019",0],["4r1k1/1q2bppp/ppb5/3r4/8/3B4/PB2QPPP/2R1R1K1 w - - 2 23","e2e4 d5d3 e4d3",2065,"Averbakh, Yuri L – Kholmov, Ratmir D, 1947",0],["r2qk2r/pp3ppp/2n1b3/2pnp1B1/8/2NP2P1/PP2PPBP/R2Q1RK1 b kq - 0 10","d5c3 g5d8 c3d1",1685,"Calvo Minguez, Ricardo – Portisch, Lajos, 1967",0],["r1b1kb1r/pp3ppp/1q3n2/1N1P4/1n3Q2/2N5/PP2PPPP/R3KB1R w KQkq - 1 11","b5c7 e8d7 c7a8",925,"Tal, Mikhail – Donner, Jan-Hein, 1973",0],["2k3r1/1b6/4p3/pPRq1p2/p3RQ2/8/5PPP/6K1 b - - 0 29","d5c5 e4c4 g8g2 g1f1 g2f2",1815,"Vigorito, David – Gurevich, D, 2001",0],["1r1r2k1/1p2pp1p/pN1pb1p1/P1q5/2PR1P2/RP2n1P1/1Q5P/6KB w - - 1 29","b3b4 e3c4 b6c4",1210,"Korchnoi, Viktor – Parma, Bruno, 1963",0],["rnb1kb1r/1pqp1ppp/p4n2/4p1B1/3N4/2N3P1/PP2PPBP/R2Q1RK1 b kq - 1 10","e5d4 g5f6 d4c3",1020,"Guliev, S – Granda Zuniga, Julio E, 2003",0],["r1qb1r1k/1b3ppp/pp1pPn2/4n1B1/N1PNP3/6Q1/PP2B1PP/R4RK1 b - - 0 22","f6e4 e6e7 d8e7 g5e7 e4g3",1150,"Akbarinia, Sayed Arash – Wojtaszek, Radoslaw, 2002",0],["7r/4bkpp/R3pp2/Br6/1p6/6P1/PP2PP1P/4K2R b K - 0 21","h8c8 e1g1 c8c5 a5b4 b5b4",1055,"Nimzowitsch, Aron – Rubinstein, Akiba, 1930",0],["r1bqk2r/pp3ppp/2n1pn2/1N1p4/1bP2B2/2N5/PP2PPPP/R2QKB1R w KQkq - 0 8","b5c7 e8e7 c7a8",1400,"Szabo, Laszlo – Langeweg, Kick, 1964",0],["3rrk2/R4pp1/2q1p2p/1pb1P3/2p3Q1/2P1B2P/1P3PP1/5RK1 w - - 4 25","g4f3 c5a7 f3c6",925,"Eingorn, Vereslav S – Van Wely, Loek, 2002",0],["r5k1/3qppbp/p5p1/n1B5/P7/2P1PN2/4QPPP/1R4K1 b - - 0 19","d7f5 b1b6 f5c5",1305,"Korchnoi, Viktor – Sax, Gyula, 1991",0],["3r2rk/p3b2p/P2q1pb1/1p6/1B2BR2/3PP3/7P/R2Q3K b - - 0 29","d6f4 e3f4 g6e4 d3e4 d8d1 a1d1 e7b4",1375,"Van der Sterren, Paul – Timman, Jan H, 1996",0]];
const EG=[
{
"g": "Mats élémentaires",
"id": "qk",
"name": "Dame contre roi",
"fen": "8/8/8/4k3/8/8/8/4K2Q w - - 0 1",
"goal": "mate",
"n": 0,
"tip": "Place ta dame à un saut de cavalier du roi adverse pour le repousser vers le bord, puis approche ton roi. Vérifie à chaque coup qu'il reste une case libre au roi noir : attention au pat !"
},
{
"g": "Mats élémentaires",
"id": "rk",
"name": "Tour contre roi",
"fen": "8/8/8/4k3/8/8/8/R3K3 w - - 0 1",
"goal": "mate",
"n": 0,
"tip": "La tour coupe le roi sur une rangée ou une colonne. Avance ton roi en face du roi adverse (opposition), puis donne l'échec latéral : la boîte rétrécit à chaque fois."
},
{
"g": "Mats élémentaires",
"id": "bb",
"name": "Deux fous contre roi",
"fen": "8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1",
"goal": "mate",
"n": 0,
"tip": "Les deux fous côte à côte forment un mur diagonal. Utilise ton roi pour prendre les cases restantes et pousse le roi adverse dans un coin."
},
{
"g": "Mats élémentaires",
"id": "bn",
"name": "Fou et cavalier",
"fen": "8/8/8/4k3/8/8/8/1N2KB2 w - - 0 1",
"goal": "mate",
"n": 0,
"tip": "Le plus difficile des mats de base : il n'est possible que dans un coin de la couleur de ton fou. Chasse d'abord le roi au bord, puis utilise la manœuvre en « W » du cavalier."
},
{
"g": "Finales de pions",
"id": "opp",
"name": "Roi devant son pion",
"fen": "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1",
"goal": "promote",
"n": 0,
"tip": "Ton roi est sur la 6e rangée devant son pion : c'est toujours gagnant. Ne pousse pas trop vite, garde l'opposition et laisse le roi noir s'écarter."
},
{
"g": "Finales de pions",
"id": "key",
"name": "Les cases clés",
"fen": "8/8/8/4k3/8/8/4PK2/8 w - - 0 1",
"goal": "promote",
"n": 0,
"tip": "Ton roi doit atteindre une case clé, deux rangées devant le pion, avant de pousser. Le pion avance seulement quand ton roi l'escorte."
},
{
"g": "Finales de pions",
"id": "sq",
"name": "La règle du carré",
"fen": "8/5k2/8/8/P7/8/8/6K1 w - - 0 1",
"goal": "promote",
"n": 0,
"tip": "Trace le carré entre ton pion et la case de promotion : si le roi noir ne peut pas y entrer, pousse le pion sans attendre."
},
{
"g": "Finales de pions",
"id": "brk",
"name": "La percée",
"fen": "8/ppp5/8/PPP5/8/8/5k2/7K w - - 0 1",
"goal": "promote",
"n": 0,
"tip": "Trois pions contre trois et les rois loin : un sacrifice au centre de la chaîne crée un pion passé que personne ne peut arrêter. Cherche le coup du pion b !"
},
{
"g": "Finales de pions",
"id": "act",
"name": "Le roi actif",
"fen": "8/8/8/1p3k2/1P6/5K1p/7P/8 w - - 0 1",
"goal": "promote",
"n": 0,
"tip": "Le pion h3 adverse est faible. Va le chercher avec ton roi, puis reviens vers l'aile dame plus vite que le roi noir."
},
{
"g": "Finales de pions",
"id": "kdef",
"name": "Défendre avec l'opposition",
"fen": "8/8/3k4/8/8/8/3KP3/8 b - - 0 1",
"goal": "draw",
"n": 20,
"tip": "Tu as les noirs. Reste devant le pion et reprends l'opposition chaque fois que le roi blanc avance. Tiens 20 coups sans laisser le pion aller à dame."
},
{
"g": "Finales de tours",
"id": "luc",
"name": "Position de Lucena",
"fen": "1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1",
"goal": "promote",
"n": 0,
"tip": "Le pion est sur la 7e rangée. Coupe le roi noir avec un échec, puis monte ta tour sur la 4e rangée : elle servira de « pont » pour bloquer les échecs de la tour noire."
},
{
"g": "Finales de tours",
"id": "phil",
"name": "Position de Philidor",
"fen": "4k3/7R/8/3KP3/8/8/8/r7 b - - 0 1",
"goal": "draw",
"n": 20,
"tip": "Tu as les noirs. Ta tour va sur la 6e rangée pour empêcher le roi blanc d'avancer. Dès que le pion arrive en 6e, va donner les échecs par derrière."
},
{
"g": "Finales de tours",
"id": "van",
"name": "Tour contre pion de la colonne a",
"fen": "8/8/8/P5k1/8/r7/7K/1R6 b - - 0 1",
"goal": "draw",
"n": 20,
"tip": "Tu as les noirs. Attaque le pion de côté avec ta tour et garde ton roi près des cases de promotion. Une défense active suffit."
},
{
"g": "Autres finales",
"id": "qp",
"name": "Dame contre pion en 7e",
"fen": "8/8/8/8/K7/8/3pk3/7Q w - - 0 1",
"goal": "mate",
"n": 0,
"tip": "Avec des échecs et des attaques, force le roi noir à se placer devant son pion. Ce temps gagné sert à rapprocher ton roi. Répète jusqu'au mat."
},
{
"g": "Autres finales",
"id": "wb",
"name": "Le fou de la mauvaise couleur",
"fen": "7k/8/6KP/8/8/8/8/5B2 b - - 0 1",
"goal": "draw",
"n": 15,
"tip": "Tu as les noirs. Le fou blanc ne contrôle pas la case h8 : si ton roi reste dans le coin, c'est nulle. Ne quitte pas h8 / g8."
},
{
"g": "Autres finales",
"id": "oppb",
"name": "Fous de couleurs opposées",
"fen": "8/8/4k3/1b6/3PK3/2B5/8/8 b - - 0 1",
"goal": "draw",
"n": 20,
"tip": "Tu as les noirs. Bloque le pion sur une case de la couleur de ton fou, et garde ton roi devant lui : les blancs ne pourront jamais forcer le passage."
}
];

EG.push(
 {g:"Mats élémentaires",id:"two-rooks-v22",name:"Mat avec deux tours",fen:"8/8/8/4k3/8/8/8/R3K2R w - - 0 1",goal:"mate",n:0,tip:"Alterne les tours pour réduire les rangées accessibles au roi adverse. Protège la tour qui se trouve près du roi."},
 {g:"Mats élémentaires",id:"black-rook-v22",name:"Tour contre roi avec les noirs",fen:"r3k3/8/8/8/4K3/8/8/8 b - - 0 1",goal:"mate",n:0,tip:"Utilise la tour pour couper le roi blanc, puis rapproche ton roi. Vérifie les cases de fuite avant de donner échec."},
 {g:"Finales de pions",id:"passed-pawn-v22",name:"Course des pions passés",fen:"8/8/7k/P6p/8/8/8/7K w - - 0 1",goal:"promote",n:0,tip:"Compte les coups jusqu’à la promotion de chaque pion. Vérifie si le roi adverse peut atteindre la colonne a."}
);

// V5.1 : prolongements illustratifs générés avec Stockfish 18 lite, profondeur de recherche 13 minimum. Ne pas confondre avec la théorie.
const OPENING_DEPTH_LINES={"w_e4":{"0":{"base":"e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 h3","extension":"Be6 Nbd2 h6 Nf1 d5 exd5 Nxd5 Ng3 Re8 Bc2 Qd6 Nh4 Rad8 Ngf5 Bxf5 Nxf5 Qf6 Qf3 Re6","minDepth":13},"1":{"base":"e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 c3 Na5 Bb5 a6 Ba4 b5 Bc2","extension":"c5 h3 Qc7 d4 Bd7 d5 Nc4 Nbd2 Nxd2 Nxd2 c4 a4 g6 Nf1 Rfb8 Qe2 b4","minDepth":13},"2":{"base":"e4 e5 Nf3 Nc6 Bc4 Be7 d4 d6 d5 Nb8 Bd3 Nf6 c4 O-O Nc3","extension":"Na6 a3 Nc5 Bc2 c6 h3 cxd5 exd5 a5 Be3 Nfd7 b4 e4 Nxe4 Nxe4 Bxe4 axb4 axb4 Rxa1 Qxa1 Bf6","minDepth":13},"3":{"base":"e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Be2 O-O O-O Re8 Bf4","extension":"Bf8 Bg5 c6 Re1 Nbd7 Bf1 h6 Bh4 Qb6 Nb3 a5 a4 Qb4 Bg3 Nc5 Nxc5 Qxc5 Qd2 Qb4 h3 Be6","minDepth":13},"4":{"base":"e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7 c4 Nb4 Be2","extension":"dxc4 Bxc4 O-O Nc3 Nxc3 bxc3 Nd5 Re1 c6 Qb3 Re8 a4 Bf6 Bd2 b6 Rxe8+ Qxe8 Re1 Qd8","minDepth":13},"5":{"base":"e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 e6 Be2 Nc6 O-O cxd4 cxd4 Be7 Nc3 Qd6","extension":"Qc2 O-O Rd1 h6 a3 Rd8 g3 Nd5 Bd3 Bd7 Bh7+ Kf8 Qe2 Rac8 Bd2 Bf6 Ne4 Qe7","minDepth":13},"6":{"base":"e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4 Nb6 Bb5 dxe5 Nxe5","extension":"Bd7 Nc3 e6 O-O Nxe5 dxe5 Bxb5 Nxb5 a6 Nd6+ Bxd6 exd6 Nd5 Bf4 O-O Be5 Qd7 Re1 Rac8","minDepth":13},"7":{"base":"e4 c5 c3 e6 d4 d5 exd5 exd5 Nf3 Nc6 Be2 Nf6 O-O Be7 Be3","extension":"c4 b3 cxb3 axb3 O-O b4 Bd6 Nbd2 h6 Re1 Bf5 b5 Ne7 Ne5 Re8 g3 Ng6 Nxg6 Bxg6 Bf3 Bf8","minDepth":13},"8":{"base":"e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5 Be2 Bd7 O-O","extension":"Nh6 Rb1 Nf5 h4 Be7 h5 O-O-O a4 Be8 g4 Nh6 b4 cxb3 Nxb3 Nxg4 Bg5 Bxg5 Nxg5 Bxa4","minDepth":13},"9":{"base":"e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7 O-O Ne7 c4","extension":"dxc4 Bxc4 Nc6 d5 exd5 Qxd5 Ndxe5 Nxe5 Qxd5 Bxd5 Nxe5 Bxb7 Rd8 Nc3 Be7 Nd5 Bd6 Rac1 Nd3 Rc3 O-O","minDepth":13},"10":{"base":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6 Qe2","extension":"Bb4 Ne5 Nbd7 a3 O-O Ba2 Bxc3 Bxc3 Qc7 g4 Be4 f3 Bd5 Bb4 Bxa2 Bxf8 Rxf8 Rxa2 Nxe5 dxe5 Nd5","minDepth":13},"11":{"base":"e4 d6 d4 Nf6 Nc3 g6 Be3 Bg7 Qd2 O-O f3 c6 O-O-O b5 h4","extension":"b4 Nce2 c5 h5 Qa5 Kb1 c4 hxg6 fxg6 Bh6 c3 Qe3 Nc6 Bxg7 Kxg7 Nc1 cxb2 Qh6+ Kf7 Nb3 Qa3","minDepth":13},"12":{"base":"e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6 h3 Bh5 Nc3","extension":"O-O exd6 cxd6 Re1 d5 c5 Nc4 b3 Na5 b4 Nac6 b5 Na5 Na4 h6 Bf4 Nd7 Qc2 Rc8","minDepth":13},"13":{"base":"e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O d6 c3 O-O Re1 a6 Bb3 Ba7","extension":"h3 h6 Nbd2 Be6 Nf1 Re8 Be3 Bxe3 Nxe3 d5 Qc2 d4 cxd4 exd4 Nf5 Bxf5 exf5 Rxe1+ Rxe1 Na5","minDepth":13},"14":{"base":"e4 c5 c3 d5 exd5 Qxd5 d4 cxd4 cxd4 Nc6 Nf3 Bg4 Be2 e6 O-O","extension":"Nf6 Nc3 Qa5 h3 Bxf3 Bxf3 Rd8 d5 exd5 Qb3 Bb4 Re1+ Ne7 Bd2 Rd7 Rac1 O-O a3 Bxc3 Bxc3 Qd8","minDepth":13},"15":{"base":"e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O O-O Re1","extension":"Bg4 Bg5 h6 Bh4 Nbd7 c3 Re8 Nbd2 g5 Rxe8+ Nxe8 Bg3 Qf6 Qb3 Bxg3 hxg3 Qb6 Qc2 Nef6 Nf1 c5 Ne3 c4","minDepth":13},"16":{"base":"e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O","extension":"Nf6 e5 d5 exf6 dxc4 fxg7 Rg8 Bg5 Qd5 Bf6 d3 Re1+ Be6 Ne5 a6 Qh5 Ne7 Qxh7 Qc5 Nd2 O-O-O Nexc4 Bxc3","minDepth":13}},"w_d4":{"0":{"base":"d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3 b6 Ne5","extension":"Bb7 Qe2 Qc7 Nxc6 Bxc6 Nf3 Ne4 Bxd6 Nxd6 Ne5 Bb7 Qh5 g6 Qg4 Rae8 Qg3 f6 Ng4 Kh8","minDepth":13},"1":{"base":"d4 d5 Bf4 Nf6 e3 Bf5 c4 e6 Nc3 c6 Qb3 Qb6 c5 Qxb3 axb3","extension":"Be7 f3 h6 b4 O-O g4 Bh7 h4 Nfd7 Kd2 b6 g5 e5 dxe5 bxc5 b5 Re8 gxh6 gxh6 bxc6 Nxc6","minDepth":13},"2":{"base":"d4 d5 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2 Nf6 Nd2 Bg4 Ngf3","extension":"e6 b3 Ba3 bxc4 Qb2 Qxb2 Bxb2 Rb1 Bxc3 Rxb7 Na5 Rc7 O-O h3 Bxf3 gxf3 dxc4 Bxc4 Nxc4 Rxc4 Nd5","minDepth":13},"3":{"base":"d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3 c5 c3 Nc6 O-O","extension":"cxd4 exd4 Re8 Na3 Bf5 d5 Nb8 Re1 Nbd7 Nc4 Be4 Ne3 Nb6 c4 Nh5 Bg5 h6 Bh4 Bxb2 Nd2 Nf6","minDepth":13},"4":{"base":"d4 Nf6 Bf4 e6 e3 b6 Nf3 Bb7 h3 Be7 Bd3 c5 c3 O-O Nbd2 d6 O-O","extension":"d5 Qe2 Nbd7 Rfd1 c4 Bc2 b5 Ne5 Nxe5 dxe5 Nd7 Qg4 b4 cxb4 Bxb4 Nf3 Be7 e4 g6","minDepth":13},"5":{"base":"d4 f5 Bf4 Nf6 e3 e6 Nf3 b6 Bd3 Bb7 Nbd2 Be7 h3 O-O O-O","extension":"c5 c3 Nc6 Qe2 Qe8 Rfe1 Kh8 e4 cxd4 cxd4 Nb4 Bb1 Ba6 Qd1 Nd3 Bxd3 Bxd3 exf5 Bxf5 Bg3 Rc8","minDepth":13},"6":{"base":"d4 c5 d5 Nf6 Nc3 d6 e4 g6 Nf3 Bg7 Be2 O-O O-O","extension":"a6 a4 e6 a5 exd5 exd5 Nbd7 Bf4 Re8 Bxd6 Nb6 Bxc5 Nbxd5 Nxd5 Nxd5 c3 Qc7 Qxd5 Rxe2 Bb6 Qd7 Qg5 Qc6","minDepth":13},"7":{"base":"d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3","extension":"Bxg3 hxg3 Qd6 dxc5 Qxc5 e4 h6 O-O Qb6 Qc2 dxe4 Nxe4 Ng4 Rfd1 Bd7 a4 Nce5 Nxe5 Nxe5 a5 Qc7","minDepth":13},"8":{"base":"d4 Nf6 Bf4 g6 e3 Nh5 Be5 f6 Bg3 Nxg3 hxg3 Bg7 Nf3","extension":"c6 Be2 O-O c4 d6 Nc3 e5 c5 d5 e4 exd4 Nxd4 f5 exf5 Qf6 Nf3 Bxf5 Rc1 Nd7 O-O Rae8 Qd2 Bg4","minDepth":13},"9":{"base":"d4 d5 Bf4 c6 e3 Nf6 Nf3 Bf5 c4 e6 Nc3","extension":"Bd6 Bxd6 Qxd6 Qb3 Qc7 Be2 O-O O-O Nbd7 Nd2 Bg6 Rac1 h6 Rfd1 a6 h3 Rfd8 a4 a5 Bf1 Qd6 cxd5 exd5 Ne2 Rdb8","minDepth":13}},"b_e5":{"0":{"base":"e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O a6 a4 O-O Re1 Ba7 h3 h6","extension":"Nbd2 Be6 b4 Qd7 Bxe6 fxe6 Nf1 Qe8 Ra2 Qg6 Rc2 Ne7 Be3 Bxe3 Rxe3 Nh5 Kh2 Nc6","minDepth":13},"1":{"base":"e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 e5 d5 Bb5 Ne4 cxd4 Bb6","extension":"Nc3 O-O O-O Bg4 Bxc6 bxc6 Qd3 Bf5 Be3 Qe7 Na4 Ng3 Qd2 Nxf1 Rxf1 Bg4 Ne1 f6 f3 Bf5","minDepth":13},"2":{"base":"e4 e5 Nf3 Nc6 Bc4 Bc5 Ng5 Nh6 Nxf7 Nxf7 Bxf7+ Kxf7 Qh5+ g6 Qf3+ Qf6 Qxf6+ Kxf6","extension":"d3 Kg7 Be3 b6 Bxc5 bxc5 Nc3 Rb8 Nd5 Rxb2 Nxc7 Rf8 h4 h6 h5 Rb7 Nd5 g5","minDepth":13},"3":{"base":"e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 Nd6 Nxe5 Be7 Bf1 Nxe5 Rxe5 O-O d4 Bf6 Re1 Re8","extension":"Bf4 Rxe1 Qxe1 Ne8 c3 d5 a4 a5 Nd2 Bf5 Nb3 Nd6 Qe3 c6 Re1 b6","minDepth":13},"4":{"base":"e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Bc5 c3 O-O O-O d6 h3 a6 Ba4 Ba7","extension":"Re1 h6 d4 b5 Bc2 exd4 cxd4 Nb4 Nc3 Nxc2 Qxc2 b4 Ne2 c5 d5 Nd7 Bf4 Qf6 a3 Ne5","minDepth":13},"5":{"base":"e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4 Ne5 Be2 Qg6","extension":"O-O d6 Re1 O-O Nd2 a5 a4 Bh3 Bf1 Bd7 Bf4 Kh8 Nc4 f6 b3 b6 Bg3 Rae8 Qd2 Nxc4","minDepth":13},"6":{"base":"e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d3 Nxc3 bxc3 c5","extension":"d4 Nc6 Be2 Qa5 Bd2 Qa4 Bg5 cxd4 Bxe7 Nxe7 cxd4 Bf5 c3 Qa5 Qb3 O-O O-O Rac8 Qxb7 Qa3 Rac1 Rb8","minDepth":13},"7":{"base":"e4 e5 f4 Bc5 Nf3 d6 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2","extension":"Nc6 Bd3 d5 e5 Nh5 g3 g6 Nb3 Ng7 Bb5 O-O Bxc6 bxc6 Qd2 Bg4 O-O Qc8 Nc5 a5 b3 Ne6","minDepth":13},"8":{"base":"e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 Ne2 Bg7 Nbc3 d6 d3 Bg4","extension":"Qg3 Qd7 f3 Be6 Be3 d5 exd5 Nxd5 Nxd5 Bxd5 O-O-O O-O Kb1 Nd4 Nxd4 Bxc4 Nb3 Bd5 Nc5 Qc6 c4 Be6","minDepth":13},"9":{"base":"e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6 Bg5 Bxc3","extension":"bxc3 h6 Bh4 a6 Ba4 Kh7 h3 g5 Bg3 Ne7 d4 Nxe4 dxe5 Nf5 Bb3 Nexg3 fxg3 Nxg3 Re1 Bf5 Nd4 dxe5","minDepth":13},"10":{"base":"e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 Nxc6 bxc6 Bd3 O-O","extension":"O-O d5 exd5 cxd5 Bg5 Be7 Qf3 h6 Bxf6 Bxf6 Nxd5 Bxb2 Qe4 f5 Ne7+ Kh7 Qxa8 Qxe7 Rab1 Be5 Qf3 Rf6","minDepth":13},"11":{"base":"e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4 exd4 Nxd4","extension":"c5 Nb3 Qxd1 Rxd1 Bg4 f3 Bd7 c4 b6 Bf4 O-O-O h4 Ne7 Nc3 Rg8 Kf2 g5 Bg3 h5 Rac1 Ng6 Nd5 Bc6","minDepth":13}},"b_caro":{"0":{"base":"e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7 O-O Ne7 c4 dxc4","extension":"Na3 Nd5 Nxc4 Be7 dxc5 O-O b4 Nxb4 Nd6 Bg6 Qd2 Nd5 Nxb7 Qc7 Nd6 Nxe3 Qxe3 Qxc5 Qxc5 Nxc5","minDepth":13},"1":{"base":"e4 c6 d4 d5 e5 Bf5 Nc3 e6 g4 Bg6 Nge2 c5 h4 h5 Nf4 Bh7","extension":"Nxh5 Nc6 dxc5 Bxc5 Bb5 Qc7 Bxc6+ Qxc6 Qf3 Bf8 Bg5 Bxc2 Rc1 Bg6 Ne2 Qb6 O-O Bxh5 gxh5 Ne7","minDepth":13},"2":{"base":"e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6","extension":"Bf4 Qa5+ Bd2 Qc7 O-O-O Bd6 Ne4 Ngf6 Nxd6+ Qxd6 Rh4 O-O a3 Rfd8 Re1 c5","minDepth":13},"3":{"base":"e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 Qd7 Nd2 e6","extension":"Ngf3 Bd6 Bxd6 Qxd6 Qxb7 O-O Bb5 Bxf3 Nxf3 Nb4 O-O Rfb8 Qxa8 Rxa8 cxb4 Qxb4 Bd3 Ne4 Rac1 Qxb2","minDepth":13},"4":{"base":"e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 cxd5 Nxd5 Bd3 Nc6 O-O O-O","extension":"Re1 Nf6 Bf4 b6 a3 Bb7 Bc2 Rc8 Qd3 Na5 Ne5 Nc6 d5 exd5 Rad1 g6 Bb3 Nxe5","minDepth":13},"5":{"base":"e4 c6 Nc3 d5 Nf3 Bg4 h3 Bxf3 Qxf3 e6 d4 Nf6 Bd3 dxe4 Nxe4 Qxd4","extension":"Be3 Bb4+ Ke2 Qd8 Nxf6+ Qxf6 Qg3 Nd7 Qc7 Bc5 Qxb7 Rb8 Qxc6 Bxe3 fxe3 Qg5 Rad1 O-O h4 Qh5+","minDepth":13},"6":{"base":"e4 c6 d4 d5 f3 e6 Nc3 Nd7 Be3 Qb6 Qd2 Ngf6","extension":"e5 Ng8 b3 c5 Be2 Be7 Nh3 cxd4 Bxd4 Qc7 Nb5 Qc6 Bb2 a6 Nd6+ Bxd6 exd6 Ngf6 O-O-O Qxd6 Nf4 O-O g4 Ne8","minDepth":13},"7":{"base":"e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 Qd7","extension":"h3 Bh5 Nd2 Bg6 Bxg6 hxg6 Ngf3 Rc8 Ne5 Nxe5 dxe5 Ng8 O-O e6 c4 Bc5 cxd5 Qxd5 Qa4+ Qd7 Qxd7+ Kxd7","minDepth":13},"8":{"base":"e4 c6 d4 d5 e5 Bf5 h4 h5 Bd3 Bxd3 Qxd3 e6","extension":"Nf3 Qa5+ Nbd2 c5 dxc5 Bxc5 O-O Qa6 Qc3 Be7 Nb3 Nc6 a4 Nh6 Bxh6 Rxh6 g3 Rg6 a5 Rg4 Nbd4 Rc8 Nxc6 Qxc6","minDepth":13}},"b_sic":{"0":{"base":"e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O Be3 Be6","extension":"Qd3 Nc6 Rfd1 Rc8 a3 Ng4 Bxg4 Bxg4 Rd2 Be6 Nd5 Bxd5 Qxd5 Bg5 Bxg5 Qxg5 Rad1 Rfd8","minDepth":13},"1":{"base":"e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O","extension":"O-O-O Nbd7 g4 b5 g5 b4 Na4 Nh5 Qxb4 Bxg5 Bxg5 Qxg5+ Kb1 Qf6 Qxd6 Rfd8 Bd3 Nf4","minDepth":13},"2":{"base":"e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 e6 cxd4 d6 Bc4 Nc6 O-O Be7","extension":"Qe2 O-O Nc3 dxe5 dxe5 Nxc3 bxc3 b6 Bd3 Bb7 Rd1 Qc7 Qe4 g6 Bh6 Rfd8 Qf4 Rd5 Be4 Rxd1+","minDepth":13},"3":{"base":"e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7 O-O Nc6 c3 Nf6 Re1 e6 d4 cxd4 cxd4 d5","extension":"e5 Ne4 Nbd2 Nxd2 Bxd2 Be7 h4 h6 Re3 O-O Rd3 Rac8 Nh2 f5 h5 Bd8 Bf4 Bb6","minDepth":13},"4":{"base":"e4 c5 Nc3 d6 g3 Nc6 Bg2 g6 d3 Bg7 f4 e6 Nf3 Nge7 O-O O-O","extension":"Qe2 b6 a4 Bb7 Bd2 a6 Qf2 d5 Kh1 Nd4 Nxd4 cxd4 Ne2 dxe4 dxe4 Rc8 c3 d3 Nc1 f5","minDepth":13},"5":{"base":"e4 c5 Nc3 d6 f4 Nc6 Nf3 g6 Bc4 Bg7 O-O e6 d3 Nge7","extension":"Ne2 O-O c3 b6 Bb5 a6 Bxc6 Nxc6 Be3 f5 Ng3 a5 d4 a4 Rc1 Ba6 Rf2 Ne7 Qxa4 fxe4 Ng5 Nd5","minDepth":13},"6":{"base":"e4 c5 d4 cxd4 c3 Nf6 e5 Nd5 cxd4 d6 Nf3 Nc6 Bc4 Nb6 Bb5 dxe5","extension":"Nxe5 Bd7 Nc3 e6 Bxc6 Bxc6 O-O Be7 Qg4 O-O Rd1 Bf6 Bf4 Nd5 Nxc6 bxc6 Be5 Nxc3 Bxf6 Qxf6","minDepth":13},"7":{"base":"e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Nbd7","extension":"Qd2 Be7 g4 h6 O-O-O b5 a3 Rb8 h4 b4 axb4 Rxb4 Nd5 Ra4 Nxe7 Bxb3 cxb3 Ra1+ Kc2 Rxd1","minDepth":13},"8":{"base":"e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2","extension":"Nc6 O-O-O Nxd4 Bxd4 Be6 Kb1 a6 g4 b5 Nd5 Bxd5 exd5 Nd7 Bxg7 Kxg7 h4 Rc8 h5 Nf6 hxg6 fxg6","minDepth":13}},"b_fr":{"0":{"base":"e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5 Be2 Bd7 O-O Ne7","extension":"h4 Nf5 Rb1 Be7 h5 O-O-O Re1 g6 g4 Nh4 Nxh4 Bxh4 h6 Be7 Nf3 Rdf8 Kg2 Kb8","minDepth":13},"1":{"base":"e4 e6 d4 d5 exd5 exd5 Nf3 Bd6 Bd3 Ne7 O-O O-O Re1 Bg4","extension":"Bxh7+ Kxh7 Ng5+ Kg8 Qxg4 Qd7 Qxd7 Nxd7 Nc3 c6 Nf3 Rfe8 g3 Nf5 Bd2 Nb6 b3 f6 g4 Ne7 h4 Kf7","minDepth":13},"2":{"base":"e4 e6 d4 d5 Nd2 c5 exd5 Qxd5 Ngf3 cxd4 Bc4 Qd6 O-O Nf6 Nb3 Nc6 Nbxd4 Nxd4 Nxd4","extension":"Be7 b3 a6 Re1 O-O Bb2 e5 Nf3 b5 Qxd6 Bxd6 Rad1 Bc7 Bf1 e4 Bxf6 exf3","minDepth":13},"3":{"base":"e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 O-O Nf3 Nbc6 Bd3 f5","extension":"Qg3 Qa5 Bd2 c4 Be2 Bd7 h4 f4 Qh3 Qb6 O-O Qb2 Rfb1 Qxc2 Rxb7 Bc8 Bd1 Qg6","minDepth":13},"4":{"base":"e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7","extension":"h4 f6 Qh5+ Kd8 Nf3 fxe5 Nxe5 Nxe5 Qxe5 Nc6 Qe3 Qf6 Rd1 Bd7 g3 Rf8 Bg2 Ne7 O-O Nf5 Qd3 a6 Qd2 h6","minDepth":13}},"b_scan":{"0":{"base":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6 Qe2 Bb4","extension":"a3 O-O O-O Bxc3 Bxc3 Qc7 Nh4 Bg6 Nxg6 hxg6 Rfe1 Nbd7 h4 Rfe8 Bb3 Nd5 Bd2 c5 Bxd5 exd5","minDepth":13},"1":{"base":"e4 d5 exd5 Qxd5 d4 Nf6 Nf3 Bg4 Be2 e6 O-O Nc6 c4 Qd7","extension":"Nc3 Bxf3 Bxf3 Nxd4 Bxb7 Rd8 Nb5 Bc5 Be3 O-O b4 Bb6 Nxd4 Bxd4 Bxd4 Qxd4 Qb3 Ng4 Rae1 Qf4 g3 Qd2","minDepth":13},"2":{"base":"e4 d5 exd5 Qxd5 Nc3 Qd8 d4 Nf6 Nf3 c6","extension":"Bc4 Bf5 Ne5 e6 g4 Bg6 h4 Nbd7 Qe2 Bb4 h5 Be4 f3 Bd5 h6 Bxc4 Nxc4 gxh6 a3 Bxc3+ bxc3 Qc7 Bxh6 Nd5 Qh2 Qxh2","minDepth":13}},"b_qgd":{"0":{"base":"d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6 cxd5 Nxd5 Bxe7 Qxe7 Nxd5 exd5","extension":"Be2 Be6 O-O c5 Ne5 c4 f4 g6 g4 Nd7 f5 Nxe5 dxe5 gxf5 gxf5 Qg5+","minDepth":13},"1":{"base":"d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Qc2 O-O Nge2 Re8","extension":"O-O Nf8 Rad1 Nh5 Bxe7 Qxe7 Rfe1 g6 h3 Ne6 e4 dxe4 Nxe4 Ng5 N2g3 Ng7 Qc3 Nxe4","minDepth":13},"2":{"base":"d4 d5 c4 e6 Nc3 Nf6 Nf3 Be7 Bf4 O-O e3 c5 dxc5 Bxc5 a3 Nc6","extension":"Qc2 Re8 O-O-O e5 Bg5 d4 Nd5 Be7 Bxf6 Bxf6 Bd3 g6 exd4 Nxd4 Nxd4 exd4 Kb1 Be6 Rhe1 Kg7","minDepth":13},"3":{"base":"d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3 Qe7","extension":"Ne5 a5 O-O a4 Re1 Qc7 Nxc6 Qxc6 Qe2 Bxg3 hxg3 c4 Bc2 a3 Rab1 axb2 Rxb2 Ra3 e4 dxe4","minDepth":13},"4":{"base":"d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6 O-O O-O dxc5 Bxc5 e4 Qc7","extension":"Qe2 Rd8 e5 Ng4 Nb3 Bb6 Ng5 Ncxe5 Bxh7+ Kh8 h3 Qc4 Qd2 Qc7 hxg4 Nxg4 Qf4 Qxf4","minDepth":13},"5":{"base":"d4 d5 c4 e6 Nf3 Nf6 g3 Be7 Bg2 O-O O-O dxc4 Qc2 a6 Qxc4 b5 Qc2 Bb7","extension":"Nc3 b4 Na4 Be4 Qd1 h6 Bf4 Nbd7 Rc1 Nd5 Ne5 Bxg2 Nc6 Qe8 Kxg2 Nxf4+ gxf4 Bd6","minDepth":13},"6":{"base":"d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6 Bd3","extension":"h6 Bh4 dxc4 Bxc4 a6 Bd3 c5 Bb1 b5 O-O Bb7 Ne5 Rc8 Qe2 cxd4 exd4 Re8 Rfd1 Qc7 f4 b4","minDepth":13},"7":{"base":"d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 e3 c6 Nf3 Qa5","extension":"Nd2 dxc4 Bxf6 Nxf6 Nxc4 Qc7 Be2 g6 Qb3 Be7 O-O O-O Ne5 Nd7 f4 Nxe5 fxe5 c5 Ne4 cxd4 exd4 Bd7 Qe3 Bc6","minDepth":13}},"b_slav":{"0":{"base":"d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O Qe2 Nbd7","extension":"e4 Bg6 Bd3 Re8 e5 Bxd3 Qxd3 Nd5 Ng5 Nf8 Nge4 a5 Qf3 Ng6 Rd1 Qb6 g3 Rf8","minDepth":13},"1":{"base":"d4 d5 c4 c6 Nf3 Nf6 e3 Bf5 Nc3 e6 Nh4 Bg6 Nxg6 hxg6 Bd3 Nbd7","extension":"Bd2 Bd6 Qc2 dxc4 Bxc4 O-O O-O-O b5 Be2 a5 Kb1 a4 h4 a3 b3 Nb6 h5 gxh5 Bxh5 Qe7","minDepth":13},"2":{"base":"d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5 Nf3 e6 Bb5 Nd7","extension":"O-O Be7 Rc1 O-O Bxc6 bxc6 Na4 Rc8 a3 c5 dxc5 Nxc5 Nxc5 Bxc5 b4 Bb6 Rxc8 Qxc8 a4 Qc4","minDepth":13},"3":{"base":"d4 d5 Bf4 Nf6 e3 c6 Nf3 Bf5 c4 e6 Nc3 Nbd7 Qb3 Qb6","extension":"c5 Qxb3 axb3 Nh5 Be5 Bg4 Be2 Bxf3 Bxf3 Nxe5 Bxh5 Nd3+ Ke2 g6 Kxd3 gxh5 b4 Rg8 Rhg1 a6 b5 Be7","minDepth":13},"4":{"base":"d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4","extension":"b5 Bd3 Bb7 O-O Be7 e4 b4 Na4 c5 Nxc5 Nxc5 dxc5 O-O Qe2 Bxc5 Rd1 Ng4 Rf1 f5 exf5 Qc7 Be4 Bxe4","minDepth":13}},"b_kid":{"0":{"base":"d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1 Nd7","extension":"Nf3 a5 Be3 b6 a3 f5 Ng5 Nf6 f3 f4 Bf2 Ne8 Ne6 Bxe6 dxe6 Rf6 Qb3 c5","minDepth":13},"1":{"base":"d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 d5 Nh5 Qd2 f5","extension":"exf5 gxf5 O-O-O Nd7 Nh3 Nc5 g3 Bd7 Be2 Kh8 Ng5 h6 Nh3 Qf6 f4 Ne4 Nxe4 fxe4 fxe5 Qxe5","minDepth":13},"2":{"base":"d4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7 Nc3 e5 e4 c6","extension":"b3 exd4 Nxd4 Re8 Bb2 Nc5 Qc2 Nfxe4 Nxe4 Nxe4 Bxe4 c5 Nb5 Bxb2 Rad1 Be5 f4 Bd4+ Nxd4 cxd4","minDepth":13},"3":{"base":"d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3 c5 c3 Nc6 O-O","extension":"Bf5 Nbd2 Re8 Bh2 e5 Nc4 Qc7 g4 Be4 dxe5 dxe5 Nfd2 Bd5 e4 Nxe4 Nxe4 Bxe4 Qd6 Qe7 Qxe7 Rxe7","minDepth":13},"4":{"base":"d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 O-O Nf3 c5 d5 e6 Be2 exd5 cxd5","extension":"b5 e5 dxe5 fxe5 Ng4 O-O Nxe5 Bxb5 Bg4 Be2 Nbd7 d6 Re8 Nxe5 Bxe2 Qxe2 Rxe5 Qc4 Re6","minDepth":13},"5":{"base":"d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5 c5","extension":"d5 a6 a4 h6 Be3 e6 Qd2 exd5 exd5 Re8 Bxh6 Ne4 Nxe4 Bxh6 Qxh6 Rxe4 Qd2 Qe7 Nf3 Bg4 Ra3 Nd7 Re3 Re8","minDepth":13}}};
