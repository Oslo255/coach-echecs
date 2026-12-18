"""Génération Digital Asset Links à partir d'une véritable empreinte Play."""
import argparse
import json
import re

def statement(package, fingerprint):
    if not re.fullmatch(r"[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z][A-Za-z0-9_]*)+", package):
        raise ValueError("Identifiant Android invalide")
    if not re.fullmatch(r"(?:[0-9A-Fa-f]{2}:){31}[0-9A-Fa-f]{2}", fingerprint):
        raise ValueError("Empreinte SHA-256 attendue : 32 octets hexadécimaux séparés par des deux-points")
    if len(set(fingerprint.upper().split(":"))) == 1:
        raise ValueError("Empreinte manifestement fictive")
    return [{"relation": ["delegate_permission/common.handle_all_urls"], "target": {
        "namespace": "android_app", "package_name": package,
        "sha256_cert_fingerprints": [fingerprint.upper()]}}]

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("package")
    parser.add_argument("fingerprint")
    args = parser.parse_args()
    try:
        print(json.dumps(statement(args.package, args.fingerprint), indent=2))
    except ValueError as exc:
        parser.error(str(exc))
