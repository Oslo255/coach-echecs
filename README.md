# Coach d'échecs

Application web (installable sur téléphone) pour progresser aux échecs :

- **Ouvertures** : répertoire personnel construit à partir de tes parties Chess.com et corrigé par Stockfish, révisions espacées.
- **Problèmes** : près de 6 000 problèmes classés par niveau et par thème (mat, fourchette, découverte, sacrifice…), exercices tirés de tes propres erreurs, mode « points faibles ».
- **Finales** : 16 finales théoriques à jouer contre Stockfish.
- **Analyse** : échiquier relié à Stockfish 18, revue complète de partie, jeu contre le moteur.
- **Accueil** : plan du jour, bilan de tes points faibles, courbes de progression.
- Glisser-déposer, sons, thèmes d'échiquier, mode sombre, fonctionne hors ligne, sauvegarde exportable.

Les parties sont récupérées directement via l'API publique de Chess.com (lecture seule, aucun mot de passe).
Tout tourne dans le navigateur ; la progression est enregistrée localement sur l'appareil.

## Crédits et licences

- Moteur : [Stockfish.js](https://github.com/nmrugg/stockfish.js) 18 lite (et 10 en secours) — GPL v3.
- Règles : [chess.js](https://github.com/jhlywa/chess.js) 0.10.3 — licence BSD.
- Pièces : jeu « Cburnett » (Wikimedia Commons), via cm-chessboard — CC BY-SA 3.0.
- Problèmes : instantané des problèmes Lichess ([linrock/lichess-puzzle-db](https://github.com/linrock/lichess-puzzle-db)), thèmes calculés par l'app ; recueil de positions de parties publié avec [chess-console-puzzles](https://www.npmjs.com/package/chess-console-puzzles) (MIT), solutions vérifiées par Stockfish.
- Données de parties : API publique de Chess.com. Projet indépendant, non affilié à Chess.com.
