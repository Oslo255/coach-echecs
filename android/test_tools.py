import unittest
from assetlinks import statement
from verify_bundle import verify

class Tools(unittest.TestCase):
    def test_assetlinks(self):
        fp = ":".join(f"{i:02x}" for i in range(32))
        self.assertEqual(statement("fr.example.coach", fp)[0]["target"]["sha256_cert_fingerprints"], [fp.upper()])
        for package, fingerprint in [("bad", fp), ("fr.example.coach", "00"), ("fr.example.coach", ":".join(["00"]*32))]:
            with self.assertRaises(ValueError):
                statement(package, fingerprint)
    def test_bundle(self):
        xml = '<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="fr.example.coach" android:versionCode="390" android:versionName="3.9"><uses-sdk android:targetSdkVersion="36"/></manifest>'
        self.assertTrue(verify(xml,"fr.example.coach",390))
        for bad in [xml.replace('"36"','"35"'),xml.replace('"390"','"309"'),xml.replace('"3.9"','"2.9"')]:
            with self.assertRaises(ValueError):
                verify(bad,"fr.example.coach",390)

if __name__ == "__main__":
    unittest.main()
