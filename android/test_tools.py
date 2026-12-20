import unittest
from pathlib import Path
from preflight import check
from assetlinks import statement
from verify_bundle import verify

class Tools(unittest.TestCase):
    def test_preflight(self):
        self.assertTrue(check(Path(__file__).resolve().parents[1]))
    def test_assetlinks(self):
        fp = ":".join(f"{i:02x}" for i in range(32))
        self.assertEqual(statement("fr.example.coach", fp)[0]["target"]["sha256_cert_fingerprints"], [fp.upper()])
        for package, fingerprint in [("bad", fp), ("fr.example.coach", "00"), ("fr.example.coach", ":".join(["00"]*32))]:
            with self.assertRaises(ValueError):
                statement(package, fingerprint)
    def test_bundle(self):
        xml = '<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="fr.example.coach" android:versionCode="540" android:versionName="5.4"><uses-sdk android:targetSdkVersion="36"/></manifest>'
        self.assertTrue(verify(xml,"fr.example.coach",540))
        for bad in [xml.replace('"36"','"35"'),xml.replace('"540"','"519"'),xml.replace('"5.4"','"2.9"')]:
            with self.assertRaises(ValueError):
                verify(bad,"fr.example.coach",540)

if __name__ == "__main__":
    unittest.main()
