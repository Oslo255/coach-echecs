# Coach d'échecs 2.4 bêta — défis et progression

- Accueil : niveaux (100 XP par niveau), défis quotidiens et hebdomadaires, six récompenses progressives, accès direct aux entraînements et explication des règles.
- XP pour une tactique résolue sans aide ni erreur (5 XP, au maximum 10/jour), une variante mémorisée sans aide ni erreur (10 XP, 3/jour), une finale atteinte sans indice ni annulation (15 XP, 2/jour), une revue comprenant au moins 10 coups évalués (20 XP, 2/jour). Un même exercice ne rapporte qu'une fois par jour. Une analyse libre reste possible et n'est pas assimilée à une partie personnelle.
- Défis au rythme de la date locale et de la semaine commençant le lundi, indépendants du plan adaptatif. Conservation du total et des compteurs XP, historique anti-doublon sur les 180 dernières dates d'activité. Pas de crédit en cas de retour de l'horloge avant le dernier jour enregistré.
- Les points XP n'affectent ni le classement Chess.com ni l'Elo tactique interne. La progression antérieure reste intacte ; seuls les XP commencent à zéro. Données locales, exportables avec le profil, sans classement ni service distant.
- Correction : une indication de finale reçue tardivement ne s'applique plus à une position différente.
- Cache hors ligne renouvelé. Les 5905 problèmes, 74 variantes, 19 finales, profils, analyses et révisions sont conservés sans changement de données.

## Vérification
`node --test tests/regression.cjs` : 32 tests (règles d'échecs, Stockfish réel, navigation DOM simulée, profils, sauvegardes, défis et XP). Aucun test sur un téléphone Android réel ; installation/mise à jour PWA et affichage tactile à vérifier sur appareil.
