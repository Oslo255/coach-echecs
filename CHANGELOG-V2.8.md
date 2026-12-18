# V2.8 bêta — interface et installation

## Changements
- Direction graphique originale vert forêt, crème et ardoise, hiérarchie des cartes revue, états actifs plus lisibles, boutons tactiles et paramètres structurés.
- Six onglets toujours disponibles : barre basse sur smartphone, deux lignes sur les écrans très étroits, menu latéral à partir de 1100 px. Taille d'échiquier responsive, y compris dans les ouvertures et les cours.
- Huit palettes (cinq existantes + Sauge, Ardoise, Ivoire), aperçu immédiat, trois tailles, repères des cases, affichage des coups possibles et du dernier coup indépendants. Contraste renforcé et texte agrandi en option ; respect de la préférence système de réduction des animations.
- Navigation clavier : cases explorables même en lecture seule, Échap pour désélectionner, focus des dialogues et choix de promotion nommés. Accès direct au contenu.
- Préférences locales validées, anciennes sauvegardes importables. Aucun changement de format global ni suppression de données.
- État réseau et vérification des fichiers en cache, téléchargement complet hors connexion, demande d'installation si le navigateur expose cette capacité et instructions sinon. Manifeste enrichi, cache v4.9 incluant CSS locale. Suppression du chargement des polices Google : polices système.
- Checklist Play Store distincte ; pas de paquet Android signé produit.

## Vérifié
49 tests Node, dont les 45 tests précédents, les réglages et leur restauration, compatibilité des six écrans, contrôle du cache avec service worker simulé. Exécution de Stockfish réelle incluse. Base de problèmes, variantes, finales, leçons, licences et moteurs inchangés.

## Limites
Pas de rendu ni test tactile dans un navigateur réel dans cet environnement (exécutables Chromium/Firefox/WebKit absents). Le contraste renforcé n'est pas une certification d'accessibilité. Essais Android, iOS et tablette nécessaires. Le statut de cache reflète les ressources trouvées, pas une garantie de conservation du cache par le système. Les nouveaux thèmes peuvent ne pas être reconnus par des versions antérieures lors d'un import ou d'un retour arrière. Une partie d'entraînement active reste en mémoire jusqu'à sa clôture explicite comme en V2.7.
