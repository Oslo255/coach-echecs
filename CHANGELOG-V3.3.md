# V3.3 — symboles de qualité des coups
- Petit symbole en bas à droite de la case d'arrivée, avec un libellé accessible : théorique (catalogue local), meilleur coup, acceptable, imprécision, erreur, gaffe, mat, solution d'exercice ou non évalué.
- Revue complète : marqueurs issus du classement pédagogique existant, y compris les meilleurs coups et les coups acceptables ; une erreur détectée par Stockfish est prioritaire sur le répertoire.
- Analyse libre : classement du coup sélectionné hors répertoire par deux évaluations à profondeur 12, lorsque le moteur est activé. Calcul annulé si l'utilisateur change de position ; pas de diagnostic si la profondeur est insuffisante. Affichage du mat immédiat.
- Entraînement guidé : réutilise le classement du coach pour les coups du joueur ; mode sans aide préservé. Les autres coups non évalués ne sont pas présentés comme des meilleurs coups.
- Ouvertures : distinction entre catalogue théorique et répertoire personnel ; exercices : solution validée, non pas preuve d'optimalité. Finales : marqueur neutre ou mat, aucune analyse supplémentaire ne ralentit le jeu.
- Pas de changement du barème de progression ni de schéma de sauvegarde. Cache v5.4. Vérification visuelle sur Android réel à faire.
