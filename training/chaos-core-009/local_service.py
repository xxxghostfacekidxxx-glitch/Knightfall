"""First-party Chaos Core CPU inference service, private loopback only.

Run two processes with distinct checkpoint directories and ports for standby.
The platform's private service bridge must be provisioned separately.
"""
import argparse
import hashlib
import io
import json
import os
import re
import socket
import sys
import stat
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "chaos-core-008"))
from core import Core, Tokenizer
from worker_auth import KEY_ENV, NONCE, check_key, matches, sign
from expand import generate_cached
import torch

CONFIGS = {
    "chaos-core-008": dict(vocab=1024, width=128, heads=4, layers=4, context=384),
    "chaos-core-009": dict(vocab=1024, width=128, heads=4, layers=8, context=768),
    "chaos-core-010": dict(vocab=1024, width=128, heads=4, layers=12, context=1024),
    "chaos-core-011": dict(vocab=1024, width=128, heads=4, layers=12, context=1024),
    "chaos-core-012": dict(vocab=1024, width=128, heads=4, layers=12, context=1024),
    "chaos-core-013": dict(vocab=1024, width=128, heads=4, layers=12, context=1024),
    "chaos-core-016": dict(vocab=1024, width=128, heads=4, layers=12, context=1024),
    "chaos-core-017": dict(vocab=1024, width=128, heads=4, layers=12, context=1024),
    "chaos-core-018": dict(vocab=1024, width=128, heads=4, layers=12, context=1024),
}

CHECKPOINT_SCHEMAS = {
    "chaos-core-016": "chaos-core-016-reference",
    "chaos-core-017": "chaos-core-017-instruction",
    "chaos-core-018": "chaos-core-018-phrasing",
}
LONG_CONTEXT_MODELS = frozenset(("chaos-core-013", "chaos-core-016", "chaos-core-017", "chaos-core-018"))

