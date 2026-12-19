# V4.7 — Parcours de maîtrise des finales
- 12 nouvelles positions réparties en trois niveaux, quatre thèmes : mats, pions, tours, défense. Les 19 finales classiques restent accessibles, avec leurs acquis et trophées.
- Deux questions spécifiques à chaque position, réponses expliquées, puis vraie partie contre Stockfish jusqu'au mat ou à l'objectif défensif. Une promotion ne suffit pas pour gagner les nouveaux exercices de conversion. Les indices et reprises sont disponibles en cours, pas en examen.
- Trois examens de maîtrise : quatre positions réfléchies horizontalement, sans conseils, analyse, annulation ni reprise. Quatre objectifs atteints valident le niveau. Quitter interrompt l'examen ; un résultat partiel n'est pas enregistré.
- Trophées pour les cours réussis (argent avec aide, or sans aide) et examens complets, progression et meilleurs scores sauvegardés par profil, sans ajout artificiel d'XP ou d'Elo. 
- Les défis défensifs demandent soit une nulle réelle, soit 10, 12 ou 15 tours complets sans perdre. Tenir cette durée ne prouve pas une nulle théorique. Les finales classiques de défense ne sont plus validées avant la dernière réponse de Stockfish. En cas de coup moteur invalide ou interruption, la position et l'historique exacts sont restaurés sans résultat ; l'annulation conserve l'historique.
- 9 positions de victoire avec évaluation positive du joueur par Stockfish 18 à profondeur 18, 3 défenses proches de l'équilibre (voir tests/FINALES-V4.7.txt). Cette analyse ne constitue pas une preuve de tablebases ni une garantie de résultat.
- Cache 6.8 et kit Android indicatif version 4.7/470. Pas de fichier AAB généré.
## Vérification
112 tests JavaScript, 2 tests Python. Binaire Chromium absent : recette navigateur mise à jour mais non exécutée. Validation visuelle sur appareil réel à effectuer avant Play Store.
