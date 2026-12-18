# Coach d'échecs 2.5 bêta — coach personnalisé

- Accueil : le coach propose en priorité une correction issue des parties personnelles, si disponible dans la phase identifiée. Sinon il conserve les recommandations existantes. Accès direct à l'analyse des parties personnelles non encore analysées (par lots de 10).
- Plan adaptatif : le temps de tactique augmente si des corrections personnelles sont disponibles, sans dépasser le budget journalier total.
- Problèmes personnels : filtres par phase (ouvertures, milieu, finales) et état (à travailler, nouveaux, révisions échues, tous). Révisions dues en premier, puis gravité estimée de l'erreur. Les anciennes corrections restent accessibles, même sans échéance. Le rejeu volontaire de corrections déjà travaillées est sans Elo ni XP et ne change pas leur échéance. Le mode « Tous » est libre, sans XP.
- Après la résolution ou la consultation de la solution, une correction nouvellement générée montre le coup réellement joué, le coup recommandé et l'évolution de l'indice pédagogique Stockfish. Le détail est masqué avant la résolution. Les anciennes corrections ne contiennent pas forcément ces informations : elles peuvent être enrichies par une nouvelle analyse compatible, sans effacer leur historique.
- Diagnostic cohérent avec les dernières analyses personnelles : nombre d'erreurs majeures par phase, dénominateur, comparaison indicative des deux groupes d'analyses (au moins 3 parties et 30 coups évalués par groupe). Aucun diagnostic définitif sur un petit échantillon ; ordre des analyses, pas date des parties, pas de mesure de causalité.
- Sauvegardes des versions antérieures compatibles. Aucun envoi de progression vers un service distant. Cache PWA renouvelé ; données échiquéennes et fonctionnalités V2.4 conservées.

## Vérification

`node --test tests/regression.cjs` : 37/37 tests réussis, notamment l'extraction d'une correction légale, le filtrage, la révision, le rejeu sans récompense, le bilan du coach et la validation des sauvegardes. Stockfish 18 réel testé en processus Node et navigation avec DOM simulé. Pas de test sur un appareil Android ni d'import réel Chess.com dans cette version.
