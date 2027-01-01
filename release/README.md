# Chess Coach 21.0 · préparation des versions mobiles

La [version web](https://oslo255.github.io/coach-echecs/) conserve les comptes, le moteur d'analyse, les amis et le suivi du club. Le [parcours de découverte](https://oslo255.github.io/coach-echecs/jouer.html) s'ouvre sans identifiant. Les projets Android et iOS embarquent ce parcours hors ligne et renvoient vers le site pour ouvrir un compte. Ils n'ont pas encore été signés ou soumis.

## Générer les projets

À partir de la racine du dépôt, avec Node 24 et npm, dans une copie de travail dédiée à la préparation des stores, lancer les commandes suivantes.

```sh
cd release/mobile
npm ci --ignore-scripts
npm run both
```

Le script assemble 35 ressources locales et vérifie leur contenu dans chaque projet après la synchronisation Capacitor. Les commandes `npm run android`, `npm run ios` et `npm run bundle` permettent de cibler une seule plateforme ou le site embarqué. Aucun secret de publication ne doit figurer dans le dépôt. Pour changer l'identifiant provisoire `fr.oslo255.coachechecs`, définir `CHESS_COACH_APP_ID` dans une copie vierge avant la première génération. Vérifier tout identifiant déjà réservé pour l'ancienne version Android avant de signer.

- Ouvrir `release/mobile/android` dans Android Studio. Tester sur appareil, choisir l'icône finale et le numéro de version, puis produire un bundle AAB signé pour le test interne.
- Ouvrir `release/mobile/ios/App/App.xcodeproj` dans Xcode sur macOS. Choisir l'équipe, les icônes et les versions, tester sur iPhone puis archiver pour TestFlight.
- Vérifier les quatre modes en avion, la lecture audio avec et sans voix système, l'orientation de l'échiquier, les liens publics de défi et l'ouverture du site. La dictée est désactivée dans les projets natifs. L'écoute y reste disponible.
- Compléter les coordonnées de l'éditeur et la politique de confidentialité. Valider les mentions des bibliothèques intégrées et les conditions de distribution des synthétiseurs vocaux. Vérifier la classification d'âge et les déclarations de données avant de soumettre. Le suivi local des enfants ne nécessite pas de nom.

Guides de référence pour [Capacitor](https://capacitorjs.com/docs/getting-started), [Google Play Console](https://support.google.com/googleplay/android-developer/answer/9859152?hl=fr) et [App Store Connect](https://developer.apple.com/app-store/submitting/).

## Proposition de fiche française

**Chess Coach · Échecs**

Apprends à jouer avec des défis courts et des explications à écouter.

Découvre comment avancent les pièces et joue ton premier mat. Chaque mission te donne un objectif, puis te laisse essayer sur le plateau. Demande un indice si tu bloques. Entraîne-toi cinq minutes ou envoie une position à un ami pour comparer vos idées. Les douze missions des enfants récompensent chaque étape par une étoile. Les exercices fonctionnent hors connexion et sans compte. Le site propose en complément l'analyse de tes parties.

Captures à réaliser sur les appareils de test avec des données de démonstration uniquement.

1. Le pion en e2 et la flèche vers e4 dans Premiers pas.
2. La réponse commentée après un coup réussi.
3. Une séance de cinq minutes avec son chronomètre.
4. Le parcours enfant et ses étoiles.

## Offre bêta

Le site présente deux tarifs indicatifs dans **Profil → Gratuit et Premium**. Le [catalogue](offres.json) fixe les montants proposés à 4,99 € par mois et 39,99 € par an. Toutes les fonctions sont accessibles gratuitement pendant la bêta. Aucun moyen de paiement n'est collecté.

Avant d'activer des ventes, confirmer le périmètre des offres, l'identité de l'éditeur et le support, ouvrir les produits de test du prestataire retenu et des boutiques, puis associer les droits au compte validé côté serveur. Tester l'achat, la restauration, le renouvellement, l'expiration, l'annulation, le remboursement et les notifications reçues plusieurs fois. Une modification du catalogue ne déclenche aucun achat et ne vaut pas preuve d'abonnement.
