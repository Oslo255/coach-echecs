# Mon ouverture

Cette mise à jour de Coach d’échecs part de la branche `Save` au commit `77128258ead3481e616aa26f0b4b48b6c767372a`. Le cache local passe de `v7.9-ouvertures` à `v7.10-ouverture-guidee`.

## Ce que voit le joueur

- **Pratique → Ouvertures** ouvre l’échiquier. Le joueur peut changer de couleur. Le programme du jour et le bilan de la semaine ouvrent le même exercice.
- **Apprendre**. Une seule flèche montre le coup. Après le premier passage, le joueur rejoue la même séquence de mémoire. Un autre coup légal entraîne un nouvel essai. Le coach évite de qualifier ce coup de gaffe.
- **Les Noirs ont joué autrement** permet de reproduire la réponse adverse sur l’échiquier. **Annuler** remet le coup du coach. Le fonctionnement est identique avec les Noirs.
- **Options** donne accès au redémarrage, à la longueur et aux outils avancés. Les anciens modes, les examens, l’arbre et les répertoires restent disponibles. Pour revenir, utiliser **Retour à mon ouverture**. Si les réglages ou le répertoire ont changé, l’exercice est recalculé.

## Comment le coach choisit

Le parcours tient compte du répertoire sélectionné et des ouvertures habituelles. Si le joueur possède un répertoire personnel vérifié, les lignes du catalogue peuvent compléter les réponses manquantes. Sans historique, le répertoire par défaut et le niveau disponible servent de point de départ.

À chaque tour du joueur, le coach retient un seul coup avant de considérer les réponses adverses. Les coups du répertoire personnel vérifié passent en premier, suivis du livre et des prolongements. Entre coups de même priorité, le coach prend en compte les habitudes documentées par au moins trois parties à cet endroit. La fréquence est pondérée par le score des parties, lissé par deux points sur quatre parties fictives. Les égalités suivent l’ordre du livre. Les réponses adverses sont ordonnées par fréquence observée. Ces indices pédagogiques ne garantissent pas le meilleur coup théorique.

Seules les parties terminées du joueur, avec la bonne couleur et un départ standard, alimentent les comparaisons de coups. Le rapprochement suit l’ordre exact des coups. Les transpositions issues de chemins différents ne sont pas fusionnées de façon générale.

En mode progressif, chaque parcours commence par cinq coups du joueur, puis s’allonge selon les paliers existants jusqu’à la profondeur correspondant à l’Elo. Une longueur fixe peut atteindre 50 coups. Une ligne personnelle plus courte s’arrête au dernier coup disponible. Les prolongements sont des exemples de jeu. Dix suites du catalogue comportant des répétitions ont une fin distincte réservée au parcours guidé, complétée avec Stockfish 18 lite à profondeur 15. Le contenu d’origine reste disponible dans la bibliothèque.

## Progression et limites

- La progression utilise les enregistrements existants de profondeur avec une clé propre à la couleur et à la suite exacte. Les débuts communs sont mémorisés une seule fois. La première séance guidée compte comme un travail avec aide. Les séances réussies de mémoire programment les révisions. Les anciens examens et trophées restent distincts.
- Hors répertoire, le moteur local vérifie une seule suite, limitée à trois coups du joueur et à la place restante. Cette exploration ne valide aucune ligne du répertoire. Si le calcul est interrompu, le coach invite à reprendre. Une réponse tardive est ignorée après un changement d’écran ou d’exercice.
- La mise à jour ne change ni l’authentification ni la base de données. Elle ne crée aucun service externe.

## Vérification

Les tests Node couvrent les parcours, les réponses adverses, le stockage et la navigation simulée. La recette Playwright dans `tests/openings-browser.py` vérifie les interactions et plusieurs largeurs d’écran avec une session fictive. Pour la lancer, utiliser un serveur local sur le port 8765, Playwright et un navigateur Chromium installé. La variable `CHROMIUM_PATH` permet d’en choisir le chemin.
