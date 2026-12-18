# Coach d'échecs 2.3 bêta — profils et sauvegardes locales

- Gestion des profils sauvegardés sur l'appareil : liste, ajout, activation, export individuel. Chaque profil conserve parties, progression, réglages et objectifs. Les archives créées par les versions précédentes sont retrouvées sans migration destructive.
- Export de tous les profils dans un fichier JSON (sans doublon du joueur actif), ou export individuel au format V2 historique.
- Import : aperçu des profils disponibles, contrôle du format et des données, confirmation avant restauration, point de retour automatique pour un remplacement du profil actif. Si le profil à importer existe déjà dans les archives, le sélectionner d'abord pour éviter un écrasement silencieux. L'import d'un fichier multi-profils est effectué profil par profil.
- Si une copie préalable ne peut pas être enregistrée (quota, stockage inaccessible), le changement est annulé. Détection optimiste d'une modification du stockage par un autre onglet et blocage des écritures obsolètes ; ce n'est pas un verrou transactionnel inter-onglets.
- Les nouveaux imports PGN manuels ignorent les parties sans le pseudo du profil actif.
- Les données restent locales, et les profils ne sont pas protégés par un mot de passe ; ils ne constituent pas des comptes authentifiés. Aucune nouvelle communication externe, aucun serveur cloud actif. Les exports contiennent des données personnelles et doivent être conservés dans un endroit privé.
- Les fichiers de sauvegarde sont limités à 20 Mo et la capacité effective dépend de la limite localStorage du navigateur. Les sauvegardes de profils sont conservées sur l'appareil ; exporter un fichier reste indispensable pour se protéger d'une perte de l'appareil.
- Cache versionné et documentation de confidentialité actualisée (toujours à finaliser avant la diffusion commerciale).

## Contrôles
29 tests automatisés réussis, dont isolation des profils, conflit entre onglets, échec de quota non destructif, export/restauration et interface simulée. Données échiquéennes originales inchangées. Stockfish 18 exécuté réellement en Node. Les tests navigateur réel et Android sont encore nécessaires.

## Étape suivante pour des comptes distants
Choisir/configurer un projet d'authentification et une base distante (par exemple Supabase avec accès limité au propriétaire authentifié), puis tester la synchronisation, les conflits, la suppression de données et la restauration sur deux appareils. Aucun identifiant d'administration ni secret n'est requis pour cette version locale ; ne jamais intégrer de clé d'administration dans le site public.
