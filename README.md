# Chess Coach

**Historique** — [navigation simplifiée en V5.4](CHANGELOG-V5.4.md) — [connexion à l’entrée](CHANGELOG-V5.3.md) — [comptes et amis](CHANGELOG-V5.2.md) — [profondeur selon Elo](CHANGELOG-V5.1.md) — [programme quotidien](CHANGELOG-V5.0.md) — [maîtrise des ouvertures](CHANGELOG-V4.9.md) — [séances tactiques](CHANGELOG-V4.8.md) — [parcours de finales](CHANGELOG-V4.7.md) — [stratégie du milieu de partie](CHANGELOG-V4.6.md) — [ouvertures surprises](CHANGELOG-V4.5.md) — [diagnostic personnalisé](CHANGELOG-V4.4.md) — [séances personnalisées](CHANGELOG-V4.3.md) — [coach interactif](CHANGELOG-V4.2.md) — [cohérence pédagogique](CHANGELOG-V4.1.md) — [cours approfondis](CHANGELOG-V4.0.md) — [interface simplifiée](CHANGELOG-V3.9.md) — [personnalisation et statistiques](CHANGELOG-V3.8.md) — [100 leçons, parcours et examens](CHANGELOG-V3.7.md) — [rangs, missions et collection de badges](CHANGELOG-V3.6.md) — [ouvertures expliquées et examens](CHANGELOG-V3.5.md) — [coach explicatif et revue approfondie](CHANGELOG-V3.4.md) — [symboles de qualité des coups](CHANGELOG-V3.3.md) — [trophées et académie enrichie](CHANGELOG-V3.2.md) — [refonte de l’interface](CHANGELOG-V3.1.md), [changements V3.0](CHANGELOG-V3.0.md), [audit](AUDIT-V3.0.md), [kit de préparation Android](android/README.md). La version Android n'est pas encore construite ni publiée.

## Chess Coach 21.0

