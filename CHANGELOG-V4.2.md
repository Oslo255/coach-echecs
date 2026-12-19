# V4.2 — mon coach interactif
- Écran Coach permanent et accès direct depuis l'accueil et l'analyse. Navigation mobile à cinq destinations principales ; l'analyse reste accessible depuis le coach et l'accueil, les finales et l'académie depuis leurs groupes.
- Six questions contextualisées (faits du coup, menaces, plan, échange des dames, entraînement, choix du moteur), flèches sur l'échiquier, conseils plus ou moins détaillés, synthèse vocale française facultative.
- Corrections personnelles : jusqu'à trois coups du joueur, réponses adverses légales, référence Stockfish profondeur 15. Les autres coups sont acceptés si leur évaluation est comparable (marge 25 centipions du point de vue du joueur ; traitement spécifique des mats). Si la comparaison échoue, aucune pénalité ; une correction incomplète ne consolide pas la maîtrise. Les exemples pédagogiques commencent par leur variante enregistrée.
- Quatre indices graduels : plan, pièce, flèche, solution ; aussi dans la partie accompagnée. Les aides n'affectent pas l'Elo de problèmes ni les XP.
- Recommandations selon erreurs personnelles disponibles, erreurs récurrentes, activité et niveau, puis exercices des cours existants. Statistiques par thème à partir de trois positions distinctes ; révision à échéance, trophées permanents après trois positions chacune réussie sans aide lors de deux séances espacées. Sauvegardes historiques compatibles.
- 100 leçons approfondies, 5 905 problèmes, 84 variantes, 19 finales, examens, import PGN, classements de coups et autres fonctionnalités conservés.
- Les réponses sont fondées sur les faits et règles locales : ce n'est pas une conversation générative. La voix dépend du navigateur et de l'appareil. Les évaluations moteur sont des estimations, pas des preuves de plan ou de variante forcée.
- Cache hors ligne v6.3, version Android indicative 4.2/420. Aucun AAB ni dépôt Play Store.
## Vérification
Tests automatisés Node et Python, essai UCI Stockfish 18 (recherche restreinte profondeur 15). Recette Chromium ajoutée mais bloquée par l'absence du binaire Chromium dans l'environnement : rendu, synthèse vocale et gestes réels restent à vérifier.
