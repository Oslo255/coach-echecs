# Inventaire des données — V5.0 (brouillon, pas une déclaration Play Console)
| Donnée | Usage constaté dans le code web | Point à confirmer avant soumission |
|---|---|---|
| Pseudo Chess.com, parties publiques, Elo | Requêtes HTTPS à l'API publique Chess.com ; stockées dans le navigateur | Traitement par Chess.com et hébergeur, durée de conservation et finalité à déclarer |
| Progression, résultats, trophées, préférences, nouvelle activité quotidienne | Stockage local, export/import à l'initiative de l'utilisateur | Tester effacement, profils multiples, restauration et absence de transfert inattendu |
| Coups analysés, positions personnelles | Calcul local via Web Worker Stockfish ; résultats conservés localement | Contrôler le paquet Android et ses dépendances |
| Requêtes de ressources du site | Téléchargement HTTPS et cache local via service worker | Journaux techniques de l'hébergeur et éventuelle télémétrie du navigateur |
| Fichier exporté | Téléchargement volontaire contenant la progression et les parties importées | Sensibiliser à la confidentialité du fichier et à sa conservation |
Aucun nouveau service de télémétrie ni compte distant ajouté dans V5.0. Aucun mot de passe Chess.com demandé. Le code web ne permet pas de déduire à lui seul les pratiques de l'hébergeur, du navigateur TWA ou des SDK du futur AAB. Compléter l'identité, le contact, les mentions de confidentialité et la déclaration selon le paquet réellement construit. La page confidentialité existante demeure un brouillon.

V5.1 : les préférences et résultats de profondeur des ouvertures sont enregistrés localement et inclus dans l’export de progression. Aucun nouveau transfert réseau.

V5.3 candidate : connexion Google demandée à l’entrée, service Supabase de comptes et relations d'amitié. Les données d’entraînement restent locales et ne sont pas séparées par compte Google. Identifiant Google et adresse e-mail pour la connexion OAuth, pseudo, code d'invitation, amis et instantané volontaire de six indicateurs. Projet et redirection Google configurés, comptes réels encore à tester après publication bêta. Compléter les déclarations, vérifier les durées de conservation, hébergement, révocation et suppression réelle de compte avant soumission.
