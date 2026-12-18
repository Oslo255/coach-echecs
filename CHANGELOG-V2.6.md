# Coach d'échecs 2.6 bêta — Académie

- Nouvel onglet Académie et raccourci sur l'accueil. Les cinq sections existantes restent accessibles.
- Douze leçons originales en trois parcours : fondamentaux (centre, développement, roque, promotion), tactique (mat, fourchette, clouage, pièces en prise), stratégie et finales (colonne ouverte, opposition, pion passé, chaîne de pions).
- 24 positions interactives (deux par cours), 12 questions de compréhension, consignes, théorie, feedback et indice. Les solutions sont vérifiées par chess.js ; tous les mats légaux sont acceptés dans les exercices de mat. Les autres exercices évaluent une consigne précise, pas nécessairement le meilleur coup du moteur.
- Validation d'une compétence : 3/3 réponses trouvées du premier coup, sans indice. Après une erreur, le joueur peut réessayer et recevoir une correction. Le meilleur score et le nombre de tentatives terminées sont conservés par profil, dans les sauvegardes locales. Aucun Elo ni XP ne sont attribués aux cours afin d'éviter de confondre connaissance pédagogique et classement.
- Recommandations indicatives selon l'Elo Chess.com disponible (moins de 1000, 1000–1499, 1500 et plus), les thèmes ou phases difficiles observés et les cours non validés. Sans Elo disponible, parcours fondamentaux par défaut ; tous les cours restent librement accessibles. Les niveaux ne sont pas un test de classement certifié.
- Académie disponible hors connexion après mise en cache. Anciennes sauvegardes compatibles et données des problèmes, des variantes et des finales intactes.

## Vérification

41/41 tests automatisés réussis : positions et solutions légales, évaluation des mats, recommandations, validation de la progression, sauvegardes, navigation et parcours de cours en DOM simulé, Stockfish réel et régressions des fonctions précédentes. Pas de test visuel dans un navigateur réel ni sur un appareil Android ; l'exécutable Chromium local est absent. Pas de nouvel import réel Chess.com.
