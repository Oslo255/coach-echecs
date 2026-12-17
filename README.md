# Coach d'échecs

Application web (installable sur téléphone) pour progresser aux échecs :

- **Ouvertures** : répertoire choisi d'après tes parties Chess.com, révisions espacées.
- **Problèmes** : 130 positions vérifiées par Stockfish + exercices tirés de tes propres erreurs.
- **Finales** : 16 finales théoriques à jouer contre Stockfish.
- **Analyse** : échiquier relié à Stockfish, revue complète de partie, jeu contre le moteur.

Les parties sont récupérées directement via l'API publique de Chess.com (lecture seule, aucun mot de passe).
Tout tourne dans le navigateur ; la progression est enregistrée localement sur l'appareil.

## Crédits et licences

- Moteur : [Stockfish.js](https://github.com/nmrugg/stockfish.js) 10 — GPL v3.
- Règles : [chess.js](https://github.com/jhlywa/chess.js) 0.10.3 — licence BSD.
- Pièces : jeu « Cburnett » (Wikimedia Commons), via cm-chessboard — CC BY-SA 3.0.
- Problèmes : recueil de positions de parties publié avec [chess-console-puzzles](https://www.npmjs.com/package/chess-console-puzzles) (MIT), solutions vérifiées par Stockfish.
- Données de parties : API publique de Chess.com. Projet indépendant, non affilié à Chess.com.
