# Préparation à la distribution Android

État V5.0 candidate : application web statique installable selon navigateur, HTTPS via GitHub Pages après publication. Cette checklist n'est ni une validation Google Play ni un engagement d'acceptation.

## Déjà préparé
- Manifeste local, icônes existantes, service worker versionné, instructions d'installation et contrôle du cache.
- Réglages d'accessibilité, tailles d'écran, préférences sauvegardées.
- Page confidentialité en français, crédits et licences existants. Polices système, pas de nouveau service externe.
- Tests automatisés de régression et documentation des limitations.

## Avant création d'une version Android
- [ ] Tester sur vrais smartphones et tablettes : 340/360/412/768 px, portrait/paysage, rotation, clavier, lecteur d'écran, contraste, zoom, promotion, installation, cache initial, fonctionnement en mode avion, reprise après mise à jour, perte de réseau, import/export et partie contre le moteur. Vérifier la lisibilité et l'activation des contrôles.
- [ ] Vérifier la présentation et zone sûre de l'icône adaptative ; capturer les vrais écrans pour la fiche.
- [ ] Choisir une identité d'éditeur, un identifiant Android unique et pérenne, un nom commercial, une version et un contact de support.
- [ ] La voie proposée est une Trusted Web Activity (TWA) via Bubblewrap ; voir le kit dans android/. Pour une TWA, vérifier Digital Asset Links à la racine de l'origine HTTPS (/.well-known/assetlinks.json), pas uniquement sous /coach-echecs/. Vérifier le contrôle de cette racine et, si nécessaire, choisir un domaine contrôlé par l'éditeur. Ne pas publier des empreintes fictives.
- [ ] Configurer le SDK cible en vigueur à la soumission (API 36 ou supérieure pour une nouvelle application selon la règle en vigueur au 18/12/2026). Construire et signer un Android App Bundle (AAB), organiser la conservation des clés et tester sur les appareils réels. Ne jamais déposer les clés de signature dans le dépôt public.
- [ ] Compléter la politique de confidentialité (éditeur et contact, pratiques réelles d'hébergement et API Chess.com, traitement local, conservation et suppression). Vérifier que les déclarations de sécurité des données correspondent au paquet réellement distribué et aux dépendances ; aucune déclaration de conformité automatique.
- [ ] Vérifier les droits de redistribution, fourniture du code source correspondant à Stockfish, attributions, conditions des sources de problèmes et d'API, et la licence à choisir pour le code propre avec l'éditeur.
- [ ] Créer la fiche Play Console, renseigner contenu, classification, public, sécurité des données, politique de confidentialité et captures réelles. Préparer les tests exigés selon le type et la date du compte développeur. Soumettre seulement après validation et autorisation de l'éditeur.

## Références officielles consultées (18/12/2026)
- [Trusted Web Activities](https://developer.android.com/develop/ui/views/layout/webapps/trusted-web-activities)
- [Préparer une application à l'examen](https://support.google.com/googleplay/android-developer/answer/9859455)
- [Exigences de tests pour les comptes personnels](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Règles du programme développeur](https://support.google.com/googleplay/android-developer/answer/18977446)

Recontrôler ces règles à la date effective de soumission. Aucune inscription, génération de clé, paiement ni action Play Console effectués en V5.0.

Kit de préparation : [instructions Android](android/README.md), [recette](android/QA.md), [fiche](android/PLAY-LISTING.md). Pour les comptes personnels créés après le 13 novembre 2023, vérifier le test fermé requis (au moins 12 testeurs inscrits 14 jours consécutifs). [SDK cible](https://support.google.com/googleplay/android-developer/answer/11926878).

## Contrôle V5.0
- Exécuter `python3 android/preflight.py` pour contrôler les ressources de la version web avant packaging ; ce contrôle n'est ni juridique ni une certification de signature.
- [Inventaire des données à vérifier](android/DONNEES.md) pour préparer la fiche sécurité des données.
- API cible 36 : règle confirmée le 19/12/2026 sur la [page officielle des niveaux d'API](https://support.google.com/googleplay/android-developer/answer/11926878), à revérifier lors de la soumission.
