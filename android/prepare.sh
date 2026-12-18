#!/usr/bin/env bash
# Génère un projet TWA hors du dépôt ; aucune clé n'est stockée ici.
set -euo pipefail
out="${1:?Usage : bash android/prepare.sh /chemin/prive/projet-android [URL-manifeste]}"
manifest="${2:-https://oslo255.github.io/coach-echecs/manifest.webmanifest}"
command -v bubblewrap >/dev/null || { echo "Installer @bubblewrap/cli selon la documentation officielle."; exit 1; }
mkdir -p "$out"
[[ ! -e "$out/twa-manifest.json" ]] || { echo "Projet déjà existant, arrêt."; exit 1; }
echo "Vérifier que le manifeste publié est celui de la V3.5. Utiliser un identifiant unique validé et un SDK cible >= 36."
bubblewrap init --manifest="$manifest" --directory="$out"
echo "Projet généré. Vérifier versionName 3.5, versionCode 350 (si premier paquet), targetSdk et signature avant bubblewrap build."
