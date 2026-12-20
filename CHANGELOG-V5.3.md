# V5.3 — Connexion avant l’entraînement
- L’accueil et ses sections redirigent d’abord vers la connexion Google. Un profil social (pseudo) doit exister avant l’entrée.
- Après connexion, retour à la section demandée ; déconnexion et suppression du compte ramènent à l’écran d’entrée.
- Les fonctionnalités de la V5.2 sont conservées. Les données d’entraînement restent locales ; aucune synchronisation automatique ni séparation des données locales par compte Google.
- En ligne, la session est vérifiée auprès de Supabase avant de charger app.js. Sans connexion réseau, l’accès est possible seulement dans le même onglet avec une session précédemment vérifiée et non expirée. Première connexion obligatoirement en ligne.
- Le contrôle d’entrée est une règle d’interface, pas une protection serveur du code statique public. Les données sociales conservent leurs autorisations au niveau de la base.
- Connexions OAuth réelles à retester après publication. Tests locaux utilisent des comptes simulés sans accès aux comptes réels.
