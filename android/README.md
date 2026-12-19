# Kit de préparation Android V5.0
Choix proposé : Trusted Web Activity (TWA), sans réécriture du moteur ni duplication de l'application. La TWA ouvre l'origine web vérifiée dans un navigateur compatible. Elle ne constitue pas un paquet natif hors ligne autonome : le premier lancement nécessite le réseau, et le cache doit être téléchargé pour le moteur. Le projet Android et l'AAB ne sont pas encore générés ni signés.

## Construire après validation de la V5.0 web
1. Choisir l'identifiant unique et définitif (exemple provisoire : `fr.oslo255.coachechecs`), l'identité et le contact éditeur, une origine HTTPS maîtrisée, puis vérifier la disponibilité et les droits des assets.
2. Installer JDK, Android SDK et Bubblewrap suivant la [documentation officielle](https://developer.android.com/develop/ui/views/layout/webapps/guide-trusted-web-activities-version2). Choisir une version de Bubblewrap/Gradle compatible avec API 36 ou supérieure. Vérifier les règles en vigueur lors de l'envoi.
3. Depuis ce dépôt, lancer `bash android/prepare.sh /chemin/prive/coach-android` (ou ajouter l'URL de manifeste approuvée). Le manifeste doit être accessible et déjà correspondre à la V5.0. Suivre les questions du générateur. Configurer versionName 5.0 et versionCode 500, ou un code supérieur à tout code déjà utilisé.
4. Dans le projet généré, confirmer le SDK cible >= 36 (ne pas supposer que Bubblewrap le règle automatiquement). Exécuter `bubblewrap build` et signer selon la documentation, dans un environnement privé. Ne jamais déposer les mots de passe et clés dans Git.
5. Avec bundletool officiel, extraire le manifeste : `java -jar /chemin/bundletool.jar dump manifest --bundle=/chemin/app-release-bundle.aab --module=base > /tmp/coach-manifest.xml`. Vérifier : `python3 android/verify_bundle.py /tmp/coach-manifest.xml IDENTIFIANT CODE_VERSION`. Ce contrôle ne valide pas la signature. Tester via Play Console ou bundletool sur de vrais appareils.
6. Récupérer l'empreinte SHA-256 du **certificat de signature d'application Play**, pas seulement celle de la clé d'importation. Générer localement `python3 android/assetlinks.py IDENTIFIANT EMPREINTE_SHA256 > assetlinks.json`. Publier ce fichier **à la racine de l'origine** HTTPS : `https://oslo255.github.io/.well-known/assetlinks.json` si cette origine est retenue. Le dépôt de projet sous /coach-echecs/ ne permet pas à lui seul de garantir cette publication ; utiliser un site utilisateur distinct ou un domaine contrôlé et autorisé. Vérifier réponse 200, JSON, HTTPS, absence de redirection et validation sur appareil. Ne jamais utiliser un certificat fictif.
7. Terminer QA, licences et politique de confidentialité, remplir la fiche Play Console, effectuer le test requis, puis demander la publication uniquement avec approbation de l'éditeur.

Voir [PLAY-STORE](../PLAY-STORE.md), [QA](QA.md), [fiche](PLAY-LISTING.md).

Avant de générer le projet : `python3 android/preflight.py`. Consulter aussi [l'inventaire des données](DONNEES.md).
