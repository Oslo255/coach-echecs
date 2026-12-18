"""Vérifie le manifeste XML extrait d'un AAB par bundletool."""
import argparse
import xml.etree.ElementTree as ET

NS = "{http://schemas.android.com/apk/res/android}"

def verify(xml, package, version_code):
    root = ET.fromstring(xml)
    sdk = root.find("uses-sdk")
    if root.tag != "manifest" or root.get("package") != package:
        raise ValueError("Identifiant du paquet inattendu")
    if root.get(NS+"versionCode") != str(version_code) or root.get(NS+"versionName") != "3.3":
        raise ValueError("Version inattendue : vérifier versionCode et versionName")
    if sdk is None or int(sdk.get(NS+"targetSdkVersion", "0")) < 36:
        raise ValueError("SDK cible inférieur à 36")
    return True

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("manifest")
    p.add_argument("package")
    p.add_argument("version_code", type=int)
    a = p.parse_args()
    try:
        with open(a.manifest, encoding="utf-8") as file:
            verify(file.read(), a.package, a.version_code)
        print("Identifiant, version et SDK cible vérifiés. Signature, sécurité et conformité restent à contrôler.")
    except (ValueError, ET.ParseError, OSError) as exc:
        p.error(str(exc))
