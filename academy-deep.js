/* Exercices de calcul, lecture des cases et réponses adverses. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CoachAcademyDeep=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const lines={
  "pion-double": [
    {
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
    {
      "fen": "k7/7p/8/8/8/8/3P4/K7 w - - 0 1",
      "line": [
        "d2d4",
        "h7h6",
        "d4d5",
        "h6h5",
        "d5d6"
      ],
      "prompts": [
        "Utilise le double pas depuis la case initiale.",
        "Avance ensuite d’une seule case.",
        "Poursuis le déplacement du même pion."
      ],
      "goal": "Le double pas n’est autorisé que depuis la case de départ."
    },
    {
      "fen": "7k/4p3/8/8/8/8/P7/7K b - - 0 1",
      "line": [
        "e7e5",
        "a2a3",
        "e5e4",
        "a3a4",
        "e4e3"
      ],
      "prompts": [
        "Utilise le double pas depuis la case initiale.",
        "Avance ensuite d’une seule case.",
        "Poursuis le déplacement du même pion."
      ],
      "goal": "Le double pas n’est autorisé que depuis la case de départ."
    },
    {
      "fen": "k7/3p4/8/8/8/8/7P/K7 b - - 0 1",
      "line": [
        "d7d5",
        "h2h3",
        "d5d4",
        "h3h4",
        "d4d3"
      ],
      "prompts": [
        "Utilise le double pas depuis la case initiale.",
        "Avance ensuite d’une seule case.",
        "Poursuis le déplacement du même pion."
      ],
      "goal": "Le double pas n’est autorisé que depuis la case de départ."
    }
  ],
  "capture-pion": [
    {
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
      "goal": "Une capture change de colonne. Une avancée ne capture rien."
    },
    {
      "fen": "7k/p7/8/3pp3/4P3/8/8/7K w - - 0 1",
      "line": [
        "e4d5",
        "a7a6",
        "d5d6",
        "a6a5",
        "d6d7"
      ],
      "prompts": [
        "Le pion devant toi bloque le passage. Capture en diagonale.",
        "Avance le pion désormais libéré.",
        "Continue vers la promotion."
      ],
      "goal": "Une capture diagonale peut débloquer un pion."
    },
    {
      "fen": "7k/8/8/4p3/3P4/2P5/P7/7K b - - 0 1",
      "line": [
        "e5d4",
        "a2a3",
        "d4c3",
        "a3a4",
        "c3c2"
      ],
      "prompts": [
        "Capture le pion devant et sur la colonne adjacente.",
        "Capture à nouveau en diagonale.",
        "Avance vers la promotion si la case est libre."
      ],
      "goal": "Une capture change de colonne. Une avancée ne capture rien."
    },
    {
      "fen": "7k/8/8/4p3/3PP3/8/P7/7K b - - 0 1",
      "line": [
        "e5d4",
        "a2a3",
        "d4d3",
        "a3a4",
        "d3d2"
      ],
      "prompts": [
        "Le pion devant toi bloque le passage. Capture en diagonale.",
        "Avance le pion désormais libéré.",
        "Continue vers la promotion."
      ],
      "goal": "Une capture diagonale peut débloquer un pion."
    }
  ],
  "pion-bloque": [
    {
      "fen": "7k/1p6/8/3pp3/4P3/8/8/7K w - - 0 1",
      "line": [
        "e4d5",
        "b7b6",
        "d5d6",
        "b6b5",
        "d6d7"
      ],
      "prompts": [
        "Le pion devant toi bloque le passage. Capture en diagonale.",
        "Avance le pion désormais libéré.",
        "Continue vers la promotion."
      ],
      "goal": "Une capture diagonale peut débloquer un pion."
    },
    {
      "fen": "k7/7p/8/3pp3/3P4/8/8/K7 w - - 0 1",
      "line": [
        "d4e5",
        "h7h6",
        "e5e6",
        "h6h5",
        "e6e7"
      ],
      "prompts": [
        "Le pion devant toi bloque le passage. Capture en diagonale.",
        "Avance le pion désormais libéré.",
        "Continue vers la promotion."
      ],
      "goal": "Une capture diagonale peut débloquer un pion."
    },
    {
      "fen": "7k/8/8/4p3/3PP3/8/1P6/7K b - - 0 1",
      "line": [
        "e5d4",
        "b2b3",
        "d4d3",
        "b3b4",
        "d3d2"
      ],
      "prompts": [
        "Le pion devant toi bloque le passage. Capture en diagonale.",
        "Avance le pion désormais libéré.",
        "Continue vers la promotion."
      ],
      "goal": "Une capture diagonale peut débloquer un pion."
    },
    {
      "fen": "k7/8/8/3p4/3PP3/8/7P/K7 b - - 0 1",
      "line": [
        "d5e4",
        "h2h3",
        "e4e3",
        "h3h4",
        "e3e2"
      ],
      "prompts": [
        "Le pion devant toi bloque le passage. Capture en diagonale.",
        "Avance le pion désormais libéré.",
        "Continue vers la promotion."
      ],
      "goal": "Une capture diagonale peut débloquer un pion."
    }
  ],
  "tour-regles": [
    {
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
    {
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
    {
      "fen": "r6k/8/8/2P5/8/8/P7/7K b - - 0 1",
      "line": [
        "a8a5",
        "a2a3",
        "a5c5",
        "a3a4",
        "c5c1"
      ],
      "prompts": [
        "Déplace la tour sur la rangée du pion adverse.",
        "Capture le pion en ligne droite.",
        "Donne un échec sur la dernière rangée."
      ],
      "goal": "La tour combine lignes horizontales et verticales."
    },
    {
      "fen": "7k/8/8/r7/8/8/P7/4K3 b - - 0 1",
      "line": [
        "a5h5",
        "a2a3",
        "h5h1"
      ],
      "prompts": [
        "Transfère la tour latéralement sur la colonne h.",
        "Exploite la nouvelle colonne pour donner échec."
      ],
      "goal": "Le transfert utilise une rangée puis une nouvelle colonne."
    }
  ],
  "tour-capture": [
    {
      "fen": "6k1/8/8/r4p2/8/8/8/R5K1 w - - 0 1",
      "line": [
        "a1a5",
        "g8f7",
        "a5f5"
      ],
      "prompts": [
        "Capture la tour sur ta colonne.",
        "Prends le pion sur la même rangée en donnant échec."
      ],
      "goal": "La première capture est verticale, la seconde horizontale."
    },
    {
      "fen": "6k1/8/8/8/4r3/8/8/R5K1 w - - 0 1",
      "line": [
        "a1a4",
        "g8f7",
        "a4e4"
      ],
      "prompts": [
        "Attaque la tour en rejoignant sa rangée depuis la colonne a.",
        "La tour est restée sur place. Capture-la."
      ],
      "goal": "La tour utilise la quatrième rangée pour atteindre sa cible."
    },
    {
      "fen": "r5k1/8/8/8/R4P2/8/8/6K1 b - - 0 1",
      "line": [
        "a8a4",
        "g1f2",
        "a4f4"
      ],
      "prompts": [
        "Capture la tour sur ta colonne.",
        "Prends le pion sur la même rangée en donnant échec."
      ],
      "goal": "La première capture est verticale, la seconde horizontale."
    },
    {
      "fen": "r5k1/8/8/4R3/8/8/8/6K1 b - - 0 1",
      "line": [
        "a8a5",
        "g1f2",
        "a5e5"
      ],
      "prompts": [
        "Attaque la tour en rejoignant sa rangée depuis la colonne a.",
        "La tour est restée sur place. Capture-la."
      ],
      "goal": "La tour utilise la quatrième rangée pour atteindre sa cible."
    }
  ],
  "fou-regles": [
    {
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
        "Déplace ton fou vers e6, sans changer de couleur de case.",
        "Replace le fou sur c4 pour prolonger la diagonale."
      ],
      "goal": "Le fou reste toujours sur la même couleur de cases."
    },
    {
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
        "Déplace le fou vers e6.",
        "Repositionne-le sur la même couleur, vers d5."
      ],
      "goal": "Une capture du fou suit la diagonale jusqu’à la première cible."
    },
    {
      "fen": "7k/2b5/8/8/5P2/8/P7/7K b - - 0 1",
      "line": [
        "c7f4",
        "a2a3",
        "f4e3",
        "a3a4",
        "e3c5"
      ],
      "prompts": [
        "Capture le pion en diagonale.",
        "Déplace ton fou vers e3, sans changer de couleur de case.",
        "Replace le fou sur c5 pour prolonger la diagonale."
      ],
      "goal": "Le fou reste toujours sur la même couleur de cases."
    },
    {
      "fen": "4k3/2b5/8/8/5R2/8/P7/7K b - - 0 1",
      "line": [
        "c7f4",
        "a2a3",
        "f4e3",
        "a3a4",
        "e3d4"
      ],
      "prompts": [
        "Capture la tour en diagonale.",
        "Déplace le fou vers e3.",
        "Repositionne-le sur la même couleur, vers d4."
      ],
      "goal": "Une capture du fou suit la diagonale jusqu’à la première cible."
    }
  ],
  "fou-capture": [
    {
      "fen": "7k/8/8/5r2/8/3p4/2B5/4K3 w - - 0 1",
      "line": [
        "c2d3",
        "h8g7",
        "d3f5"
      ],
      "prompts": [
        "Commence par prendre le premier obstacle sur ta diagonale.",
        "La cible située derrière est accessible. Prends la tour."
      ],
      "goal": "Les deux prises sur la même diagonale nécessitent deux coups."
    },
    {
      "fen": "7k/p7/8/5p2/8/3b4/2B5/6K1 w - - 0 1",
      "line": [
        "c2d3",
        "a7a6",
        "d3f5"
      ],
      "prompts": [
        "Gagne le fou le plus proche.",
        "Continue sur la même diagonale pour prendre le pion."
      ],
      "goal": "Le fou a dégagé sa propre ligne en prenant la première pièce."
    },
    {
      "fen": "4k3/2b5/3P4/8/5R2/8/8/7K b - - 0 1",
      "line": [
        "c7d6",
        "h1g2",
        "d6f4"
      ],
      "prompts": [
        "Commence par prendre le premier obstacle sur ta diagonale.",
        "La cible située derrière est accessible. Prends la tour."
      ],
      "goal": "Les deux prises sur la même diagonale nécessitent deux coups."
    },
    {
      "fen": "6k1/2b5/3B4/8/5P2/8/P7/7K b - - 0 1",
      "line": [
        "c7d6",
        "a2a3",
        "d6f4"
      ],
      "prompts": [
        "Gagne le fou le plus proche.",
        "Continue sur la même diagonale pour prendre le pion."
      ],
      "goal": "Le fou a dégagé sa propre ligne en prenant la première pièce."
    }
  ],
  "cavalier-regles": [
    {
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
        "Recentre le cavalier sur c4.",
        "Capture le pion a avancé avec le cavalier."
      ],
      "goal": "Le cavalier peut changer de direction à chaque saut."
    },
    {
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
        "Réoriente le cavalier vers d3."
      ],
      "goal": "Le recentrage améliore les options du cavalier."
    },
    {
      "fen": "7k/3p4/3n4/8/4R3/8/P7/7K b - - 0 1",
      "line": [
        "d6e4",
        "a2a3",
        "e4c5",
        "a3a4",
        "c5a4"
      ],
      "prompts": [
        "Capture la tour grâce au saut du cavalier.",
        "Recentre le cavalier sur c5.",
        "Capture le pion a avancé avec le cavalier."
      ],
      "goal": "Le cavalier peut changer de direction à chaque saut."
    },
    {
      "fen": "7k/8/8/8/n7/8/P7/4K3 b - - 0 1",
      "line": [
        "a4c5",
        "a2a3",
        "c5e4",
        "a3a4",
        "e4d6"
      ],
      "prompts": [
        "Recentre le cavalier en quittant la colonne de bord.",
        "Poursuis vers une case centrale.",
        "Réoriente le cavalier vers d6."
      ],
      "goal": "Le recentrage améliore les options du cavalier."
    }
  ],
  "cavalier-capture": [
    {
      "fen": "7k/1p6/8/4r3/8/3N4/3P4/7K w - - 0 1",
      "line": [
        "d3e5",
        "b7b6",
        "e5c4",
        "b6b5",
        "c4a5"
      ],
      "prompts": [
        "Prends la tour en sautant avec le cavalier.",
        "Ramène-le en c4 pour couvrir l’aile.",
        "Saute sur a5 pour revenir au bord."
      ],
      "goal": "La tour a disparu au premier saut. Le cavalier peut ensuite changer de direction."
    },
    {
      "fen": "r3k3/8/4N3/8/8/8/P7/7K w - - 0 1",
      "line": [
        "e6c7",
        "e8d7",
        "c7a8"
      ],
      "prompts": [
        "Donne un échec de cavalier attaquant aussi la tour.",
        "Exploite la fourchette. Capture la tour."
      ],
      "goal": "La parade à l’échec a laissé la tour en prise."
    },
    {
      "fen": "7k/3p4/3n4/8/4R3/8/1P6/7K b - - 0 1",
      "line": [
        "d6e4",
        "b2b3",
        "e4c5",
        "b3b4",
        "c5a4"
      ],
      "prompts": [
        "Prends la tour en sautant avec le cavalier.",
        "Ramène-le en c5 pour couvrir l’aile.",
        "Saute sur a4 pour revenir au bord."
      ],
      "goal": "La tour a disparu au premier saut. Le cavalier peut ensuite changer de direction."
    },
    {
      "fen": "7k/p7/8/8/8/4n3/8/R3K3 b - - 0 1",
      "line": [
        "e3c2",
        "e1d2",
        "c2a1"
      ],
      "prompts": [
        "Donne un échec de cavalier attaquant aussi la tour.",
        "Exploite la fourchette. Capture la tour."
      ],
      "goal": "La parade à l’échec a laissé la tour en prise."
    }
  ],
  "dame-regles": [
    {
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
        "Poursuis par un échec depuis e7."
      ],
      "goal": "La dame alterne les déplacements droits et diagonaux."
    },
    {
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
    {
      "fen": "7k/2q5/8/4R3/8/8/P7/7K b - - 0 1",
      "line": [
        "c7e5",
        "a2a3",
        "e5e1",
        "h1h2",
        "e1e2"
      ],
      "prompts": [
        "Capture la tour en diagonale.",
        "Donne un échec en ligne droite sur la dernière rangée.",
        "Poursuis par un échec depuis e2."
      ],
      "goal": "La dame alterne les déplacements droits et diagonaux."
    },
    {
      "fen": "q6k/8/8/8/8/8/8/4K3 b - - 0 1",
      "line": [
        "a8e8",
        "e1d2",
        "e8d7"
      ],
      "prompts": [
        "Donne échec avec la dame sur la colonne du roi.",
        "Déplace la dame pour donner un échec sur la nouvelle colonne."
      ],
      "goal": "La dame peut changer de ligne pour maintenir une menace."
    }
  ],
  "dame-capture": [
    {
      "fen": "7k/8/8/8/4r3/8/2Q1p3/7K w - - 0 1",
      "line": [
        "c2e4",
        "h8g8",
        "e4e2"
      ],
      "prompts": [
        "Gagne la tour en diagonale.",
        "Récupère le pion sur la colonne de la dame."
      ],
      "goal": "La dame change de direction entre deux prises."
    },
    {
      "fen": "r3k3/8/8/8/2Q5/8/P7/7K w - - 0 1",
      "line": [
        "c4c6",
        "e8f7",
        "c6a8"
      ],
      "prompts": [
        "Donne échec avec la dame tout en menaçant la tour.",
        "Exploite la double attaque. Capture la tour."
      ],
      "goal": "La parade à l’échec a laissé la tour en prise."
    },
    {
      "fen": "7k/2q1P3/8/4R3/8/8/8/7K b - - 0 1",
      "line": [
        "c7e5",
        "h1g1",
        "e5e7"
      ],
      "prompts": [
        "Gagne la tour en diagonale.",
        "Récupère le pion sur la colonne de la dame."
      ],
      "goal": "La dame change de direction entre deux prises."
    },
    {
      "fen": "7k/p7/8/2q5/8/8/8/R3K3 b - - 0 1",
      "line": [
        "c5c3",
        "e1f2",
        "c3a1"
      ],
      "prompts": [
        "Donne échec avec la dame tout en menaçant la tour.",
        "Exploite la double attaque. Capture la tour."
      ],
      "goal": "La parade à l’échec a laissé la tour en prise."
    }
  ],
  "roi-regles": [
    {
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
        "Active ton roi vers le centre sur d4.",
        "Rapproche le roi du pion adverse."
      ],
      "goal": "Le roi doit toujours éviter les cases attaquées."
    },
    {
      "fen": "k3r3/7p/8/8/8/8/8/4K3 w - - 0 1",
      "line": [
        "e1d1",
        "h7h6",
        "d1c2"
      ],
      "prompts": [
        "Quitte la colonne attaquée avec le roi.",
        "Après la réponse adverse, active ton roi vers c2."
      ],
      "goal": "Un déplacement du roi pare l’échec seulement si la destination est sûre."
    },
    {
      "fen": "8/4k3/4P3/8/8/8/P7/7K b - - 0 1",
      "line": [
        "e7e6",
        "a2a3",
        "e6d5",
        "a3a4",
        "d5c4"
      ],
      "prompts": [
        "Prends le pion adjacent non défendu.",
        "Active ton roi vers le centre sur d5.",
        "Rapproche le roi du pion adverse."
      ],
      "goal": "Le roi doit toujours éviter les cases attaquées."
    },
    {
      "fen": "4k3/8/8/8/8/8/7P/K3R3 b - - 0 1",
      "line": [
        "e8d8",
        "h2h3",
        "d8c7"
      ],
      "prompts": [
        "Quitte la colonne attaquée avec le roi.",
        "Après la réponse adverse, active ton roi vers c7."
      ],
      "goal": "Un déplacement du roi pare l’échec seulement si la destination est sûre."
    }
  ],
  "roi-capture": [
    {
      "fen": "7k/8/8/8/3p4/4p3/4K3/8 w - - 0 1",
      "line": [
        "e2d3",
        "h8g7",
        "d3d4"
      ],
      "prompts": [
        "Le pion e3 est défendu. Approche-toi sans le prendre, en d3.",
        "Prends le pion de base sur la colonne d."
      ],
      "goal": "Le roi a attaqué la base de la chaîne en contournant la pointe."
    },
    {
      "fen": "7k/8/8/8/4p3/8/4K3/8 w - - 0 1",
      "line": [
        "e2e3",
        "h8g7",
        "e3e4"
      ],
      "prompts": [
        "Approche ton roi en restant sur la colonne du pion.",
        "Prends le pion que le roi adverse ne défend pas."
      ],
      "goal": "Après cette capture les deux rois restent seuls. La partie est nulle."
    },
    {
      "fen": "8/4k3/4P3/3P4/8/8/8/7K b - - 0 1",
      "line": [
        "e7d6",
        "h1g2",
        "d6d5"
      ],
      "prompts": [
        "Le pion e6 est défendu. Approche-toi sans le prendre, en d6.",
        "Prends le pion de base sur la colonne d."
      ],
      "goal": "Le roi a attaqué la base de la chaîne en contournant la pointe."
    },
    {
      "fen": "8/4k3/8/4P3/8/8/8/7K b - - 0 1",
      "line": [
        "e7e6",
        "h1g2",
        "e6e5"
      ],
      "prompts": [
        "Approche ton roi en restant sur la colonne du pion.",
        "Prends le pion que le roi adverse ne défend pas."
      ],
      "goal": "Après cette capture les deux rois restent seuls. La partie est nulle."
    }
  ],
  "tour-echecs": [
    {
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
    {
      "fen": "7k/1p6/8/8/2p5/8/8/R6K w - - 0 1",
      "line": [
        "a1a4",
        "b7b6",
        "a4c4",
        "b6b5",
        "c4c8"
      ],
      "prompts": [
        "Déplace la tour sur la rangée du pion adverse.",
        "Capture le pion en ligne droite.",
        "Donne un échec sur la dernière rangée."
      ],
      "goal": "La tour combine lignes horizontales et verticales."
    },
    {
      "fen": "r6k/8/8/8/8/8/8/4K3 b - - 0 1",
      "line": [
        "a8e8",
        "e1d2",
        "e8d8"
      ],
      "prompts": [
        "Donne échec sur la colonne du roi adverse.",
        "Change de colonne pour donner un nouvel échec à distance."
      ],
      "goal": "La tour donne échec sur une ligne droite dégagée."
    },
    {
      "fen": "r6k/8/8/2P5/8/8/1P6/7K b - - 0 1",
      "line": [
        "a8a5",
        "b2b3",
        "a5c5",
        "b3b4",
        "c5c1"
      ],
      "prompts": [
        "Déplace la tour sur la rangée du pion adverse.",
        "Capture le pion en ligne droite.",
        "Donne un échec sur la dernière rangée."
      ],
      "goal": "La tour combine lignes horizontales et verticales."
    }
  ],
  "fou-echecs": [
    {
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
    {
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
        "Replace le fou sur c6.",
        "Garde une diagonale active en allant vers d5."
      ],
      "goal": "Un fou actif contrôle des cases depuis une diagonale dégagée."
    },
    {
      "fen": "7k/4b3/8/8/8/8/P7/4K3 b - - 0 1",
      "line": [
        "e7b4",
        "e1f2",
        "b4c5"
      ],
      "prompts": [
        "Donne échec sur la diagonale libre.",
        "Cherche un nouvel échec de fou après le déplacement du roi."
      ],
      "goal": "Les échecs du fou suivent les diagonales."
    },
    {
      "fen": "7k/4b3/8/8/8/8/6P1/4K3 b - - 0 1",
      "line": [
        "e7b4",
        "e1d1",
        "b4c3",
        "g2g3",
        "c3d4"
      ],
      "prompts": [
        "Active le fou sur une diagonale d’échec.",
        "Replace le fou sur c3.",
        "Garde une diagonale active en allant vers d4."
      ],
      "goal": "Un fou actif contrôle des cases depuis une diagonale dégagée."
    }
  ],
  "cavalier-echecs": [
    {
      "fen": "4k3/p7/8/3N4/8/8/8/7K w - - 0 1",
      "line": [
        "d5c7",
        "e8d7",
        "c7a6"
      ],
      "prompts": [
        "Donne échec avec le saut vers c7.",
        "Après la fuite du roi, place le cavalier vers a6."
      ],
      "goal": "Aucune interposition ne peut bloquer le saut du cavalier."
    },
    {
      "fen": "r3k3/8/4N3/8/8/8/7P/6K1 w - - 0 1",
      "line": [
        "e6c7",
        "e8d7",
        "c7a8"
      ],
      "prompts": [
        "Donne un échec de cavalier attaquant aussi la tour.",
        "Exploite la fourchette. Capture la tour."
      ],
      "goal": "La parade à l’échec a laissé la tour en prise."
    },
    {
      "fen": "7k/8/8/8/3n4/8/P7/4K3 b - - 0 1",
      "line": [
        "d4c2",
        "e1d2",
        "c2a3"
      ],
      "prompts": [
        "Donne échec avec le saut vers c2.",
        "Après la fuite du roi, place le cavalier vers a3."
      ],
      "goal": "Aucune interposition ne peut bloquer le saut du cavalier."
    },
    {
      "fen": "6k1/7p/8/8/8/4n3/8/R3K3 b - - 0 1",
      "line": [
        "e3c2",
        "e1d2",
        "c2a1"
      ],
      "prompts": [
        "Donne un échec de cavalier attaquant aussi la tour.",
        "Exploite la fourchette. Capture la tour."
      ],
      "goal": "La parade à l’échec a laissé la tour en prise."
    }
  ],
  "dame-echecs": [
    {
      "fen": "4k3/8/8/8/8/8/P7/Q6K w - - 0 1",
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
    {
      "fen": "7k/1p6/8/8/4r3/8/2Q5/7K w - - 0 1",
      "line": [
        "c2e4",
        "b7b6",
        "e4e8",
        "h8h7",
        "e8e7"
      ],
      "prompts": [
        "Capture la tour en diagonale.",
        "Donne un échec en ligne droite sur la dernière rangée.",
        "Poursuis par un échec depuis e7."
      ],
      "goal": "La dame alterne les déplacements droits et diagonaux."
    },
    {
      "fen": "q6k/p7/8/8/8/8/8/4K3 b - - 0 1",
      "line": [
        "a8e8",
        "e1d2",
        "e8d7"
      ],
      "prompts": [
        "Donne échec avec la dame sur la colonne du roi.",
        "Déplace la dame pour donner un échec sur la nouvelle colonne."
      ],
      "goal": "La dame peut changer de ligne pour maintenir une menace."
    },
    {
      "fen": "7k/2q5/8/4R3/8/8/1P6/7K b - - 0 1",
      "line": [
        "c7e5",
        "b2b3",
        "e5e1",
        "h1h2",
        "e1e2"
      ],
      "prompts": [
        "Capture la tour en diagonale.",
        "Donne un échec en ligne droite sur la dernière rangée.",
        "Poursuis par un échec depuis e2."
      ],
      "goal": "La dame alterne les déplacements droits et diagonaux."
    }
  ],
  "parer-echecs": [
    {
      "fen": "4r1k1/8/8/8/8/8/8/4K2R w - - 0 1",
      "line": [
        "e1f1",
        "e8f8",
        "f1g2"
      ],
      "prompts": [
        "Fuis vers la tour alliée en restant sur la même rangée.",
        "La tour adverse te suit. Écarte-toi en diagonale vers g2."
      ],
      "goal": "À chaque échec, il faut rechercher une nouvelle case hors de la colonne attaquée."
    },
    {
      "fen": "k7/p7/8/8/8/8/4r3/4K3 w - - 0 1",
      "line": [
        "e1e2",
        "a8b7",
        "e2d3"
      ],
      "prompts": [
        "Capture la pièce qui donne échec.",
        "Une fois l’échec paré, active ton roi vers d3."
      ],
      "goal": "La priorité est de supprimer l’échec avant de poursuivre le plan."
    },
    {
      "fen": "4k2r/8/8/8/8/8/8/4R1K1 b - - 0 1",
      "line": [
        "e8f8",
        "e1f1",
        "f8g7"
      ],
      "prompts": [
        "Fuis vers la tour alliée en restant sur la même rangée.",
        "La tour adverse te suit. Écarte-toi en diagonale vers g7."
      ],
      "goal": "À chaque échec, il faut rechercher une nouvelle case hors de la colonne attaquée."
    },
    {
      "fen": "4k3/4R3/8/8/8/8/P7/K7 b - - 0 1",
      "line": [
        "e8e7",
        "a1b2",
        "e7d6"
      ],
      "prompts": [
        "Capture la pièce qui donne échec.",
        "Une fois l’échec paré, active ton roi vers d6."
      ],
      "goal": "La priorité est de supprimer l’échec avant de poursuivre le plan."
    }
  ],
  "echec-fuite": [
    {
      "fen": "k7/8/8/8/8/8/4r2P/4K3 w - - 0 1",
      "line": [
        "e1e2",
        "a8b7",
        "e2d3"
      ],
      "prompts": [
        "Capture la pièce qui donne échec.",
        "Une fois l’échec paré, active ton roi vers d3."
      ],
      "goal": "La priorité est de supprimer l’échec avant de poursuivre le plan."
    },
    {
      "fen": "7k/7p/8/8/8/8/3r4/3K4 w - - 0 1",
      "line": [
        "d1d2",
        "h8g7",
        "d2e3"
      ],
      "prompts": [
        "Capture la pièce qui donne échec.",
        "Une fois l’échec paré, active ton roi vers e3."
      ],
      "goal": "La priorité est de supprimer l’échec avant de poursuivre le plan."
    },
    {
      "fen": "4k3/4R2p/8/8/8/8/8/K7 b - - 0 1",
      "line": [
        "e8e7",
        "a1b2",
        "e7d6"
      ],
      "prompts": [
        "Capture la pièce qui donne échec.",
        "Une fois l’échec paré, active ton roi vers d6."
      ],
      "goal": "La priorité est de supprimer l’échec avant de poursuivre le plan."
    },
    {
      "fen": "3k4/3R4/8/8/8/8/7P/7K b - - 0 1",
      "line": [
        "d8d7",
        "h1g2",
        "d7e6"
      ],
      "prompts": [
        "Capture la pièce qui donne échec.",
        "Une fois l’échec paré, active ton roi vers e6."
      ],
      "goal": "La priorité est de supprimer l’échec avant de poursuivre le plan."
    }
  ],
  "roque": [
    {
      "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      "line": [
        "e1g1",
        "g8f6",
        "d2d3",
        "d7d6",
        "b1c3"
      ],
      "prompts": [
        "Fais le petit roque.",
        "Défends le pion e4 avec un pion voisin.",
        "Développe ton dernier cavalier vers le centre."
      ],
      "goal": "Le roque protège le roi. Les pions et le cavalier stabilisent le centre."
    },
    {
      "fen": "r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/R3KB1R w KQ - 3 9",
      "line": [
        "e1c1",
        "c8d7",
        "c1b1"
      ],
      "prompts": [
        "Roque du côté dame.",
        "Rapproche ensuite le roi du coin pour libérer la colonne c."
      ],
      "goal": "Le roi a quitté la colonne semi-ouverte sur laquelle une tour noire pourrait arriver."
    },
    {
      "fen": "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQ1RK1 b kq - 0 5",
      "line": [
        "e8g8",
        "b1c3",
        "d7d6"
      ],
      "prompts": [
        "Roque du même côté que les Blancs.",
        "Soutiens le pion e5 avec le pion d."
      ],
      "goal": "Le roi à l’abri permet de consacrer le coup suivant au centre."
    },
    {
      "fen": "r3kb1r/pp1n1ppp/2p1pn2/q4b2/2BP1B2/2N2N2/PPP2PPP/R2QR1K1 b kq - 3 9",
      "line": [
        "e8c8",
        "f4g5",
        "c8b8"
      ],
      "prompts": [
        "Vérifie le passage, puis effectue le grand roque.",
        "Déplace ton roi vers le coin en restant sur la même rangée."
      ],
      "goal": "Après le roque, le roi se rapproche du coin et protège a7."
    }
  ],
  "en-passant": [
    {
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
    {
      "fen": "7k/8/8/4Pp2/4K3/8/8/8 w - f6 0 1",
      "line": [
        "e5f6",
        "h8g8",
        "e4f5"
      ],
      "prompts": [
        "Le pion f vient de faire un double pas. Prends-le en passant.",
        "Garde ton roi derrière ton pion en venant sur f5."
      ],
      "goal": "La prise retire le pion f5. Ton roi peut maintenant rejoindre cette case."
    },
    {
      "fen": "7k/p7/8/8/3Pp3/8/8/7K b - d3 0 2",
      "line": [
        "e4d3",
        "h1g2",
        "d3d2",
        "g2f2",
        "d2d1q"
      ],
      "prompts": [
        "Prends en passant immédiatement.",
        "Avance le pion passé.",
        "Promeus en dame."
      ],
      "goal": "Le droit de prise en passant est immédiat."
    },
    {
      "fen": "8/8/8/4k3/4pP2/8/8/7K b - f3 0 1",
      "line": [
        "e4f3",
        "h1g1",
        "e5f4"
      ],
      "prompts": [
        "Le pion f vient de faire un double pas. Prends-le en passant.",
        "Garde ton roi derrière ton pion en venant sur f4."
      ],
      "goal": "La prise retire le pion f4. Ton roi peut maintenant rejoindre cette case."
    }
  ],
  "promotion": [
    {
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
        "Descends la dame d’une rangée vers ton camp pour donner un nouvel échec.",
        "Capture le pion éloigné."
      ],
      "goal": "Après la promotion, exploite la portée de la nouvelle pièce."
    },
    {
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
    {
      "fen": "7k/8/8/8/8/8/P3p3/7K b - - 0 1",
      "line": [
        "e2e1q",
        "h1h2",
        "e1e2",
        "h2g3",
        "e2a2"
      ],
      "prompts": [
        "Promeus en dame (avec échec).",
        "Descends la dame d’une rangée vers ton camp pour donner un nouvel échec.",
        "Capture le pion éloigné."
      ],
      "goal": "Après la promotion, exploite la portée de la nouvelle pièce."
    },
    {
      "fen": "7k/8/8/8/4p3/8/P7/7K b - - 0 1",
      "line": [
        "e4e3",
        "a2a3",
        "e3e2",
        "a3a4",
        "e2e1q"
      ],
      "prompts": [
        "Avance le pion passé e.",
        "Poursuis jusqu’à l’avant-dernière rangée.",
        "Promeus le pion en dame."
      ],
      "goal": "Calcule le nombre de temps nécessaires à la promotion."
    }
  ],
  "promotion-tour": [
    {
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
        "Recule la tour d’une case vers ton camp pour donner un échec sur la rangée du roi.",
        "Capture le pion sur cette rangée."
      ],
      "goal": "La tour promue agit sur les rangées et colonnes."
    },
    {
      "fen": "k7/3P3p/8/8/8/8/8/K7 w - - 0 1",
      "line": [
        "d7d8r",
        "a8a7",
        "d8d7",
        "a7b6",
        "d7h7"
      ],
      "prompts": [
        "Promeus en tour avec échec.",
        "Recule la tour d’une case vers ton camp pour donner un échec sur la rangée du roi.",
        "Capture le pion sur cette rangée."
      ],
      "goal": "La tour promue agit sur les rangées et colonnes."
    },
    {
      "fen": "7k/8/8/8/8/8/P3p3/7K b - - 0 1",
      "line": [
        "e2e1r",
        "h1h2",
        "e1e2",
        "h2g3",
        "e2a2"
      ],
      "prompts": [
        "Promeus en tour avec échec.",
        "Recule la tour d’une case vers ton camp pour donner un échec sur la rangée du roi.",
        "Capture le pion sur cette rangée."
      ],
      "goal": "La tour promue agit sur les rangées et colonnes."
    },
    {
      "fen": "k7/8/8/8/8/8/3p3P/K7 b - - 0 1",
      "line": [
        "d2d1r",
        "a1a2",
        "d1d2",
        "a2b3",
        "d2h2"
      ],
      "prompts": [
        "Promeus en tour avec échec.",
        "Recule la tour d’une case vers ton camp pour donner un échec sur la rangée du roi.",
        "Capture le pion sur cette rangée."
      ],
      "goal": "La tour promue agit sur les rangées et colonnes."
    }
  ],
  "promotion-fou": [
    {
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
        "Active le fou sur g6.",
        "Reviens sur d3, sur la même diagonale."
      ],
      "goal": "Un fou promu conserve les règles du fou."
    },
    {
      "fen": "k7/3P3p/8/8/8/8/8/K7 w - - 0 1",
      "line": [
        "d7d8b",
        "h7h6",
        "d8b6",
        "h6h5",
        "b6e3"
      ],
      "prompts": [
        "Choisis une promotion en fou.",
        "Active le fou sur b6.",
        "Reviens sur e3, sur la même diagonale."
      ],
      "goal": "Un fou promu conserve les règles du fou."
    },
    {
      "fen": "7k/8/8/8/8/8/P3p3/7K b - - 0 1",
      "line": [
        "e2e1b",
        "a2a3",
        "e1g3",
        "a3a4",
        "g3d6"
      ],
      "prompts": [
        "Choisis une promotion en fou.",
        "Active le fou sur g3.",
        "Reviens sur d6, sur la même diagonale."
      ],
      "goal": "Un fou promu conserve les règles du fou."
    },
    {
      "fen": "k7/8/8/8/8/8/3p3P/K7 b - - 0 1",
      "line": [
        "d2d1b",
        "h2h3",
        "d1b3",
        "h3h4",
        "b3e6"
      ],
      "prompts": [
        "Choisis une promotion en fou.",
        "Active le fou sur b3.",
        "Reviens sur e6, sur la même diagonale."
      ],
      "goal": "Un fou promu conserve les règles du fou."
    }
  ],
  "promotion-cavalier": [
    {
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
        "Saute sur c7.",
        "Recentre le cavalier sur d5."
      ],
      "goal": "Le cavalier promu utilise le déplacement en L."
    },
    {
      "fen": "k7/3P3p/8/8/8/8/8/K7 w - - 0 1",
      "line": [
        "d7d8n",
        "h7h6",
        "d8f7",
        "h6h5",
        "f7e5"
      ],
      "prompts": [
        "Sous-promeus en cavalier.",
        "Saute sur f7.",
        "Recentre le cavalier sur e5."
      ],
      "goal": "Le cavalier promu utilise le déplacement en L."
    },
    {
      "fen": "7k/8/8/8/8/8/P3p3/7K b - - 0 1",
      "line": [
        "e2e1n",
        "a2a3",
        "e1c2",
        "a3a4",
        "c2d4"
      ],
      "prompts": [
        "Sous-promeus en cavalier.",
        "Saute sur c2.",
        "Recentre le cavalier sur d4."
      ],
      "goal": "Le cavalier promu utilise le déplacement en L."
    },
    {
      "fen": "k7/8/8/8/8/8/3p3P/K7 b - - 0 1",
      "line": [
        "d2d1n",
        "h2h3",
        "d1f2",
        "h3h4",
        "f2e4"
      ],
      "prompts": [
        "Sous-promeus en cavalier.",
        "Saute sur f2.",
        "Recentre le cavalier sur e4."
      ],
      "goal": "Le cavalier promu utilise le déplacement en L."
    }
  ],
  "centre": [
    {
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
    {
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
    {
      "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
      "line": [
        "e7e5",
        "g1f3",
        "b8c6",
        "d2d4",
        "e5d4"
      ],
      "prompts": [
        "Occupe le centre avec ton pion e.",
        "Défends ce pion par un cavalier.",
        "Prends le pion qui vient de contester ton centre."
      ],
      "goal": "La reprise centrale ouvre des lignes. Le cavalier contrôle aussi d4."
    },
    {
      "fen": "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 1",
      "line": [
        "d7d5",
        "c2c4",
        "e7e6",
        "b1c3",
        "g8f6"
      ],
      "prompts": [
        "Occupe le centre avec le pion d.",
        "Soutiens le centre avec le pion e.",
        "Ajoute un défenseur au pion d avec un cavalier."
      ],
      "goal": "Le pion e6 et le cavalier f6 défendent tous deux d5."
    }
  ],
  "developpement": [
    {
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
    {
      "fen": "rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2",
      "line": [
        "b1c3",
        "e7e5",
        "g1f3",
        "b8c6",
        "f1b5"
      ],
      "prompts": [
        "Développe le cavalier de la dame pour protéger le pion e.",
        "Développe le cavalier du roi en attaquant le pion ennemi.",
        "Sors le fou en visant le cavalier qui défend le centre."
      ],
      "goal": "Développement et protection se combinent."
    },
    {
      "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
      "line": [
        "b8c6",
        "f1c4",
        "g8f6"
      ],
      "prompts": [
        "Défends le pion attaqué avec ton cavalier dame.",
        "Avec le second cavalier, attaque e4."
      ],
      "goal": "Tu as développé deux pièces avec deux fonctions différentes."
    },
    {
      "fen": "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 1",
      "line": [
        "g8f6",
        "c2c4",
        "e7e6",
        "b1c3",
        "f8b4"
      ],
      "prompts": [
        "Empêche la poussée libre en e4 avec le cavalier du roi.",
        "Libère le fou f8 par un pas du pion e.",
        "Sors ce fou pour clouer le cavalier."
      ],
      "goal": "Le cavalier contrôle e4 et le fou limite le cavalier qui soutient cette case."
    }
  ],
  "open-fou-roi": [
    {
      "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2",
      "line": [
        "f1c4",
        "g8f6",
        "d2d3"
      ],
      "prompts": [
        "Vise le pion f7 avec ton fou.",
        "Défends le pion menacé par un pas du pion d."
      ],
      "goal": "Le pion e4 est protégé contre le cavalier f6."
    },
    {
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
    {
      "fen": "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
      "line": [
        "f8c5",
        "d2d3",
        "d7d6"
      ],
      "prompts": [
        "Vise la diagonale de f2.",
        "Soutiens ton pion e5 avec le pion d."
      ],
      "goal": "La diagonale du fou c8 vient de s’ouvrir."
    },
    {
      "fen": "rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2",
      "line": [
        "g8f6",
        "d2d3",
        "f8c5"
      ],
      "prompts": [
        "Attaque e4 avec ton cavalier.",
        "Sors le fou du roi sur la diagonale de f2."
      ],
      "goal": "Le cavalier et le fou ont dégagé le petit roque."
    }
  ],
  "open-pion-d": [
    {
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
    {
      "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      "line": [
        "d2d4",
        "g8f6",
        "g1f3",
        "g7g6",
        "c1f4"
      ],
      "prompts": [
        "Occupe d4.",
        "Développe le cavalier qui défend ce pion.",
        "Sors le fou de la dame en f4."
      ],
      "goal": "Tu conserves le centre en développant une pièce de chaque aile."
    },
    {
      "fen": "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 1",
      "line": [
        "d7d5",
        "g1f3",
        "g8f6",
        "c1f4",
        "e7e6"
      ],
      "prompts": [
        "Avance ton pion d de deux cases.",
        "Ajoute un défenseur à d5 avec un cavalier.",
        "Renforce d5 par un pion de la colonne e."
      ],
      "goal": "Deux défenseurs se complètent en d5."
    },
    {
      "fen": "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2",
      "line": [
        "d7d5",
        "c4d5",
        "f6d5"
      ],
      "prompts": [
        "Conteste le centre par le double pas du pion d.",
        "Reprends avec le cavalier déjà développé."
      ],
      "goal": "Le cavalier reprend en d5 et occupe le centre."
    }
  ],
  "open-fou-dame": [
    {
      "fen": "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq d6 0 2",
      "line": [
        "c1f4",
        "c7c5",
        "e2e3"
      ],
      "prompts": [
        "Place le fou de la dame en f4.",
        "Protège d4 en libérant ton second fou."
      ],
      "goal": "La chaîne est établie sans bloquer le fou de cases noires."
    },
    {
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
    {
      "fen": "rnbqkbnr/ppp1pppp/8/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq - 1 2",
      "line": [
        "c8f5",
        "e2e3",
        "e7e6"
      ],
      "prompts": [
        "Réponds au développement du fou par le même plan.",
        "Prépare la sortie de l’autre fou avec le pion e."
      ],
      "goal": "Les deux camps ont sorti leur fou de la dame hors de la chaîne."
    },
    {
      "fen": "rnbqkb1r/pp2pppp/2p2n2/8/P1pP4/2N2N2/1P2PPPP/R1BQKB1R b KQkq a3 0 5",
      "line": [
        "c8f5",
        "e2e3",
        "e7e6"
      ],
      "prompts": [
        "Développe le fou de la dame sur la colonne f.",
        "Ouvre le passage de l’autre fou."
      ],
      "goal": "Le fou de la dame surveille e4 avant que e6 soit joué."
    }
  ],
  "open-groque": [
    {
      "fen": "rnbq1rk1/pp2ppbp/3p1np1/8/3NP3/2N1BP2/PPP3PP/R2QKB1R w KQ - 1 8",
      "line": [
        "d1d2",
        "b8c6",
        "e1c1"
      ],
      "prompts": [
        "Libère d1 en reliant la dame au fou e3.",
        "Effectue maintenant le grand roque."
      ],
      "goal": "La dame est sortie du chemin. La tour rejoint la colonne d."
    },
    {
      "fen": "r1bq1rk1/pppp1ppp/2n2n2/2b5/4P3/2N1B3/PPP2PPP/R2QKBNR w KQ - 5 7",
      "line": [
        "d1d2",
        "d7d6",
        "e1c1"
      ],
      "prompts": [
        "Libère la case de la dame sur la colonne d.",
        "Roque du côté dame."
      ],
      "goal": "Les deux rois se trouvent sur des ailes opposées."
    },
    {
      "fen": "rn2kb1r/pp3ppp/2p1pn2/q4b2/2BP4/2N2N2/PPP2PPP/R1BQR1K1 b kq - 1 8",
      "line": [
        "b8d7",
        "c1f4",
        "e8c8"
      ],
      "prompts": [
        "Sors le cavalier b8 vers d7 pour libérer le passage.",
        "Termine la préparation par le grand roque."
      ],
      "goal": "La tour passe par b8, le roi traverse d8 et termine en c8."
    },
    {
      "fen": "r3kb1r/ppp1pppp/2n2n2/q7/3P2b1/2N2N2/PPP1BPPP/R1BQ1RK1 b kq - 6 7",
      "line": [
        "e8c8",
        "c1e3",
        "e7e6"
      ],
      "prompts": [
        "Vérifie le trajet et effectue le grand roque.",
        "Ouvre la diagonale de ton dernier fou avec le pion e."
      ],
      "goal": "Les Noirs peuvent poursuivre leur développement après la mise à l’abri du roi."
    }
  ],
  "open-fianchetto": [
    {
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
    {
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
    {
      "fen": "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2",
      "line": [
        "g7g6",
        "b1c3",
        "f8g7",
        "e2e4",
        "e8g8"
      ],
      "prompts": [
        "Prépare le fianchetto côté roi.",
        "Occupe la case libérée avec le fou.",
        "Roque du côté du fianchetto."
      ],
      "goal": "Le fou vise la grande diagonale, temporairement coupée par le cavalier f6."
    },
    {
      "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
      "line": [
        "b7b6",
        "d2d4",
        "c8b7"
      ],
      "prompts": [
        "Prépare le fianchetto côté dame.",
        "Développe le fou face au centre blanc."
      ],
      "goal": "Le fou b7 attaque le pion e4."
    }
  ],
  "open-preparer-c": [
    {
      "fen": "rnbqkb1r/ppp2ppp/4pn2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq - 0 4",
      "line": [
        "c2c3",
        "f8d6",
        "b1d2"
      ],
      "prompts": [
        "Soutiens d4 avec le pion c.",
        "Développe le cavalier en d2, devant ta dame."
      ],
      "goal": "Le cavalier a choisi d2 car le pion occupe c3."
    },
    {
      "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      "line": [
        "c2c3",
        "g8f6",
        "d2d3"
      ],
      "prompts": [
        "Prépare un futur d4 avec le pion c.",
        "Choisis d’abord le soutien prudent de e4 par un pas du pion d."
      ],
      "goal": "Tu gardes la possibilité de pousser d4 plus tard."
    },
    {
      "fen": "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2",
      "line": [
        "c7c6",
        "g1f3",
        "g8f6"
      ],
      "prompts": [
        "Renforce d5 avec le pion c.",
        "Développe le cavalier du roi vers le centre."
      ],
      "goal": "Cette structure de la défense slave laisse sortir le fou c8."
    },
    {
      "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
      "line": [
        "c7c6",
        "d2d4",
        "d7d5"
      ],
      "prompts": [
        "Prépare la poussée centrale en avançant le pion c d’une case.",
        "Avance le pion d de deux cases."
      ],
      "goal": "Le pion c6 soutient d5 dans la défense Caro-Kann."
    }
  ],
  "open-recuperer-centre": [
    {
      "fen": "rnbqkb1r/ppp2ppp/4pn2/2Pp4/3P4/8/PP2PPPP/RNBQKBNR w KQkq - 1 4",
      "line": [
        "g1f3",
        "f8c5",
        "d4c5"
      ],
      "prompts": [
        "Développe le cavalier du roi.",
        "Le fou vient de prendre en c5. Reprends avec le pion d."
      ],
      "goal": "La reprise éloigne le pion d du centre et gagne le fou dans cet exemple."
    },
    {
      "fen": "r1bqkbnr/pppp1ppp/2n5/8/3pP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 4",
      "line": [
        "f3d4",
        "c6d4",
        "d1d4"
      ],
      "prompts": [
        "Reprends avec ton cavalier déjà sorti.",
        "Récupère le cavalier adverse avec la dame."
      ],
      "goal": "Le premier choix de reprise a permis un second échange en d4."
    },
    {
      "fen": "rnbqkbnr/pp2pppp/8/2pp4/3P4/4PN2/PPP2PPP/RNBQKB1R b KQkq - 0 3",
      "line": [
        "c5c4",
        "f1c4",
        "d5c4"
      ],
      "prompts": [
        "Gagne de l’espace en poussant le pion c.",
        "Reprends le fou avec le pion d."
      ],
      "goal": "Vérifie la possibilité de reprendre avant d’accepter une capture sur l’aile."
    },
    {
      "fen": "r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq d3 0 3",
      "line": [
        "e5d4",
        "f3d4",
        "g8f6"
      ],
      "prompts": [
        "Prends le pion d avec le pion e.",
        "Après la reprise, développe un cavalier contre e4."
      ],
      "goal": "L’échange a modifié la structure. Le cavalier f6 s’active avec une menace."
    }
  ],
  "v5-cavalier-centre": [
    {
      "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      "line": [
        "g1f3",
        "d7d5",
        "d2d4"
      ],
      "prompts": [
        "Développe ton cavalier du roi vers f3.",
        "Occupe d4 pour contester le pion adverse."
      ],
      "goal": "Développement puis occupation du centre."
    },
    {
      "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      "line": [
        "g1f3",
        "g8f6",
        "c2c4"
      ],
      "prompts": [
        "Développe ton cavalier du roi.",
        "Avance le pion c de deux cases pour contrôler d5."
      ],
      "goal": "Contrôler le centre à distance après le développement."
    },
    {
      "fen": "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 1",
      "line": [
        "g8f6",
        "c2c4",
        "g7g6",
        "b1c3",
        "f8g7"
      ],
      "prompts": [
        "Développe un cavalier qui contrôle e4.",
        "Prépare le fianchetto côté roi.",
        "Sors ton fou sur la grande diagonale."
      ],
      "goal": "Le cavalier et le fou permettent de préparer le roque avant de choisir une poussée centrale."
    },
    {
      "fen": "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR b KQkq c3 0 1",
      "line": [
        "g8f6",
        "b1c3",
        "d7d5"
      ],
      "prompts": [
        "Contrôle d5 avec le cavalier du roi.",
        "Avance ensuite le pion d de deux cases."
      ],
      "goal": "Le cavalier protège le pion placé sur d5."
    }
  ],
  "prise": [
    {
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
        "Retire le fou sur une diagonale sûre vers c4.",
        "Place le fou sur b5."
      ],
      "goal": "Identifie la pièce gratuite et vérifie que le fou reste en sécurité."
    },
    {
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
    {
      "fen": "7k/8/8/2b5/8/8/P4R2/K7 b - - 0 1",
      "line": [
        "c5f2",
        "a2a3",
        "f2c5",
        "a3a4",
        "c5b4"
      ],
      "prompts": [
        "Capture la tour non protégée avec le fou.",
        "Retire le fou sur une diagonale sûre vers c5.",
        "Place le fou sur b4."
      ],
      "goal": "Identifie la pièce gratuite et vérifie que le fou reste en sécurité."
    },
    {
      "fen": "r3k3/8/8/8/R7/8/7P/4K3 b - - 0 1",
      "line": [
        "a8a4",
        "h2h3",
        "a4a2",
        "h3h4",
        "a2a1"
      ],
      "prompts": [
        "Prends la tour adverse sur la colonne ouverte.",
        "Remonte la colonne vers l’avant-dernière rangée.",
        "Donne un échec en ligne droite."
      ],
      "goal": "La tour capture sur une ligne sans obstacle."
    }
  ],
  "mat": [
    {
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
    {
      "fen": "k7/8/8/1K6/8/8/8/7R w - - 0 1",
      "line": [
        "b5b6",
        "a8b8",
        "h1h8"
      ],
      "prompts": [
        "Place le roi sur b6 pour contrôler les cases de fuite.",
        "Utilise la tour pour mater sur la dernière rangée."
      ],
      "goal": "Le roi contrôle les sorties et la tour réalise le mat."
    },
    {
      "fen": "8/8/8/8/8/4qk2/P7/7K b - - 0 1",
      "line": [
        "e3e2",
        "h1g1",
        "e2g2"
      ],
      "prompts": [
        "Place la dame sur l’avant-dernière rangée sans faire pat.",
        "Donne mat en plaçant la dame sous la protection de ton roi."
      ],
      "goal": "La dame est soutenue par le roi allié."
    },
    {
      "fen": "7r/8/8/8/1k6/8/8/K7 b - - 0 1",
      "line": [
        "b4b3",
        "a1b1",
        "h8h1"
      ],
      "prompts": [
        "Place le roi sur b3 pour contrôler les cases de fuite.",
        "Utilise la tour pour mater sur la dernière rangée."
      ],
      "goal": "Le roi contrôle les sorties et la tour réalise le mat."
    }
  ],
  "capture-echec": [
    {
      "fen": "k7/8/8/8/8/8/4r3/4K2R w - - 0 1",
      "line": [
        "e1e2",
        "a8b7",
        "h1b1"
      ],
      "prompts": [
        "Capture l’attaquant avec ton roi.",
        "Donne maintenant échec sur la colonne du roi adverse."
      ],
      "goal": "Après la capture, la tour restante peut s’activer."
    },
    {
      "fen": "k7/8/8/8/8/4r3/P7/4KN2 w - - 0 1",
      "line": [
        "f1e3",
        "a8b7",
        "e3d5"
      ],
      "prompts": [
        "Capture la tour qui donne échec avec le cavalier.",
        "Recentre le cavalier sur d5."
      ],
      "goal": "La capture supprime l’échec. On peut ensuite reprendre le développement."
    },
    {
      "fen": "4k2r/4R3/8/8/8/8/8/K7 b - - 0 1",
      "line": [
        "e8e7",
        "a1b2",
        "h8b8"
      ],
      "prompts": [
        "Capture l’attaquant avec ton roi.",
        "Donne maintenant échec sur la colonne du roi adverse."
      ],
      "goal": "Après la capture, la tour restante peut s’activer."
    },
    {
      "fen": "4kn2/p7/4R3/8/8/8/8/K7 b - - 0 1",
      "line": [
        "f8e6",
        "a1b2",
        "e6d4"
      ],
      "prompts": [
        "Capture la tour qui donne échec avec le cavalier.",
        "Recentre le cavalier sur d4."
      ],
      "goal": "La capture supprime l’échec. On peut ensuite reprendre le développement."
    }
  ],
  "interposition": [
    {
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
    {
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
    {
      "fen": "4k3/3b1p2/8/8/8/8/7P/K3R3 b - - 0 1",
      "line": [
        "d7e6",
        "e1e6",
        "f7e6"
      ],
      "prompts": [
        "Interpose le fou soutenu par le pion sur la colonne attaquée.",
        "Reprends la tour adverse avec le pion qui soutenait le fou."
      ],
      "goal": "Une interposition protégée permet parfois un échange favorable."
    },
    {
      "fen": "4k3/r7/8/8/8/8/7P/1K2R3 b - - 0 1",
      "line": [
        "a7e7",
        "e1e7",
        "e8e7"
      ],
      "prompts": [
        "Interpose la tour sur la colonne du roi.",
        "Reprends la tour adverse si la case est sûre."
      ],
      "goal": "L’interposition peut conduire à un échange."
    }
  ],
  "defense-interposer-fou": [
    {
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
    {
      "fen": "7k/p7/8/3B4/6b1/8/6P1/3K4 w - - 0 1",
      "line": [
        "d5f3",
        "g4f3",
        "g2f3"
      ],
      "prompts": [
        "Interpose le fou sur la diagonale attaquée.",
        "Reprends le fou adverse avec le pion qui protégeait la case."
      ],
      "goal": "Un fou interposé et protégé peut permettre un échange équilibré."
    },
    {
      "fen": "4k3/1p6/8/1B6/4b3/8/7P/K7 b - - 0 1",
      "line": [
        "e4c6",
        "b5c6",
        "b7c6"
      ],
      "prompts": [
        "Interpose le fou sur la diagonale attaquée.",
        "Reprends le fou adverse avec le pion qui protégeait la case."
      ],
      "goal": "Un fou interposé et protégé peut permettre un échange équilibré."
    },
    {
      "fen": "3k4/6p1/8/6B1/3b4/8/P7/7K b - - 0 1",
      "line": [
        "d4f6",
        "g5f6",
        "g7f6"
      ],
      "prompts": [
        "Interpose le fou sur la diagonale attaquée.",
        "Reprends le fou adverse avec le pion qui protégeait la case."
      ],
      "goal": "Un fou interposé et protégé peut permettre un échange équilibré."
    }
  ],
  "defense-tour": [
    {
      "fen": "1k2r3/8/8/8/8/8/R6P/4K3 w - - 0 1",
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
    {
      "fen": "3r2k1/p7/8/8/8/8/7R/3K4 w - - 0 1",
      "line": [
        "h2d2",
        "d8d2",
        "d1d2"
      ],
      "prompts": [
        "Interpose la tour sur la colonne du roi.",
        "Reprends la tour adverse si la case est sûre."
      ],
      "goal": "L’interposition peut conduire à un échange."
    },
    {
      "fen": "4k3/r6p/8/8/8/8/8/1K2R3 b - - 0 1",
      "line": [
        "a7e7",
        "e1e7",
        "e8e7"
      ],
      "prompts": [
        "Interpose la tour sur la colonne du roi.",
        "Reprends la tour adverse si la case est sûre."
      ],
      "goal": "L’interposition peut conduire à un échange."
    },
    {
      "fen": "3k4/7r/8/8/8/8/P7/3R2K1 b - - 0 1",
      "line": [
        "h7d7",
        "d1d7",
        "d8d7"
      ],
      "prompts": [
        "Interpose la tour sur la colonne du roi.",
        "Reprends la tour adverse si la case est sûre."
      ],
      "goal": "L’interposition peut conduire à un échange."
    }
  ],
  "defense-cavalier": [
    {
      "fen": "k7/8/8/8/8/4r3/1P6/4KN2 w - - 0 1",
      "line": [
        "f1e3",
        "a8b7",
        "e3d5"
      ],
      "prompts": [
        "Capture la tour qui donne échec avec le cavalier.",
        "Recentre le cavalier sur d5."
      ],
      "goal": "La capture supprime l’échec. On peut ensuite reprendre le développement."
    },
    {
      "fen": "7k/8/8/8/8/3r4/7P/2NK4 w - - 0 1",
      "line": [
        "c1d3",
        "h8g7",
        "d3e5"
      ],
      "prompts": [
        "Capture la tour qui donne échec avec le cavalier.",
        "Recentre le cavalier sur e5."
      ],
      "goal": "La capture supprime l’échec. On peut ensuite reprendre le développement."
    },
    {
      "fen": "4kn2/1p6/4R3/8/8/8/8/K7 b - - 0 1",
      "line": [
        "f8e6",
        "a1b2",
        "e6d4"
      ],
      "prompts": [
        "Capture la tour qui donne échec avec le cavalier.",
        "Recentre le cavalier sur d4."
      ],
      "goal": "La capture supprime l’échec. On peut ensuite reprendre le développement."
    },
    {
      "fen": "2nk4/7p/3R4/8/8/8/8/7K b - - 0 1",
      "line": [
        "c8d6",
        "h1g2",
        "d6e4"
      ],
      "prompts": [
        "Capture la tour qui donne échec avec le cavalier.",
        "Recentre le cavalier sur e4."
      ],
      "goal": "La capture supprime l’échec. On peut ensuite reprendre le développement."
    }
  ],
  "v5-contre-echec": [
    {
      "fen": "4k3/8/8/8/8/8/4r3/4K2R w - - 0 1",
      "line": [
        "e1e2",
        "e8d7",
        "h1h7"
      ],
      "prompts": [
        "Capture la tour non protégée qui donne échec.",
        "Après la réponse illustrée, donne échec avec ta tour sur h7."
      ],
      "goal": "Neutraliser l’échec puis donner un nouvel échec."
    },
    {
      "fen": "4k3/8/8/8/8/8/3r4/3K3R w - - 0 1",
      "line": [
        "d1d2",
        "e8e7",
        "h1h7"
      ],
      "prompts": [
        "Capture l’attaquant non protégé avec ton roi.",
        "Donne échec sur la rangée du roi adverse avec ta tour."
      ],
      "goal": "Reprendre l’initiative seulement après avoir retrouvé la sécurité."
    },
    {
      "fen": "4k2r/4R3/8/8/8/8/8/4K3 b - - 0 1",
      "line": [
        "e8e7",
        "e1d2",
        "h8h2"
      ],
      "prompts": [
        "Capture la tour non protégée qui donne échec.",
        "Après la réponse illustrée, donne échec avec ta tour sur h2."
      ],
      "goal": "Neutraliser l’échec puis donner un nouvel échec."
    },
    {
      "fen": "3k3r/3R4/8/8/8/8/8/4K3 b - - 0 1",
      "line": [
        "d8d7",
        "e1e2",
        "h8h2"
      ],
      "prompts": [
        "Capture l’attaquant non protégé avec ton roi.",
        "Donne échec sur la rangée du roi adverse avec ta tour."
      ],
      "goal": "Reprendre l’initiative seulement après avoir retrouvé la sécurité."
    }
  ],
  "defendre-piece": [
    {
      "fen": "k7/8/8/4r3/8/4N3/6K1/7R w - - 0 1",
      "line": [
        "h1e1",
        "e5e3",
        "e1e3"
      ],
      "prompts": [
        "Soutiens le cavalier attaqué avec ta tour.",
        "L’adversaire prend le cavalier. Reprends sa tour."
      ],
      "goal": "Une pièce défendue peut être échangée plutôt que perdue gratuitement."
    },
    {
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
    {
      "fen": "7r/6k1/4n3/8/4R3/8/8/K7 b - - 0 1",
      "line": [
        "h8e8",
        "e4e6",
        "e8e6"
      ],
      "prompts": [
        "Soutiens le cavalier attaqué avec ta tour.",
        "L’adversaire prend le cavalier. Reprends sa tour."
      ],
      "goal": "Une pièce défendue peut être échangée plutôt que perdue gratuitement."
    },
    {
      "fen": "7r/6k1/4n3/8/4R3/8/8/K7 b - - 0 1",
      "line": [
        "h8e8",
        "a1a2",
        "g7f6"
      ],
      "prompts": [
        "Défends le cavalier avec la tour.",
        "Rapproche le roi pour ajouter une protection au cavalier."
      ],
      "goal": "Une pièce peut être défendue sans devoir reculer."
    }
  ],
  "sauver-dame": [
    {
      "fen": "7k/8/8/3n4/8/4Q3/8/7K w - - 0 1",
      "line": [
        "e3e1",
        "h8g7",
        "e1e5"
      ],
      "prompts": [
        "Soustrais la dame à l’attaque du cavalier en reculant sur sa colonne.",
        "Après le déplacement du roi, trouve un échec depuis e5."
      ],
      "goal": "Retirer la dame ne signifie pas renoncer à toute activité."
    },
    {
      "fen": "7k/8/8/3n4/8/4Q3/8/7K w - - 0 1",
      "line": [
        "e3g5",
        "h8h7",
        "g5h5"
      ],
      "prompts": [
        "Quitte la case attaquée en avançant en diagonale vers g5.",
        "Le roi se rapproche. Donne échec sur sa colonne sans changer de rangée."
      ],
      "goal": "La dame peut se retirer tout en préparant un échec."
    },
    {
      "fen": "7k/8/4q3/8/3N4/8/8/7K b - - 0 1",
      "line": [
        "e6e8",
        "h1g2",
        "e8e4"
      ],
      "prompts": [
        "Soustrais la dame à l’attaque du cavalier en reculant sur sa colonne.",
        "Après le déplacement du roi, trouve un échec depuis e4."
      ],
      "goal": "Retirer la dame ne signifie pas renoncer à toute activité."
    },
    {
      "fen": "7k/8/4q3/8/3N4/8/8/7K b - - 0 1",
      "line": [
        "e6g4",
        "h1h2",
        "g4h4"
      ],
      "prompts": [
        "Quitte la case attaquée en avançant en diagonale vers g4.",
        "Le roi se rapproche. Donne échec sur sa colonne sans changer de rangée."
      ],
      "goal": "La dame peut se retirer tout en préparant un échec."
    }
  ],
  "fourchette": [
    {
      "fen": "r3k3/7p/4N3/8/8/8/8/7K w - - 0 1",
      "line": [
        "e6c7",
        "e8d7",
        "c7a8"
      ],
      "prompts": [
        "Donne un échec de cavalier attaquant aussi la tour.",
        "Exploite la fourchette. Capture la tour."
      ],
      "goal": "Le roi a dû parer l’échec. La tour est restée en prise sur la case visée par le cavalier."
    },
    {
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
      "goal": "Après l’échec, la dame est encore en prise. Le cavalier peut la capturer."
    },
    {
      "fen": "7k/8/8/8/8/4n3/7P/R3K3 b - - 0 1",
      "line": [
        "e3c2",
        "e1d2",
        "c2a1"
      ],
      "prompts": [
        "Donne un échec de cavalier attaquant aussi la tour.",
        "Exploite la fourchette. Capture la tour."
      ],
      "goal": "Le roi a dû parer l’échec. La tour est restée en prise sur la case visée par le cavalier."
    },
    {
      "fen": "6k1/8/8/8/8/4n3/7P/Q3K3 b - - 0 1",
      "line": [
        "e3c2",
        "e1d2",
        "c2a1"
      ],
      "prompts": [
        "Fourche le roi et la dame avec ton cavalier.",
        "Capture la dame après le déplacement du roi."
      ],
      "goal": "Après l’échec, la dame est encore en prise. Le cavalier peut la capturer."
    }
  ],
  "fork-pion": [
    {
      "fen": "7k/8/2r1n3/8/3P4/8/8/7K w - - 0 1",
      "line": [
        "d4d5",
        "e6d4",
        "d5c6"
      ],
      "prompts": [
        "Avance le pion pour attaquer deux pièces.",
        "Le cavalier s’est retiré. Capture l’autre cible."
      ],
      "goal": "Une fourchette sans échec suppose de vérifier la réponse adverse."
    },
    {
      "fen": "k7/8/3n1r2/8/4P3/8/8/K7 w - - 0 1",
      "line": [
        "e4e5",
        "d6e4",
        "e5f6"
      ],
      "prompts": [
        "Avance le pion pour attaquer deux pièces.",
        "Le cavalier s’est retiré. Capture l’autre cible."
      ],
      "goal": "Une fourchette sans échec suppose de vérifier la réponse adverse."
    },
    {
      "fen": "7k/8/8/3p4/8/2R1N3/8/7K b - - 0 1",
      "line": [
        "d5d4",
        "e3d5",
        "d4c3"
      ],
      "prompts": [
        "Avance le pion pour attaquer deux pièces.",
        "Le cavalier s’est retiré. Capture l’autre cible."
      ],
      "goal": "Une fourchette sans échec suppose de vérifier la réponse adverse."
    },
    {
      "fen": "k7/8/8/4p3/8/3N1R2/8/K7 b - - 0 1",
      "line": [
        "e5e4",
        "d3e5",
        "e4f3"
      ],
      "prompts": [
        "Avance le pion pour attaquer deux pièces.",
        "Le cavalier s’est retiré. Capture l’autre cible."
      ],
      "goal": "Une fourchette sans échec suppose de vérifier la réponse adverse."
    }
  ],
  "fork-fou": [
    {
      "fen": "7k/8/4n3/1r6/8/3B4/8/7K w - - 0 1",
      "line": [
        "d3c4",
        "e6d4",
        "c4b5"
      ],
      "prompts": [
        "Joue le fou pour attaquer les deux pièces.",
        "Le cavalier s’est retiré. Prends la tour."
      ],
      "goal": "Une double attaque gagne seulement si les menaces persistent."
    },
    {
      "fen": "k7/8/3n4/6r1/8/4B3/8/K7 w - - 0 1",
      "line": [
        "e3f4",
        "d6e4",
        "f4g5"
      ],
      "prompts": [
        "Joue le fou pour attaquer les deux pièces.",
        "Le cavalier s’est retiré. Prends la tour."
      ],
      "goal": "Une double attaque gagne seulement si les menaces persistent."
    },
    {
      "fen": "7k/8/3b4/8/1R6/4N3/8/7K b - - 0 1",
      "line": [
        "d6c5",
        "e3d5",
        "c5b4"
      ],
      "prompts": [
        "Joue le fou pour attaquer les deux pièces.",
        "Le cavalier s’est retiré. Prends la tour."
      ],
      "goal": "Une double attaque gagne seulement si les menaces persistent."
    },
    {
      "fen": "k7/8/4b3/8/6R1/3N4/8/K7 b - - 0 1",
      "line": [
        "e6f5",
        "d3e5",
        "f5g4"
      ],
      "prompts": [
        "Joue le fou pour attaquer les deux pièces.",
        "Le cavalier s’est retiré. Prends la tour."
      ],
      "goal": "Une double attaque gagne seulement si les menaces persistent."
    }
  ],
  "fork-tour": [
    {
      "fen": "7k/8/8/3b4/6n1/8/3R4/6K1 w - - 0 1",
      "line": [
        "d2d4",
        "g4h6",
        "d4d5"
      ],
      "prompts": [
        "Joue la tour sur l’intersection des deux lignes.",
        "Le cavalier s’éloigne. Prends le fou."
      ],
      "goal": "La tour peut attaquer sur deux axes à la fois."
    },
    {
      "fen": "k7/8/8/4b3/1n6/8/4R3/1K6 w - - 0 1",
      "line": [
        "e2e4",
        "b4a6",
        "e4e5"
      ],
      "prompts": [
        "Joue la tour sur l’intersection des deux lignes.",
        "Le cavalier s’éloigne. Prends le fou."
      ],
      "goal": "La tour peut attaquer sur deux axes à la fois."
    },
    {
      "fen": "6k1/3r4/8/6N1/3B4/8/8/7K b - - 0 1",
      "line": [
        "d7d5",
        "g5h3",
        "d5d4"
      ],
      "prompts": [
        "Joue la tour sur l’intersection des deux lignes.",
        "Le cavalier s’éloigne. Prends le fou."
      ],
      "goal": "La tour peut attaquer sur deux axes à la fois."
    },
    {
      "fen": "1k6/4r3/8/1N6/4B3/8/8/K7 b - - 0 1",
      "line": [
        "e7e5",
        "b5a3",
        "e5e4"
      ],
      "prompts": [
        "Joue la tour sur l’intersection des deux lignes.",
        "Le cavalier s’éloigne. Prends le fou."
      ],
      "goal": "La tour peut attaquer sur deux axes à la fois."
    }
  ],
  "double-attaque": [
    {
      "fen": "r3k3/7p/8/8/2Q5/8/8/7K w - - 0 1",
      "line": [
        "c4c6",
        "e8f7",
        "c6a8"
      ],
      "prompts": [
        "Donne échec avec la dame tout en menaçant la tour.",
        "Exploite la double attaque. Capture la tour."
      ],
      "goal": "La parade à l’échec a laissé la tour en prise."
    },
    {
      "fen": "3k3r/p7/8/8/5Q2/8/8/K7 w - - 0 1",
      "line": [
        "f4f6",
        "d8c7",
        "f6h8"
      ],
      "prompts": [
        "Donne échec avec la dame tout en menaçant la tour.",
        "Exploite la double attaque. Capture la tour."
      ],
      "goal": "La parade à l’échec a laissé la tour en prise."
    },
    {
      "fen": "7k/8/8/2q5/8/8/7P/R3K3 b - - 0 1",
      "line": [
        "c5c3",
        "e1f2",
        "c3a1"
      ],
      "prompts": [
        "Donne échec avec la dame tout en menaçant la tour.",
        "Exploite la double attaque. Capture la tour."
      ],
      "goal": "La parade à l’échec a laissé la tour en prise."
    },
    {
      "fen": "k7/8/8/5q2/8/8/P7/3K3R b - - 0 1",
      "line": [
        "f5f3",
        "d1c2",
        "f3h1"
      ],
      "prompts": [
        "Donne échec avec la dame tout en menaçant la tour.",
        "Exploite la double attaque. Capture la tour."
      ],
      "goal": "La parade à l’échec a laissé la tour en prise."
    }
  ],
  "fork-cavalier-b": [
    {
      "fen": "q3k3/8/4N3/8/8/8/1P6/6K1 w - - 0 1",
      "line": [
        "e6c7",
        "e8d7",
        "c7a8"
      ],
      "prompts": [
        "Fourche le roi et la dame avec ton cavalier.",
        "Capture la dame après le déplacement du roi."
      ],
      "goal": "Après l’échec, la dame est encore en prise. Le cavalier peut la capturer."
    },
    {
      "fen": "3k3q/p7/3N4/8/8/8/8/1K6 w - - 0 1",
      "line": [
        "d6f7",
        "d8e7",
        "f7h8"
      ],
      "prompts": [
        "Fourche le roi et la dame avec ton cavalier.",
        "Capture la dame après le déplacement du roi."
      ],
      "goal": "Après l’échec, la dame est encore en prise. Le cavalier peut la capturer."
    },
    {
      "fen": "6k1/1p6/8/8/8/4n3/8/Q3K3 b - - 0 1",
      "line": [
        "e3c2",
        "e1d2",
        "c2a1"
      ],
      "prompts": [
        "Fourche le roi et la dame avec ton cavalier.",
        "Capture la dame après le déplacement du roi."
      ],
      "goal": "Après l’échec, la dame est encore en prise. Le cavalier peut la capturer."
    },
    {
      "fen": "1k6/8/8/8/8/3n4/P7/3K3Q b - - 0 1",
      "line": [
        "d3f2",
        "d1e2",
        "f2h1"
      ],
      "prompts": [
        "Fourche le roi et la dame avec ton cavalier.",
        "Capture la dame après le déplacement du roi."
      ],
      "goal": "Après l’échec, la dame est encore en prise. Le cavalier peut la capturer."
    }
  ],
  "clouage": [
    {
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
    {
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
    {
      "fen": "7k/4b3/8/8/8/2N5/7P/4K3 b - - 0 1",
      "line": [
        "e7b4",
        "h2h3",
        "b4c3"
      ],
      "prompts": [
        "Cloue le cavalier au roi avec le fou.",
        "Exploite le clouage en capturant le cavalier avec échec."
      ],
      "goal": "Un clouage peut permettre un gain de matériel, mais vérifie les protections."
    },
    {
      "fen": "r6k/8/8/1b6/8/8/4N2P/4K3 b - - 0 1",
      "line": [
        "a8e8",
        "h2h3",
        "e8e2"
      ],
      "prompts": [
        "Cloue le cavalier sur la colonne du roi.",
        "Capture le cavalier sur la ligne de clouage."
      ],
      "goal": "Le roi et la pièce clouée restent alignés."
    }
  ],
  "clouage-tour": [
    {
      "fen": "4k3/4n3/8/8/1B6/8/8/R6K w - - 0 1",
      "line": [
        "a1e1",
        "e8f8",
        "e1e7"
      ],
      "prompts": [
        "Place la tour sur la colonne du roi pour clouer le cavalier.",
        "Le roi a quitté la colonne. Prends le cavalier avec ta tour soutenue."
      ],
      "goal": "Le fou protège e7. Le roi adverse ne peut donc pas reprendre la tour."
    },
    {
      "fen": "3k4/p2n4/8/8/6B1/8/8/K6R w - - 0 1",
      "line": [
        "h1d1",
        "a7a6",
        "d1d7"
      ],
      "prompts": [
        "Cloue le cavalier sur la colonne du roi.",
        "Capture le cavalier sur la ligne de clouage."
      ],
      "goal": "Le roi et la pièce clouée restent alignés."
    },
    {
      "fen": "r6k/8/8/1b6/8/8/4N3/4K3 b - - 0 1",
      "line": [
        "a8e8",
        "e1f1",
        "e8e2"
      ],
      "prompts": [
        "Place la tour sur la colonne du roi pour clouer le cavalier.",
        "Le roi a quitté la colonne. Prends le cavalier avec ta tour soutenue."
      ],
      "goal": "Le fou protège e2. Le roi adverse ne peut donc pas reprendre la tour."
    },
    {
      "fen": "k6r/8/8/6b1/8/8/P2N4/3K4 b - - 0 1",
      "line": [
        "h8d8",
        "a2a3",
        "d8d2"
      ],
      "prompts": [
        "Cloue le cavalier sur la colonne du roi.",
        "Capture le cavalier sur la ligne de clouage."
      ],
      "goal": "Le roi et la pièce clouée restent alignés."
    }
  ],
  "clouage-relatif": [
    {
      "fen": "7k/8/q7/1n6/8/8/4B3/7K w - - 0 1",
      "line": [
        "e2c4",
        "b5d4",
        "c4a6"
      ],
      "prompts": [
        "Aligne le cavalier et la dame adverse avec ton fou.",
        "Le cavalier a quitté la diagonale. Capture la dame."
      ],
      "goal": "Dans un clouage relatif, le déplacement est légal mais peut coûter du matériel."
    },
    {
      "fen": "k7/8/7q/6n1/8/8/3B4/K7 w - - 0 1",
      "line": [
        "d2f4",
        "g5e4",
        "f4h6"
      ],
      "prompts": [
        "Aligne le cavalier et la dame adverse avec ton fou.",
        "Le cavalier a quitté la diagonale. Capture la dame."
      ],
      "goal": "Dans un clouage relatif, le déplacement est légal mais peut coûter du matériel."
    },
    {
      "fen": "7k/4b3/8/8/1N6/Q7/8/7K b - - 0 1",
      "line": [
        "e7c5",
        "b4d5",
        "c5a3"
      ],
      "prompts": [
        "Aligne le cavalier et la dame adverse avec ton fou.",
        "Le cavalier a quitté la diagonale. Capture la dame."
      ],
      "goal": "Dans un clouage relatif, le déplacement est légal mais peut coûter du matériel."
    },
    {
      "fen": "k7/3b4/8/8/6N1/7Q/8/K7 b - - 0 1",
      "line": [
        "d7f5",
        "g4e5",
        "f5h3"
      ],
      "prompts": [
        "Aligne le cavalier et la dame adverse avec ton fou.",
        "Le cavalier a quitté la diagonale. Capture la dame."
      ],
      "goal": "Dans un clouage relatif, le déplacement est légal mais peut coûter du matériel."
    }
  ],
  "enfilade": [
    {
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
    {
      "fen": "3q4/3k4/p7/8/8/8/8/K6R w - - 0 1",
      "line": [
        "h1d1",
        "d7e7",
        "d1d8"
      ],
      "prompts": [
        "Donne échec sur la colonne alignée avec la dame.",
        "Capture la dame quand le roi libère la ligne."
      ],
      "goal": "L’enfilade force le déplacement de la pièce de devant."
    },
    {
      "fen": "r6k/8/8/8/8/7P/4K3/4Q3 b - - 0 1",
      "line": [
        "a8e8",
        "e2d2",
        "e8e1"
      ],
      "prompts": [
        "Donne échec sur la colonne alignée avec la dame.",
        "Capture la dame quand le roi libère la ligne."
      ],
      "goal": "L’enfilade force le déplacement de la pièce de devant."
    },
    {
      "fen": "k6r/8/8/8/8/P7/3K4/3Q4 b - - 0 1",
      "line": [
        "h8d8",
        "d2e2",
        "d8d1"
      ],
      "prompts": [
        "Donne échec sur la colonne alignée avec la dame.",
        "Capture la dame quand le roi libère la ligne."
      ],
      "goal": "L’enfilade force le déplacement de la pièce de devant."
    }
  ],
  "decouverte": [
    {
      "fen": "4k3/8/8/8/4B3/8/8/4R2K w - - 0 1",
      "line": [
        "e4d5",
        "e8d7",
        "d5e6"
      ],
      "prompts": [
        "Avance le fou d’une case en diagonale vers la colonne d pour libérer la tour.",
        "Avec le fou, donne un nouvel échec depuis e6, sous la protection de la tour."
      ],
      "goal": "Le premier échec vient de la tour. Le second vient du fou que protège la tour."
    },
    {
      "fen": "3k4/8/8/8/3B4/8/8/K2R4 w - - 0 1",
      "line": [
        "d4e5",
        "d8e7",
        "e5d6"
      ],
      "prompts": [
        "Dégage la colonne d en avançant le fou sur e5.",
        "Donne un nouvel échec avec le fou en d6, protégé par la tour."
      ],
      "goal": "La première attaque est découverte. La tour soutient ensuite le fou qui donne échec."
    },
    {
      "fen": "4r2k/8/8/4b3/8/8/8/4K3 b - - 0 1",
      "line": [
        "e5d4",
        "e1d2",
        "d4e3"
      ],
      "prompts": [
        "Avance le fou d’une case en diagonale vers la colonne d pour libérer la tour.",
        "Avec le fou, donne un nouvel échec depuis e3, sous la protection de la tour."
      ],
      "goal": "Le premier échec vient de la tour. Le second vient du fou que protège la tour."
    },
    {
      "fen": "k2r4/8/8/3b4/8/8/8/3K4 b - - 0 1",
      "line": [
        "d5e4",
        "d1e2",
        "e4d3"
      ],
      "prompts": [
        "Dégage la colonne d en avançant le fou sur e4.",
        "Donne un nouvel échec avec le fou en d3, protégé par la tour."
      ],
      "goal": "La première attaque est découverte. La tour soutient ensuite le fou qui donne échec."
    }
  ],
  "attaque-decouverte": [
    {
      "fen": "4q2k/7p/8/8/4B3/8/8/4R2K w - - 0 1",
      "line": [
        "e4c2",
        "h7h6",
        "e1e8"
      ],
      "prompts": [
        "Libère la ligne de la tour en reculant ton fou vers c2.",
        "Capture la dame que la tour attaquait à la découverte."
      ],
      "goal": "Le déplacement d’une pièce ouvre l’attaque d’une autre."
    },
    {
      "fen": "k2q4/p7/8/8/3B4/8/8/K2R4 w - - 0 1",
      "line": [
        "d4f2",
        "a7a6",
        "d1d8"
      ],
      "prompts": [
        "Libère la ligne de la tour en reculant ton fou vers f2.",
        "Capture la dame que la tour attaquait à la découverte."
      ],
      "goal": "Le déplacement d’une pièce ouvre l’attaque d’une autre."
    },
    {
      "fen": "4r2k/8/8/4b3/8/8/7P/4Q2K b - - 0 1",
      "line": [
        "e5c7",
        "h2h3",
        "e8e1"
      ],
      "prompts": [
        "Libère la ligne de la tour en reculant ton fou vers c7.",
        "Capture la dame que la tour attaquait à la découverte."
      ],
      "goal": "Le déplacement d’une pièce ouvre l’attaque d’une autre."
    },
    {
      "fen": "k2r4/8/8/3b4/8/8/P7/K2Q4 b - - 0 1",
      "line": [
        "d5f7",
        "a2a3",
        "d8d1"
      ],
      "prompts": [
        "Libère la ligne de la tour en reculant ton fou vers f7.",
        "Capture la dame que la tour attaquait à la découverte."
      ],
      "goal": "Le déplacement d’une pièce ouvre l’attaque d’une autre."
    }
  ],
  "double-echecs": [
    {
      "fen": "4k3/7p/8/8/8/8/4B3/4R2K w - - 0 1",
      "line": [
        "e2b5",
        "e8d8",
        "e1d1"
      ],
      "prompts": [
        "Joue le fou sur la colonne b en libérant ta tour pour un double échec.",
        "Donne un nouvel échec de loin sur la colonne d."
      ],
      "goal": "Le roi a dû se déplacer au premier coup. La tour peut le suivre à distance."
    },
    {
      "fen": "3k4/p7/8/8/8/8/3B4/K2R4 w - - 0 1",
      "line": [
        "d2g5",
        "d8e8",
        "d1e1"
      ],
      "prompts": [
        "Révèle la tour en envoyant le fou sur la colonne g avec échec.",
        "Continue les échecs depuis la colonne e à distance."
      ],
      "goal": "Le double échec a forcé le roi à quitter sa case."
    },
    {
      "fen": "4r2k/4b3/8/8/8/8/7P/4K3 b - - 0 1",
      "line": [
        "e7b4",
        "e1d1",
        "e8d8"
      ],
      "prompts": [
        "Joue le fou sur la colonne b en libérant ta tour pour un double échec.",
        "Donne un nouvel échec de loin sur la colonne d."
      ],
      "goal": "Le roi a dû se déplacer au premier coup. La tour peut le suivre à distance."
    },
    {
      "fen": "k2r4/3b4/8/8/8/8/P7/3K4 b - - 0 1",
      "line": [
        "d7g4",
        "d1e1",
        "d8e8"
      ],
      "prompts": [
        "Révèle la tour en envoyant le fou sur la colonne g avec échec.",
        "Continue les échecs depuis la colonne e à distance."
      ],
      "goal": "Le double échec a forcé le roi à quitter sa case."
    }
  ],
  "couloir": [
    {
      "fen": "6k1/5ppp/4r3/8/8/8/8/R3R2K w - - 0 1",
      "line": [
        "a1a8",
        "e6e8",
        "a8e8"
      ],
      "prompts": [
        "Donne échec sur la rangée du fond en utilisant la tour a.",
        "La tour adverse vient de s’interposer. Prends-la avec la tour qui donnait échec."
      ],
      "goal": "La tour de défense a disparu. Les pions privent le roi de ses trois sorties."
    },
    {
      "fen": "6k1/5ppp/2b5/8/8/8/8/1R4K1 w - - 0 1",
      "line": [
        "b1b8",
        "c6e8",
        "b8e8"
      ],
      "prompts": [
        "Donne échec sur la dernière rangée.",
        "Supprime le fou qui bloque la ligne pour mater."
      ],
      "goal": "Le fou pouvait se placer devant la tour mais sa case n’était pas protégée."
    },
    {
      "fen": "r3r2k/8/8/8/8/4R3/5PPP/6K1 b - - 0 1",
      "line": [
        "a8a1",
        "e3e1",
        "a1e1"
      ],
      "prompts": [
        "Donne échec sur la rangée du fond en utilisant la tour a.",
        "La tour adverse vient de s’interposer. Prends-la avec la tour qui donnait échec."
      ],
      "goal": "La tour de défense a disparu. Les pions privent le roi de ses trois sorties."
    },
    {
      "fen": "1r4k1/8/8/8/8/2B5/5PPP/6K1 b - - 0 1",
      "line": [
        "b8b1",
        "c3e1",
        "b1e1"
      ],
      "prompts": [
        "Donne échec sur la dernière rangée.",
        "Supprime le fou qui bloque la ligne pour mater."
      ],
      "goal": "Le fou pouvait se placer devant la tour mais sa case n’était pas protégée."
    }
  ],
  "mat-tour-ligne": [
    {
      "fen": "6k1/5ppp/4r3/8/8/8/8/2R4K w - - 0 1",
      "line": [
        "c1c8",
        "e6e8",
        "c8e8"
      ],
      "prompts": [
        "Donne échec au roi enfermé.",
        "Prends la tour qui bloque ton attaque."
      ],
      "goal": "La dernière pièce capable de défendre la rangée a disparu."
    },
    {
      "fen": "1k6/ppp5/4r3/8/8/8/8/K6R w - - 0 1",
      "line": [
        "h1h8",
        "e6e8",
        "h8e8"
      ],
      "prompts": [
        "Entre sur la rangée du fond avec échec.",
        "Élimine la pièce qui vient de s’interposer."
      ],
      "goal": "Les trois pions bloquent tous les déplacements vers le centre."
    },
    {
      "fen": "2r4k/8/8/8/8/4R3/5PPP/6K1 b - - 0 1",
      "line": [
        "c8c1",
        "e3e1",
        "c1e1"
      ],
      "prompts": [
        "Donne échec au roi enfermé.",
        "Prends la tour qui bloque ton attaque."
      ],
      "goal": "La dernière pièce capable de défendre la rangée a disparu."
    },
    {
      "fen": "k6r/8/8/8/8/4R3/PPP5/1K6 b - - 0 1",
      "line": [
        "h8h1",
        "e3e1",
        "h1e1"
      ],
      "prompts": [
        "Entre sur la rangée du fond avec échec.",
        "Élimine la pièce qui vient de s’interposer."
      ],
      "goal": "Les trois pions bloquent tous les déplacements vers le centre."
    }
  ],
  "mat-tour-protegee": [
    {
      "fen": "k7/8/8/1K6/8/8/8/5R2 w - - 0 1",
      "line": [
        "b5b6",
        "a8b8",
        "f1f8"
      ],
      "prompts": [
        "Place le roi sur b6 pour contrôler les cases de fuite.",
        "Utilise la tour pour mater sur la dernière rangée."
      ],
      "goal": "Le roi contrôle les sorties et la tour réalise le mat."
    },
    {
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
    {
      "fen": "5r2/8/8/8/1k6/8/8/K7 b - - 0 1",
      "line": [
        "b4b3",
        "a1b1",
        "f8f1"
      ],
      "prompts": [
        "Place le roi sur b3 pour contrôler les cases de fuite.",
        "Utilise la tour pour mater sur la dernière rangée."
      ],
      "goal": "Le roi contrôle les sorties et la tour réalise le mat."
    },
    {
      "fen": "6r1/8/8/8/1k6/8/8/K7 b - - 0 1",
      "line": [
        "b4b3",
        "a1b1",
        "g8g1"
      ],
      "prompts": [
        "Place le roi pour contrôler les cases de fuite.",
        "Mate avec la tour sur la dernière rangée."
      ],
      "goal": "La tour et le roi coordonnent leurs contrôles."
    }
  ],
  "mat-escaliers": [
    {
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
    {
      "fen": "k7/8/7R/8/8/8/8/K5R1 w - - 0 1",
      "line": [
        "h6h7",
        "a8b8",
        "g1g8"
      ],
      "prompts": [
        "Avance la première tour sur l’avant-dernière rangée.",
        "Donne mat avec la deuxième tour sur la dernière rangée."
      ],
      "goal": "Les deux tours travaillent sur des rangées voisines."
    },
    {
      "fen": "1r5k/8/8/8/8/r7/8/7K b - - 0 1",
      "line": [
        "a3a2",
        "h1g1",
        "b8b1"
      ],
      "prompts": [
        "Avance la première tour sur l’avant-dernière rangée.",
        "Donne mat avec la deuxième tour sur la dernière rangée."
      ],
      "goal": "Les deux tours travaillent sur des rangées voisines."
    },
    {
      "fen": "k5r1/8/8/8/8/7r/8/K7 b - - 0 1",
      "line": [
        "h3h2",
        "a1b1",
        "g8g1"
      ],
      "prompts": [
        "Avance la première tour sur l’avant-dernière rangée.",
        "Donne mat avec la deuxième tour sur la dernière rangée."
      ],
      "goal": "Les deux tours travaillent sur des rangées voisines."
    }
  ],
  "mat-dame-face": [
    {
      "fen": "7k/8/3Q1K2/8/8/8/8/8 w - - 0 1",
      "line": [
        "d6e7",
        "h8g8",
        "e7g7"
      ],
      "prompts": [
        "Place la dame sur l’avant-dernière rangée sans faire pat.",
        "Donne mat en plaçant la dame sous la protection de ton roi."
      ],
      "goal": "La dame est soutenue par le roi allié."
    },
    {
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
    {
      "fen": "8/8/8/8/8/3q1k2/8/7K b - - 0 1",
      "line": [
        "d3e2",
        "h1g1",
        "e2g2"
      ],
      "prompts": [
        "Place la dame sur l’avant-dernière rangée sans faire pat.",
        "Donne mat en plaçant la dame sous la protection de ton roi."
      ],
      "goal": "La dame est soutenue par le roi allié."
    },
    {
      "fen": "8/8/8/8/8/4qk2/8/7K b - - 0 1",
      "line": [
        "e3e2",
        "h1g1",
        "e2g2"
      ],
      "prompts": [
        "Place la dame sur l’avant-dernière rangée en laissant une fuite au roi.",
        "Donne mat avec la dame protégée par le roi."
      ],
      "goal": "Sans échec, il faut préserver un coup légal pour éviter le pat."
    }
  ],
  "mat-promotion": [
    {
      "fen": "7k/p7/5PK1/8/8/8/8/8 w - - 0 1",
      "line": [
        "f6f7",
        "a7a6",
        "f7f8q"
      ],
      "prompts": [
        "Avance le pion sur l’avant-dernière rangée en laissant un coup de pion à l’adversaire.",
        "Choisis une promotion qui donne mat. Toute promotion qui mate est acceptée."
      ],
      "goal": "Le roi soutient le mat par promotion."
    },
    {
      "fen": "7k/p7/5PK1/8/8/8/8/8 w - - 0 1",
      "line": [
        "f6f7",
        "a7a5",
        "f7f8r"
      ],
      "prompts": [
        "Avance le pion sur l’avant-dernière rangée.",
        "Choisis une promotion qui donne mat. Toute promotion qui mate est acceptée."
      ],
      "goal": "Une promotion en tour peut également donner mat."
    },
    {
      "fen": "8/8/8/8/8/5pk1/P7/7K b - - 0 1",
      "line": [
        "f3f2",
        "a2a3",
        "f2f1q"
      ],
      "prompts": [
        "Avance le pion sur l’avant-dernière rangée en laissant un coup de pion à l’adversaire.",
        "Choisis une promotion qui donne mat. Toute promotion qui mate est acceptée."
      ],
      "goal": "Le roi soutient le mat par promotion."
    },
    {
      "fen": "8/8/8/8/8/5pk1/P7/7K b - - 0 1",
      "line": [
        "f3f2",
        "a2a4",
        "f2f1r"
      ],
      "prompts": [
        "Avance le pion sur l’avant-dernière rangée.",
        "Choisis une promotion qui donne mat. Toute promotion qui mate est acceptée."
      ],
      "goal": "Une promotion en tour peut également donner mat."
    }
  ],
  "developper-fou": [
    {
      "fen": "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
      "line": [
        "f1c4",
        "f8c5",
        "e1g1"
      ],
      "prompts": [
        "Place ton fou sur la diagonale de f7.",
        "Utilise les cases libérées pour roquer côté roi."
      ],
      "goal": "Le fou en c4 attaque f7 et son départ a permis le roque."
    },
    {
      "fen": "rnbqkb1r/ppp1pppp/5n2/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 2 3",
      "line": [
        "c1f4",
        "e7e6",
        "e2e3"
      ],
      "prompts": [
        "Sors le fou c1 sur la colonne f.",
        "Soutiens d4 avec le pion e."
      ],
      "goal": "Le fou est développé avant que le pion e3 ne coupe son trajet."
    },
    {
      "fen": "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
      "line": [
        "f8c5",
        "c2c3",
        "g8f6"
      ],
      "prompts": [
        "Sors le fou sur la diagonale de f2.",
        "Développe le cavalier qui attaque e4."
      ],
      "goal": "Tes deux pièces actives surveillent f2 et e4."
    },
    {
      "fen": "rnbqkbnr/ppp1pppp/8/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R b KQkq - 1 2",
      "line": [
        "c8f5",
        "c2c4",
        "e7e6"
      ],
      "prompts": [
        "Développe le fou c8 en f5.",
        "Soutiens d5 par le pion e."
      ],
      "goal": "Le fou a quitté la chaîne avant que sa diagonale se referme."
    }
  ],
  "open-cavalier-proteger": [
    {
      "fen": "rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2",
      "line": [
        "b1c3",
        "d7d6",
        "d2d4"
      ],
      "prompts": [
        "Protège e4 en sortant le cavalier de la dame.",
        "Profite du soutien de e4 pour occuper d4."
      ],
      "goal": "Les deux pions centraux avancés sont appuyés par des pièces."
    },
    {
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
    {
      "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
      "line": [
        "b8c6",
        "f1b5",
        "a7a6"
      ],
      "prompts": [
        "Défends e5 en développant un cavalier.",
        "Attaque le fou qui menace ce défenseur avec le pion a."
      ],
      "goal": "Le cavalier en c6 est une cible car il défend e5."
    },
    {
      "fen": "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2",
      "line": [
        "g8f6",
        "c4d5",
        "f6d5"
      ],
      "prompts": [
        "Développe le cavalier du roi en défendant d5.",
        "Utilise ce cavalier pour reprendre au centre."
      ],
      "goal": "Le développement a préparé la reprise."
    }
  ],
  "open-tension-d4": [
    {
      "fen": "rnbqkb1r/pppp1ppp/5n2/4p3/2PP4/8/PP2PPPP/RNBQKBNR w KQkq e6 0 3",
      "line": [
        "d4e5",
        "f6g4",
        "g1f3"
      ],
      "prompts": [
        "Accepte le pion central avec le pion d.",
        "Ajoute un défenseur au pion e5 en développant ton cavalier."
      ],
      "goal": "Le pion a gagné de l’espace, mais le cavalier adverse l’attaque déjà."
    },
    {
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
    {
      "fen": "rnbqkb1r/ppp2ppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR b KQkq - 3 4",
      "line": [
        "f8e7",
        "e2e3",
        "e8g8"
      ],
      "prompts": [
        "Libère le cavalier du clouage relatif sans toucher aux pions.",
        "Garde la tension et mets ton roi à l’abri."
      ],
      "goal": "Les pions en c4 et d5 peuvent encore s’échanger. Tu as utilisé ce temps pour roquer."
    },
    {
      "fen": "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2",
      "line": [
        "d5c4",
        "e2e3",
        "g8f6"
      ],
      "prompts": [
        "Accepte le pion proposé avec le pion d.",
        "Développe ton cavalier du roi pour contrôler e4."
      ],
      "goal": "Le centre a changé. Il faut développer les pièces avant de vouloir garder le pion."
    }
  ],
  "recapture": [
    {
      "fen": "r1bqk2r/pppp1ppp/2n2n2/2b5/2BpP3/2P2N2/PP3PPP/RNBQK2R w KQkq - 0 6",
      "line": [
        "c3d4",
        "c5b4",
        "c1d2"
      ],
      "prompts": [
        "Reprends avec le pion c.",
        "Coupe la diagonale d’échec en développant ton fou."
      ],
      "goal": "La reprise construit un centre de pions, mais elle permet un échec intermédiaire."
    },
    {
      "fen": "rnb1kbnr/pp2pppp/8/2pq4/8/2P5/PP1P1PPP/RNBQKBNR w KQkq - 0 4",
      "line": [
        "d2d4",
        "c5d4",
        "c3d4"
      ],
      "prompts": [
        "Avance ton pion d de deux cases.",
        "Reconstitue un pion central avec le pion c."
      ],
      "goal": "La reprise a libéré c3 pour ton cavalier."
    },
    {
      "fen": "rnbqkb1r/ppp2ppp/4pn2/3P4/3P4/2N5/PP2PPPP/R1BQKBNR b KQkq - 0 4",
      "line": [
        "e6d5",
        "c1g5",
        "f8e7"
      ],
      "prompts": [
        "Reprends au centre avec ton pion e.",
        "Romps le clouage relatif de ton cavalier en sortant le fou."
      ],
      "goal": "La reprise permet au fou du roi de se développer."
    },
    {
      "fen": "rnbqkbnr/pp2pppp/2p5/3P4/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3",
      "line": [
        "c6d5",
        "f1d3",
        "b8c6"
      ],
      "prompts": [
        "Rétablis le pion central avec le pion c.",
        "Sors le cavalier sur la colonne libérée."
      ],
      "goal": "Le nouveau cavalier en c6 exerce une pression sur d4."
    }
  ],
  "open-italienne": [
    {
      "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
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
    {
      "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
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
    {
      "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq - 0 4",
      "line": [
        "g8f6",
        "d2d4",
        "e5d4",
        "c3d4",
        "c5b4"
      ],
      "prompts": [
        "Développe le cavalier en visant e4.",
        "Accepte l’échange central avec ton pion e.",
        "Profite du départ du pion c pour donner échec avec le fou."
      ],
      "goal": "La reprise en d4 a libéré la diagonale b4–e1. Les Noirs gagnent un temps."
    },
    {
      "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq - 0 4",
      "line": [
        "d7d6",
        "d2d4",
        "e5d4",
        "c3d4",
        "c5b6"
      ],
      "prompts": [
        "Défends e5 avec le pion d.",
        "Échange les pions en d4.",
        "Après la reprise, retire le fou attaqué vers b6."
      ],
      "goal": "Le pion d4 attaque le fou c5. En b6 le fou garde la diagonale de f2."
    }
  ],
  "open-londres": [
    {
      "fen": "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 1 2",
      "line": [
        "c1f4",
        "d7d5",
        "e2e3",
        "c7c5",
        "c2c3"
      ],
      "prompts": [
        "Sors le fou en f4 avant de fermer sa diagonale.",
        "Ouvre le passage du fou f1 par un pas du pion e.",
        "Réponds à la pression en d4 avec le pion c."
      ],
      "goal": "Les pions c3 et e3 protègent d4. La case d2 reste accessible au cavalier."
    },
    {
      "fen": "rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq - 2 3",
      "line": [
        "e2e3",
        "e7e6",
        "g1f3",
        "c7c5",
        "c2c3"
      ],
      "prompts": [
        "Consolide d4 avec le pion e.",
        "Sors le cavalier du roi en défendant d4.",
        "Renforce d4 une dernière fois avec le pion c."
      ],
      "goal": "L’ordre des coups permet de conserver le fou en dehors de la chaîne."
    },
    {
      "fen": "rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR b KQkq - 0 3",
      "line": [
        "c7c5",
        "c2c3",
        "b8c6"
      ],
      "prompts": [
        "Conteste le centre blanc par une poussée du pion c.",
        "Ajoute le cavalier de la dame à la pression sur d4."
      ],
      "goal": "Face au Londres, le pion c5 et le cavalier c6 attaquent la chaîne."
    },
    {
      "fen": "rnbqkb1r/pppppppp/5n2/8/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq - 2 2",
      "line": [
        "d7d5",
        "e2e3",
        "e7e6",
        "g1f3",
        "f8d6"
      ],
      "prompts": [
        "Occupe d5.",
        "Libère le fou f8 avec le pion e.",
        "Propose l’échange du fou f4 en jouant ton fou sur d6."
      ],
      "goal": "Le fou en d6 fait pression sur celui de f4 et prépare le petit roque."
    }
  ],
  "chaine": [
    {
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
    {
      "fen": "k7/8/8/4P3/8/3P4/8/7K w - - 0 1",
      "line": [
        "d3d4",
        "a8b7",
        "e5e6",
        "b7c7",
        "d4d5"
      ],
      "prompts": [
        "Protège le pion e avec son voisin.",
        "Pousse le pion de tête pendant que le roi reste éloigné.",
        "Rétablis le soutien en avançant le pion d."
      ],
      "goal": "Le pion d5 soutient le pion e6. Vérifie le danger pendant le coup où le soutien est interrompu."
    },
    {
      "fen": "4k3/3p4/8/4p3/8/8/8/4K3 b - - 0 1",
      "line": [
        "d7d6",
        "e1d2",
        "e5e4",
        "d2c3",
        "d6d5"
      ],
      "prompts": [
        "Soutiens ton pion e avec le pion d.",
        "Avance le pion de tête.",
        "Reforme la chaîne d’une rangée plus haut."
      ],
      "goal": "Fais avancer la base pour maintenir le soutien du pion de tête."
    },
    {
      "fen": "7k/8/3p4/8/4p3/8/8/K7 b - - 0 1",
      "line": [
        "d6d5",
        "a1b2",
        "e4e3",
        "b2c2",
        "d5d4"
      ],
      "prompts": [
        "Protège le pion e avec son voisin.",
        "Pousse le pion de tête pendant que le roi reste éloigné.",
        "Rétablis le soutien en avançant le pion d."
      ],
      "goal": "Le pion d4 soutient le pion e3. Vérifie le danger pendant le coup où le soutien est interrompu."
    }
  ],
  "rupture": [
    {
      "fen": "4k3/8/8/3p4/4P3/1PP5/8/4K3 w - - 0 1",
      "line": [
        "c3c4",
        "d5c4",
        "b3c4"
      ],
      "prompts": [
        "Avance le pion c d’une case pour contester le centre.",
        "Récupère le pion en c4 avec le pion de la colonne b."
      ],
      "goal": "Le pion d adverse a disparu. Grâce au soutien du pion b, tu as conservé un pion sur la colonne c."
    },
    {
      "fen": "6k1/8/3p4/4p3/8/5PP1/8/7K w - - 0 1",
      "line": [
        "f3f4",
        "e5f4",
        "g3f4"
      ],
      "prompts": [
        "Attaque le pion e avec le pion f.",
        "Récupère le pion en f4 avec le pion de la colonne g."
      ],
      "goal": "La rupture a séparé les pions adverses. Ton pion g a repris et son chemin vers le centre est libre."
    },
    {
      "fen": "4k3/8/1pp5/4p3/3P4/8/8/4K3 b - - 0 1",
      "line": [
        "c6c5",
        "d4c5",
        "b6c5"
      ],
      "prompts": [
        "Avance le pion c d’une case pour contester le centre.",
        "Récupère le pion en c5 avec le pion de la colonne b."
      ],
      "goal": "Le pion d adverse a disparu. Grâce au soutien du pion b, tu as conservé un pion sur la colonne c."
    },
    {
      "fen": "7k/8/5pp1/8/4P3/3P4/8/6K1 b - - 0 1",
      "line": [
        "f6f5",
        "e4f5",
        "g6f5"
      ],
      "prompts": [
        "Attaque le pion e avec le pion f.",
        "Récupère le pion en f5 avec le pion de la colonne g."
      ],
      "goal": "La rupture a séparé les pions adverses. Ton pion g a repris et son chemin vers le centre est libre."
    }
  ],
  "strategy-attaque-base": [
    {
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
        "Change de rangée avec ta tour pour attaquer le second pion de côté."
      ],
      "goal": "La perte de la base fragilise le pion avancé."
    },
    {
      "fen": "k7/8/4p3/3p4/8/8/8/K6R w - - 0 1",
      "line": [
        "h1e1",
        "a8b7",
        "e1e6",
        "b7c7",
        "e6e5"
      ],
      "prompts": [
        "Place la tour face à la base de la chaîne.",
        "Capture la base qui n’est plus protégée.",
        "Change de rangée avec ta tour pour attaquer le second pion de côté."
      ],
      "goal": "La perte de la base fragilise le pion avancé."
    },
    {
      "fen": "r6k/8/8/8/4P3/3P4/8/7K b - - 0 1",
      "line": [
        "a8d8",
        "h1g2",
        "d8d3",
        "g2f2",
        "d3d4"
      ],
      "prompts": [
        "Place la tour face à la base de la chaîne.",
        "Capture la base qui n’est plus protégée.",
        "Change de rangée avec ta tour pour attaquer le second pion de côté."
      ],
      "goal": "La perte de la base fragilise le pion avancé."
    },
    {
      "fen": "k6r/8/8/8/3P4/4P3/8/K7 b - - 0 1",
      "line": [
        "h8e8",
        "a1b2",
        "e8e3",
        "b2c2",
        "e3e4"
      ],
      "prompts": [
        "Place la tour face à la base de la chaîne.",
        "Capture la base qui n’est plus protégée.",
        "Change de rangée avec ta tour pour attaquer le second pion de côté."
      ],
      "goal": "La perte de la base fragilise le pion avancé."
    }
  ],
  "strategy-rupture-levier": [
    {
      "fen": "7k/8/8/3p4/4p3/8/5PP1/7K w - - 0 1",
      "line": [
        "f2f3",
        "e4f3",
        "g2f3"
      ],
      "prompts": [
        "Fais avancer le pion f d’une case pour contester la tête de la chaîne.",
        "Reprends avec le pion g."
      ],
      "goal": "La chaîne est rompue. Le pion d5 a perdu son voisin."
    },
    {
      "fen": "k7/8/8/4p3/3p4/8/1PP5/K7 w - - 0 1",
      "line": [
        "c2c3",
        "d4c3",
        "b2c3"
      ],
      "prompts": [
        "Conteste le pion avancé avec un pas du pion c.",
        "Récupère le pion en utilisant le pion b."
      ],
      "goal": "Le pion e5 est maintenant isolé."
    },
    {
      "fen": "7k/5pp1/8/4P3/3P4/8/8/7K b - - 0 1",
      "line": [
        "f7f6",
        "e5f6",
        "g7f6"
      ],
      "prompts": [
        "Fais avancer le pion f d’une case pour contester la tête de la chaîne.",
        "Reprends avec le pion g."
      ],
      "goal": "La chaîne est rompue. Le pion d4 a perdu son voisin."
    },
    {
      "fen": "k7/1pp5/8/3P4/4P3/8/8/K7 b - - 0 1",
      "line": [
        "c7c6",
        "d5c6",
        "b7c6"
      ],
      "prompts": [
        "Conteste le pion avancé avec un pas du pion c.",
        "Récupère le pion en utilisant le pion b."
      ],
      "goal": "Le pion e4 est maintenant isolé."
    }
  ],
  "strategy-majorite": [
    {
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
    {
      "fen": "k7/7p/8/8/6PP/8/8/K7 w - - 0 1",
      "line": [
        "h4h5",
        "h7h6",
        "g4g5",
        "h6g5",
        "h5h6"
      ],
      "prompts": [
        "Avance le pion h de la majorité.",
        "Pousse le pion g pour provoquer un échange.",
        "Avance le pion h devenu passé."
      ],
      "goal": "Les poussées coordonnées et l’échange créent un pion passé."
    },
    {
      "fen": "7k/8/8/pp6/8/8/P7/7K b - - 0 1",
      "line": [
        "a5a4",
        "a2a3",
        "b5b4",
        "a3b4",
        "a4a3"
      ],
      "prompts": [
        "Avance le pion a de la majorité.",
        "Pousse le pion b pour provoquer un échange.",
        "Avance le pion a devenu passé."
      ],
      "goal": "Les poussées coordonnées et l’échange créent un pion passé."
    },
    {
      "fen": "k7/8/8/6pp/8/8/7P/K7 b - - 0 1",
      "line": [
        "h5h4",
        "h2h3",
        "g5g4",
        "h3g4",
        "h4h3"
      ],
      "prompts": [
        "Avance le pion h de la majorité.",
        "Pousse le pion g pour provoquer un échange.",
        "Avance le pion h devenu passé."
      ],
      "goal": "Les poussées coordonnées et l’échange créent un pion passé."
    }
  ],
  "strategy-pion-isole": [
    {
      "fen": "7k/8/8/3p4/8/5N2/8/7K w - - 0 1",
      "line": [
        "f3d4",
        "h8g7",
        "h1g2"
      ],
      "prompts": [
        "Bloque le pion isolé avec le cavalier.",
        "Active ensuite ton roi sur g2."
      ],
      "goal": "Le bloqueur empêche le pion isolé d’avancer."
    },
    {
      "fen": "k7/8/8/4p3/8/2N5/8/K7 w - - 0 1",
      "line": [
        "c3e4",
        "a8b7",
        "a1b2"
      ],
      "prompts": [
        "Bloque le pion isolé avec le cavalier.",
        "Active ensuite ton roi sur b2."
      ],
      "goal": "Le bloqueur empêche le pion isolé d’avancer."
    },
    {
      "fen": "7k/8/5n2/8/3P4/8/8/7K b - - 0 1",
      "line": [
        "f6d5",
        "h1g2",
        "h8g7"
      ],
      "prompts": [
        "Bloque le pion isolé avec le cavalier.",
        "Active ensuite ton roi sur g7."
      ],
      "goal": "Le bloqueur empêche le pion isolé d’avancer."
    },
    {
      "fen": "k7/8/2n5/8/4P3/8/8/K7 b - - 0 1",
      "line": [
        "c6e5",
        "a1b2",
        "a8b7"
      ],
      "prompts": [
        "Bloque le pion isolé avec le cavalier.",
        "Active ensuite ton roi sur b7."
      ],
      "goal": "Le bloqueur empêche le pion isolé d’avancer."
    }
  ],
  "avant-poste": [
    {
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
    {
      "fen": "3k4/p7/8/8/2N2P2/8/8/3K4 w - - 0 1",
      "line": [
        "c4e5",
        "a7a6",
        "d1c2",
        "a6a5",
        "c2d3"
      ],
      "prompts": [
        "Installe le cavalier sur la case soutenue par le pion.",
        "Active ton roi en conservant l’avant-poste.",
        "Rapproche le roi du centre sans déplacer le cavalier."
      ],
      "goal": "Le cavalier reste sur une case stable pendant que le roi s’active."
    },
    {
      "fen": "4k3/8/8/2p2n2/8/8/7P/4K3 b - - 0 1",
      "line": [
        "f5d4",
        "h2h3",
        "e8f7",
        "h3h4",
        "f7e6"
      ],
      "prompts": [
        "Installe le cavalier sur la case soutenue par le pion.",
        "Active ton roi en conservant l’avant-poste.",
        "Rapproche le roi du centre sans déplacer le cavalier."
      ],
      "goal": "Le cavalier reste sur une case stable pendant que le roi s’active."
    },
    {
      "fen": "3k4/8/8/2n2p2/8/8/P7/3K4 b - - 0 1",
      "line": [
        "c5e4",
        "a2a3",
        "d8c7",
        "a3a4",
        "c7d6"
      ],
      "prompts": [
        "Installe le cavalier sur la case soutenue par le pion.",
        "Active ton roi en conservant l’avant-poste.",
        "Rapproche le roi du centre sans déplacer le cavalier."
      ],
      "goal": "Le cavalier reste sur une case stable pendant que le roi s’active."
    }
  ],
  "strategy-cavalier-recentraliser": [
    {
      "fen": "4k3/8/8/N7/8/8/P7/7K w - - 0 1",
      "line": [
        "a5c4",
        "e8d7",
        "c4e5"
      ],
      "prompts": [
        "Reviens vers le centre en c4.",
        "Trouve un échec de cavalier depuis le centre."
      ],
      "goal": "Depuis e5, le cavalier contrôle huit cases dont celle du roi adverse."
    },
    {
      "fen": "3k4/8/8/7N/8/8/7P/K7 w - - 0 1",
      "line": [
        "h5f4",
        "d8c7",
        "f4e6"
      ],
      "prompts": [
        "Reviens du bord vers f4.",
        "Donne échec en avançant sur la colonne e."
      ],
      "goal": "En deux sauts le cavalier a rejoint une case active près du roi."
    },
    {
      "fen": "7k/p7/8/8/n7/8/8/4K3 b - - 0 1",
      "line": [
        "a4c5",
        "e1d2",
        "c5e4"
      ],
      "prompts": [
        "Reviens vers le centre en c5.",
        "Trouve un échec de cavalier depuis le centre."
      ],
      "goal": "Depuis e4, le cavalier contrôle huit cases dont celle du roi adverse."
    },
    {
      "fen": "k7/7p/8/8/7n/8/8/3K4 b - - 0 1",
      "line": [
        "h4f5",
        "d1c2",
        "f5e3"
      ],
      "prompts": [
        "Reviens du bord vers f5.",
        "Donne échec en avançant sur la colonne e."
      ],
      "goal": "En deux sauts le cavalier a rejoint une case active près du roi."
    }
  ],
  "strategy-fou-diagonale": [
    {
      "fen": "4k3/6p1/8/8/8/8/4B3/7K w - - 0 1",
      "line": [
        "e2b5",
        "e8e7",
        "b5c4"
      ],
      "prompts": [
        "Trouve l’échec en développant le fou vers la colonne b.",
        "Replie le fou d’une case en c4 pour couvrir deux diagonales."
      ],
      "goal": "Depuis c4, le fou garde les directions f7 et a6."
    },
    {
      "fen": "7k/6p1/8/8/8/4B3/8/7K w - - 0 1",
      "line": [
        "e3d4",
        "h8h7",
        "d4g7"
      ],
      "prompts": [
        "Place le fou en d4 pour clouer le pion à son roi.",
        "Le roi s’éloigne de la diagonale. Prends le pion."
      ],
      "goal": "Cette prise laisse roi et fou contre roi. La partie est nulle."
    },
    {
      "fen": "7k/4b3/8/8/8/8/6P1/4K3 b - - 0 1",
      "line": [
        "e7b4",
        "e1e2",
        "b4c5"
      ],
      "prompts": [
        "Trouve l’échec en développant le fou vers la colonne b.",
        "Replie le fou d’une case en c5 pour couvrir deux diagonales."
      ],
      "goal": "Depuis c5, le fou garde les directions f2 et a3."
    },
    {
      "fen": "7k/8/4b3/8/8/8/6P1/7K b - - 0 1",
      "line": [
        "e6d5",
        "h1h2",
        "d5g2"
      ],
      "prompts": [
        "Place le fou en d5 pour clouer le pion à son roi.",
        "Le roi s’éloigne de la diagonale. Prends le pion."
      ],
      "goal": "Cette prise laisse roi et fou contre roi. La partie est nulle."
    }
  ],
  "strategy-rooks-connected": [
    {
      "fen": "4k3/p7/8/8/8/8/6K1/R2B3R w - - 0 1",
      "line": [
        "d1e2",
        "a7a6",
        "a1a6"
      ],
      "prompts": [
        "Sors le fou en e2 pour relier les tours.",
        "Gagne le pion de la colonne a avec ta tour."
      ],
      "goal": "Le fou a quitté la rangée. Les tours ont pu se soutenir avant la prise."
    },
    {
      "fen": "3k4/7p/8/8/8/8/1K6/R3B2R w - - 0 1",
      "line": [
        "e1d2",
        "h7h6",
        "h1h6"
      ],
      "prompts": [
        "Sors le fou en d2 pour connecter les tours.",
        "Capture le pion de la colonne h."
      ],
      "goal": "Une tour se met en route après la sortie du fou."
    },
    {
      "fen": "r2b3r/6k1/8/8/8/8/P7/4K3 b - - 0 1",
      "line": [
        "d8e7",
        "a2a3",
        "a8a3"
      ],
      "prompts": [
        "Sors le fou en e7 pour relier les tours.",
        "Gagne le pion de la colonne a avec ta tour."
      ],
      "goal": "Le fou a quitté la rangée. Les tours ont pu se soutenir avant la prise."
    },
    {
      "fen": "r3b2r/1k6/8/8/8/8/7P/3K4 b - - 0 1",
      "line": [
        "e8d7",
        "h2h3",
        "h8h3"
      ],
      "prompts": [
        "Sors le fou en d7 pour connecter les tours.",
        "Capture le pion de la colonne h."
      ],
      "goal": "Une tour se met en route après la sortie du fou."
    }
  ],
  "colonne": [
    {
      "fen": "6k1/p1p1p1pp/8/8/8/8/P1P1P1PP/R3K3 w - - 0 1",
      "line": [
        "a1d1",
        "a7a6",
        "d1d5",
        "h7h6",
        "d5d7"
      ],
      "prompts": [
        "Vise la colonne ouverte entre c et e.",
        "Monte sur d5 pour préparer l’entrée de ta tour.",
        "Infiltre la tour pour attaquer les deux pions voisins."
      ],
      "goal": "Le roi g8 est trop loin pour reprendre la tour en d7. Les pions c7 et e7 sont visés."
    },
    {
      "fen": "7k/p7/8/8/8/8/4R3/R6K w - - 0 1",
      "line": [
        "a1e1",
        "a7a6",
        "e2e6",
        "a6a5",
        "e6h6"
      ],
      "prompts": [
        "Double tes tours sur la colonne e.",
        "Fais monter la tour de tête en e6.",
        "Transfère cette tour pour donner échec sur la colonne h."
      ],
      "goal": "Le transfert utilise une rangée libre, puis la tour attaque le roi sur sa colonne."
    },
    {
      "fen": "r3k3/p1p1p1pp/8/8/8/8/P1P1P1PP/6K1 b - - 0 1",
      "line": [
        "a8d8",
        "a2a3",
        "d8d4",
        "h2h3",
        "d4d2"
      ],
      "prompts": [
        "Vise la colonne ouverte entre c et e.",
        "Monte sur d4 pour préparer l’entrée de ta tour.",
        "Infiltre la tour pour attaquer les deux pions voisins."
      ],
      "goal": "Le roi g1 est trop loin pour reprendre la tour en d2. Les pions c2 et e2 sont visés."
    },
    {
      "fen": "r6k/4r3/8/8/8/8/P7/7K b - - 0 1",
      "line": [
        "a8e8",
        "a2a3",
        "e7e3",
        "a3a4",
        "e3h3"
      ],
      "prompts": [
        "Double tes tours sur la colonne e.",
        "Fais monter la tour de tête en e3.",
        "Transfère cette tour pour donner échec sur la colonne h."
      ],
      "goal": "Le transfert utilise une rangée libre, puis la tour attaque le roi sur sa colonne."
    }
  ],
  "strategy-semi-open": [
    {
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
      "goal": "La disparition du dernier pion ouvre la colonne. La tour active donne échec."
    },
    {
      "fen": "3k4/4p3/8/8/8/8/7P/3K3R w - - 0 1",
      "line": [
        "h1e1",
        "d8c7",
        "e1e7"
      ],
      "prompts": [
        "Occupe la colonne semi-ouverte face au pion.",
        "Capture le pion cible avec échec."
      ],
      "goal": "La disparition du dernier pion ouvre la colonne. La tour active donne échec."
    },
    {
      "fen": "r3k3/p7/8/8/8/8/3P4/4K3 b - - 0 1",
      "line": [
        "a8d8",
        "e1f2",
        "d8d2"
      ],
      "prompts": [
        "Occupe la colonne semi-ouverte face au pion.",
        "Capture le pion cible avec échec."
      ],
      "goal": "La disparition du dernier pion ouvre la colonne. La tour active donne échec."
    },
    {
      "fen": "3k3r/7p/8/8/8/8/4P3/3K4 b - - 0 1",
      "line": [
        "h8e8",
        "d1c2",
        "e8e2"
      ],
      "prompts": [
        "Occupe la colonne semi-ouverte face au pion.",
        "Capture le pion cible avec échec."
      ],
      "goal": "La disparition du dernier pion ouvre la colonne. La tour active donne échec."
    }
  ],
  "strategy-double-tour": [
    {
      "fen": "7k/p7/8/8/8/8/4R3/R6K w - - 0 1",
      "line": [
        "a1e1",
        "a7a6",
        "e2e7"
      ],
      "prompts": [
        "Double les tours sur la colonne e.",
        "Envoie la tour de tête en e7 pour couper le roi."
      ],
      "goal": "La tour arrière protège la tour avancée malgré la distance."
    },
    {
      "fen": "k7/7p/8/8/8/8/3R4/K6R w - - 0 1",
      "line": [
        "h1d1",
        "h7h6",
        "d2d6",
        "h6h5",
        "d6a6"
      ],
      "prompts": [
        "Double les tours sur la colonne d.",
        "Monte la tour de tête en d6.",
        "Transfère la tour avancée sur la colonne du roi pour donner échec."
      ],
      "goal": "Le transfert utilise une rangée libre. La tour donne ensuite échec sur la colonne a."
    },
    {
      "fen": "r6k/4r3/8/8/8/8/P7/7K b - - 0 1",
      "line": [
        "a8e8",
        "a2a3",
        "e7e2"
      ],
      "prompts": [
        "Double les tours sur la colonne e.",
        "Envoie la tour de tête en e2 pour couper le roi."
      ],
      "goal": "La tour arrière protège la tour avancée malgré la distance."
    },
    {
      "fen": "k6r/3r4/8/8/8/8/7P/K7 b - - 0 1",
      "line": [
        "h8d8",
        "h2h3",
        "d7d3",
        "h3h4",
        "d3a3"
      ],
      "prompts": [
        "Double les tours sur la colonne d.",
        "Monte la tour de tête en d3.",
        "Transfère la tour avancée sur la colonne du roi pour donner échec."
      ],
      "goal": "Le transfert utilise une rangée libre. La tour donne ensuite échec sur la colonne a."
    }
  ],
  "tour-septieme": [
    {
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
      "goal": "La tour infiltrée peut attaquer plusieurs pions à la suite sur une même rangée."
    },
    {
      "fen": "3k4/2p3p1/8/8/5B2/8/8/K6R w - - 0 1",
      "line": [
        "h1h7",
        "d8c8",
        "h7g7",
        "c8b7",
        "g7c7"
      ],
      "prompts": [
        "Infiltre ta tour sur l’avant-dernière rangée.",
        "Capture le pion de l’aile roi.",
        "Capture le pion de l’autre aile avec échec."
      ],
      "goal": "La tour infiltrée peut attaquer plusieurs pions à la suite sur une même rangée."
    },
    {
      "fen": "r6k/8/8/2b5/8/8/1P3P2/4K3 b - - 0 1",
      "line": [
        "a8a2",
        "e1f1",
        "a2b2",
        "f1g2",
        "b2f2"
      ],
      "prompts": [
        "Infiltre ta tour sur l’avant-dernière rangée.",
        "Capture le pion de l’aile dame.",
        "Capture le pion de l’autre aile avec échec."
      ],
      "goal": "La tour infiltrée peut attaquer plusieurs pions à la suite sur une même rangée."
    },
    {
      "fen": "k6r/8/8/5b2/8/8/2P3P1/3K4 b - - 0 1",
      "line": [
        "h8h2",
        "d1c1",
        "h2g2",
        "c1b2",
        "g2c2"
      ],
      "prompts": [
        "Infiltre ta tour sur l’avant-dernière rangée.",
        "Capture le pion de l’aile roi.",
        "Capture le pion de l’autre aile avec échec."
      ],
      "goal": "La tour infiltrée peut attaquer plusieurs pions à la suite sur une même rangée."
    }
  ],
  "strategy-rook-lateral": [
    {
      "fen": "4k3/p7/8/8/R7/8/1P6/7K w - - 0 1",
      "line": [
        "a4h4",
        "a7a6",
        "h4h8"
      ],
      "prompts": [
        "Passe de la colonne a à la colonne h.",
        "Donne échec sur la rangée du roi."
      ],
      "goal": "La tour a rejoint la dernière rangée depuis l’aile opposée."
    },
    {
      "fen": "7k/1p6/8/8/8/8/8/R6K w - - 0 1",
      "line": [
        "a1a3",
        "b7b6",
        "a3h3"
      ],
      "prompts": [
        "Monte ta tour de deux cases pour préparer le passage.",
        "Utilise la rangée dégagée pour faire échec sur la colonne h."
      ],
      "goal": "Une montée puis une traversée ont créé une attaque sur le roi."
    },
    {
      "fen": "7k/1p6/8/r7/8/8/P7/4K3 b - - 0 1",
      "line": [
        "a5h5",
        "a2a3",
        "h5h1"
      ],
      "prompts": [
        "Passe de la colonne a à la colonne h.",
        "Donne échec sur la rangée du roi."
      ],
      "goal": "La tour a rejoint la dernière rangée depuis l’aile opposée."
    },
    {
      "fen": "r6k/8/8/8/8/8/1P6/7K b - - 0 1",
      "line": [
        "a8a6",
        "b2b3",
        "a6h6"
      ],
      "prompts": [
        "Monte ta tour de deux cases pour préparer le passage.",
        "Utilise la rangée dégagée pour faire échec sur la colonne h."
      ],
      "goal": "Une montée puis une traversée ont créé une attaque sur le roi."
    }
  ],
  "echanger-dames": [
    {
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
      "goal": "Les dames disparaissent. Le rôle des rois et des pions devient central."
    },
    {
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
    {
      "fen": "4k3/p3q3/8/8/4Q3/4K3/7P/8 b - - 0 1",
      "line": [
        "e7e4",
        "e3e4",
        "a7a5"
      ],
      "prompts": [
        "Propose l’échange des dames avec échec.",
        "Après la reprise du roi, avance ton pion éloigné."
      ],
      "goal": "Les dames disparaissent. Le rôle des rois et des pions devient central."
    },
    {
      "fen": "4k3/p3q3/8/8/4Q3/4K3/7P/8 b - - 0 1",
      "line": [
        "e7e4",
        "e3e4",
        "e8d7"
      ],
      "prompts": [
        "Échange les dames avec échec.",
        "Une fois les dames échangées, active ton roi."
      ],
      "goal": "La finale de pions obtenue demande l’activité du roi."
    }
  ],
  "roi-actif": [
    {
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
    {
      "fen": "7k/8/8/4P3/8/4K3/7P/8 w - - 0 1",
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
        "Soutiens le pion avancé avec ton roi depuis d5."
      ],
      "goal": "Le roi peut accompagner un pion en contrôlant les cases clés."
    },
    {
      "fen": "8/4k3/8/3p4/8/6K1/8/8 b - - 0 1",
      "line": [
        "e7d6",
        "g3f4",
        "d6c5",
        "f4e3",
        "d5d4"
      ],
      "prompts": [
        "Rapproche le roi du pion allié.",
        "Active le roi pour contrôler le centre.",
        "Avance le pion soutenu par le roi."
      ],
      "goal": "Le roi actif facilite l’avancée de son pion."
    },
    {
      "fen": "8/7p/4k3/8/4p3/8/8/7K b - - 0 1",
      "line": [
        "e6e5",
        "h1g2",
        "e4e3",
        "g2f3",
        "e5d4"
      ],
      "prompts": [
        "Rapproche ton roi de son pion.",
        "Avance le pion passé.",
        "Soutiens le pion avancé avec ton roi depuis d4."
      ],
      "goal": "Le roi peut accompagner un pion en contrôlant les cases clés."
    }
  ],
  "opposition": [
    {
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
    {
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
    {
      "fen": "8/p7/4k3/8/8/4K3/8/8 b - - 0 1",
      "line": [
        "e6e5",
        "e3d3",
        "e5f4",
        "d3d4",
        "a7a5"
      ],
      "prompts": [
        "Prends l’opposition directe.",
        "Avance ton roi du côté opposé au roi adverse.",
        "Mobilise le pion éloigné."
      ],
      "goal": "L’opposition est un moyen de gagner du terrain, pas une fin en soi."
    },
    {
      "fen": "4k3/p7/8/8/8/8/8/4K3 b - - 0 1",
      "line": [
        "e8e7",
        "e1d2",
        "e7d6",
        "d2c3",
        "d6c5"
      ],
      "prompts": [
        "Prends l’opposition distante sur la même colonne.",
        "Rapproche-toi du centre en suivant le roi adverse.",
        "Prends une opposition directe face au roi."
      ],
      "goal": "L’opposition distante peut préparer une opposition directe."
    }
  ],
  "end-opposition-distante": [
    {
      "fen": "4k3/8/8/8/8/8/7P/4K3 w - - 0 1",
      "line": [
        "e1e2",
        "e8e7",
        "e2e3",
        "e7e6",
        "e3e4"
      ],
      "prompts": [
        "Laisse cinq cases entre les rois.",
        "Conserve l’opposition avec trois cases libres.",
        "Réduis l’écart à une case vide."
      ],
      "goal": "L’opposition est passée de distante à directe sans perdre le trait favorable."
    },
    {
      "fen": "3k4/8/8/8/8/8/7P/3K4 w - - 0 1",
      "line": [
        "d1d2",
        "d8e7",
        "d2e3",
        "e7f6",
        "e3f4"
      ],
      "prompts": [
        "Prends l’opposition distante sur la même colonne.",
        "Rapproche-toi du centre en suivant le roi adverse.",
        "Prends une opposition directe face au roi."
      ],
      "goal": "L’opposition distante peut préparer une opposition directe."
    },
    {
      "fen": "4k3/7p/8/8/8/8/8/4K3 b - - 0 1",
      "line": [
        "e8e7",
        "e1e2",
        "e7e6",
        "e2e3",
        "e6e5"
      ],
      "prompts": [
        "Laisse cinq cases entre les rois.",
        "Conserve l’opposition avec trois cases libres.",
        "Réduis l’écart à une case vide."
      ],
      "goal": "L’opposition est passée de distante à directe sans perdre le trait favorable."
    },
    {
      "fen": "3k4/7p/8/8/8/8/8/3K4 b - - 0 1",
      "line": [
        "d8d7",
        "d1e2",
        "d7e6",
        "e2f3",
        "e6f5"
      ],
      "prompts": [
        "Prends l’opposition distante sur la même colonne.",
        "Rapproche-toi du centre en suivant le roi adverse.",
        "Prends une opposition directe face au roi."
      ],
      "goal": "L’opposition distante peut préparer une opposition directe."
    }
  ],
  "pion-passe": [
    {
      "fen": "k7/8/p7/4P3/8/8/8/7K w - - 0 1",
      "line": [
        "e5e6",
        "a6a5",
        "e6e7",
        "a5a4",
        "e7e8q"
      ],
      "prompts": [
        "Avance le pion passé e.",
        "Poursuis jusqu’à l’avant-dernière rangée.",
        "Promeus le pion en dame."
      ],
      "goal": "Calcule le nombre de temps nécessaires à la promotion."
    },
    {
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
        "Soutiens le pion avancé avec ton roi depuis d5."
      ],
      "goal": "Le roi peut accompagner un pion en contrôlant les cases clés."
    },
    {
      "fen": "7k/8/8/8/4p3/P7/8/K7 b - - 0 1",
      "line": [
        "e4e3",
        "a3a4",
        "e3e2",
        "a4a5",
        "e2e1q"
      ],
      "prompts": [
        "Avance le pion passé e.",
        "Poursuis jusqu’à l’avant-dernière rangée.",
        "Promeus le pion en dame."
      ],
      "goal": "Calcule le nombre de temps nécessaires à la promotion."
    },
    {
      "fen": "8/8/4k3/8/4p3/8/8/7K b - - 0 1",
      "line": [
        "e6e5",
        "h1g2",
        "e4e3",
        "g2f3",
        "e5d4"
      ],
      "prompts": [
        "Rapproche ton roi de son pion.",
        "Avance le pion passé.",
        "Soutiens le pion avancé avec ton roi depuis d4."
      ],
      "goal": "Le roi peut accompagner un pion en contrôlant les cases clés."
    }
  ],
  "pion-protege": [
    {
      "fen": "k7/8/8/4P3/8/3P4/8/7K w - - 0 1",
      "line": [
        "d3d4",
        "a8b7",
        "d4d5",
        "b7c7",
        "e5e6"
      ],
      "prompts": [
        "Défends ton pion e en avançant son voisin.",
        "Avance le pion d pour créer deux pions côte à côte.",
        "Avance le pion e pour rétablir le soutien en diagonale."
      ],
      "goal": "Les pions côte à côte ne se protègent pas. La dernière poussée restaure le soutien."
    },
    {
      "fen": "7k/8/8/3P4/8/4P3/8/K7 w - - 0 1",
      "line": [
        "e3e4",
        "h8g7",
        "e4e5",
        "g7f7",
        "d5d6"
      ],
      "prompts": [
        "Protège le pion d5 avec son voisin.",
        "Amène tes deux pions côte à côte.",
        "Avance le pion d pour rétablir le soutien en diagonale."
      ],
      "goal": "Le pion e5 protège d6. Le roi adverse ne peut pas prendre le pion de tête."
    },
    {
      "fen": "7k/8/3p4/8/4p3/8/8/K7 b - - 0 1",
      "line": [
        "d6d5",
        "a1b2",
        "d5d4",
        "b2c2",
        "e4e3"
      ],
      "prompts": [
        "Défends ton pion e en avançant son voisin.",
        "Avance le pion d pour créer deux pions côte à côte.",
        "Avance le pion e pour rétablir le soutien en diagonale."
      ],
      "goal": "Les pions côte à côte ne se protègent pas. La dernière poussée restaure le soutien."
    },
    {
      "fen": "k7/8/4p3/8/3p4/8/8/7K b - - 0 1",
      "line": [
        "e6e5",
        "h1g2",
        "e5e4",
        "g2f2",
        "d4d3"
      ],
      "prompts": [
        "Protège le pion d4 avec son voisin.",
        "Amène tes deux pions côte à côte.",
        "Avance le pion d pour rétablir le soutien en diagonale."
      ],
      "goal": "Le pion e4 protège d3. Le roi adverse ne peut pas prendre le pion de tête."
    }
  ],
  "end-roi-escorte": [
    {
      "fen": "7k/8/8/4P3/8/4K3/8/8 w - - 0 1",
      "line": [
        "e3e4",
        "h8g7",
        "e4d5",
        "g7f7",
        "e5e6"
      ],
      "prompts": [
        "Rapproche ton roi en ligne droite.",
        "Amène-le à côté du pion sur d5.",
        "Pousse le pion qui reste protégé par le roi."
      ],
      "goal": "Le pas diagonal a permis au roi de contrôler la prochaine case du pion."
    },
    {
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
    {
      "fen": "8/8/4k3/8/4p3/8/8/7K b - - 0 1",
      "line": [
        "e6e5",
        "h1g2",
        "e5d4",
        "g2f2",
        "e4e3"
      ],
      "prompts": [
        "Rapproche ton roi en ligne droite.",
        "Amène-le à côté du pion sur d4.",
        "Pousse le pion qui reste protégé par le roi."
      ],
      "goal": "Le pas diagonal a permis au roi de contrôler la prochaine case du pion."
    },
    {
      "fen": "8/8/4p3/4k3/8/8/8/7K b - - 0 1",
      "line": [
        "e5e4",
        "h1g2",
        "e4e3",
        "g2g3",
        "e6e5"
      ],
      "prompts": [
        "Place le roi devant son pion.",
        "Gagne du terrain vers les cases clés.",
        "Fais avancer le pion derrière le roi."
      ],
      "goal": "Le roi ouvre la voie au pion."
    }
  ],
  "end-roi-devant": [
    {
      "fen": "7k/8/8/8/4K3/4P3/8/8 w - - 0 1",
      "line": [
        "e4e5",
        "h8g7",
        "e5d6",
        "g7f6",
        "e3e4"
      ],
      "prompts": [
        "Avance le roi de deux rangées devant le pion.",
        "Choisis d6 pour libérer la colonne et gagner du terrain.",
        "Fais avancer le pion derrière le roi."
      ],
      "goal": "Le roi fait écran devant le pion et prépare sa marche."
    },
    {
      "fen": "k7/8/8/8/3K4/3P4/8/8 w - - 0 1",
      "line": [
        "d4d5",
        "a8b7",
        "d5d6",
        "b7b6",
        "d3d4"
      ],
      "prompts": [
        "Place le roi devant son pion.",
        "Gagne du terrain vers les cases clés.",
        "Fais avancer le pion derrière le roi."
      ],
      "goal": "Le roi ouvre la voie au pion."
    },
    {
      "fen": "8/8/4p3/4k3/8/8/8/7K b - - 0 1",
      "line": [
        "e5e4",
        "h1g2",
        "e4d3",
        "g2f3",
        "e6e5"
      ],
      "prompts": [
        "Avance le roi de deux rangées devant le pion.",
        "Choisis d3 pour libérer la colonne et gagner du terrain.",
        "Fais avancer le pion derrière le roi."
      ],
      "goal": "Le roi fait écran devant le pion et prépare sa marche."
    },
    {
      "fen": "8/8/3p4/3k4/8/8/8/K7 b - - 0 1",
      "line": [
        "d5d4",
        "a1b2",
        "d4d3",
        "b2b3",
        "d6d5"
      ],
      "prompts": [
        "Place le roi devant son pion.",
        "Gagne du terrain vers les cases clés.",
        "Fais avancer le pion derrière le roi."
      ],
      "goal": "Le roi ouvre la voie au pion."
    }
  ],
  "end-carre-pion": [
    {
      "fen": "8/8/8/8/6p1/8/2K5/k7 w - - 0 1",
      "line": [
        "c2d3",
        "g4g3",
        "d3e2",
        "g3g2",
        "e2f2"
      ],
      "prompts": [
        "Entre dans le carré en diagonale vers le pion.",
        "Rejoins e2 pour préparer l’interception.",
        "Contrôle la case de promotion en te plaçant en f2."
      ],
      "goal": "Si le pion promeut en g1, le roi le prend immédiatement."
    },
    {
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
    {
      "fen": "K7/2k5/8/6P1/8/8/8/8 b - - 0 1",
      "line": [
        "c7d6",
        "g5g6",
        "d6e7",
        "g6g7",
        "e7f7"
      ],
      "prompts": [
        "Entre dans le carré en diagonale vers le pion.",
        "Rejoins e7 pour préparer l’interception.",
        "Contrôle la case de promotion en te plaçant en f7."
      ],
      "goal": "Si le pion promeut en g8, le roi le prend immédiatement."
    },
    {
      "fen": "7K/5k2/8/1P6/8/8/8/8 b - - 0 1",
      "line": [
        "f7e6",
        "b5b6",
        "e6d6",
        "b6b7",
        "d6c7"
      ],
      "prompts": [
        "Rapproche le roi du trajet du pion.",
        "Poursuis vers la colonne b.",
        "Contrôle la case de promotion."
      ],
      "goal": "Le roi atteint le carré à temps."
    }
  ],
  "pion-exterieur": [
    {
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
    {
      "fen": "8/1k6/8/7P/8/3P4/3K4/8 w - - 0 1",
      "line": [
        "h5h6",
        "b7c6",
        "h6h7",
        "c6d6",
        "h7h8q"
      ],
      "prompts": [
        "Avance le pion extérieur éloigné.",
        "Continue tant que le roi ne peut pas rattraper le pion.",
        "Promeus le pion extérieur."
      ],
      "goal": "Un pion extérieur peut être une menace éloignée de l’autre secteur."
    },
    {
      "fen": "8/4k3/4p3/8/p7/8/6K1/8 b - - 0 1",
      "line": [
        "a4a3",
        "g2f3",
        "a3a2",
        "f3e3",
        "a2a1q"
      ],
      "prompts": [
        "Avance le pion extérieur éloigné.",
        "Continue tant que le roi ne peut pas rattraper le pion.",
        "Promeus le pion extérieur."
      ],
      "goal": "Un pion extérieur peut être une menace éloignée de l’autre secteur."
    },
    {
      "fen": "8/3k4/3p4/8/7p/8/1K6/8 b - - 0 1",
      "line": [
        "h4h3",
        "b2c3",
        "h3h2",
        "c3d3",
        "h2h1q"
      ],
      "prompts": [
        "Avance le pion extérieur éloigné.",
        "Continue tant que le roi ne peut pas rattraper le pion.",
        "Promeus le pion extérieur."
      ],
      "goal": "Un pion extérieur peut être une menace éloignée de l’autre secteur."
    }
  ],
  "end-pion-course": [
    {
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
    {
      "fen": "7k/1P6/8/8/8/8/6p1/K7 w - - 0 1",
      "line": [
        "b7b8q",
        "h8g7",
        "b8g3"
      ],
      "prompts": [
        "Promeus le pion en dame avec échec.",
        "Rejoins la colonne du pion en g3 pour attaquer ce pion avec échec."
      ],
      "goal": "Le roi doit à nouveau parer l’échec. La dame se rapproche du pion à arrêter."
    },
    {
      "fen": "7k/P7/8/8/8/8/6p1/K7 b - - 0 1",
      "line": [
        "g2g1q",
        "a1b2",
        "g1a7"
      ],
      "prompts": [
        "Promeus le pion avant celui de l’adversaire.",
        "Capture le pion adverse avant sa promotion."
      ],
      "goal": "Une promotion avec échec donne un tempo pour arrêter l’autre pion."
    },
    {
      "fen": "k7/6P1/8/8/8/8/1p6/7K b - - 0 1",
      "line": [
        "b2b1q",
        "h1g2",
        "b1g6"
      ],
      "prompts": [
        "Promeus le pion en dame avec échec.",
        "Rejoins la colonne du pion en g6 pour attaquer ce pion avec échec."
      ],
      "goal": "Le roi doit à nouveau parer l’échec. La dame se rapproche du pion à arrêter."
    }
  ],
  "end-promotion-choix": [
    {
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
        "Active le cavalier vers c7.",
        "Recentre le cavalier sur d5."
      ],
      "goal": "Le saut donne échec dès la promotion. Ce motif illustre une possibilité, sans assurer le gain."
    },
    {
      "fen": "8/3P3p/2k5/8/8/8/8/K7 w - - 0 1",
      "line": [
        "d7d8n",
        "c6d7",
        "d8f7",
        "h7h6",
        "f7e5"
      ],
      "prompts": [
        "Sous-promeus en cavalier pour donner échec.",
        "Active le cavalier vers f7.",
        "Recentre le cavalier sur e5."
      ],
      "goal": "Le saut donne échec dès la promotion. Ce motif illustre une possibilité, sans assurer le gain."
    },
    {
      "fen": "7k/8/8/8/8/5K2/P3p3/8 b - - 0 1",
      "line": [
        "e2e1n",
        "f3e2",
        "e1c2",
        "a2a3",
        "c2d4"
      ],
      "prompts": [
        "Sous-promeus en cavalier pour donner échec.",
        "Active le cavalier vers c2.",
        "Recentre le cavalier sur d4."
      ],
      "goal": "Le saut donne échec dès la promotion. Ce motif illustre une possibilité, sans assurer le gain."
    },
    {
      "fen": "k7/8/8/8/8/2K5/3p3P/8 b - - 0 1",
      "line": [
        "d2d1n",
        "c3d2",
        "d1f2",
        "h2h3",
        "f2e4"
      ],
      "prompts": [
        "Sous-promeus en cavalier pour donner échec.",
        "Active le cavalier vers f2.",
        "Recentre le cavalier sur e4."
      ],
      "goal": "Le saut donne échec dès la promotion. Ce motif illustre une possibilité, sans assurer le gain."
    }
  ],
  "tour-derriere": [
    {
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
    {
      "fen": "5k2/8/8/3P4/8/8/8/K6R w - - 0 1",
      "line": [
        "h1d1",
        "f8e7",
        "d5d6",
        "e7e6",
        "d6d7"
      ],
      "prompts": [
        "Place la tour derrière le pion passé.",
        "Pousse le pion avec le soutien de la tour.",
        "Avance encore le pion si la case reste libre."
      ],
      "goal": "La tour garde le pion sous protection en restant derrière."
    },
    {
      "fen": "r6k/8/8/8/4p3/8/8/2K5 b - - 0 1",
      "line": [
        "a8e8",
        "c1d2",
        "e4e3",
        "d2d3",
        "e3e2"
      ],
      "prompts": [
        "Place la tour derrière le pion passé.",
        "Pousse le pion avec le soutien de la tour.",
        "Avance encore le pion si la case reste libre."
      ],
      "goal": "La tour garde le pion sous protection en restant derrière."
    },
    {
      "fen": "k6r/8/8/8/3p4/8/8/5K2 b - - 0 1",
      "line": [
        "h8d8",
        "f1e2",
        "d4d3",
        "e2e3",
        "d3d2"
      ],
      "prompts": [
        "Place la tour derrière le pion passé.",
        "Pousse le pion avec le soutien de la tour.",
        "Avance encore le pion si la case reste libre."
      ],
      "goal": "La tour garde le pion sous protection en restant derrière."
    }
  ],
  "v5-tour-pion-passe": [
    {
      "fen": "7k/8/4P3/8/8/8/8/R5K1 w - - 0 1",
      "line": [
        "a1e1",
        "h8g7",
        "e6e7"
      ],
      "prompts": [
        "Place ta tour derrière ton pion e.",
        "Avance ton pion soutenu vers la promotion."
      ],
      "goal": "Soutenir le pion puis le faire avancer."
    },
    {
      "fen": "7k/8/3P4/8/8/8/8/R5K1 w - - 0 1",
      "line": [
        "a1d1",
        "h8g7",
        "d6d7"
      ],
      "prompts": [
        "Place la tour derrière ton pion d.",
        "Avance le pion soutenu d’une case."
      ],
      "goal": "Illustrer le même principe sur une autre colonne."
    },
    {
      "fen": "r5k1/8/8/8/8/4p3/8/7K b - - 0 1",
      "line": [
        "a8e8",
        "h1g2",
        "e3e2"
      ],
      "prompts": [
        "Place ta tour derrière ton pion e.",
        "Avance ton pion soutenu vers la promotion."
      ],
      "goal": "Soutenir le pion puis le faire avancer."
    },
    {
      "fen": "r5k1/8/8/8/8/3p4/8/7K b - - 0 1",
      "line": [
        "a8d8",
        "h1g2",
        "d3d2"
      ],
      "prompts": [
        "Place la tour derrière ton pion d.",
        "Avance le pion soutenu d’une case."
      ],
      "goal": "Illustrer le même principe sur une autre colonne."
    }
  ],
  "end-tour-coupe": [
    {
      "fen": "4k3/8/8/8/8/8/8/R3K3 w - - 0 1",
      "line": [
        "a1a5",
        "e8d7",
        "e1d2"
      ],
      "prompts": [
        "Coupe le roi adverse sur la cinquième rangée de ton camp.",
        "Approche ton roi du centre en avançant sur la colonne d."
      ],
      "goal": "La tour restreint le roi adverse. Ton roi vient en renfort."
    },
    {
      "fen": "3k4/8/8/8/8/8/8/1R2K3 w - - 0 1",
      "line": [
        "b1b5",
        "d8c7",
        "e1d2"
      ],
      "prompts": [
        "Place la tour sur la cinquième rangée de ton camp.",
        "Approche le roi vers la colonne d en avançant d’une case."
      ],
      "goal": "La tour contrôle la ligne tandis que le roi gagne du terrain."
    },
    {
      "fen": "r3k3/8/8/8/8/8/8/4K3 b - - 0 1",
      "line": [
        "a8a4",
        "e1d2",
        "e8d7"
      ],
      "prompts": [
        "Coupe le roi adverse sur la cinquième rangée de ton camp.",
        "Approche ton roi du centre en avançant sur la colonne d."
      ],
      "goal": "La tour restreint le roi adverse. Ton roi vient en renfort."
    },
    {
      "fen": "1r2k3/8/8/8/8/8/8/3K4 b - - 0 1",
      "line": [
        "b8b4",
        "d1c2",
        "e8d7"
      ],
      "prompts": [
        "Place la tour sur la cinquième rangée de ton camp.",
        "Approche le roi vers la colonne d en avançant d’une case."
      ],
      "goal": "La tour contrôle la ligne tandis que le roi gagne du terrain."
    }
  ],
  "end-tour-vs-pion": [
    {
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
    {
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
    },
    {
      "fen": "r6k/8/3P4/8/8/8/8/7K b - - 0 1",
      "line": [
        "a8d8",
        "d6d7",
        "d8d7"
      ],
      "prompts": [
        "Place la tour devant le pion, sur sa colonne.",
        "Capture le pion quand il avance sans protection."
      ],
      "goal": "Bloquer puis capturer est une autre manière de stopper un pion."
    },
    {
      "fen": "r6k/p7/3P4/8/8/8/8/7K b - - 0 1",
      "line": [
        "a8d8",
        "h1g2",
        "d8d6"
      ],
      "prompts": [
        "Bloque le pion en plaçant la tour devant lui.",
        "Capture le pion resté sans soutien."
      ],
      "goal": "Une tour peut bloquer le pion puis le prendre."
    }
  ],
  "end-maitrise-pat": [
    {
      "fen": "7k/8/2Q2K2/8/8/8/8/8 w - - 0 1",
      "line": [
        "c6c7",
        "h8g8",
        "c7g7"
      ],
      "prompts": [
        "Avance la dame d’une case sur sa colonne en laissant une issue au roi.",
        "Donne mat avec la dame protégée par le roi."
      ],
      "goal": "Sans échec, il faut préserver un coup légal pour éviter le pat."
    },
    {
      "fen": "k7/8/2KQ4/8/8/8/8/8 w - - 0 1",
      "line": [
        "d6d7",
        "a8b8",
        "d7b7"
      ],
      "prompts": [
        "Place la dame sur l’avant-dernière rangée en laissant une fuite au roi.",
        "Donne mat avec la dame protégée par le roi."
      ],
      "goal": "Sans échec, il faut préserver un coup légal pour éviter le pat."
    },
    {
      "fen": "8/8/8/8/8/2q2k2/8/7K b - - 0 1",
      "line": [
        "c3c2",
        "h1g1",
        "c2g2"
      ],
      "prompts": [
        "Avance la dame d’une case sur sa colonne en laissant une issue au roi.",
        "Donne mat avec la dame protégée par le roi."
      ],
      "goal": "Sans échec, il faut préserver un coup légal pour éviter le pat."
    },
    {
      "fen": "8/8/8/8/8/2kq4/8/K7 b - - 0 1",
      "line": [
        "d3d2",
        "a1b1",
        "d2b2"
      ],
      "prompts": [
        "Place la dame sur l’avant-dernière rangée en laissant une fuite au roi.",
        "Donne mat avec la dame protégée par le roi."
      ],
      "goal": "Sans échec, il faut préserver un coup légal pour éviter le pat."
    }
  ],
  "end-mat-coordination": [
    {
      "fen": "k7/8/8/1K6/8/8/8/4R3 w - - 0 1",
      "line": [
        "b5b6",
        "a8b8",
        "e1e8"
      ],
      "prompts": [
        "Enferme le roi en plaçant ton roi en b6.",
        "Termine avec un échec de tour sur la rangée du fond."
      ],
      "goal": "Le roi retire les cases a7, b7 et c7. La tour ferme la rangée du fond."
    },
    {
      "fen": "7k/8/8/6K1/8/8/8/2R5 w - - 0 1",
      "line": [
        "g5g6",
        "h8g8",
        "c1c8"
      ],
      "prompts": [
        "Approche ton roi en g6.",
        "Donne mat à distance sur la rangée de bord."
      ],
      "goal": "Les sorties f7, g7 et h7 sont contrôlées par le roi."
    },
    {
      "fen": "4r3/8/8/8/1k6/8/8/K7 b - - 0 1",
      "line": [
        "b4b3",
        "a1b1",
        "e8e1"
      ],
      "prompts": [
        "Enferme le roi en plaçant ton roi en b3.",
        "Termine avec un échec de tour sur la rangée du fond."
      ],
      "goal": "Le roi retire les cases a2, b2 et c2. La tour ferme la rangée du fond."
    },
    {
      "fen": "2r5/8/8/8/6k1/8/8/7K b - - 0 1",
      "line": [
        "g4g3",
        "h1g1",
        "c8c1"
      ],
      "prompts": [
        "Approche ton roi en g3.",
        "Donne mat à distance sur la rangée de bord."
      ],
      "goal": "Les sorties f2, g2 et h2 sont contrôlées par le roi."
    }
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
function question(prompt,values,correctValue,seed,props){
 const choices=values.slice(0,3),correct=seed%3;
 choices.splice(choices.indexOf(correctValue),1);choices.splice(correct,0,correctValue);
 return {kind:'quiz',quiz:{prompt,choices,correct,...props}};
}
function vision(Chess,s,seed){
 // Reconstituer mentalement la position après le premier coup. Ni les cases de départ ni les réponses ne sont prédéfinies.
 const c=new Chess(s.fen),m=c.move(asMove(s.line[0])),t=targets(c,m.to);
 const rank=x=>{const p=c.get(x);return p?(p.color===m.color?3:5):['d4','d5','e4','e5'].includes(x)?2:0};
 const good=t.slice().sort((a,b)=>rank(b)-rank(a)||distance(m.to,a)-distance(m.to,b))[0];
 const other=squares.filter(x=>x!==m.to&&x!==m.from&&!t.includes(x)).sort((a,b)=>distance(good,a)-distance(good,b));
 const name=piece(m.promotion||m.piece);
 const prompt=action(m)+' Quelle case '+name+' en '+m.to+' '+(['q','r'].includes(m.promotion||m.piece)?'contrôle-t-elle':'contrôle-t-il')+' après ce coup ?';
 const answer=up(name)+' en '+m.to+' contrôle '+good+'. '+(t.length===1?'C’est sa seule case de contrôle.':t.length<=8?'Les cases contrôlées directement sont '+t.join(', ')+'.':'Le trajet de '+m.to+' à '+good+' ne rencontre aucun obstacle intermédiaire.')+(c.get(good)?.color===m.color?' La pièce alliée qui occupe cette case est défendue.':'');
 return question(prompt,[good,other[0],other[1]],good,seed,{fen:s.fen,type:'vision',move:s.line[0],explanation:answer.trim(),hint:'Imagine la pièce sur '+m.to+'. Vérifie son mouvement et les obstacles après le coup.'});
}
function anticipation(Chess,s,seed){
 const c=new Chess(s.fen),m=c.move(asMove(s.line[0])),legal=c.moves({verbose:true}),reply=legal.find(r=>asUci(r)===s.line[1]);
 const options=[reply.to],destinations=new Set(legal.filter(r=>r.from===reply.from).map(r=>r.to));
 const plausible=targets(c,reply.from);
 const others=squares.filter(x=>x!==reply.from&&!destinations.has(x)&&c.get(x)?.color!==c.turn()).sort((a,b)=>Number(plausible.includes(b))-Number(plausible.includes(a))||distance(reply.to,a)-distance(reply.to,b));
 options.push(...others.slice(0,2));
 const prompt=action(m)+' Parmi les trois cases proposées, où '+piece(reply.piece)+' en '+reply.from+' peut-'+(['q','r'].includes(reply.piece)?'elle':'il')+' aller en réponse ?';
 const desc=action(reply)+' '+(c.in_check()?'Cette parade élimine l’échec. ':'');
 const r=c.move(asMove(s.line[1]));
 return question(prompt,options,reply.to,seed,{fen:s.fen,type:'reply',move:s.line[0],reply:s.line[1],explanation:desc+impact(c,r),hint:'Imagine d’abord le changement en '+m.to+'. Vérifie ensuite les mouvements possibles de la pièce en '+reply.from+' et la sécurité de son roi.'});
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
 return {kind:'quiz',quiz:{type:'choice',prompt:task.prompt+' Quel coup choisis-tu ?',choices,correct:seed%3,fen:task.fen,candidates,move:asUci(solution),explanation:task.explanation,hint:'Compare les trois cases d’arrivée à l’objectif. Tous les coups proposés sont légaux.'}};
}
function crossed(s,seed){
 // Un débutant peut lire le trajet avant d’apprendre comment le pion attaque.
 const u=s.line[0],file=u[0],square=file+'3';
 return question('Le pion blanc avance de '+file+'2 à '+file+'4. Quelle case doit être libre en plus de la case d’arrivée ?',
  [square,file+'5','f3'],square,seed,{fen:s.fen,type:'crossed',move:u,
   explanation:'Le pion traverse '+square+' avant d’arriver en '+file+'4. Une seule pièce sur son chemin suffirait à le bloquer.',
   hint:'Pars de '+file+'2 et fais un seul pas vers la rangée 8. Quelle case vois-tu ?'});
}
function course(l,Chess){
 const [a,b,x,y]=lines[l.id].map(s=>({kind:'sequence',...s}));
 const [w,k]=l.tasks,seed=[...l.id].reduce((n,c)=>n+c.charCodeAt(0),0);
 return [{kind:'board',task:w},{kind:'board',task:k},{kind:'quiz',quiz:l.quiz},
 a,l.id==='pion-double'?crossed(a,seed):vision(Chess,a,seed),b,anticipation(Chess,b,seed+1),
 x,recall(Chess,w,seed+2),y,recall(Chess,k,seed+4),{kind:'quiz',quiz:l.application}];
}
function frames(Chess,sequence){
 const c=new Chess(sequence.fen),out=[];
 for(const [i,u] of sequence.line.entries()){
  const m=c.move(asMove(u));if(!m)throw Error('Exemple incohérent');
  out.push({fen:c.fen(),m,caption:action(m)+' '+impact(c,m),intent:i%2?'Réponse possible':sequence.prompts[i/2]});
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
return {TOTAL,course,mirrorFen,targets,describe,impact,frames,accepts};
});
