import json
import tempfile
import unittest
from pathlib import Path
from checkpoint_vault import digest,verify,snapshot,restore

class VaultTests(unittest.TestCase):
    def test_roundtrip_and_corruption(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); source=root/"source"; source.mkdir()
            (source/"weights.pt").write_bytes(b"test weights")
            (source/"tokenizer.json").write_text("[]")
            pins=dict(schema="chaos-core-test",config={"width":4},parameters=16,weights_sha256=digest(source/"weights.pt"),tokenizer_sha256=digest(source/"tokenizer.json"))
            (source/"report.json").write_text(json.dumps(pins))
            backup=snapshot(source,root/"vault",pins)
            self.assertEqual(backup,snapshot(source,root/"vault",pins))
            restored=restore(backup,root/"restored",pins)
            self.assertEqual(verify(source,pins),verify(restored,pins))
            with self.assertRaises(FileExistsError): restore(backup,restored,pins)
            with self.assertRaises(ValueError): verify(source,{**pins,"parameters":17})
            (backup/"weights.pt").write_bytes(b"corrupt")
            with self.assertRaises(ValueError): restore(backup,root/"bad",pins)
            self.assertFalse((root/"bad").exists())
    def test_reject_symlink(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); (root/"target").write_bytes(b"x")
            (root/"weights.pt").symlink_to(root/"target")
            with self.assertRaises(ValueError): verify(root,{})
if __name__=="__main__": unittest.main()
