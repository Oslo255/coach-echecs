/* Exercices de calcul, lecture des cases et réponses adverses. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CoachAcademyDeep=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
// Trois variantes par leçon. La quatrième est la reprise de la position commentée.
const lines={
"pion-double": [
  {"ref":"Gambit dame","fen":"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","line":["d2d4","d7d5","c2c4"],"prompts":["Avance de deux cases le pion situé devant ta dame.","Attaque la base noire d5 avec le pion de la colonne voisine, côté dame."],"goal":"En c4, le pion conteste d5. Si les Noirs le prennent, leur pion quitte le centre.","notes":["Le pion d4 vise e5 et c5. Il ouvre la diagonale du fou c1.","Le pion noir d5 bloque le pion blanc et contrôle e4.","En c4, le pion conteste d5. Si les Noirs le prennent, leur pion quitte le centre."]},
  {"ref":"Défense sicilienne","fen":"rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1","line":["c7c5","g1f3","d7d6"],"prompts":["Conteste d4 en avançant le pion c de deux cases.","Avance le pion d d’une seule case pour ouvrir la diagonale du fou c8."],"goal":"Le premier déplacement peut aussi être d’une seule case. Le pion d6 contrôle e5."},
  {"ref":"Anglaise · occuper le centre","fen":"rnbqkbnr/pppp1ppp/4p3/8/2P5/2N5/PP1PPPPP/R1BQKBNR b KQkq - 1 2","line":["d7d5","c4d5","e6d5"],"prompts":["Pousse le pion d de deux cases.","Reprends avec le pion e."],"goal":"Après les échanges, le pion venu de e6 occupe d5. Il contrôle c4 et e4."}
],
"capture-pion": [
  {"ref":"Partie écossaise","fen":"r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq d3 0 3","line":["e5d4","f3d4","f8c5"],"prompts":["Prends le pion d4 avec le pion e5.","Attaque le cavalier qui a repris avec le fou du roi."],"goal":"Le pion a changé de colonne lors de la prise. La diagonale du fou f8 traverse à présent e7 et d6."},
  {"ref":"Défense Caro-Kann · échange","fen":"rnbqkbnr/pp2pppp/2p5/3P4/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3","line":["c6d5","f1d3","b8c6"],"prompts":["Rétablis un pion au centre sans exposer la dame.","Utilise la case libérée par la reprise pour développer le cavalier de la dame."],"goal":"Le cavalier c6 attaque d4. Le pion d5 et le cavalier c6 travaillent ensemble au centre.","notes":["Le pion c6 reprend en d5. La dame reste en d8 et la case c6 est libre.","Le fou d3 vise h7, sur l’aile roi.","Le cavalier c6 attaque d4. Le pion d5 et le cavalier c6 travaillent ensemble au centre."]},
  {"ref":"Gambit dame accepté","fen":"rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2","line":["d5c4","g1f3","g8f6"],"prompts":["Résous la tension en capturant le pion offert sur l’aile dame.","Développe ton cavalier de l’aile roi pour combattre e4."],"goal":"Le cavalier f6 contrôle e4. Les Noirs développent une pièce au lieu de consacrer tous leurs coups à garder le pion c4.","notes":["Le pion de d5 arrive sur c4 et renonce au contrôle de e4. Le centre blanc peut gagner de l’espace.","Les Blancs développent le cavalier f3 pour contrôler e5 et défendre d4.","Le cavalier f6 contrôle e4. Les Noirs développent une pièce au lieu de consacrer tous leurs coups à garder le pion c4."]}
],
"pion-bloque": [
  {"ref":"Gambit dame · le pion bloqué","fen":"rnbq1rk1/pp2bppp/4pn2/2pp2B1/2PP4/2N1PN2/PP3PPP/R2QKB1R w KQ c6 0 7","line":["d4c5","e7c5","c4d5"],"prompts":["Le pion d est bloqué par d5. Prends avec lui en c5.","Capture maintenant le pion qui bloquait d4 avec le pion c."],"goal":"Deux pions voisins ont pris sur des diagonales différentes. Le pion d4 ne pouvait pas prendre celui de d5."},
  {"ref":"Gambit dame accepté · tension entre les pions","fen":"rnbq1rk1/pp2bppp/4pn2/2pp2B1/2PP4/2NBPN2/PP3PPP/R2QK2R b KQ - 1 7","line":["d5c4","d3c4","c5d4"],"prompts":["Ton pion d5 est bloqué par d4. Capture en c4.","Supprime le pion blanc d4 avec ton pion de la colonne c."],"goal":"Le pion noir d5 ne pouvait pas avancer. Il a eu besoin de la cible voisine en c4."},
  {"ref":"Défense française · échange sur f6","fen":"r1bqkbnr/pp4pp/2n1pp2/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R w KQkq - 0 6","line":["e5f6","g8f6","f1d3"],"prompts":["Le pion e5 est bloqué par e6. Prends sur l’autre diagonale en f6.","Développe ton fou de cases blanches en visant h7."],"goal":"Le blocage frontal a disparu grâce à la prise de côté. La diagonale du fou est libre jusqu’en h7."}
],
"tour-regles": [
  {"ref":"Partie italienne · deux roques courts","fen":"r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5","line":["e1g1","e8g8","f1e1"],"prompts":["Mets le roi blanc en sécurité du côté court.","Replace la tour du roque derrière le pion e4."],"goal":"La tour relie maintenant la sécurité du roi au jeu central en soutenant e4 depuis e1.","notes":["Le roi passe par f1 jusqu’en g1. La tour h1 arrive en f1 et les trois pions restent devant le roi.","Les Noirs roquent du même côté. Les deux rois ont quitté le centre.","La tour relie maintenant la sécurité du roi au jeu central en soutenant e4 depuis e1."]},
  {"ref":"Espagnole d’échange · colonne d ouverte","fen":"2kr1bnr/1ppb1ppp/p1p5/8/3NP3/8/PPP2PPP/RNB2RK1 w - - 3 9","line":["f1d1","g8f6","b1c3"],"prompts":["Installe la tour issue du roque sur la colonne sans pion où se trouve le roi noir.","Défends e4 en sortant le cavalier de l’aile dame."],"goal":"Le cavalier c3 couvre e4. La colonne d reste ouverte, même si les pièces présentes empêchent la tour de la parcourir immédiatement.","notes":["Il n’y a plus de pion sur la colonne d. Le cavalier d4 limite encore la portée de la tour d1.","Les Noirs attaquent e4 avec leur cavalier f6. Exploiter la colonne ne suffit pas à défendre le centre.","Le cavalier c3 couvre e4. La colonne d reste ouverte, même si les pièces présentes empêchent la tour de la parcourir immédiatement."]},
  {"ref":"Colonne d · doublement des tours","fen":"r3r1k1/ppp2ppp/2n1b3/4p3/4P3/2N1B3/PPP2PPP/3R1RK1 w - - 0 1","line":["d1d2","a7a6","f1d1"],"prompts":["Avec la tour d1, monte d’une case pour faire de la place à ta partenaire.","Achève le doublement avec la tour f1."],"goal":"La tour d1 défend celle de d2. Si la tour de tête avance sur la colonne, sa partenaire continuera à la soutenir tant que le chemin reste libre.","notes":["La tour d2 reste sur la colonne sans pion et laisse d1 libre pour la seconde tour.","Les Noirs jouent a6. Rien ne s’interpose entre les tours et la colonne d reste ouverte.","La tour d1 défend celle de d2. Si la tour de tête avance sur la colonne, sa partenaire continuera à la soutenir tant que le chemin reste libre."]}
],
"tour-capture": [
  {"ref":"Partie de l’Opéra · sacrifice de tour","fen":"3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 3 13","line":["d1d7","d8d7","h1d1"],"prompts":["Prends le cavalier d7 avec la tour sur la colonne d.","Après la reprise, place la dernière tour sur cette même colonne."],"goal":"La colonne a été dégagée par les échanges. La deuxième tour entre en jeu avec l’appui du fou g5."},
  {"ref":"Danielian – Hou, 2012","fen":"3rr1k1/1q4bp/p3p1p1/Q1B1p3/2P1N3/6PP/1Pn2PK1/3RR3 b - - 2 25","line":["d8d1","e1d1","b7e4"],"prompts":["Attire la tour e1 loin du cavalier e4 en prenant son homologue en d1.","Prends le cavalier désormais sans défense avec échec."],"goal":"La dame e4 attaque le roi g2 par f3. Le cavalier n’est plus couvert depuis e1.","notes":["La tour e1 protège encore le cavalier e4. La prise en d1 l’invite à quitter cette colonne.","La tour blanche reprend en d1 et abandonne e4. La dame b7 dispose alors d’une diagonale libre.","La dame e4 attaque le roi g2 par f3. Le cavalier n’est plus couvert depuis e1."]},
  {"ref":"Lichess · Attaque sur deux lignes","fen":"3r1rk1/p1p3pp/2pb4/3n4/2B2PP1/2N2K1P/PP3P2/R6R b - - 4 16","line":["f8f4","f3g2","f4c4"],"prompts":["Prends le pion en f4 avec la tour de f8 en donnant échec.","Prends le fou en c4 avec la tour de f4."],"goal":"La tour combine la prise avec une menace. Regarde quelle rangée elle peut utiliser après la réponse."}
],
"fou-regles": [
  {"ref":"Défense espagnole","fen":"r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3","line":["f1b5","a7a6","b5a4"],"prompts":["Attaque le cavalier c6 avec le fou du roi.","Replie le fou d’une case vers le bord en gardant c6 en ligne de mire."],"goal":"Le fou change de direction sans changer de couleur de case."},
  {"ref":"Italienne · les deux cavaliers","fen":"r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3","line":["f1c4","g8f6","d2d3"],"prompts":["Place ton fou du roi sur la diagonale du point f7.","Défends e4 en libérant le fou de la dame."],"goal":"Le pion d3 soutient e4 et ouvre la diagonale du fou c1. Le fou c4 garde sa pression.","notes":["En c4, le fou pointe vers f7. Au départ, seul le roi noir protège ce pion.","Le cavalier f6 attaque e4. Une attaque trop rapide oublierait ce pion.","Le pion d3 soutient e4 et ouvre la diagonale du fou c1. Le fou c4 garde sa pression."]},
  {"ref":"Catalane · la grande diagonale","fen":"rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/6P1/PP2PP1P/RNBQKBNR w KQkq d6 0 4","line":["f1g2","f8e7","g1f3"],"prompts":["Développe le fou sur la grande diagonale en visant le pion d5.","Développe le cavalier g1 vers le centre même s’il masque un instant la diagonale."],"goal":"Le cavalier f3 bloque momentanément le fou. Son prochain déplacement peut découvrir une pression sur d5.","notes":["Le fou g2 voit d5 par f3 et e4. Plus loin sur la même diagonale se trouvent b7 et la tour a8.","Le fou e7 prépare le petit roque noir. Les Blancs peuvent aussi préparer le leur.","Le cavalier f3 bloque momentanément le fou. Son prochain déplacement peut découvrir une pression sur d5."]}
],
"fou-capture": [
  {"ref":"Gambit dame · reprise","fen":"r1bq1rk1/pp1nbppp/2p1pn2/6B1/2pP4/2NBPN2/PP3PPP/2RQK2R w K - 0 9","line":["d3c4","f6d5","g5e7"],"prompts":["Récupère le pion c4 avec ton fou de cases blanches.","Ton autre fou peut maintenant capturer le fou e7. Fais-le."],"goal":"Le cavalier f6 est parti en d5. La diagonale entre g5 et e7 est libre."},
  {"ref":"Sicilienne · variante de Moscou","fen":"rnbqkbnr/pp2pppp/3p4/1Bp5/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 1 3","line":["c8d7","b5d7","d8d7"],"prompts":["Arrête l’échec avec le fou de c8.","Reprends avec la dame pour que le cavalier b8 reste disponible."],"goal":"La dame quitte d8 et reprend en d7. Le cavalier b8 conserve le choix de son développement.","notes":["Le fou d7 se place sur la diagonale b5–e8. Le roi garde la possibilité de roquer.","Les Blancs échangent les fous avec échec. La pièce attaquante se trouve maintenant contre le roi.","La dame quitte d8 et reprend en d7. Le cavalier b8 conserve le choix de son développement."]},
  {"ref":"Nakamura – Carlsen, 2018","fen":"r1bq2k1/1pp2ppp/5n2/4r3/2p5/pP1BP3/P2QNPPP/R4RK1 w - - 0 16","line":["d3h7","g8h7","d2d8"],"prompts":["Libère la colonne d avec un échec de fou près du roi noir.","Exploite la ligne que le sacrifice vient d’ouvrir."],"goal":"La dame d2 remonte jusqu’en d8 et prend son homologue. L’échec en h7 a détourné l’attention de la véritable cible.","notes":["Le fou d3 quitte la colonne d et capture h7 avec échec. La dame d2 peut désormais atteindre la dame d8.","Dans la variante étudiée, le roi prend le fou et laisse sa dame sur la colonne ouverte.","La dame d2 remonte jusqu’en d8 et prend son homologue. L’échec en h7 a détourné l’attention de la véritable cible."]}
],
"cavalier-regles": [
  {"ref":"Partie des quatre cavaliers","fen":"rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2","line":["g1f3","b8c6","b1c3"],"prompts":["Développe le cavalier du roi en attaquant e5.","Sors ton second cavalier pour défendre e4."],"goal":"Depuis c3, le cavalier b1 protège e4 et vise d5. Les deux cavaliers participent au jeu.","notes":["Le cavalier f3 attaque le pion e5 et libère g1 pour le roque.","Le cavalier c6 défend e5. Prendre ce pion tout de suite laisserait le cavalier blanc en prise.","Depuis c3, le cavalier b1 protège e4 et vise d5. Les deux cavaliers participent au jeu."]},
  {"ref":"Les quatre cavaliers","fen":"r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3","line":["b1c3","g8f6","f1b5"],"prompts":["Sors le cavalier de la dame vers le centre.","Développe le fou en attaquant le cavalier c6."],"goal":"Les quatre cavaliers ont franchi leur ligne de pions en un seul saut chacun."},
  {"ref":"Sicilienne · entrée dans le jeu ouvert","fen":"rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2","line":["g1f3","d7d6","d2d4"],"prompts":["Prépare la poussée d4 en développant le cavalier de l’aile roi.","Déclenche l’échange central prévu avec le pion dame."],"goal":"Sur …cxd4, le cavalier f3 peut reprendre en d4. La dame reste à l’abri en d1.","notes":["Le cavalier f3 couvre d4. Il pourra reprendre si le pion c5 s’échange.","Le pion d6 contrôle e5 et ouvre la diagonale du fou c8.","Sur …cxd4, le cavalier f3 peut reprendre en d4. La dame reste à l’abri en d1."]}
],
"cavalier-capture": [
  {"ref":"Défense russe","fen":"rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3","line":["f3e5","d7d6","e5f3"],"prompts":["Prends le pion central sans défense avec le cavalier.","Reviens en f3 après l’attaque du pion."],"goal":"Le cavalier saute sans tenir compte des pièces intermédiaires. Après la prise, surveille les pions qui peuvent le chasser."},
  {"ref":"Szabo – Langeweg, 1964","fen":"r1bqk2r/pp3ppp/2n1pn2/1N1p4/1bP2B2/2N5/PP2PPPP/R2QKB1R w KQkq - 0 8","line":["b5c7","e8e7","c7a8"],"prompts":["Cherche un saut qui attaque le roi et la tour de l’aile dame.","Profite de l’échec précédent en prenant la tour."],"goal":"Après la prise en a8, le cavalier ne dispose que de deux sorties géométriques, b6 et c7. Cherche un chemin de retour.","notes":["Le cavalier c7 attaque e8 et a8. L’échec impose aux Noirs de traiter la menace sur le roi en premier.","Le roi s’avance en e7. La tour est toujours en a8.","Après la prise en a8, le cavalier ne dispose que de deux sorties géométriques, b6 et c7. Cherche un chemin de retour."]},
  {"ref":"Nielsen – Svidler, 2010 · Cavalier au centre","fen":"r2q1rk1/p5bp/1pn1b1p1/3npp2/1p6/P1NPP1P1/1B2NPBP/2RQ1RK1 w - - 0 15","line":["c3d5","e6d5","e3e4"],"prompts":["Prends le cavalier en d5 avec le cavalier de c3.","Poursuis avec le pion de e3 en e4."],"goal":"Identifie la pièce qui peut reprendre. Une prise de cavalier peut préparer une attaque de pion."}
],
"dame-regles": [
  {"ref":"Scandinave · retour de la dame","fen":"rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 3","line":["d5d8","d2d4","g8f6"],"prompts":["Ramène la dame attaquée à sa case initiale par la colonne d.","Développe le cavalier de l’aile roi en contrôlant e4."],"goal":"Le cavalier f6 aide les Noirs à rattraper leur retard de développement et contrôle les cases d5 et e4.","notes":["La dame d8 échappe au cavalier c3. Elle a joué deux fois pendant que les Blancs ont sorti une pièce.","Les Blancs utilisent ce temps pour installer un pion central en d4.","Le cavalier f6 aide les Noirs à rattraper leur retard de développement et contrôle les cases d5 et e4."]},
  {"ref":"Scandinave · retrait de la dame","fen":"rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 3","line":["d5d6","d2d4","g8f6"],"prompts":["Garde la dame sur la colonne d en la reculant d’une seule case.","Développe le cavalier g8 vers le centre."],"goal":"La dame se déplace en ligne droite. Elle reste proche du centre sans être attaquée par le cavalier c3."},
  {"ref":"Bird – Steinitz, 1866","fen":"rnbqk1nr/ppp2ppp/3b4/8/3P4/8/PPP1P1PP/RNBQKBNR b KQkq - 0 4","line":["d8h4","g2g3","d6g3"],"prompts":["Donne échec sur la diagonale qui aboutit en e1.","Supprime cet écran avec le fou en donnant de nouveau échec."],"goal":"Le fou g3 donne échec par f2. La dame h4 se tient juste derrière lui et le protège.","notes":["La dame h4 voit le roi e1 par g3 et f2. Le pion f blanc a quitté son poste.","Le pion g3 coupe la diagonale et attaque la dame.","Le fou g3 donne échec par f2. La dame h4 se tient juste derrière lui et le protège."]}
],
"dame-capture": [
  {"ref":"Espagnole · passage en finale de Berlin","fen":"r1bqkb1r/ppp2ppp/2p5/4Pn2/8/5N2/PPP2PPP/RNBQ1RK1 w kq - 1 8","line":["d1d8","e8d8","b1c3"],"prompts":["Échange les dames avec échec sur la colonne ouverte.","Active ta dernière pièce mineure de l’aile dame en contrôlant d5."],"goal":"Le cavalier c3 se développe. Avant d’évaluer la finale, compare la paire de fous noire et la majorité blanche de quatre pions contre trois à l’aile roi.","notes":["La dame prend en d8. La reprise du roi noir lui enlèvera le droit de roquer, mais avec les dames en moins son exposition est moins dangereuse.","Le roi reprend en d8. Les Noirs ont la paire de fous et deux pions sur la colonne c.","Le cavalier c3 se développe. Avant d’évaluer la finale, compare la paire de fous noire et la majorité blanche de quatre pions contre trois à l’aile roi."]},
  {"ref":"Vasiukov – Alburt, 1972 · Prise avec échec","fen":"3rr1k1/2p2pbp/bpnq2p1/p2np1N1/P7/2PP1QP1/1P3PBP/R1B1R1K1 w - - 0 16","line":["f3f7","g8h8","f7e8"],"prompts":["Prends le pion en f7 avec la dame de f3 en donnant échec.","Prends la tour en e8 avec la dame de f7 en donnant échec."],"goal":"La dame peut changer de direction après avoir forcé la réponse du roi."},
  {"ref":"Tal – Semenikhin, 1954","fen":"r4r1k/pp1bb1pp/1qpp1n2/3P2N1/2P3p1/1P2P1P1/PBQ1N2P/R4RK1 b - - 7 17","line":["b6e3","g1h1","e3g5"],"prompts":["Prends en e3 avec échec et vise en même temps le cavalier de l’aile roi.","Capture la seconde cible avec la dame."],"goal":"La dame reprend le cavalier g5. Les deux menaces partaient d’une même case mais suivaient deux diagonales différentes.","notes":["Depuis e3, la dame donne échec le long de f2–g1 et attaque le cavalier g5 par f4.","Le roi est obligé de quitter l’échec. Après son déplacement en h1, le cavalier reste vulnérable.","La dame reprend le cavalier g5. Les deux menaces partaient d’une même case mais suivaient deux diagonales différentes."]}
],
"roi-regles": [
  {"ref":"Gambit du roi · marche du roi","fen":"rnb1kbnr/pppp1ppp/8/8/2B1Pp1q/8/PPPP2PP/RNBQK1NR w KQkq - 2 4","line":["e1f1","d7d6","g1f3"],"prompts":["Quitte la diagonale de l’échec en allant à la place du fou du roi.","Attaque la dame avec le cavalier du roi."],"goal":"Le roi a évité l’échec. En contrepartie, les Blancs ont perdu définitivement le droit de roquer."},
  {"ref":"Partie italienne · le sacrifice prématuré","fen":"r1bqk1nr/pppp1Bpp/2n5/2b1p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 4","line":["e8f7","f3e5","c6e5"],"prompts":["Le fou est au contact du roi. Prends-le si sa case est sûre.","Cette fois, élimine l’attaquant avec ton cavalier c6."],"goal":"Le cavalier c6 défend e5. Sa reprise met fin à l’échec sans obliger le roi à se déplacer de nouveau.","notes":["Le fou vient de prendre en f7 avec échec. Aucune pièce blanche ne protège f7, le roi noir peut donc le capturer.","Le cavalier blanc prend e5 et attaque f7. Impossible de couper un échec de cavalier.","Le cavalier c6 défend e5. Sa reprise met fin à l’échec sans obliger le roi à se déplacer de nouveau."]},
  {"ref":"Réti – Tartakower · sacrifice de dame","fen":"rnbQkb1r/pp3ppp/2p5/4q3/4n3/8/PPPB1PPP/2KR1BNR b kq - 1 9","line":["e8d8","d2g5","d8c7"],"prompts":["Retire la dame qui donne échec avec le roi.","Face au double échec, gagne c7 avec le roi."],"goal":"Prendre la dame a éloigné le roi de e8. Le double échec suivant oblige à déplacer le roi."}
],
"roi-capture": [
  {"ref":"Italienne · la prise du roi","fen":"r1bqkb1r/pppp1Bpp/2n2n2/4p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 4","line":["e8f7","f3g5","f7e8"],"prompts":["Prends le fou qui donne échec sur f7 avec ton roi.","Face à l’échec du cavalier, reviens sur la case de départ du roi."],"goal":"Le roi a pu rentrer en e8. Le déplacement suffit à lui retirer le droit de roquer."},
  {"ref":"Lichess · Prise du roi","fen":"2rq1rk1/pp2bppB/1n2p3/3pP3/1n1P2b1/4BN2/PP1NQPPP/R4RK1 b - - 0 14","line":["g8h7","f3g5","e7g5"],"prompts":["Prends le fou en h7 avec le roi de g8.","Prends le cavalier en g5 avec le fou de e7."],"goal":"Une prise du roi exige une case non attaquée. Recalcule les menaces après la réponse."},
  {"ref":"Lichess · Prise du roi","fen":"5r1k/2R2p1p/3p4/3Ppq2/5n2/5QP1/7r/2R2B1K w - - 0 30","line":["h1h2","f5h5","f3h5"],"prompts":["Prends la tour en h2 avec le roi de h1.","Prends la dame en h5 avec la dame de f3."],"goal":"Une prise du roi exige une case non attaquée. Recalcule les menaces après la réponse."}
],
"tour-echecs": [
  {"ref":"Lichess · Échec sur la dernière rangée","fen":"1r4k1/5p2/6pp/p1BbR3/p1pP4/2P5/P4PPP/6K1 b - - 3 31","line":["b8b1","e5e1","b1e1"],"prompts":["Donne échec avec la tour de b8 en b1.","À toi de mater en un coup."],"goal":"La tour donne échec sur toute la rangée. La pièce interposée peut être éliminée."},
  {"ref":"Lichess · Échec sur la dernière rangée","fen":"r5k1/2P5/4pR1p/2p1p3/4P3/2P5/6PP/7K b - - 1 31","line":["a8a1","f6f1","a1f1"],"prompts":["Donne échec avec la tour de a8 en a1.","À toi de mater en un coup."],"goal":"La tour donne échec sur toute la rangée. La pièce interposée peut être éliminée."},
  {"ref":"Lichess · Échec sur la dernière rangée","fen":"6k1/1p1Rrppp/p1p2b2/2P5/8/1P5P/P2B2P1/5K2 w - - 2 28","line":["d7d8","e7e8","d8e8"],"prompts":["Donne échec avec la tour de d7 en d8.","À toi de mater en un coup."],"goal":"La tour donne échec sur toute la rangée. La pièce interposée peut être éliminée."}
],
"fou-echecs": [
  {"ref":"Larsen – Larsen, 1992 · Échec en diagonale","fen":"r3kb1r/ppp4q/2n5/3Bp1p1/1P6/P2PB1p1/2Q1PP1P/R4RK1 w kq - 0 16","line":["d5c6","e8d8","e3g5"],"prompts":["Prends le cavalier en c6 avec le fou de d5 en donnant échec.","Prends le pion en g5 avec le fou de e3 en donnant échec."],"goal":"Le fou attaque à distance. Cherche les fuites et les possibilités d’interposition."},
  {"ref":"Lichess · Échec en diagonale","fen":"r1b1k2r/p5p1/1pn1p2p/1Bp5/8/B1P2P2/P4P1P/3R2K1 w kq - 0 19","line":["b5c6","e8e7","c6a8"],"prompts":["Prends le cavalier en c6 avec le fou de b5 en donnant échec.","Prends la tour en a8 avec le fou de c6."],"goal":"Le fou attaque à distance. Cherche les fuites et les possibilités d’interposition."},
  {"ref":"Réti – Tartakower · Vienne 1910","fen":"rnbk1b1r/pp3ppp/2p5/4q3/4n3/8/PPPB1PPP/2KR1BNR w - - 0 10","line":["d2g5","d8c7","g5d8"],"prompts":["Quitte la colonne d avec le fou en donnant aussi échec sur la diagonale.","Ramène le fou sur la case que protège la tour pour mater."],"goal":"Le fou d8 attaque c7 et la tour d1 protège le fou. Les pièces noires bouchent les autres issues du roi.","notes":["Le fou g5 attaque d8 par f6 et e7. La tour d1 donne un second échec sur la colonne d. Seul un déplacement du roi peut parer les deux.","Le roi s’enfuit en c7. La tour d1 continue de contrôler d8.","Le fou d8 attaque c7 et la tour d1 protège le fou. Les pièces noires bouchent les autres issues du roi."]}
],
"cavalier-echecs": [
  {"ref":"Szabo – Langeweg, 1964","fen":"r1bqk2r/pp3ppp/2n1pn2/1N1p4/1bP2B2/2N5/PP2PPPP/R2QKB1R w KQkq - 0 8","line":["b5c7","e8e7","c7a8"],"prompts":["Cherche un saut qui attaque le roi et la tour de l’aile dame.","Profite de l’échec précédent en prenant la tour."],"goal":"Après la prise en a8, le cavalier ne dispose que de deux sorties géométriques, b6 et c7. Cherche un chemin de retour.","notes":["Le cavalier c7 attaque e8 et a8. L’échec impose aux Noirs de traiter la menace sur le roi en premier.","Le roi s’avance en e7. La tour est toujours en a8.","Après la prise en a8, le cavalier ne dispose que de deux sorties géométriques, b6 et c7. Cherche un chemin de retour."]},
  {"ref":"Lichess · Échec en sautant","fen":"r7/3k1pp1/4p1p1/8/2N5/PPP4P/4KPP1/8 w - - 1 34","line":["c4b6","d7c7","b6a8"],"prompts":["Donne échec avec le cavalier de c4 en b6.","Prends la tour en a8 avec le cavalier de b6 en donnant échec."],"goal":"Impossible de couper le saut du cavalier. Le temps gagné permet de prendre la seconde cible."},
  {"ref":"Lichess · Échec en sautant","fen":"1r1q3k/1Pp4p/B2p1p2/1P1Pn3/4P3/8/P1R2Q2/2K5 b - - 0 40","line":["e5d3","c1d1","d3f2"],"prompts":["Donne échec avec le cavalier de e5 en d3.","Prends la dame en f2 avec le cavalier de d3 en donnant échec."],"goal":"Impossible de couper le saut du cavalier. Le temps gagné permet de prendre la seconde cible."}
],
"dame-echecs": [
  {"ref":"Azmaiparashvili – Abbasov, 2007 · Échec de dame","fen":"r1bqkb1r/ppp3pp/2n5/8/3P1P2/2P1pP2/P3P1BP/R1BQK1NR b KQkq - 0 11","line":["d8h4","e1f1","h4f2"],"prompts":["Donne échec avec la dame de d8 en h4.","À toi de mater en un coup."],"goal":"Suis la nouvelle ligne qui s’ouvre après la réponse du roi."},
  {"ref":"Vasiukov – Alburt, 1972 · Échec de dame","fen":"3rr1k1/2p2pbp/bpnq2p1/p2np1N1/P7/2PP1QP1/1P3PBP/R1B1R1K1 w - - 0 16","line":["f3f7","g8h8","f7e8"],"prompts":["Prends le pion en f7 avec la dame de f3 en donnant échec.","Prends la tour en e8 avec la dame de f7 en donnant échec."],"goal":"Suis la nouvelle ligne qui s’ouvre après la réponse du roi."},
  {"ref":"Tal – Semenikhin, 1954","fen":"r4r1k/pp1bb1pp/1qpp1n2/3P2N1/2P3p1/1P2P1P1/PBQ1N2P/R4RK1 b - - 7 17","line":["b6e3","g1h1","e3g5"],"prompts":["Prends en e3 avec échec et vise en même temps le cavalier de l’aile roi.","Capture la seconde cible avec la dame."],"goal":"La dame reprend le cavalier g5. Les deux menaces partaient d’une même case mais suivaient deux diagonales différentes.","notes":["Depuis e3, la dame donne échec le long de f2–g1 et attaque le cavalier g5 par f4.","Le roi est obligé de quitter l’échec. Après son déplacement en h1, le cavalier reste vulnérable.","La dame reprend le cavalier g5. Les deux menaces partaient d’une même case mais suivaient deux diagonales différentes."]}
],
"parer-echecs": [
  {"ref":"Défense Bogo-indienne","fen":"rnbqk2r/pppp1ppp/4pn2/8/1bPP4/5N2/PP2PPPP/RNBQKB1R w KQkq - 2 4","line":["b1d2","e8g8","a2a3"],"prompts":["Interpose le cavalier de la dame sans déplacer ton roi.","Attaque le fou depuis la colonne a pour remettre en cause le clouage."],"goal":"Le pion a3 vise b4. Le cavalier ne pouvait pas simplement s’écarter car le roi e1 aurait été exposé.","notes":["En d2, le cavalier ferme le chemin b4–c3–d2–e1. Le roi conserve ses droits de roque.","Les Noirs roquent et maintiennent le clouage sur le cavalier d2.","Le pion a3 vise b4. Le cavalier ne pouvait pas simplement s’écarter car le roi e1 aurait été exposé."]},
  {"ref":"Défense Bogo-indienne · échange","fen":"rnbqk2r/pppp1ppp/4pn2/8/1bPP4/5N2/PP2PPPP/RNBQKB1R w KQkq - 2 4","line":["c1d2","b4d2","d1d2"],"prompts":["Interpose le fou de la dame face au fou noir.","Reprends avec ta dame pour supprimer le nouvel échec."],"goal":"Interposer puis capturer sont deux réponses différentes à un échec."},
  {"ref":"Sicilienne · variante de Moscou","fen":"rnbqkbnr/pp2pppp/3p4/1Bp5/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 1 3","line":["c8d7","b5d7","d8d7"],"prompts":["Arrête l’échec avec le fou de c8.","Reprends avec la dame pour que le cavalier b8 reste disponible."],"goal":"La dame quitte d8 et reprend en d7. Le cavalier b8 conserve le choix de son développement.","notes":["Le fou d7 se place sur la diagonale b5–e8. Le roi garde la possibilité de roquer.","Les Blancs échangent les fous avec échec. La pièce attaquante se trouve maintenant contre le roi.","La dame quitte d8 et reprend en d7. Le cavalier b8 conserve le choix de son développement."]}
],
"echec-fuite": [
  {"ref":"Italienne · la prise du roi","fen":"r1bqkb1r/pppp1Bpp/2n2n2/4p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 4","line":["e8f7","f3g5","f7e8"],"prompts":["Prends le fou qui donne échec sur f7 avec ton roi.","Face à l’échec du cavalier, reviens sur la case de départ du roi."],"goal":"Le roi a pu rentrer en e8. Le déplacement suffit à lui retirer le droit de roquer."},
  {"ref":"Défense russe · sacrifice sur f7","fen":"r1bqk2r/ppp2Bpp/2p2n2/2b5/4P3/8/PPPP1PPP/RNBQK2R b KQkq - 0 6","line":["e8f7","e1g1","h8e8"],"prompts":["Capture le fou qui attaque le roi au contact.","Place la tour h8 sur la colonne e."],"goal":"Le roi ne pouvait pas interposer une pièce. Vérifie d’abord si la pièce qui donne échec est protégée."},
  {"ref":"Lichess · Échec au contact","fen":"2rq1rk1/pp2bppB/1n2p3/3pP3/1n1P2b1/4BN2/PP1NQPPP/R4RK1 b - - 0 14","line":["g8h7","f3g5","e7g5"],"prompts":["Prends le fou en h7 avec le roi de g8.","Prends le cavalier en g5 avec le fou de e7."],"goal":"Une attaque au contact ne laisse aucune case où interposer une pièce. Vérifie la sécurité de la prise."}
],
"roque": [
  {"fen":"r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4","line":["e1g1","g8f6","d2d3","d7d6","b1c3"],"prompts":["Fais le petit roque.","Défends le pion e4 avec un pion voisin.","Développe ton dernier cavalier vers le centre."],"goal":"Le roque protège le roi. Les pions et le cavalier stabilisent le centre."},
  {"fen":"r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/R3KB1R w KQ - 3 9","line":["e1c1","c8d7","c1b1"],"prompts":["Roque du côté dame.","Rapproche ensuite le roi du coin pour libérer la colonne c."],"goal":"Le roi a quitté la colonne semi-ouverte sur laquelle une tour noire pourrait arriver."},
  {"fen":"r1bqk2r/1ppp1ppp/p1n2n2/2b1p3/P1B1P3/3P1N2/1PP2PPP/RNBQ1RK1 b kq a3 0 6","line":["e8g8","b1c3","d7d6"],"prompts":["Roque du même côté que les Blancs.","Soutiens le pion e5 avec le pion d."],"goal":"Le roi à l’abri permet de consacrer le coup suivant au centre."}
],
"en-passant": [
  {"ref":"Prise en passant · contre la Caro-Kann","fen":"rnbqkbnr/pp2pppp/2p5/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3","line":["e5d6","e7d6","d2d4"],"prompts":["Le pion d7 vient de franchir d6. Prends en passant.","Fais un double pas avec le pion d."],"goal":"Même si d6 était vide, la prise en passant a supprimé d5. Le pion e7 a ensuite repris en d6."},
  {"ref":"Prise en passant · défense Alekhine","fen":"rnbqkb1r/ppp2ppp/1n2p3/2PpP3/3P4/8/PP3PPP/RNBQKBNR w KQkq d6 0 6","line":["c5d6","c7d6","b1c3"],"prompts":["Prends le pion qui vient de passer de d7 à d5 avec le pion c.","Développe le cavalier b1 vers le centre."],"goal":"Il faut saisir l’occasion dès le coup qui suit le double pas."},
  {"ref":"Gambit de Budapest · prise en passant","fen":"rnbqkb1r/pp1p1ppp/5n2/2pPp3/2P5/8/PP2PPPP/RNBQKBNR w KQkq c6 0 4","line":["d5c6","b8c6","b1c3"],"prompts":["Le pion c7 vient de traverser c6. Capture-le en passant.","Place le cavalier de la dame en c3."],"goal":"Le pion capturé n’est pas celui de e5. Seul le double pas qui vient d’être joué ouvre ce droit."}
],
"promotion": [
  {"fen":"7k/p3P3/8/8/8/8/8/7K w - - 0 1","line":["e7e8q","h8h7","e8e7","h7g6","e7a7"],"prompts":["Transforme ton pion en dame (avec échec).","Descends la dame d’une rangée vers ton camp pour donner un nouvel échec.","Capture le pion éloigné."],"goal":"Après la promotion, exploite la portée de la nouvelle pièce."},
  {"fen":"7k/p7/8/4P3/8/8/8/7K w - - 0 1","line":["e5e6","a7a6","e6e7","a6a5","e7e8q"],"prompts":["Avance le pion passé e.","Poursuis jusqu’à l’avant-dernière rangée.","Fais la promotion du pion en dame."],"goal":"Calcule le nombre de temps nécessaires à la promotion."},
  {"fen":"7k/8/8/8/8/8/P3p3/7K b - - 0 1","line":["e2e1q","h1h2","e1e2","h2g3","e2a2"],"prompts":["Transforme ton pion en dame (avec échec).","Descends la dame d’une rangée vers ton camp pour donner un nouvel échec.","Capture le pion éloigné."],"goal":"Après la promotion, exploite la portée de la nouvelle pièce."}
],
"promotion-tour": [
  {"fen":"7k/p3P3/8/8/8/8/8/7K w - - 0 1","line":["e7e8r","h8h7","e8e7","h7g6","e7a7"],"prompts":["Transforme ton pion en tour avec échec.","Recule la tour d’une case vers ton camp pour donner un échec sur la rangée du roi.","Capture le pion sur cette rangée."],"goal":"La tour promue agit sur les rangées et colonnes."},
  {"fen":"k7/3P3p/8/8/8/8/8/K7 w - - 0 1","line":["d7d8r","a8a7","d8d7","a7b6","d7h7"],"prompts":["Transforme ton pion en tour avec échec.","Recule la tour d’une case vers ton camp pour donner un échec sur la rangée du roi.","Capture le pion sur cette rangée."],"goal":"La tour promue agit sur les rangées et colonnes."},
  {"fen":"7k/8/8/8/8/8/P3p3/7K b - - 0 1","line":["e2e1r","h1h2","e1e2","h2g3","e2a2"],"prompts":["Transforme ton pion en tour avec échec.","Recule la tour d’une case vers ton camp pour donner un échec sur la rangée du roi.","Capture le pion sur cette rangée."],"goal":"La tour promue agit sur les rangées et colonnes."}
],
"promotion-fou": [
  {"fen":"7k/p3P3/8/8/8/8/8/7K w - - 0 1","line":["e7e8b","a7a6","e8g6","a6a5","g6d3"],"prompts":["Choisis une promotion en fou.","Active le fou sur g6.","Reviens sur d3, sur la même diagonale."],"goal":"Un fou promu conserve les règles du fou."},
  {"fen":"k7/3P3p/8/8/8/8/8/K7 w - - 0 1","line":["d7d8b","h7h6","d8b6","h6h5","b6e3"],"prompts":["Choisis une promotion en fou.","Active le fou sur b6.","Reviens sur e3, sur la même diagonale."],"goal":"Un fou promu conserve les règles du fou."},
  {"fen":"7k/8/8/8/8/8/P3p3/7K b - - 0 1","line":["e2e1b","a2a3","e1g3","a3a4","g3d6"],"prompts":["Choisis une promotion en fou.","Active le fou sur g3.","Reviens sur d6, sur la même diagonale."],"goal":"Un fou promu conserve les règles du fou."}
],
"promotion-cavalier": [
  {"fen":"7k/p3P3/8/8/8/8/8/7K w - - 0 1","line":["e7e8n","a7a6","e8c7","a6a5","c7d5"],"prompts":["Choisis un cavalier pour la promotion.","Saute sur c7.","Recentre le cavalier sur d5."],"goal":"Le cavalier promu utilise le déplacement en L."},
  {"fen":"k7/3P3p/8/8/8/8/8/K7 w - - 0 1","line":["d7d8n","h7h6","d8f7","h6h5","f7e5"],"prompts":["Choisis un cavalier pour la promotion.","Saute sur f7.","Recentre le cavalier sur e5."],"goal":"Le cavalier promu utilise le déplacement en L."},
  {"fen":"7k/8/8/8/8/8/P3p3/7K b - - 0 1","line":["e2e1n","a2a3","e1c2","a3a4","c2d4"],"prompts":["Choisis un cavalier pour la promotion.","Saute sur c2.","Recentre le cavalier sur d4."],"goal":"Le cavalier promu utilise le déplacement en L."}
],
"centre": [
  {"fen":"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","line":["e2e4","e7e5","g1f3","b8c6","d2d4"],"prompts":["Occupe le centre avec le pion du roi.","Développe ton cavalier en attaquant le pion central adverse.","Conteste directement le centre avec le pion dame."],"goal":"Occuper le centre puis le contester par un développement utile."},
  {"fen":"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","line":["d2d4","d7d5","g1f3","g8f6","c2c4"],"prompts":["Occupe le centre avec le pion dame.","Développe le cavalier du roi.","Propose un échange central avec le pion c."],"goal":"Le gambit dame illustre la pression sur le pion d."},
  {"ref":"Partie ouverte · contre-jeu au centre","fen":"r1bqkbnr/pppppppp/2n5/8/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq e3 0 2","line":["e7e5","d2d4","e5d4"],"prompts":["Bloque le pion e4 avec le pion e.","Prends le pion qui conteste ton centre."],"goal":"Le pion e5 tenait d4. En prenant, il libère la colonne e et oblige les Blancs à choisir comment reprendre."}
],
"developpement": [
  {"fen":"rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2","line":["g1f3","b8c6","b1c3","g8f6","d2d4"],"prompts":["Développe le cavalier du roi en attaquant le pion central.","Sors l’autre cavalier vers le centre.","Ouvre le centre avec le pion dame."],"goal":"Les deux cavaliers développés soutiennent le jeu central."},
  {"fen":"rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2","line":["b1c3","e7e5","g1f3","b8c6","f1b5"],"prompts":["Développe le cavalier de la dame pour protéger le pion e.","Développe le cavalier du roi en attaquant le pion ennemi.","Sors le fou en visant le cavalier qui défend le centre."],"goal":"Développement et protection se combinent."},
  {"fen":"rnbqk1nr/pppp1ppp/8/2b1p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R b KQkq - 3 3","line":["b8c6","f1c4","g8f6"],"prompts":["Défends le pion attaqué avec ton cavalier dame.","Avec le second cavalier, attaque e4."],"goal":"Tu as développé deux pièces avec deux fonctions différentes."}
],
"open-fou-roi": [
  {"fen":"rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2","line":["f1c4","g8f6","d2d3"],"prompts":["Vise le pion f7 avec ton fou.","Défends le pion menacé par un pas du pion d."],"goal":"Le pion e4 est protégé contre le cavalier f6."},
  {"fen":"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","line":["e2e4","e7e5","g1f3","b8c6","f1c4"],"prompts":["Libère la diagonale du fou du roi.","Développe le cavalier qui attaque le pion adverse.","Développe le fou sur la diagonale qui vise le pion f adverse."],"goal":"Le développement prépare le roque tout en créant des menaces."},
  {"fen":"r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 5 4","line":["f8c5","d2d3","d7d6"],"prompts":["Vise la diagonale de f2.","Soutiens ton pion e5 avec le pion d."],"goal":"La diagonale du fou c8 vient de s’ouvrir."}
],
"open-pion-d": [
  {"fen":"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","line":["d2d4","d7d5","c2c4","e7e6","b1c3"],"prompts":["Occupe le centre avec le pion dame.","Conteste le pion central adverse avec le pion c.","Développe le cavalier de la dame."],"goal":"Le pion dame ouvre des possibilités de jeu central."},
  {"fen":"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","line":["d2d4","g8f6","g1f3","g7g6","c1f4"],"prompts":["Occupe d4.","Développe le cavalier qui défend ce pion.","Sors le fou de la dame en f4."],"goal":"Tu conserves le centre en développant une pièce de chaque aile."},
  {"fen":"rnbqkbnr/pp1ppppp/2p5/8/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2","line":["d7d5","g1f3","g8f6","c1f4","e7e6"],"prompts":["Avance ton pion d de deux cases.","Ajoute un défenseur à d5 avec un cavalier.","Renforce d5 par un pion de la colonne e."],"goal":"Deux défenseurs se complètent en d5."}
],
"open-fou-dame": [
  {"fen":"rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq d6 0 2","line":["c1f4","c7c5","e2e3"],"prompts":["Place le fou de la dame en f4.","Protège d4 en libérant ton second fou."],"goal":"La chaîne est établie sans bloquer le fou de cases noires."},
  {"fen":"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","line":["d2d4","d7d5","c1f4","g8f6","e2e3"],"prompts":["Joue le pion dame au centre.","Sors le fou de la dame avant de fermer sa diagonale.","Soutiens le pion dame avec le pion e."],"goal":"Le fou sort avant la formation de la chaîne de pions."},
  {"fen":"rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/5N2/PPP1PPPP/RN1QKB1R b KQkq - 3 3","line":["c8f5","e2e3","e7e6"],"prompts":["Réponds au développement du fou par le même plan.","Prépare la sortie de l’autre fou avec le pion e."],"goal":"Les deux camps ont sorti leur fou de la dame hors de la chaîne."}
],
"open-groque": [
  {"fen":"rnbq1rk1/pp2ppbp/3p1np1/8/3NP3/2N1BP2/PPP3PP/R2QKB1R w KQ - 1 8","line":["d1d2","b8c6","e1c1"],"prompts":["Libère d1 en reliant la dame au fou e3.","Effectue maintenant le grand roque."],"goal":"La dame est sortie du chemin. La tour rejoint la colonne d."},
  {"fen":"r1bq1rk1/pppp1ppp/2n2n2/2b5/4P3/2N1B3/PPP2PPP/R2QKBNR w KQ - 5 7","line":["d1d2","d7d6","e1c1"],"prompts":["Libère la case de la dame sur la colonne d.","Roque du côté dame."],"goal":"Les deux rois se trouvent sur des ailes opposées."},
  {"fen":"rn2kb1r/pp3ppp/2p1pn2/q4b2/2BP4/2N2N2/PPP2PPP/R1BQR1K1 b kq - 1 8","line":["b8d7","c1f4","e8c8"],"prompts":["Sors le cavalier b8 vers d7 pour libérer le passage.","Termine la préparation par le grand roque."],"goal":"La tour passe par b8, le roi traverse d8 et termine en c8."}
],
"open-fianchetto": [
  {"fen":"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","line":["g2g3","d7d5","f1g2","g8f6","g1f3"],"prompts":["Libère la case de fianchetto du fou du roi.","Place ton fou sur la grande diagonale.","Développe le cavalier du roi pour préparer le roque."],"goal":"Le fianchetto nécessite un développement coordonné."},
  {"fen":"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","line":["b2b3","d7d5","c1b2","g8f6","e2e3"],"prompts":["Prépare le fianchetto côté dame.","Place le fou sur la grande diagonale.","Libère le développement du deuxième fou."],"goal":"Le fianchetto est possible sur les deux ailes."},
  {"fen":"rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2","line":["g7g6","b1c3","f8g7","e2e4","e8g8"],"prompts":["Prépare le fianchetto côté roi.","Occupe la case libérée avec le fou.","Roque du côté du fianchetto."],"goal":"Le fou vise la grande diagonale, temporairement coupée par le cavalier f6."}
],
"open-preparer-c": [
  {"fen":"rnbqkb1r/ppp2ppp/4pn2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq - 0 4","line":["c2c3","f8d6","b1d2"],"prompts":["Soutiens d4 avec le pion c.","Développe le cavalier en d2, devant ta dame."],"goal":"Le cavalier a choisi d2 car le pion occupe c3."},
  {"fen":"r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4","line":["c2c3","g8f6","d2d3"],"prompts":["Prépare un futur d4 avec le pion c.","Choisis d’abord le soutien prudent de e4 par un pas du pion d."],"goal":"Tu gardes la possibilité de pousser d4 plus tard."},
  {"fen":"rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2","line":["c7c6","g1f3","g8f6"],"prompts":["Renforce d5 avec le pion c.","Développe le cavalier du roi vers le centre."],"goal":"Cette structure de la défense slave laisse sortir le fou c8."}
],
"open-recuperer-centre": [
  {"fen":"rnbqkb1r/ppp2ppp/4pn2/2Pp4/3P4/8/PP2PPPP/RNBQKBNR w KQkq - 1 4","line":["g1f3","f8c5","d4c5"],"prompts":["Développe le cavalier du roi.","Le fou vient de prendre en c5. Reprends avec le pion d."],"goal":"La reprise éloigne le pion d du centre et gagne le fou dans cet exemple."},
  {"fen":"r1bqkbnr/pppp1ppp/2n5/8/3pP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 4","line":["f3d4","c6d4","d1d4"],"prompts":["Reprends avec ton cavalier déjà sorti.","Récupère le cavalier adverse avec la dame."],"goal":"Le premier choix de reprise a permis un second échange en d4."},
  {"fen":"rnbqkbnr/pp2pppp/8/2pp4/3P4/4PN2/PPP2PPP/RNBQKB1R b KQkq - 0 3","line":["c5c4","f1c4","d5c4"],"prompts":["Gagne de l’espace en poussant le pion c.","Reprends le fou avec le pion d."],"goal":"Vérifie la possibilité de reprendre avant d’accepter une capture sur l’aile."}
],
"v5-cavalier-centre": [
  {"fen":"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","line":["g1f3","d7d5","d2d4"],"prompts":["Développe ton cavalier du roi vers f3.","Occupe d4 pour contester le pion adverse."],"goal":"Développement puis occupation du centre."},
  {"fen":"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","line":["g1f3","g8f6","c2c4"],"prompts":["Développe ton cavalier du roi.","Avance le pion c de deux cases pour contrôler d5."],"goal":"Contrôler le centre à distance après le développement."},
  {"fen":"rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 1","line":["g8f6","c2c4","g7g6","b1c3","f8g7"],"prompts":["Développe un cavalier qui contrôle e4.","Prépare le fianchetto côté roi.","Sors ton fou sur la grande diagonale."],"goal":"Le cavalier et le fou permettent de préparer le roque avant de choisir une poussée centrale."}
],
"prise": [
  {"ref":"Tal – Donner, 1973","fen":"r1b1kb1r/pp3ppp/1q3n2/1N1P4/1n3Q2/2N5/PP2PPPP/R3KB1R w KQkq - 1 11","line":["b5c7","e8d7","c7a8"],"prompts":["Donne échec en attaquant aussi la tour a8 avec le cavalier b5.","Récolte la seconde cible de la fourchette."],"goal":"Le cavalier prend la tour a8. Il faudra ensuite lui chercher une sortie depuis le coin.","notes":["Le saut en c7 attaque e8 et a8. Aucune pièce ne peut s’interposer sur le trajet d’un cavalier.","Le roi quitte e8 pour d7. La tour a8 reste attaquée.","Le cavalier prend la tour a8. Il faudra ensuite lui chercher une sortie depuis le coin."]},
  {"ref":"Carpenter – Seirawan, 1994","fen":"1q4k1/p3r1pp/1p2np2/1P2p3/2P5/3R1NP1/P1Q1PP1P/6K1 b - - 1 26","line":["e5e4","d3d5","e4f3"],"prompts":["Avance un seul pion pour attaquer simultanément une tour et un cavalier.","Prends la cible restée sur place."],"goal":"Le pion prend le cavalier f3. Une pièce de faible valeur a forcé le choix entre deux cibles plus coûteuses.","notes":["Le pion noir e4 attaque d3 et f3. Les Blancs ont deux pièces à sauver en un seul coup.","La tour quitte d3 pour d5. L’autre cible reste en f3.","Le pion prend le cavalier f3. Une pièce de faible valeur a forcé le choix entre deux cibles plus coûteuses."]},
  {"ref":"Forintos – Szabo, 1958 · Deux cibles","fen":"r2q1rk1/4npbp/Ppp1b1p1/4p3/3n4/Q1NP1NP1/P3PPBP/R1BR2K1 b - - 0 16","line":["d4c2","a3b2","c2a1"],"prompts":["Avec le cavalier de d4, attaque deux cibles dont la tour en a1.","Prends la tour en a1 avec le cavalier de c2."],"goal":"Deux pièces sont attaquées. Laquelle restera à prendre après le déplacement de la première ?"}
],
"mat": [
  {"ref":"Smejkal – Kavalek, 1997 · Mat en deux coups","fen":"r4Nk1/pbp3pp/1p1p1n2/4n3/2P1P3/1P2b1qP/P3NPB1/R2Q1RK1 b - - 1 17","line":["e5f3","g1h1","g3h2"],"prompts":["Donne échec avec le cavalier de e5 en f3.","À toi de mater en un coup."],"goal":"Après l’échec, vérifie que la case d’arrivée de la dame ne peut plus être prise et que toutes les fuites sont couvertes."},
  {"ref":"Zvjaginsev – Ponomarenko, 2015 · Mat en deux coups","fen":"4r1k1/pp2b2p/3p2pB/2pNn3/2P5/3q2P1/PP4KP/R4Q2 w - - 0 22","line":["d5e7","e8e7","f1f8"],"prompts":["Prends le fou en e7 avec le cavalier de d5 en donnant échec.","À toi de mater en un coup."],"goal":"Après l’échec, vérifie que la case d’arrivée de la dame ne peut plus être prise et que toutes les fuites sont couvertes."},
  {"ref":"Lichess · Mat en deux coups","fen":"6k1/p4ppp/7q/2p1pP2/3r1b2/PP1B1Q1P/2P3P1/6RK w - - 0 33","line":["f3a8","d4d8","a8d8"],"prompts":["Donne échec avec la dame de f3 en a8.","À toi de mater en un coup."],"goal":"Après l’échec, vérifie que la case d’arrivée de la dame ne peut plus être prise et que toutes les fuites sont couvertes."}
],
"capture-echec": [
  {"ref":"Partie italienne · le sacrifice prématuré","fen":"r1bqk1nr/pppp1Bpp/2n5/2b1p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 4","line":["e8f7","f3e5","c6e5"],"prompts":["Le fou est au contact du roi. Prends-le si sa case est sûre.","Cette fois, élimine l’attaquant avec ton cavalier c6."],"goal":"Le cavalier c6 défend e5. Sa reprise met fin à l’échec sans obliger le roi à se déplacer de nouveau.","notes":["Le fou vient de prendre en f7 avec échec. Aucune pièce blanche ne protège f7, le roi noir peut donc le capturer.","Le cavalier blanc prend e5 et attaque f7. Impossible de couper un échec de cavalier.","Le cavalier c6 défend e5. Sa reprise met fin à l’échec sans obliger le roi à se déplacer de nouveau."]},
  {"ref":"Lichess · Capturer l’attaquant","fen":"r1bq1rk1/ppppbppB/5n2/6B1/2Pn4/2N5/PP3PPP/R2QK1NR b KQ - 0 8","line":["f6h7","g5e7","d8e7"],"prompts":["Prends le fou en h7 avec le cavalier de f6.","Prends le fou en e7 avec la dame de d8 en donnant échec."],"goal":"Après avoir pris la pièce qui donne échec, vérifie les lignes qui viennent de s’ouvrir."},
  {"ref":"Lichess · Capturer l’attaquant","fen":"5r1k/2R2p1p/3p4/3Ppq2/5n2/5QP1/7r/2R2B1K w - - 0 30","line":["h1h2","f5h5","f3h5"],"prompts":["Prends la tour en h2 avec le roi de h1.","Prends la dame en h5 avec la dame de f3."],"goal":"Après avoir pris la pièce qui donne échec, vérifie les lignes qui viennent de s’ouvrir."}
],
"interposition": [
  {"ref":"Défense Bogo-indienne · échange","fen":"rnbqk2r/pppp1ppp/4pn2/8/1bPP4/5N2/PP2PPPP/RNBQKB1R w KQkq - 2 4","line":["c1d2","b4d2","d1d2"],"prompts":["Interpose le fou de la dame face au fou noir.","Reprends avec ta dame pour supprimer le nouvel échec."],"goal":"Interposer puis capturer sont deux réponses différentes à un échec."},
  {"ref":"Gambit de Budapest · le cavalier cloué","fen":"r1bqk2r/pppp1ppp/2n5/4P3/1bP2Bn1/5N2/PP2PPPP/RN1QKB1R w KQkq - 5 6","line":["b1d2","d8e7","e2e3"],"prompts":["Réponds à l’échec en interposant le cavalier b1.","Ouvre la diagonale du fou f1 pour préparer le roque, en avançant le pion e d’une case."],"goal":"Le pion e3 permet au fou de sortir et protège f4. Roquer après la sortie du fou retirera le roi de la diagonale dangereuse.","notes":["En d2, le cavalier s’interpose entre le fou b4 et le roi e1. Il ne peut plus sauter sans exposer son roi.","La dame e7 ajoute une pression sur le pion e5. Le cavalier d2 reste cloué.","Le pion e3 permet au fou de sortir et protège f4. Roquer après la sortie du fou retirera le roi de la diagonale dangereuse."]},
  {"ref":"Sicilienne · variante de Moscou","fen":"rnbqkbnr/pp2pppp/3p4/1Bp5/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 1 3","line":["c8d7","b5d7","d8d7"],"prompts":["Arrête l’échec avec le fou de c8.","Reprends avec la dame pour que le cavalier b8 reste disponible."],"goal":"La dame quitte d8 et reprend en d7. Le cavalier b8 conserve le choix de son développement.","notes":["Le fou d7 se place sur la diagonale b5–e8. Le roi garde la possibilité de roquer.","Les Blancs échangent les fous avec échec. La pièce attaquante se trouve maintenant contre le roi.","La dame quitte d8 et reprend en d7. Le cavalier b8 conserve le choix de son développement."]}
],
"defense-interposer-fou": [
  {"ref":"Défense Bogo-indienne · échange","fen":"rnbqk2r/pppp1ppp/4pn2/8/1bPP4/5N2/PP2PPPP/RNBQKB1R w KQkq - 2 4","line":["c1d2","b4d2","d1d2"],"prompts":["Interpose le fou de la dame face au fou noir.","Reprends avec ta dame pour supprimer le nouvel échec."],"goal":"Interposer puis capturer sont deux réponses différentes à un échec."},
  {"ref":"Lichess · Interposition du fou","fen":"3r4/4pkbp/p4np1/2P5/1PNq4/2N2P2/P2B2PP/2RR2K1 w - - 3 25","line":["d2e3","d4c4","d1d8"],"prompts":["Coupe la ligne de l’échec avec le fou de d2 en e3.","Prends la tour en d8 avec la tour de d1."],"goal":"Un fou peut couper la trajectoire de l’attaquant. Cherche ce qu’il menace au passage."},
  {"ref":"Lichess · Interposition du fou","fen":"8/2Qn2k1/1p2p2p/pN1pPp1P/Pb1P1P2/4q1B1/1P6/6K1 w - - 12 49","line":["g3f2","e3f4","c7d7"],"prompts":["Coupe la ligne de l’échec avec le fou de g3 en f2.","Prends le cavalier en d7 avec la dame de c7 en donnant échec."],"goal":"Un fou peut couper la trajectoire de l’attaquant. Cherche ce qu’il menace au passage."}
],
"defense-tour": [
  {"ref":"Lichess · Interposition de la tour","fen":"5r1k/6bp/2p1Q1p1/2Bp4/8/P5P1/1q4KP/4R3 w - - 4 31","line":["e1e2","b2b7","c5f8"],"prompts":["Coupe la ligne de l’échec avec la tour de e1 en e2.","Prends la tour en f8 avec le fou de c5."],"goal":"La tour bloque la ligne et propose un échange. L’adversaire peut aussi retirer sa dame."},
  {"ref":"Lichess · Interposition de la tour","fen":"r2q2r1/p1p1bk1Q/1pP5/1B1p1p2/6b1/2N5/PPP2PPP/R4RK1 b - - 0 17","line":["g8g7","h7h6","e7g5"],"prompts":["Coupe la ligne de l’échec avec la tour de g8 en g7.","Poursuis avec le fou de e7 en g5."],"goal":"La tour bloque la ligne et propose un échange. L’adversaire peut aussi retirer sa dame."},
  {"ref":"Lichess · Interposition de la tour","fen":"2bb3r/5pk1/2rN4/p1p1P1q1/PpPp1Q2/1P1P4/4R2N/3B2K1 w - - 7 42","line":["e2g2","c6d6","e5d6"],"prompts":["Coupe la ligne de l’échec avec la tour de e2 en g2.","Prends la tour en d6 avec le pion de e5."],"goal":"La tour bloque la ligne et propose un échange. L’adversaire peut aussi retirer sa dame."}
],
"defense-cavalier": [
  {"ref":"Lichess · Défense de cavalier","fen":"5R2/6r1/3R2kp/2p3p1/2P1n1P1/4PN2/1r3P1K/8 b - - 0 50","line":["e4d6","f3e5","g6h7"],"prompts":["Prends la tour en d6 avec le cavalier de e4.","Poursuis avec le roi de g6 en h7."],"goal":"Le cavalier élimine l’attaquant. Une fois la menace écartée, cherche les autres prises et échecs."},
  {"ref":"Lichess · Défense de cavalier","fen":"r1bq1rk1/ppppbppB/5n2/6B1/2Pn4/2N5/PP3PPP/R2QK1NR b KQ - 0 8","line":["f6h7","g5e7","d8e7"],"prompts":["Prends le fou en h7 avec le cavalier de f6.","Prends le fou en e7 avec la dame de d8 en donnant échec."],"goal":"Le cavalier élimine l’attaquant. Une fois la menace écartée, cherche les autres prises et échecs."},
  {"ref":"Lichess · Défense de cavalier","fen":"3q1rk1/2r2p1p/1n4p1/2p5/4N3/BP1Q4/P4bPP/2R2RK1 w - - 0 23","line":["e4f2","d8d3","f2d3"],"prompts":["Prends le fou en f2 avec le cavalier de e4.","Prends la dame en d3 avec le cavalier de f2."],"goal":"Le cavalier élimine l’attaquant. Une fois la menace écartée, cherche les autres prises et échecs."}
],
"v5-contre-echec": [
  {"ref":"Lichess · Contre-échec","fen":"6k1/pp1b3p/2p5/3p3N/3Pp1q1/4P3/PP2Q2P/6K1 w - - 0 28","line":["e2g4","d7g4","h5f6"],"prompts":["Prends la dame en g4 avec la dame de e2 en donnant échec.","Donne échec avec le cavalier de h5 en f6."],"goal":"Le premier coup protège le roi tout en donnant échec. Il faut encore calculer la riposte."},
  {"ref":"Lichess · Contre-échec","fen":"r2kr3/p2qBQRp/1pnp4/3p4/8/P1N5/1PP2P1P/R3K3 b Q - 0 19","line":["e8e7","f7e7","c6e7"],"prompts":["Prends le fou en e7 avec la tour de e8 en donnant échec.","Prends la dame en e7 avec le cavalier de c6."],"goal":"Le premier coup protège le roi tout en donnant échec. Il faut encore calculer la riposte."},
  {"ref":"Lichess · Contre-échec","fen":"4rk2/3b2p1/7p/p5q1/2pN4/5Q1P/PP3PP1/1K2R3 b - - 7 27","line":["d7f5","f3f5","g5f5"],"prompts":["Donne échec avec le fou de d7 en f5.","Prends la dame en f5 avec la dame de g5 en donnant échec."],"goal":"Le premier coup protège le roi tout en donnant échec. Il faut encore calculer la riposte."}
],
"defendre-piece": [
  {"ref":"Défense Philidor","fen":"rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2","line":["d7d6","d2d4","b8d7"],"prompts":["Défends le pion e5 avec un pion.","Ajoute le cavalier de la dame comme défenseur de e5."],"goal":"Le pion d6 soutient e5 en diagonale. Le cavalier d7 peut aussi y reprendre."},
  {"ref":"Espagnole · défense de e5","fen":"rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2","line":["b8c6","f1b5","a7a6"],"prompts":["Développe ton cavalier dame pour soutenir le pion attaqué.","Avec le pion de la colonne a, demande au fou de choisir entre échange et retraite."],"goal":"Le pion a6 attaque le fou b5. Le cavalier c6 reste en place pour défendre e5 jusqu’à la décision du fou.","notes":["Le cavalier c6 défend e5. Contrairement à un simple coup de pion, sa sortie active aussi une pièce.","Le fou b5 attaque maintenant le défenseur de e5. Le pion d7 se trouve encore entre le cavalier et le roi.","Le pion a6 attaque le fou b5. Le cavalier c6 reste en place pour défendre e5 jusqu’à la décision du fou."]},
  {"ref":"Italienne · centre classique","fen":"r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4","line":["c2c3","g8f6","d2d4"],"prompts":["Prépare un grand centre avec le pion qui se trouve à gauche du pion d.","Pousse le pion de la dame de deux cases en attaquant le fou c5."],"goal":"Depuis d4, le pion attaque c5 et e5. Si les Noirs prennent en d4, le pion c3 peut reprendre.","notes":["En c3, le pion soutient d4. En contrepartie, le cavalier b1 perd provisoirement sa case naturelle.","Le cavalier attaque e4. Les Blancs peuvent créer une menace au centre à leur tour.","Depuis d4, le pion attaque c5 et e5. Si les Noirs prennent en d4, le pion c3 peut reprendre."]}
],
"sauver-dame": [
  {"ref":"Scandinave · dame en a5","fen":"rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 3","line":["d5a5","d2d4","g8f6"],"prompts":["Sauve la dame sur la cinquième rangée en visant le roi blanc derrière le cavalier c3.","Développe le cavalier de l’aile roi qui contrôle d5."],"goal":"Le cavalier f6 contrôle d5. La dame conserve sa pression sur la diagonale a5–e1.","notes":["La dame va de d5 à a5 par c5 et b5. Elle regarde maintenant c3 par b4.","Après d4, le pion a quitté d2. Le cavalier c3 s’interpose désormais seul entre la dame a5 et le roi e1.","Le cavalier f6 contrôle d5. La dame conserve sa pression sur la diagonale a5–e1."]},
  {"ref":"Scandinave · retrait de la dame","fen":"rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 3","line":["d5d6","d2d4","g8f6"],"prompts":["Garde la dame sur la colonne d en la reculant d’une seule case.","Développe le cavalier g8 vers le centre."],"goal":"La dame se déplace en ligne droite. Elle reste proche du centre sans être attaquée par le cavalier c3."},
  {"ref":"Scandinave · dame en d8","fen":"rnb1kb1r/ppp1pppp/5n2/3q4/3P4/2N5/PPP2PPP/R1BQKBNR b KQkq - 2 4","line":["d5d8","g1f3","c8g4"],"prompts":["Reviens sur la case de départ de la dame.","Cloue le cavalier f3 avec le fou de c8."],"goal":"La dame se met à l’abri et le fou développe une menace sur la dame blanche."}
],
"fourchette": [
  {"ref":"Tal – Donner, 1973","fen":"r1b1kb1r/pp3ppp/1q3n2/1N1P4/1n3Q2/2N5/PP2PPPP/R3KB1R w KQkq - 1 11","line":["b5c7","e8d7","c7a8"],"prompts":["Donne échec en attaquant aussi la tour a8 avec le cavalier b5.","Récolte la seconde cible de la fourchette."],"goal":"Le cavalier prend la tour a8. Il faudra ensuite lui chercher une sortie depuis le coin.","notes":["Le saut en c7 attaque e8 et a8. Aucune pièce ne peut s’interposer sur le trajet d’un cavalier.","Le roi quitte e8 pour d7. La tour a8 reste attaquée.","Le cavalier prend la tour a8. Il faudra ensuite lui chercher une sortie depuis le coin."]},
  {"ref":"Lichess · Fourchette de cavalier","fen":"8/p4k1p/2R5/1nb5/1p3P2/5KP1/PP5P/8 b - - 0 34","line":["b5d4","f3e4","d4c6"],"prompts":["Avec le cavalier de b5, attaque deux cibles dont la tour en c6.","Prends la tour en c6 avec le cavalier de d4."],"goal":"Le roi doit être protégé immédiatement. Repère la seconde cible accessible au cavalier."},
  {"ref":"Lichess · Fourchette de cavalier","fen":"1r1q3k/1Pp4p/B2p1p2/1P1Pn3/4P3/8/P1R2Q2/2K5 b - - 0 40","line":["e5d3","c1d1","d3f2"],"prompts":["Avec le cavalier de e5, attaque deux cibles dont la dame en f2.","Prends la dame en f2 avec le cavalier de d3 en donnant échec."],"goal":"Le roi doit être protégé immédiatement. Repère la seconde cible accessible au cavalier."}
],
"fork-pion": [
  {"ref":"Heimann – Wolff, 2017 · Fourchette de pion","fen":"rnbqr1k1/pp3ppp/5n2/2p5/2PpPR1N/1P1P2P1/PB4BP/R2Q2K1 b - - 0 15","line":["g7g5","f4f5","g5h4"],"prompts":["Avec le pion de g7, attaque deux cibles dont le cavalier en h4.","Prends le cavalier en h4 avec le pion de g5."],"goal":"Les deux diagonales avant du pion touchent deux cibles. Regarde laquelle est restée en prise."},
  {"ref":"Lichess · Fourchette de pion","fen":"8/pp5p/2p5/5kpr/3p3P/5PP1/PPP2K2/4R3 w - - 2 28","line":["g3g4","f5f6","g4h5"],"prompts":["Avec le pion de g3, attaque deux cibles dont la tour en h5.","Prends la tour en h5 avec le pion de g4."],"goal":"Les deux diagonales avant du pion touchent deux cibles. Regarde laquelle est restée en prise."},
  {"ref":"Lichess · Fourchette de pion","fen":"r2q1rk1/pb1nbppp/1p1p1n2/2pPp1B1/2P5/P1NQPN2/1P2BPPP/R4RK1 b - - 3 11","line":["e5e4","d3d2","e4f3"],"prompts":["Avec le pion de e5, attaque deux cibles dont le cavalier en f3.","Prends le cavalier en f3 avec le pion de e4."],"goal":"Les deux diagonales avant du pion touchent deux cibles. Regarde laquelle est restée en prise."}
],
"fork-fou": [
  {"ref":"Lichess · Fourchette de fou","fen":"8/R2nk1b1/4b1pp/8/8/5PP1/PP4P1/4R1K1 b - - 0 33","line":["g7d4","g1h2","d4a7"],"prompts":["Avec le fou de g7, attaque deux cibles dont la tour en a7.","Prends la tour en a7 avec le fou de d4."],"goal":"Depuis le croisement des diagonales, le fou donne échec et attaque une autre pièce."},
  {"ref":"Lichess · Fourchette de fou","fen":"r1b1k2r/p5p1/1pn1p2p/1Bp5/8/B1P2P2/P4P1P/3R2K1 w kq - 0 19","line":["b5c6","e8e7","c6a8"],"prompts":["Avec le fou de b5, attaque deux cibles dont la tour en a8.","Prends la tour en a8 avec le fou de c6."],"goal":"Depuis le croisement des diagonales, le fou donne échec et attaque une autre pièce."},
  {"ref":"Lichess · Fourchette de fou","fen":"r6r/pp3p1p/2kb4/2p3N1/4P3/8/PP3PPP/2KR3R b - - 0 17","line":["d6f4","c1c2","f4g5"],"prompts":["Avec le fou de d6, attaque deux cibles dont le cavalier en g5.","Prends le cavalier en g5 avec le fou de f4."],"goal":"Depuis le croisement des diagonales, le fou donne échec et attaque une autre pièce."}
],
"fork-tour": [
  {"ref":"Lichess · Double attaque de tour","fen":"1k1n4/3P4/p7/1p2P1R1/2p5/P1r3P1/8/1B4K1 b - - 0 47","line":["c3c1","g1f2","c1b1"],"prompts":["Avec la tour de c3, attaque deux cibles dont le fou en b1.","Prends le fou en b1 avec la tour de c1."],"goal":"La tour utilise la rangée et la colonne. Repère la cible qui reste après l’échec."},
  {"ref":"Lichess · Double attaque de tour","fen":"3n4/1p2kr2/p1p4p/4p3/4B1KP/2P5/PP4P1/3R4 b - - 1 31","line":["f7f4","g4h5","f4e4"],"prompts":["Avec la tour de f7, attaque deux cibles dont le fou en e4.","Prends le fou en e4 avec la tour de f4."],"goal":"La tour utilise la rangée et la colonne. Repère la cible qui reste après l’échec."},
  {"ref":"Lichess · Double attaque de tour","fen":"8/pb2kp2/1p5p/1B3Pp1/P5r1/8/3R2P1/6K1 w - - 0 33","line":["d2d7","e7f6","d7b7"],"prompts":["Avec la tour de d2, attaque deux cibles dont le fou en b7.","Prends le fou en b7 avec la tour de d7."],"goal":"La tour utilise la rangée et la colonne. Repère la cible qui reste après l’échec."}
],
"double-attaque": [
  {"ref":"Vasiukov – Alburt, 1972 · Deux menaces de dame","fen":"3rr1k1/2p2pbp/bpnq2p1/p2np1N1/P7/2PP1QP1/1P3PBP/R1B1R1K1 w - - 0 16","line":["f3f7","g8h8","f7e8"],"prompts":["Avec la dame de f3, attaque deux cibles dont la tour en e8.","Prends la tour en e8 avec la dame de f7 en donnant échec."],"goal":"L’échec impose une réponse. Cherche ensuite la pièce qui reste sur une ligne de la dame."},
  {"ref":"Lichess · Deux menaces de dame","fen":"5r2/6kp/p5p1/1p3p2/3p1q2/1B3P2/P1P1Q1PP/6K1 w - - 0 32","line":["e2e7","g7h6","e7f8"],"prompts":["Avec la dame de e2, attaque deux cibles dont la tour en f8.","Prends la tour en f8 avec la dame de e7 en donnant échec."],"goal":"L’échec impose une réponse. Cherche ensuite la pièce qui reste sur une ligne de la dame."},
  {"ref":"Lichess · Deux menaces de dame","fen":"6k1/3r1p1p/1Q2p1p1/p3r3/8/1P5P/P4PPK/8 w - - 0 35","line":["b6b8","g8g7","b8e5"],"prompts":["Avec la dame de b6, attaque deux cibles dont la tour en e5.","Prends la tour en e5 avec la dame de b8 en donnant échec."],"goal":"L’échec impose une réponse. Cherche ensuite la pièce qui reste sur une ligne de la dame."}
],
"fork-cavalier-b": [
  {"ref":"Lichess · Roi et seconde cible","fen":"1r1q3k/1Pp4p/B2p1p2/1P1Pn3/4P3/8/P1R2Q2/2K5 b - - 0 40","line":["e5d3","c1d1","d3f2"],"prompts":["Avec le cavalier de e5, attaque deux cibles dont la dame en f2.","Prends la dame en f2 avec le cavalier de d3 en donnant échec."],"goal":"L’échec gagne un temps sur la seconde cible. Vérifie aussi si le cavalier pourra être repris."},
  {"ref":"Lichess · Roi et seconde cible","fen":"3k4/ppp3p1/5n2/1PPP4/P2P4/1B2Q1Pp/3N1K1P/2q5 b - - 14 36","line":["f6g4","f2e2","g4e3"],"prompts":["Avec le cavalier de f6, attaque deux cibles dont la dame en e3.","Prends la dame en e3 avec le cavalier de g4."],"goal":"L’échec gagne un temps sur la seconde cible. Vérifie aussi si le cavalier pourra être repris."},
  {"ref":"Lichess · Roi et seconde cible","fen":"r7/3k1pp1/4p1p1/8/2N5/PPP4P/4KPP1/8 w - - 1 34","line":["c4b6","d7c7","b6a8"],"prompts":["Avec le cavalier de c4, attaque deux cibles dont la tour en a8.","Prends la tour en a8 avec le cavalier de b6 en donnant échec."],"goal":"L’échec gagne un temps sur la seconde cible. Vérifie aussi si le cavalier pourra être repris."}
],
"clouage": [
  {"ref":"Défense française · Winawer","fen":"rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR b KQkq - 1 3","line":["f8b4","e4e5","c7c5"],"prompts":["Cloue le cavalier c3 sur le roi avec ton fou.","Attaque la base de la chaîne avec le pion c."],"goal":"Le cavalier ne peut pas reprendre en d5 en exposant son roi. Le pion d4 reste sous pression."},
  {"ref":"Gambit de Budapest · le cavalier cloué","fen":"r1bqk2r/pppp1ppp/2n5/4P3/1bP2Bn1/5N2/PP2PPPP/RN1QKB1R w KQkq - 5 6","line":["b1d2","d8e7","e2e3"],"prompts":["Réponds à l’échec en interposant le cavalier b1.","Ouvre la diagonale du fou f1 pour préparer le roque, en avançant le pion e d’une case."],"goal":"Le pion e3 permet au fou de sortir et protège f4. Roquer après la sortie du fou retirera le roi de la diagonale dangereuse.","notes":["En d2, le cavalier s’interpose entre le fou b4 et le roi e1. Il ne peut plus sauter sans exposer son roi.","La dame e7 ajoute une pression sur le pion e5. Le cavalier d2 reste cloué.","Le pion e3 permet au fou de sortir et protège f4. Roquer après la sortie du fou retirera le roi de la diagonale dangereuse."]},
  {"ref":"Défense des quatre cavaliers · clouage","fen":"r1bqkb1r/ppp2ppp/2np1n2/1B2p3/4P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5","line":["d2d4","e5d4","f3d4"],"prompts":["Ouvre le centre par d4 pour que le fou cloue le cavalier c6 sur le roi.","Reprends avec le cavalier du roi."],"goal":"Le départ du pion d7 a libéré la diagonale b5–e8. Le cavalier c6 ne peut pas prendre en d4."}
],
"clouage-tour": [
  {"ref":"Partie russe · clouage du cavalier","fen":"r1bqk2r/ppp1bppp/2n5/3p4/3Pn3/3B1N2/PPP2PPP/RNBQ1RK1 w kq - 4 8","line":["f1e1","f7f5","c2c4"],"prompts":["Cloue le cavalier e4 avec la tour du roque.","Attaque son soutien d5 avec un pion latéral."],"goal":"Le cavalier reste devant le roi noir. Le pion c4 met en cause la solidité de son appui."},
  {"ref":"Partie écossaise · clouage du pion","fen":"r1b1kb1r/p1ppqppp/2p2n2/4P3/8/8/PPP2PPP/RNBQKB1R w KQkq - 1 7","line":["d1e2","f6d5","c2c4"],"prompts":["Place ta dame sous le pion e5 pour qu’il puisse avancer sans exposer son roi.","Chasse le cavalier d5 avec ton pion c."],"goal":"Le vis-à-vis entre dame et roi interdit de déplacer le pion tant que le roi serait mis en échec."},
  {"ref":"Colonne e · échange central","fen":"rnbq1rk1/ppp2ppp/3b1n2/3p4/3P4/3B1N2/PPP2PPP/RNBQ1RK1 w - - 6 7","line":["f1e1","f8e8","e1e8"],"prompts":["Occupe la colonne libérée par les pions e.","Après la contestation, échange les tours avec échec."],"goal":"Les deux tours ont emprunté la même colonne. La reprise adverse comptera dans le bilan."}
],
"clouage-relatif": [
  {"ref":"Gambit dame refusé · clouage","fen":"rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4","line":["c1g5","f8e7","e2e3"],"prompts":["Sors le fou c1 en visant la dame derrière le cavalier f6.","Soutiens le centre et libère le fou f1 en avançant un pion d’une case."],"goal":"Le pion e3 soutient d4. Sortir le fou de c1 avant e3 évite de l’enfermer derrière la chaîne.","notes":["Depuis g5, le fou regarde d8 par f6 et e7. Le cavalier masque sa dame.","Le fou noir se place en e7 pour rendre au cavalier sa mobilité.","Le pion e3 soutient d4. Sortir le fou de c1 avant e3 évite de l’enfermer derrière la chaîne."]},
  {"ref":"Défense Philidor · clouage de la dame","fen":"rnbqkbnr/ppp2ppp/3p4/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq d3 0 3","line":["c8g4","d4e5","g4f3"],"prompts":["Cloue le cavalier f3 sur la dame d1 avec le fou de c8.","Avant toute reprise en e5, échange le fou contre le cavalier cloué."],"goal":"Le cavalier pouvait légalement partir. La menace visait la dame derrière lui."},
  {"ref":"Gambit dame · clouage relatif","fen":"rnbq1rk1/ppp1bppp/4pn2/3p2B1/2PP4/2N1PN2/PP3PPP/R2QKB1R b KQ - 2 6","line":["h7h6","g5h4","b7b6"],"prompts":["Demande au fou de se décider avec le pion h.","Prépare la sortie du fou de la dame en b7 avec le pion b."],"goal":"Le fou e7 coupe la diagonale vers d8. Le cavalier f6 n’est plus le seul écran."}
],
"enfilade": [
  {"ref":"Lichess · Enfilade","fen":"8/4p1bk/3pP2p/p2P1Pp1/PrP3P1/3K3R/1p6/1R6 b - - 3 46","line":["b4b3","d3e2","b3h3"],"prompts":["Donne échec avec la tour de b4 en b3.","Prends la tour en h3 avec la tour de b3."],"goal":"La fuite du roi libère la ligne qui mène à la pièce placée derrière lui."},
  {"ref":"Lichess · Enfilade","fen":"5rk1/4Rp1p/8/R2p1B2/1PbP2P1/4K3/7r/8 b - - 1 38","line":["h2e2","e3f4","e2e7"],"prompts":["Donne échec avec la tour de h2 en e2.","Prends la tour en e7 avec la tour de e2."],"goal":"La fuite du roi libère la ligne qui mène à la pièce placée derrière lui."},
  {"ref":"Lichess · Enfilade","fen":"8/1p1r1k2/p3p3/3pPp1R/bP1P1P1P/P1B2KP1/8/8 b - - 0 48","line":["a4d1","f3e3","d1h5"],"prompts":["Donne échec avec le fou de a4 en d1.","Prends la tour en h5 avec le fou de d1."],"goal":"La fuite du roi libère la ligne qui mène à la pièce placée derrière lui."}
],
"decouverte": [
  {"ref":"Lichess · Échec à la découverte","fen":"rn1q1rk1/p4p2/2pbp2p/3p4/1p1PbP2/4P1B1/PPPQB2P/2KR2R1 w - - 0 16","line":["g3h4","g8h8","h4d8"],"prompts":["Déplace le fou de g3 en h4 pour démasquer l’échec.","Prends la dame en d8 avec le fou de h4."],"goal":"La pièce qui se déplace libère la ligne de la tour et prépare sa propre prise."},
  {"ref":"Lichess · Échec à la découverte","fen":"3r3r/1p1k1Bpp/p1n5/8/8/8/PP1K1PPP/R6R b - - 0 17","line":["d7e7","d2c3","e7f7"],"prompts":["Déplace le roi de d7 en e7 pour démasquer l’échec.","Prends le fou en f7 avec le roi de e7."],"goal":"La pièce qui se déplace libère la ligne de la tour et prépare sa propre prise."},
  {"ref":"Fourchette royale · calcul de la reprise","fen":"r6r/pbp1pkb1/1pq3pp/8/3P2n1/2P2N2/PPQ3PP/R1B2RK1 w - - 0 18","line":["f3e5","f7g8","e5c6"],"prompts":["Trouve la fourchette de cavalier entre le roi et la dame.","Échange ton cavalier contre la dame."],"goal":"Le fou b7 peut reprendre en c6. Même si le cavalier disparaît, l’échange d’un cavalier contre une dame reste favorable.","notes":["Le cavalier e5 donne échec au roi f7 et vise la dame c6. Depuis e5, il attaque aussi le cavalier g4.","Le roi noir se réfugie en g8. Avant de prendre la dame, repère qui pourra reprendre ton cavalier.","Le fou b7 peut reprendre en c6. Même si le cavalier disparaît, l’échange d’un cavalier contre une dame reste favorable."]}
],
"attaque-decouverte": [
  {"ref":"Échec à la découverte · colonne e","fen":"8/1r1Pk3/1p2Bnp1/8/1p5p/8/P4K2/4R3 w - - 0 43","line":["e6d5","e7d7","d5b7"],"prompts":["Écarte le fou e6 de la colonne de ta tour en attaquant la tour b7.","Prends la tour que le fou a visée au premier coup."],"goal":"En b7, le fou a gagné la tour. L’échec de la tour blanche a fourni le temps nécessaire à cette seconde attaque.","notes":["Le fou d5 attaque b7. C’est pourtant la tour e1, désormais dégagée, qui met le roi e7 en échec.","Le roi capture le pion d7 pour sortir de la colonne e. La tour b7 est toujours attaquée.","En b7, le fou a gagné la tour. L’échec de la tour blanche a fourni le temps nécessaire à cette seconde attaque."]},
  {"ref":"Lichess · Ligne libérée","fen":"rn1q1rk1/p4p2/2pbp2p/3p4/1p1PbP2/4P1B1/PPPQB2P/2KR2R1 w - - 0 16","line":["g3h4","g8h8","h4d8"],"prompts":["Déplace le fou de g3 en h4 pour démasquer l’échec.","Prends la dame en d8 avec le fou de h4."],"goal":"Observe la pièce restée en arrière. C’est elle qui donne échec grâce au départ de la première."},
  {"ref":"Lichess · Ligne libérée","fen":"2k3r1/6q1/1p2p1r1/5p2/bb1PpP2/2N1P3/2R3B1/4BQK1 w - - 0 33","line":["c3a4","c8b7","e1b4"],"prompts":["Déplace le cavalier de c3 en a4 pour démasquer l’échec.","Prends le fou en b4 avec le fou de e1."],"goal":"Observe la pièce restée en arrière. C’est elle qui donne échec grâce au départ de la première."}
],
"double-echecs": [
  {"ref":"Fourchette royale · calcul de la reprise","fen":"r6r/pbp1pkb1/1pq3pp/8/3P2n1/2P2N2/PPQ3PP/R1B2RK1 w - - 0 18","line":["f3e5","f7g8","e5c6"],"prompts":["Trouve la fourchette de cavalier entre le roi et la dame.","Échange ton cavalier contre la dame."],"goal":"Le fou b7 peut reprendre en c6. Même si le cavalier disparaît, l’échange d’un cavalier contre une dame reste favorable.","notes":["Le cavalier e5 donne échec au roi f7 et vise la dame c6. Depuis e5, il attaque aussi le cavalier g4.","Le roi noir se réfugie en g8. Avant de prendre la dame, repère qui pourra reprendre ton cavalier.","Le fou b7 peut reprendre en c6. Même si le cavalier disparaît, l’échange d’un cavalier contre une dame reste favorable."]},
  {"ref":"Lichess · Double échec","fen":"5rk1/p1p3p1/1R4Q1/2q1p2p/P4p1b/2PP1P2/2PB1nPN/5RK1 b - - 3 27","line":["f2h3","g1h1","c5g1"],"prompts":["Déplace le cavalier de f2 en h3 pour démasquer l’échec.","Donne échec avec la dame de c5 en g1."],"goal":"Deux pièces attaquent le roi. Seul un déplacement du roi peut répondre aux deux échecs à la fois."},
  {"ref":"Lichess · Double échec","fen":"4r1k1/4bpp1/7p/1p6/5B2/PR3P2/2PR2PP/4K3 b - - 0 31","line":["e7h4","e1d1","e8e1"],"prompts":["Déplace le fou de e7 en h4 pour démasquer l’échec.","À toi de mater en un coup."],"goal":"Deux pièces attaquent le roi. Seul un déplacement du roi peut répondre aux deux échecs à la fois."}
],
"couloir": [
  {"ref":"Lichess · Mat du couloir","fen":"1r4k1/5p2/6pp/p1BbR3/p1pP4/2P5/P4PPP/6K1 b - - 3 31","line":["b8b1","e5e1","b1e1"],"prompts":["Donne échec avec la tour de b8 en b1.","À toi de mater en un coup."],"goal":"Les pièces du défenseur enferment le roi. La tour écarte le dernier obstacle sur la rangée."},
  {"ref":"Lichess · Mat du couloir","fen":"3r3k/2R1R2p/5pp1/p7/5N2/8/1r5P/6K1 b - - 13 44","line":["d8d1","e7e1","d1e1"],"prompts":["Donne échec avec la tour de d8 en d1.","À toi de mater en un coup."],"goal":"Les pièces du défenseur enferment le roi. La tour écarte le dernier obstacle sur la rangée."},
  {"ref":"Lichess · Mat du couloir","fen":"r5k1/2P5/4pR1p/2p1p3/4P3/2P5/6PP/7K b - - 1 31","line":["a8a1","f6f1","a1f1"],"prompts":["Donne échec avec la tour de a8 en a1.","À toi de mater en un coup."],"goal":"Les pièces du défenseur enferment le roi. La tour écarte le dernier obstacle sur la rangée."}
],
"mat-tour-ligne": [
  {"ref":"Lichess · Dernière rangée","fen":"1r4k1/1r3p2/bq4p1/4B1Pn/2pPP1N1/P4P2/P2Q4/KR5R b - - 0 28","line":["b6b1","h1b1","b7b1"],"prompts":["Prends la tour en b1 avec la dame de b6 en donnant échec.","À toi de mater en un coup."],"goal":"Attire ou élimine la pièce qui empêche la tour de mater sur la dernière rangée."},
  {"ref":"Lichess · Dernière rangée","fen":"2r4k/4Q1pp/pr1B4/5p2/3p4/1P5P/P2q1PP1/4R1K1 w - - 7 38","line":["e7e8","c8e8","e1e8"],"prompts":["Donne échec avec la dame de e7 en e8.","À toi de mater en un coup."],"goal":"Attire ou élimine la pièce qui empêche la tour de mater sur la dernière rangée."},
  {"ref":"Lichess · Dernière rangée","fen":"2r3k1/p4ppp/4p3/1qRpP3/1P3P2/P7/6PP/6K1 w - - 0 25","line":["c5c8","b5e8","c8e8"],"prompts":["Prends la tour en c8 avec la tour de c5 en donnant échec.","À toi de mater en un coup."],"goal":"Attire ou élimine la pièce qui empêche la tour de mater sur la dernière rangée."}
],
"mat-tour-protegee": [
  {"fen":"k7/8/8/1K6/8/8/8/5R2 w - - 0 1","line":["b5b6","a8b8","f1f8"],"prompts":["Place le roi sur b6 pour contrôler les cases de fuite.","Utilise la tour pour mater sur la dernière rangée."],"goal":"Le roi contrôle les sorties et la tour réalise le mat."},
  {"fen":"k7/8/8/1K6/8/8/8/6R1 w - - 0 1","line":["b5b6","a8b8","g1g8"],"prompts":["Place le roi pour contrôler les cases de fuite.","Mate avec la tour sur la dernière rangée."],"goal":"La tour et le roi coordonnent leurs contrôles."},
  {"fen":"5r2/8/8/8/1k6/8/8/K7 b - - 0 1","line":["b4b3","a1b1","f8f1"],"prompts":["Place le roi sur b3 pour contrôler les cases de fuite.","Utilise la tour pour mater sur la dernière rangée."],"goal":"Le roi contrôle les sorties et la tour réalise le mat."}
],
"mat-escaliers": [
  {"fen":"7k/8/R7/8/8/8/8/1R5K w - - 0 1","line":["a6a7","h8g8","b1b8"],"prompts":["Avance la première tour sur l’avant-dernière rangée.","Donne mat avec la deuxième tour sur la dernière rangée."],"goal":"Les deux tours travaillent sur des rangées voisines."},
  {"fen":"k7/8/7R/8/8/8/8/K5R1 w - - 0 1","line":["h6h7","a8b8","g1g8"],"prompts":["Avance la première tour sur l’avant-dernière rangée.","Donne mat avec la deuxième tour sur la dernière rangée."],"goal":"Les deux tours travaillent sur des rangées voisines."},
  {"fen":"1r5k/8/8/8/8/r7/8/7K b - - 0 1","line":["a3a2","h1g1","b8b1"],"prompts":["Avance la première tour sur l’avant-dernière rangée.","Donne mat avec la deuxième tour sur la dernière rangée."],"goal":"Les deux tours travaillent sur des rangées voisines."}
],
"mat-dame-face": [
  {"fen":"7k/8/3Q1K2/8/8/8/8/8 w - - 0 1","line":["d6e7","h8g8","e7g7"],"prompts":["Place la dame sur l’avant-dernière rangée sans faire pat.","Donne mat en plaçant la dame sous la protection de ton roi."],"goal":"La dame est soutenue par le roi allié."},
  {"fen":"7k/8/4QK2/8/8/8/8/8 w - - 0 1","line":["e6e7","h8g8","e7g7"],"prompts":["Place la dame sur l’avant-dernière rangée en laissant une fuite au roi.","Donne mat avec la dame protégée par le roi."],"goal":"Sans échec, il faut préserver un coup légal pour éviter le pat."},
  {"fen":"8/8/8/8/8/3q1k2/8/7K b - - 0 1","line":["d3e2","h1g1","e2g2"],"prompts":["Place la dame sur l’avant-dernière rangée sans faire pat.","Donne mat en plaçant la dame sous la protection de ton roi."],"goal":"La dame est soutenue par le roi allié."}
],
"mat-promotion": [
  {"fen":"7k/p7/5PK1/8/8/8/8/8 w - - 0 1","line":["f6f7","a7a6","f7f8q"],"prompts":["Avance le pion sur l’avant-dernière rangée en laissant un coup de pion à l’adversaire.","Choisis une promotion qui donne mat. Toute promotion qui mate est acceptée."],"goal":"Le roi soutient le mat par promotion."},
  {"fen":"7k/p7/5PK1/8/8/8/8/8 w - - 0 1","line":["f6f7","a7a5","f7f8r"],"prompts":["Avance le pion sur l’avant-dernière rangée.","Choisis une promotion qui donne mat. Toute promotion qui mate est acceptée."],"goal":"Une promotion en tour peut également donner mat."},
  {"fen":"8/8/8/8/8/5pk1/P7/7K b - - 0 1","line":["f3f2","a2a3","f2f1q"],"prompts":["Avance le pion sur l’avant-dernière rangée en laissant un coup de pion à l’adversaire.","Choisis une promotion qui donne mat. Toute promotion qui mate est acceptée."],"goal":"Le roi soutient le mat par promotion."}
],
"developper-fou": [
  {"fen":"r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3","line":["f1c4","f8c5","e1g1"],"prompts":["Place ton fou sur la diagonale de f7.","Utilise les cases libérées pour roquer côté roi."],"goal":"Le fou en c4 attaque f7 et son départ a permis le roque."},
  {"fen":"rnbqkb1r/ppp1pppp/5n2/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 2 3","line":["c1f4","e7e6","e2e3"],"prompts":["Sors le fou c1 sur la colonne f.","Soutiens d4 avec le pion e."],"goal":"Le fou est développé avant que le pion e3 ne coupe son trajet."},
  {"fen":"r1bqkbnr/1ppp1ppp/p1n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 1 4","line":["f8c5","c2c3","g8f6"],"prompts":["Sors le fou sur la diagonale de f2.","Développe le cavalier qui attaque e4."],"goal":"Tes deux pièces actives surveillent f2 et e4."}
],
"open-cavalier-proteger": [
  {"fen":"rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2","line":["b1c3","d7d6","d2d4"],"prompts":["Protège e4 en sortant le cavalier de la dame.","Profite du soutien de e4 pour occuper d4."],"goal":"Les deux pions centraux avancés sont appuyés par des pièces."},
  {"fen":"rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2","line":["b1c3","d7d5","e4d5","f6d5","g1f3"],"prompts":["Développe le cavalier pour défendre e4.","Réponds à la contestation du centre par la capture.","Développe l’autre cavalier."],"goal":"Le développement prépare les échanges centraux."},
  {"fen":"rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2","line":["g8f6","c4d5","f6d5"],"prompts":["Développe le cavalier du roi en défendant d5.","Utilise ce cavalier pour reprendre au centre."],"goal":"Le développement a préparé la reprise."}
],
"open-tension-d4": [
  {"fen":"rnbqkb1r/pppp1ppp/5n2/4p3/2PP4/8/PP2PPPP/RNBQKBNR w KQkq e6 0 3","line":["d4e5","f6g4","g1f3"],"prompts":["Accepte le pion central avec le pion d.","Ajoute un défenseur au pion e5 en développant ton cavalier."],"goal":"Le pion a gagné de l’espace, mais le cavalier adverse l’attaque déjà."},
  {"fen":"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","line":["d2d4","d7d5","c2c4","e7e6","c4d5"],"prompts":["Place un pion au centre.","Mets le pion dame adverse sous pression.","Choisis l’échange avec le pion c."],"goal":"Un échange de pions change la structure et les colonnes accessibles."},
  {"fen":"rnbqkb1r/ppp2ppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR b KQkq - 3 4","line":["f8e7","e2e3","e8g8"],"prompts":["Libère le cavalier du clouage relatif sans toucher aux pions.","Garde la tension et mets ton roi à l’abri."],"goal":"Les pions en c4 et d5 peuvent encore s’échanger. Tu as utilisé ce temps pour roquer."}
],
"recapture": [
  {"fen":"r1bqk2r/pppp1ppp/2n2n2/2b5/2BpP3/2P2N2/PP3PPP/RNBQK2R w KQkq - 0 6","line":["c3d4","c5b4","c1d2"],"prompts":["Reprends avec le pion c.","Coupe la diagonale d’échec en développant ton fou."],"goal":"La reprise construit un centre de pions, mais elle permet un échec intermédiaire."},
  {"fen":"rnb1kbnr/pp2pppp/8/2pq4/8/2P5/PP1P1PPP/RNBQKBNR w KQkq - 0 4","line":["d2d4","c5d4","c3d4"],"prompts":["Avance ton pion d de deux cases.","Reconstitue un pion central avec le pion c."],"goal":"La reprise a libéré c3 pour ton cavalier."},
  {"fen":"rnbqkb1r/ppp2ppp/4pn2/3P4/3P4/2N5/PP2PPPP/R1BQKBNR b KQkq - 0 4","line":["e6d5","c1g5","f8e7"],"prompts":["Reprends au centre avec ton pion e.","Romps le clouage relatif de ton cavalier en sortant le fou."],"goal":"La reprise permet au fou du roi de se développer."}
],
"open-italienne": [
  {"fen":"r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4","line":["c2c3","g8f6","d2d4","e5d4","c3d4"],"prompts":["Prépare la poussée du pion dame avec le pion c.","Ouvre le centre avec le pion dame.","Reconstitue ton centre en reprenant avec le pion c."],"goal":"Le pion c prépare puis soutient l’ouverture du centre."},
  {"fen":"r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4","line":["c2c3","d7d6","d2d4","e5d4","c3d4"],"prompts":["Prépare d4 avec c3.","Conteste le centre avec ton pion dame.","Reprends avec le pion c."],"goal":"Le pion c soutient la reconstruction du centre."},
  {"fen":"r1bqk1nr/1ppp1ppp/p1n5/2b1p3/2B1P3/2P2N1P/PP1P1PP1/RNBQK2R b KQkq - 0 5","line":["g8f6","d2d4","e5d4","c3d4","c5b4"],"prompts":["Développe le cavalier en visant e4.","Accepte l’échange central avec ton pion e.","Profite du départ du pion c pour donner échec avec le fou."],"goal":"La reprise en d4 a libéré la diagonale b4–e1. Les Noirs gagnent un temps."}
],
"open-londres": [
  {"fen":"rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 1 2","line":["c1f4","d7d5","e2e3","c7c5","c2c3"],"prompts":["Sors le fou en f4 avant de fermer sa diagonale.","Ouvre le passage du fou f1 par un pas du pion e.","Réponds à la pression en d4 avec le pion c."],"goal":"Les pions c3 et e3 protègent d4. La case d2 reste accessible au cavalier."},
  {"fen":"rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq - 2 3","line":["e2e3","e7e6","g1f3","c7c5","c2c3"],"prompts":["Consolide d4 avec le pion e.","Sors le cavalier du roi en défendant d4.","Renforce d4 une dernière fois avec le pion c."],"goal":"L’ordre des coups permet de conserver le fou en dehors de la chaîne."},
  {"fen":"rnbqkb1r/ppp1pp1p/5np1/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R b KQkq - 1 4","line":["c7c5","c2c3","b8c6"],"prompts":["Conteste le centre blanc par une poussée du pion c.","Ajoute le cavalier de la dame à la pression sur d4."],"goal":"Face au Londres, le pion c5 et le cavalier c6 attaquent la chaîne."}
],
"chaine": [
  {"ref":"Défense française · consolider","fen":"rnbqkbnr/pp3ppp/4p3/2ppP3/3P4/8/PPP2PPP/RNBQKBNR w KQkq c6 0 4","line":["c2c3","b8c6","g1f3"],"prompts":["Ajoute une base à la chaîne qui se termine en e5.","Soutiens le pion d4 avec le cavalier du roi."],"goal":"c3 soutient d4, qui soutient e5. Le cavalier aide d4 à supporter la pression."},
  {"ref":"Caro-Kann · variante d’avance","fen":"rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6 0 3","line":["e4e5","c8f5","c2c3"],"prompts":["Avance le pion du roi pour l’appuyer sur d4.","Appuie la base d4 avec un pion de l’aile dame."],"goal":"La chaîne s’étend de c3 à e5. Le fou adverse est déjà sorti en f5."},
  {"ref":"Est-indienne · centre fermé","fen":"r1bq1rk1/ppp2pbp/2np1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 2 8","line":["d4d5","c6e7","f3e1"],"prompts":["Ferme le centre avec le pion qui sera soutenu par c4 et e4.","Libère le passage du pion f en repliant le cavalier en e1."],"goal":"Le pion d5 s’appuie sur deux voisins. Les projets des deux camps vont se déplacer vers les ailes."}
],
"rupture": [
  {"ref":"Française · pression sur la base","fen":"rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3","line":["c7c5","c2c3","b8c6"],"prompts":["Attaque la base de la chaîne d4–e5 avec le pion de la colonne c.","Ajoute une attaque de cavalier contre d4 en développant une pièce."],"goal":"Le cavalier c6 et le pion c5 visent d4. La dame peut aussi renforcer cette pression depuis b6.","notes":["Le pion d4 soutient e5. En l’attaquant par c5, les Noirs cherchent à fragiliser les deux pions à la fois.","Le pion c3 renforce d4. Les Blancs ont consolidé la chaîne par l’arrière.","Le cavalier c6 et le pion c5 visent d4. La dame peut aussi renforcer cette pression depuis b6."]},
  {"ref":"Française · seconde rupture","fen":"r1bqkbnr/pp3ppp/2n1p3/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R b KQkq - 2 5","line":["f7f6","f1b5","c8d7"],"prompts":["Conteste la tête de la chaîne blanche avec le pion f.","Interpose le fou de la dame sur la diagonale du clouage."],"goal":"Le levier f6 attaque e5. Le fou d7 libère le cavalier du clouage."},
  {"ref":"Gambit dame refusé · rupture libératrice","fen":"r1b2rk1/pp1nqppp/2p1p3/8/2BP4/2R1PN2/PP3PPP/3Q1RK1 b - - 0 12","line":["e6e5","d4e5","d7e5"],"prompts":["Fais avancer le pion e pour attaquer d4 et libérer le fou c8.","Reprends avec le cavalier qui gênait encore la sortie du fou c8."],"goal":"La reprise libère d7. Le fou c8 dispose de la diagonale jusqu’en h3, sous réserve des contrôles adverses.","notes":["De e6 à e5, le pion vise d4 et quitte la diagonale du fou c8. Le cavalier d7 protège la poussée.","Le pion d4 prend en e5. La case d4 se vide et le pion e noir a disparu.","La reprise libère d7. Le fou c8 dispose de la diagonale jusqu’en h3, sous réserve des contrôles adverses."]}
],
"strategy-attaque-base": [
  {"ref":"Caro-Kann · attaquer d4","fen":"rn1qkbnr/pp3ppp/2p1p3/3pPb2/3P4/5N2/PPP1BPPP/RNBQK2R b KQkq - 1 5","line":["c6c5","e1g1","b8c6"],"prompts":["Conteste la base de la chaîne avec le pion c.","Ajoute le cavalier de la dame à la pression sur d4."],"goal":"Le pion c5 et le cavalier c6 attaquent la même base. Le pion e5 dépend de sa stabilité."},
  {"ref":"Défense française · consolider","fen":"rnbqkbnr/pp3ppp/4p3/2ppP3/3P4/8/PPP2PPP/RNBQKBNR w KQkq c6 0 4","line":["c2c3","b8c6","g1f3"],"prompts":["Ajoute une base à la chaîne qui se termine en e5.","Soutiens le pion d4 avec le cavalier du roi."],"goal":"c3 soutient d4, qui soutient e5. Le cavalier aide d4 à supporter la pression."},
  {"ref":"Française · seconde rupture","fen":"r1b1kbnr/pp3ppp/1qn1p3/2ppP3/3P4/P1P2N2/1P3PPP/RNBQKB1R b KQkq - 0 6","line":["f7f6","f1b5","c8d7"],"prompts":["Conteste la tête de la chaîne blanche avec le pion f.","Interpose le fou de la dame sur la diagonale du clouage."],"goal":"Le levier f6 attaque e5. Le fou d7 libère le cavalier du clouage."}
],
"strategy-rupture-levier": [
  {"ref":"Caro-Kann · attaquer d4","fen":"rn1qkbnr/pp3ppp/2p1p3/3pPb2/3P4/5N2/PPP1BPPP/RNBQK2R b KQkq - 1 5","line":["c6c5","e1g1","b8c6"],"prompts":["Conteste la base de la chaîne avec le pion c.","Ajoute le cavalier de la dame à la pression sur d4."],"goal":"Le pion c5 et le cavalier c6 attaquent la même base. Le pion e5 dépend de sa stabilité."},
  {"ref":"Française · seconde rupture","fen":"r1bqkbnr/pp3ppp/2n1p3/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R b KQkq - 2 5","line":["f7f6","f1b5","c8d7"],"prompts":["Conteste la tête de la chaîne blanche avec le pion f.","Interpose le fou de la dame sur la diagonale du clouage."],"goal":"Le levier f6 attaque e5. Le fou d7 libère le cavalier du clouage."},
  {"ref":"Est-indienne · attaque sur l’aile roi","fen":"r1bq1rk1/pppnnpbp/3p2p1/3Pp3/2P1P3/2N1B3/PP2BPPP/R2QNRK1 b - - 4 10","line":["f7f5","f2f3","f5f4"],"prompts":["Conteste e4 avec le pion de l’aile roi maintenant que la case f6 est libre.","Pousse encore le même pion pour attaquer le fou e3."],"goal":"En f4 le pion attaque le fou e3 et contrôle g3. Il a changé de fonction en passant de la rupture à la restriction.","notes":["Le pion f5 attaque e4. Le centre fermé par d5 et e5 permet aux Noirs de chercher du jeu sur une aile.","Le pion f3 soutient e4. Dans cette variante les Noirs choisissent de gagner de l’espace sans échanger.","En f4 le pion attaque le fou e3 et contrôle g3. Il a changé de fonction en passant de la rupture à la restriction."]}
],
"strategy-majorite": [
  {"ref":"Espagnole d’échange · majorité blanche","fen":"2kr1b1r/1ppbnppp/p1p5/8/3NP3/2N5/PPP2PPP/R1B2RK1 w - - 5 10","line":["f2f4","c6c5","d4f3"],"prompts":["Lance la majorité de l’aile roi avec un double pas du pion f.","Écarte le cavalier attaqué vers f3."],"goal":"Le bloc e4–f4 peut avancer avec l’aide des pions g et h. La menace sur le cavalier exigeait une réponse immédiate."},
  {"ref":"Majorité à l’aile dame · expansion","fen":"4r1k1/5ppp/2p5/1p6/3P4/1P6/P1P2PPP/4R1K1 w - - 0 1","line":["a2a4","b5a4","b3a4"],"prompts":["Avance de deux cases ton pion le plus extérieur sur l’aile dame.","Reprends avec le pion b pour créer un pion passé sur la colonne a."],"goal":"Le seul pion noir de cette aile est désormais en c6. Il ne peut pas bloquer le pion a sur une colonne voisine."},
  {"ref":"Majorité mobile · pion passé","fen":"r5k1/5ppp/p7/8/1P6/P5P1/5P1P/R5K1 w - - 0 1","line":["a3a4","g8f8","b4b5"],"prompts":["Place le pion a à la hauteur du pion b.","Offre un échange sur b5 en avançant le pion b."],"goal":"Le pion de gauche soutient b5. Un pion isolé serait plus facile à arrêter."}
],
"strategy-pion-isole": [
  {"ref":"Gambit dame · blocus avec le cavalier","fen":"r1bq1rk1/pp2bppp/2n1pn2/8/2BP4/2N2N2/PP3PPP/R1BQ1RK1 w - - 3 10","line":["f1e1","c6b4","f3e5"],"prompts":["Active la tour du roque sur la colonne e ouverte par les échanges.","Installe le cavalier f3 sur une case soutenue par le pion isolé."],"goal":"Le pion d4 ne peut pas être soutenu par un autre pion. Il peut néanmoins appuyer une pièce active en e5."},
  {"ref":"Panov · case de blocus","fen":"rnbq1rk1/pp2bppp/4pn2/8/2BP4/2N2N2/PP3PPP/R1BQ1RK1 b - - 0 9","line":["f6d5","f1e1","b8c6"],"prompts":["Bloque le pion isolé avec le cavalier f6.","Développe le cavalier b8 pour attaquer ce pion."],"goal":"La case d5 n’est plus attaquable par un pion blanc sur c4 ou e4. Le cavalier c6 met d4 sous pression."},
  {"ref":"Gambit dame accepté · le pion isolé","fen":"r2qkb1r/1b1n1ppp/p3pn2/1p6/3P4/1BN2N2/PP2QPPP/R1BR2K1 b kq - 0 11","line":["f8e7","c1g5","e8g8"],"prompts":["Prépare le roque en plaçant le fou en e7 pour protéger le cavalier f6.","Roque afin de placer le roi à l’abri avant de bloquer d4."],"goal":"Le pion d4 est isolé. Avant de viser d5 avec le cavalier, protège ton roi et vérifie le clouage."}
],
"avant-poste": [
  {"ref":"Défense sicilienne · le trou en d5","fen":"r1bqkbnr/5ppp/p1np4/1p2p3/4P3/N1N5/PPP2PPP/R1BQKB1R w KQkq b6 0 8","line":["c3d5","g8f6","c1g5"],"prompts":["Occupe en d5 la case qui n’est plus surveillée par les pions noirs.","Cloue le cavalier f6 sur la dame en développant ton fou."],"goal":"Un avant-poste doit être consolidé. Le clouage complique l’échange du cavalier installé."},
  {"ref":"Sicilienne · avant-poste","fen":"r1bqk2r/5pbp/p1np4/1p1Npp2/4P3/N1P5/PP3PPP/R2QKB1R w KQkq - 1 12","line":["e4f5","c8f5","a3c4"],"prompts":["Élimine le pion qui attaque le soutien e4 en le capturant.","Ramène le cavalier de a3 sur une case qui vise d6."],"goal":"Le cavalier d5 ne peut pas être chassé par un pion c ou e. Le deuxième cavalier peut attaquer l’appui noir d6."},
  {"ref":"Sicilienne · cavalier central","fen":"r1bqk2r/5pbp/p1np1p2/1p1Np3/4P3/N7/PPP2PPP/R2QKB1R w KQkq - 2 11","line":["c2c3","e8g8","a3c2"],"prompts":["Prépare le retour du cavalier a3 avec le pion qui contrôle d4.","Ramène le cavalier de l’aile en c2 sans déplacer le cavalier installé en d5."],"goal":"La pièce avancée peut rester sur d5. L’autre cavalier dispose d’un trajet par c2 et e3."}
],
"strategy-cavalier-recentraliser": [
  {"ref":"Espagnole · circuit du cavalier","fen":"r2q1rk1/1bpnbppp/p2p1n2/1p2p3/3PP3/1BP2N1P/PP1N1PP1/R1BQR1K1 w - - 3 12","line":["d2f1","f8e8","f1g3"],"prompts":["Dirige le cavalier d2 vers l’aile roi par f1.","Achève le trajet sur la case qui vise f5 et h5."],"goal":"Le trajet d2–f1–g3 permet de rejoindre l’attaque sans déplacer le cavalier f3."},
  {"ref":"Sicilienne · retour du cavalier","fen":"r1bqkb1r/5p1p/p1np4/1p1Npp2/4P3/N7/PPP2PPP/R2QKB1R w KQkq - 0 11","line":["c2c3","f8g7","a3c2"],"prompts":["Prépare le retour du cavalier a3 en libérant c2.","Ramène ce cavalier sur la case libérée."],"goal":"En c2, le cavalier retrouve des routes vers e3 et b4."},
  {"ref":"Est-indienne · centre fermé","fen":"r1bq1rk1/ppp2pbp/2np1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 2 8","line":["d4d5","c6e7","f3e1"],"prompts":["Ferme le centre avec le pion qui sera soutenu par c4 et e4.","Libère le passage du pion f en repliant le cavalier en e1."],"goal":"Le pion d5 s’appuie sur deux voisins. Les projets des deux camps vont se déplacer vers les ailes."}
],
"strategy-fou-diagonale": [
  {"ref":"Défense est-indienne · fianchetto","fen":"rnbqkb1r/pppppp1p/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq - 1 3","line":["f8g7","e2e4","d7d6"],"prompts":["Installe le fou noir sur la grande diagonale derrière le pion g6.","Prépare la poussée e5 en soutenant cette case avec un pion voisin."],"goal":"Le pion d6 soutient e5. Plus tard, le départ du cavalier f6 pourra dégager le fou g7.","notes":["Le fou g7 regarde a1 mais son cavalier f6 limite encore sa portée.","Les Blancs occupent e4 et d4. Les Noirs préparent une contestation du centre.","Le pion d6 soutient e5. Plus tard, le départ du cavalier f6 pourra dégager le fou g7."]},
  {"ref":"Ouverture anglaise · cases blanches","fen":"rnbqkb1r/ppp2ppp/5n2/3pp3/2P5/2N3P1/PP1PPP1P/R1BQKBNR w KQkq d6 0 4","line":["c4d5","f6d5","f1g2"],"prompts":["Ouvre la grande diagonale en échangeant le pion c contre le pion d.","Place le fou f1 sur cette diagonale."],"goal":"Le fou g2 vise le cavalier d5. Vérifie les obstacles en f3 et e4."},
  {"ref":"Partie italienne","fen":"r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3","line":["f1c4","f8c5","c2c3"],"prompts":["Développe le fou du roi vers le pion f7.","Prépare la poussée d4 avec le pion c."],"goal":"Le pion c3 protège d4. Si les Blancs poussent ensuite d4, ils attaqueront le fou c5 et le pion e5.","notes":["Le fou f1 passe par e2 et d3. De c4, il regarde f7 par d5 et e6.","Le fou adverse imite ce développement et pointe vers f2.","Le pion c3 protège d4. Si les Blancs poussent ensuite d4, ils attaqueront le fou c5 et le pion e5."]}
],
"strategy-rooks-connected": [
  {"ref":"Gambit dame · dégager les tours","fen":"r1b2rk1/pp1nqppp/2p1p3/3n4/2BP4/2N1PN2/PP3PPP/R2Q1RK1 w - - 0 11","line":["d1c2","d7f6","a1d1"],"prompts":["Libère d1 en plaçant la dame sur la colonne c.","Place la tour de l’aile dame derrière le pion d."],"goal":"La dame a quitté la première rangée. Les tours se protègent à travers e1."},
  {"ref":"Partie espagnole · activer les tours","fen":"r1bqr1k1/2pn1pb1/p2p1npp/1p2p3/3PP2B/1BP2NNP/PP3PP1/R2QR1K1 w - - 2 16","line":["d1d2","c7c5","a1d1"],"prompts":["Sors la dame en d2 pour connecter les tours.","Place la tour de l’aile dame face au centre."],"goal":"Toutes les pièces qui séparaient les tours ont bougé. Les deux tours peuvent se soutenir."},
  {"ref":"Partie italienne · deux roques courts","fen":"r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5","line":["e1g1","e8g8","f1e1"],"prompts":["Mets le roi blanc en sécurité du côté court.","Replace la tour du roque derrière le pion e4."],"goal":"La tour relie maintenant la sécurité du roi au jeu central en soutenant e4 depuis e1.","notes":["Le roi passe par f1 jusqu’en g1. La tour h1 arrive en f1 et les trois pions restent devant le roi.","Les Noirs roquent du même côté. Les deux rois ont quitté le centre.","La tour relie maintenant la sécurité du roi au jeu central en soutenant e4 depuis e1."]}
],
"colonne": [
  {"ref":"Colonne e · échange central","fen":"rnbq1rk1/ppp2ppp/3b1n2/3p4/3P4/3B1N2/PPP2PPP/RNBQ1RK1 w - - 6 7","line":["f1e1","f8e8","e1e8"],"prompts":["Occupe la colonne libérée par les pions e.","Après la contestation, échange les tours avec échec."],"goal":"Les deux tours ont emprunté la même colonne. La reprise adverse comptera dans le bilan."},
  {"ref":"Colonne d · doublement des tours","fen":"r3r1k1/ppp2ppp/2n1b3/4p3/4P3/2N1B3/PPP2PPP/3R1RK1 w - - 0 1","line":["d1d2","a7a6","f1d1"],"prompts":["Avec la tour d1, monte d’une case pour faire de la place à ta partenaire.","Achève le doublement avec la tour f1."],"goal":"La tour d1 défend celle de d2. Si la tour de tête avance sur la colonne, sa partenaire continuera à la soutenir tant que le chemin reste libre.","notes":["La tour d2 reste sur la colonne sans pion et laisse d1 libre pour la seconde tour.","Les Noirs jouent a6. Rien ne s’interpose entre les tours et la colonne d reste ouverte.","La tour d1 défend celle de d2. Si la tour de tête avance sur la colonne, sa partenaire continuera à la soutenir tant que le chemin reste libre."]},
  {"ref":"Partie de l’Opéra · sacrifice de tour","fen":"3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 3 13","line":["d1d7","d8d7","h1d1"],"prompts":["Prends le cavalier d7 avec la tour sur la colonne d.","Après la reprise, place la dernière tour sur cette même colonne."],"goal":"La colonne a été dégagée par les échanges. La deuxième tour entre en jeu avec l’appui du fou g5."}
],
"strategy-semi-open": [
  {"ref":"Sicilienne · pression latérale","fen":"r4rk1/1pqbbppp/p1nppn2/8/3NPP2/2N1B3/PPP1B1PP/3RQR1K b - - 6 12","line":["a8c8","e1g3","c6d4"],"prompts":["Place la tour de la colonne a derrière ta dame sur la colonne semi-ouverte.","Échange un cavalier en d4 avec celui de c6 pour ouvrir la colonne."],"goal":"La colonne c est dépourvue de pion noir. La dame et la tour y font face au cavalier c3."},
  {"ref":"Gambit dame · colonne c","fen":"rnbq1rk1/ppp1bppp/4pn2/3p2B1/2PP4/2N1P3/PP3PPP/R2QKBNR w KQ - 1 6","line":["g1f3","b8d7","a1c1"],"prompts":["Sors le cavalier du roi vers le centre.","Place la tour a1 derrière le pion c4 en prévision de l’échange."],"goal":"La colonne c ne sera semi-ouverte pour les Blancs qu’après la disparition de leur propre pion c."},
  {"ref":"Doubler sur la colonne c","fen":"2r2rk1/pp2qppp/3pbn2/4p3/4P3/3PBN2/PP2QPPP/2R2RK1 w - - 0 1","line":["c1c2","a7a6","f1c1"],"prompts":["Monte d’une case la tour qui fait face à la tour noire.","Place la tour f1 derrière celle de c2."],"goal":"La deuxième tour pourra reprendre si la première est échangée sur c8."}
],
"strategy-double-tour": [
  {"ref":"Doubler sur la colonne e","fen":"r2q1rk1/ppp2ppp/2nb1n2/3p4/3P4/2NB1N2/PPP2PPP/R3R1K1 w - - 0 1","line":["e1e2","a7a6","a1e1"],"prompts":["Monte ta tour active sur la deuxième rangée pour préparer le doublement.","Amène la tour a1 derrière sa partenaire."],"goal":"Les tours sont en contact. Le fou d6 et le cavalier f6 restent à surveiller avant de pénétrer chez les Noirs."},
  {"ref":"Doubler sur la colonne c","fen":"2r2rk1/pp2qppp/3pbn2/4p3/4P3/3PBN2/PP2QPPP/2R2RK1 w - - 0 1","line":["c1c2","a7a6","f1c1"],"prompts":["Monte d’une case la tour qui fait face à la tour noire.","Place la tour f1 derrière celle de c2."],"goal":"La deuxième tour pourra reprendre si la première est échangée sur c8."},
  {"ref":"Doubler avec les Noirs","fen":"r2r2k1/ppp2ppp/2n1bn2/4p3/4P3/2N1BN2/PPP2PPP/R3R1K1 b - - 0 1","line":["d8d7","h2h3","a8d8"],"prompts":["Libère la case d8 en descendant la tour en d7.","Amène l’autre tour derrière elle."],"goal":"Avant d’envahir la deuxième rangée, il faut vérifier les cases que les pièces blanches contrôlent."}
],
"tour-septieme": [
  {"ref":"Lichess · Invasion de la septième","fen":"4R3/p2n2kp/2rN2p1/2P2p2/8/5P2/6PP/6K1 w - - 3 35","line":["e8e7","g7g8","e7d7"],"prompts":["Donne échec avec la tour de e8 en e7.","Prends le cavalier en d7 avec la tour de e7."],"goal":"La septième rangée du camp attaquant correspond à la deuxième de l’adversaire. La tour y menace plusieurs cibles."},
  {"ref":"Lichess · Invasion de la septième","fen":"n3r1k1/3b1ppp/8/Bp5r/4PP2/P2B2P1/R4K1P/4R3 b - - 0 33","line":["h5h2","f2e3","h2a2"],"prompts":["Prends le pion en h2 avec la tour de h5 en donnant échec.","Prends la tour en a2 avec la tour de h2."],"goal":"La septième rangée du camp attaquant correspond à la deuxième de l’adversaire. La tour y menace plusieurs cibles."},
  {"ref":"Lichess · Invasion de la septième","fen":"3r4/n1r1nb1k/4p1p1/N3PpPp/1b1P1P2/1N3B1P/1B5K/R2R4 b - - 0 32","line":["c7c2","f3g2","c2b2"],"prompts":["Donne échec avec la tour de c7 en c2.","Prends le fou en b2 avec la tour de c2."],"goal":"La septième rangée du camp attaquant correspond à la deuxième de l’adversaire. La tour y menace plusieurs cibles."}
],
"strategy-rook-lateral": [
  {"ref":"Attaque de la tour · transfert par la troisième","fen":"r2q1rk1/ppp2ppp/2nbbn2/3p4/3P1P2/2NBPN2/PPP3PP/R1BQ1RK1 w - - 0 1","line":["f3e5","a7a6","f1f3"],"prompts":["Libère f3 en installant le cavalier au centre en e5.","Fais monter la tour f1 sur la troisième rangée."],"goal":"En f3, la tour peut passer en h3 en un coup. Le pion f4 a dégagé son trajet."},
  {"ref":"Tour sur la troisième rangée","fen":"r2q1rk1/ppp2ppp/2nbbn2/3pN3/3P1P2/2NBP3/PPP3PP/R1BQ1RK1 w - - 0 1","line":["f1f3","a7a6","f3h3"],"prompts":["Amène la tour f1 sur la même rangée que le fou d3.","Transfère-la face au pion qui abrite le roi noir sur la colonne h."],"goal":"Le fou d3 et la tour h3 convergent sur h7. Le cavalier f6 reste un défenseur de cette case."},
  {"ref":"Tour noire · transfert vers le roi","fen":"r2q1rk1/ppp3pp/2nbp3/3p1p2/3P4/2NB1N2/PPP2PPP/R1BQ1RK1 b - - 0 1","line":["f8f6","a2a3","f6h6"],"prompts":["Fais descendre la tour f8 de deux rangées.","Passe sur l’aile roi en attaquant le pion h2."],"goal":"Le trajet est possible parce que le pion f a déjà avancé. Le cavalier f3 défend encore h2."}
],
"echanger-dames": [
  {"ref":"Espagnole · échange central","fen":"r1bqkbnr/1pp2ppp/p1p5/8/3pP3/5N2/PPP2PPP/RNBQK2R w KQkq - 0 6","line":["d1d4","d8d4","f3d4"],"prompts":["Reprends le pion avec la dame en proposant son échange.","Reprends la dame noire avec le cavalier."],"goal":"Les deux camps ont sept pions. Les deux pions noirs de la colonne c rendent leur majorité moins mobile."},
  {"ref":"Défense Philidor · échange précoce","fen":"rnbqkb1r/ppp2ppp/5n2/4p3/4P3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 5","line":["d1d8","e8d8","f3e5"],"prompts":["Échange les dames sur d8 en ôtant le droit de roquer au roi noir.","Prends le pion e5 après l’échange."],"goal":"Le roi noir doit reprendre en d8. Les Blancs peuvent maintenant profiter du pion e5 sans défense."},
  {"ref":"Échange sur la colonne ouverte","fen":"rnbqkbnr/ppp2ppp/8/4p3/4P3/8/PPP2PPP/RNBQKBNR w KQkq - 0 4","line":["d1d8","e8d8","f1c4"],"prompts":["Échange les dames avec échec.","Développe ton fou f1 vers f7."],"goal":"Le roi noir ne peut plus roquer. Le fou vise f7 depuis c4, sans perdre de temps à poursuivre le roi."}
],
"roi-actif": [
  {"fen":"8/8/6k1/8/3P4/8/4K3/8 w - - 0 1","line":["e2d3","g6f5","d3c4","f5e6","d4d5"],"prompts":["Rapproche le roi du pion allié.","Active le roi pour contrôler le centre.","Avance le pion soutenu par le roi."],"goal":"Le roi actif facilite l’avancée de son pion."},
  {"fen":"7k/8/8/4P3/8/4K3/7P/8 w - - 0 1","line":["e3e4","h8g7","e5e6","g7f6","e4d5"],"prompts":["Rapproche ton roi de son pion.","Avance le pion passé.","Soutiens le pion avancé avec ton roi depuis d5."],"goal":"Le roi peut accompagner un pion en contrôlant les cases clés."},
  {"fen":"8/4k3/8/3p4/8/6K1/8/8 b - - 0 1","line":["e7d6","g3f4","d6c5","f4e3","d5d4"],"prompts":["Rapproche le roi du pion allié.","Active le roi pour contrôler le centre.","Avance le pion soutenu par le roi."],"goal":"Le roi actif facilite l’avancée de son pion."}
],
"opposition": [
  {"fen":"8/8/4k3/8/8/4K3/P7/8 w - - 0 1","line":["e3e4","e6d6","e4f5","d6d5","a2a4"],"prompts":["Prends l’opposition directe.","Avance ton roi du côté opposé au roi adverse.","Mobilise le pion éloigné."],"goal":"L’opposition est un moyen de gagner du terrain, pas une fin en soi."},
  {"fen":"4k3/8/8/8/8/8/P7/4K3 w - - 0 1","line":["e1e2","e8d7","e2d3","d7c6","d3c4"],"prompts":["Prends l’opposition distante sur la même colonne.","Rapproche-toi du centre en suivant le roi adverse.","Prends une opposition directe face au roi."],"goal":"L’opposition distante peut préparer une opposition directe."},
  {"fen":"8/p7/4k3/8/8/4K3/8/8 b - - 0 1","line":["e6e5","e3d3","e5f4","d3d4","a7a5"],"prompts":["Prends l’opposition directe.","Avance ton roi du côté opposé au roi adverse.","Mobilise le pion éloigné."],"goal":"L’opposition est un moyen de gagner du terrain, pas une fin en soi."}
],
"end-opposition-distante": [
  {"fen":"4k3/8/8/8/8/8/7P/4K3 w - - 0 1","line":["e1e2","e8e7","e2e3","e7e6","e3e4"],"prompts":["Laisse cinq cases entre les rois.","Conserve l’opposition avec trois cases libres.","Réduis l’écart à une case vide."],"goal":"L’opposition est passée de distante à directe sans perdre le trait favorable."},
  {"fen":"3k4/8/8/8/8/8/7P/3K4 w - - 0 1","line":["d1d2","d8e7","d2e3","e7f6","e3f4"],"prompts":["Prends l’opposition distante sur la même colonne.","Rapproche-toi du centre en suivant le roi adverse.","Prends une opposition directe face au roi."],"goal":"L’opposition distante peut préparer une opposition directe."},
  {"fen":"4k3/7p/8/8/8/8/8/4K3 b - - 0 1","line":["e8e7","e1e2","e7e6","e2e3","e6e5"],"prompts":["Laisse cinq cases entre les rois.","Conserve l’opposition avec trois cases libres.","Réduis l’écart à une case vide."],"goal":"L’opposition est passée de distante à directe sans perdre le trait favorable."}
],
"pion-passe": [
  {"fen":"k7/8/p7/4P3/8/8/8/7K w - - 0 1","line":["e5e6","a6a5","e6e7","a5a4","e7e8q"],"prompts":["Avance le pion passé e.","Poursuis jusqu’à l’avant-dernière rangée.","Fais la promotion du pion en dame."],"goal":"Calcule le nombre de temps nécessaires à la promotion."},
  {"fen":"7k/8/8/4P3/8/4K3/8/8 w - - 0 1","line":["e3e4","h8g7","e5e6","g7f6","e4d5"],"prompts":["Rapproche ton roi de son pion.","Avance le pion passé.","Soutiens le pion avancé avec ton roi depuis d5."],"goal":"Le roi peut accompagner un pion en contrôlant les cases clés."},
  {"fen":"7k/8/8/8/4p3/P7/8/K7 b - - 0 1","line":["e4e3","a3a4","e3e2","a4a5","e2e1q"],"prompts":["Avance le pion passé e.","Poursuis jusqu’à l’avant-dernière rangée.","Fais la promotion du pion en dame."],"goal":"Calcule le nombre de temps nécessaires à la promotion."}
],
"pion-protege": [
  {"fen":"k7/8/8/4P3/8/3P4/8/7K w - - 0 1","line":["d3d4","a8b7","d4d5","b7c7","e5e6"],"prompts":["Défends ton pion e en avançant son voisin.","Avance le pion d pour créer deux pions côte à côte.","Avance le pion e pour rétablir le soutien en diagonale."],"goal":"Les pions côte à côte ne se protègent pas. La dernière poussée restaure le soutien."},
  {"fen":"7k/8/8/3P4/8/4P3/8/K7 w - - 0 1","line":["e3e4","h8g7","e4e5","g7f7","d5d6"],"prompts":["Protège le pion d5 avec son voisin.","Amène tes deux pions côte à côte.","Avance le pion d pour rétablir le soutien en diagonale."],"goal":"Le pion e5 protège d6. Le roi adverse ne peut pas prendre le pion de tête."},
  {"fen":"7k/8/3p4/8/4p3/8/8/K7 b - - 0 1","line":["d6d5","a1b2","d5d4","b2c2","e4e3"],"prompts":["Défends ton pion e en avançant son voisin.","Avance le pion d pour créer deux pions côte à côte.","Avance le pion e pour rétablir le soutien en diagonale."],"goal":"Les pions côte à côte ne se protègent pas. La dernière poussée restaure le soutien."}
],
"end-roi-escorte": [
  {"fen":"7k/8/8/4P3/8/4K3/8/8 w - - 0 1","line":["e3e4","h8g7","e4d5","g7f7","e5e6"],"prompts":["Rapproche ton roi en ligne droite.","Amène-le à côté du pion sur d5.","Pousse le pion qui reste protégé par le roi."],"goal":"Le pas diagonal a permis au roi de contrôler la prochaine case du pion."},
  {"fen":"7k/8/8/8/4K3/4P3/8/8 w - - 0 1","line":["e4e5","h8g7","e5e6","g7g6","e3e4"],"prompts":["Place le roi devant son pion.","Gagne du terrain vers les cases clés.","Fais avancer le pion derrière le roi."],"goal":"Le roi ouvre la voie au pion."},
  {"fen":"8/8/4k3/8/4p3/8/8/7K b - - 0 1","line":["e6e5","h1g2","e5d4","g2f2","e4e3"],"prompts":["Rapproche ton roi en ligne droite.","Amène-le à côté du pion sur d4.","Pousse le pion qui reste protégé par le roi."],"goal":"Le pas diagonal a permis au roi de contrôler la prochaine case du pion."}
],
"end-roi-devant": [
  {"fen":"7k/8/8/8/4K3/4P3/8/8 w - - 0 1","line":["e4e5","h8g7","e5d6","g7f6","e3e4"],"prompts":["Avance le roi de deux rangées devant le pion.","Choisis d6 pour libérer la colonne et gagner du terrain.","Fais avancer le pion derrière le roi."],"goal":"Le roi fait écran devant le pion et prépare sa marche."},
  {"fen":"k7/8/8/8/3K4/3P4/8/8 w - - 0 1","line":["d4d5","a8b7","d5d6","b7b6","d3d4"],"prompts":["Place le roi devant son pion.","Gagne du terrain vers les cases clés.","Fais avancer le pion derrière le roi."],"goal":"Le roi ouvre la voie au pion."},
  {"fen":"8/8/4p3/4k3/8/8/8/7K b - - 0 1","line":["e5e4","h1g2","e4d3","g2f3","e6e5"],"prompts":["Avance le roi de deux rangées devant le pion.","Choisis d3 pour libérer la colonne et gagner du terrain.","Fais avancer le pion derrière le roi."],"goal":"Le roi fait écran devant le pion et prépare sa marche."}
],
"end-carre-pion": [
  {"fen":"8/8/8/8/6p1/8/2K5/k7 w - - 0 1","line":["c2d3","g4g3","d3e2","g3g2","e2f2"],"prompts":["Entre dans le carré en diagonale vers le pion.","Rejoins e2 pour préparer l’interception.","Contrôle la case de promotion en te plaçant en f2."],"goal":"Si le pion promeut en g1, le roi le prend immédiatement."},
  {"fen":"8/8/8/8/1p6/8/5K2/7k w - - 0 1","line":["f2e3","b4b3","e3d3","b3b2","d3c2"],"prompts":["Rapproche le roi du trajet du pion.","Poursuis vers la colonne b.","Contrôle la case de promotion."],"goal":"Le roi atteint le carré à temps."},
  {"fen":"K7/2k5/8/6P1/8/8/8/8 b - - 0 1","line":["c7d6","g5g6","d6e7","g6g7","e7f7"],"prompts":["Entre dans le carré en diagonale vers le pion.","Rejoins e7 pour préparer l’interception.","Contrôle la case de promotion en te plaçant en f7."],"goal":"Si le pion promeut en g8, le roi le prend immédiatement."}
],
"pion-exterieur": [
  {"fen":"8/6k1/8/P7/8/4P3/4K3/8 w - - 0 1","line":["a5a6","g7f6","a6a7","f6e6","a7a8q"],"prompts":["Avance le pion extérieur éloigné.","Continue tant que le roi ne peut pas rattraper le pion.","Fais la promotion du pion extérieur."],"goal":"Un pion extérieur peut être une menace éloignée de l’autre secteur."},
  {"fen":"8/1k6/8/7P/8/3P4/3K4/8 w - - 0 1","line":["h5h6","b7c6","h6h7","c6d6","h7h8q"],"prompts":["Avance le pion extérieur éloigné.","Continue tant que le roi ne peut pas rattraper le pion.","Fais la promotion du pion extérieur."],"goal":"Un pion extérieur peut être une menace éloignée de l’autre secteur."},
  {"fen":"8/4k3/4p3/8/p7/8/6K1/8 b - - 0 1","line":["a4a3","g2f3","a3a2","f3e3","a2a1q"],"prompts":["Avance le pion extérieur éloigné.","Continue tant que le roi ne peut pas rattraper le pion.","Fais la promotion du pion extérieur."],"goal":"Un pion extérieur peut être une menace éloignée de l’autre secteur."}
],
"end-pion-course": [
  {"fen":"k7/6P1/8/8/8/8/p7/7K w - - 0 1","line":["g7g8q","a8b7","g8a2"],"prompts":["Fais la promotion du pion avant celui de l’adversaire.","Capture le pion adverse avant sa promotion."],"goal":"Une promotion avec échec donne un tempo pour arrêter l’autre pion."},
  {"fen":"7k/1P6/8/8/8/8/6p1/K7 w - - 0 1","line":["b7b8q","h8g7","b8g3"],"prompts":["Fais la promotion du pion en dame avec échec.","Rejoins la colonne du pion en g3 pour attaquer ce pion avec échec."],"goal":"Le roi doit à nouveau parer l’échec. La dame se rapproche du pion à arrêter."},
  {"fen":"7k/P7/8/8/8/8/6p1/K7 b - - 0 1","line":["g2g1q","a1b2","g1a7"],"prompts":["Fais la promotion du pion avant celui de l’adversaire.","Capture le pion adverse avant sa promotion."],"goal":"Une promotion avec échec donne un tempo pour arrêter l’autre pion."}
],
"end-promotion-choix": [
  {"fen":"8/p3P3/5k2/8/8/8/8/7K w - - 0 1","line":["e7e8n","f6e7","e8c7","a7a6","c7d5"],"prompts":["Choisis un cavalier pour la promotion pour donner échec.","Active le cavalier vers c7.","Recentre le cavalier sur d5."],"goal":"Le saut donne échec dès la promotion. Ce motif illustre une possibilité, sans assurer le gain."},
  {"fen":"8/3P3p/2k5/8/8/8/8/K7 w - - 0 1","line":["d7d8n","c6d7","d8f7","h7h6","f7e5"],"prompts":["Choisis un cavalier pour la promotion pour donner échec.","Active le cavalier vers f7.","Recentre le cavalier sur e5."],"goal":"Le saut donne échec dès la promotion. Ce motif illustre une possibilité, sans assurer le gain."},
  {"fen":"7k/8/8/8/8/5K2/P3p3/8 b - - 0 1","line":["e2e1n","f3e2","e1c2","a2a3","c2d4"],"prompts":["Choisis un cavalier pour la promotion pour donner échec.","Active le cavalier vers c2.","Recentre le cavalier sur d4."],"goal":"Le saut donne échec dès la promotion. Ce motif illustre une possibilité, sans assurer le gain."}
],
"tour-derriere": [
  {"fen":"2k5/8/8/4P3/8/8/8/R6K w - - 0 1","line":["a1e1","c8d7","e5e6","d7d6","e6e7"],"prompts":["Place la tour derrière le pion passé.","Pousse le pion avec le soutien de la tour.","Avance encore le pion si la case reste libre."],"goal":"La tour garde le pion sous protection en restant derrière."},
  {"fen":"5k2/8/8/3P4/8/8/8/K6R w - - 0 1","line":["h1d1","f8e7","d5d6","e7e6","d6d7"],"prompts":["Place la tour derrière le pion passé.","Pousse le pion avec le soutien de la tour.","Avance encore le pion si la case reste libre."],"goal":"La tour garde le pion sous protection en restant derrière."},
  {"fen":"r6k/8/8/8/4p3/8/8/2K5 b - - 0 1","line":["a8e8","c1d2","e4e3","d2d3","e3e2"],"prompts":["Place la tour derrière le pion passé.","Pousse le pion avec le soutien de la tour.","Avance encore le pion si la case reste libre."],"goal":"La tour garde le pion sous protection en restant derrière."}
],
"v5-tour-pion-passe": [
  {"fen":"7k/8/4P3/8/8/8/8/R5K1 w - - 0 1","line":["a1e1","h8g7","e6e7"],"prompts":["Place ta tour derrière ton pion e.","Avance ton pion soutenu vers la promotion."],"goal":"Soutenir le pion puis le faire avancer."},
  {"fen":"7k/8/3P4/8/8/8/8/R5K1 w - - 0 1","line":["a1d1","h8g7","d6d7"],"prompts":["Place la tour derrière ton pion d.","Avance le pion soutenu d’une case."],"goal":"Illustrer le même principe sur une autre colonne."},
  {"fen":"r5k1/8/8/8/8/4p3/8/7K b - - 0 1","line":["a8e8","h1g2","e3e2"],"prompts":["Place ta tour derrière ton pion e.","Avance ton pion soutenu vers la promotion."],"goal":"Soutenir le pion puis le faire avancer."}
],
"end-tour-coupe": [
  {"fen":"4k3/8/8/8/8/8/8/R3K3 w - - 0 1","line":["a1a5","e8d7","e1d2"],"prompts":["Coupe le roi adverse sur la cinquième rangée de ton camp.","Approche ton roi du centre en avançant sur la colonne d."],"goal":"La tour restreint le roi adverse. Ton roi vient en renfort."},
  {"fen":"3k4/8/8/8/8/8/8/1R2K3 w - - 0 1","line":["b1b5","d8c7","e1d2"],"prompts":["Place la tour sur la cinquième rangée de ton camp.","Approche le roi vers la colonne d en avançant d’une case."],"goal":"La tour contrôle la ligne tandis que le roi gagne du terrain."},
  {"fen":"r3k3/8/8/8/8/8/8/4K3 b - - 0 1","line":["a8a4","e1d2","e8d7"],"prompts":["Coupe le roi adverse sur la cinquième rangée de ton camp.","Approche ton roi du centre en avançant sur la colonne d."],"goal":"La tour restreint le roi adverse. Ton roi vient en renfort."}
],
"end-tour-vs-pion": [
  {"fen":"7k/8/8/8/8/3p4/8/R6K w - - 0 1","line":["a1d1","d3d2","d1d2"],"prompts":["Place la tour devant le pion, sur sa colonne.","Capture le pion quand il avance sans protection."],"goal":"Bloquer puis capturer est une autre manière de stopper un pion."},
  {"fen":"7k/8/8/8/8/3p4/P7/R6K w - - 0 1","line":["a1d1","h8g7","d1d3"],"prompts":["Bloque le pion en plaçant la tour devant lui.","Capture le pion resté sans soutien."],"goal":"Une tour peut bloquer le pion puis le prendre."},
  {"fen":"r6k/8/3P4/8/8/8/8/7K b - - 0 1","line":["a8d8","d6d7","d8d7"],"prompts":["Place la tour devant le pion, sur sa colonne.","Capture le pion quand il avance sans protection."],"goal":"Bloquer puis capturer est une autre manière de stopper un pion."}
],
"end-maitrise-pat": [
  {"fen":"7k/8/2Q2K2/8/8/8/8/8 w - - 0 1","line":["c6c7","h8g8","c7g7"],"prompts":["Avance la dame d’une case sur sa colonne en laissant une issue au roi.","Donne mat avec la dame protégée par le roi."],"goal":"Sans échec, il faut préserver un coup légal pour éviter le pat."},
  {"fen":"k7/8/2KQ4/8/8/8/8/8 w - - 0 1","line":["d6d7","a8b8","d7b7"],"prompts":["Place la dame sur l’avant-dernière rangée en laissant une fuite au roi.","Donne mat avec la dame protégée par le roi."],"goal":"Sans échec, il faut préserver un coup légal pour éviter le pat."},
  {"fen":"8/8/8/8/8/2q2k2/8/7K b - - 0 1","line":["c3c2","h1g1","c2g2"],"prompts":["Avance la dame d’une case sur sa colonne en laissant une issue au roi.","Donne mat avec la dame protégée par le roi."],"goal":"Sans échec, il faut préserver un coup légal pour éviter le pat."}
],
"end-mat-coordination": [
  {"fen":"k7/8/8/1K6/8/8/8/4R3 w - - 0 1","line":["b5b6","a8b8","e1e8"],"prompts":["Enferme le roi en plaçant ton roi en b6.","Termine avec un échec de tour sur la rangée du fond."],"goal":"Le roi retire les cases a7, b7 et c7. La tour ferme la rangée du fond."},
  {"fen":"7k/8/8/6K1/8/8/8/2R5 w - - 0 1","line":["g5g6","h8g8","c1c8"],"prompts":["Approche ton roi en g6.","Donne mat à distance sur la rangée de bord."],"goal":"Les sorties f7, g7 et h7 sont contrôlées par le roi."},
  {"fen":"4r3/8/8/8/1k6/8/8/K7 b - - 0 1","line":["b4b3","a1b1","e8e1"],"prompts":["Enferme le roi en plaçant ton roi en b3.","Termine avec un échec de tour sur la rangée du fond."],"goal":"Le roi retire les cases a2, b2 et c2. La tour ferme la rangée du fond."}
]
};
const TOTAL=12;
function flipSquare(s){return s[0]+(9-Number(s[1]));}
function flipUci(u){return flipSquare(u.slice(0,2))+flipSquare(u.slice(2,4))+u.slice(4);}
function mirrorFen(fen){
 const [p,t,c,e,h,n]=fen.split(' '),swap=s=>s.replace(/[a-zA-Z]/g,x=>x===x.toUpperCase()?x.toLowerCase():x.toUpperCase());
 return [swap(p.split('/').reverse().join('/')),t==='w'?'b':'w',c==='-'?c:[...'KQkq'].filter(x=>swap(c).includes(x)).join(''),e==='-'?e:flipSquare(e),h,n].join(' ');
}
const names={k:'roi',q:'dame',r:'tour',n:'cavalier',b:'fou',p:'pion'};
const file='abcdefgh', squares=Array.from({length:64},(_,i)=>file[i%8]+(1+Math.floor(i/8)));
const delta=(a,b)=>[b.charCodeAt(0)-a.charCodeAt(0),Number(b[1])-Number(a[1])];
const distance=(a,b)=>delta(a,b).reduce((d,x)=>d+Math.abs(x),0);
const asMove=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const asUci=m=>m.from+m.to+(m.promotion||'');
const describe=m=>names[m.piece]+' de '+m.from+' en '+m.to+(m.promotion?' avec promotion en '+names[m.promotion]:'');
const up=s=>s[0].toUpperCase()+s.slice(1);
const who=color=>color==='w'?'Les Blancs':'Les Noirs';
const piece=p=>(p==='q'||p==='r'?'la ':'le ')+names[p];
const action=m=>who(m.color)+' jouent '+(m.piece==='q'||m.piece==='r'?'la ':'le ')+describe(m)+'.';
function targets(c,from){
 // Une case défendue compte même si une pièce alliée l’occupe. Le premier obstacle arrête le rayon.
 const p=c.get(from);if(!p)return [];
 return squares.filter(to=>{
  if(from===to)return false;
  const [df,dr]=delta(from,to),f=Math.abs(df),r=Math.abs(dr);
  if(p.type==='p')return f===1&&dr===(p.color==='w'?1:-1);
  if(p.type==='n')return f*r===2;
  if(p.type==='k')return Math.max(f,r)===1;
  if(!(f===r&&p.type!=='r'||(!f||!r)&&p.type!=='b'))return false;
  for(let i=1;i<Math.max(f,r);i++){
   const s=file[file.indexOf(from[0])+i*Math.sign(df)]+(+from[1]+i*Math.sign(dr));
   if(c.get(s))return false;
  }
  return true;
 });
}
function impact(c,m){
 if(c.in_checkmate())return 'Échec et mat. Aucune fuite, capture ou interposition légale ne subsiste.';
 if(c.in_stalemate())return 'Pat. Le roi est hors d’échec et son camp ne peut plus jouer.';
 if(c.insufficient_material())return 'Le matériel restant ne permet plus de mater. La partie est nulle.';
 const t=targets(c,m.to),victims=t.filter(s=>c.get(s)&&c.get(s).color!==m.color);
 const msg=[];
 if(m.flags.includes('k')||m.flags.includes('q'))return 'Le roi arrive en '+m.to+' et la tour en '+(m.flags.includes('k')?'f':'d')+m.to[1]+'.';
 if(m.flags.includes('b'))msg.push('Le pion franchit '+m.from[0]+(m.color==='w'?'3':'6')+' en un seul coup. Le double pas est maintenant utilisé.');
 if(m.flags.includes('e'))msg.push('Le pion en '+m.to[0]+m.from[1]+' disparaît lors de la prise en passant.');
 else if(m.captured)msg.push('La prise en '+m.to+' élimine '+piece(m.captured)+' adverse.');
 if(m.promotion)msg.push('Le pion devient '+names[m.promotion]+'.');
 if(c.in_check())msg.push('Échec. '+who(c.turn())+' doivent le parer.');
 const extra=victims.filter(s=>c.get(s).type!=='k');
 if(extra.length)msg.push('Depuis '+m.to+', '+piece(m.promotion||m.piece)+' attaque '+extra.slice(0,2).map(s=>piece(c.get(s).type)+' en '+s).join(' et ')+'.');
 else if(!msg.length){
  const defs=t.filter(s=>c.get(s)?.color===m.color&&c.get(s)?.type!=='k');
  const center=t.filter(s=>['d4','e4','d5','e5'].includes(s));
  if(defs.length)msg.push('Depuis '+m.to+', '+piece(m.promotion||m.piece)+' protège '+defs.slice(0,2).map(s=>piece(c.get(s).type)+' en '+s).join(' et ')+'.');
  else if(center.length)msg.push('Depuis '+m.to+', cette pièce contrôle '+center.join(' et ')+' au centre.');
  else if(t.length)msg.push('Depuis '+m.to+', cette pièce contrôle '+(t.length>2?'notamment ':'')+t.slice(0,2).join(' et ')+'.');
 }
 return msg.join(' ');
}
function recall(Chess,task,seed){
 const c=new Chess(task.fen),moves=c.moves({verbose:true});
 const solution=moves.find(m=>asUci(m)===task.answers[0]);
 const wrong=moves.filter(m=>{
  if(task.goal!=='mate')return !task.answers.includes(asUci(m));
  c.move(m);const mate=c.in_checkmate();c.undo();return !mate;
 }).sort((a,b)=>Number(b.from===solution.from)-Number(a.from===solution.from)||distance(a.to,solution.to)-distance(b.to,solution.to));
 const picked=wrong.slice(0,2);picked.splice(seed%3,0,solution);
 const choices=picked.map(m=>up(describe(m))),candidates=picked.map(asUci);
 return {kind:'quiz',quiz:{type:'choice',source:task.source,prompt:task.prompt+' Quel coup choisis-tu ?',choices,correct:seed%3,fen:task.fen,candidates,move:asUci(solution),explanation:task.explanation,hint:'Compare les trois cases d’arrivée à l’objectif. Tous les coups proposés sont légaux.'}};
}
function course(l,Chess){
 const [a,b,x]=lines[l.id].map(s=>({kind:'sequence',...s}));
 const [w,k]=l.tasks,[one,two]=l.transfer,seed=[...l.id].reduce((n,c)=>n+c.charCodeAt(0),0);
 return [{kind:'board',task:w},{kind:'board',task:k},{kind:'quiz',quiz:l.quiz},
 a,{kind:'quiz',quiz:l.rule},b,{kind:'quiz',quiz:l.caseQuiz},x,recall(Chess,one,seed+2),
 {...l.study,kind:'sequence'},recall(Chess,two,seed+4),{kind:'quiz',quiz:l.application}];
}
function frames(Chess,sequence){
 const c=new Chess(sequence.fen),out=[];
 for(const [i,u] of sequence.line.entries()){
  const m=c.move(asMove(u));if(!m)throw Error('Exemple incohérent');
  out.push({fen:c.fen(),m,caption:action(m)+' '+(sequence.notes?.[i]||impact(c,m)),intent:sequence.title||(i%2?'Réponse possible':sequence.prompts[i/2])});
 }
 return out;
}
function accepts(Chess,step,ply,fen,u){
 if(typeof u!=='string'||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u))return false;
 if(u===step.line[ply])return true;
 if(ply!==step.line.length-1)return false;
 const c=new Chess(fen);
 if(!c.move(asMove(step.line[ply]))||!c.in_checkmate())return false;
 c.undo();const m=c.move(asMove(u));return !!m&&asUci(m)===u&&c.in_checkmate();
}
// Alterne les positions et les décisions après la réponse adverse.
function memoryPositions(l,Chess){
 const steps=course(l,Chess),seen=new Set(),pool=[];
 for(const i of [7,3,5,9]){
  const s=steps[i],framesSoFar=frames(Chess,s);
  for(let ply=0;ply<s.line.length;ply+=2){
   const fen=ply?framesSoFar[ply-1].fen:s.fen,key=fen.split(' ')[0];
   if(seen.has(key))continue;
   seen.add(key);
   pool.push({...s,fen,line:s.line.slice(ply),notes:s.notes?.slice(ply),prompts:s.prompts.slice(ply/2),context:ply?'Après '+framesSoFar.slice(0,ply).map(f=>f.m.san).join(' · '):''});
  }
 }
 return pool;
}
function memory(l,Chess,turn){
 const pool=memoryPositions(l,Chess);
 return pool[turn%pool.length];
}
return {TOTAL,course,memory,memoryPositions,mirrorFen,targets,describe,impact,frames,accepts};
});
