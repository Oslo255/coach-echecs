# Voix intégrées

Le navigateur utilise ce programme autonome lorsqu'une voix système manque. Le programme reçoit une phrase, la langue et une vitesse et retourne un son WAV mono. Les textes ne quittent pas le navigateur.

Le fichier `engine.js` et les données de `espeak-ng.data` proviennent de [@echogarden/espeak-ng-emscripten 0.3.5](https://www.npmjs.com/package/@echogarden/espeak-ng-emscripten/v/0.3.5). [Sources et script de compilation](https://github.com/echogarden-project/espeak-ng/tree/fork) et [instructions Emscripten](https://github.com/echogarden-project/espeak-ng-emscripten). [Projet eSpeak NG](https://github.com/espeak-ng/espeak-ng).

Modification du 1er janvier 2027 pour Chess Coach. Le paquet a été réduit aux fichiers de phonèmes, aux dictionnaires et aux voix nécessaires aux dix langues proposées. Les offsets dans le chargeur ont été mis à jour en conséquence. Le module et la passerelle sont fournis sous la [GNU GPL v3](COPYING), sans garantie. Le script `prepare.py` reproduit le filtrage à partir du paquet npm.