def digest(path):
    h = hashlib.sha256()
    with Path(path).open("rb") as file:
        for chunk in iter(lambda: file.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()

ARTIFACT_LIMITS = {"report.json": 1024**2, "weights.pt": 64*1024**2, "tokenizer.json": 512*1024}

def snapshot(directory, name):
    """Read one bounded regular file without following an artifact symlink."""
    limit = ARTIFACT_LIMITS[name]
    fd = os.open(directory / name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    with os.fdopen(fd, "rb") as file:
        info = os.fstat(file.fileno())
        if not stat.S_ISREG(info.st_mode) or not 0 < info.st_size <= limit:
            raise ValueError("invalid checkpoint artifact type or size")
        data = file.read(limit + 1)
    if not 0 < len(data) <= limit:
        raise ValueError("invalid checkpoint artifact size")
    return data

def load_engine(directory, model, weights_pin, tokenizer_pin):
    directory = Path(directory)
    if model not in CONFIGS or not all(isinstance(p, str) and re.fullmatch(r"[a-f0-9]{64}", p) for p in (weights_pin, tokenizer_pin)):
        raise ValueError("Explicit model and valid SHA-256 pins required")
    profile = CONFIGS[model]
    report = json.loads(snapshot(directory, "report.json"))
    if not isinstance(report, dict) or report.get("schema") != CHECKPOINT_SCHEMAS.get(model, model) or report.get("config") != profile:
        raise ValueError("Unexpected checkpoint architecture")
    snapshots = {}
    for name, pin, field in (("weights.pt", weights_pin, "weights_sha256"), ("tokenizer.json", tokenizer_pin, "tokenizer_sha256")):
        data = snapshot(directory, name)
        if report.get(field) != pin or hashlib.sha256(data).hexdigest() != pin:
            raise ValueError("Checkpoint integrity mismatch")
        snapshots[name] = data

    torch.set_num_threads(2)
    tokenizer = Tokenizer(json.loads(snapshots["tokenizer.json"]))
    if tokenizer.size != profile["vocab"]:
        raise ValueError("Unexpected tokenizer size")
    net = Core(**profile)
    # Deserialize only the in-memory bytes whose hashes we verified above.
    state = torch.load(io.BytesIO(snapshots["weights.pt"]), weights_only=True, map_location="cpu")
    net.load_state_dict(state, strict=True)
    if any(not torch.isfinite(param).all().item() for param in net.parameters()):
        raise ValueError("Non-finite checkpoint parameter")
    net.eval()
    return lambda prompt: generate_cached(net, tokenizer, prompt, 64)

def make_server(model, weights_pin, tokenizer_pin, generate, port=8766, *, enable_exact_tools=False, worker_key=None):
    check_key(worker_key)
    if model not in CONFIGS: raise ValueError("Unknown model")
    if enable_exact_tools and model != "chaos-core-018":
        raise ValueError("Exact tools are an experimental Core 018 option")
    if enable_exact_tools:
        from exact_tools import answer as exact_answer
    prompt_limit = 896 if model in LONG_CONTEXT_MODELS else 140
    body_limit = 8192 if model in LONG_CONTEXT_MODELS else 2048
    class Handler(BaseHTTPRequestHandler):
        def setup(self):
            super().setup()
            self.connection.settimeout(6)
        def log_message(self, *args):
            pass  # No prompt or response logging.
        def authorize(self, raw=b""):
            self.auth_nonce = None
            if worker_key is None:
                return True
            nonce = self.headers.get("X-Chaos-Nonce", "")
            signature = self.headers.get("X-Chaos-Signature", "")
            if not NONCE.fullmatch(nonce) or not matches(signature, sign(
                worker_key, "request", nonce, self.command.encode(), self.path.encode(), raw
            )):
                self.respond(403, {"error":"managed worker authentication required"})
                return False
            self.auth_nonce = nonce
            return True
        def respond(self, status, data):
            body = json.dumps(data, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            nonce = getattr(self, "auth_nonce", None)
            if nonce is not None:
                self.send_header("X-Chaos-Signature", sign(worker_key, "response", nonce,
                                                          str(status).encode(), body))
            self.end_headers()
            self.wfile.write(body)
        def do_GET(self):
            if not self.authorize():
                return
            if self.path != "/health":
                return self.respond(404, {"error": "unknown route"})
            self.respond(200, {"model": model, "checkpoint": weights_pin,
                               "tokenizer": tokenizer_pin, "externalInference": False,
                               "experimental": True, "promptLimitBytes": prompt_limit,
                               **({"exactTools": True} if enable_exact_tools else {})})
        def do_POST(self):
            exact = enable_exact_tools and self.path == "/tools/answer"
            if self.path != "/generate" and not exact:
                return self.respond(404, {"error": "unknown route"})
            try:
                if self.headers.get_content_type() != "application/json":
                    return self.respond(415, {"error": "JSON required"})
                length = int(self.headers.get("Content-Length", "0"))
                if not 0 < length <= body_limit:
                    return self.respond(413, {"error": "body limit"})
                raw = self.rfile.read(length)
                if not self.authorize(raw):
                    return
                data = json.loads(raw)
                if not isinstance(data, dict) or set(data) != {"prompt", "checkpoint", "tokenizer"}:
                    return self.respond(400, {"error": "invalid request"})
                if data["checkpoint"] != weights_pin or data["tokenizer"] != tokenizer_pin:
                    return self.respond(409, {"error": "checkpoint or tokenizer mismatch"})
                prompt = data["prompt"]
                if not isinstance(prompt, str) or not prompt.strip() or len(prompt.encode("utf-8")) > prompt_limit:
                    return self.respond(400, {"error": "prompt limit"})
            except (ValueError, TypeError, UnicodeError, socket.timeout):
                return self.respond(400, {"error": "invalid request"})
            if exact:
                result = exact_answer(prompt)
                if result is None:
                    return self.respond(422, {"error": "unsupported or ambiguous local instruction",
                                              "model": model, "checkpoint": weights_pin,
                                              "tokenizer": tokenizer_pin, "experimental": True,
                                              "answerSource": "exact-tools", "externalInference": False})
                return self.respond(200, {**result, "model": model, "checkpoint": weights_pin,
                                          "tokenizer": tokenizer_pin, "externalInference": False,
                                          "experimental": True, "answerSource": "exact-tools"})
            try:
                answer = generate(prompt)
                if not isinstance(answer, str) or not answer.strip() or len(answer) > 2000:
                    raise ValueError("invalid output")
            except Exception:
                return self.respond(503, {"error": "local generation failed; no fallback"})
            self.respond(200, {"response": answer, "model": model,
                               "checkpoint": weights_pin, "tokenizer": tokenizer_pin,
                               "externalInference": False, "experimental": True})
    return HTTPServer(("127.0.0.1", port), Handler)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("directory")
    parser.add_argument("--model", choices=CONFIGS, required=True)
    parser.add_argument("--weights-sha256", required=True)
    parser.add_argument("--tokenizer-sha256", required=True)
    parser.add_argument("--port", type=int, default=8766)
    parser.add_argument("--enable-exact-tools", action="store_true")
    args = parser.parse_args()
    generate = load_engine(args.directory, args.model, args.weights_sha256, args.tokenizer_sha256)
    server = make_server(args.model, args.weights_sha256, args.tokenizer_sha256, generate, args.port,
                         enable_exact_tools=args.enable_exact_tools, worker_key=os.getenv(KEY_ENV))
    try:
        server.serve_forever()
    finally:
        server.server_close()
