# Coach d'échecs 2.7 bêta — parties d'entraînement

- Le jeu existant contre Stockfish dans Analyse devient un mode d'entraînement dédié, accessible également depuis l'accueil. Cinq réglages indicatifs du moteur (Skill Level 0, 5, 10, 15, 20), couleurs au choix, position initiale ou position FEN affichée. Les niveaux ne correspondent pas à un Elo certifié.
- Mode guidé : conseil facultatif, vérification du dernier coup à profondeur 10 (sans bloquer la progression si l'évaluation est indisponible), notification d'une capture ou d'un échec du roi. Mode sans aide : pas de variations ou de conseils pendant la partie.
- Pause et reprise : aucun coup retardé ne peut modifier la partie après une pause, une navigation ou un arrêt. Reprise manuelle en cas d'interruption du moteur. Navigation historique verrouillée pendant la partie pour préserver les coups.
- Mat, pat, matériel insuffisant, répétition, règle des 50 coups, défaite par abandon et interruption sans résultat sont distingués. Une partie arrêtée volontairement sans coup n'est pas enregistrée. Départ d'une FEN personnalisée : nouvel historique, sans répétitions précédentes. Une partie en cours reste en mémoire tant que la page n'est pas rechargée ; terminer ou arrêter pour l'enregistrer.
- Historique local par profil : jusqu'à 60 parties, avec couleur, difficulté, mode, résultat, positions rejouables, export PGN et revue pédagogique à la demande. Les exercices extraits des erreurs du joueur sont accessibles dans Problèmes, sans alimenter les statistiques ni les revues Chess.com. Aucun Elo Chess.com modifié.
- Correctif de mise en page de l'Académie : réintégrée au conteneur principal. Cache PWA renouvelé ; données et sauvegardes antérieures conservées.

## Vérification

45/45 tests automatisés réussis, avec jeux simulés (conseil, pause, reprise, mat, abandon, revue et correction), validation des résultats et sauvegardes, et coups légaux avec Stockfish réel aux niveaux 0 et 20. Pas de test intégral dans un navigateur réel ni sur Android. L'analyse pédagogique dépend des évaluations disponibles, et ne détecte pas exhaustivement toutes les menaces.
