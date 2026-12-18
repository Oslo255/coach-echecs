# Audit technique — V3.0 candidate
## Problèmes confirmés dans la V2.9 et corrigés
- La vérification syntaxique chess.js acceptait certaines positions incohérentes (nombre de rois, pions, droits de roque). Contrôles supplémentaires avant analyse, partie moteur, revue et restauration. Il ne s'agit pas d'une preuve de rétro-légalité.
- Des entrées PGN longues et métadonnées invalides pouvaient saturer l'import ou perturber le stockage. Limites de taille et de nombre, parsing des variantes linéaire et validation des identifiants. Une sauvegarde ancienne contenant des données incohérentes peut être refusée : conserver l'original.
- L'épuisement du catalogue de maîtres pouvait effacer les indicateurs de résolution. Rejeu libre sans suppression ni nouveau score Elo/XP.
- Les changements rapides de position sollicitaient trop le moteur. Temporisation, annulation et contrôle des résultats obsolètes ; pause arrière-plan. Pas de benchmark sur téléphone.
- L'installation du cache pouvait reprendre des fichiers HTTP anciens. Nouvelle version du cache, requêtes de rechargement à l'installation, proposition de mise à jour explicite pour les clients équipés de la V3.0.
- Pas de politique CSP : ajout d'une politique locale autorisant l'API Chess.com et le WASM, styles inline conservés. GitHub Pages ne permet pas ici de configurer tous les en-têtes HTTP. CSP navigateur réel à tester.
## Préconisations et blocages de distribution
- Tester le navigateur et la TWA sur appareils physiques, mesurer fluidité et mémoire, tester migration, cache et accessibilité (voir android/QA.md).
- Identifier les sources correspondantes exactes des binaires Stockfish, vérifier licences/provenances des pièces et des puzzles, conditions API, droits sur le code et définir une licence avec l'éditeur. Ne pas considérer les seuls liens amont comme preuve de conformité.
- Choisir une identité éditeur, un contact, un identifiant, une origine HTTPS contrôlée et la signature Play ; compléter la politique de confidentialité. Aucun identifiant définitif ni empreinte créé.
- SDK, projet TWA généré, AAB signé, tests Play Console et publication restent à faire ; cet environnement n'a pas le SDK Android, Gradle ou un navigateur réel utilisable pour la recette.
