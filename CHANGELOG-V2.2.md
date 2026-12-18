# Coach d'échecs 2.2 bêta — navigation des ouvertures

## Ouvertures
- Bibliothèque accessible avant l'échiquier, sélection directe du répertoire et des trois catégories de couleur, recherche par nom ou coups SAN (insensible aux accents).
- Recherche dans le répertoire actif, la catégorie active ou tous les répertoires ; filtres toutes, à réviser, à découvrir, maîtrisées ; liste des résultats, variante active, boutons variante précédente / suivante.
- Modes indépendants : exploration (relecture à tout moment, début/fin, clic sur un coup, branchements par préfixe exact, envoi de la position vers Analyse) et entraînement (indices, découverte, répétition espacée, révisions). L'exploration n'enregistre aucun résultat d'entraînement. Le changement de variante ou de mode invalide les réponses automatiques en attente.
- Les répertoires personnels, les 64 lignes historiques et les clés de progression sont conservés. Dix lignes pédagogiques supplémentaires : 74 lignes au total. Légalité contrôlée, qualité stratégique non certifiée par Stockfish.
- Liste compacte, accès direct à l'échiquier sur petits écrans, boutons et champs nommés, répertoire personnel repliable. Pas de test graphique sur navigateur réel dans cet environnement.

## Finales et tactique
- Trois finales d'entraînement ajoutées : deux tours contre roi, tour et roi avec les noirs, course de pions passés. 19 positions au total ; objectifs pratiques, pas de certification par table de finales.
- Priorité des nouveaux exercices personnels d'après la perte d'indice pédagogique, métadonnées compatibles avec les anciennes sauvegardes. Tous les exercices d'origine et toutes les entrées déjà enregistrées sont conservés.
- Incrément de cache pour la mise à jour.

## Tests
24 tests automatisés réussis, dont navigation simulée, recherche, branches, séparation exploration/entraînement et validation des sauvegardes. Stockfish 18 exécuté réellement en Node. Les tests Android, l'audit de licences et la finalisation de la confidentialité restent nécessaires avant diffusion commerciale.
