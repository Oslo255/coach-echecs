"""Contrôle hors ligne des fichiers web nécessaires à une TWA ; ne certifie pas Google Play."""
import json
import re
import struct
from pathlib import Path

def check(root):
    root = Path(root)
    manifest = json.loads((root / "manifest.webmanifest").read_text(encoding="utf-8"))
    if any(manifest.get(k) != "./" for k in ("id", "scope", "start_url")):
        raise ValueError("Identité, scope ou start_url inattendus")
    if manifest.get("display") != "standalone" or manifest.get("lang") != "fr":
        raise ValueError("Manifeste inadapté")
    for size in (192, 512):
        icons = [i for i in manifest.get("icons", []) if i.get("sizes") == f"{size}x{size}"]
        if not icons:
            raise ValueError(f"Icône {size} manquante")
        name = icons[0]["src"]
        if Path(name).name != name or name.startswith("."):
            raise ValueError("Chemin d'icône inattendu")
        png = (root / name).read_bytes()
        if png[:8] != b"\x89PNG\r\n\x1a\n" or struct.unpack(">II", png[16:24]) != (size, size):
            raise ValueError(f"Dimensions PNG incorrectes : {name}")
    sw = (root / "sw.js").read_text(encoding="utf-8")
    for group in ("CORE", "ENGINES"):
        match = re.search(rf"const {group}=\[(.*?)\];", sw)
        if not match:
            raise ValueError(f"Cache {group} non trouvé")
        entries = re.findall(r"'([^']+)'", match[1])
        for name in entries:
            if name == "./":
                continue
            if Path(name).name != name or not (root / name).is_file() or not (root / name).stat().st_size:
                raise ValueError(f"Ressource manquante : {name}")
    for path in ("confidentialite.html", "THIRD_PARTY_NOTICES.md", "licenses/GPL-3.0.txt", "licenses/chess.js-BSD.txt"):
        if not (root / path).is_file():
            raise ValueError(f"Document manquant : {path}")
    if any(root.rglob("*.jks")) or any(root.rglob("*.keystore")):
        raise ValueError("Ne pas conserver les clés de signature dans le dépôt")
    return True

if __name__ == "__main__":
    check(Path(__file__).resolve().parents[1])
    print("Ressources web et documents présents. Signature, droits, vérification d'origine et test Android non validés.")
