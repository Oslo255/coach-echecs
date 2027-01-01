# Synthèse française de secours

Ce dossier contient un moteur de synthèse vocale autonome. Le navigateur lui envoie localement une phrase, une vitesse et un identifiant. Le moteur renvoie du son au format WAV. Il charge seulement les fichiers de ce dossier et fonctionne sans service de synthèse distant.

## Code et licence

- [meSpeak 2.0.2](https://github.com/mikolalysenko/mespeak/tree/5edce8f28455a74af54273fe60358c5098ed8f89), Norbert Landsteiner, 2011–2014, adaptation npm de Mikola Lysenko. Les fichiers sources `src/ESpeak.js`, `src/index.js`, `src/mespeak_config.json` et `voices/fr.json` de cette version sont copiés ici sans modification et sans étape de compilation.
- [speak.js et sources eSpeak](https://github.com/kripken/speak.js), Alon Zakai et contributeurs, à partir de la synthèse eSpeak de Jonathan Duddington.
- Le code de la passerelle `worker.js` est fourni directement sous sa forme source et sous la [GNU GPL v3](COPYING), comme le moteur. Ces composants sont fournis sans garantie.
