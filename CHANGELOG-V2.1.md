# Coach d'échecs 2.1 bêta — analyse pédagogique

- Revue de partie : indice de position 0–100 calculé par 50 + 50 × tanh(centipions / 400), du point de vue du joueur. Les mats signés utilisent les extrêmes. Cet indice heuristique n'est ni une probabilité de victoire ni la précision Chess.com. Les seuils de perte sont 5, 12 et 25 points. Les recherches qui n'atteignent pas la profondeur demandée ne sont pas classées.
- Conseils par coup : meilleur coup Stockfish, variante légale, faits vérifiables (prise, échec, promotion, roque), conseils génériques selon la phase. Navigation entre les erreurs importantes. Indice de qualité interne agrégé par camp.
- Coach : diagnostic pondéré par le nombre de coups sur les dix dernières parties personnelles analysées (au moins 12 coups par phase pour une priorité), thèmes avec au moins huit tentatives observées, accès direct à une activité. Les bilans sont enregistrés localement, jusqu'à 100 parties. Les parties déjà analysées avant cette version peuvent être revues manuellement pour alimenter ces nouveaux indicateurs.
- Exercices : critères historiques conservés, erreurs majeures du nouvel indice également prises en compte, contrôle de légalité des solutions et exclusion des évaluations trop peu profondes.
- Correction confirmée : les échéances et tentatives en millisecondes depuis 2001 pouvaient être refusées à la restauration ; les horodatages modernes sont désormais acceptés.
- Conservation du format de données V2 et des ressources existantes. Version de cache incrémentée.

## Vérification
22 tests automatisés, dont démarrage/navigation et revue avec DOM et moteur simulés, règles et base intacte, Stockfish 18 réel en Node, validation des sauvegardes. Aucun nouveau service externe, aucune API IA payante. Les tests Android et navigateur réel restent à réaliser et les mentions/licences restent à finaliser avant la diffusion commerciale. Les conseils pédagogiques sont des règles locales, pas des explications exhaustives du moteur.
