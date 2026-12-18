# Coach d'échecs 2.0 bêta — rapport de livraison

## Réalisé

- Analyse : la revue utilise le vrai FEN initial et l'historique UCI ; les coups invalides interrompent la revue au lieu d'être ignorés. La détection des répétitions utilise l'historique. Les résultats obsolètes ne sont pas appliqués après modification de la partie. Les analyses de génération et de revue ne se concurrencent plus.
- Moteur : attente de readyok, délais maximaux (recherche normale 15 s avant arrêt demandé, 3,5 s supplémentaires avant redémarrage), annulation, redémarrage après panne, priorité des coups joués et vérification des lignes UCI. Les évaluations bornées ne sont pas considérées comme définitives.
- Import PGN : validation de la légalité des coups, commentaires, variantes, résultats, métadonnées invalides, distinction entre partie terminée et non terminée. Les positions PGN avec FEN non initial restent non prises en charge par l'import de parties, mais l'éditeur FEN et sa revue fonctionnent.
- Données : migration localStorage vers un enregistrement cohérent v2, restauration validée, avertissement de quota, archives locales par pseudo lors d'un changement de profil. Les exportations concernent le profil actif uniquement. Pas de compte cloud. L'historique n'est plus tronqué automatiquement à 400 parties ; un dépassement de quota reste possible.
- Tactique : révisions espacées selon réussite/échec, récupération des problèmes ratés dans l'ancienne progression, modes classé, libre sans Elo et examen sans indice, historique de tentatives, vérification prudente des alternatives par deux recherches Stockfish à profondeur 15. Il s'agit d'une estimation du moteur, non d'une preuve de solution unique.
- Ouvertures : possibilité de suivre une autre variante du répertoire compatible avec les coups déjà joués ; découverte non comptée comme maîtrise sans aide ; indication honnête du statut de vérification Stockfish.
- Finales : nouvelle session isolée lors du changement de position ; l'objectif de promotion en dame et de défense sur un nombre de coups n'est plus présenté comme preuve de victoire ou de nulle théorique.
- Coach : plan quotidien ajusté en fonction du nombre d'erreurs observées dans les phases de jeu et des révisions tactiques échues, objectif Elo, bilan fondé sur les échantillons réellement disponibles, historique tactique sur 7 jours.
- PWA : cache limité au périmètre de l'application, ressources cohérentes, téléchargement hors ligne explicite depuis les réglages, réponses 503 en cas de ressource manquante plutôt que du HTML.
- Interface : carte coach intégrée à l'accueil, accès aux révisions, commandes de l'échiquier au clavier, libellés accessibles, respect de la préférence de réduction des animations, avertissement de stockage.
- Préparation publication : brouillon de confidentialité, inventaire de licences, textes GPL et BSD disponibles, guide de lancement local et suite de tests.

## Contrôles effectués

- 5 905 problèmes, 64 variantes et 16 finales : légalité des séquences et chargement des FEN contrôlés via chess.js ; fichiers de données originaux inchangés (empreintes SHA-256 identiques). Pas de preuve d'optimalité de chaque solution.
- Suite Node : 16 scénarios de régression réussis, avec DOM et Web Worker simulés pour la navigation, et moteur Stockfish 18 réel via Node.
- Syntaxe des scripts validée avec node --check.
- Aucun changement du dépôt pendant la préparation de la bêta ; la publication demandée conserve le commit précédent dans l’historique et une branche de sauvegarde.

## Restent à faire avant une diffusion commerciale

- Tests sur un navigateur complet et sur appareils Android réels (le navigateur de test n'était pas disponible), tests du cache et des mises à jour en conditions réelles, mesures de batterie et de vitesse, tests multi-onglets et import de sauvegardes réelles.
- IndexedDB et migration de gros historiques ; synchronisation Supabase facultative et politique d'accès si elle est déployée. Le stockage actuel reste localStorage et les profils restent sur un seul appareil.
- Classement tactique calibré par test de placement, identifiants de problèmes stables à travers les changements de base, chronomètre d'examen, classification des erreurs fondée sur la probabilité de victoire et explications pédagogiques approfondies.
- Éditeur/arbre complet du répertoire, ouvertures et finales supplémentaires, tables Syzygy, gamification et notifications.
- CSP testée en navigateur (y compris les moteurs de secours) et audit de sécurité dynamique.
- Détermination des sources correspondantes exactes des binaires Stockfish, licences des ressources et données, coordonnées de l'éditeur et hébergeur sur la politique de confidentialité. Le fichier confidentialité est un brouillon non prêt à être publié.
- Empaquetage Android Capacitor/TWA, tests du Play Store, AAB signé et déclarations. Aucun APK/AAB n'est produit dans cette version.

Cette bêta est destinée à des essais privés avant intégration au dépôt principal.
