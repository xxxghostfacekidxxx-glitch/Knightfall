import hashlib
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import offline


class OfflineTests(unittest.TestCase):
    def setUp(self):
        path = TemporaryDirectory()
        self.addCleanup(path.cleanup)
        root = Path(path.name)
        self.primary, self.standby = root / "checkpoint", root / "standby"
        self.primary.mkdir()
        for name in offline.LIMITS:
            (self.primary / name).write_bytes(name.encode())
        pins = {name: hashlib.sha256(name.encode()).hexdigest() for name in offline.PINS}
        patcher = patch.object(offline, "PINS", pins)
        patcher.start()
        self.addCleanup(patcher.stop)

    def test_prepare_creates_distinct_files_and_preserves_valid_copy(self):
        self.assertTrue(offline.prepare(self.primary, self.standby))
        self.assertFalse(offline.prepare(self.primary, self.standby))
        for name in offline.LIMITS:
            self.assertFalse((self.primary / name).samefile(self.standby / name))

    def test_corrupt_primary_never_creates_standby(self):
        (self.primary / "weights.pt").write_bytes(b"bad")
        with self.assertRaisesRegex(ValueError, "Checksum failed"):
            offline.prepare(self.primary, self.standby)
        self.assertFalse(self.standby.exists())

    def test_corrupt_standby_is_not_overwritten(self):
        offline.prepare(self.primary, self.standby)
        path = self.standby / "weights.pt"
        path.write_bytes(b"bad")
        with self.assertRaisesRegex(ValueError, "Checksum failed"):
            offline.prepare(self.primary, self.standby)
        self.assertEqual(path.read_bytes(), b"bad")

    def test_hard_linked_standby_is_rejected(self):
        self.standby.mkdir()
        for name in offline.LIMITS:
            (self.standby / name).hardlink_to(self.primary / name)
        with self.assertRaisesRegex(ValueError, "separate files"):
            offline.prepare(self.primary, self.standby)

    def test_lite_works_without_third_party_packages(self):
        cmd = [sys.executable, "-S", offline.__file__, "lite"]
        ok = subprocess.run([*cmd, "Add 7 and 5"], capture_output=True, text=True)
        bad = subprocess.run([*cmd, "Tell me a story"], capture_output=True, text=True)
        self.assertEqual((ok.returncode, ok.stdout.strip()), (0, "12"))
        self.assertEqual((bad.returncode, bad.stdout), (2, ""))
        self.assertIn("no neural model", bad.stderr)


if __name__ == "__main__":
    unittest.main()
