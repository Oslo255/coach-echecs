# V2.9 bêta — coach hebdomadaire

## Nouveau
- Plan du lundi au dimanche, par défaut lundi–vendredi. Chaque jour choisi dispose du temps du profil, réparti en deux activités selon le classement de partie connu, l'objectif et les erreurs observées. Sans classement connu, programme équilibré ; aucun Elo Chess.com estimé à partir de l'Elo tactique interne. Séance ciblée proposée en alternative au plan quotidien complet de la V2.8.
- Modification des jours, de la priorité (automatique, ouverture, milieu, finale) et des cibles de problèmes, variantes, finales et analyses (0–200, 0 désactive l'objectif). Les objectifs sont propres au profil, exportés et restaurables. Les changements s'appliquent immédiatement à la semaine en cours.
- Comparaison des mêmes jours de la semaine précédente et de la semaine en cours, aujourd'hui inclus (jour partiel). Activités enregistrées, jours actifs, Elo tactique interne relevé, tentatives résolues sans aide ni erreur, analyses personnelles et taux d'erreurs majeures. Variations des taux affichées uniquement avec au moins 10 tentatives par période ou 3 parties et 30 coups évalués par période.
- Faiblesses récurrentes : phase avec 3 erreurs majeures minimum dans 2 parties distinctes, au moins 12 coups évalués, taux d'erreur >= 10 %, sur les dix dernières parties personnelles analysées. Thèmes tactiques : minimum huit exercices et taux de réussite inférieur à 65 %, avec trois échecs minimum. Ces seuils sont des heuristiques pédagogiques, pas un diagnostic scientifique.
- Liens directs vers corrections, exercices ciblés, finales ou analyses. Les recommandations d'ouverture respectent le répertoire choisi ; révisions échues en premier, puis fréquence de correspondance exacte du début de variante dans les 100 dernières parties personnelles, puis maîtrise. En l'absence de correspondance, suggestion de révision présentée comme telle.
- Cache v5.0, anciens profils et données échiquéennes conservés.

## Limites
- Les durées proposées ne sont pas mesurées. Les compteurs de jours et d'activités sont ceux de l'application (répétitions comprises, pas de minuterie). Le bilan des tentatives est limité aux 3 000 dernières, celui des analyses aux 100 dernières parties distinctes à leur date de dernière analyse. Les phases d'erreurs ne sont pas des motifs tactiques détectés automatiquement dans des parties. Le moteur ne prédit pas de gain Elo. Les comparaisons du début exact de variante ne reconnaissent pas toutes les transpositions.
- Aucun compte cloud, aucune nouvelle requête externe. Aucun test visuel ou tactile sur téléphone réel effectué ; parcours contrôlés avec DOM simulé et tests de logique, Stockfish réel.
- 55 tests réussis, anciennes sauvegardes testées, 5905 problèmes, 74 variantes, 19 finales et 12 cours conservés.