[Essayer sans compte](https://oslo255.github.io/coach-echecs/jouer.html) · [Séance de cinq minutes](https://oslo255.github.io/coach-echecs/jouer.html?mode=timer) · [Défi du jour](https://oslo255.github.io/coach-echecs/jouer.html?mode=challenge) · [Missions enfants](https://oslo255.github.io/coach-echecs/jouer.html?mode=kids)

- Les douze premières missions se jouent directement. La progression et les étoiles restent sur cet appareil, séparées des comptes. Enfants masque la dictée et le partage.
- Depuis l'accueil connecté, la séance de cinq minutes utilise le niveau et la note fiable la plus faible quand elle existe. Le minuteur se met en pause en arrière-plan.
- Dans le coach, la dictée se déclenche sur demande, pour une question à la fois, si le navigateur la prend en charge. Le navigateur peut transmettre la voix à son service de reconnaissance. Les réponses se basent sur les questions reconnues, les études du cours et, pour l'analyse, le moteur Stockfish. Le coach ne conserve aucun enregistrement vocal.
- Depuis **Profil → Lichess**, renseigner le pseudo public puis lancer la synchronisation. Chaque retour recherche jusqu'à 50 parties publiques terminées. Seules les parties standard valides sont importées. Un fichier PGN exporté de Lichess permet aussi d'importer manuellement, sans activer la synchronisation. La désactivation conserve les parties déjà importées.
- Dans **Jouer contre Stockfish**, Noa, Nora, Eli et Sami proposent quatre styles de jeu. Le niveau tient compte des derniers résultats du même style à partir de trois parties terminées.
- Dans **Profil → Mon club**, un professeur peut enregistrer jusqu'à 60 pseudonymes localement et partager l'une des 103 études. L'élève renvoie son code à la fin du défi. Le professeur choisit l'élève et colle ce code pour vérifier la ligne jouée et noter les aides déclarées. Ce retour sert à l'entraînement. Il ne certifie ni l'identité, ni le temps passé.
- [Préparation des versions mobiles et de l'offre Premium](release/README.md). La bêta reste gratuite.

Pour tester les parcours dans Chromium, lancer un serveur local sur le port 8765 puis exécuter `python3 tests/decouverte-browser.py` avec Playwright. La session, la reconnaissance vocale et les réponses Lichess y sont simulées. Les tests de logique utilisent `node --test tests/*.cjs`.

## Texte et voix dans Chess Coach 20.0

Choisis **Langue du texte et de la voix** dès la connexion ou dans **Profil**. Pour [essayer le coach sans compte](https://oslo255.github.io/coach-echecs/mise-a-jour.html?v=21.0.0#ana), choisis une langue, puis touche le bouton sous le diagramme. Tu entendras pourquoi le cavalier se développe en f3.

- Le français, l’anglais, le chinois simplifié avec voix mandarine, l’hindi, l’espagnol, l’arabe, le bengali, le portugais, l’indonésien et l’ourdou sont proposés. Au premier lancement, l’application utilise la langue du navigateur si elle est disponible. Sinon, elle commence en français. Le choix reste sur cet appareil. Un lien avec `?lang=es` permet par exemple de sélectionner l’espagnol.
- Changer de langue arrête la lecture en cours. La position et le formulaire restent en place. En arabe et en ourdou, les textes se lisent de droite à gauche et le plateau garde son orientation. Les coups utilisent la notation française en français et les initiales internationales dans les autres langues.
- Le navigateur privilégie une voix locale dans la langue choisie. Si nécessaire, il charge la [synthèse intégrée](speech/README.md) ou le [moteur français](voix-fr/README.md). La première utilisation d’une nouvelle langue nécessite Internet. Le téléchargement complet depuis les réglages prépare les dix langues et les voix de secours pour le jeu hors connexion.
- Les catalogues ont été préparés avec un lexique échiquéen, des phrases écrites pour le coach et des traductions automatiques (OPUS-MT et IndicTrans2). Certains libellés, conseils et passages de cours restent à relire. Les questions libres du coach sont reconnues par thème et peuvent ne pas être comprises. La traduction ne transmet aucune partie à un service externe.

### Mise à jour des traductions

Les textes sources se trouvent dans `i18n/source.json`. Chaque tableau `values` suit le même ordre. Conserver les cases, les coups et les paramètres des phrases à compléter lors des corrections. Lancer `node --test tests/languages.cjs` pour contrôler les catalogues, le choix des voix, les coups et le son produit dans les dix langues.

## Écouter le coach

Pour [tester la voix](https://oslo255.github.io/coach-echecs/mise-a-jour.html?v=21.0.0#ana), touche **Écouter l’exemple** sous le diagramme. La démonstration du cavalier ne nécessite pas de connexion au compte.

- Dans **Pratique → Analyse**, sélectionne un coup ou joue-le, puis touche **Écouter ce coup**. Le prof nomme la pièce et explique ce que le coup change. Une erreur évaluée permet de présenter une réponse possible, le coup proposé par Stockfish et un conseil. Seules les informations disponibles au moment de la lecture sont utilisées. Lance **Revue complète** pour faire évaluer toute la partie avant l’écoute.
- **Partie commentée** suit le curseur à partir du coup affiché. Au début ou au dernier coup, elle repart du premier. Chaque explication se termine avant le coup suivant. **Pause** puis **Reprendre** recommence la phrase en cours. **Arrêter**, le passage en arrière-plan ou un changement manuel de coup interrompent la lecture. Aucun coup enregistré n’est modifié.
- Dans **Coach → Prof**, touche **Écouter le prof**. Dans **Voix**, sélectionne une vitesse ou active la lecture automatique des consignes, des corrections et des coups en analyse. Ces réglages sont communs. Les diagrammes expliqués des ouvertures, cours, exercices et finales proposent aussi **Écouter**.
- La lecture est facultative. Le coach s’appuie sur Stockfish, le moteur d’explications de Chess Coach et la synthèse vocale du système. Si celle-ci est absente ou échoue, la voix intégrée synthétise les explications dans le navigateur. Son premier chargement nécessite une connexion, sauf si le téléchargement hors ligne est terminé. En français, la démo propose également un enregistrement de secours si les deux méthodes échouent. Les exercices gardent les explications écrites. Aucun micro ni clé de service d’IA ne sont nécessaires.

## Travailler une note avec le prof dans Chess Coach 18.0

Dans [Progrès](https://oslo255.github.io/coach-echecs/mise-a-jour.html?v=21.0.0#progress), touche **Ouvertures**, **Tactique**, **Stratégie** ou **Finales**. Le prof reprend la période affichée. Dans **Coach → Conseils**, tu peux aussi demander « Pourquoi ma note en tactique ? » ou « Fais-moi travailler mes finales ».

1. Le prof recherche une erreur majeure de ton camp et vérifie la position et le coup dans la partie. Les révisions arrivées à échéance passent en premier, puis les positions inédites. Si la position manque ou si le thème est incertain, il propose un exemple guidé.
2. Choisis **Rejouer ce moment**. Si la réplique a été enregistrée par le moteur, joue du côté adverse puis reprends tes pièces pour corriger ton coup. Sur les analyses plus anciennes, le prof peut retrouver un mat immédiat ou une réponse unique. Sinon il pose une question sur les menaces. Touche **Jouer la réponse sur l’échiquier** pour demander à Stockfish de calculer uniquement cette position.
3. Après la correction, **Comparer les suites** permet de parcourir jusqu’à trois demi-coups. **Partie jouée** reprend le PGN. Une **Réponse possible** peut différer du coup réellement joué. **Autre idée** suit la correction validée. Les flèches servent à explorer sans modifier l’historique.
4. Le prof propose ensuite un exemple et une nouvelle position du thème. Les réussites et les aides sont inscrites dans le carnet. Seules les analyses de parties modifient les notes.

## Mes notes dans Chess Coach 17.0

Dans [Progrès → Activité](https://oslo255.github.io/coach-echecs/?v=21.0.0#progress), **Mon niveau en partie** affiche une note sur 10 en ouvertures, tactique, stratégie et finales. Sur mobile, la [page de mise à jour](https://oslo255.github.io/coach-echecs/mise-a-jour.html?v=21.0.0#progress) permet de retrouver cet écran.

- Choisis les 10, 25 ou 50 dernières parties terminées du joueur. Les analyses existantes sont réutilisées. Touche **Analyser** pour compléter les plus récentes, par lots de cinq au maximum. Tu peux interrompre le calcul et reprendre les parties restantes plus tard.
- La note est la part de tes coups évalués sans erreur ni gaffe, multipliée par dix et arrondie au dixième. Ainsi, 17 coups sur 20 donnent 8,5 sur 10. Les positions peuvent relever de plusieurs thèmes. Les coups calmes de milieu de partie donnent une indication sur la stratégie.
- Un tiret signifie qu’il manque des données. Une note reste provisoire en dessous de huit coups ou de deux parties. L’évolution compare deux séries successives de même taille lorsque les deux sont entièrement analysées et que le thème est assez représenté.
- Dans **Profil**, indique ton pseudo Chess.com. Chaque ouverture de l’application après connexion, retour au premier plan ou rétablissement du réseau lance une recherche de parties publiques. Les requêtes simultanées sont regroupées. Le bouton **Actualiser** relit jusqu’à six mois disponibles. Une partie pourra apparaître dès sa mise à disposition dans les archives publiques. Stockfish démarre l’analyse à ta demande.

## Cours particulier dans Chess Coach 16.0

Ouvre **Mon cours particulier** sur l’accueil ou [Coach → Prof](https://oslo255.github.io/coach-echecs/?v=21.0.0#coach/prof). En cas d’ancienne version, utilise la [mise à jour mobile](https://oslo255.github.io/coach-echecs/mise-a-jour.html?v=21.0.0#coach/prof).

1. Le prof reprend d’abord le cours interrompu, puis une révision du carnet arrivée à échéance, puis une correction disponible. Sans partie analysée, il propose un thème selon le niveau et les priorités du profil. **Changer de thème ou de niveau** donne accès aux 103 cours. Un bouton **Avec le prof** est aussi disponible depuis une leçon.
2. Sur une correction, observe la position après le coup joué. Repère les échecs et les captures disponibles, puis reviens au moment du choix. Cette question vérifie ce qui est légal. La cause exacte d’une baisse d’évaluation peut être plus profonde. Depuis la revue, **Étudier avec le prof** permet de choisir le coup à travailler.
3. Étudie ensuite un exemple, joue, explique le coup et termine la suite. Les questions qui s’y prêtent permettent de toucher les cases entourées ou d’afficher les choix écrits. Sur une autre position, applique l’idée et anticipe une réponse possible. Les 268 variantes sont comptées par cours. Une même position peut illustrer plusieurs notions.
4. Si tu bloques, demande un indice ou teste une idée sur une copie de la position. Pour une correction de partie, le prof accepte aussi les coups jugés comparables par Stockfish à profondeur 14. Dans une étude, la suite illustrée est conservée pour que la question et la réponse adverse restent cohérentes. Un autre mat légal est accepté au dernier coup d’un exercice de mat. En l’absence du moteur, la ligne enregistrée reste jouable. Le prof ne qualifie pas un autre coup de mauvais sans comparaison.
5. Le carnet sépare les étapes réussies sans aide et celles à reprendre. Une aide donne rendez-vous dans une heure. Les réussites autonomes à échéance espacent les révisions de 1, 3, 7, 14 puis 30 jours. Refaire le cours immédiatement ne fait pas avancer ce délai. La reprise et les résultats font partie des données du profil. Le cours compte dans l’activité du coach, sans valider l’examen de l’Académie ni changer ton Elo.

Dans **Coach → Conseils**, essaie « Explique-moi la fourchette » puis « Un exemple ? ». Le prof utilise des questions préparées, des règles locales et Stockfish. Il peut aussi analyser un coup sur une copie du plateau. Les questions libres sont limitées aux thèmes et formulations reconnus.

## Entraînement personnalisé

Dans [Coach → Conseils](https://oslo255.github.io/coach-echecs/?v=21.0.0#coach/lab), les outils utilisent les parties terminées et le profil sélectionné. Toutes les fonctions sont accessibles sans paiement.

- **Modifier** règle le niveau sans import, le classement visé, la durée et les jours d’entraînement. Les parties importées ou le compte lié donnent la priorité à la cadence principale. Le planning varie avec les résultats de la semaine précédente. Les paliers de 50 points sont des repères, sans promesse de gain.
- **Parle au coach** accepte des questions courantes en français. Essaie « Quelles erreurs depuis un mois ? », « Quel plan au coup 14 ? » ou « Et si je joue Cf3 ? ». Les réponses reposent sur les statistiques, les règles pédagogiques et Stockfish local. Le dernier exemple reste disponible pour la question suivante. Pour une autre position, utilise le plateau d’analyse. Il n’y a pas d’appel à un modèle de langage distant.
- **À mon niveau** compare les coups évalués des deux camps, dans les mêmes parties. Les deux classements doivent être à 100 points ou moins du classement actuel. Lance l’analyse proposée pour compléter les anciennes revues par groupes de dix. Les pourcentages des adversaires nécessitent au moins trois adversaires et huit coups par camp dans la catégorie. Cette sélection personnelle ne représente pas tous les joueurs d’un classement.
- **Préparer un match** charge jusqu’à trois mois disponibles de parties publiques Chess.com ou lit un PGN local. Choisis ta couleur, étudie les préférences adverses, travaille une suite ou joue la position. Le coach n’ajoute pas les parties de cette recherche à ton historique. Chess Coach est indépendant de Chess.com.
- **Ma pendule** estime les durées à partir des annotations %clk des PGN, en tenant compte de l’incrément. Sans horodatage par coup, réimporte les parties. Les séries donnent 10 secondes en bullet, 20 en blitz et 45 en rapide par position. Le temps continue après fermeture.
- **Mon ouverture** repère le premier écart adverse dans les huit premiers coups. Les lignes sorties du répertoire avant le coup adverse sont ignorées. Une seule suite est proposée. Rejoue-la sans aide pour l’inscrire dans tes révisions. Les délais passent à 1, 3, 7, 14 puis 30 jours.
- **Adversaires** propose les profils actif, défensif, stratégique et imprévisible, un style adapté au niveau et le moteur classique. Le choix se fait parmi cinq coups calculés par Stockfish. Le style adapté tient compte des erreurs d’adversaires proches quand la catégorie dispose d’au moins 24 coups adverses et trois adversaires. Les niveaux sont indicatifs.
- **Défier un ami** ouvre le même salon que [Progrès → Défis → Duels](https://oslo255.github.io/coach-echecs/?v=21.0.0#progress/goals). Les deux comptes choisissent un pseudo et deviennent amis dans Mes amis. Ouvrez le salon tous les deux. Choisissez une durée et un niveau, puis acceptez le défi. Le chrono démarre cinq secondes après acceptation. Une fermeture ne suspend pas le temps. Le serveur compare le premier coup proposé à la solution de référence de chaque problème. En cas de coup non retenu, le coup attendu est indiqué. Les duels comptent pour un championnat entre amis du lundi au dimanche, heure de Paris. Les résultats restent ludiques et ne modifient aucun classement officiel.

Les duels utilisent la migration [arena-v15.sql](supabase/arena-v15.sql) après la création des profils sociaux. Les positions proviennent de la sélection de problèmes Lichess intégrée. Le [test transactionnel](supabase/arena-test.sql) utilise trois profils fictifs et annule ses ajouts à la fin.

## Se repérer dans Chess Coach 19.0

Les cinq onglets se trouvent en bas de l’écran sur téléphone et à gauche sur grand écran. Sur l’[accueil](https://oslo255.github.io/coach-echecs/?v=21.0.0#home), tu peux continuer ton entraînement, analyser tes parties ou jouer contre le coach. Le menu **Tous les exercices et mes progrès** donne accès aux raccourcis et à tes résultats.

Pour commencer, connecte-toi à Chess Coach ou choisis **Créer un compte**. Le pseudo Chess.com est facultatif pour le premier programme. Si tu veux importer tes parties, tu pourras le renseigner plus tard depuis **Profil**.

Dans **Pratique**, le bouton **Reprendre** apparaît pendant un cours, une séance ou une partie contre Stockfish. Tu peux fermer l’application et reprendre sur le même appareil, dans le même navigateur et avec le même compte. Sur téléphone, touche **Activités** au-dessus de l’échiquier pour changer d’exercice. Sur ordinateur, les activités sont directement visibles dans la barre de navigation.

En mode simple, ouvre **L’idée du cours** pour relire la méthode et le piège à éviter. Pendant une séance, **Poser une question** ouvre le dialogue du coach. **Tester un coup sur une copie** permet d’explorer une autre suite sans modifier la position de l’exercice.

### Sur téléphone

Touche **Plus → Taille du texte** pour choisir 100 %, 110 %, 120 % ou 135 %. L’aperçu change immédiatement. Dans la même rubrique, choisis **Main gauche** ou **Main droite** pour placer **Plus** du côté de ton pouce. Tu trouveras aussi ces options dans **Profil → Réglages → Apparence et lisibilité**.

- Pour retrouver ton plateau dans une page longue, touche **Plus → Échiquier**.
- Pour régler les mouvements, va dans **Profil → Réglages → Échiquier et commandes**. La réduction des animations de ton téléphone reste prioritaire.
- La barre de chargement affiche le nombre de positions traitées pendant une revue. Au démarrage, elle précise quel moteur se charge.

### Fermer puis reprendre

L’application conserve localement la partie contre Stockfish ou l’analyse en cours, ainsi que l’étape du cours ou de l’examen. Elle conserve aussi la position du dernier exercice ouvert dans les ouvertures guidées, les problèmes tactiques, les finales et les séances du coach. Le bouton **Reprendre** apparaît dans **Accueil** ou **Pratique**. Une partie contre Stockfish rouverte sur son échiquier attend ta confirmation avant de continuer.

Le chronomètre d’un défi continue pendant ton absence. Une démonstration de cours conserve le coup affiché. Les calculs du moteur, les simulations temporaires, les fenêtres de dialogue et les outils avancés de la bibliothèque d’ouvertures ne sont pas enregistrés. La reprise utilise le stockage local du navigateur. Elle reste séparée des sauvegardes de progression et disparaît si tu effaces ces données. Seules les activités commencées ou poursuivies avec cette version peuvent être retrouvées.

### Questions au coach

Dans une analyse, un cours, une ouverture guidée, un problème, une finale ou un exercice du coach, touche **Question au coach**. Essaie un coup sur la copie du plateau ou écris « Et si je joue Cf3 ? », « Qui défend e4 ? » ou « Pourquoi ne pas prendre en d5 ? ». Les questions reconnues sont traitées sur ton appareil. Les boutons permettent aussi de choisir un sujet. Les flèches et les boutons de lecture servent à comparer les suites. **Retour à ma position** préserve la partie ou l’exercice. Une question ou un essai avant la résolution compte comme une aide. L’outil est désactivé pendant les examens, les défis chronométrés et le jeu contre Stockfish.

### Bilan personnel

Dans [Coach → Bilan](https://oslo255.github.io/coach-echecs/?v=21.0.0#coach/report), **Compléter le bilan** lance l’analyse des parties manquantes parmi tes 50 dernières parties personnelles terminées et importées. Tu peux arrêter puis reprendre. Les parties terminées par le moteur sont enregistrées au fil du calcul. Les analyses plus anciennes peuvent déjà donner les chiffres d’ouverture et de finale.

Chaque ligne indique la part de tes coups évalués sans erreur ni gaffe. Un même coup peut relever de plusieurs catégories. Les prises, échecs et promotions signalent la tactique, les coups calmes de milieu de partie la stratégie et les mouvements du roi ou échecs subis ou permis la sécurité du roi. Ces indicateurs tiennent aussi compte du coup conseillé et de la réponse calculée. Le coach ne privilégie un thème que si au moins huit coups ont été évalués et si des erreurs apparaissent dans deux parties différentes. Les choix explicites de parcours, les séances en cours et les révisions échues restent prioritaires.

La loupe en haut de la page ou **Ctrl + K** sur ordinateur (**⌘ + K** sur Mac) permet de retrouver une activité, un des 103 cours ou un réglage. Tu peux écrire sans accents. La recherche se fait sur ton appareil et ne consulte aucune partie privée.

Pendant les exercices, **Son** coupe ou réactive le son des pièces et **Échiquier** ouvre les réglages du plateau. Sur mobile, **Entraînement** ramène à la liste des activités. Sur un grand écran, tu peux aussi passer directement de l’une à l’autre. Dans **Finales**, choisis **Parcours guidé** ou **Classiques**. Dans **Analyse**, touche **Importer** pour coller une position FEN ou une partie PGN.

| Onglet | Rubriques et actions |
| --- | --- |
| Accueil | Aujourd’hui, Planning, Détails |
| Pratique | Ouvertures, Cours, Tactique, Finales et Analyse. Tu peux aussi jouer contre Stockfish. |
| Coach | Prof, Séance, Stratégie, Bilan et Conseils |
| Progrès | Activité, Parcours, Parties, Défis et Trophées |
| Profil | Compte, amis, import Chess.com, réglages et sauvegardes |

Chaque rubrique a une adresse que tu peux garder en favori, par exemple `#home/week` pour ton planning. Les boutons Précédent et Suivant du navigateur permettent de retrouver les rubriques visitées. Au clavier, utilise les flèches dans une barre de navigation puis Entrée pour ouvrir la rubrique choisie.

Si tu changes d’onglet pendant une partie contre Stockfish, le jeu se met en pause. Choisis **Reprendre** depuis l’accueil, **Pratique** ou **Progrès → Parties** pour continuer la partie. Les parties enregistrées sont accessibles depuis **Progrès → Parties**.

Les sous-onglets indiquent la rubrique en cours. Sur les écrans assez hauts, ils restent accessibles pendant le défilement en taille de texte standard. Tu peux te déplacer avec les flèches gauche et droite, puis ouvrir une rubrique avec Entrée. Un second appui sur la rubrique active remonte en haut de la page.

Dans **Accueil → Planning**, sélectionne un jour pour consulter son programme ou déplie **Planning des 7 jours** pour comparer les séances. Les exercices lancés depuis ce planning comptent le jour où tu les réalises. Dans **Coach IA → Stratégie**, tu peux commencer le plan illustré ou choisir directement un thème.

## Ta séance

Dans **Accueil → Planning → Modifier**, indique ton temps disponible, ton objectif Elo et tes jours de repos. À partir de cinq positions distinctes travaillées avec le coach la semaine précédente, ton taux de réussite au premier essai adapte le rythme du programme. Sous 60 %, le coach renforce les révisions. À partir de 80 %, il laisse davantage de temps pour calculer chaque suite.

Dans **Pratique → Analyse**, sélectionne un coup puis **Prévoir la réponse** quand le moteur a calculé une suite. Joue pour l’adversaire sur le plateau d’exercice. Après la revue complète, choisis ton camp si besoin et retrouve jusqu’à trois moments à retravailler.

Dans **Progrès → Défis**, tout le monde reçoit le même problème jusqu’à minuit, heure de Paris. Tu peux copier une invitation ou ton résultat pour l’envoyer toi-même. Le premier résultat est conservé. Un indice ou une nouvelle tentative compte comme une aide. Les défis débloquent trois badges et ne modifient pas ton Elo. Dans **Mes amis**, chacun peut participer à l’objectif de trois jours actifs en partageant volontairement son bilan de la semaine.

**Accueil** propose en priorité une séance du coach à reprendre, puis un cours ou un examen en cours dans la page, puis la prochaine activité prévue. La séance du coach peut être reprise après rechargement. L’objectif Elo se compare à ta cadence Chess.com principale. Le score tactique est propre à Chess Coach.

**Entraînement** te permet de réviser les variantes déjà jouées dont l’échéance est passée. Sur un échiquier, choisis **Concentration** pour masquer les menus, puis **Quitter** pour les retrouver. Après une revue complète, tu peux rejouer jusqu’à trois erreurs dans le coach et consulter le meilleur coup à la demande.

**Progrès → Parcours** (`#progress/path`) propose cinq paliers libres. Le radar indique le taux de réussite sans aide du dernier essai sur chaque position, dès trois positions distinctes par thème. Sélectionne un thème pour le travailler. Dans **Activité**, choisis une période de 7, 30 ou 90 jours, puis une date du calendrier pour examiner les activités du jour.

**Profil → Changer d’appareil** permet d’exporter le profil actif et de prévisualiser une sauvegarde avant de la restaurer. La [copie en ligne facultative](supabase/README.md#sauvegarde-privée-facultative) est disponible après avoir choisi un pseudo dans **Mes amis**. Appuie sur **Vérifier mon compte**, puis **Activer pour cette session**. Fermer ou recharger la page arrête les envois. Sur un autre appareil, connecte-toi au même compte et choisis **Récupérer** pour prévisualiser la copie. Dans **Amis**, le classement s’appuie sur les bilans que les amis acceptés choisissent de partager.

## Apprendre avec les cours

Les [103 cours](https://oslo255.github.io/coach-echecs/?v=21.0.0#academy) sont répartis en trois niveaux. La recherche accepte aussi un nom de joueur, d’ouverture ou d’étude, avec ou sans accents. Essaie « Opéra », « Saavedra » ou « Lucena ».

Une question d’observation précède les 12 étapes notées. Le cours te demande ensuite d’expliquer des coups et d’appliquer le plan sur une position différente. **Passer à l’exercice** permet d’aller directement à la pratique.

À la fin du cours, une courte révision est prévue pour le lendemain. Dans **Cours**, retrouve les notions à revoir puis joue une autre position. Les intervalles passent de 1 à 3, 7, 14 puis 30 jours en cas de réussite sans aide. Une erreur ou une aide ramène la notion au lendemain. Le meilleur score du cours reste acquis.

**Voir la leçon** ouvre un échiquier indépendant. Avance coup par coup, observe la réponse adverse et reviens à ton exercice. Pour 54 leçons, **Rejouer les coups précédents** permet de repartir du premier coup. Dans 16 leçons, un bouton propose une autre suite à explorer, par exemple la défense contre le mat du berger ou le piège du pat après une promotion. Pendant une révision programmée, consulter la démonstration compte comme une aide.

Les 12 étapes de chaque cours comprennent deux coups à jouer, quatre suites guidées et six questions. Deux questions portent sur la position commentée, deux sur la règle ou le plan et deux sur un choix entre trois coups légaux. Les questions illustrées conservent le point de vue du joueur même après son coup. Les positions des examens sont accompagnées d’un échiquier en lecture seule pour les questions à choix multiple.

Les diagrammes distinguent les parties de maîtres, les lignes d’ouverture, les positions de la base Lichess intégrée, les études et les positions types. Les exercices reprennent notamment la partie de l’Opéra, Réti–Tartakower et Lasker–Bauer. Une variante guide le joueur vers un objectif précis. D’autres suites peuvent être jouables en partie. Les mats en un équivalents sont acceptés quand le but est de mater.

Une étape rapporte un point au premier essai sans indice. Tu peux demander une piste, puis afficher la solution. Le bilan permet de retravailler les étapes manquées ou aidées sans modifier ton record ni tes trophées. Rejoue le cours complet pour améliorer ta note sur 12. Les scores enregistrés restent liés aux mêmes identifiants.

## Jouer et comprendre un coup

Touche la pièce puis sa destination, ou fais-la glisser. Un point marque une case libre et un cercle signale une prise. Pour annuler le geste, relâche hors de l’échiquier. Au clavier, déplace-toi avec les flèches, valide avec Entrée ou Espace et annule avec Échap.

Dans **Réglages → Échiquier et commandes**, choisis une palette, la vitesse de déplacement et le son des pièces. Les boutons d’écoute permettent de tester le déplacement, la prise, le roque, l’échec, la promotion et le mat. Le mode silencieux coupe tous ces sons. Les animations respectent la préférence de réduction des mouvements de l’appareil.

Dans **Pratique → Analyse**, le symbole de la case d’arrivée est expliqué sous l’échiquier. **Comparer** revient à la position précédente et superpose le coup joué en rouge pointillé et le conseil de Stockfish en vert. **Retour** rétablit la position jouée. Les coups et l’historique sont conservés. Les lettres des pièces sont françaises à l’écran et les PGN conservent la notation internationale.

| Symbole | Indication | Signification |
| --- | --- | --- |
| ★ | Meilleur coup | Premier choix du moteur à la profondeur du calcul |
| ! | Excellent coup | Autre choix à moins de 1,5 point d’écart, dans une position encore disputée sans changement de mat annoncé |
| ✓ | Bon coup | Moins de 5 points perdus, hors catégories précédentes |
| ?! | Imprécision | Au moins 5 points perdus |
| ? | Erreur | Au moins 12 points perdus, ou nouveau mat forcé pour l’adversaire |
| ?? | Gaffe | Au moins 25 points perdus |

Le classement retient le seuil le plus élevé atteint. L’indice de position va de 0 à 100 pour le camp qui joue. Il ne donne pas une probabilité de victoire. Le résultat peut évoluer avec la profondeur. Une analyse incomplète laisse le coup sans note. Le symbole ♟ indique une correspondance avec le répertoire et # signale le mat. Dans les exercices, ✓ signifie que la consigne est réussie. En partie sans aide, les indications sont masquées jusqu’au bilan.

## Comprendre l’idée du coup

Dans **Mon ouverture**, touche **Pourquoi ce coup ?** pour voir ce que ta pièce va faire et remonte d’un coup pour comprendre la réponse adverse. Par exemple, après 1. e4 e5, le cavalier qui arrive en f3 attaque le pion e5 et libère g1 pour le petit roque. Tu gardes une seule suite à apprendre.

Sur le diagramme, **Avant** montre le trajet de la pièce. **Après** montre ce qui change. Les flèches rouges indiquent une attaque, les vertes une protection et les bleues un trajet ou une case importante. Les flèches de navigation passent d’une explication à l’autre sans modifier ta partie.

Dans **Analyse**, compare le coup joué, une réponse possible et l’alternative de Stockfish quand le calcul en propose une. En **Finales**, relis ton coup et la réponse adverse ou étudie l’indice demandé. Dans les problèmes tactiques, **Comprendre la solution** apparaît après la résolution ou quand tu affiches la solution. Les aides restent masquées pendant les examens et les parties sans aide.

Les exemples d’ouverture rédigés à la main sont complétés par des observations calculées sur ton appareil à partir des positions avant et après le coup. Elles décrivent des effets concrets et des suites possibles. Elles ne couvrent pas toutes les variantes. Seule l’analyse du moteur sert à noter la qualité des coups en partie.

## Comprendre une erreur et essayer une autre idée

Dans [Analyse](https://oslo255.github.io/coach-echecs/#ana), sélectionne un coup évalué. En cas d’imprécision, d’erreur ou de gaffe avec une autre proposition légale, touche le bouton d’explication sous l’échiquier. Dans le bilan de la revue complète, tu peux aussi choisir **Comprendre** près d’une erreur.

**Coup joué** et **Conseil** partent de la même position. Le diagramme montre une suite possible, jusqu’à six demi-coups. Si la même attaque peut être parée, il montre la parade. Ce que l’adversaire a réellement joué reste dans la partie. Utilise **Pause** et les commandes de lecture pour avancer à ton rythme. Quand les animations sont désactivées, la lecture démarre sur demande.

Avec **Et si…**, remplace le coup sélectionné ou pars de la position juste après. Joue une pièce et observe la réponse de Stockfish. Le calcul des essais utilise une profondeur de 12, la note peut donc varier par rapport à une revue approfondie. Désactive **Réponse de Stockfish** pour jouer les deux couleurs. **Annuler** retire ton dernier coup et sa réponse éventuelle. **Recommencer** remet la position de départ de l’essai.

**Retour à ma partie** ferme la simulation. Les essais sont temporaires et ne changent ni la partie, ni la revue, ni les récompenses. Ces outils sont masqués pendant une partie contre le moteur. [Vérifier la mise à jour dans ce navigateur](https://oslo255.github.io/coach-echecs/mise-a-jour.html?v=8.3#ana).

## Mon ouverture

Dans **Pratique → Ouvertures**, commence directement sur l’échiquier. Le coach montre un coup à la fois. Sélectionne la pièce, puis la case indiquée. Après un premier passage, **Rejouer sans aide** permet de retrouver la même suite de mémoire. Si tu bloques, **Voir le coup** révèle la réponse.

Pour reproduire une partie passée, appuie sur **Les Noirs ont joué autrement** et joue leur dernier coup à leur place. Le coach adapte son conseil. La même action existe avec les couleurs inversées. **Annuler** remet le coup précédent. En dehors du répertoire, Stockfish propose une courte suite si le moteur est disponible.

En mode progressif, le premier objectif est de cinq coups à toi, dans la limite de la ligne disponible. Une réussite sans aide débloque la suite. Sous **Options**, tu peux recommencer, modifier la longueur ou ouvrir la bibliothèque. **Retour à mon ouverture** ramène à la position étudiée si tu as simplement consulté la bibliothèque.

Voir [le fonctionnement du parcours guidé](OUVERTURE-GUIDEE.md) pour le choix des réponses et les limites.

## Régler la profondeur des ouvertures

Dans **Pratique → Ouvertures → Options → Bibliothèque et outils avancés**, choisis **Entraînement** ou **Explorer**, règle **Profondeur d’apprentissage**, puis ouvre une variante. Seuls tes coups comptent. Par exemple, pour travailler 30 coups avec les Blancs, tu joues 30 fois et les Noirs répondent 29 fois. Avec les Noirs, tu joues aussi la réponse au 30ᵉ coup des Blancs.

Le réglage automatique propose entre 8 et 35 coups selon ton Elo, ou 12 si ton Elo est inconnu. Tu peux choisir de 5 à 50 coups. Modifier la profondeur relance l’entraînement. Dans l’arbre, tu gardes ta position si elle se trouve encore dans la suite choisie.

Les 84 variantes du catalogue vont jusqu’au 50ᵉ coup. Au-delà de la ligne d’origine, les coups proposés par Stockfish illustrent une suite possible, parfois jusque dans le milieu de partie ou en finale. **Ligne d’origine** et **Examen** gardent les coups et la progression du répertoire initial.

Pour une variante issue de tes parties, Stockfish calcule la suite sur ton appareil et la conserve avec ton répertoire. Une fin de partie peut écourter la suite. En cas d’indisponibilité du moteur, tu peux jouer les coups déjà disponibles et utiliser **Relancer le calcul** pour atteindre ton objectif.

## Fonctionnalités

Application web (installable sur téléphone) pour progresser aux échecs :

- **Ouvertures** : répertoire personnel construit à partir de tes parties Chess.com et corrigé par Stockfish, révisions espacées.
- **Problèmes** : près de 6 000 problèmes classés par niveau et par thème (mat, fourchette, découverte, sacrifice…), exercices tirés de tes propres erreurs, mode « points faibles ».
- **Finales** : 31 finales théoriques à jouer contre Stockfish.
- **Analyse** : échiquier relié à Stockfish 18, revue complète de partie, jeu contre le moteur.
- **Progression** regroupe les statistiques, les parties, les courbes, les défis et les récompenses.
- Glisser-déposer, sons, thèmes d'échiquier, mode sombre, fonctionne hors ligne, sauvegarde exportable.

Les parties sont récupérées directement via l'API publique de Chess.com (lecture seule, aucun mot de passe).
L’analyse et l’entraînement fonctionnent dans le navigateur. La progression reste sur l’appareil tant que tu ne choisis pas de la sauvegarder en ligne ou de partager un bilan.

## Crédits et licences

- Moteur : [Stockfish.js](https://github.com/nmrugg/stockfish.js) 18 lite (et 10 en secours) — GPL v3.
- Règles : [chess.js](https://github.com/jhlywa/chess.js) 0.10.3 — licence BSD.
- Pièces : jeu « Cburnett » (Wikimedia Commons), via cm-chessboard — CC BY-SA 3.0.
- Problèmes : instantané des problèmes Lichess ([linrock/lichess-puzzle-db](https://github.com/linrock/lichess-puzzle-db)), thèmes calculés par l'app ; recueil de positions de parties publié avec [chess-console-puzzles](https://www.npmjs.com/package/chess-console-puzzles) (MIT), solutions vérifiées par Stockfish.
- Données de parties : API publique de Chess.com. Projet indépendant, non affilié à Chess.com.

---

## Version 2 bêta — copie de travail (18 décembre 2026)

Version bêta préparée pour le remplacement de la version Web, avec les ressources et moteurs originaux. Une branche de sauvegarde conserve l'ancienne version.

### Essayer localement

1. Décompresser l'archive dans un dossier.
2. Ouvrir un terminal dans le dossier contenant `index.html`.
3. Lancer `python3 -m http.server 8000` (ou `python -m http.server 8000` selon le système).
4. Ouvrir http://localhost:8000 dans Chrome ou Firefox. L'ouverture directe du fichier HTML ne garantit pas les workers, le stockage et les ressources hors ligne.
5. Le service worker est activé sur HTTPS ou localhost. Pour un téléphone réel, utiliser une instance de préproduction HTTPS distincte de la version actuelle.

Avant toute migration vers un site existant : exporter la progression actuelle depuis les réglages, tester la restauration de cette sauvegarde dans une instance distincte, et sauvegarder le code. Les sauvegardes v1 et v2 sont prises en charge lorsque leurs champs sont valides. Une ancienne partie importée incorrectement peut faire refuser une sauvegarde ; aucune suppression n'est effectuée automatiquement.

### Vérifier avec les tests

Avec Node.js 18 ou plus récent, lancer `node --test tests/entry.cjs tests/navigation.cjs tests/parcours.cjs tests/social.cjs tests/regression.cjs tests/guided-openings.cjs tests/courses.cjs tests/boards.cjs tests/move-guide.cjs`. Aucun paquet npm requis. Les tests couvrent les données, plusieurs fonctions métier, la navigation avec DOM simulé et un vrai démarrage Stockfish 18 en ligne de commande. Ils ne remplacent pas un test end-to-end sur Android ou dans un navigateur complet.

Voir `CHANGELOG-V2.md` et `THIRD_PARTY_NOTICES.md` pour les modifications et les limites de cette bêta.

## Version 2.1 bêta

Analyse par coup, navigation entre erreurs, indice pédagogique interne et coach enrichi à partir des bilans récents. Voir [CHANGELOG-V2.1.md](CHANGELOG-V2.1.md). Les sauvegardes V2 restent compatibles et les dates de révision modernes sont acceptées à la restauration.

## Version 2.2 bêta

Bibliothèque d'ouvertures filtrable, modes Explorer, S'entraîner et Examen, navigation coup par coup avec branches du répertoire, 84 variantes et 19 finales. Les 5 905 problèmes et l'historique de progression existants sont conservés. Voir [CHANGELOG-V2.2.md](CHANGELOG-V2.2.md).

## Version 2.3 bêta

Gère plusieurs profils **locaux** depuis Réglages, exporte tous les profils ou un seul, vérifie les sauvegardes avant import et bénéficie d'un point de retour après restauration. Transfert manuel par fichier JSON ; pas de synchronisation cloud ni compte authentifié. Voir [CHANGELOG-V2.3.md](CHANGELOG-V2.3.md).

## Version 2.4 bêta

Des défis quotidiens et hebdomadaires, six récompenses et des niveaux XP valorisent la réussite autonome. Les points sont locaux à chaque profil et indépendants de l'Elo ; les sauvegardes des versions précédentes restent compatibles. Voir [les changements et règles de progression](CHANGELOG-V2.4.md).

## Version 2.5 bêta

Le coach transforme les erreurs de parties personnelles en corrections ciblées, propose leur révision par phase de jeu, montre le coup joué et le coup recommandé après l'exercice et compare les analyses suffisamment documentées. Le plan du jour adapte son budget à ces corrections. Voir [le journal de version](CHANGELOG-V2.5.md).

## Version 2.6 bêta

Le parcours de cours et les trophées individuels sont intégrés au profil. Voir [le journal de version](CHANGELOG-V2.6.md) et [le fonctionnement actuel des cours](#apprendre-avec-les-cours).

## Version 2.7 bêta

Parties d'entraînement contre Stockfish depuis la position initiale ou affichée, cinq niveaux indicatifs, aide facultative, pause, historique local et revue créant les corrections issues des erreurs. Les statistiques d'entraînement restent séparées de Chess.com. Voir [le journal de version](CHANGELOG-V2.7.md).

## V2.8 bêta — interface et installation
Interface responsive vert forêt, navigation adaptée aux petits et grands écrans, huit palettes, trois tailles d'échiquier, réglages d'accessibilité et aperçu. Installation proposée lorsque le navigateur le permet et vérification du cache hors connexion. Voir [changements V2.8](CHANGELOG-V2.8.md) et [préparation Play Store](PLAY-STORE.md).

## V2.9 bêta — coach hebdomadaire
Programme ciblé adapté au niveau de partie connu et aux faiblesses documentées, objectifs hebdomadaires par profil, bilan comparatif et raccourcis vers les révisions d'ouvertures et exercices ciblés. Voir [changements V2.9](CHANGELOG-V2.9.md).
