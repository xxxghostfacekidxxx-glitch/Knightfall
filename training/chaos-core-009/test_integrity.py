"""Defensive checkpoint and managed-worker integrity checks."""
import hashlib
from http.client import HTTPConnection
import io
import json
from pathlib import Path
import tempfile
import threading
import unittest
from unittest.mock import patch

import local_service as service
from worker_auth import matches, sign


class IntegrityTests(unittest.TestCase):
    def test_reject_symlink_and_oversized_artifacts(self):
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder)
            original=root/"original"
            original.write_bytes(b"data")
            (root/"report.json").symlink_to(original)
            with self.assertRaises(OSError):
                service.snapshot(root,"report.json")
            (root/"report.json").unlink()
            with (root/"report.json").open("wb") as f:
                f.truncate(service.ARTIFACT_LIMITS["report.json"]+1)
            with self.assertRaisesRegex(ValueError,"size"):
                service.snapshot(root,"report.json")

    def test_load_passes_the_verified_bytes_to_torch(self):
        # Small valid model fixture using the same loader as real Core 018.
        profile=dict(vocab=260,width=16,heads=2,layers=1,context=32)
        model="integrity-fixture"
        with tempfile.TemporaryDirectory() as folder, patch.dict(service.CONFIGS,{model:profile}):
            root=Path(folder)
            (root/"tokenizer.json").write_bytes(b"[]")
            net=service.Core(**profile)
            service.torch.save(net.state_dict(),root/"weights.pt")
            w=service.digest(root/"weights.pt")
            t=service.digest(root/"tokenizer.json")
            (root/"report.json").write_text(json.dumps(dict(schema=model,config=profile,
                weights_sha256=w,tokenizer_sha256=t)))
            real_load=service.torch.load
            seen=[]
            def inspect(source,**kw):
                self.assertIsInstance(source,io.BytesIO)
                self.assertEqual(hashlib.sha256(source.getvalue()).hexdigest(),w)
                self.assertTrue(kw["weights_only"])
                seen.append(True)
                return real_load(source,**kw)
            with patch.object(service.torch,"load",side_effect=inspect):
                self.assertTrue(callable(service.load_engine(root,model,w,t)))
            self.assertEqual(seen,[True])

    def test_reports_cannot_override_trusted_pins(self):
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder)
            p=root/"weights.pt"
            p.write_bytes(b"untrusted fixture")
            (root/"tokenizer.json").write_bytes(b"[]")
            model="chaos-core-018"
            t=service.digest(root/"tokenizer.json")
            (root/"report.json").write_text(json.dumps(dict(schema=service.CHECKPOINT_SCHEMAS[model],
                config=service.CONFIGS[model],weights_sha256=service.digest(p),tokenizer_sha256=t)))
            with patch.object(service.torch,"load") as load:
                with self.assertRaisesRegex(ValueError,"integrity mismatch"):
                    service.load_engine(root,model,"a"*64,t)
                load.assert_not_called()

    def test_managed_worker_requires_auth_and_signs_reply(self):
        model="chaos-core-018"
        key,w,t,nonce="d"*64,"a"*64,"b"*64,"f"*32
        calls=[]
        server=service.make_server(model,w,t,lambda p:(calls.append(p) or "ok"),0,worker_key=key)
        thread=threading.Thread(target=server.serve_forever,daemon=True)
        thread.start()
        body=json.dumps(dict(prompt="test",checkpoint=w,tokenizer=t)).encode()
        def post(headers):
            conn=HTTPConnection("127.0.0.1",server.server_port,timeout=3)
            try:
                conn.request("POST","/generate",body=body,headers={"Content-Type":"application/json",**headers})
                r=conn.getresponse()
                return r.status,r.getheader("X-Chaos-Signature"),r.read()
            finally:
                conn.close()
        try:
            self.assertEqual(post({})[0],403)
            self.assertEqual(calls,[])
            signature=sign(key,"request",nonce,b"POST",b"/generate",body)
            status,sig,reply=post({"X-Chaos-Nonce":nonce,"X-Chaos-Signature":signature})
            self.assertEqual((status,calls),(200,["test"]))
            self.assertTrue(matches(sig,sign(key,"response",nonce,b"200",reply)))
            self.assertFalse(matches(sig,sign(key,"response",nonce,b"200",b"different reply")))
        finally:
            server.shutdown()
            server.server_close()
            thread.join(3)


if __name__=="__main__":
    unittest.main()
