"""Protocol and architecture regression tests; no production weights or network services."""
import json
import tempfile
import threading
import unittest
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from local_service import CONFIGS, digest, load_engine, make_server
from core import Core
from expand import cached_forward
import torch

class StandbyTests(unittest.TestCase):
    def test_loopback_protocol(self):
        calls = []
        def generate(prompt):
            calls.append(prompt)
            if prompt == "fail":
                raise RuntimeError("private failure")
            return "local output"
        pin, tok = "a"*64, "b"*64
        server = make_server("chaos-core-009", pin, tok, generate, 0)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        base = "http://127.0.0.1:" + str(server.server_port)
        def send(data, route="/generate"):
            req = Request(base+route, data=json.dumps(data).encode(), headers={"Content-Type":"application/json"})
            try:
                with urlopen(req, timeout=3) as response:
                    return response.status, json.load(response)
            except HTTPError as error:
                with error:
                    return error.code, json.load(error)
        try:
            with urlopen(base+"/health", timeout=3) as response:
                self.assertFalse(json.load(response)["externalInference"])
            good = dict(prompt="test", checkpoint=pin, tokenizer=tok)
            status, output = send(good)
            self.assertEqual(status, 200)
            self.assertEqual(output["model"], "chaos-core-009")
            self.assertFalse(output["externalInference"])
            self.assertEqual(send(dict(good, checkpoint="c"*64))[0], 409)
            self.assertEqual(send(dict(good, prompt="é"*71))[0], 400)
            self.assertEqual(send(dict(good, extra="untrusted"))[0], 400)
            self.assertEqual(send(dict(good, prompt="fail"))[0], 503)
            self.assertEqual(calls, ["test", "fail"])
        finally:
            server.shutdown()
            server.server_close()
            thread.join(3)

    def test_checkpoint_architecture_and_cached_forward(self):
        torch.set_num_threads(2)
        torch.manual_seed(90)
        expected_parameters = {
            "chaos-core-008": 984192,
            "chaos-core-009": 1837184,
            "chaos-core-010": 2690176,
            "chaos-core-011": 2690176,
            "chaos-core-012": 2690176,
            "chaos-core-013": 2690176,
            "chaos-core-016": 2690176,
            "chaos-core-017": 2690176,
            "chaos-core-018": 2690176,
        }
        self.assertEqual(set(CONFIGS), set(expected_parameters))
        for model, config in CONFIGS.items():
            with self.subTest(model=model):
                net = Core(**config).eval()
                self.assertEqual(sum(p.numel() for p in net.parameters()), expected_parameters[model])
                tokens = torch.tensor([[257, 4, 5, 6]])
                with torch.no_grad():
                    expected = net(tokens)[:, -1]
                    _, cache = cached_forward(net, tokens[:, :-1])
                    result, _ = cached_forward(net, tokens[:, -1:], cache)
                torch.testing.assert_close(expected, result[:, -1], rtol=1e-4, atol=1e-5)

    def test_core_016_serves_reference_checkpoint(self):
        self.check_experimental_checkpoint("chaos-core-016", "chaos-core-016-reference")

    def test_core_017_serves_instruction_checkpoint(self):
        self.check_experimental_checkpoint("chaos-core-017", "chaos-core-017-instruction")

    def test_core_018_serves_phrasing_checkpoint(self):
        self.check_experimental_checkpoint("chaos-core-018", "chaos-core-018-phrasing")

    def check_experimental_checkpoint(self, model, schema):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            net = Core(**CONFIGS[model]).eval()
            # Force a deterministic generated token without relying on trained weights.
            with torch.no_grad():
                net.embedding.weight.zero_()
                for block in net.blocks:
                    block.out.weight.zero_()
                    block.down.weight.zero_()
                net.embedding.weight[258, 0] = 1
                net.embedding.weight[ord("x"), 0] = 2
            torch.save(net.state_dict(), root / "weights.pt")
            (root / "tokenizer.json").write_text(json.dumps([divmod(i, 256) for i in range(764)]))
            pins = {name: digest(root / name) for name in ("weights.pt", "tokenizer.json")}
            report = dict(schema=model, config=CONFIGS[model],
                          weights_sha256=pins["weights.pt"], tokenizer_sha256=pins["tokenizer.json"])
            (root / "report.json").write_text(json.dumps(report))
            with self.assertRaisesRegex(ValueError, "architecture"):
                load_engine(root, model, pins["weights.pt"], pins["tokenizer.json"])
            report["schema"] = schema
            (root / "report.json").write_text(json.dumps(report))

            # Bind an OS-assigned loopback port and run the very same engine used by the CLI.
            generate = load_engine(root, model, pins["weights.pt"], pins["tokenizer.json"])
            server = make_server(model, pins["weights.pt"], pins["tokenizer.json"], generate, 0)
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                base = f"http://127.0.0.1:{server.server_port}"
                with urlopen(base + "/health", timeout=3) as response:
                    health = json.load(response)
                self.assertEqual(health["model"], model)
                self.assertEqual(health["promptLimitBytes"], 896)
                self.assertTrue(health["experimental"])
                self.assertFalse(health["externalInference"])
                request = Request(base + "/generate",
                    data=json.dumps(dict(prompt="test " * 30, checkpoint=pins["weights.pt"],
                                         tokenizer=pins["tokenizer.json"])).encode(),
                    headers={"Content-Type": "application/json"})
                with urlopen(request, timeout=5) as response:
                    result = json.load(response)
                self.assertEqual(result["response"], "x" * 64)
                self.assertEqual(result["checkpoint"], pins["weights.pt"])
                self.assertFalse(result["externalInference"])
            finally:
                server.shutdown()
                server.server_close()
                thread.join(3)

    def test_bad_pins_rejected_before_loading(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root/"weights.pt").write_bytes(b"not a checkpoint")
            (root/"tokenizer.json").write_text("[]")
            (root/"report.json").write_text(json.dumps(dict(schema="chaos-core-009",config=CONFIGS["chaos-core-009"],weights_sha256="a"*64,tokenizer_sha256=digest(root/"tokenizer.json"))))
            with self.assertRaisesRegex(ValueError, "integrity mismatch"):
                load_engine(root,"chaos-core-009","a"*64,digest(root/"tokenizer.json"))
            with self.assertRaisesRegex(ValueError, "architecture"):
                load_engine(root,"chaos-core-008","a"*64,digest(root/"tokenizer.json"))

if __name__ == "__main__":
    unittest.main()
