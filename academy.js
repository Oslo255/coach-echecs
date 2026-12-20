/* Leçons originales de Coach d'échecs. Aucune analyse distante nécessaire. */
(function(root,factory){const a=factory();if(typeof module==='object'&&module.exports)module.exports=a;else root.CoachAcademy=a;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
// Les identifiants historiques préservent les scores, les favoris du coach et les trophées.
const lessons=[
  {
    "id": "pion-double",
    "level": 1,
    "category": "rules",
    "phase": "op",
    "title": "Avancer un pion et jouer le double pas",
    "theory": "Les pions blancs avancent vers la rangée 8 et les pions noirs vers la rangée 1. Chaque pion peut avancer d’une ou deux cases à son premier déplacement si la voie est libre.",
    "method": "Pour lire une case, prends la lettre de la colonne puis le numéro de la rangée. Le pion en e2 est sur la colonne e et la rangée 2. Sélectionne le pion, puis sa case d’arrivée.",
    "trap": "Le double pas n’est possible que depuis la rangée 2 pour les Blancs ou 7 pour les Noirs. Les deux cases du trajet doivent être libres.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1",
        "prompt": "Gagne le maximum de terrain avec ton pion en un seul coup.",
        "answers": [
          "e2e4"
        ],
        "goal": "moves",
        "explanation": "Depuis sa case de départ e2, le pion peut franchir e3 et arriver en e4. Il avancera désormais d’une seule case à la fois."
      },
      {
        "fen": "4k3/4p3/8/8/8/8/8/4K3 b - - 0 1",
        "prompt": "Gagne le maximum de terrain avec ton pion en un seul coup.",
        "answers": [
          "e7e5"
        ],
        "goal": "moves",
        "explanation": "De e7 à e5, le pion noir traverse e6. Dans ce sens, les numéros diminuent. Au prochain coup, il pourra avancer en e4 si la case reste libre."
      }
    ],
    "quiz": {
      "prompt": "Ton pion blanc vient de passer de e2 à e3. Au prochain tour, jusqu’où peut-il avancer tout droit si la voie est libre ?",
      "choices": [
        "e4",
        "e5",
        "e2"
      ],
      "correct": 0,
      "explanation": "En allant de e2 en e3, ce pion a quitté sa case de départ. Il ne peut plus avancer que d’une case à la fois, ici jusqu’en e4.",
      "hint": "Le pion est-il encore sur sa case de départ ? Compte le nombre de rangées qu’il peut franchir après avoir quitté e2."
    },
    "application": {
      "prompt": "Un pion blanc est en e2. Une pièce occupe e3 et e4 est libre. Jusqu’où peut-il avancer tout droit ?",
      "choices": [
        "Il peut aller en e4",
        "Il reste bloqué",
        "Il peut prendre en e3"
      ],
      "correct": 1,
      "explanation": "Le double pas exige deux cases libres. Une prise ordinaire de pion se fait en diagonale.",
      "hint": "Regarde la case entre e2 et e4. Le pion peut-il franchir une pièce ?"
    }
  },
  {
    "id": "capture-pion",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Capturer avec un pion",
    "theory": "Le pion avance tout droit quand le passage est libre. Pour capturer, il se déplace d’une case en diagonale vers le camp adverse.",
    "method": "Repère les deux cases devant lui, à gauche et à droite. Une cible sur l’une de ces cases peut être prise si ton roi reste en sécurité.",
    "trap": "Même pour sa première capture, un pion ne se déplace que d’une rangée.",
    "tasks": [
      {
        "fen": "4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1",
        "prompt": "Capture le seul pion adverse avec le tien.",
        "answers": [
          "e4d5"
        ],
        "goal": "moves",
        "explanation": "Repère les deux cases devant lui, à gauche et à droite. Une cible sur l’une de ces cases peut être prise si ton roi reste en sécurité."
      },
      {
        "fen": "4k3/8/8/4p3/3P4/8/8/4K3 b - - 0 1",
        "prompt": "Capture le seul pion adverse avec le tien.",
        "answers": [
          "e5d4"
        ],
        "goal": "moves",
        "explanation": "Repère les deux cases devant lui, à gauche et à droite. Une cible sur l’une de ces cases peut être prise si ton roi reste en sécurité."
      }
    ],
    "quiz": {
      "prompt": "Un pion noir situé en e5 capture vers quelles cases ?",
      "choices": [
        "e4 et e3",
        "d6 et f6",
        "d4 et f4"
      ],
      "correct": 2,
      "explanation": "Les pions noirs vont vers les numéros plus petits. Depuis e5, leurs deux diagonales vers l’avant mènent à d4 et f4. La case e4 sert à avancer."
    },
    "application": {
      "prompt": "Un pion blanc est en c4. Sur quelle case peut-il prendre une pièce noire ?",
      "choices": [
        "d5",
        "c5",
        "b3"
      ],
      "correct": 0,
      "explanation": "Le pion blanc avance vers les chiffres croissants. d5 se trouve une rangée plus haut et une colonne à droite."
    }
  },
  {
    "id": "pion-bloque",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Débloquer un pion par une prise",
    "theory": "Un pion bloqué par une pièce placée devant lui peut parfois poursuivre sa route en capturant de côté.",
    "method": "Distingue la case d’avance des deux cases de capture. Examine le trajet qui s’ouvrira après chaque prise.",
    "trap": "En changeant de colonne, le pion abandonne aussi sa zone de contrôle précédente.",
    "tasks": [
      {
        "fen": "4k3/8/8/3pp3/4P3/8/8/4K3 w - - 0 1",
        "prompt": "Débloque ton pion par une capture en diagonale.",
        "answers": [
          "e4d5"
        ],
        "goal": "moves",
        "explanation": "Distingue la case d’avance des deux cases de capture. Examine le trajet qui s’ouvrira après chaque prise."
      },
      {
        "fen": "4k3/8/8/4p3/3PP3/8/8/4K3 b - - 0 1",
        "prompt": "Débloque ton pion par une capture en diagonale.",
        "answers": [
          "e5d4"
        ],
        "goal": "moves",
        "explanation": "Distingue la case d’avance des deux cases de capture. Examine le trajet qui s’ouvrira après chaque prise."
      }
    ],
    "quiz": {
      "prompt": "Que fait un pion si une pièce occupe sa case avant ?",
      "choices": [
        "Il peut la capturer droit",
        "Il saute par-dessus",
        "Il ne peut pas avancer droit"
      ],
      "correct": 2,
      "explanation": "Le pion ne saute pas et ne prend jamais droit devant lui. Même si la deuxième case est libre, un obstacle sur la première bloque l’avance."
    },
    "application": {
      "prompt": "Un pion blanc en e4 fait face à un pion noir en e5. Un autre pion noir est en d5. Que peut jouer le pion blanc ?",
      "choices": [
        "Prendre en e5",
        "Avancer en e6",
        "Prendre en d5"
      ],
      "correct": 2,
      "explanation": "e5 bloque la marche. La prise diagonale en d5 permet de changer de colonne."
    }
  },
  {
    "id": "tour-regles",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Déplacer la tour",
    "theory": "La tour se déplace en ligne droite, horizontalement ou verticalement. Elle conserve la lettre de la colonne ou le chiffre de la rangée.",
    "method": "Pars de sa case et compte une case à la fois. Une tour en a1 peut aller en a5 si a2, a3 et a4 sont libres.",
    "trap": "La première pièce rencontrée arrête le trajet. Tu peux prendre une pièce adverse mais jamais la traverser.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/8/8/8/R3K3 w - - 0 1",
        "prompt": "Avance ta tour de quatre cases sur sa colonne.",
        "answers": [
          "a1a5"
        ],
        "goal": "moves",
        "explanation": "Pars de sa case et compte une case à la fois. Une tour en a1 peut aller en a5 si a2, a3 et a4 sont libres."
      },
      {
        "fen": "r3k3/8/8/8/8/8/8/4K3 b - - 0 1",
        "prompt": "Avance ta tour de quatre cases sur sa colonne.",
        "answers": [
          "a8a4"
        ],
        "goal": "moves",
        "explanation": "La tour se déplace en ligne droite, horizontalement ou verticalement. Elle conserve la lettre de la colonne ou le chiffre de la rangée."
      }
    ],
    "quiz": {
      "prompt": "Une tour en d4 attaque quelle case sur la même rangée ?",
      "choices": [
        "h4 si le chemin est libre",
        "e5",
        "c6"
      ],
      "correct": 0,
      "explanation": "Les cases d4 et h4 portent le même chiffre. La tour peut suivre cette rangée si e4, f4 et g4 sont libres."
    },
    "application": {
      "prompt": "Tour en b2, pion allié en b5. Jusqu’où la tour peut-elle monter ?",
      "choices": [
        "b5",
        "b6",
        "b4"
      ],
      "correct": 2,
      "explanation": "Les cases b3 et b4 sont libres. Ton pion occupe b5 et bloque la suite."
    }
  },
  {
    "id": "tour-capture",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Capturer avec une tour",
    "theory": "La tour capture la première pièce adverse rencontrée sur sa ligne, à condition que son roi reste en sécurité.",
    "method": "Pars de la tour et suis sa colonne. Imagine-la à la place de la cible, puis cherche une éventuelle reprise.",
    "trap": "Une tour alignée plus loin peut défendre la pièce que tu veux prendre.",
    "tasks": [
      {
        "fen": "4k3/8/8/r7/8/8/8/R3K3 w - - 0 1",
        "prompt": "Gagne la tour adverse en restant sur la même colonne.",
        "answers": [
          "a1a5"
        ],
        "goal": "moves",
        "explanation": "Pars de la tour et suis sa colonne. Imagine-la à la place de la cible, puis cherche une éventuelle reprise."
      },
      {
        "fen": "r3k3/8/8/8/R7/8/8/4K3 b - - 0 1",
        "prompt": "Gagne la tour adverse en restant sur la même colonne.",
        "answers": [
          "a8a4"
        ],
        "goal": "moves",
        "explanation": "Pars de la tour et suis sa colonne. Imagine-la à la place de la cible, puis cherche une éventuelle reprise."
      }
    ],
    "quiz": {
      "prompt": "Après une prise ordinaire par la tour, où se trouve cette tour ?",
      "choices": [
        "Juste avant la cible",
        "Sur la case de la cible",
        "Une case au-delà de la cible"
      ],
      "correct": 1,
      "explanation": "La tour remplace la pièce capturée et s’arrête là. Pour aller plus loin sur la même ligne, elle aurait besoin d’un autre coup."
    },
    "application": {
      "prompt": "Ta tour est en a1, un pion adverse en a4 et une tour adverse en a7. Quelle prise est possible sur cette colonne ?",
      "choices": [
        "La tour en a7",
        "Le pion en a4",
        "Les deux au choix"
      ],
      "correct": 1,
      "explanation": "Le pion interrompt le trajet. La tour adverse pourrait d’ailleurs reprendre en a4 si la ligne est libre."
    }
  },
  {
    "id": "fou-regles",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Déplacer le fou",
    "theory": "Le fou se déplace en diagonale. À chaque pas, la lettre et le chiffre changent ensemble.",
    "method": "Depuis c1, compte d2, e3 puis f4. Toutes ces cases ont la même couleur, comme toutes celles que ce fou pourra atteindre.",
    "trap": "Deux cases de même couleur ne sont pas forcément sur la même diagonale. Compte l’écart dans les deux directions.",
    "tasks": [
      {
        "fen": "4k3/7p/8/8/8/8/8/2B1K3 w - - 0 1",
        "prompt": "Avance le fou de trois cases en diagonale vers le centre.",
        "answers": [
          "c1f4"
        ],
        "goal": "moves",
        "explanation": "Depuis c1, compte d2, e3 puis f4. Toutes ces cases ont la même couleur, comme toutes celles que ce fou pourra atteindre."
      },
      {
        "fen": "2b1k3/8/8/8/8/8/7P/4K3 b - - 0 1",
        "prompt": "Avance le fou de trois cases en diagonale vers le centre.",
        "answers": [
          "c8f5"
        ],
        "goal": "moves",
        "explanation": "Le fou se déplace en diagonale. À chaque pas, la lettre et le chiffre changent ensemble."
      }
    ],
    "quiz": {
      "prompt": "De quelle couleur est la case d’arrivée d’un fou ?",
      "choices": [
        "Toujours l’autre couleur",
        "Cela dépend du nombre de cases",
        "Toujours la même que celle de départ"
      ],
      "correct": 2,
      "explanation": "À chaque pas en diagonale, le fou change à la fois de colonne et de rangée. Il retrouve donc toujours la couleur de sa case de départ."
    },
    "application": {
      "prompt": "Depuis c1, quelle case le fou peut-il rejoindre directement sur un échiquier dégagé ?",
      "choices": [
        "g5",
        "g4",
        "e5"
      ],
      "correct": 0,
      "explanation": "De c1 à g5, on parcourt quatre colonnes et quatre rangées. Ces deux distances sont égales."
    }
  },
  {
    "id": "fou-capture",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Capturer avec un fou",
    "theory": "Un fou peut capturer une pièce sur sa diagonale si aucun obstacle ne les sépare.",
    "method": "Depuis c2, suis d3 puis e4 pour repérer la cible en f5. Après la capture, examine les attaques qui peuvent atteindre f5.",
    "trap": "Une cible sur une case de la bonne couleur peut encore être inaccessible si elle se trouve sur une autre diagonale.",
    "tasks": [
      {
        "fen": "7k/8/8/5r2/8/8/2B5/4K3 w - - 0 1",
        "prompt": "Avec le fou, prends la pièce adverse accessible en diagonale.",
        "answers": [
          "c2f5"
        ],
        "goal": "moves",
        "explanation": "Depuis c2, suis d3 puis e4 pour repérer la cible en f5. Après la capture, examine les attaques qui peuvent atteindre f5."
      },
      {
        "fen": "4k3/2b5/8/8/5R2/8/8/7K b - - 0 1",
        "prompt": "Avec le fou, prends la pièce adverse accessible en diagonale.",
        "answers": [
          "c7f4"
        ],
        "goal": "moves",
        "explanation": "Depuis c7, suis d6 puis e5 pour repérer la cible en f4. Après la capture, examine les attaques qui peuvent atteindre f4."
      }
    ],
    "quiz": {
      "prompt": "Une pièce ennemie bloque la diagonale avant une autre cible. Quelle pièce peut être prise ?",
      "choices": [
        "La deuxième en sautant la première",
        "La première pièce ennemie",
        "Les deux à la fois"
      ],
      "correct": 1,
      "explanation": "La première pièce sur la diagonale arrête le fou. Si elle est adverse, il peut la prendre à condition de garder son roi en sécurité."
    },
    "application": {
      "prompt": "Un fou blanc en c2 vise une tour noire en f5. Quelle case occupée gênerait cette prise ?",
      "choices": [
        "d4",
        "e3",
        "e4"
      ],
      "correct": 2,
      "explanation": "La diagonale passe par d3 et e4 avant de rejoindre f5."
    }
  },
  {
    "id": "cavalier-regles",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Sauter avec le cavalier",
    "theory": "Le cavalier saute de deux cases sur un axe puis d’une case sur l’autre. Seule sa case d’arrivée doit être libre ou occupée par un adversaire.",
    "method": "À partir de b1, monte de deux rangées puis décale-toi d’une colonne vers le centre. Les pions voisins peuvent rester en place.",
    "trap": "Chaque saut change la couleur de la case. Vérifie aussi les deux distances avant de jouer.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/8/8/PPP5/1N2K3 w - - 0 1",
        "prompt": "Saute au-dessus des pions pour te rapprocher du centre, vers la colonne c.",
        "answers": [
          "b1c3"
        ],
        "goal": "moves",
        "explanation": "À partir de b1, monte de deux rangées puis décale-toi d’une colonne vers le centre. Les pions voisins peuvent rester en place."
      },
      {
        "fen": "1n2k3/ppp5/8/8/8/8/8/4K3 b - - 0 1",
        "prompt": "Saute au-dessus des pions pour te rapprocher du centre, vers la colonne c.",
        "answers": [
          "b8c6"
        ],
        "goal": "moves",
        "explanation": "Le cavalier saute de deux cases sur un axe puis d’une case sur l’autre. Seule sa case d’arrivée doit être libre ou occupée par un adversaire."
      }
    ],
    "quiz": {
      "prompt": "Quel déplacement est un véritable saut de cavalier ?",
      "choices": [
        "Deux cases en diagonale",
        "Deux cases puis une perpendiculairement",
        "Trois cases tout droit"
      ],
      "correct": 1,
      "explanation": "De b1 à c3, le cavalier change d’une colonne et de deux rangées. Seule sa case d’arrivée doit être libre ou occupée par une pièce adverse."
    },
    "application": {
      "prompt": "Le cavalier blanc est en g1 et un pion blanc en g2. Quelle case libre reste accessible ?",
      "choices": [
        "g3",
        "e3",
        "f3"
      ],
      "correct": 2,
      "explanation": "Le saut vers f3 traverse deux rangées et une colonne. Le pion en g2 ne le gêne pas."
    }
  },
  {
    "id": "cavalier-capture",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Capturer avec le cavalier",
    "theory": "Le cavalier prend sur la case où il termine son saut. Les pièces situées autour de lui n’empêchent pas ce saut.",
    "method": "Compare la colonne et la rangée du cavalier à celles de la tour. Cherche un écart de deux cases sur un axe et d’une case sur l’autre.",
    "trap": "Après la capture, vérifie si le cavalier peut repartir ou si l’adversaire peut le reprendre.",
    "tasks": [
      {
        "fen": "7k/8/8/4r3/8/3N4/3P4/4K3 w - - 0 1",
        "prompt": "Gagne la tour par un saut de cavalier.",
        "answers": [
          "d3e5"
        ],
        "goal": "moves",
        "explanation": "Compare la colonne et la rangée du cavalier à celles de la tour. Cherche un écart de deux cases sur un axe et d’une case sur l’autre."
      },
      {
        "fen": "4k3/3p4/3n4/8/4R3/8/8/7K b - - 0 1",
        "prompt": "Gagne la tour par un saut de cavalier.",
        "answers": [
          "d6e4"
        ],
        "goal": "moves",
        "explanation": "Compare la colonne et la rangée du cavalier à celles de la tour. Cherche un écart de deux cases sur un axe et d’une case sur l’autre."
      }
    ],
    "quiz": {
      "prompt": "Que doit contenir la case d’arrivée du cavalier pour qu’il y effectue une capture ?",
      "choices": [
        "Une pièce alliée",
        "Une case vide",
        "Une pièce adverse"
      ],
      "correct": 2,
      "explanation": "Le cavalier saute par-dessus les pièces. Il ne prend que celle qui se trouve sur la case où il arrive."
    },
    "application": {
      "prompt": "Depuis d3, quelle tour un cavalier peut-il prendre en un saut ?",
      "choices": [
        "Une tour en f5",
        "Une tour en d5",
        "Une tour en e5"
      ],
      "correct": 2,
      "explanation": "e5 est à une colonne et deux rangées de d3. f5 est sur une diagonale."
    }
  },
  {
    "id": "dame-regles",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Déplacer la dame",
    "theory": "La dame peut parcourir une ligne droite ou une diagonale en un coup. Elle réunit les trajets de la tour et du fou.",
    "method": "Avant de la déplacer, choisis une seule direction. De d1 à d4, la dame passe par d2 et d3.",
    "trap": "La dame ne tourne pas au milieu du coup. Elle doit également s’arrêter à la première pièce rencontrée.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/8/8/8/3QK3 w - - 0 1",
        "prompt": "Avance la dame de trois cases sans changer de colonne.",
        "answers": [
          "d1d4"
        ],
        "goal": "moves",
        "explanation": "Avant de la déplacer, choisis une seule direction. De d1 à d4, la dame passe par d2 et d3."
      },
      {
        "fen": "3qk3/8/8/8/8/8/8/4K3 b - - 0 1",
        "prompt": "Avance la dame de trois cases sans changer de colonne.",
        "answers": [
          "d8d5"
        ],
        "goal": "moves",
        "explanation": "La dame peut parcourir une ligne droite ou une diagonale en un coup. Elle réunit les trajets de la tour et du fou."
      }
    ],
    "quiz": {
      "prompt": "Une dame en d4 peut-elle aller en f6 sans capturer si son roi reste en sécurité ?",
      "choices": [
        "Oui, même avec un pion allié en e5",
        "Oui, si e5 et f6 sont libres",
        "Non, elle doit rester sur la colonne d"
      ],
      "correct": 1,
      "explanation": "Le trajet d4, e5, f6 est une diagonale. La dame peut la suivre si e5 est vide et si elle peut occuper f6."
    },
    "application": {
      "prompt": "Depuis d4, quelle case exige un deuxième coup de dame sur un plateau vide ?",
      "choices": [
        "f5",
        "g7",
        "d8"
      ],
      "correct": 0,
      "explanation": "f5 est à deux colonnes et une rangée. Ce trajet correspond au saut du cavalier."
    }
  },
  {
    "id": "dame-capture",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Capturer avec la dame",
    "theory": "La dame peut changer de direction d’un coup à l’autre. Pour capturer en un coup, le trajet doit rester rectiligne ou diagonal.",
    "method": "Cherche d’abord les pièces adverses alignées avec ta dame. Avant la prise, évalue les défenses de la case d’arrivée.",
    "trap": "Une dame qui prend une tour défendue peut coûter plus cher que la cible obtenue.",
    "tasks": [
      {
        "fen": "7k/8/8/8/4r3/8/2Q5/4K3 w - - 0 1",
        "prompt": "Utilise la diagonale de ta dame pour gagner la tour adverse.",
        "answers": [
          "c2e4"
        ],
        "goal": "moves",
        "explanation": "Cherche d’abord les pièces adverses alignées avec ta dame. Avant la prise, évalue les défenses de la case d’arrivée."
      },
      {
        "fen": "4k3/2q5/8/4R3/8/8/8/7K b - - 0 1",
        "prompt": "Utilise la diagonale de ta dame pour gagner la tour adverse.",
        "answers": [
          "c7e5"
        ],
        "goal": "moves",
        "explanation": "Cherche d’abord les pièces adverses alignées avec ta dame. Avant la prise, évalue les défenses de la case d’arrivée."
      }
    ],
    "quiz": {
      "prompt": "Quand une prise de tour par la dame devient-elle défavorable en matériel ?",
      "choices": [
        "Si la dame est reprise sans autre compensation",
        "Si la tour est sans défense et la dame reste en sécurité",
        "Si le roi adverse doit fuir et ne gagne rien"
      ],
      "correct": 0,
      "explanation": "Donner sa dame pour une tour coûte généralement du matériel. Avant d’accepter cet échange, cherche ce que tu gagnes après la reprise."
    },
    "application": {
      "prompt": "Ta dame prend une tour et un pion capture ta dame. Sans autre gain, quel est le bilan approximatif ?",
      "choices": [
        "Une perte de quatre points",
        "Un gain de quatre points",
        "Une perte d’un point"
      ],
      "correct": 0,
      "explanation": "La dame vaut environ neuf points et la tour cinq. Le pion adverse a survécu à la séquence."
    }
  },
  {
    "id": "roi-regles",
    "level": 1,
    "category": "rules",
    "phase": "end",
    "title": "Déplacer le roi sans danger",
    "theory": "Le roi peut se déplacer d’une case dans toutes les directions. Il doit toujours arriver sur une case que l’adversaire ne contrôle pas.",
    "method": "Imagine ton roi sur la case visée. Vérifie les pions, les sauts de cavalier, les lignes des autres pièces et la proximité du roi adverse.",
    "trap": "Une pièce clouée continue à contrôler des cases pour les déplacements du roi.",
    "tasks": [
      {
        "fen": "4k3/7p/8/8/8/8/8/4K3 w - - 0 1",
        "prompt": "Avance le roi d’une case en restant sur la même colonne.",
        "answers": [
          "e1e2"
        ],
        "goal": "moves",
        "explanation": "Imagine ton roi sur la case visée. Vérifie les pions, les sauts de cavalier, les lignes des autres pièces et la proximité du roi adverse."
      },
      {
        "fen": "4k3/8/8/8/8/8/7P/4K3 b - - 0 1",
        "prompt": "Avance le roi d’une case en restant sur la même colonne.",
        "answers": [
          "e8e7"
        ],
        "goal": "moves",
        "explanation": "Imagine ton roi sur la case visée. Vérifie les pions, les sauts de cavalier, les lignes des autres pièces et la proximité du roi adverse."
      }
    ],
    "quiz": {
      "prompt": "Les deux rois peuvent-ils être sur des cases adjacentes ?",
      "choices": [
        "Non, ils s’attaqueraient",
        "Oui, s’ils ne capturent pas",
        "Oui, en finale uniquement"
      ],
      "correct": 0,
      "explanation": "Chaque roi attaque les huit cases voisines quand il est au centre. Les deux rois doivent donc toujours rester à distance."
    },
    "application": {
      "prompt": "Un roi noir est en e6. Laquelle de ces cases libres reste hors de son contrôle ?",
      "choices": [
        "e5",
        "e4",
        "d5"
      ],
      "correct": 1,
      "explanation": "Le roi noir atteint e5 et d5. Une case entière sépare e4 de e6."
    }
  },
  {
    "id": "roi-capture",
    "level": 1,
    "category": "rules",
    "phase": "end",
    "title": "Prendre sans exposer son roi",
    "theory": "Le roi peut prendre une pièce voisine si sa case devient sûre après la capture.",
    "method": "Retire mentalement le pion visé. Vérifie que la disparition de ce pion ne révèle ni tour, ni fou, ni dame derrière lui.",
    "trap": "Même sans autre défenseur, le roi adverse interdit les cases qui le touchent.",
    "tasks": [
      {
        "fen": "7k/8/8/8/8/4p3/4K3/8 w - - 0 1",
        "prompt": "Capture le pion voisin avec ton roi en vérifiant la distance entre les deux rois.",
        "answers": [
          "e2e3"
        ],
        "goal": "moves",
        "explanation": "Retire mentalement le pion visé. Vérifie que la disparition de ce pion ne révèle ni tour, ni fou, ni dame derrière lui."
      },
      {
        "fen": "8/4k3/4P3/8/8/8/8/7K b - - 0 1",
        "prompt": "Capture le pion voisin avec ton roi en vérifiant la distance entre les deux rois.",
        "answers": [
          "e7e6"
        ],
        "goal": "moves",
        "explanation": "Retire mentalement le pion visé. Vérifie que la disparition de ce pion ne révèle ni tour, ni fou, ni dame derrière lui."
      }
    ],
    "quiz": {
      "prompt": "Pourquoi le roi ne peut-il pas prendre un pion protégé ?",
      "choices": [
        "Le pion est sur une case voisine",
        "La case d’arrivée resterait attaquée",
        "Il faut avoir roqué avant de pouvoir prendre"
      ],
      "correct": 1,
      "explanation": "Retire mentalement le pion capturé. Si une pièce adverse vise maintenant cette case, le roi s’y mettrait lui-même en échec."
    },
    "application": {
      "prompt": "Roi blanc en e2, pion noir en e3, roi noir en d4. Les Blancs peuvent-ils prendre ce pion avec leur roi ?",
      "choices": [
        "Non, le roi noir protège e3",
        "Oui, le pion est adjacent",
        "Oui, le pion ne prend pas vers e2"
      ],
      "correct": 0,
      "explanation": "Les rois se retrouveraient sur deux cases voisines. Le pion est protégé en diagonale."
    }
  },
  {
    "id": "tour-echecs",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Donner échec avec une tour",
    "theory": "Une tour donne échec si elle voit le roi sur la même rangée ou la même colonne sans obstacle.",
    "method": "Croise la rangée de ta tour avec la colonne du roi adverse. Vérifie le trajet de la tour et la ligne qu’elle ouvrira ensuite.",
    "trap": "Un échec de loin peut être bloqué. Anticipe la pièce qui pourrait venir entre la tour et le roi.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/8/8/8/R6K w - - 0 1",
        "prompt": "Donne échec avec la tour en restant sur ta rangée de départ.",
        "answers": [
          "a1e1"
        ],
        "goal": "moves",
        "explanation": "Croise la rangée de ta tour avec la colonne du roi adverse. Vérifie le trajet de la tour et la ligne qu’elle ouvrira ensuite."
      },
      {
        "fen": "r6k/8/8/8/8/8/8/4K3 b - - 0 1",
        "prompt": "Donne échec avec la tour en restant sur ta rangée de départ.",
        "answers": [
          "a8e8"
        ],
        "goal": "moves",
        "explanation": "Une tour donne échec si elle voit le roi sur la même rangée ou la même colonne sans obstacle."
      }
    ],
    "quiz": {
      "prompt": "Pour donner échec, où doit se trouver le roi adverse par rapport à la tour ?",
      "choices": [
        "En diagonale seulement",
        "Sur une même rangée ou colonne libre",
        "À deux cases et une de côté"
      ],
      "correct": 1,
      "explanation": "Une tour en e1 donne échec à un roi en e8 si aucune pièce n’occupe les cases de e2 à e7. Le même principe vaut sur une rangée."
    },
    "application": {
      "prompt": "Une tour en e1 donne échec au roi e8. Où un fou pourrait-il couper cette ligne ?",
      "choices": [
        "En d4",
        "En e4",
        "En f8"
      ],
      "correct": 1,
      "explanation": "Les cases e2 à e7 sont les seules cases d’interposition sur cette colonne."
    }
  },
  {
    "id": "fou-echecs",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Donner échec avec un fou",
    "theory": "Pour donner échec avec un fou, cherche une diagonale qui aboutit au roi adverse.",
    "method": "Compare la couleur de la case du roi à celle du fou. Suis ensuite chaque diagonale du roi jusqu’à rencontrer un trajet possible du fou.",
    "trap": "Une seule pièce entre le fou et le roi suffit à interrompre l’échec.",
    "tasks": [
      {
        "fen": "4k3/p7/8/8/8/8/4B3/7K w - - 0 1",
        "prompt": "Place le fou sur la colonne b en donnant échec.",
        "answers": [
          "e2b5"
        ],
        "goal": "moves",
        "explanation": "Compare la couleur de la case du roi à celle du fou. Suis ensuite chaque diagonale du roi jusqu’à rencontrer un trajet possible du fou."
      },
      {
        "fen": "7k/4b3/8/8/8/8/P7/4K3 b - - 0 1",
        "prompt": "Place le fou sur la colonne b en donnant échec.",
        "answers": [
          "e7b4"
        ],
        "goal": "moves",
        "explanation": "Compare la couleur de la case du roi à celle du fou. Suis ensuite chaque diagonale du roi jusqu’à rencontrer un trajet possible du fou."
      }
    ],
    "quiz": {
      "prompt": "Quelle ligne permet à un fou de donner directement échec ?",
      "choices": [
        "La colonne libre du roi",
        "Une diagonale coupée par son propre pion",
        "Une diagonale libre jusqu’au roi"
      ],
      "correct": 2,
      "explanation": "Un fou en b5 vise un roi en e8 en passant par c6 et d7. Une seule pièce sur ce trajet suffit à couper l’échec."
    },
    "application": {
      "prompt": "Fou blanc en b5 et roi noir en e8. Quelle pièce empêcherait l’échec ?",
      "choices": [
        "Un pion en b6",
        "Un cavalier en c6",
        "Une tour en d6"
      ],
      "correct": 1,
      "explanation": "Le fou passe par c6 et d7 pour atteindre e8. Le cavalier de c6 bloque ce rayon."
    }
  },
  {
    "id": "cavalier-echecs",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Donner échec avec un cavalier",
    "theory": "Le cavalier donne échec lorsque le roi est à un saut de sa case d’arrivée. Aucun écran ne coupe ce saut.",
    "method": "Cherche les cases situées à un saut du roi, puis celles qu’atteint ton cavalier. Garde leur intersection.",
    "trap": "Une autre pièce peut parfois capturer le cavalier qui donne échec. Le roi attaqué est lui-même trop loin pour le prendre.",
    "tasks": [
      {
        "fen": "4k3/p7/8/3N4/8/8/8/7K w - - 0 1",
        "prompt": "Donne échec en amenant ton cavalier sur la colonne c.",
        "answers": [
          "d5c7"
        ],
        "goal": "moves",
        "explanation": "Cherche les cases situées à un saut du roi, puis celles qu’atteint ton cavalier. Garde leur intersection."
      },
      {
        "fen": "7k/8/8/8/3n4/8/P7/4K3 b - - 0 1",
        "prompt": "Donne échec en amenant ton cavalier sur la colonne c.",
        "answers": [
          "d4c2"
        ],
        "goal": "moves",
        "explanation": "Cherche les cases situées à un saut du roi, puis celles qu’atteint ton cavalier. Garde leur intersection."
      }
    ],
    "quiz": {
      "prompt": "Pourquoi ne peut-on pas interposer une pièce contre un échec de cavalier ?",
      "choices": [
        "Il est nécessairement protégé",
        "Son saut n’a aucune case intermédiaire à bloquer",
        "Il attaque depuis une case voisine du roi"
      ],
      "correct": 1,
      "explanation": "Le cavalier atteint directement la case du roi. Il faut prendre le cavalier ou sortir le roi de son attaque."
    },
    "application": {
      "prompt": "Cavalier blanc en c7 et roi noir en e8. Quelle parade faut-il exclure ?",
      "choices": [
        "Déplacer le roi sur une case sûre",
        "Capturer le cavalier avec un défenseur",
        "Interposer une pièce"
      ],
      "correct": 2,
      "explanation": "Un saut ne comporte aucune case intermédiaire où placer un écran."
    }
  },
  {
    "id": "dame-echecs",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Donner échec avec la dame",
    "theory": "Une dame peut donner échec par une ligne ou par une diagonale. Le choix dépend des cases de fuite qui resteront au roi.",
    "method": "Imagine le rayon qui partira de la nouvelle case de la dame. Cherche les réponses du roi avant de déplacer ta pièce.",
    "trap": "Un échec au contact du roi peut perdre la dame si sa case est sans protection.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/8/8/8/Q6K w - - 0 1",
        "prompt": "Sans changer de rangée, place la dame sur la colonne du roi pour donner échec.",
        "answers": [
          "a1e1"
        ],
        "goal": "moves",
        "explanation": "Imagine le rayon qui partira de la nouvelle case de la dame. Cherche les réponses du roi avant de déplacer ta pièce."
      },
      {
        "fen": "q6k/8/8/8/8/8/8/4K3 b - - 0 1",
        "prompt": "Sans changer de rangée, place la dame sur la colonne du roi pour donner échec.",
        "answers": [
          "a8e8"
        ],
        "goal": "moves",
        "explanation": "Imagine le rayon qui partira de la nouvelle case de la dame. Cherche les réponses du roi avant de déplacer ta pièce."
      }
    ],
    "quiz": {
      "prompt": "Avant de donner échec avec la dame près du roi, que dois-tu faire ?",
      "choices": [
        "Vérifier qu’elle ne peut pas être prise sans compensation",
        "Qu’elle soit sur la rangée de départ",
        "Que le roi adverse soit forcément mat"
      ],
      "correct": 0,
      "explanation": "Une dame qui donne échec peut encore être capturée. Imagine d’abord la reprise par le roi ou par un défenseur avant de l’approcher."
    },
    "application": {
      "prompt": "Roi adverse en e8. Depuis laquelle de ces cases la dame donne-t-elle échec en diagonale sur un trajet libre ?",
      "choices": [
        "b5",
        "b6",
        "e4"
      ],
      "correct": 0,
      "explanation": "La diagonale b5–c6–d7–e8 atteint le roi. Depuis e4, la dame donnerait un échec vertical."
    }
  },
  {
    "id": "parer-echecs",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Répondre à un échec",
    "theory": "Quand ton roi est attaqué, tu dois éliminer l’échec dès ce coup. Tu peux déplacer le roi, capturer l’attaquant ou bloquer son attaque.",
    "method": "Suis la colonne de la tour jusqu’au roi. Teste les deux cases voisines sur la rangée de départ et choisis celle qui est sûre.",
    "trap": "S’éloigner de la tour sur la même colonne laisse le roi en échec si rien ne coupe la ligne.",
    "tasks": [
      {
        "fen": "k3r3/8/8/8/8/8/8/4K3 w - - 0 1",
        "prompt": "Sors de l’échec avec le roi en restant sur sa rangée de départ.",
        "answers": [
          "e1d1",
          "e1f1"
        ],
        "goal": "moves",
        "explanation": "Suis la colonne de la tour jusqu’au roi. Teste les deux cases voisines sur la rangée de départ et choisis celle qui est sûre."
      },
      {
        "fen": "4k3/8/8/8/8/8/8/K3R3 b - - 0 1",
        "prompt": "Sors de l’échec avec le roi en restant sur sa rangée de départ.",
        "answers": [
          "e8d8",
          "e8f8"
        ],
        "goal": "moves",
        "explanation": "Suis la colonne de la tour jusqu’au roi. Teste les deux cases voisines sur la rangée de départ et choisis celle qui est sûre."
      }
    ],
    "quiz": {
      "prompt": "Quelles parades sont possibles contre une tour à distance ?",
      "choices": [
        "Seulement roquer",
        "Fuite, capture ou interposition légale",
        "Seulement fuir"
      ],
      "correct": 1,
      "explanation": "Face à une tour éloignée, le roi peut fuir, une pièce peut prendre la tour ou un défenseur peut couper la ligne. Vérifie que le roi est sauf à la fin."
    },
    "application": {
      "prompt": "Une tour donne échec sur toute la colonne e. Quelle fuite mérite d’être étudiée depuis e1 ?",
      "choices": [
        "Le roi en e2",
        "Un coup de pion sans effet sur la colonne e",
        "Le roi en d1"
      ],
      "correct": 2,
      "explanation": "d1 quitte la ligne. Il faut encore contrôler les attaques des autres pièces avant de choisir cette fuite."
    }
  },
  {
    "id": "echec-fuite",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Parer un échec au contact",
    "theory": "Pour répondre à un échec de près, commence par vérifier si le roi peut prendre la pièce qui l’attaque.",
    "method": "Regarde autour de la case d’où vient l’échec. Si l’attaquant est seul, sa disparition peut rendre cette case sûre.",
    "trap": "Une tour au contact du roi ne laisse aucune place pour interposer une pièce.",
    "tasks": [
      {
        "fen": "7k/8/8/8/8/8/3r4/3K4 w - - 0 1",
        "prompt": "Sors de l’échec en retirant l’attaquant de l’échiquier avec ton roi.",
        "answers": [
          "d1d2"
        ],
        "goal": "moves",
        "explanation": "Regarde autour de la case d’où vient l’échec. Si l’attaquant est seul, sa disparition peut rendre cette case sûre."
      },
      {
        "fen": "3k4/3R4/8/8/8/8/8/7K b - - 0 1",
        "prompt": "Sors de l’échec en retirant l’attaquant de l’échiquier avec ton roi.",
        "answers": [
          "d8d7"
        ],
        "goal": "moves",
        "explanation": "Regarde autour de la case d’où vient l’échec. Si l’attaquant est seul, sa disparition peut rendre cette case sûre."
      }
    ],
    "quiz": {
      "prompt": "Pourquoi vérifier la case de capture d’un roi en échec ?",
      "choices": [
        "Le roi doit revenir sur sa colonne après la prise",
        "Une autre pièce peut contrôler la case",
        "Le roi est obligé de capturer dès que la cible est voisine"
      ],
      "correct": 1,
      "explanation": "L’attaquant peut cacher une pièce derrière lui. Sa disparition risque alors d’ouvrir une nouvelle ligne sur la case où arrive ton roi."
    },
    "application": {
      "prompt": "Un roi en e1 subit l’échec d’une tour en e2. Combien de cases sont disponibles pour s’interposer ?",
      "choices": [
        "Une",
        "Aucune",
        "Deux"
      ],
      "correct": 1,
      "explanation": "e1 et e2 se touchent. Il reste à chercher une prise ou une fuite légale."
    }
  },
  {
    "id": "roque",
    "level": 1,
    "category": "rules",
    "phase": "op",
    "title": "Protéger le roi par le roque",
    "theory": "Le roque déplace le roi et une tour en un seul coup. Le roi avance de deux cases vers la tour. Elle vient de l’autre côté du roi.",
    "method": "Vérifie que ni le roi ni la tour choisie n’ont bougé, que le passage est vide et que le roi ne part pas d’une case attaquée, n’en traverse pas et n’y arrive pas.",
    "trap": "Une tour attaquée peut participer au roque. La sécurité du trajet concerne le roi.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/8/8/8/4K2R w K - 0 1",
        "prompt": "Mets ton roi à l’abri en faisant le petit roque. Déplace le roi pour commencer.",
        "answers": [
          "e1g1"
        ],
        "goal": "moves",
        "explanation": "Le roi ne part pas en échec, ne traverse aucune case attaquée et arrive en sécurité. Les cases entre les deux pièces sont libres."
      },
      {
        "fen": "r3k3/8/8/8/8/8/8/4K3 b q - 0 1",
        "prompt": "Mets le roi à l’abri du côté de la dame. Joue le grand roque avec le roi.",
        "answers": [
          "e8c8"
        ],
        "goal": "moves",
        "explanation": "Le roi ne part pas en échec, ne traverse aucune case attaquée et arrive en sécurité. Les cases entre les deux pièces sont libres."
      }
    ],
    "quiz": {
      "prompt": "Après le petit roque blanc, où sont le roi et la tour ?",
      "choices": [
        "Roi en f1 et tour en g1",
        "Roi en g1 et tour en f1",
        "Roi en c1 et tour en d1"
      ],
      "correct": 1,
      "explanation": "Au petit roque blanc, le roi passe de e1 à g1. La tour quitte h1 et se place en f1, juste à côté de lui."
    },
    "application": {
      "prompt": "Les Blancs veulent roquer côté roi. Seule f1 est attaquée. Que peuvent-ils faire ?",
      "choices": [
        "Roquer car g1 est sûr",
        "Écarter cette attaque avant de roquer",
        "Roquer si la tour est défendue"
      ],
      "correct": 1,
      "explanation": "Le roi doit passer par f1. La sécurité de la seule case d’arrivée ne suffit pas."
    }
  },
  {
    "id": "en-passant",
    "level": 1,
    "category": "rules",
    "phase": "mid",
    "title": "Saisir la prise en passant",
    "theory": "Juste après un double pas adverse qui amène un pion à côté du tien, tu peux parfois le prendre comme s’il n’avait avancé que d’une case.",
    "method": "Le pion noir vient de passer de d7 à d5. Ton pion blanc e5 arrive en d6 et le pion d5 est retiré.",
    "trap": "Cette possibilité disparaît au prochain coup. Vérifie aussi que la disparition des deux pions de leur rangée ne découvre pas un échec contre toi.",
    "tasks": [
      {
        "fen": "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2",
        "prompt": "Le pion adverse vient d’avancer de deux cases. Prends-le sur la case qu’il a traversée.",
        "answers": [
          "e5d6"
        ],
        "goal": "moves",
        "explanation": "Ton pion occupe la case traversée par le pion adverse. Si tu avais attendu un tour, cette capture aurait disparu."
      },
      {
        "fen": "4k3/8/8/8/3Pp3/8/8/4K3 b - d3 0 2",
        "prompt": "Le pion adverse vient d’avancer de deux cases. Prends-le sur la case qu’il a traversée.",
        "answers": [
          "e4d3"
        ],
        "goal": "moves",
        "explanation": "Ton pion occupe la case traversée par le pion adverse. Si tu avais attendu un tour, cette capture aurait disparu."
      }
    ],
    "quiz": {
      "prompt": "Un pion blanc placé en e5 prend en d6 en passant. De quelle case disparaît le pion noir ?",
      "choices": [
        "d6",
        "d5",
        "e5"
      ],
      "correct": 1,
      "explanation": "Le pion noir a franchi d6 en allant de d7 à d5. Le pion blanc vient en d6 et le pion noir quitte d5. Cette prise est possible seulement en réponse immédiate."
    },
    "application": {
      "prompt": "Un pion blanc en e5 voit le pion noir passer de d7 à d5. Les Blancs jouent un coup de roi. Que devient la prise en passant ?",
      "choices": [
        "Elle reste possible si d6 est libre",
        "Elle est perdue",
        "Elle dure tant que les pions sont voisins"
      ],
      "correct": 1,
      "explanation": "La prise devait se faire en réponse immédiate au double pas."
    }
  },
  {
    "id": "promotion",
    "level": 1,
    "category": "rules",
    "phase": "end",
    "title": "Promouvoir un pion",
    "theory": "Un pion qui atteint la dernière rangée est immédiatement remplacé par une dame, une tour, un fou ou un cavalier de son camp.",
    "method": "Imagine la nouvelle pièce sur la case d’arrivée. La dame peut donner échec sur une ligne ou une diagonale dès sa création.",
    "trap": "Le choix est libre même si toutes tes pièces sont encore en jeu. Vérifie le pat avant de choisir.",
    "tasks": [
      {
        "fen": "k7/4P3/8/8/8/8/8/7K w - - 0 1",
        "prompt": "Transforme le pion en pièce capable de se déplacer comme une tour et un fou.",
        "answers": [
          "e7e8q"
        ],
        "goal": "moves",
        "explanation": "Imagine la nouvelle pièce sur la case d’arrivée. La dame peut donner échec sur une ligne ou une diagonale dès sa création."
      },
      {
        "fen": "7k/8/8/8/8/8/4p3/K7 b - - 0 1",
        "prompt": "Transforme le pion en pièce capable de se déplacer comme une tour et un fou.",
        "answers": [
          "e2e1q"
        ],
        "goal": "moves",
        "explanation": "Un pion qui atteint la dernière rangée est immédiatement remplacé par une dame, une tour, un fou ou un cavalier de son camp."
      }
    ],
    "quiz": {
      "prompt": "Que peut faire une dame dès sa création ?",
      "choices": [
        "Sauter comme un cavalier",
        "Attaquer en ligne droite et en diagonale",
        "Changer encore de pièce au coup suivant"
      ],
      "correct": 1,
      "explanation": "La nouvelle dame agit dès la fin du coup. Si la ligne vers le roi adverse est libre, la promotion peut déjà donner échec."
    },
    "application": {
      "prompt": "Ta dame est toujours sur l’échiquier. Ton pion atteint la dernière rangée. Quels choix as-tu ?",
      "choices": [
        "Seulement tour, fou et cavalier",
        "Seulement une pièce déjà capturée",
        "Les quatre pièces habituelles"
      ],
      "correct": 2,
      "explanation": "La promotion crée une pièce. Tu peux donc jouer avec deux dames."
    }
  },
  {
    "id": "promotion-tour",
    "level": 1,
    "category": "rules",
    "phase": "end",
    "title": "Choisir la tour à la promotion",
    "theory": "La promotion en tour conserve les lignes droites sans contrôler les diagonales supplémentaires de la dame.",
    "method": "Compare les cases retirées au roi ennemi par chaque promotion. Une tour peut lui laisser une fuite et éviter un pat.",
    "trap": "Une tour seule avec l’aide de son roi peut mater. Ne la choisis toutefois qu’après avoir comparé les réponses possibles.",
    "tasks": [
      {
        "fen": "k7/6P1/8/8/8/8/8/7K w - - 0 1",
        "prompt": "Promeus le pion en pièce qui se déplace uniquement sur une rangée ou une colonne.",
        "answers": [
          "g7g8r"
        ],
        "goal": "moves",
        "explanation": "Compare les cases retirées au roi ennemi par chaque promotion. Une tour peut lui laisser une fuite et éviter un pat."
      },
      {
        "fen": "7k/8/8/8/8/8/6p1/K7 b - - 0 1",
        "prompt": "Promeus le pion en pièce qui se déplace uniquement sur une rangée ou une colonne.",
        "answers": [
          "g2g1r"
        ],
        "goal": "moves",
        "explanation": "Compare les cases retirées au roi ennemi par chaque promotion. Une tour peut lui laisser une fuite et éviter un pat."
      }
    ],
    "quiz": {
      "prompt": "Quelle différence peut justifier une promotion en tour ?",
      "choices": [
        "La tour laisse parfois une fuite diagonale qui évite le pat",
        "La tour contrôle plus de cases que la dame",
        "La tour peut prendre sur une diagonale en se déplaçant"
      ],
      "correct": 0,
      "explanation": "Une dame attaque aussi en diagonale. Si elle supprime le dernier coup légal sans donner échec, la partie est nulle. Une tour peut laisser cette case disponible."
    },
    "application": {
      "prompt": "Quelle pièce de promotion peut contrôler toute une colonne libre sans contrôler la diagonale voisine ?",
      "choices": [
        "La dame",
        "Le fou",
        "La tour"
      ],
      "correct": 2,
      "explanation": "La tour agit horizontalement et verticalement. La dame ajouterait les diagonales."
    }
  },
  {
    "id": "promotion-fou",
    "level": 1,
    "category": "rules",
    "phase": "end",
    "title": "Choisir le fou à la promotion",
    "theory": "La promotion en fou crée une pièce qui agit uniquement sur les diagonales de sa couleur.",
    "method": "Note la couleur de la case de promotion. Trace les deux diagonales qui partiront de cette case, puis compare avec la dame.",
    "trap": "Roi et fou seuls contre roi seul donnent une nulle immédiate. Cet exercice entraîne le choix de pièce.",
    "tasks": [
      {
        "fen": "k7/5P2/8/8/8/8/6P1/7K w - - 0 1",
        "prompt": "Promeus le pion en pièce qui restera toujours sur la même couleur de cases.",
        "answers": [
          "f7f8b"
        ],
        "goal": "moves",
        "explanation": "Note la couleur de la case de promotion. Trace les deux diagonales qui partiront de cette case, puis compare avec la dame."
      },
      {
        "fen": "7k/6p1/8/8/8/8/5p2/K7 b - - 0 1",
        "prompt": "Promeus le pion en pièce qui restera toujours sur la même couleur de cases.",
        "answers": [
          "f2f1b"
        ],
        "goal": "moves",
        "explanation": "Note la couleur de la case de promotion. Trace les deux diagonales qui partiront de cette case, puis compare avec la dame."
      }
    ],
    "quiz": {
      "prompt": "Quelle ligne utilise le nouveau fou ?",
      "choices": [
        "Une colonne libre",
        "Une rangée libre",
        "Une diagonale libre"
      ],
      "correct": 2,
      "explanation": "Le nouveau fou suit les diagonales de sa case de promotion. Un obstacle sur la diagonale en limite la portée."
    },
    "application": {
      "prompt": "Après la promotion, il ne reste que roi et fou contre roi seul. Quel est le résultat ?",
      "choices": [
        "Nulle par position morte",
        "Gain si le roi adverse est au bord",
        "Gain si le fou contrôle le centre"
      ],
      "correct": 0,
      "explanation": "Avec ce seul matériel, aucune suite légale ne mène au mat."
    }
  },
  {
    "id": "promotion-cavalier",
    "level": 1,
    "category": "rules",
    "phase": "end",
    "title": "Choisir le cavalier à la promotion",
    "theory": "Le cavalier est la seule pièce de promotion qui attaque par un saut. Il peut créer une fourchette dès son apparition.",
    "method": "Dessine les sauts possibles depuis la case d’arrivée avant de choisir la promotion. Cherche un roi ou une dame à portée.",
    "trap": "Roi et cavalier seuls contre roi seul ne peuvent pas mater. La promotion doit avoir un but concret.",
    "tasks": [
      {
        "fen": "8/3P4/2k5/8/8/8/7P/7K w - - 0 1",
        "prompt": "Choisis la seule promotion qui permet de sauter au-dessus des pièces.",
        "answers": [
          "d7d8n"
        ],
        "goal": "moves",
        "explanation": "Un cavalier apparaît en d8 et donne aussitôt échec au roi en c6. Aucune autre promotion sur cette case ne produit cet échec."
      },
      {
        "fen": "7k/7p/8/8/8/2K5/3p4/8 b - - 0 1",
        "prompt": "Choisis la seule promotion qui permet de sauter au-dessus des pièces.",
        "answers": [
          "d2d1n"
        ],
        "goal": "moves",
        "explanation": "Un cavalier apparaît en d1 et donne aussitôt échec au roi en c3. Aucune autre promotion sur cette case ne produit cet échec."
      }
    ],
    "quiz": {
      "prompt": "Quel écart peut créer un échec de cavalier que la dame ne donne pas ?",
      "choices": [
        "Deux colonnes et deux rangées",
        "Deux colonnes et une rangée",
        "Trois cases sur la même colonne"
      ],
      "correct": 1,
      "explanation": "Une case située deux colonnes plus loin et une rangée plus haut est accessible au cavalier. Elle n’est alignée avec sa case de départ sur aucun trajet de dame."
    },
    "application": {
      "prompt": "Un pion blanc arrive en d8. Quelle promotion donne échec à un roi noir en f7 ?",
      "choices": [
        "Dame",
        "Tour",
        "Cavalier"
      ],
      "correct": 2,
      "explanation": "Le saut de d8 à f7 est celui du cavalier. La dame ne contrôle f7 ni en ligne ni en diagonale."
    }
  },
  {
    "id": "centre",
    "level": 1,
    "category": "open",
    "phase": "op",
    "title": "Contrôler le centre",
    "theory": "Les quatre cases du centre sont d4, e4, d5 et e5. Une pièce peut agir sur le centre à distance ou occuper une de ces cases.",
    "method": "Après e4, le pion contrôle d5 et f5. La diagonale du fou f1 s’ouvre aussi. Après d4, c’est le fou c1 qui peut sortir.",
    "trap": "Avant une deuxième poussée, cherche qui défendra les pions avancés.",
    "tasks": [
      {
        "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        "prompt": "Occupe une des quatre cases centrales avec un pion.",
        "answers": [
          "d2d4",
          "e2e4"
        ],
        "goal": "moves",
        "explanation": "Le pion occupe le centre et attaque une autre case centrale en diagonale. Un fou qui était bloqué dispose maintenant d’une sortie."
      },
      {
        "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
        "prompt": "Occupe une des quatre cases centrales avec un pion.",
        "answers": [
          "e7e5",
          "d7d5"
        ],
        "goal": "moves",
        "explanation": "Ton pion occupe une case centrale et libère la diagonale d’un fou. Après d5, il attaque aussi le pion blanc en e4."
      }
    ],
    "quiz": {
      "prompt": "Quelles cases forment le centre immédiat ?",
      "choices": [
        "d4, e4, d5 et e5",
        "c4, d4, c5 et d5",
        "d3, e3, d4 et e4"
      ],
      "correct": 0,
      "explanation": "Les colonnes centrales sont d et e. Croise-les avec les deux rangées centrales, 4 et 5, pour retrouver d4, e4, d5 et e5."
    },
    "application": {
      "prompt": "Après e4, quel coup noir attaque immédiatement ce pion ?",
      "choices": [
        "e5",
        "d5",
        "d6"
      ],
      "correct": 1,
      "explanation": "Le pion en d5 prend en diagonale sur e4. Un pion en e5 bloque sa marche mais ne l’attaque pas."
    }
  },
  {
    "id": "developpement",
    "level": 1,
    "category": "open",
    "phase": "op",
    "title": "Développer les cavaliers",
    "theory": "Le développement consiste à sortir une pièce pour lui donner un travail précis. Un cavalier peut déjà menacer un pion ou en défendre un.",
    "method": "Depuis f3, le cavalier attaque e5 et soutient d4. Son partenaire en c3 protège e4 et vise d5.",
    "trap": "Un cavalier au bord a moins de destinations. Vérifie cependant le but du coup avant de l’écarter.",
    "tasks": [
      {
        "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2",
        "prompt": "Développe un cavalier pour contrôler deux des quatre cases centrales.",
        "answers": [
          "g1f3",
          "b1c3"
        ],
        "goal": "moves",
        "explanation": "Depuis f3, le cavalier attaque e5 et soutient d4. Son partenaire en c3 protège e4 et vise d5."
      },
      {
        "fen": "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2",
        "prompt": "Développe un cavalier pour contrôler deux des quatre cases centrales.",
        "answers": [
          "g8f6",
          "b8c6"
        ],
        "goal": "moves",
        "explanation": "Le développement consiste à sortir une pièce pour lui donner un travail précis. Un cavalier peut déjà menacer un pion ou en défendre un."
      }
    ],
    "quiz": {
      "prompt": "Parmi ces trois cases, laquelle offre le plus de sauts au cavalier sur un échiquier vide ?",
      "choices": [
        "a4",
        "h8",
        "d4"
      ],
      "correct": 2,
      "explanation": "Depuis d4, le cavalier dispose de huit sauts sur un échiquier vide. Depuis a4, il n’en a que quatre et depuis h8, seulement deux."
    },
    "application": {
      "prompt": "Après 1. e4 e5, quel développement attaque le pion noir ?",
      "choices": [
        "Le cavalier en c3",
        "Le fou en c4",
        "Le cavalier en f3"
      ],
      "correct": 2,
      "explanation": "Depuis f3, le cavalier atteint e5 en un saut. Le cavalier en c3 défend e4."
    }
  },
  {
    "id": "open-fou-roi",
    "level": 1,
    "category": "open",
    "phase": "op",
    "title": "Sortir le fou vers le centre",
    "theory": "Après la sortie du pion e, le fou du roi peut viser le camp adverse et dégager une case pour roquer.",
    "method": "Depuis c4, suis la diagonale qui mène à f7. Le fou influence aussi d5, une case importante pour les pions centraux.",
    "trap": "Sortir le fou ne suffit pas pour roquer. Le cavalier et le trajet du roi demandent aussi une vérification.",
    "tasks": [
      {
        "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2",
        "prompt": "Place le fou du roi sur la colonne c afin de viser le pion f adverse.",
        "answers": [
          "f1c4"
        ],
        "goal": "moves",
        "explanation": "Depuis c4, suis la diagonale qui mène à f7. Le fou influence aussi d5, une case importante pour les pions centraux."
      },
      {
        "fen": "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
        "prompt": "Place le fou du roi sur la colonne c afin de viser le pion f adverse.",
        "answers": [
          "f8c5"
        ],
        "goal": "moves",
        "explanation": "Sur c5, le fou noir vise f2 et libère f8 pour le petit roque."
      }
    ],
    "quiz": {
      "prompt": "Quelle cible le fou en c4 vise-t-il souvent ?",
      "choices": [
        "f7 si la diagonale est libre",
        "h7",
        "a7"
      ],
      "correct": 0,
      "explanation": "En partant de c4, suis d5 puis e6. Si ces cases sont libres, le fou vise f7, le pion que le roi noir protège au départ."
    },
    "application": {
      "prompt": "Après e4, e5 et la sortie du fou en c4, quelle pièce blanche occupe encore le trajet du petit roque ?",
      "choices": [
        "La dame d1",
        "Le cavalier g1",
        "Le cavalier b1"
      ],
      "correct": 1,
      "explanation": "La case f1 est libre mais le roi doit aussi pouvoir atteindre g1."
    }
  },
  {
    "id": "open-pion-d",
    "level": 1,
    "category": "open",
    "phase": "op",
    "title": "Commencer par le pion dame",
    "theory": "Le premier coup d4 occupe le centre, contrôle c5 et e5 et ouvre la diagonale du fou c1.",
    "method": "Le pion dame peut s’appuyer sur la dame d1 tant que la colonne derrière lui est libre. Après une réponse symétrique, le pion c peut contester le centre.",
    "trap": "La sortie immédiate du cavalier en c3 peut gêner une poussée prévue du pion c. Choisis l’ordre selon ton idée.",
    "tasks": [
      {
        "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        "prompt": "Avance de deux cases le pion qui ouvre la diagonale du fou de la dame.",
        "answers": [
          "d2d4"
        ],
        "goal": "moves",
        "explanation": "Le pion dame peut s’appuyer sur la dame d1 tant que la colonne derrière lui est libre. Après une réponse symétrique, le pion c peut contester le centre."
      },
      {
        "fen": "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 1",
        "prompt": "Avance de deux cases le pion qui ouvre la diagonale du fou de la dame.",
        "answers": [
          "d7d5"
        ],
        "goal": "moves",
        "explanation": "Le premier coup d4 occupe le centre, contrôle c5 et e5 et ouvre la diagonale du fou c1."
      }
    ],
    "quiz": {
      "prompt": "Quelles cases le pion blanc en d4 contrôle-t-il ?",
      "choices": [
        "d5 et d6",
        "c5 et e5",
        "c3 et e3"
      ],
      "correct": 1,
      "explanation": "Le pion blanc en d4 attaque une rangée plus haut, sur les deux colonnes voisines. Il vise donc c5 et e5, même si ces cases sont vides."
    },
    "application": {
      "prompt": "Après 1. d4 d5, quelle poussée attaque d5 depuis une colonne voisine ?",
      "choices": [
        "c4",
        "e3",
        "c3"
      ],
      "correct": 0,
      "explanation": "Le pion c4 attaque d5. Les pions en c3 et e3 défendent plutôt d4."
    }
  },
  {
    "id": "open-fou-dame",
    "level": 1,
    "category": "open",
    "phase": "op",
    "title": "Développer le fou de la dame",
    "theory": "Le fou de la dame risque de rester derrière ses propres pions si tu fermes sa diagonale trop tôt.",
    "method": "Après d4, regarde le chemin c1–d2–e3–f4. Sortir le fou en premier permet ensuite de soutenir d4 par e3.",
    "trap": "Un fou sorti trop loin peut être attaqué par un pion. Garde une case de repli.",
    "tasks": [
      {
        "fen": "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq d6 0 2",
        "prompt": "Sors le fou de la dame sur la colonne f avant de fermer sa diagonale.",
        "answers": [
          "c1f4"
        ],
        "goal": "moves",
        "explanation": "Après d4, regarde le chemin c1–d2–e3–f4. Sortir le fou en premier permet ensuite de soutenir d4 par e3."
      },
      {
        "fen": "rnbqkbnr/ppp1pppp/8/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R b KQkq - 1 2",
        "prompt": "Sors le fou de la dame sur la colonne f avant de fermer sa diagonale.",
        "answers": [
          "c8f5"
        ],
        "goal": "moves",
        "explanation": "Le fou f5 est sorti avant la poussée du pion e."
      }
    ],
    "quiz": {
      "prompt": "Quel trajet le pion d libère-t-il depuis c1 au début de la partie ?",
      "choices": [
        "c1, c2, c3, c4",
        "c1, d2, e2, f3",
        "c1, d2, e3, f4"
      ],
      "correct": 2,
      "explanation": "Le pion situé en d2 bloque le premier pas du fou c1 vers la droite. Dès qu’il avance, le fou peut envisager le trajet d2, e3, f4 si la voie reste libre."
    },
    "application": {
      "prompt": "Avec le pion blanc en d4 et le fou en c1, quel coup bloque le trajet direct vers f4 ?",
      "choices": [
        "e3",
        "c3",
        "a3"
      ],
      "correct": 0,
      "explanation": "Le fou doit traverser e3. Une fois le pion installé, il lui faudra une autre diagonale ou un autre ordre de coups."
    }
  },
  {
    "id": "open-groque",
    "level": 1,
    "category": "open",
    "phase": "op",
    "title": "Vérifier le trajet du grand roque",
    "theory": "Pour le grand roque, les trois cases entre le roi et la tour doivent être vides. Le roi termine sur la colonne c, la tour sur d.",
    "method": "Pour les Blancs, vérifie que b1, c1 et d1 sont libres et que e1, d1 et c1 sont sûres. Le roi et la tour doivent avoir conservé leurs droits.",
    "trap": "Une attaque sur b1 seule n’empêche pas le grand roque. Une pièce occupant b1 l’empêche.",
    "tasks": [
      {
        "fen": "r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/R3KB1R w KQ - 3 9",
        "prompt": "Roque du côté de la dame en déplaçant ton roi de deux cases.",
        "answers": [
          "e1c1"
        ],
        "goal": "moves",
        "explanation": "Pour les Blancs, vérifie que b1, c1 et d1 sont libres et que e1, d1 et c1 sont sûres. Le roi et la tour doivent avoir conservé leurs droits."
      },
      {
        "fen": "r3kb1r/pp1n1ppp/2p1pn2/q4b2/2BP1B2/2N2N2/PPP2PPP/R2QR1K1 b kq - 3 9",
        "prompt": "Roque du côté de la dame en déplaçant ton roi de deux cases.",
        "answers": [
          "e8c8"
        ],
        "goal": "moves",
        "explanation": "Le roi rejoint c8 et la tour d8. Les cases e8, d8 et c8 étaient sûres."
      }
    ],
    "quiz": {
      "prompt": "Quelles cases doivent être libres entre roi et tour côté dame blanc ?",
      "choices": [
        "f1, g1",
        "b1, c1, d1",
        "a2, b2, c2"
      ],
      "correct": 1,
      "explanation": "Du roi e1 à la tour a1, il y a trois cases à vider. Le roi passe par d1 et arrive en c1. La tour doit aussi pouvoir passer par b1."
    },
    "application": {
      "prompt": "Seule la case b1 est attaquée. Le passage est vide et les deux pièces n’ont jamais bougé. Les Blancs peuvent-ils faire le grand roque ?",
      "choices": [
        "Non, la tour traverse b1",
        "Oui, si le roi est en sécurité sur e1, d1 et c1",
        "Non, le roi termine en b1"
      ],
      "correct": 1,
      "explanation": "La tour traverse b1 mais le roi s’arrête en c1. La contrainte sur les cases attaquées concerne le roi."
    }
  },
  {
    "id": "open-fianchetto",
    "level": 1,
    "category": "open",
    "phase": "op",
    "title": "Placer le fou en fianchetto",
    "theory": "Un fianchetto consiste à avancer le pion b ou g d’une case puis à développer le fou sur la case libérée.",
    "method": "En g2, le fou blanc vise le centre le long de la grande diagonale vers a8. Repère la première pièce qui limitera sa portée.",
    "trap": "Un pion central ou un cavalier ami peut temporairement obstruer la diagonale. Prépare le moment où elle s’ouvrira.",
    "tasks": [
      {
        "fen": "rnbqkbnr/ppp1pppp/8/3p4/8/6P1/PPPPPP1P/RNBQKBNR w KQkq d6 0 2",
        "prompt": "Complète le fianchetto du côté du roi.",
        "answers": [
          "f1g2"
        ],
        "goal": "moves",
        "explanation": "En g2, le fou blanc vise le centre le long de la grande diagonale vers a8. Repère la première pièce qui limitera sa portée."
      },
      {
        "fen": "rnbqkb1r/pppppp1p/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq - 1 3",
        "prompt": "Complète le fianchetto du côté du roi.",
        "answers": [
          "f8g7"
        ],
        "goal": "moves",
        "explanation": "Le fou sur g7 est sur la grande diagonale. Le cavalier f6 limite encore sa portée."
      }
    ],
    "quiz": {
      "prompt": "Quelle grande diagonale le fou g2 vise-t-il ?",
      "choices": [
        "g2-g8",
        "g2-f3-e4-d5-c6-b7-a8",
        "g2-h2"
      ],
      "correct": 1,
      "explanation": "Depuis g2, remonte d’une rangée en allant d’une colonne vers la gauche. Tu atteins f3, e4, d5, c6, b7 puis a8, tant que rien ne bloque le fou."
    },
    "application": {
      "prompt": "Le fou blanc est en g2. Quelle case un cavalier allié pourrait-il occuper pour obstruer immédiatement sa grande diagonale ?",
      "choices": [
        "h3",
        "e3",
        "f3"
      ],
      "correct": 2,
      "explanation": "La grande diagonale vers a8 commence par f3 puis e4. h3 se trouve sur l’autre diagonale."
    }
  },
  {
    "id": "open-preparer-c",
    "level": 1,
    "category": "open",
    "phase": "op",
    "title": "Soutenir un pion central",
    "theory": "Un pion peut préparer une poussée centrale en protégeant la case d’arrivée. Il peut aussi soutenir un pion qui occupe déjà cette case.",
    "method": "Imagine que l’adversaire prend le pion d4. Vérifie qu’après la reprise, le pion venu de c3 se retrouve au centre.",
    "trap": "Le cavalier b1 peut lui aussi vouloir c3. Prévois une autre case de développement si tu y places un pion.",
    "tasks": [
      {
        "fen": "rnbqkb1r/ppp1pppp/5n2/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 2 3",
        "prompt": "Renforce le pion de la colonne d avec son voisin de la colonne c.",
        "answers": [
          "c2c3"
        ],
        "goal": "moves",
        "explanation": "Imagine que l’adversaire prend le pion d4. Vérifie qu’après la reprise, le pion venu de c3 se retrouve au centre."
      },
      {
        "fen": "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2",
        "prompt": "Renforce le pion de la colonne d avec son voisin de la colonne c.",
        "answers": [
          "c7c6"
        ],
        "goal": "moves",
        "explanation": "Le pion c6 protège d5. Il pourra y reprendre en cas de capture."
      }
    ],
    "quiz": {
      "prompt": "Quel compromis entraîne la poussée c3 pour les Blancs ?",
      "choices": [
        "Le cavalier b1 perd provisoirement la case c3",
        "Le fou c1 ne peut plus sortir vers f4",
        "Le pion d ne peut plus avancer"
      ],
      "correct": 0,
      "explanation": "Un pion blanc en c3 soutient la poussée d4. En contrepartie, le cavalier b1 doit attendre que c3 se libère ou choisir une autre case."
    },
    "application": {
      "prompt": "Un pion blanc est en d4. Quelle poussée du pion c le protège tout de suite ?",
      "choices": [
        "c4",
        "c3",
        "c5"
      ],
      "correct": 1,
      "explanation": "Le pion c3 vise d4. En c4, il attaquerait d5."
    }
  },
  {
    "id": "open-recuperer-centre",
    "level": 1,
    "category": "open",
    "phase": "op",
    "title": "Recapturer avec un pion central",
    "theory": "Une reprise par le pion d peut libérer la colonne centrale pour une pièce située derrière lui.",
    "method": "Quand un fou vient de capturer en c5, une reprise depuis d4 éloigne le pion d du centre. Le pion arrivé en c5 contrôle b6 et d6.",
    "trap": "Un pion capturé sur l’aile peut éloigner ton pion du centre. Calcule si tu peux le conserver.",
    "tasks": [
      {
        "fen": "rnbqk1nr/ppp2ppp/4p3/2bp4/3P4/8/PP2PPPP/RNBQKBNR w KQkq - 0 4",
        "prompt": "Le fou vient de prendre en c5. Reprends-le avec le pion d.",
        "answers": [
          "d4c5"
        ],
        "goal": "moves",
        "explanation": "Le fou adverse a pris un pion défendu en c5. Ta reprise gagne le fou. Vérifie maintenant si le pion peut être conservé."
      },
      {
        "fen": "rnbqkbnr/pp2pppp/8/3p4/2BP4/4PN2/PPP2PPP/RNBQK2R b KQkq - 0 4",
        "prompt": "Le fou vient de prendre en c4. Reprends-le avec le pion d.",
        "answers": [
          "d5c4"
        ],
        "goal": "moves",
        "explanation": "Le fou adverse a pris un pion défendu en c4. Ta reprise gagne le fou. Vérifie maintenant si le pion peut être conservé."
      }
    ],
    "quiz": {
      "prompt": "Pourquoi examiner la colonne que quitte un pion lors d’une reprise ?",
      "choices": [
        "Elle devient forcément ouverte",
        "Elle cesse de pouvoir être attaquée par l’adversaire",
        "Elle peut offrir une nouvelle ligne à une tour"
      ],
      "correct": 2,
      "explanation": "Un pion qui reprend en diagonale quitte sa colonne. Regarde quelle tour pourrait s’y placer et quelles pièces empêchent encore son passage."
    },
    "application": {
      "prompt": "Après la prise blanche d4xc5, quelles cases le pion blanc contrôle-t-il ?",
      "choices": [
        "b4 et d4",
        "c6 et d5",
        "b6 et d6"
      ],
      "correct": 2,
      "explanation": "Depuis c5, le pion blanc contrôle les deux diagonales vers la sixième rangée."
    }
  },
  {
    "id": "v5-cavalier-centre",
    "level": 1,
    "category": "open",
    "phase": "op",
    "title": "Développer avant de contester le centre",
    "theory": "Un cavalier peut influencer le centre avant que les pions s’y installent. Le premier mouvement laisse ainsi plusieurs structures possibles.",
    "method": "Depuis f3, le cavalier blanc contrôle d4 et e5. Face à un pion noir en d5, compare la poussée d4 à une attaque latérale par c4.",
    "trap": "Le cavalier en f3 ne défend pas e4. Vérifie la case exacte qu’il soutient avant de pousser un pion.",
    "tasks": [
      {
        "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        "prompt": "Développe le cavalier du roi pour influencer deux cases centrales sans avancer de pion.",
        "answers": [
          "g1f3"
        ],
        "goal": "moves",
        "explanation": "Depuis f3, le cavalier blanc contrôle d4 et e5. Face à un pion noir en d5, compare la poussée d4 à une attaque latérale par c4."
      },
      {
        "fen": "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 1",
        "prompt": "Développe le cavalier du roi pour influencer deux cases centrales sans avancer de pion.",
        "answers": [
          "g8f6"
        ],
        "goal": "moves",
        "explanation": "Le cavalier f6 contrôle d5 et e4. Tu peux choisir ta structure de pions au coup suivant."
      }
    ],
    "quiz": {
      "prompt": "Que permet la sortie du cavalier avant les pions centraux ?",
      "choices": [
        "Choisir la structure en fonction de la réponse adverse",
        "Obtenir le contrôle de toutes les cases centrales",
        "Empêcher l’adversaire de pousser son pion d"
      ],
      "correct": 0,
      "explanation": "Le cavalier f3 contrôle déjà d4 et e5. Les pions d et e peuvent attendre un coup de plus avant de choisir quelles cases occuper."
    },
    "application": {
      "prompt": "Après Cf3 et d5, quelle poussée blanche attaque le pion noir sans occuper d4 ?",
      "choices": [
        "e3",
        "g3",
        "c4"
      ],
      "correct": 2,
      "explanation": "Le pion c4 vise d5 en diagonale. Le cavalier f3 continue de contrôler d4 et e5."
    }
  },
  {
    "id": "prise",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Repérer les pièces non protégées",
    "theme": "mat",
    "theory": "Une pièce sans défense mérite ton attention. La prise devient intéressante si l’adversaire ne récupère pas davantage au coup suivant.",
    "method": "Suis la diagonale du fou jusqu’à la tour. Imagine le fou sur la case de la tour puis cherche une reprise, un échec ou une menace sur ta dame.",
    "trap": "Une pièce peut être défendue à distance, notamment par une tour ou un fou jusque-là masqué.",
    "tasks": [
      {
        "fen": "k7/p4r2/8/8/2B5/8/8/7K w - - 0 1",
        "prompt": "Gagne la pièce lourde que le roi adverse ne peut pas reprendre.",
        "answers": [
          "c4f7"
        ],
        "goal": "moves",
        "explanation": "Suis la diagonale du fou jusqu’à la tour. Imagine le fou sur la case de la tour puis cherche une reprise, un échec ou une menace sur ta dame."
      },
      {
        "fen": "7k/8/8/2b5/8/8/P4R2/K7 b - - 0 1",
        "prompt": "Gagne la pièce lourde que le roi adverse ne peut pas reprendre.",
        "answers": [
          "c5f2"
        ],
        "goal": "moves",
        "explanation": "Suis la diagonale du fou jusqu’à la tour. Imagine le fou sur la case de la tour puis cherche une reprise, un échec ou une menace sur ta dame."
      }
    ],
    "quiz": {
      "prompt": "Avant de prendre une tour sans défense, quelle réponse adverse pourrait modifier le bilan ?",
      "choices": [
        "Le déplacement d’un pion sans menace",
        "Un échec intermédiaire qui gagne ma dame",
        "Un échange égal dans une autre zone sans conséquence"
      ],
      "correct": 1,
      "explanation": "Si l’adversaire donne un échec intermédiaire, tu dois d’abord y répondre. La perte possible de ta dame peut alors coûter plus cher que la tour gagnée."
    },
    "application": {
      "prompt": "Ton fou prend une tour puis un pion reprend ton fou. Quel est le bilan matériel approximatif ?",
      "choices": [
        "Un gain de cinq points",
        "Un gain de deux points",
        "Un échange égal"
      ],
      "correct": 1,
      "explanation": "La tour vaut environ cinq points et le fou trois. Le gain net est la différence."
    }
  },
  {
    "id": "mat",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Reconnaître le mat en un",
    "theme": "mate2",
    "theory": "Pour mater, il faut donner échec et supprimer toutes les réponses légales. Commence par les cases de fuite du roi.",
    "method": "Après chaque échec envisagé, vérifie si le roi peut fuir, si une pièce peut capturer l’attaquant ou si une autre peut couper la ligne.",
    "trap": "Si le roi n’est pas attaqué et que son camp ne peut rien jouer, la partie est nulle par pat.",
    "tasks": [
      {
        "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1",
        "prompt": "Trouve un échec qui termine la partie. Tous les mats en un sont acceptés.",
        "answers": [
          "f7g7"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      },
      {
        "fen": "8/8/8/8/8/6k1/5q2/7K b - - 0 1",
        "prompt": "Trouve un échec qui termine la partie. Tous les mats en un sont acceptés.",
        "answers": [
          "f2g2"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      }
    ],
    "quiz": {
      "prompt": "Quel contrôle permet de confirmer un mat après un échec ?",
      "choices": [
        "Examiner les fuites, les prises et les interpositions",
        "Vérifier uniquement les fuites du roi",
        "Vérifier seulement si le roi peut prendre la pièce"
      ],
      "correct": 0,
      "explanation": "Un échec devient mat quand aucune parade légale ne subsiste. Teste les déplacements du roi, les prises de l’attaquant et les éventuels écrans."
    },
    "application": {
      "prompt": "Le roi en échec n’a aucune fuite. Un fou peut légalement s’interposer. Quel est le résultat ?",
      "choices": [
        "La partie continue après la parade",
        "Échec et mat",
        "Pat"
      ],
      "correct": 0,
      "explanation": "Une seule parade légale suffit à écarter le mat. Le pat exclut tout échec."
    }
  },
  {
    "id": "capture-echec",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Capturer la pièce qui donne échec",
    "theory": "Pour prendre une pièce qui donne échec, calcule la position après sa disparition. Une autre ligne d’attaque peut s’ouvrir.",
    "method": "Si ton roi prend la tour, vérifie ses futures cases voisines et les lignes qui arrivent sur la case de capture.",
    "trap": "Une tour protégée par un cavalier reste dangereuse même si elle se trouve juste à côté du roi.",
    "tasks": [
      {
        "fen": "k7/8/8/8/8/8/4r3/4K2R w - - 0 1",
        "prompt": "Supprime l’échec en capturant directement la tour avec le roi.",
        "answers": [
          "e1e2"
        ],
        "goal": "moves",
        "explanation": "Si ton roi prend la tour, vérifie ses futures cases voisines et les lignes qui arrivent sur la case de capture."
      },
      {
        "fen": "4k2r/4R3/8/8/8/8/8/K7 b - - 0 1",
        "prompt": "Supprime l’échec en capturant directement la tour avec le roi.",
        "answers": [
          "e8e7"
        ],
        "goal": "moves",
        "explanation": "Le roi peut prendre la tour sans se placer en échec."
      }
    ],
    "quiz": {
      "prompt": "Quand ton roi est en échec, un défenseur peut-il prendre l’attaquant à sa place ?",
      "choices": [
        "Non, seul le roi peut",
        "Oui même si le roi reste en échec",
        "Oui si cela supprime tout échec"
      ],
      "correct": 2,
      "explanation": "Le roi peut rester où il est si un défenseur élimine l’attaquant et qu’aucune autre pièce adverse ne le menace à la fin du coup."
    },
    "application": {
      "prompt": "Une tour donne échec en e2. Le roi blanc est en e1 et un cavalier noir en c3. Pourquoi le roi ne peut-il pas prendre ?",
      "choices": [
        "Le cavalier contrôle e1",
        "Le cavalier contrôle e2",
        "Le roi ne peut jamais prendre une tour"
      ],
      "correct": 1,
      "explanation": "De c3 à e2, le cavalier parcourt deux colonnes et une rangée. La case de capture est attaquée."
    }
  },
  {
    "id": "interposition",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Interposer une pièce",
    "theory": "Une interposition coupe la trajectoire d’une tour, d’un fou ou d’une dame qui donne échec à distance.",
    "method": "Liste les cases entre le roi et la tour. Cherche celle que ton fou peut atteindre en une diagonale.",
    "trap": "Avant de bloquer, calcule aussi la prise du défenseur. Une parade légale peut coûter une pièce.",
    "tasks": [
      {
        "fen": "k3r3/8/8/8/8/8/3B1P2/4K3 w - - 0 1",
        "prompt": "Utilise ton fou pour interrompre la ligne de la tour.",
        "answers": [
          "d2e3"
        ],
        "goal": "moves",
        "explanation": "Liste les cases entre le roi et la tour. Cherche celle que ton fou peut atteindre en une diagonale."
      },
      {
        "fen": "4k3/3b1p2/8/8/8/8/8/K3R3 b - - 0 1",
        "prompt": "Utilise ton fou pour interrompre la ligne de la tour.",
        "answers": [
          "d7e6"
        ],
        "goal": "moves",
        "explanation": "Liste les cases entre le roi et la tour. Cherche celle que ton fou peut atteindre en une diagonale."
      }
    ],
    "quiz": {
      "prompt": "Où doit se placer la pièce qui coupe un échec en ligne ?",
      "choices": [
        "Entre le roi et l’attaquant",
        "Derrière le roi",
        "Sur le prolongement de la ligne derrière l’attaquant"
      ],
      "correct": 0,
      "explanation": "L’écran doit couper le trajet de l’attaquant avant la case du roi. Une pièce placée de l’autre côté du roi ne le protège pas."
    },
    "application": {
      "prompt": "Quel échec ne permet jamais de bloquer le trajet de l’attaquant ?",
      "choices": [
        "Un échec de cavalier",
        "Un échec de tour à quatre cases",
        "Un échec de fou à trois cases"
      ],
      "correct": 0,
      "explanation": "Le cavalier saute. Aucune case intermédiaire ne peut être occupée pour arrêter son attaque."
    }
  },
  {
    "id": "defense-interposer-fou",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Interposition diagonale",
    "theory": "Face à un échec de fou, une pièce peut venir occuper la diagonale qui relie l’attaquant au roi.",
    "method": "Marque les cases intermédiaires. Parmi elles, cherche celle que ton fou rejoint et qu’un pion allié peut défendre.",
    "trap": "Si le fou adverse prend le tien, recalcule l’échec avant de jouer la reprise.",
    "tasks": [
      {
        "fen": "k7/7p/8/4B3/1b6/8/1P6/4K3 w - - 0 1",
        "prompt": "Coupe la diagonale d’échec en utilisant ton fou.",
        "answers": [
          "e5c3"
        ],
        "goal": "moves",
        "explanation": "Marque les cases intermédiaires. Parmi elles, cherche celle que ton fou rejoint et qu’un pion allié peut défendre."
      },
      {
        "fen": "4k3/1p6/8/1B6/4b3/8/7P/K7 b - - 0 1",
        "prompt": "Coupe la diagonale d’échec en utilisant ton fou.",
        "answers": [
          "e4c6"
        ],
        "goal": "moves",
        "explanation": "Marque les cases intermédiaires. Parmi elles, cherche celle que ton fou rejoint et qu’un pion allié peut défendre."
      }
    ],
    "quiz": {
      "prompt": "Que peut faire un fou qui vient de voir sa diagonale d’échec coupée par une pièce ?",
      "choices": [
        "Traverser cette pièce pour maintenir l’échec",
        "Prendre une autre pièce au-delà de l’écran",
        "Prendre cette pièce si la capture est légale"
      ],
      "correct": 2,
      "explanation": "Le défenseur placé sur la diagonale devient la première cible du fou. Avant de le prendre, vérifie si une reprise ferait perdre le fou."
    },
    "application": {
      "prompt": "Un fou noir b4 donne échec au roi blanc e1. Quelles cases sont entre eux ?",
      "choices": [
        "c3 et d2",
        "c4 et d3",
        "b3 et c2"
      ],
      "correct": 0,
      "explanation": "De b4 vers e1, chaque pas avance d’une colonne et descend d’une rangée."
    }
  },
  {
    "id": "defense-tour",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Proposer un échange pour parer un échec",
    "theory": "Une tour peut interrompre un échec vertical par un mouvement horizontal. Sa valeur dépend de ce qui pourra reprendre.",
    "method": "Cherche une case sur la ligne de l’échec où ta tour reste protégée par ton roi. Anticipe la prise et la reprise.",
    "trap": "Après la prise de la tour interposée, le roi ne peut reprendre que si la case est sûre.",
    "tasks": [
      {
        "fen": "1k2r3/8/8/8/8/8/R7/4K3 w - - 0 1",
        "prompt": "Place ta tour entre ton roi et la tour adverse.",
        "answers": [
          "a2e2"
        ],
        "goal": "moves",
        "explanation": "Cherche une case sur la ligne de l’échec où ta tour reste protégée par ton roi. Anticipe la prise et la reprise."
      },
      {
        "fen": "4k3/r7/8/8/8/8/8/1K2R3 b - - 0 1",
        "prompt": "Place ta tour entre ton roi et la tour adverse.",
        "answers": [
          "a7e7"
        ],
        "goal": "moves",
        "explanation": "Cherche une case sur la ligne de l’échec où ta tour reste protégée par ton roi. Anticipe la prise et la reprise."
      }
    ],
    "quiz": {
      "prompt": "Pourquoi interposer une tour sur une case défendue ?",
      "choices": [
        "Pour interdire toute capture adverse",
        "Pour préparer la reprise si elle est capturée",
        "Pour obliger l’adversaire à échanger"
      ],
      "correct": 1,
      "explanation": "Si l’adversaire capture la tour interposée, le défenseur de cette case pourra parfois reprendre. Calcule cet échange avant de choisir la case."
    },
    "application": {
      "prompt": "Roi blanc en e1, tour blanche en a2, tour noire en e8. Sur quelle case la tour blanche peut-elle bloquer la colonne e en un coup ?",
      "choices": [
        "e3",
        "e2",
        "a8"
      ],
      "correct": 1,
      "explanation": "Depuis a2, la tour traverse la deuxième rangée. En e2, elle se place devant le roi qui la défend."
    }
  },
  {
    "id": "defense-cavalier",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Capturer l’attaquant avec le cavalier",
    "theory": "Un cavalier peut parfois supprimer un échec en sautant directement sur la pièce qui le donne.",
    "method": "En partant de l’attaquant, cherche les cases situées à un saut. Vérifie ensuite que le départ du cavalier ne découvre pas un second danger.",
    "trap": "Un cavalier ne peut quitter un clouage absolu pour prendre une autre pièce si son roi reste attaqué.",
    "tasks": [
      {
        "fen": "k7/8/8/8/8/4r3/8/4KN2 w - - 0 1",
        "prompt": "Fais disparaître l’échec sans bouger ton roi, grâce au cavalier.",
        "answers": [
          "f1e3"
        ],
        "goal": "moves",
        "explanation": "En partant de l’attaquant, cherche les cases situées à un saut. Vérifie ensuite que le départ du cavalier ne découvre pas un second danger."
      },
      {
        "fen": "4kn2/8/4R3/8/8/8/8/K7 b - - 0 1",
        "prompt": "Fais disparaître l’échec sans bouger ton roi, grâce au cavalier.",
        "answers": [
          "f8e6"
        ],
        "goal": "moves",
        "explanation": "En partant de l’attaquant, cherche les cases situées à un saut. Vérifie ensuite que le départ du cavalier ne découvre pas un second danger."
      }
    ],
    "quiz": {
      "prompt": "Que vérifier avant de déplacer le cavalier pour parer un échec ?",
      "choices": [
        "Qu’il arrive sur une case de même couleur",
        "Que son départ ne révèle pas une autre attaque sur le roi",
        "Qu’il donnera échec à son tour"
      ],
      "correct": 1,
      "explanation": "Imagine le cavalier retiré de sa case initiale. S’il dégage une autre ligne vers ton roi, couper le premier échec peut ne pas suffire."
    },
    "application": {
      "prompt": "Une tour noire en e3 donne échec au roi blanc en e1. Quel cavalier pourrait la prendre en un saut ?",
      "choices": [
        "Celui de f1",
        "Celui de g1",
        "Celui de e2"
      ],
      "correct": 0,
      "explanation": "Le cavalier f1 atteint e3 par un décalage d’une colonne et de deux rangées."
    }
  },
  {
    "id": "v5-contre-echec",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Parer un échec puis contre-attaquer",
    "theory": "Une contre-attaque commence par une parade légale. Une fois le roi en sécurité, cherche si le coup adverse a ouvert une ligne d’échec.",
    "method": "Prends la tour non protégée si la case est sûre. Au tour suivant, repère la nouvelle rangée du roi ennemi et cherche un échec de tour.",
    "trap": "Un contre-échec n’est légal que s’il supprime aussi l’échec subi. La menace sur le roi ennemi ne suffit pas.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/8/8/4r3/4K2R w - - 0 1",
        "prompt": "Pare l’échec en capturant la pièce adverse et conserve ta tour pour la suite.",
        "answers": [
          "e1e2"
        ],
        "goal": "moves",
        "explanation": "Prends la tour non protégée si la case est sûre. Au tour suivant, repère la nouvelle rangée du roi ennemi et cherche un échec de tour."
      },
      {
        "fen": "4k2r/4R3/8/8/8/8/8/4K3 b - - 0 1",
        "prompt": "Pare l’échec en capturant la pièce adverse et conserve ta tour pour la suite.",
        "answers": [
          "e8e7"
        ],
        "goal": "moves",
        "explanation": "Prends la tour non protégée si la case est sûre. Au tour suivant, repère la nouvelle rangée du roi ennemi et cherche un échec de tour."
      }
    ],
    "quiz": {
      "prompt": "Avant de prendre l’attaquant avec ton roi, que dois-tu vérifier ?",
      "choices": [
        "Que tu pourras faire échec au coup suivant",
        "Que tu garderas le droit de roquer",
        "Que la case d’arrivée sera sûre"
      ],
      "correct": 2,
      "explanation": "Une pièce peut donner échec tout en étant défendue. Après sa capture par le roi, vérifie toutes les attaques qui visent la case d’arrivée."
    },
    "application": {
      "prompt": "Ton roi est en échec. Ta tour peut donner échec sans éliminer la menace sur ton roi. Ce coup est-il jouable ?",
      "choices": [
        "Oui, car l’autre roi est aussi attaqué",
        "Non, ton roi resterait en échec",
        "Oui, si la tour est protégée"
      ],
      "correct": 1,
      "explanation": "Un coup légal doit laisser ton propre roi en sécurité. Il faudra trouver une autre parade."
    }
  },
  {
    "id": "defendre-piece",
    "level": 2,
    "category": "strategy",
    "phase": "mid",
    "title": "Défendre une pièce attaquée",
    "theory": "Une pièce attaquée peut parfois rester sur place si tu ajoutes une défense. Compare le coût des échanges qui suivraient.",
    "method": "Repère le cavalier menacé puis cherche une ligne sur laquelle la tour pourra le soutenir. Imagine la capture et la reprise.",
    "trap": "Une défense est fragile si la pièce qui protège est clouée ou surchargée. Assure-toi qu’elle peut réellement reprendre.",
    "tasks": [
      {
        "fen": "k7/8/8/4r3/8/4N3/6K1/7R w - - 0 1",
        "prompt": "Protège ton cavalier en plaçant la tour derrière lui.",
        "answers": [
          "h1e1"
        ],
        "goal": "moves",
        "explanation": "Repère le cavalier menacé puis cherche une ligne sur laquelle la tour pourra le soutenir. Imagine la capture et la reprise."
      },
      {
        "fen": "7r/6k1/4n3/8/4R3/8/8/K7 b - - 0 1",
        "prompt": "Protège ton cavalier en plaçant la tour derrière lui.",
        "answers": [
          "h8e8"
        ],
        "goal": "moves",
        "explanation": "Repère le cavalier menacé puis cherche une ligne sur laquelle la tour pourra le soutenir. Imagine la capture et la reprise."
      }
    ],
    "quiz": {
      "prompt": "Que permet l’ajout d’un défenseur efficace ?",
      "choices": [
        "Une interdiction de toute prise",
        "Une reprise après la capture adverse",
        "Un gain de matériel automatique"
      ],
      "correct": 1,
      "explanation": "Si l’adversaire prend la pièce défendue, le défenseur peut reprendre à son tour. Vérifie qu’il sera libre de bouger et que l’échange te convient."
    },
    "application": {
      "prompt": "Une tour adverse prend ton cavalier, puis ta tour prend la sienne. Quel est le bilan matériel approximatif ?",
      "choices": [
        "Tu perds deux points",
        "Tu gagnes deux points",
        "Le bilan est égal"
      ],
      "correct": 1,
      "explanation": "Ton cavalier valait environ trois points et la tour adverse cinq. Ta tour est toujours présente."
    }
  },
  {
    "id": "sauver-dame",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Retirer une dame attaquée",
    "theory": "Quand ta dame est attaquée, inventorie les cases de repli qui conservent une activité. Cherche aussi un contre-échec sûr.",
    "method": "Repère toutes les cases visées par le cavalier. Choisis une case sûre sur la colonne de la dame qui lui laisse plusieurs directions de sortie.",
    "trap": "Un recul d’une seule case peut laisser la dame sous une autre attaque. Contrôle les lignes adverses après le déplacement.",
    "tasks": [
      {
        "fen": "7k/8/8/3n4/8/4Q3/8/7K w - - 0 1",
        "prompt": "Retire la dame sur ta première rangée sans changer de colonne.",
        "answers": [
          "e3e1"
        ],
        "goal": "moves",
        "explanation": "Repère toutes les cases visées par le cavalier. Choisis une case sûre sur la colonne de la dame qui lui laisse plusieurs directions de sortie."
      },
      {
        "fen": "7k/8/4q3/8/3N4/8/8/7K b - - 0 1",
        "prompt": "Retire la dame sur ta première rangée sans changer de colonne.",
        "answers": [
          "e6e8"
        ],
        "goal": "moves",
        "explanation": "Repère toutes les cases visées par le cavalier. Choisis une case sûre sur la colonne de la dame qui lui laisse plusieurs directions de sortie."
      }
    ],
    "quiz": {
      "prompt": "Quel repli préserve l’activité de la dame ?",
      "choices": [
        "La case de départ même si elle est attaquée",
        "Une case sûre avec des lignes vers une cible",
        "Le coin le plus éloigné sans examiner ses sorties"
      ],
      "correct": 1,
      "explanation": "Commence par écarter les cases attaquées. Parmi les replis sûrs, privilégie celui qui conserve une menace ou protège une pièce utile."
    },
    "application": {
      "prompt": "Un cavalier noir est en d5. Où la dame blanche peut-elle se placer sans être attaquée par ce cavalier ?",
      "choices": [
        "e3",
        "f4",
        "e1"
      ],
      "correct": 2,
      "explanation": "Le cavalier d5 atteint e3 et f4 en un saut. e1 est hors de portée."
    }
  },
  {
    "id": "fourchette",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "La fourchette de cavalier",
    "theme": "fork",
    "theory": "Une fourchette de cavalier attaque deux cibles au même moment. Quand l’une est le roi, la réponse adverse doit d’abord éliminer l’échec.",
    "method": "Pars des deux cibles. Cherche les cases à un saut de chacune, puis vérifie que ton cavalier peut atteindre leur intersection.",
    "trap": "Le cavalier peut être pris par une troisième pièce. Vérifie les défenses de sa case d’arrivée.",
    "tasks": [
      {
        "fen": "r3k3/8/4N3/8/8/8/8/7K w - - 0 1",
        "prompt": "Attaque le roi et la tour en un seul saut.",
        "answers": [
          "e6c7"
        ],
        "goal": "moves",
        "explanation": "Le roi en e8 et la tour en a8 sont tous les deux à un saut. Après la parade à l’échec, vérifie si tu peux prendre la tour."
      },
      {
        "fen": "7k/8/8/8/8/4n3/8/R3K3 b - - 0 1",
        "prompt": "Attaque le roi et la tour en un seul saut.",
        "answers": [
          "e3c2"
        ],
        "goal": "moves",
        "explanation": "Le roi en e1 et la tour en a1 sont tous les deux à un saut. Après la parade à l’échec, vérifie si tu peux prendre la tour."
      }
    ],
    "quiz": {
      "prompt": "Après une fourchette avec échec, que vérifier avant la prise ?",
      "choices": [
        "Si le cavalier peut revenir immédiatement à sa case de départ",
        "Si le roi adverse a perdu le droit de roquer",
        "Si la seconde cible reste prenable"
      ],
      "correct": 2,
      "explanation": "La réponse à l’échec peut aussi défendre la seconde cible. Regarde la nouvelle position avant de prendre la pièce que tu avais repérée."
    },
    "application": {
      "prompt": "Un cavalier en c7 donne échec au roi e8. Quelle autre case attaque-t-il ?",
      "choices": [
        "a7",
        "c8",
        "a8"
      ],
      "correct": 2,
      "explanation": "De c7 à a8, il y a deux colonnes et une rangée. La tour placée en a8 est donc aussi menacée."
    }
  },
  {
    "id": "fork-pion",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Fourchette de pion",
    "theory": "Un pion qui avance peut attaquer deux pièces adverses en diagonale. Le prix modeste du pion rend la menace sérieuse.",
    "method": "Repère deux cibles sur la même rangée avec une case entre elles. Cherche le point situé juste derrière cet intervalle, de ton côté.",
    "trap": "Un échec intermédiaire ou la capture du pion peut neutraliser les deux menaces.",
    "tasks": [
      {
        "fen": "7k/8/2r1n3/8/3P4/8/8/7K w - - 0 1",
        "prompt": "Avance ton pion pour attaquer la tour et le cavalier simultanément.",
        "answers": [
          "d4d5"
        ],
        "goal": "moves",
        "explanation": "Repère deux cibles sur la même rangée avec une case entre elles. Cherche le point situé juste derrière cet intervalle, de ton côté."
      },
      {
        "fen": "7k/8/8/3p4/8/2R1N3/8/7K b - - 0 1",
        "prompt": "Avance ton pion pour attaquer la tour et le cavalier simultanément.",
        "answers": [
          "d5d4"
        ],
        "goal": "moves",
        "explanation": "Repère deux cibles sur la même rangée avec une case entre elles. Cherche le point situé juste derrière cet intervalle, de ton côté."
      }
    ],
    "quiz": {
      "prompt": "Quand une poussée de pion devient-elle une fourchette ?",
      "choices": [
        "Quand elle ferme une colonne",
        "Quand elle attaque deux cibles en diagonale",
        "Quand elle avance de deux cases"
      ],
      "correct": 1,
      "explanation": "Un pion blanc qui arrive en d5 attaque c6 et e6. Si l’adversaire a une pièce sur chacune de ces cases, la poussée crée deux menaces."
    },
    "application": {
      "prompt": "Un pion blanc arrive en d5 et attaque deux pièces. Où sont-elles ?",
      "choices": [
        "c6 et e6",
        "c4 et e4",
        "c5 et e5"
      ],
      "correct": 0,
      "explanation": "Depuis d5, les deux diagonales de prise d’un pion blanc mènent à c6 et e6."
    }
  },
  {
    "id": "fork-fou",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Créer deux menaces avec un fou",
    "theory": "Un fou peut attaquer deux pièces dans des directions diagonales différentes depuis une case commune.",
    "method": "Vérifie que les deux cibles sont sur la couleur du fou. Trouve ensuite le croisement de leurs diagonales accessible à ta pièce.",
    "trap": "Une pièce qui s’échappe peut protéger la seconde cible. Recompte les défenseurs après la réponse.",
    "tasks": [
      {
        "fen": "7k/8/4n3/1r6/8/3B4/8/7K w - - 0 1",
        "prompt": "Place le fou sur la colonne c pour menacer les deux pièces adverses.",
        "answers": [
          "d3c4"
        ],
        "goal": "moves",
        "explanation": "Vérifie que les deux cibles sont sur la couleur du fou. Trouve ensuite le croisement de leurs diagonales accessible à ta pièce."
      },
      {
        "fen": "7k/8/3b4/8/1R6/4N3/8/7K b - - 0 1",
        "prompt": "Place le fou sur la colonne c pour menacer les deux pièces adverses.",
        "answers": [
          "d6c5"
        ],
        "goal": "moves",
        "explanation": "Vérifie que les deux cibles sont sur la couleur du fou. Trouve ensuite le croisement de leurs diagonales accessible à ta pièce."
      }
    ],
    "quiz": {
      "prompt": "Deux pièces occupent des cases de couleurs différentes. Un seul fou peut-il les attaquer directement ensemble ?",
      "choices": [
        "Oui, si aucune pièce ne bloque",
        "Non, il reste sur une seule couleur de cases",
        "Oui, si les deux pièces sont des tours"
      ],
      "correct": 1,
      "explanation": "Les deux diagonales d’un fou ne passent que par une seule couleur. Si les cibles sont sur des couleurs différentes, au moins une lui échappe."
    },
    "application": {
      "prompt": "Fou blanc en c4, tour noire en b5 et cavalier noir en e6. Quel écran protège le cavalier de ce fou ?",
      "choices": [
        "Une pièce en c5",
        "Une pièce en e5",
        "Une pièce en d5"
      ],
      "correct": 2,
      "explanation": "d5 est la seule case entre c4 et e6. L’attaque du fou sur b5 reste ouverte."
    }
  },
  {
    "id": "fork-tour",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Double attaque de tour",
    "theory": "La tour crée une double attaque en croisant une colonne et une rangée. Essaie les deux intersections possibles.",
    "method": "Note la colonne du fou et la rangée du cavalier. Depuis leur intersection, la tour regarde les deux pièces.",
    "trap": "Une tour vaut souvent plus qu’une pièce légère. Écarte les intersections où elle pourrait être prise.",
    "tasks": [
      {
        "fen": "7k/8/8/3b4/6n1/8/3R4/6K1 w - - 0 1",
        "prompt": "Attaque le fou et le cavalier depuis la colonne du fou.",
        "answers": [
          "d2d4"
        ],
        "goal": "moves",
        "explanation": "Note la colonne du fou et la rangée du cavalier. Depuis leur intersection, la tour regarde les deux pièces."
      },
      {
        "fen": "6k1/3r4/8/6N1/3B4/8/8/7K b - - 0 1",
        "prompt": "Attaque le fou et le cavalier depuis la colonne du fou.",
        "answers": [
          "d7d5"
        ],
        "goal": "moves",
        "explanation": "Note la colonne du fou et la rangée du cavalier. Depuis leur intersection, la tour regarde les deux pièces."
      }
    ],
    "quiz": {
      "prompt": "Deux cibles sont en c6 et g4. Parmi ces trois cases, laquelle permet à une tour de les attaquer si les lignes sont libres ?",
      "choices": [
        "c4",
        "e5",
        "g5"
      ],
      "correct": 0,
      "explanation": "Depuis c4, la tour regarde c6 sur sa colonne et g4 sur sa rangée. L’autre intersection possible sur un plateau dégagé serait g6."
    },
    "application": {
      "prompt": "Une tour vise un fou en d5 et un cavalier en g4. Quelle intersection est sur la colonne du fou ?",
      "choices": [
        "d4",
        "g5",
        "e4"
      ],
      "correct": 0,
      "explanation": "d4 conserve la colonne d et rejoint la rangée 4 du cavalier."
    }
  },
  {
    "id": "double-attaque",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "La double attaque de dame",
    "theory": "La dame peut combiner deux directions depuis une seule case. Cherche d’abord la position du roi, puis celle d’une tour exposée.",
    "method": "Remonte une diagonale depuis chaque cible. À leur intersection, la dame peut donner échec et attaquer la tour.",
    "trap": "Vérifie si l’adversaire peut interposer une pièce qui protège aussi la tour ou prendre ta dame.",
    "tasks": [
      {
        "fen": "r3k3/8/8/8/2Q5/8/8/7K w - - 0 1",
        "prompt": "Garde ta dame sur la colonne c. Depuis quelle case peut-elle donner échec et attaquer la tour sur une autre diagonale ?",
        "answers": [
          "c4c6"
        ],
        "goal": "moves",
        "explanation": "Remonte une diagonale depuis chaque cible. À leur intersection, la dame peut donner échec et attaquer la tour."
      },
      {
        "fen": "7k/8/8/2q5/8/8/8/R3K3 b - - 0 1",
        "prompt": "Garde ta dame sur la colonne c. Depuis quelle case peut-elle donner échec et attaquer la tour sur une autre diagonale ?",
        "answers": [
          "c5c3"
        ],
        "goal": "moves",
        "explanation": "La dame peut combiner deux directions depuis une seule case. Cherche d’abord la position du roi, puis celle d’une tour exposée."
      }
    ],
    "quiz": {
      "prompt": "Quel danger immédiat risque de faire échouer une double attaque de dame ?",
      "choices": [
        "La dame peut être prise sans compensation",
        "La dame change de couleur de case",
        "La dame quitte sa colonne initiale"
      ],
      "correct": 0,
      "explanation": "Une double menace disparaît si la dame qui la crée est capturée. Avant de jouer, vérifie les prises adverses sur sa case d’arrivée."
    },
    "application": {
      "prompt": "Une dame blanche arrive en c6. Quelles cibles peut-elle viser sur deux diagonales libres ?",
      "choices": [
        "a8 et f8",
        "a8 et e8",
        "b8 et e8"
      ],
      "correct": 1,
      "explanation": "De c6, deux pas en diagonale mènent à a8 dans un sens et à e8 dans l’autre."
    }
  },
  {
    "id": "fork-cavalier-b",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Fourchette royale et contre-jeu",
    "theory": "Une fourchette royale attaque le roi et la dame. L’échec limite les réponses, mais ne garantit pas la capture de la dame.",
    "method": "Imagine la défense la plus gênante. Une autre pièce peut-elle prendre le cavalier ou le roi peut-il se rapprocher de la dame ?",
    "trap": "Si la dame peut capturer le cavalier qui donne échec, vérifie le bilan avant de lancer la combinaison.",
    "tasks": [
      {
        "fen": "q3k3/8/4N3/8/8/8/8/6K1 w - - 0 1",
        "prompt": "Crée une fourchette de cavalier contre les deux cibles les plus précieuses.",
        "answers": [
          "e6c7"
        ],
        "goal": "moves",
        "explanation": "Imagine la défense la plus gênante. Une autre pièce peut-elle prendre le cavalier ou le roi peut-il se rapprocher de la dame ?"
      },
      {
        "fen": "6k1/8/8/8/8/4n3/8/Q3K3 b - - 0 1",
        "prompt": "Crée une fourchette de cavalier contre les deux cibles les plus précieuses.",
        "answers": [
          "e3c2"
        ],
        "goal": "moves",
        "explanation": "Imagine la défense la plus gênante. Une autre pièce peut-elle prendre le cavalier ou le roi peut-il se rapprocher de la dame ?"
      }
    ],
    "quiz": {
      "prompt": "Que vérifier après le déplacement du roi attaqué par le cavalier ?",
      "choices": [
        "La valeur du cavalier avant le début de la partie",
        "Seulement la distance entre les deux rois",
        "La légalité de la prise de dame et la réponse adverse"
      ],
      "correct": 2,
      "explanation": "Le roi peut se rapprocher de la dame ou libérer un défenseur. Recalcule la prise et la reprise avant d’encaisser le gain."
    },
    "application": {
      "prompt": "Un cavalier donne échec et attaque une dame. Quelle défense annule directement le plan si elle est légale ?",
      "choices": [
        "Éloigner la dame sans parer l’échec",
        "Capturer le cavalier avec une autre pièce",
        "Placer un pion entre le cavalier et le roi"
      ],
      "correct": 1,
      "explanation": "La disparition du cavalier supprime les deux attaques. Aucun écran ne bloque un saut."
    }
  },
  {
    "id": "clouage",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Le clouage absolu",
    "theory": "Une pièce est clouée au roi si son départ découvre un échec contre son propre camp.",
    "method": "Trace une ligne entre ton fou et le roi adverse. Il faut que le cavalier soit le seul obstacle sur cette diagonale.",
    "trap": "Une tour clouée peut parfois glisser sur la ligne. Un cavalier ne peut pas rester sur cette ligne en sautant.",
    "tasks": [
      {
        "fen": "4k3/8/2n5/8/8/8/4B3/7K w - - 0 1",
        "prompt": "Immobilise le cavalier en l’alignant avec le roi adverse.",
        "answers": [
          "e2b5"
        ],
        "goal": "moves",
        "explanation": "Si le cavalier saute, le fou attaque le roi sur la diagonale. Aucun saut du cavalier ne peut le maintenir sur cette ligne."
      },
      {
        "fen": "7k/4b3/8/8/8/2N5/8/4K3 b - - 0 1",
        "prompt": "Immobilise le cavalier en l’alignant avec le roi adverse.",
        "answers": [
          "e7b4"
        ],
        "goal": "moves",
        "explanation": "Si le cavalier saute, le fou attaque le roi sur la diagonale. Aucun saut du cavalier ne peut le maintenir sur cette ligne."
      }
    ],
    "quiz": {
      "prompt": "Une tour clouée à son roi peut-elle parfois avancer le long du clouage ?",
      "choices": [
        "Non, une pièce clouée doit toujours rester immobile",
        "Oui, si elle maintient la protection du roi",
        "Oui, même si son roi se retrouve en échec"
      ],
      "correct": 1,
      "explanation": "Une tour placée entre son roi et une tour adverse sur une colonne peut coulisser le long de cette colonne. Si elle reste entre son roi et la tour ennemie, le roi reste à l’abri."
    },
    "application": {
      "prompt": "Un cavalier seul masque un échec diagonal contre son roi. Peut-il sauter pour prendre ta dame ailleurs ?",
      "choices": [
        "Non, son roi serait exposé",
        "Oui, si la dame est sans défense",
        "Oui, si ce saut donne échec"
      ],
      "correct": 0,
      "explanation": "Une prise, même avec échec, est illégale si elle laisse son propre roi attaqué."
    }
  },
  {
    "id": "clouage-tour",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Clouer sur une colonne",
    "theory": "Sur une colonne, une tour peut immobiliser le seul cavalier placé devant le roi adverse.",
    "method": "Aligne la tour avec le roi. Pour gagner le cavalier, ajoute un défenseur à la case de capture ou éloigne son roi.",
    "trap": "Le roi peut défendre la pièce clouée. Une tour échangée contre un cavalier seul coûte généralement du matériel.",
    "tasks": [
      {
        "fen": "4k3/4n3/8/8/8/8/8/R6K w - - 0 1",
        "prompt": "Cloue le cavalier au roi avec ta tour, sans le capturer.",
        "answers": [
          "a1e1"
        ],
        "goal": "moves",
        "explanation": "Aligne la tour avec le roi. Pour gagner le cavalier, ajoute un défenseur à la case de capture ou éloigne son roi."
      },
      {
        "fen": "r6k/8/8/8/8/8/4N3/4K3 b - - 0 1",
        "prompt": "Cloue le cavalier au roi avec ta tour, sans le capturer.",
        "answers": [
          "a8e8"
        ],
        "goal": "moves",
        "explanation": "Aligne la tour avec le roi. Pour gagner le cavalier, ajoute un défenseur à la case de capture ou éloigne son roi."
      }
    ],
    "quiz": {
      "prompt": "Quel alignement immobilise un cavalier adverse par clouage absolu ?",
      "choices": [
        "Ta tour, son roi puis son cavalier",
        "Ta tour, son cavalier puis son roi",
        "Ta tour, son cavalier puis sa dame"
      ],
      "correct": 1,
      "explanation": "Le cavalier est le seul obstacle entre ta tour et le roi adverse. Comme aucun saut ne le maintient sur cette ligne, le déplacer exposerait son roi."
    },
    "application": {
      "prompt": "Le roi e8 défend un cavalier cloué en e7. Que risque une tour blanche qui prend en e7 sans soutien ?",
      "choices": [
        "Le cavalier peut fuir après la capture",
        "Le roi peut reprendre si e7 est sûre",
        "Le clouage interdit toute reprise"
      ],
      "correct": 1,
      "explanation": "Le clouage limitait le cavalier. Après sa disparition, le roi retrouve la possibilité de capturer la tour si sa case est sûre."
    }
  },
  {
    "id": "clouage-relatif",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Clouage relatif",
    "theory": "Dans un clouage relatif, la pièce placée derrière a de la valeur mais ce n’est pas le roi. La pièce de devant garde le droit de bouger.",
    "method": "Trace la diagonale qui va du fou à la dame en passant par le cavalier. Imagine le départ du cavalier et la prise qui suivrait.",
    "trap": "Le cavalier peut parfois s’échapper avec échec ou créer une menace plus forte que la perte de la dame.",
    "tasks": [
      {
        "fen": "7k/8/q7/1n6/8/8/4B3/7K w - - 0 1",
        "prompt": "Aligne ton fou avec le cavalier placé devant la dame.",
        "answers": [
          "e2c4"
        ],
        "goal": "moves",
        "explanation": "Trace la diagonale qui va du fou à la dame en passant par le cavalier. Imagine le départ du cavalier et la prise qui suivrait."
      },
      {
        "fen": "7k/4b3/8/8/1N6/Q7/8/7K b - - 0 1",
        "prompt": "Aligne ton fou avec le cavalier placé devant la dame.",
        "answers": [
          "e7c5"
        ],
        "goal": "moves",
        "explanation": "Trace la diagonale qui va du fou à la dame en passant par le cavalier. Imagine le départ du cavalier et la prise qui suivrait."
      }
    ],
    "quiz": {
      "prompt": "Le déplacement d’une pièce relativement clouée est-il parfois bon ?",
      "choices": [
        "Oui, sans calcul nécessaire",
        "Oui, si une tactique compense la cible menacée",
        "Non, il est illégal"
      ],
      "correct": 1,
      "explanation": "Devant une dame, une pièce reste libre de bouger si son roi est sauf. Un échec décisif peut justifier de laisser la dame en prise."
    },
    "application": {
      "prompt": "Un cavalier cloué à sa dame peut donner un échec légal. Que faut-il calculer ?",
      "choices": [
        "La réponse à l’échec avant de prendre la dame",
        "La prise immédiate de la dame dans tous les cas",
        "L’interdiction automatique du saut"
      ],
      "correct": 0,
      "explanation": "Le cavalier peut quitter l’alignement. Si tu es en échec, ta réponse doit d’abord protéger ton roi."
    }
  },
  {
    "id": "enfilade",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "L’enfilade",
    "theory": "Dans une enfilade, la cible de devant doit s’écarter et laisse apparaître une seconde cible sur la même ligne.",
    "method": "Repère le roi devant sa dame. Si ta tour donne échec sur leur colonne, regarde ce qui se passe une fois le roi déplacé.",
    "trap": "La dame peut rester défendue après la fuite du roi. Compare la valeur des pièces échangées.",
    "tasks": [
      {
        "fen": "4q3/4k3/8/8/8/8/8/R6K w - - 0 1",
        "prompt": "Donne échec en plaçant la tour dans l’alignement du roi et de la dame.",
        "answers": [
          "a1e1"
        ],
        "goal": "moves",
        "explanation": "Repère le roi devant sa dame. Si ta tour donne échec sur leur colonne, regarde ce qui se passe une fois le roi déplacé."
      },
      {
        "fen": "r6k/8/8/8/8/8/4K3/4Q3 b - - 0 1",
        "prompt": "Donne échec en plaçant la tour dans l’alignement du roi et de la dame.",
        "answers": [
          "a8e8"
        ],
        "goal": "moves",
        "explanation": "Repère le roi devant sa dame. Si ta tour donne échec sur leur colonne, regarde ce qui se passe une fois le roi déplacé."
      }
    ],
    "quiz": {
      "prompt": "Dans une enfilade qui donne échec, quelle cible se trouve au premier plan ?",
      "choices": [
        "La pièce que le roi masque",
        "Une pièce qui protège son roi en faisant écran",
        "Le roi"
      ],
      "correct": 2,
      "explanation": "Le roi, attaqué en premier, doit sortir de l’échec. Si sa fuite libère la ligne, la pièce placée derrière lui devient accessible."
    },
    "application": {
      "prompt": "Ta tour donne échec au roi placé devant sa dame. Il se décale. Quelle vérification vient ensuite ?",
      "choices": [
        "Le roi peut-il encore roquer ?",
        "La tour doit-elle revenir à son point de départ ?",
        "La tour peut-elle prendre la dame sans subir un mat en retour ?"
      ],
      "correct": 2,
      "explanation": "Le gain de dame n’a de valeur que si ton roi survit à la réponse adverse."
    }
  },
  {
    "id": "decouverte",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Découvrir un échec de tour",
    "theory": "Lors d’un échec à la découverte, une pièce dégage la ligne d’une autre, qui attaque alors le roi.",
    "method": "Cherche d’abord la tour et le roi sur la même colonne. En déplaçant le fou intercalé, tu peux donner échec et créer une autre menace.",
    "trap": "Sur certaines cases, le fou qui bouge peut aussi donner échec. Dans ce cas, il s’agit d’un double échec.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/4B3/8/8/4R2K w - - 0 1",
        "prompt": "Avance le fou d’une case en diagonale pour dévoiler l’échec de la tour.",
        "answers": [
          "e4d5",
          "e4f5"
        ],
        "goal": "moves",
        "explanation": "Cherche d’abord la tour et le roi sur la même colonne. En déplaçant le fou intercalé, tu peux donner échec et créer une autre menace."
      },
      {
        "fen": "4r2k/8/8/4b3/8/8/8/4K3 b - - 0 1",
        "prompt": "Avance le fou d’une case en diagonale pour dévoiler l’échec de la tour.",
        "answers": [
          "e5d4",
          "e5f4"
        ],
        "goal": "moves",
        "explanation": "Lors d’un échec à la découverte, une pièce dégage la ligne d’une autre, qui attaque alors le roi."
      }
    ],
    "quiz": {
      "prompt": "Dans un échec à la découverte, qui donne l’échec ?",
      "choices": [
        "Le roi allié",
        "La pièce dont on a dégagé la ligne",
        "Toujours la pièce déplacée"
      ],
      "correct": 1,
      "explanation": "La pièce qui se déplace libère le trajet de celle restée derrière. Regarde la ligne qui vient de s’ouvrir vers le roi."
    },
    "application": {
      "prompt": "Un fou quitte la colonne e et seule la tour e1 attaque alors le roi e8. Qui donne l’échec ?",
      "choices": [
        "La tour",
        "Le fou",
        "Les deux pièces"
      ],
      "correct": 0,
      "explanation": "La tour voit désormais le roi sur la colonne libérée. Le départ du fou déclenche l’attaque."
    }
  },
  {
    "id": "attaque-decouverte",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Libérer une ligne d’attaque",
    "theory": "Une attaque à la découverte libère une pièce jusque-là cachée. La pièce qui se déplace peut créer une deuxième menace.",
    "method": "Repère la dame adverse et la tour sur la même colonne. Déplace le fou intercalé vers une case sûre, puis regarde les réponses de la dame.",
    "trap": "Si le roi adverse reste hors d’échec, l’adversaire est libre de sauver sa dame ou de contre-attaquer.",
    "tasks": [
      {
        "fen": "4q2k/8/8/8/4B3/8/8/4R2K w - - 0 1",
        "prompt": "Recule ton fou de deux rangées vers la colonne c pour découvrir l’attaque sur la dame.",
        "answers": [
          "e4c2"
        ],
        "goal": "moves",
        "explanation": "Repère la dame adverse et la tour sur la même colonne. Déplace le fou intercalé vers une case sûre, puis regarde les réponses de la dame."
      },
      {
        "fen": "4r2k/8/8/4b3/8/8/8/4Q2K b - - 0 1",
        "prompt": "Recule ton fou de deux rangées vers la colonne c pour découvrir l’attaque sur la dame.",
        "answers": [
          "e5c7"
        ],
        "goal": "moves",
        "explanation": "Repère la dame adverse et la tour sur la même colonne. Déplace le fou intercalé vers une case sûre, puis regarde les réponses de la dame."
      }
    ],
    "quiz": {
      "prompt": "Une attaque à la découverte doit-elle donner échec ?",
      "choices": [
        "Non, elle peut viser une autre pièce",
        "Oui, sauf en finale",
        "Oui toujours"
      ],
      "correct": 0,
      "explanation": "Une tour derrière un fou peut viser une dame après le départ de ce fou. Le même mécanisme fonctionne contre toute cible située sur la ligne."
    },
    "application": {
      "prompt": "Un fou quitte la colonne e et découvre une tour qui vise la dame ennemie. Le roi reste en sécurité. Que peut faire l’adversaire ?",
      "choices": [
        "Déplacer uniquement le roi",
        "Déplacer la dame pour la sauver",
        "Laisser obligatoirement la dame sur place"
      ],
      "correct": 1,
      "explanation": "La menace porte sur la dame. Sans échec, toutes les réponses légales restent disponibles."
    }
  },
  {
    "id": "double-echecs",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Créer un double échec",
    "theory": "Un double échec attaque le roi avec deux pièces en même temps. Le roi doit se déplacer, éventuellement pour capturer un attaquant.",
    "method": "Cherche une pièce qui peut quitter la ligne d’une tour et donner elle-même échec sur sa case d’arrivée.",
    "trap": "Les deux attaques doivent exister après le coup. Vérifie les deux trajets jusqu’au roi.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/8/8/4B3/4R2K w - - 0 1",
        "prompt": "Fais donner échec à ton fou et à ta tour en un seul coup en envoyant le fou sur la colonne b.",
        "answers": [
          "e2b5"
        ],
        "goal": "moves",
        "explanation": "Cherche une pièce qui peut quitter la ligne d’une tour et donner elle-même échec sur sa case d’arrivée."
      },
      {
        "fen": "4r2k/4b3/8/8/8/8/8/4K3 b - - 0 1",
        "prompt": "Fais donner échec à ton fou et à ta tour en un seul coup en envoyant le fou sur la colonne b.",
        "answers": [
          "e7b4"
        ],
        "goal": "moves",
        "explanation": "Cherche une pièce qui peut quitter la ligne d’une tour et donner elle-même échec sur sa case d’arrivée."
      }
    ],
    "quiz": {
      "prompt": "Combien de pièces attaquent le roi dans un double échec ?",
      "choices": [
        "Trois obligatoirement",
        "Une",
        "Deux"
      ],
      "correct": 2,
      "explanation": "Une pièce se déplace en donnant échec et libère en même temps une autre attaque sur le roi. Il faut déplacer le roi pour échapper aux deux."
    },
    "application": {
      "prompt": "Le roi reçoit un double échec. Quelle famille de coups peut le sauver ?",
      "choices": [
        "Une interposition avec la dame",
        "Une prise par un pion",
        "Un mouvement légal du roi"
      ],
      "correct": 2,
      "explanation": "Un mouvement du roi peut échapper aux deux attaques. Bloquer une seule ligne laisse l’autre échec actif."
    }
  },
  {
    "id": "couloir",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Le mat du couloir",
    "theory": "Le mat du couloir exploite un roi bloqué sur sa dernière rangée, souvent par ses propres pions.",
    "method": "Repère les issues derrière le bouclier de pions. Fais entrer la tour sur la rangée du roi puis cherche une prise ou une interposition.",
    "trap": "Une case de fuite libre n’est utile que si aucune pièce ennemie ne la contrôle.",
    "tasks": [
      {
        "fen": "6k1/5ppp/8/8/8/8/8/R6K w - - 0 1",
        "prompt": "Exploite les pions qui enferment le roi pour mater avec ta tour.",
        "answers": [
          "a1a8"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      },
      {
        "fen": "r6k/8/8/8/8/8/5PPP/6K1 b - - 0 1",
        "prompt": "Exploite les pions qui enferment le roi pour mater avec ta tour.",
        "answers": [
          "a8a1"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      }
    ],
    "quiz": {
      "prompt": "Qu’est-ce qui enferme typiquement le roi dans le mat du couloir ?",
      "choices": [
        "Une tour adverse derrière ses pions",
        "Ses propres pions sur la rangée devant lui",
        "Un cavalier allié au centre"
      ],
      "correct": 1,
      "explanation": "Des pions alliés devant le roi lui barrent la sortie. Une tour ou une dame qui attaque sur sa rangée peut alors l’y enfermer."
    },
    "application": {
      "prompt": "Le roi noir est en g8 derrière f7, g7 et h7. Si h7 est libre et sûre après l’échec, que se passe-t-il ?",
      "choices": [
        "C’est un mat du couloir",
        "C’est un pat",
        "Le roi peut fuir en h7"
      ],
      "correct": 2,
      "explanation": "Une fuite légale suffit à empêcher le mat. Le roi doit quitter la rangée attaquée."
    }
  },
  {
    "id": "mat-tour-ligne",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Vérifier la défense de la dernière rangée",
    "theory": "La dernière rangée est fragile lorsque le roi a peu de sorties et que ses défenseurs sont occupés ailleurs.",
    "method": "Repère les pièces qui peuvent bloquer ou capturer la tour. Si l’une d’elles disparaît, vérifie à nouveau la possibilité de mat.",
    "trap": "Un défenseur éloigné peut revenir sur la rangée arrière. Parcours-la entièrement avant de conclure.",
    "tasks": [
      {
        "fen": "6k1/5ppp/8/8/8/8/8/2R4K w - - 0 1",
        "prompt": "Mate sur la rangée arrière avec ta tour en vérifiant les interpositions.",
        "answers": [
          "c1c8"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      },
      {
        "fen": "2r4k/8/8/8/8/8/5PPP/6K1 b - - 0 1",
        "prompt": "Mate sur la rangée arrière avec ta tour en vérifiant les interpositions.",
        "answers": [
          "c8c1"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      }
    ],
    "quiz": {
      "prompt": "Qu’est-ce qu’une case de fuite ?",
      "choices": [
        "Une case non attaquée où le roi peut se déplacer légalement",
        "Une case vide quelconque",
        "Une case occupée par une pièce alliée"
      ],
      "correct": 0,
      "explanation": "Une case vide peut encore être attaquée. Imagine le roi sur la case envisagée et vérifie que l’adversaire ne l’y atteint pas."
    },
    "application": {
      "prompt": "Une tour blanche en a8 donne échec au roi g8. Un défenseur peut se placer légalement en e8. Est-ce mat ?",
      "choices": [
        "Oui, le roi est au bord",
        "Oui, seule une capture peut parer l’échec",
        "Non, e8 coupe la ligne"
      ],
      "correct": 2,
      "explanation": "e8 se trouve entre a8 et g8. L’interposition donne une réponse légale."
    }
  },
  {
    "id": "mat-tour-protegee",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Mat de tour à distance",
    "theory": "La tour peut mater de loin quand son roi retire toutes les sorties latérales du roi ennemi.",
    "method": "Regarde les cases que ton roi contrôle déjà. Donne échec sur la ligne de bord en restant hors de portée du roi adverse.",
    "trap": "Si la tour se place trop près, elle risque d’être capturée. Cherche une case éloignée sur la même ligne.",
    "tasks": [
      {
        "fen": "7k/5K2/8/8/8/8/8/R7 w - - 0 1",
        "prompt": "Donne mat en un avec la tour à distance.",
        "answers": [
          "a1h1"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      },
      {
        "fen": "r7/8/8/8/8/8/5k2/7K b - - 0 1",
        "prompt": "Donne mat en un avec la tour à distance.",
        "answers": [
          "a8h8"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      }
    ],
    "quiz": {
      "prompt": "Quel rôle joue le roi allié dans ce mat à distance ?",
      "choices": [
        "Il contrôle les cases de fuite",
        "Il donne lui-même échec au roi adverse",
        "Il doit toujours protéger directement sa tour"
      ],
      "correct": 0,
      "explanation": "La tour donne échec de loin. Ton roi contrôle les cases qui permettraient au roi adverse de quitter la rangée ou la colonne attaquée."
    },
    "application": {
      "prompt": "Roi noir en h8 et roi blanc en f7. Quelle colonne doit contrôler la tour blanche pour mater de loin ?",
      "choices": [
        "La colonne g",
        "La colonne f",
        "La colonne h"
      ],
      "correct": 2,
      "explanation": "Le roi blanc tient g8 et g7. La tour sur la colonne h donne échec et retire h7."
    }
  },
  {
    "id": "mat-escaliers",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Mat en escalier",
    "theory": "Deux tours peuvent repousser le roi vers le bord en alternant leurs rôles. L’une coupe la fuite, l’autre donne échec.",
    "method": "Conserve la barrière sur l’avant-dernière rangée. Déplace la seconde tour sur la rangée du roi adverse.",
    "trap": "Si le roi menace une tour, déplace-la à distance sur la même ligne avant de reprendre l’escalier.",
    "tasks": [
      {
        "fen": "7k/R7/8/8/8/8/8/1R5K w - - 0 1",
        "prompt": "Utilise la tour encore en retrait pour mater sans lever la barrière de l’autre.",
        "answers": [
          "b1b8"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      },
      {
        "fen": "1r5k/8/8/8/8/8/r7/7K b - - 0 1",
        "prompt": "Utilise la tour encore en retrait pour mater sans lever la barrière de l’autre.",
        "answers": [
          "b8b1"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      }
    ],
    "quiz": {
      "prompt": "Comment les tours se répartissent-elles les rôles dans l’escalier ?",
      "choices": [
        "Les deux restent alignées sur la même colonne",
        "Une doit toujours rester sur sa rangée de départ",
        "Une coupe les fuites, l’autre donne échec"
      ],
      "correct": 2,
      "explanation": "La première tour empêche le roi de revenir vers le centre. La seconde donne échec sur la ligne voisine, puis les rôles peuvent s’inverser."
    },
    "application": {
      "prompt": "Une tour blanche en a7 contrôle la septième rangée. Le roi noir est en h8. Quel coup de la tour b1 donne mat si le trajet est libre et les rois éloignés de la tour ?",
      "choices": [
        "Tour en b6",
        "Tour en b8",
        "Tour en b7"
      ],
      "correct": 1,
      "explanation": "La tour a7 retire les fuites en g7 et h7. En b8, l’autre tour contrôle g8 et attaque h8."
    }
  },
  {
    "id": "mat-dame-face",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Mater avec la dame protégée par le roi",
    "theory": "Pour mater au contact, la dame ferme les voies de fuite tandis que son roi empêche sa capture.",
    "method": "Cherche une case voisine du roi adverse défendue par ton roi. Vérifie que la dame y contrôle toutes les sorties restantes.",
    "trap": "Une dame proche et sans soutien peut être prise. Une dame trop éloignée peut laisser une fuite.",
    "tasks": [
      {
        "fen": "7k/4Q3/6K1/8/8/8/8/8 w - - 0 1",
        "prompt": "Donne mat avec la dame. Toutes les solutions qui matent sont acceptées.",
        "answers": [
          "e7g7"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      },
      {
        "fen": "8/8/8/8/8/6k1/4q3/7K b - - 0 1",
        "prompt": "Donne mat avec la dame. Toutes les solutions qui matent sont acceptées.",
        "answers": [
          "e2g2"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      }
    ],
    "quiz": {
      "prompt": "Pourquoi placer le roi à proximité de la dame lors du mat au contact ?",
      "choices": [
        "Pour attaquer directement le roi ennemi avec son roi",
        "Pour protéger la dame et limiter les fuites",
        "Pour empêcher la dame de donner échec trop tôt"
      ],
      "correct": 1,
      "explanation": "Placée à côté du roi adverse, la dame risque d’être prise. Ton roi peut la défendre et fermer en même temps des cases de fuite."
    },
    "application": {
      "prompt": "Roi blanc en g6, roi noir en h8 et dame blanche en g7. Pourquoi le roi noir ne peut-il pas prendre la dame ?",
      "choices": [
        "Le roi blanc protège g7",
        "Un roi ne peut prendre une dame",
        "La dame se protège elle-même"
      ],
      "correct": 0,
      "explanation": "Le roi blanc en g6 contrôle g7. Les deux rois ne pourraient pas s’y retrouver côte à côte."
    }
  },
  {
    "id": "mat-promotion",
    "level": 2,
    "category": "tactics",
    "phase": "end",
    "title": "Promotion avec mat",
    "theory": "La pièce promue agit dès son apparition. Si le roi adverse est déjà enfermé, la promotion peut terminer la partie.",
    "method": "Teste une promotion en dame puis en tour. Compare les cases de fuite et regarde si les diagonales supplémentaires sont nécessaires.",
    "trap": "Une promotion qui donne échec ne fait mat que si le roi ne peut ni fuir ni éliminer l’attaque.",
    "tasks": [
      {
        "fen": "7k/5P2/6K1/8/8/8/8/8 w - - 0 1",
        "prompt": "Choisis une promotion qui donne immédiatement mat. Plusieurs choix peuvent convenir.",
        "answers": [
          "f7f8q",
          "f7f8r"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      },
      {
        "fen": "8/8/8/8/8/6k1/5p2/7K b - - 0 1",
        "prompt": "Choisis une promotion qui donne immédiatement mat. Plusieurs choix peuvent convenir.",
        "answers": [
          "f2f1q",
          "f2f1r"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      }
    ],
    "quiz": {
      "prompt": "Que peut faire le roi allié lors d’une promotion avec mat ?",
      "choices": [
        "Bloquer son propre pion sur la case de promotion",
        "Contrôler les cases de fuite",
        "Obliger à choisir une dame plutôt qu’une tour"
      ],
      "correct": 1,
      "explanation": "Une tour ou une dame nouvellement créée peut donner échec sur la dernière rangée. Ton roi doit alors empêcher le roi adverse de s’en éloigner."
    },
    "application": {
      "prompt": "Le roi noir h8 ne peut pas descendre et la rangée est libre. Un pion blanc arrive en f8. Quelles promotions attaquent h8 ?",
      "choices": [
        "Fou et cavalier",
        "Dame et fou",
        "Dame et tour"
      ],
      "correct": 2,
      "explanation": "f8 et h8 partagent une rangée. Seules la tour et la dame agissent sur cette ligne."
    }
  },
  {
    "id": "developper-fou",
    "level": 2,
    "category": "open",
    "phase": "op",
    "title": "Développer le fou",
    "theory": "Un fou développé peut exercer une pression durable sans devoir capturer. Sa meilleure diagonale dépend de la structure centrale.",
    "method": "Depuis c4, le fou blanc vise f7 via d5 et e6. Sa sortie libère aussi la case f1 pour le petit roque.",
    "trap": "Le roi défend généralement f7 au début. Compte les attaquants avant tout sacrifice.",
    "tasks": [
      {
        "fen": "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
        "prompt": "Développe le fou du roi pour viser le pion de la colonne f à côté du roi adverse.",
        "answers": [
          "f1c4"
        ],
        "goal": "moves",
        "explanation": "Depuis c4, le fou blanc vise f7 via d5 et e6. Sa sortie libère aussi la case f1 pour le petit roque."
      },
      {
        "fen": "rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2",
        "prompt": "Développe le fou du roi pour viser le pion de la colonne f à côté du roi adverse.",
        "answers": [
          "f8c5"
        ],
        "goal": "moves",
        "explanation": "Le fou c5 vise f2 par d4 et e3. Il a dégagé f8. Avant de roquer, il reste à développer le cavalier g8 et à vérifier le trajet du roi."
      }
    ],
    "quiz": {
      "prompt": "Quel pion quitte sa case au départ pour ouvrir le trajet de f1 vers c4 ?",
      "choices": [
        "Le pion d",
        "Le pion e",
        "Le pion g"
      ],
      "correct": 1,
      "explanation": "Pour aller de f1 à c4, le fou doit traverser e2 puis d3. Au départ, c’est le pion e2 qui ferme le passage."
    },
    "application": {
      "prompt": "Un fou blanc est en c4. Quelle poussée noire peut couper sa diagonale vers f7 et l’attaquer ?",
      "choices": [
        "Le pion en d5",
        "Le pion en a6",
        "Le pion en h6"
      ],
      "correct": 0,
      "explanation": "Le pion d5 occupe la diagonale c4–d5–e6–f7 et attaque le fou c4."
    }
  },
  {
    "id": "open-cavalier-proteger",
    "level": 2,
    "category": "open",
    "phase": "op",
    "title": "Développer une pièce en défendant",
    "theory": "Un coup de développement peut défendre un pion attaqué et préparer une poussée. Cherche une pièce encore sur sa case de départ.",
    "method": "Après e4 et la sortie du cavalier noir en f6, le pion e4 est attaqué. Depuis c3, le cavalier blanc protège e4 et contrôle d5.",
    "trap": "La case c3 sera occupée. Vérifie si ton plan nécessite d’abord de pousser le pion c.",
    "tasks": [
      {
        "fen": "rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2",
        "prompt": "Développe le cavalier de la dame en protégeant le pion central attaqué.",
        "answers": [
          "b1c3"
        ],
        "goal": "moves",
        "explanation": "Après e4 et la sortie du cavalier noir en f6, le pion e4 est attaqué. Depuis c3, le cavalier blanc protège e4 et contrôle d5."
      },
      {
        "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
        "prompt": "Développe le cavalier de la dame en protégeant le pion central attaqué.",
        "answers": [
          "b8c6"
        ],
        "goal": "moves",
        "explanation": "Le cavalier en c6 protège e5 et contrôle d4."
      }
    ],
    "quiz": {
      "prompt": "Pourquoi défendre un pion en développant un cavalier ?",
      "choices": [
        "Le pion devient impossible à capturer",
        "Le cavalier ne pourra plus être chassé",
        "Un seul coup réalise deux objectifs"
      ],
      "correct": 2,
      "explanation": "Quand le cavalier arrive en c3, il défend e4 et quitte sa case initiale. Tu renforces le centre en développant une pièce."
    },
    "application": {
      "prompt": "Un pion blanc en e4 est attaqué. Quel cavalier le défend directement ?",
      "choices": [
        "Un cavalier en f3",
        "Un cavalier en d2",
        "Un cavalier en c3"
      ],
      "correct": 2,
      "explanation": "c3 et e4 sont séparées de deux colonnes et d’une rangée. Le cavalier f3, lui, attaque e5."
    }
  },
  {
    "id": "open-tension-d4",
    "level": 2,
    "category": "open",
    "phase": "op",
    "title": "Choisir un échange central",
    "theory": "La tension centrale existe quand les pions peuvent se prendre et que chaque camp choisit le moment de l’échange.",
    "method": "Compare la position après la prise à celle où tu développes une pièce. Identifie la colonne libérée et le pion qui pourra reprendre.",
    "trap": "Résoudre trop vite la tension peut faciliter la sortie d’une pièce adverse. Calcule aussi la meilleure reprise ennemie.",
    "tasks": [
      {
        "fen": "rnbqkb1r/pppp1ppp/5n2/4p3/2PP4/8/PP2PPPP/RNBQKBNR w KQkq e6 0 3",
        "prompt": "Résous la tension en capturant avec ton pion de la colonne d.",
        "answers": [
          "d4e5"
        ],
        "goal": "moves",
        "explanation": "Compare la position après la prise à celle où tu développes une pièce. Identifie la colonne libérée et le pion qui pourra reprendre."
      },
      {
        "fen": "rnbqkbnr/ppp1pppp/8/3p4/3PP3/8/PPP2PPP/RNBQKBNR b KQkq e3 0 2",
        "prompt": "Résous la tension en capturant avec ton pion de la colonne d.",
        "answers": [
          "d5e4"
        ],
        "goal": "moves",
        "explanation": "La tension centrale existe quand les pions peuvent se prendre et que chaque camp choisit le moment de l’échange."
      }
    ],
    "quiz": {
      "prompt": "Que signifie maintenir la tension entre deux pions qui se menacent ?",
      "choices": [
        "Laisser le choix de l’échange ouvert",
        "Échanger les deux pions immédiatement",
        "Avancer pour que la prise devienne impossible"
      ],
      "correct": 0,
      "explanation": "Des pions qui se menacent obligent les deux camps à tenir compte des captures possibles. Attendre peut permettre de mieux préparer une reprise."
    },
    "application": {
      "prompt": "Un pion blanc est en d4 face à un pion noir en e5. Si les Blancs prennent en e5, quel changement est certain ?",
      "choices": [
        "Le pion blanc quitte la colonne d",
        "La colonne d est entièrement ouverte",
        "Les Blancs gagnent forcément un pion"
      ],
      "correct": 0,
      "explanation": "Le pion blanc se déplace en e5. La présence d’autres pions et la reprise éventuelle restent à vérifier."
    }
  },
  {
    "id": "recapture",
    "level": 2,
    "category": "tactics",
    "phase": "mid",
    "title": "Reprendre au centre avec le pion c",
    "theory": "Une reprise au centre change les lignes ouvertes et la protection des pions. Examine ce que chaque pièce ferait depuis la case de reprise.",
    "method": "Suppose que le pion noir vient de prendre en d4. Ton pion c3 peut le remplacer et se rapprocher du centre.",
    "trap": "Avant de reprendre, cherche un échec intermédiaire et vérifie que la pièce qui reprend ne laisse rien sans défense.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/3p4/2P5/8/4K3 w - - 0 1",
        "prompt": "Le dernier coup a laissé un pion adverse au centre. Reprends-le avec ton pion.",
        "answers": [
          "c3d4"
        ],
        "goal": "moves",
        "explanation": "Suppose que le pion noir vient de prendre en d4. Ton pion c3 peut le remplacer et se rapprocher du centre."
      },
      {
        "fen": "4k3/8/2p5/3P4/8/8/8/4K3 b - - 0 1",
        "prompt": "Le dernier coup a laissé un pion adverse au centre. Reprends-le avec ton pion.",
        "answers": [
          "c6d5"
        ],
        "goal": "moves",
        "explanation": "Le pion noir de c6 reprend en d5 et occupe le centre."
      }
    ],
    "quiz": {
      "prompt": "Quand parle-t-on de reprise ?",
      "choices": [
        "Quand une pièce revient à sa case initiale",
        "Quand on capture la pièce qui vient de prendre",
        "Quand un pion bloque une colonne"
      ],
      "correct": 1,
      "explanation": "Après une prise, la pièce qui vient de capturer occupe une nouvelle case. Si tu la prends au coup suivant, tu effectues une reprise."
    },
    "application": {
      "prompt": "Après c3 et d4, les Noirs jouent exd4. Où se retrouve le pion c si les Blancs jouent cxd4 ?",
      "choices": [
        "Sur d5",
        "Sur d4",
        "Sur c4"
      ],
      "correct": 1,
      "explanation": "Le pion c3 capture en diagonale sur d4. La colonne c ne contient alors plus ce pion blanc."
    }
  },
  {
    "id": "open-italienne",
    "level": 2,
    "category": "open",
    "phase": "op",
    "title": "Consolider le centre italien",
    "theory": "Dans l’Italienne, le fou c4 vise f7 et le cavalier f3 attaque e5. Le pion c peut préparer la poussée d4.",
    "method": "Visualise la suite c3, d4 puis, en cas de prise adverse en d4, la reprise avec le pion c. Le centre se reconstitue.",
    "trap": "Les Noirs peuvent attaquer e4 ou donner échec après l’échange. Vérifie le coup adverse avant d’exécuter ton plan.",
    "tasks": [
      {
        "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
        "prompt": "Prépare la poussée du pion d en avançant le pion c d’une case.",
        "answers": [
          "c2c3"
        ],
        "goal": "moves",
        "explanation": "Visualise la suite c3, d4 puis, en cas de prise adverse en d4, la reprise avec le pion c. Le centre se reconstitue."
      },
      {
        "fen": "rnbqk2r/pppp1ppp/5n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R b KQkq - 0 4",
        "prompt": "Prépare la poussée du pion d en avançant le pion c d’une case.",
        "answers": [
          "c7c6"
        ],
        "goal": "moves",
        "explanation": "Depuis c6, le pion noir peut soutenir d5. En contrepartie, le cavalier b8 devra trouver une autre case tant que c6 est occupée."
      }
    ],
    "quiz": {
      "prompt": "Quelle poussée centrale le coup c3 prépare-t-il dans l’Italienne ?",
      "choices": [
        "f4",
        "d4",
        "e5"
      ],
      "correct": 1,
      "explanation": "Depuis c3, le pion blanc contrôle d4. Si les Noirs prennent le futur pion d4, le pion c3 pourra souvent le remplacer."
    },
    "application": {
      "prompt": "Après c3, d4 et la réponse noire exd4, quelle reprise réinstalle un pion blanc en d4 ?",
      "choices": [
        "cxd4",
        "Cxd4",
        "Dxd4"
      ],
      "correct": 0,
      "explanation": "La lettre minuscule c désigne le pion de la colonne c. C désigne un cavalier et D une dame."
    }
  },
  {
    "id": "open-londres",
    "level": 2,
    "category": "open",
    "phase": "op",
    "title": "Construire le système de Londres",
    "theory": "Dans le système de Londres, le fou de la dame sort souvent avant que les pions ne consolident le centre.",
    "method": "Une fois le fou en f4, le pion e3 soutient d4 et ouvre la diagonale du fou f1. Observe les deux effets du même coup.",
    "trap": "La sortie du fou c1 a laissé b2 moins protégé. Une attaque de dame sur ce pion peut changer l’ordre prévu.",
    "tasks": [
      {
        "fen": "rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq - 2 3",
        "prompt": "Consolide le pion d avec le pion e tout en ouvrant la diagonale de l’autre fou.",
        "answers": [
          "e2e3"
        ],
        "goal": "moves",
        "explanation": "Une fois le fou en f4, le pion e3 soutient d4 et ouvre la diagonale du fou f1. Observe les deux effets du même coup."
      },
      {
        "fen": "rn1qkbnr/ppp1pppp/8/3p1b2/2PP4/5N2/PP2PPPP/RNBQKB1R b KQkq c3 0 3",
        "prompt": "Consolide le pion d avec le pion e tout en ouvrant la diagonale de l’autre fou.",
        "answers": [
          "e7e6"
        ],
        "goal": "moves",
        "explanation": "Le fou de la dame est déjà développé en f5. Le pion e6 défend d5 et ouvre la diagonale du fou f8."
      }
    ],
    "quiz": {
      "prompt": "Quel fou blanc se développe souvent en f4 dans le Londres ?",
      "choices": [
        "Le fou parti de f1",
        "Le fou parti de c1",
        "Celui qui protège le petit roque en g2"
      ],
      "correct": 1,
      "explanation": "Depuis c1, le fou blanc emprunte les cases d2 et e3 pour arriver en f4. Le développer avant e3 permet de le garder à l’extérieur de la chaîne."
    },
    "application": {
      "prompt": "Après d4 et la sortie du fou en f4, quelle poussée soutient d4 et libère le fou f1 ?",
      "choices": [
        "c3",
        "e3",
        "g3"
      ],
      "correct": 1,
      "explanation": "c3 protège d4 sans ouvrir le chemin f1–e2. e3 accomplit les deux tâches."
    }
  },
  {
    "id": "chaine",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Construire une chaîne de pions",
    "theory": "Une chaîne est un ensemble de pions qui se défendent en diagonale. Le dernier pion à l’arrière forme la base.",
    "method": "Remonte d’une diagonale depuis le pion avancé vers ton camp. Place un pion sur cette case pour pouvoir reprendre en cas de capture.",
    "trap": "Faire avancer la base d’une case de trop place les deux pions côte à côte et rompt leur protection mutuelle.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/4P3/8/3P4/4K3 w - - 0 1",
        "prompt": "Avec le pion le plus en retrait, protège l’autre pion sans le dépasser.",
        "answers": [
          "d2d3"
        ],
        "goal": "moves",
        "explanation": "Remonte d’une diagonale depuis le pion avancé vers ton camp. Place un pion sur cette case pour pouvoir reprendre en cas de capture."
      },
      {
        "fen": "4k3/3p4/8/4p3/8/8/8/4K3 b - - 0 1",
        "prompt": "Avec le pion le plus en retrait, protège l’autre pion sans le dépasser.",
        "answers": [
          "d7d6"
        ],
        "goal": "moves",
        "explanation": "Une chaîne est un ensemble de pions qui se défendent en diagonale. Le dernier pion à l’arrière forme la base."
      }
    ],
    "quiz": {
      "prompt": "Quelle est la base de la chaîne blanche d3 et e4 ?",
      "choices": [
        "Le pion e4",
        "Le pion d3",
        "Les deux se défendent mutuellement"
      ],
      "correct": 1,
      "explanation": "Le pion blanc en d3 protège le pion e4. Celui d’e4 ne peut pas protéger son voisin en arrière, ce qui fait de d3 la base."
    },
    "application": {
      "prompt": "Les Blancs ont des pions en c3, d4 et e5. Quelle est la base de la chaîne ?",
      "choices": [
        "d4",
        "c3",
        "e5"
      ],
      "correct": 1,
      "explanation": "c3 soutient d4 et d4 soutient e5. Aucun des deux autres pions ne peut reprendre sur c3."
    }
  },
  {
    "id": "rupture",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Créer une rupture de pions",
    "theory": "Une rupture est une poussée de pion qui attaque une structure adverse afin de la modifier ou d’ouvrir une ligne.",
    "method": "Après la poussée, calcule trois scénarios. L’adversaire prend, avance ou attend. Repère la colonne qui s’ouvrira dans chaque cas.",
    "trap": "Un échange peut ouvrir une ligne vers ton propre roi. Vérifie quelles pièces profiteront du changement.",
    "tasks": [
      {
        "fen": "4k3/8/8/3p4/4P3/1PP5/8/4K3 w - - 0 1",
        "prompt": "Conteste le pion central avec le pion de la colonne c sans déplacer le pion e.",
        "answers": [
          "c3c4"
        ],
        "goal": "moves",
        "explanation": "Ton pion c attaque le pion adverse en d5. Le pion b défend la case de la poussée. Si l’adversaire prend, tu peux donc reprendre."
      },
      {
        "fen": "4k3/8/1pp5/4p3/3P4/8/8/4K3 b - - 0 1",
        "prompt": "Conteste le pion central avec le pion de la colonne c sans déplacer le pion e.",
        "answers": [
          "c6c5"
        ],
        "goal": "moves",
        "explanation": "Ton pion c attaque le pion adverse en d4. Le pion b défend la case de la poussée. Si l’adversaire prend, tu peux donc reprendre."
      }
    ],
    "quiz": {
      "prompt": "Que faut-il comparer au moment de proposer une rupture ?",
      "choices": [
        "Les captures, les poussées et le maintien de la tension",
        "Uniquement la prise adverse immédiate",
        "Seulement la possibilité d’un échange égal"
      ],
      "correct": 0,
      "explanation": "Une poussée de pion change les lignes disponibles. Avant de la jouer, imagine l’échange, l’avance du pion adverse et une réponse qui garde la tension."
    },
    "application": {
      "prompt": "Un pion blanc arrive en c4 face à un pion noir en d5. Que change dxc4 ?",
      "choices": [
        "Le pion blanc se retrouve en d5",
        "Les deux pions restent au centre",
        "Le pion noir quitte la colonne d"
      ],
      "correct": 2,
      "explanation": "Le pion noir se déplace en diagonale de d5 à c4. Il faut alors évaluer la reprise éventuelle."
    }
  },
  {
    "id": "strategy-attaque-base",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Attaquer la base d’une chaîne",
    "theory": "La base d’une chaîne soutient les autres pions sans être protégée par eux. Elle est souvent plus facile à attaquer que la tête.",
    "method": "Avec des pions noirs en d6 et e5, retrouve celui qui pourrait reprendre si tu prenais e5. C’est la première cible à étudier.",
    "trap": "Même sans soutien de pion, la base peut être défendue par le roi ou une pièce. Vérifie la reprise avant de capturer.",
    "tasks": [
      {
        "fen": "7k/8/3p4/4p3/8/8/8/R6K w - - 0 1",
        "prompt": "Attaque avec ta tour le pion qui défend l’autre pion adverse.",
        "answers": [
          "a1d1"
        ],
        "goal": "moves",
        "explanation": "Avec des pions noirs en d6 et e5, retrouve celui qui pourrait reprendre si tu prenais e5. C’est la première cible à étudier."
      },
      {
        "fen": "r6k/8/8/8/4P3/3P4/8/7K b - - 0 1",
        "prompt": "Attaque avec ta tour le pion qui défend l’autre pion adverse.",
        "answers": [
          "a8d8"
        ],
        "goal": "moves",
        "explanation": "La base d’une chaîne soutient les autres pions sans être protégée par eux. Elle est souvent plus facile à attaquer que la tête."
      }
    ],
    "quiz": {
      "prompt": "Dans une chaîne noire d6-e5, quel pion est à la base ?",
      "choices": [
        "e5",
        "d6",
        "e4"
      ],
      "correct": 1,
      "explanation": "Un pion noir en d6 attaque e5 et soutient le pion qui s’y trouve. Éliminer le pion d6 prive donc la tête de la chaîne d’un défenseur."
    },
    "application": {
      "prompt": "Les Noirs ont des pions en c7, d6 et e5. Sur quelle cible concentrer la pression pour attaquer la base ?",
      "choices": [
        "e5",
        "d6",
        "c7"
      ],
      "correct": 2,
      "explanation": "c7 soutient d6 qui soutient e5. Le pion c7 n’est protégé par aucun autre membre de cette chaîne."
    }
  },
  {
    "id": "strategy-rupture-levier",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Levier contre une chaîne",
    "theory": "Un levier est un pion qui vient au contact de la chaîne adverse pour provoquer une décision. Il peut viser la tête ou la base.",
    "method": "Imagine la prise des deux côtés et le refus de l’échange. Cherche les lignes que tes pièces pourront utiliser après chaque réponse.",
    "trap": "Une poussée du pion f peut affaiblir ton roi. Vérifie les diagonales ouvertes vers lui avant de l’engager.",
    "tasks": [
      {
        "fen": "7k/8/8/3p4/4p3/8/5PK1/8 w - - 0 1",
        "prompt": "Attaque la tête de la chaîne avec le pion f en avançant d’une seule case.",
        "answers": [
          "f2f3"
        ],
        "goal": "moves",
        "explanation": "Le roi placé en g2 soutient la poussée. Si le pion adverse prend en f3, le roi pourra le reprendre."
      },
      {
        "fen": "8/5pk1/8/4P3/3P4/8/8/7K b - - 0 1",
        "prompt": "Attaque la tête de la chaîne avec le pion f en avançant d’une seule case.",
        "answers": [
          "f7f6"
        ],
        "goal": "moves",
        "explanation": "Le roi placé en g7 soutient la poussée. Si le pion adverse prend en f6, le roi pourra le reprendre."
      }
    ],
    "quiz": {
      "prompt": "Pourquoi calculer la réponse à un levier de pion ?",
      "choices": [
        "L’adversaire est obligé de capturer",
        "L’échange peut ouvrir une colonne vers ton roi",
        "Une prise garantit toujours un pion passé"
      ],
      "correct": 1,
      "explanation": "Quand un pion reprend en diagonale, il quitte sa colonne. Si ton roi se trouve derrière, une tour adverse peut profiter de la ligne qui s’ouvre."
    },
    "application": {
      "prompt": "Face aux pions noirs d5 et e4, quelle cible le pion blanc attaque-t-il depuis f3 ?",
      "choices": [
        "Le pion e4",
        "Le pion d5",
        "Les deux pions"
      ],
      "correct": 0,
      "explanation": "Le pion f3 attaque e4 et g4. La base d5 reste hors de son rayon."
    }
  },
  {
    "id": "strategy-majorite",
    "level": 3,
    "category": "strategy",
    "phase": "end",
    "title": "Mobiliser une majorité de pions",
    "theory": "Une majorité locale de pions peut créer un pion passé. L’objectif est de détourner le dernier pion adverse pour laisser passer son voisin.",
    "method": "Visualise la réponse de l’unique pion ennemi. Si tu provoques sa capture sur une autre colonne, lequel de tes pions pourra continuer ?",
    "trap": "Pousser les deux pions sans calcul peut les faire bloquer par un seul. Vérifie aussi le trajet du roi adverse.",
    "tasks": [
      {
        "fen": "7k/p7/8/8/PP6/8/8/7K w - - 0 1",
        "prompt": "Fais progresser le pion b de ta majorité pour préparer une confrontation sur cette aile.",
        "answers": [
          "b4b5"
        ],
        "goal": "moves",
        "explanation": "Visualise la réponse de l’unique pion ennemi. Si tu provoques sa capture sur une autre colonne, lequel de tes pions pourra continuer ?"
      },
      {
        "fen": "7k/8/8/pp6/8/8/P7/7K b - - 0 1",
        "prompt": "Fais progresser le pion b de ta majorité pour préparer une confrontation sur cette aile.",
        "answers": [
          "b5b4"
        ],
        "goal": "moves",
        "explanation": "Visualise la réponse de l’unique pion ennemi. Si tu provoques sa capture sur une autre colonne, lequel de tes pions pourra continuer ?"
      }
    ],
    "quiz": {
      "prompt": "À quoi sert généralement une majorité de deux pions contre un sur une aile ?",
      "choices": [
        "Créer un pion passé en provoquant un échange",
        "Obtenir immédiatement deux promotions",
        "Empêcher ses propres pions de changer de colonne"
      ],
      "correct": 0,
      "explanation": "Un échange de pions peut laisser un pion sans adversaire devant lui. Vérifie que le pion restant aura bien une voie libre avant de proposer l’échange."
    },
    "application": {
      "prompt": "Pions blancs a5 et b5, pion noir a6. Après la prise noire axb5, que devient le pion blanc a5 si aucun autre pion ne se trouve devant lui ?",
      "choices": [
        "Un pion doublé",
        "Un pion passé",
        "Un pion bloqué par b5"
      ],
      "correct": 1,
      "explanation": "La colonne a est dégagée et le pion noir en b5 ne peut plus atteindre le pion blanc qui avance vers a6."
    }
  },
  {
    "id": "strategy-pion-isole",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Bloquer un pion isolé",
    "theory": "Un pion isolé n’a aucun pion allié sur les colonnes voisines. Un cavalier installé juste devant peut à la fois le bloquer et viser d’autres cases.",
    "method": "Repère le sens de marche du pion. Place ton cavalier sur sa prochaine case d’avance et vérifie comment l’adversaire pourrait l’en chasser.",
    "trap": "Une autre pièce peut attaquer le bloqueur. Le pion isolé peut aussi rester dangereux s’il parvient à avancer avec tempo.",
    "tasks": [
      {
        "fen": "7k/8/8/3p4/8/5N2/8/7K w - - 0 1",
        "prompt": "Bloque le pion isolé en occupant sa prochaine case avec ton cavalier.",
        "answers": [
          "f3d4"
        ],
        "goal": "moves",
        "explanation": "Repère le sens de marche du pion. Place ton cavalier sur sa prochaine case d’avance et vérifie comment l’adversaire pourrait l’en chasser."
      },
      {
        "fen": "7k/8/5n2/8/3P4/8/8/7K b - - 0 1",
        "prompt": "Bloque le pion isolé en occupant sa prochaine case avec ton cavalier.",
        "answers": [
          "f6d5"
        ],
        "goal": "moves",
        "explanation": "Repère le sens de marche du pion. Place ton cavalier sur sa prochaine case d’avance et vérifie comment l’adversaire pourrait l’en chasser."
      }
    ],
    "quiz": {
      "prompt": "Pourquoi un pion est-il isolé ?",
      "choices": [
        "Il est toujours sur une colonne de bord",
        "Il n’a aucun pion devant lui dans le camp adverse",
        "Aucun pion allié sur les colonnes adjacentes"
      ],
      "correct": 2,
      "explanation": "Sans pion allié sur les colonnes voisines, le pion isolé ne pourra jamais être défendu par un autre pion. Une pièce devra parfois s’en charger."
    },
    "application": {
      "prompt": "Un pion noir isolé est en d5. Quelle case un cavalier blanc doit-il occuper pour le bloquer directement ?",
      "choices": [
        "d4",
        "d6",
        "c4"
      ],
      "correct": 0,
      "explanation": "Le pion noir avance vers d4. Il ne peut pas prendre droit devant lui pour déloger le cavalier."
    }
  },
  {
    "id": "avant-poste",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Installer un cavalier en avant-poste",
    "theory": "Un avant-poste est une case avancée où une pièce peut rester active, souvent soutenue par un pion et difficile à chasser par les pions adverses.",
    "method": "Pour un cavalier en d5, examine les pions ennemis des colonnes c et e. Regarde ensuite quelles cibles le cavalier atteindra.",
    "trap": "Une case protégée reste fragile si un pion adverse peut avancer pour la contester.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/2P2N2/8/8/4K3 w - - 0 1",
        "prompt": "Installe le cavalier sur une case centrale avancée protégée par ton pion.",
        "answers": [
          "f4d5"
        ],
        "goal": "moves",
        "explanation": "Pour un cavalier en d5, examine les pions ennemis des colonnes c et e. Regarde ensuite quelles cibles le cavalier atteindra."
      },
      {
        "fen": "4k3/8/8/2p2n2/8/8/8/4K3 b - - 0 1",
        "prompt": "Installe le cavalier sur une case centrale avancée protégée par ton pion.",
        "answers": [
          "f5d4"
        ],
        "goal": "moves",
        "explanation": "Pour un cavalier en d4, examine les pions ennemis des colonnes c et e. Regarde ensuite quelles cibles le cavalier atteindra."
      }
    ],
    "quiz": {
      "prompt": "Pourquoi choisir un avant-poste protégé par un pion ?",
      "choices": [
        "Aucune pièce ne peut attaquer le cavalier",
        "Une prise du cavalier peut être suivie d’une reprise",
        "Le pion empêche toute attaque à distance"
      ],
      "correct": 1,
      "explanation": "Si ton cavalier est pris, le pion qui le défend peut reprendre et occuper à son tour la case avancée. Calcule aussi cette nouvelle structure."
    },
    "application": {
      "prompt": "Quel pion noir pourrait directement chasser un cavalier blanc installé en d5 ?",
      "choices": [
        "Un pion en e6",
        "Un pion en d6",
        "Un pion en e4"
      ],
      "correct": 0,
      "explanation": "Le pion e6 attaque d5. Un pion en d6 bloque devant lui mais ne capture pas droit devant."
    }
  },
  {
    "id": "strategy-cavalier-recentraliser",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Recentrer un cavalier",
    "theory": "Un cavalier excentré contrôle souvent moins de cases. Cherche un itinéraire vers une case d’où il participera au jeu.",
    "method": "Depuis a5, compare les sauts vers le centre et vers la bande. Sur c4, le cavalier peut rejoindre plusieurs cases des deux ailes.",
    "trap": "La centralisation n’a de valeur que si la nouvelle case est sûre. Contrôle les attaques de pions en premier.",
    "tasks": [
      {
        "fen": "4k3/p7/8/N7/8/8/8/7K w - - 0 1",
        "prompt": "Recentre le cavalier sur la colonne c en le rapprochant de ton camp.",
        "answers": [
          "a5c4"
        ],
        "goal": "moves",
        "explanation": "Depuis a5, compare les sauts vers le centre et vers la bande. Sur c4, le cavalier peut rejoindre plusieurs cases des deux ailes."
      },
      {
        "fen": "7k/8/8/8/n7/8/P7/4K3 b - - 0 1",
        "prompt": "Recentre le cavalier sur la colonne c en le rapprochant de ton camp.",
        "answers": [
          "a4c5"
        ],
        "goal": "moves",
        "explanation": "Depuis a4, compare les sauts vers le centre et vers la bande. Sur c5, le cavalier peut rejoindre plusieurs cases des deux ailes."
      }
    ],
    "quiz": {
      "prompt": "Quelle ressource gagne souvent un cavalier en quittant la bande ?",
      "choices": [
        "Plus de cases disponibles",
        "La garantie de rester protégé",
        "Une fourchette forcée"
      ],
      "correct": 0,
      "explanation": "Sur la bande, une partie des sauts sortirait de l’échiquier. Plus près du centre, le cavalier peut rejoindre davantage de cases sur les deux ailes."
    },
    "application": {
      "prompt": "Sur un échiquier vide, combien de cases un cavalier contrôle-t-il depuis c4 ?",
      "choices": [
        "Six",
        "Quatre",
        "Huit"
      ],
      "correct": 2,
      "explanation": "Les huit sauts vont vers a3, a5, b2, b6, d2, d6, e3 et e5. Aucun ne sort du plateau."
    }
  },
  {
    "id": "strategy-fou-diagonale",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Activer un fou sur une diagonale",
    "theory": "La puissance du fou dépend des diagonales réellement ouvertes. Cherche une ligne qui aboutit à une cible ou à une case d’entrée.",
    "method": "Pars du roi ou d’un pion adverse et remonte les diagonales. Vérifie quelle intersection ton fou peut atteindre maintenant.",
    "trap": "Un seul pion de ta couleur peut réduire toute la portée du fou. Avant de le pousser, contrôle ce qu’il défendait.",
    "tasks": [
      {
        "fen": "4k3/6p1/8/8/8/8/4B3/7K w - - 0 1",
        "prompt": "Active le fou sur la colonne b en donnant échec par une longue diagonale.",
        "answers": [
          "e2b5"
        ],
        "goal": "moves",
        "explanation": "Pars du roi ou d’un pion adverse et remonte les diagonales. Vérifie quelle intersection ton fou peut atteindre maintenant."
      },
      {
        "fen": "7k/4b3/8/8/8/8/6P1/4K3 b - - 0 1",
        "prompt": "Active le fou sur la colonne b en donnant échec par une longue diagonale.",
        "answers": [
          "e7b4"
        ],
        "goal": "moves",
        "explanation": "Pars du roi ou d’un pion adverse et remonte les diagonales. Vérifie quelle intersection ton fou peut atteindre maintenant."
      }
    ],
    "quiz": {
      "prompt": "Qu’est-ce qui rend une diagonale de fou active ?",
      "choices": [
        "La présence de son roi en bout de ligne",
        "Une diagonale bloquée par ses propres pions",
        "Un trajet dégagé vers des cases ou des cibles utiles"
      ],
      "correct": 2,
      "explanation": "Une longue diagonale est utile quand elle permet au fou de défendre une case importante ou de créer une menace. Cherche ce qui se trouve au bout."
    },
    "application": {
      "prompt": "Un fou blanc en b5 vise le roi e8. Un pion blanc arrive en d7. Quel est l’effet sur le rayon du fou ?",
      "choices": [
        "Le pion coupe la diagonale",
        "Le fou continue à attaquer à travers le pion",
        "Le fou contrôle désormais e7"
      ],
      "correct": 0,
      "explanation": "Le rayon b5–c6–d7 s’arrête au pion d7. Un fou ne traverse aucune pièce."
    }
  },
  {
    "id": "strategy-rooks-connected",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Connecter les tours",
    "theory": "Deux tours sont connectées lorsqu’elles se défendent mutuellement sur une ligne libre. Elles peuvent alors se relayer rapidement.",
    "method": "Cherche la dernière pièce qui gêne leur contact. Donne-lui une case utile au moment où elle libère la rangée.",
    "trap": "Une pièce qui s’intercale à nouveau interrompt le soutien. Vérifie la protection des tours après chaque transfert.",
    "tasks": [
      {
        "fen": "4k3/p7/8/8/8/8/6K1/R2B3R w - - 0 1",
        "prompt": "Libère la ligne entre tes deux tours en développant le fou sur la colonne e.",
        "answers": [
          "d1e2"
        ],
        "goal": "moves",
        "explanation": "Cherche la dernière pièce qui gêne leur contact. Donne-lui une case utile au moment où elle libère la rangée."
      },
      {
        "fen": "r2b3r/6k1/8/8/8/8/P7/4K3 b - - 0 1",
        "prompt": "Libère la ligne entre tes deux tours en développant le fou sur la colonne e.",
        "answers": [
          "d8e7"
        ],
        "goal": "moves",
        "explanation": "Cherche la dernière pièce qui gêne leur contact. Donne-lui une case utile au moment où elle libère la rangée."
      }
    ],
    "quiz": {
      "prompt": "À quelle condition deux tours alignées se défendent-elles directement ?",
      "choices": [
        "Aucune pièce entre elles",
        "Un seul pion allié entre elles",
        "Un fou allié entre elles"
      ],
      "correct": 0,
      "explanation": "Sur une ligne dégagée, chaque tour protège l’autre. Si une pièce s’intercale, cette protection directe disparaît."
    },
    "application": {
      "prompt": "Deux tours sont en a1 et h1. Seul un fou allié en d1 les sépare. Quel coup les connecte en gardant les deux tours en place ?",
      "choices": [
        "Fou en e2",
        "Tour en c1",
        "Tour en e1"
      ],
      "correct": 0,
      "explanation": "Le départ du fou dégage toutes les cases de b1 à g1."
    }
  },
  {
    "id": "colonne",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Occuper une colonne ouverte",
    "theory": "Une colonne ouverte ne contient aucun pion. Une tour peut s’en servir pour entrer dans le camp adverse.",
    "method": "Vérifie la colonne d de haut en bas. Cherche ensuite une case d’entrée que la tour pourra occuper sans être prise.",
    "trap": "Une colonne libre de pions peut contenir des pièces. L’accès à la septième rangée demande un second calcul.",
    "tasks": [
      {
        "fen": "4k3/p1p1p1pp/8/8/8/8/P1P1P1PP/R3K3 w - - 0 1",
        "prompt": "Occupe la colonne ouverte située entre les pions des colonnes c et e.",
        "answers": [
          "a1d1"
        ],
        "goal": "moves",
        "explanation": "Vérifie la colonne d de haut en bas. Cherche ensuite une case d’entrée que la tour pourra occuper sans être prise."
      },
      {
        "fen": "r3k3/p1p1p1pp/8/8/8/8/P1P1P1PP/4K3 b - - 0 1",
        "prompt": "Occupe la colonne ouverte située entre les pions des colonnes c et e.",
        "answers": [
          "a8d8"
        ],
        "goal": "moves",
        "explanation": "Vérifie la colonne d de haut en bas. Cherche ensuite une case d’entrée que la tour pourra occuper sans être prise."
      }
    ],
    "quiz": {
      "prompt": "Après avoir occupé une colonne ouverte, quelle suite prépares-tu ?",
      "choices": [
        "Une entrée sûre dans le camp adverse",
        "Un échange de tours sans vérifier la reprise",
        "Une poussée qui ferme la colonne sans créer de menace"
      ],
      "correct": 0,
      "explanation": "Une tour bien placée peut pénétrer sur une rangée adverse pour attaquer des pions de côté. Repère d’abord une case d’entrée que l’adversaire ne peut pas reprendre."
    },
    "application": {
      "prompt": "Il reste un cavalier sur la colonne d, mais aucun pion. Comment la qualifier ?",
      "choices": [
        "Ouverte",
        "Semi-ouverte",
        "Fermée"
      ],
      "correct": 0,
      "explanation": "Les pions déterminent le type de colonne. Le cavalier peut gêner le trajet de la tour sans changer cette définition."
    }
  },
  {
    "id": "strategy-semi-open",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Exploiter une colonne semi-ouverte",
    "theory": "Une colonne semi-ouverte pour toi contient au moins un pion adverse mais aucun des tiens. Ce pion peut devenir une cible durable.",
    "method": "Repère le premier pion adverse sur cette colonne. Compare le nombre d’attaquants et de défenseurs avant d’y engager une tour.",
    "trap": "La pression a déjà de la valeur si elle immobilise une pièce adverse. Une prise immédiate peut perdre la tour.",
    "tasks": [
      {
        "fen": "4k3/3p4/8/8/8/8/P7/R3K3 w - - 0 1",
        "prompt": "Positionne la tour face au pion adverse sur sa colonne semi-ouverte.",
        "answers": [
          "a1d1"
        ],
        "goal": "moves",
        "explanation": "Repère le premier pion adverse sur cette colonne. Compare le nombre d’attaquants et de défenseurs avant d’y engager une tour."
      },
      {
        "fen": "r3k3/p7/8/8/8/8/3P4/4K3 b - - 0 1",
        "prompt": "Positionne la tour face au pion adverse sur sa colonne semi-ouverte.",
        "answers": [
          "a8d8"
        ],
        "goal": "moves",
        "explanation": "Repère le premier pion adverse sur cette colonne. Compare le nombre d’attaquants et de défenseurs avant d’y engager une tour."
      }
    ],
    "quiz": {
      "prompt": "Quelle structure rend la colonne c semi-ouverte pour les Blancs ?",
      "choices": [
        "Seulement un pion blanc sur cette colonne",
        "Seulement un pion noir sur cette colonne",
        "Aucun pion sur cette colonne"
      ],
      "correct": 1,
      "explanation": "Les Blancs n’ont plus de pion c et les Noirs en ont encore un. La tour blanche peut chercher à attaquer ce pion de face."
    },
    "application": {
      "prompt": "Il reste uniquement un pion noir sur la colonne d. Pour quel camp la colonne est-elle semi-ouverte ?",
      "choices": [
        "Pour les Noirs",
        "Pour les deux camps",
        "Pour les Blancs"
      ],
      "correct": 2,
      "explanation": "Les Blancs n’ont plus de pion d et peuvent exercer une pression de face sur celui des Noirs."
    }
  },
  {
    "id": "strategy-double-tour",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Doubler les tours sur une colonne",
    "theory": "Doubler les tours signifie les aligner sur une colonne. La tour arrière soutient celle qui tente de pénétrer dans le camp adverse.",
    "method": "Commence par dégager la case derrière la tour avancée. Place la seconde tour sur cette case puis cherche une cible plus haut.",
    "trap": "Les deux tours ne peuvent agir au-delà d’un obstacle qu’après son déplacement ou sa capture. Vérifie la sécurité de la première.",
    "tasks": [
      {
        "fen": "7k/p7/8/8/8/8/4R3/R6K w - - 0 1",
        "prompt": "Double tes tours en amenant la tour de la première rangée derrière l’autre.",
        "answers": [
          "a1e1"
        ],
        "goal": "moves",
        "explanation": "Commence par dégager la case derrière la tour avancée. Place la seconde tour sur cette case puis cherche une cible plus haut."
      },
      {
        "fen": "r6k/4r3/8/8/8/8/P7/7K b - - 0 1",
        "prompt": "Double tes tours en amenant la tour de la première rangée derrière l’autre.",
        "answers": [
          "a8e8"
        ],
        "goal": "moves",
        "explanation": "Commence par dégager la case derrière la tour avancée. Place la seconde tour sur cette case puis cherche une cible plus haut."
      }
    ],
    "quiz": {
      "prompt": "Pourquoi doubler les tours face à une cible ?",
      "choices": [
        "Les deux tours peuvent sauter l’obstacle",
        "La première tour ne peut plus être échangée",
        "La tour arrière peut soutenir la capture de la première"
      ],
      "correct": 2,
      "explanation": "Quand la première tour prend la cible, la seconde la soutient depuis l’arrière si la ligne reste libre. Elle peut reprendre en cas d’échange."
    },
    "application": {
      "prompt": "Tes tours sont en e1 et e2, la colonne est libre au-delà. Laquelle peut monter en e7 tout de suite ?",
      "choices": [
        "Celle de e1",
        "Celle de e2",
        "Les deux au choix"
      ],
      "correct": 1,
      "explanation": "La tour e2 bloque le trajet de e1. Une fois montée en e7, elle reste soutenue par la tour e1."
    }
  },
  {
    "id": "tour-septieme",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Activer une tour sur la septième rangée",
    "theory": "Une tour sur l’avant-dernière rangée adverse peut menacer des pions de côté et couper le roi de la défense.",
    "method": "Cherche d’abord la voie d’entrée. Regarde ensuite le premier obstacle sur la rangée et ce qui deviendra accessible après sa capture.",
    "trap": "La tour ne traverse pas le premier pion. Vérifie que le roi adverse ne peut pas l’enfermer ou la prendre.",
    "tasks": [
      {
        "fen": "4k3/1p3p2/8/8/8/8/8/R6K w - - 0 1",
        "prompt": "Infiltre ta tour sur la rangée des pions adverses sans en capturer un pour l’instant.",
        "answers": [
          "a1a7"
        ],
        "goal": "moves",
        "explanation": "Cherche d’abord la voie d’entrée. Regarde ensuite le premier obstacle sur la rangée et ce qui deviendra accessible après sa capture."
      },
      {
        "fen": "r6k/8/8/8/8/8/1P3P2/4K3 b - - 0 1",
        "prompt": "Infiltre la tour sur la rangée des pions blancs sans les capturer pour le moment.",
        "answers": [
          "a8a2"
        ],
        "goal": "moves",
        "explanation": "Cherche d’abord la voie d’entrée. Regarde ensuite le premier obstacle sur la rangée et ce qui deviendra accessible après sa capture."
      }
    ],
    "quiz": {
      "prompt": "Pourquoi une tour sur la septième rangée est-elle souvent utile aux Blancs ?",
      "choices": [
        "Elle empêche toute poussée de pion noir",
        "Elle peut attaquer les pions noirs de côté",
        "Elle coupe forcément toutes les cases de fuite du roi"
      ],
      "correct": 1,
      "explanation": "Depuis la septième rangée, la tour attaque les pions restés sur leur case de départ et peut restreindre le roi noir sur la huitième."
    },
    "application": {
      "prompt": "Une tour blanche en a7 voit deux pions noirs en b7 et f7. Lequel peut-elle prendre directement sur la rangée ?",
      "choices": [
        "Celui de f7",
        "Celui de b7",
        "Les deux au choix"
      ],
      "correct": 1,
      "explanation": "Le pion b7 est le premier obstacle. La tour ne peut atteindre f7 qu’une fois la ligne dégagée."
    }
  },
  {
    "id": "strategy-rook-lateral",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Transférer une tour vers l’autre aile",
    "theory": "Une tour peut changer d’aile en utilisant une rangée dégagée. Le transfert commence parfois par une montée avant le mouvement latéral.",
    "method": "Repère la colonne d’arrivée puis la rangée de passage. Vérifie le trajet et la sécurité de la case finale.",
    "trap": "Un transfert lent peut laisser ton roi sans défense. Cherche les échecs adverses à chaque étape.",
    "tasks": [
      {
        "fen": "4k3/p7/8/8/R7/8/8/7K w - - 0 1",
        "prompt": "Fais passer la tour d’un bord à l’autre sans changer de rangée.",
        "answers": [
          "a4h4"
        ],
        "goal": "moves",
        "explanation": "Repère la colonne d’arrivée puis la rangée de passage. Vérifie le trajet et la sécurité de la case finale."
      },
      {
        "fen": "7k/8/8/r7/8/8/P7/4K3 b - - 0 1",
        "prompt": "Fais passer la tour d’un bord à l’autre sans changer de rangée.",
        "answers": [
          "a5h5"
        ],
        "goal": "moves",
        "explanation": "Repère la colonne d’arrivée puis la rangée de passage. Vérifie le trajet et la sécurité de la case finale."
      }
    ],
    "quiz": {
      "prompt": "Quelle voie utilise la tour pour passer directement de l’aile dame à l’aile roi ?",
      "choices": [
        "Une colonne libre",
        "Une rangée libre",
        "Une diagonale libre"
      ],
      "correct": 1,
      "explanation": "La tour passe d’une colonne à l’autre par une rangée. Trouve une rangée libre, puis vérifie la sécurité de la case d’arrivée près du roi."
    },
    "application": {
      "prompt": "La tour est en a4 et vise h4. Un pion allié occupe e4. Que dois-tu modifier ?",
      "choices": [
        "Défendre h4 une seconde fois",
        "Libérer le trajet ou changer de rangée",
        "Déplacer le roi adverse"
      ],
      "correct": 1,
      "explanation": "Le pion e4 coupe la ligne a4–h4. Même protégée, la case h4 est inaccessible en un coup."
    }
  },
  {
    "id": "echanger-dames",
    "level": 3,
    "category": "strategy",
    "phase": "mid",
    "title": "Évaluer la finale après l’échange des dames",
    "theory": "Pour décider d’un échange de dames, visualise la finale après la reprise. Compte le matériel et compare les deux rois.",
    "method": "Ici, la dame adverse est défendue par le roi. Après la prise et la reprise, il ne reste que les rois.",
    "trap": "Un échange peut sauver une partie difficile ou faire disparaître ton avantage. Évalue le résultat concret avant de simplifier.",
    "tasks": [
      {
        "fen": "8/8/4k3/4q3/8/8/4Q3/4K3 w - - 0 1",
        "prompt": "Propose un échange immédiat en prenant la dame défendue.",
        "answers": [
          "e2e5"
        ],
        "goal": "moves",
        "explanation": "Ici, la dame adverse est défendue par le roi. Après la prise et la reprise, il ne reste que les rois."
      },
      {
        "fen": "4k3/4q3/8/8/4Q3/4K3/8/8 b - - 0 1",
        "prompt": "Propose un échange immédiat en prenant la dame défendue.",
        "answers": [
          "e7e4"
        ],
        "goal": "moves",
        "explanation": "Pour décider d’un échange de dames, visualise la finale après la reprise. Compte le matériel et compare les deux rois."
      }
    ],
    "quiz": {
      "prompt": "Pour décider d’échanger les dames, quelle position mérite le plus d’attention ?",
      "choices": [
        "La position juste avant l’échange",
        "La position juste après ma prise sans calculer la reprise",
        "La position après la reprise adverse"
      ],
      "correct": 2,
      "explanation": "Après la reprise, regarde quels rois sont actifs, quels pions sont faibles et quelle pièce peut les atteindre. Ces détails déterminent l’intérêt de la finale."
    },
    "application": {
      "prompt": "Il ne reste que les deux rois après un échange. Quel est le résultat ?",
      "choices": [
        "Nulle par position morte",
        "Nulle seulement après cinquante coups",
        "Gain pour le roi qui tient l’opposition"
      ],
      "correct": 0,
      "explanation": "Deux rois seuls ne peuvent jamais se mater. Aucune attente supplémentaire n’est nécessaire."
    }
  },
  {
    "id": "roi-actif",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Activer le roi en finale",
    "theory": "En finale, un roi actif peut défendre un pion, gagner une case ou empêcher l’entrée du roi adverse.",
    "method": "Compare deux trajets de même longueur. Une diagonale peut à la fois te rapprocher du centre et placer ton roi près du pion.",
    "trap": "Avant d’activer le roi, vérifie les échecs possibles et le temps disponible face aux pions adverses.",
    "tasks": [
      {
        "fen": "8/8/6k1/8/3P4/8/4K3/8 w - - 0 1",
        "prompt": "Avance ton roi en diagonale sur la colonne de ton pion pour le défendre.",
        "answers": [
          "e2d3"
        ],
        "goal": "moves",
        "explanation": "Compare deux trajets de même longueur. Une diagonale peut à la fois te rapprocher du centre et placer ton roi près du pion."
      },
      {
        "fen": "8/4k3/8/3p4/8/6K1/8/8 b - - 0 1",
        "prompt": "Avance ton roi en diagonale sur la colonne de ton pion pour le défendre.",
        "answers": [
          "e7d6"
        ],
        "goal": "moves",
        "explanation": "En finale, un roi actif peut défendre un pion, gagner une case ou empêcher l’entrée du roi adverse."
      }
    ],
    "quiz": {
      "prompt": "Comment ton roi peut-il aider l’avance d’un pion ?",
      "choices": [
        "En contrôlant sa prochaine case",
        "En occupant durablement sa case de promotion",
        "En quittant le secteur avant de vérifier la défense"
      ],
      "correct": 0,
      "explanation": "Placé près de la prochaine case du pion, ton roi peut la défendre et empêcher le roi adverse de s’y installer."
    },
    "application": {
      "prompt": "Roi blanc en e2 et pion blanc en d4. Quel pas protège directement le pion ?",
      "choices": [
        "Roi en d2",
        "Roi en f3",
        "Roi en d3"
      ],
      "correct": 2,
      "explanation": "En d3 le roi touche d4. Depuis d2 ou f3, il reste au moins deux cases à parcourir sur un axe."
    }
  },
  {
    "id": "opposition",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Prendre l’opposition directe",
    "theory": "Dans l’opposition directe, les rois se font face sur une même colonne ou rangée, séparés par une case. Le camp qui doit jouer peut devoir céder du terrain.",
    "method": "Aligne ton roi avec celui de l’adversaire et laisse-lui le trait. S’il s’écarte, cherche une entrée du côté qu’il abandonne.",
    "trap": "Un coup de pion disponible peut transférer l’obligation de bouger. Vérifie les temps de réserve.",
    "tasks": [
      {
        "fen": "8/8/4k3/8/8/4K3/P7/8 w - - 0 1",
        "prompt": "Prends l’opposition directe sur la colonne des deux rois.",
        "answers": [
          "e3e4"
        ],
        "goal": "moves",
        "explanation": "Aligne ton roi avec celui de l’adversaire et laisse-lui le trait. S’il s’écarte, cherche une entrée du côté qu’il abandonne."
      },
      {
        "fen": "8/p7/4k3/8/8/4K3/8/8 b - - 0 1",
        "prompt": "Prends l’opposition directe sur la colonne des deux rois.",
        "answers": [
          "e6e5"
        ],
        "goal": "moves",
        "explanation": "Aligne ton roi avec celui de l’adversaire et laisse-lui le trait. S’il s’écarte, cherche une entrée du côté qu’il abandonne."
      }
    ],
    "quiz": {
      "prompt": "Entre deux rois en opposition directe sur une colonne, combien de cases restent vides ?",
      "choices": [
        "Deux",
        "Trois",
        "Une"
      ],
      "correct": 2,
      "explanation": "Avec les rois en e4 et e6, seule la case e5 les sépare. Aucun roi ne peut entrer en e5 tant que l’autre reste en place."
    },
    "application": {
      "prompt": "Le roi blanc est en e4 et le roi noir en e6. Les Noirs jouent et seul leur roi peut bouger. Qui tient l’opposition ?",
      "choices": [
        "Les Noirs",
        "Les Blancs",
        "Aucun des deux"
      ],
      "correct": 1,
      "explanation": "La case e5 sépare les rois. Le roi noir doit céder la ligne ou reculer."
    }
  },
  {
    "id": "end-opposition-distante",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Opposition distante",
    "theory": "L’opposition distante place les deux rois sur une même ligne avec un nombre impair de cases entre eux. Son intérêt est de préparer un passage ou une opposition plus proche.",
    "method": "Compte les cases strictement entre les rois. Cherche un coup qui laisse cinq ou trois cases d’écart entre eux et donne le trait à l’adversaire.",
    "trap": "Des pions ou des obstacles modifient les trajets. La parité seule ne garantit aucun gain.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/8/8/P7/4K3 w - - 0 1",
        "prompt": "Prends l’opposition distante sur la colonne des deux rois en laissant cinq cases entre eux.",
        "answers": [
          "e1e2"
        ],
        "goal": "moves",
        "explanation": "Compte les cases strictement entre les rois. Cherche un coup qui laisse cinq ou trois cases d’écart entre eux et donne le trait à l’adversaire."
      },
      {
        "fen": "4k3/p7/8/8/8/8/8/4K3 b - - 0 1",
        "prompt": "Prends l’opposition distante sur la colonne des deux rois en laissant cinq cases entre eux.",
        "answers": [
          "e8e7"
        ],
        "goal": "moves",
        "explanation": "Compte les cases strictement entre les rois. Cherche un coup qui laisse cinq ou trois cases d’écart entre eux et donne le trait à l’adversaire."
      }
    ],
    "quiz": {
      "prompt": "Combien de cases peuvent séparer deux rois en opposition distante sur une colonne ?",
      "choices": [
        "Deux ou quatre",
        "Une seulement",
        "Trois ou cinq"
      ],
      "correct": 2,
      "explanation": "Avec des rois en e2 et e6, trois cases les séparent. En e2 et e8, il y en a cinq. Un trajet libre peut permettre de passer à l’opposition directe."
    },
    "application": {
      "prompt": "Rois en e2 et e8, aux Noirs de jouer. Combien de cases sont strictement entre les deux rois ?",
      "choices": [
        "Six",
        "Sept",
        "Cinq"
      ],
      "correct": 2,
      "explanation": "Il faut compter e3, e4, e5, e6 et e7. Les cases occupées par les rois sont exclues."
    }
  },
  {
    "id": "pion-passe",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Faire avancer un pion passé",
    "theory": "Un pion est passé si aucun pion adverse ne peut le bloquer ou le capturer depuis sa colonne ou une colonne voisine devant lui.",
    "method": "Compte ses pas jusqu’à la dernière rangée. Compare ce nombre au trajet du roi ennemi vers la case de promotion.",
    "trap": "Un pion passé peut encore être arrêté par le roi ou une pièce. Regarde aussi les échecs adverses.",
    "tasks": [
      {
        "fen": "k7/8/p7/4P3/8/8/8/7K w - - 0 1",
        "prompt": "Fais avancer le pion qui a le chemin libre devant lui.",
        "answers": [
          "e5e6"
        ],
        "goal": "moves",
        "explanation": "Compte ses pas jusqu’à la dernière rangée. Compare ce nombre au trajet du roi ennemi vers la case de promotion."
      },
      {
        "fen": "7k/8/8/8/4p3/P7/8/K7 b - - 0 1",
        "prompt": "Fais avancer le pion qui a le chemin libre devant lui.",
        "answers": [
          "e4e3"
        ],
        "goal": "moves",
        "explanation": "Compte ses pas jusqu’à la dernière rangée. Compare ce nombre au trajet du roi ennemi vers la case de promotion."
      }
    ],
    "quiz": {
      "prompt": "Un pion passé peut encore être arrêté. Par qui ?",
      "choices": [
        "Seulement un pion sur la même colonne",
        "Un roi qui rejoint sa trajectoire à temps",
        "Seulement un autre pion passé"
      ],
      "correct": 1,
      "explanation": "Un pion passé a échappé aux pions adverses. Compare encore les coups nécessaires pour promouvoir au temps que mettra le roi à le rejoindre."
    },
    "application": {
      "prompt": "Un pion blanc est en e5. Quel pion noir suffit à lui enlever le statut de pion passé ?",
      "choices": [
        "Un pion en d4",
        "Un pion en c6",
        "Un pion en d6"
      ],
      "correct": 2,
      "explanation": "Le pion d6 est devant lui sur une colonne voisine et attaque e5. Le pion d4 est déjà dépassé."
    }
  },
  {
    "id": "pion-protege",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Soutenir un pion passé",
    "theory": "Un pion passé protégé est défendu par un autre pion de son camp. Le roi adverse ne peut pas le capturer si sa case reste défendue.",
    "method": "Repère le pion le plus avancé. Avance son voisin jusqu’à ce qu’il contrôle la case du premier.",
    "trap": "Pousser le pion de tête peut le faire sortir de cette protection. Regarde quelle case l’autre pion défendra ensuite.",
    "tasks": [
      {
        "fen": "k7/8/8/4P3/8/3P4/8/7K w - - 0 1",
        "prompt": "Fais avancer le pion arrière pour protéger le pion passé.",
        "answers": [
          "d3d4"
        ],
        "goal": "moves",
        "explanation": "Repère le pion le plus avancé. Avance son voisin jusqu’à ce qu’il contrôle la case du premier."
      },
      {
        "fen": "7k/8/3p4/8/4p3/8/8/K7 b - - 0 1",
        "prompt": "Fais avancer le pion arrière pour protéger le pion passé.",
        "answers": [
          "d6d5"
        ],
        "goal": "moves",
        "explanation": "Un pion passé protégé est défendu par un autre pion de son camp. Le roi adverse ne peut pas le capturer si sa case reste défendue."
      }
    ],
    "quiz": {
      "prompt": "Quel soutien définit un pion passé protégé ?",
      "choices": [
        "Celui du seul roi",
        "Celui d’une tour seule derrière lui",
        "Celui d’un autre pion allié"
      ],
      "correct": 2,
      "explanation": "Le pion situé en retrait défend le pion passé en diagonale. Le roi adverse ne peut donc pas prendre le pion avancé tant que cette protection subsiste."
    },
    "application": {
      "prompt": "Deux pions blancs sont en d4 et e5. Si le pion e avance en e6, quelle poussée rétablit le soutien ?",
      "choices": [
        "d6",
        "d5",
        "e7"
      ],
      "correct": 1,
      "explanation": "Depuis d5, le pion blanc attaque e6. Des pions côte à côte ne se protègent pas directement."
    }
  },
  {
    "id": "end-roi-escorte",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Escorter un pion avec le roi",
    "theory": "Le roi peut escorter un pion en contrôlant sa case actuelle ou la prochaine. Alterne leurs déplacements selon la distance du défenseur.",
    "method": "Vérifie si une poussée immédiate laisse le pion à portée du roi ennemi. Un pas latéral du roi allié peut préparer une avancée protégée.",
    "trap": "Le roi placé derrière son pion protège parfois la case actuelle mais pas la suivante. Recalcule après chaque pas.",
    "tasks": [
      {
        "fen": "7k/8/8/4P3/8/4K3/8/8 w - - 0 1",
        "prompt": "Approche ton roi en ligne droite pour qu’il défende son pion.",
        "answers": [
          "e3e4"
        ],
        "goal": "moves",
        "explanation": "Vérifie si une poussée immédiate laisse le pion à portée du roi ennemi. Un pas latéral du roi allié peut préparer une avancée protégée."
      },
      {
        "fen": "8/8/4k3/8/4p3/8/8/7K b - - 0 1",
        "prompt": "Approche ton roi en ligne droite pour qu’il défende son pion.",
        "answers": [
          "e6e5"
        ],
        "goal": "moves",
        "explanation": "Vérifie si une poussée immédiate laisse le pion à portée du roi ennemi. Un pas latéral du roi allié peut préparer une avancée protégée."
      }
    ],
    "quiz": {
      "prompt": "Que cherche le roi qui escorte son pion ?",
      "choices": [
        "Rester systématiquement derrière lui",
        "Contrôler la route du pion",
        "Occuper le coin de promotion jusqu’au dernier coup"
      ],
      "correct": 1,
      "explanation": "Le roi peut empêcher le défenseur de s’installer sur la route du pion. Prépare la prochaine poussée en prenant le contrôle de sa case d’arrivée."
    },
    "application": {
      "prompt": "Roi blanc en e4 et pion blanc en e5. Quel déplacement du roi soutiendrait aussi la prochaine poussée en e6 ?",
      "choices": [
        "Roi en d4",
        "Roi en f3",
        "Roi en d5"
      ],
      "correct": 2,
      "explanation": "En d5, le roi blanc contrôle e5 et e6. Il escorte le pion sans bloquer sa marche."
    }
  },
  {
    "id": "end-roi-devant",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Placer le roi devant son pion",
    "theory": "En finale de pions, le roi peut ouvrir le passage en occupant une case clé devant son pion. Il limite ainsi l’approche du défenseur.",
    "method": "Pour un pion blanc en e3 sans autre pion, les cases d5, e5 et f5 sont des objectifs importants. Cherche si ton roi peut en atteindre une.",
    "trap": "La règle des cases clés change près de la promotion et pour les pions de tour. Ne pousse pas par automatisme.",
    "tasks": [
      {
        "fen": "7k/8/8/8/4K3/4P3/8/8 w - - 0 1",
        "prompt": "Gagne du terrain en plaçant le roi deux rangées devant son pion sur la même colonne.",
        "answers": [
          "e4e5"
        ],
        "goal": "moves",
        "explanation": "Pour un pion blanc en e3 sans autre pion, les cases d5, e5 et f5 sont des objectifs importants. Cherche si ton roi peut en atteindre une."
      },
      {
        "fen": "8/8/4p3/4k3/8/8/8/7K b - - 0 1",
        "prompt": "Gagne du terrain en plaçant le roi deux rangées devant son pion sur la même colonne.",
        "answers": [
          "e5e4"
        ],
        "goal": "moves",
        "explanation": "En finale de pions, le roi peut ouvrir le passage en occupant une case clé devant son pion. Il limite ainsi l’approche du défenseur."
      }
    ],
    "quiz": {
      "prompt": "Pourquoi placer le roi devant son pion passé ?",
      "choices": [
        "Pour empêcher définitivement le pion d’avancer",
        "Pour contrôler les cases d’entrée",
        "Pour libérer la route du roi adverse"
      ],
      "correct": 1,
      "explanation": "Si le roi atteint une case clé devant le pion, il peut écarter le roi adverse. Pousser le pion trop tôt risque de lui fermer cet accès."
    },
    "application": {
      "prompt": "Un pion blanc est en e3. Quelle case se trouve deux rangées devant lui sur sa colonne ?",
      "choices": [
        "e5",
        "e4",
        "d5"
      ],
      "correct": 0,
      "explanation": "e4 se trouve à une rangée. En e5 le roi peut préparer le passage tout en laissant au pion de la place."
    }
  },
  {
    "id": "end-carre-pion",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Entrer dans le carré du pion",
    "theory": "Le carré du pion permet d’estimer si un roi peut rattraper un pion libre et sans soutien. Son côté mesure le nombre de pas qui restent au pion.",
    "method": "Un pion noir en b4 a trois coups jusqu’à b1. Son carré s’étend jusqu’à la colonne e. Le roi en f2 peut encore y entrer si c’est son tour.",
    "trap": "Un premier double pas, une case contrôlée ou un roi qui protège la promotion peuvent changer le calcul. Joue la course jusqu’au bout.",
    "tasks": [
      {
        "fen": "8/8/8/8/1p6/8/5K2/7k w - - 0 1",
        "prompt": "Entre dans le carré du pion en diagonale. Rapproche-toi de sa colonne et de sa rangée en même temps.",
        "answers": [
          "f2e3"
        ],
        "goal": "moves",
        "explanation": "Un pion noir en b4 a trois coups jusqu’à b1. Son carré s’étend jusqu’à la colonne e. Le roi en f2 peut encore y entrer si c’est son tour."
      },
      {
        "fen": "7K/5k2/8/1P6/8/8/8/8 b - - 0 1",
        "prompt": "Entre dans le carré du pion en diagonale. Rapproche-toi de sa colonne et de sa rangée en même temps.",
        "answers": [
          "f7e6"
        ],
        "goal": "moves",
        "explanation": "Le roi entre dans le carré en e6. Il se rapproche à la fois du pion et de la colonne b."
      }
    ],
    "quiz": {
      "prompt": "Le roi est juste en dehors du carré d’un pion. Quelle donnée vérifier en premier ?",
      "choices": [
        "Le camp qui doit jouer",
        "La couleur de la case de promotion",
        "La valeur de la pièce choisie après promotion"
      ],
      "correct": 0,
      "explanation": "Quand le roi joue en premier, il peut parfois entrer immédiatement dans le carré. Si le pion avance avant lui, le carré rétrécit d’une colonne."
    },
    "application": {
      "prompt": "Pion noir en b4, roi blanc en f2. Si les Noirs jouent b3 les premiers sur un trajet dégagé, le roi peut-il encore rattraper ce pion sans aide ?",
      "choices": [
        "Oui, en jouant tout de suite en e3",
        "Non, il lui manque un temps",
        "Oui, en passant par f1"
      ],
      "correct": 1,
      "explanation": "Après b3, le carré s’arrête à la colonne d. Le roi ne peut atteindre que la colonne e en un coup."
    }
  },
  {
    "id": "pion-exterieur",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Détourner le roi avec un pion éloigné",
    "theory": "Un pion passé éloigné oblige souvent le roi ennemi à choisir entre deux ailes. Il peut aussi courir seul à la promotion.",
    "method": "Compare les pas du pion au trajet diagonal le plus court du roi adverse. S’il part à sa poursuite, vérifie l’accès de ton roi à l’autre aile.",
    "trap": "Un pion de bord n’a qu’une colonne voisine. Si le roi adverse atteint le coin, le gain peut disparaître.",
    "tasks": [
      {
        "fen": "8/6k1/8/P7/8/8/4K3/8 w - - 0 1",
        "prompt": "Fais progresser le pion de bord avant que le roi adverse se rapproche.",
        "answers": [
          "a5a6"
        ],
        "goal": "moves",
        "explanation": "Compare les pas du pion au trajet diagonal le plus court du roi adverse. S’il part à sa poursuite, vérifie l’accès de ton roi à l’autre aile."
      },
      {
        "fen": "8/4k3/8/8/p7/8/6K1/8 b - - 0 1",
        "prompt": "Fais progresser le pion de bord avant que le roi adverse se rapproche.",
        "answers": [
          "a4a3"
        ],
        "goal": "moves",
        "explanation": "Compare les pas du pion au trajet diagonal le plus court du roi adverse. S’il part à sa poursuite, vérifie l’accès de ton roi à l’autre aile."
      }
    ],
    "quiz": {
      "prompt": "Quel est le but d’un pion passé éloigné lorsque le roi adverse peut le rattraper ?",
      "choices": [
        "Forcer la promotion dans tous les cas",
        "Attirer le roi loin d’une seconde cible",
        "Maintenir le roi adverse au centre"
      ],
      "correct": 1,
      "explanation": "En allant arrêter un pion de bord, le roi adverse s’éloigne de l’autre aile. Ton roi peut en profiter pour attaquer les pions laissés seuls."
    },
    "application": {
      "prompt": "Pion blanc en a5, trajet libre. Combien de coups lui faut-il pour obtenir une dame ?",
      "choices": [
        "Trois",
        "Deux",
        "Quatre"
      ],
      "correct": 0,
      "explanation": "Il avance en a6, en a7 puis en a8. Le troisième coup inclut la promotion."
    }
  },
  {
    "id": "end-pion-course",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Calculer la course aux promotions",
    "theory": "Dans une course de pions, compte les coups de chaque camp puis vérifie si la première promotion donne échec. Cet échec peut retarder la seconde.",
    "method": "Après la promotion, cherche si la nouvelle dame peut capturer le pion adverse, contrôler sa case d’arrivée ou continuer par un échec.",
    "trap": "Arriver premier ne garantit pas la victoire. Imagine aussi une promotion adverse avec échec ou une prise de ta nouvelle pièce.",
    "tasks": [
      {
        "fen": "k7/6P1/8/8/8/p7/8/7K w - - 0 1",
        "prompt": "Gagne un temps dans la course en faisant dame avec échec.",
        "answers": [
          "g7g8q"
        ],
        "goal": "moves",
        "explanation": "La nouvelle dame donne échec sur toute la rangée. L’adversaire doit y répondre avant de pouvoir pousser son pion."
      },
      {
        "fen": "7k/8/P7/8/8/8/6p1/K7 b - - 0 1",
        "prompt": "Gagne un temps dans la course en faisant dame avec échec.",
        "answers": [
          "g2g1q"
        ],
        "goal": "moves",
        "explanation": "La nouvelle dame donne échec sur toute la rangée. L’adversaire doit y répondre avant de pouvoir pousser son pion."
      }
    ],
    "quiz": {
      "prompt": "Pourquoi une promotion avec échec fait-elle souvent gagner un temps ?",
      "choices": [
        "Elle donne le droit de rejouer immédiatement",
        "Elle retire le droit de promotion adverse",
        "Elle impose une parade avant une autre menace"
      ],
      "correct": 2,
      "explanation": "Le camp en échec doit parer la menace dès son prochain coup. Sa propre promotion peut attendre, sauf si elle supprime aussi l’échec."
    },
    "application": {
      "prompt": "Les deux pions sont à une case de la promotion. Ta dame apparaît avec échec. Que doit faire l’adversaire ?",
      "choices": [
        "Toujours promouvoir immédiatement",
        "Parer l’échec, éventuellement en promouvant si cela le neutralise",
        "Toujours déplacer son roi"
      ],
      "correct": 1,
      "explanation": "La réponse doit supprimer l’échec. Une promotion adverse ne convient que si elle y parvient."
    }
  },
  {
    "id": "end-promotion-choix",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Sous-promotion avec échec",
    "theory": "La sous-promotion en cavalier permet un échec impossible à la dame. Il faut ensuite comparer ce que gagne réellement cet échec.",
    "method": "Une fois le pion arrivé en e8, le cavalier peut attaquer le roi f6. D’autres promotions peuvent être meilleures si le saut ne rapporte rien.",
    "trap": "Un échec spectaculaire peut mener à une nulle alors qu’une dame gagnerait. Ici, on travaille la géométrie du saut.",
    "tasks": [
      {
        "fen": "8/p3P3/5k2/8/8/8/8/7K w - - 0 1",
        "prompt": "Trouve l’unique promotion qui donne échec par un saut.",
        "answers": [
          "e7e8n"
        ],
        "goal": "moves",
        "explanation": "Une fois le pion arrivé en e8, le cavalier peut attaquer le roi f6. D’autres promotions peuvent être meilleures si le saut ne rapporte rien."
      },
      {
        "fen": "7k/8/8/8/8/5K2/P3p3/8 b - - 0 1",
        "prompt": "Trouve l’unique promotion qui donne échec par un saut.",
        "answers": [
          "e2e1n"
        ],
        "goal": "moves",
        "explanation": "La sous-promotion en cavalier permet un échec impossible à la dame. Il faut ensuite comparer ce que gagne réellement cet échec."
      }
    ],
    "quiz": {
      "prompt": "Quand choisir une sous-promotion en partie ?",
      "choices": [
        "Chaque fois qu’elle donne échec",
        "Quand la suite calculée donne un meilleur résultat",
        "Chaque fois que les dames ont été échangées"
      ],
      "correct": 1,
      "explanation": "Compare les quatre promotions en calculant la réponse adverse. Un cavalier peut donner un échec inaccessible à la dame et une tour peut éviter un pat."
    },
    "application": {
      "prompt": "Pion blanc e7, roi noir f6 et dame noire c7. Quelle promotion attaque les deux pièces à la fois ?",
      "choices": [
        "Dame en e8",
        "Tour en e8",
        "Cavalier en e8"
      ],
      "correct": 2,
      "explanation": "Depuis e8, le cavalier atteint f6 et c7. La réponse à l’échec peut laisser la dame en prise."
    }
  },
  {
    "id": "tour-derriere",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Maintenir le soutien de la tour",
    "theory": "La tour derrière son pion passé peut le défendre sur plusieurs cases successives sans devoir bouger.",
    "method": "Vise la colonne du pion depuis l’arrière. Imagine deux poussées de suite et vérifie que le rayon de la tour reste libre.",
    "trap": "Si ton roi s’intercale sur cette colonne, la tour ne protège plus le pion au-delà de lui.",
    "tasks": [
      {
        "fen": "2k5/8/8/4P3/8/8/8/R6K w - - 0 1",
        "prompt": "Place la tour pour continuer à défendre ton pion après chacune de ses deux prochaines poussées.",
        "answers": [
          "a1e1"
        ],
        "goal": "moves",
        "explanation": "Vise la colonne du pion depuis l’arrière. Imagine deux poussées de suite et vérifie que le rayon de la tour reste libre."
      },
      {
        "fen": "r6k/8/8/8/4p3/8/8/2K5 b - - 0 1",
        "prompt": "Place la tour pour continuer à défendre ton pion après chacune de ses deux prochaines poussées.",
        "answers": [
          "a8e8"
        ],
        "goal": "moves",
        "explanation": "La tour derrière son pion passé peut le défendre sur plusieurs cases successives sans devoir bouger."
      }
    ],
    "quiz": {
      "prompt": "La tour reste derrière le pion qui avance. Que se passe-t-il si la ligne reste libre ?",
      "choices": [
        "Elle doit avancer d’autant pour le défendre",
        "Elle défend encore le pion",
        "Elle cesse de le défendre dès qu’ils ne sont plus voisins"
      ],
      "correct": 1,
      "explanation": "En avançant, le pion libère sa case de départ. La tour continue donc de le défendre sur la même colonne tant qu’aucune pièce ne s’interpose."
    },
    "application": {
      "prompt": "Tour blanche en e1, pion blanc en e6. Quel placement du roi blanc coupe le soutien de la tour ?",
      "choices": [
        "Roi en d5",
        "Roi en f5",
        "Roi en e4"
      ],
      "correct": 2,
      "explanation": "e4 se trouve exactement entre e1 et e6. Toute pièce placée sur ce segment interrompt la protection."
    }
  },
  {
    "id": "v5-tour-pion-passe",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Préparer les deux derniers pas du pion",
    "theory": "À deux pas de la promotion, un pion a besoin que son trajet reste libre. Une tour placée derrière lui soutient la poussée à distance.",
    "method": "Projette la tour sur la colonne du pion et vérifie que son rayon atteindra encore le pion sur l’avant-dernière rangée.",
    "trap": "Une tour devant son pion peut occuper sa case de promotion. Compte le temps nécessaire pour la dégager.",
    "tasks": [
      {
        "fen": "7k/8/4P3/8/8/8/8/R5K1 w - - 0 1",
        "prompt": "Prépare l’avant-dernière poussée en plaçant la tour derrière le pion, sans avancer le pion.",
        "answers": [
          "a1e1"
        ],
        "goal": "moves",
        "explanation": "Projette la tour sur la colonne du pion et vérifie que son rayon atteindra encore le pion sur l’avant-dernière rangée."
      },
      {
        "fen": "r5k1/8/8/8/8/4p3/8/7K b - - 0 1",
        "prompt": "Prépare l’avant-dernière poussée en plaçant la tour derrière le pion, sans avancer le pion.",
        "answers": [
          "a8e8"
        ],
        "goal": "moves",
        "explanation": "Projette la tour sur la colonne du pion et vérifie que son rayon atteindra encore le pion sur l’avant-dernière rangée."
      }
    ],
    "quiz": {
      "prompt": "Ta tour est en e1. Ton pion passe de e6 à e7. Si la colonne reste dégagée entre eux, comment la tour peut-elle encore le défendre ?",
      "choices": [
        "Elle doit suivre le pion en e6",
        "Elle peut rester en e1",
        "Elle doit passer en e8"
      ],
      "correct": 1,
      "explanation": "Après la poussée en e7, la case e6 est libre. La tour en e1 défend désormais e7 et pourra soutenir la pièce promue sur e8."
    },
    "application": {
      "prompt": "Tour blanche en e1, pion blanc en e7, colonne libre entre eux. Que fait déjà la tour ?",
      "choices": [
        "Elle protège e8 à travers le pion",
        "Elle bloque la promotion",
        "Elle protège e7 derrière le pion"
      ],
      "correct": 2,
      "explanation": "Le rayon de la tour s’arrête à la première pièce, ici le pion e7. Après son avance, la portée de la tour s’allonge."
    }
  },
  {
    "id": "end-tour-coupe",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Couper le roi adverse",
    "theory": "Une tour peut interdire au roi adverse de franchir une rangée ou une colonne. Cette barrière permet à ton roi de se rapprocher.",
    "method": "Choisis la ligne à couper puis place la tour assez loin du roi adverse. Avance ensuite ton roi pendant que la tour contrôle la ligne.",
    "trap": "Un échec inutile peut repousser le roi du mauvais côté. Vérifie que le roi adverse reste séparé de la zone importante.",
    "tasks": [
      {
        "fen": "4k3/8/8/8/8/8/8/R3K3 w - - 0 1",
        "prompt": "Place la tour sur la cinquième rangée à partir de ton camp pour couper le roi adverse du centre de ton côté.",
        "answers": [
          "a1a5"
        ],
        "goal": "moves",
        "explanation": "Choisis la ligne à couper puis place la tour assez loin du roi adverse. Avance ensuite ton roi pendant que la tour contrôle la ligne."
      },
      {
        "fen": "r3k3/8/8/8/8/8/8/4K3 b - - 0 1",
        "prompt": "Place la tour sur la cinquième rangée à partir de ton camp pour couper le roi adverse du centre de ton côté.",
        "answers": [
          "a8a4"
        ],
        "goal": "moves",
        "explanation": "Choisis la ligne à couper puis place la tour assez loin du roi adverse. Avance ensuite ton roi pendant que la tour contrôle la ligne."
      }
    ],
    "quiz": {
      "prompt": "Comment la tour coupe-t-elle le roi à distance ?",
      "choices": [
        "En restant toujours sur sa case de départ",
        "En tenant une ligne qu’il ne peut pas traverser",
        "En donnant obligatoirement échec à chaque coup"
      ],
      "correct": 1,
      "explanation": "Une tour qui contrôle toute une rangée force le roi à rester de l’autre côté tant qu’il ne peut ni s’abriter derrière un obstacle ni la prendre."
    },
    "application": {
      "prompt": "Une tour blanche est en a5 et le roi noir en e7. Quelle case sur la colonne e la tour interdit-elle si la cinquième rangée est libre ?",
      "choices": [
        "e6",
        "e5",
        "e7"
      ],
      "correct": 1,
      "explanation": "La tour attaque e5 sur toute la largeur du plateau. e6 reste du côté du roi noir."
    }
  },
  {
    "id": "end-tour-vs-pion",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Tour contre pion avancé",
    "theory": "Pour arrêter un pion avancé avec une tour, contrôle d’abord la case de promotion. Choisis ensuite entre blocage, prise et échecs à distance.",
    "method": "Depuis la première rangée, place la tour sur la colonne du pion. Si le roi adverse reste loin, tu pourras prendre le pion sans perdre ta tour.",
    "trap": "Une prise précipitée d’un pion défendu peut coûter la tour. Examine les cases contrôlées par le roi adverse.",
    "tasks": [
      {
        "fen": "7k/8/8/8/8/3p4/8/R6K w - - 0 1",
        "prompt": "Amène la tour sur la case de promotion du pion adverse pour lui barrer la route.",
        "answers": [
          "a1d1"
        ],
        "goal": "moves",
        "explanation": "Depuis la première rangée, place la tour sur la colonne du pion. Si le roi adverse reste loin, tu pourras prendre le pion sans perdre ta tour."
      },
      {
        "fen": "r6k/8/3P4/8/8/8/8/7K b - - 0 1",
        "prompt": "Amène la tour sur la case de promotion du pion adverse pour lui barrer la route.",
        "answers": [
          "a8d8"
        ],
        "goal": "moves",
        "explanation": "Depuis la première rangée, place la tour sur la colonne du pion. Si le roi adverse reste loin, tu pourras prendre le pion sans perdre ta tour."
      }
    ],
    "quiz": {
      "prompt": "Où une tour peut-elle bloquer un pion avancé ?",
      "choices": [
        "Sur une colonne voisine sans viser son trajet",
        "Sur sa trajectoire, devant lui",
        "Sur une diagonale sans contrôler sa colonne"
      ],
      "correct": 1,
      "explanation": "Une tour placée devant un pion l’empêche d’avancer car le pion ne prend pas tout droit. Vérifie si le roi adverse peut venir chasser la tour."
    },
    "application": {
      "prompt": "Tour blanche d1 et pion noir d2 protégé par le roi noir e3. Que risque la tour après Txd2 si aucun Blanc ne protège d2 ?",
      "choices": [
        "Le roi noir peut la reprendre",
        "Le pion peut encore promouvoir",
        "Le roi noir est obligé de reculer"
      ],
      "correct": 0,
      "explanation": "Le roi e3 contrôle d2 en diagonale. Il peut y prendre une tour sans défense si son roi reste en sécurité."
    }
  },
  {
    "id": "end-maitrise-pat",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Distinguer le mat du pat",
    "theory": "Le pat survient quand le camp au trait n’a aucun coup légal et que son roi n’est pas en échec. Il peut transformer un gain en nulle.",
    "method": "Dans une finale de dame, compte les cases de fuite après le coup envisagé. Si elles disparaissent toutes, vérifie que le roi est attaqué ou qu’un autre coup légal existe.",
    "trap": "Le roi adverse peut être immobilisé alors qu’un pion adverse peut encore avancer. Il faut examiner tout le camp au trait.",
    "tasks": [
      {
        "fen": "k7/4Q3/1K6/8/8/8/8/8 w - - 0 1",
        "prompt": "Termine la partie par un mat de dame en évitant le pat.",
        "answers": [
          "e7b7"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      },
      {
        "fen": "8/8/8/8/8/1k6/4q3/K7 b - - 0 1",
        "prompt": "Termine la partie par un mat de dame en évitant le pat.",
        "answers": [
          "e2b2"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      }
    ],
    "quiz": {
      "prompt": "Le roi est hors d’échec et son camp n’a plus aucun coup légal. Comment la partie se termine-t-elle ?",
      "choices": [
        "Nulle par pat",
        "Défaite du roi immobilisé",
        "Victoire du camp qui a la dame"
      ],
      "correct": 0,
      "explanation": "Pour confirmer le pat, vérifie d’abord que le roi est hors d’échec, puis que son camp ne dispose d’aucun coup légal, même avec un pion."
    },
    "application": {
      "prompt": "Roi noir seul en h8, roi blanc g6 et dame blanche f7. Aux Noirs de jouer, quel est le résultat ?",
      "choices": [
        "Pat",
        "Échec et mat",
        "Le roi peut jouer en g8"
      ],
      "correct": 0,
      "explanation": "La dame contrôle g8 et g7, le roi blanc contrôle h7 et g7. Aucune pièce blanche ne donne échec en h8."
    }
  },
  {
    "id": "end-mat-coordination",
    "level": 3,
    "category": "end",
    "phase": "end",
    "title": "Coordonner roi et tour au bord",
    "theory": "Pour mater avec roi et tour, le roi allié ferme les issues vers l’intérieur et la tour attaque la ligne de bord.",
    "method": "Quand le roi ennemi est au bord, cherche une position où ton roi contrôle les cases de fuite de la rangée voisine. Garde la tour à distance.",
    "trap": "Une tour qui donne échec trop tôt peut laisser le roi s’échapper vers le centre. Termine d’abord le travail du roi.",
    "tasks": [
      {
        "fen": "k7/8/1K6/8/8/8/8/7R w - - 0 1",
        "prompt": "Utilise les cases contrôlées par ton roi pour donner mat avec la tour sur la rangée du fond.",
        "answers": [
          "h1h8"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      },
      {
        "fen": "7r/8/8/8/8/1k6/8/K7 b - - 0 1",
        "prompt": "Utilise les cases contrôlées par ton roi pour donner mat avec la tour sur la rangée du fond.",
        "answers": [
          "h8h1"
        ],
        "goal": "mate",
        "explanation": "Le roi subit un échec. Il ne peut ni s’échapper, ni éliminer l’attaque par une prise ou une interposition."
      }
    ],
    "quiz": {
      "prompt": "Quel travail revient au roi dans un mat de roi et tour ?",
      "choices": [
        "Donner seul l’échec final",
        "Fermer les sorties vers le centre",
        "Rester systématiquement derrière la tour"
      ],
      "correct": 1,
      "explanation": "La tour contrôle la ligne où se trouve le roi adverse. Ton roi doit lui retirer les cases voisines par lesquelles il pourrait quitter le bord."
    },
    "application": {
      "prompt": "Roi noir en a8 et roi blanc en b6. Quelles sorties sont déjà fermées par le roi blanc ?",
      "choices": [
        "a7 et b8",
        "a7 et b7",
        "b7 et b8"
      ],
      "correct": 1,
      "explanation": "Le roi blanc contrôle a7 et b7. La tour doit attaquer a8 tout en retirant b8."
    }
  }
];
// Les niveaux sont des recommandations pédagogiques, pas des seuils certifiés.
function suggestedLevel(elo){return Number.isFinite(elo)&&elo>=1500?3:Number.isFinite(elo)&&elo>=1000?2:1;}
function recommend(progress={},elo=null,focus={}){
 const level=suggestedLevel(elo),left=lessons.filter(l=>(progress[l.id]?.best||0)<3);
 const pool=left.filter(l=>l.level===level);const candidates=pool.length?pool:left;
 const distance=l=>10*Math.abs(l.level-level)-(progress[l.id]?.attempts?2:0);
 const near=[...left].sort((a,b)=>distance(a)-distance(b));
 if(!focus.theme&&!focus.priority)return near[0]||null;
 return near.find(l=>focus.theme&&l.theme===focus.theme)||candidates.find(l=>focus.priority&&l.phase===focus.priority)||near.find(l=>focus.priority&&l.phase===focus.priority)||candidates[0]||null;
}
function evaluate(Chess,task,uci){
 if(typeof uci!=='string'||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci))return false;
 const c=new Chess(task.fen),m=c.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||undefined});
 return !!m&&m.promotion===uci[4]&&(task.goal==='mate'?c.in_checkmate():task.answers.includes(uci));
}
const categories={rules:'Règles et déplacements',open:'Ouvertures',tactics:'Tactique',strategy:'Stratégie',end:'Finales'};
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function catalog(progress={},filters={}){
 const q=norm(filters.query), chosen=lessons.filter(l=>{
 const p=progress[l.id],status=p?.best===3?'done':p?.attempts?'review':'new';
 return (!filters.level||filters.level==='all'||String(l.level)===String(filters.level))&&(!filters.category||filters.category==='all'||l.category===filters.category)&&(!filters.status||filters.status==='all'||status===filters.status)&&(!q||norm(l.title+' '+categories[l.category]+' '+l.theory+' '+l.method+' '+l.trap).includes(q));
 });
 return [1,2,3].map(level=>({level,groups:Object.entries(categories).map(([id,label])=>({id,label,lessons:chosen.filter(l=>l.level===level&&l.category===id)})).filter(g=>g.lessons.length)})).filter(g=>g.groups.length);
}
function learningPath(progress={},elo=null,focus={},selection={}){
 const chosen=selection.level&&selection.level!=='auto'?Number(selection.level):null;
 const category=selection.category&&selection.category!=='auto'?selection.category:null;
 const lv=chosen||suggestedLevel(elo);
 const pool=lessons.filter(l=>(progress[l.id]?.best||0)<3&&(!chosen||l.level===chosen)&&(!category||l.category===category));
 const score=l=>Math.abs(l.level-lv)*10-(focus.theme&&l.theme===focus.theme?4:0)-(focus.priority&&l.phase===focus.priority?2:0)-(progress[l.id]?.attempts?1:0);
 const ordered=pool.sort((a,b)=>score(a)-score(b));
 if(!chosen&&!category){const first=recommend(progress,elo,focus),i=ordered.indexOf(first);if(i>0)ordered.unshift(...ordered.splice(i,1));}
 return ordered.slice(0,6);
}
function examQuestions(level,attempt=0){
 if(![1,2,3].includes(level)||!Number.isSafeInteger(attempt)||attempt<0)return [];
 const pool=lessons.filter(l=>l.level===level);
 // Interleave themes; rotate deterministically on a new completed attempt.
 const groups=Object.keys(categories).map(c=>pool.filter(l=>l.category===c));
 const interleaved=[];for(let i=0;i<Math.max(...groups.map(g=>g.length));i++)for(const g of groups)if(g[i])interleaved.push(g[i]);
 const offset=(attempt*7)%interleaved.length;
 return Array.from({length:10},(_,i)=>{
  const l=interleaved[(offset+i)%interleaved.length],kind=i%2===0?'board':'quiz';
  if(kind==='board')return {id:l.id,title:l.title,kind,task:l.tasks[(attempt+i/2)%2]};
  // Rotate options while preserving the answer and original explanation.
  const q=(attempt+i)%3===1?l.application:l.quiz,shift=(attempt+i)%q.choices.length;
  return {id:l.id,title:l.title,kind,quiz:{...q,choices:q.choices.slice(shift).concat(q.choices.slice(0,shift)),correct:(q.correct-shift+q.choices.length)%q.choices.length}};
 });
}
return {lessons,suggestedLevel,recommend,evaluate,categories,catalog,learningPath,examQuestions};
});
