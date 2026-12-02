"""First-party Chaos Core CPU inference service, private loopback only.

Run two processes with distinct checkpoint directories and ports for standby.
The platform's private service bridge must be provisioned separately.
"""
import argparse
import hashlib
import json
import re
import socket
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "chaos-core-008"))
from core import restore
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

def load_engine(directory, model, weights_pin, tokenizer_pin):
    directory = Path(directory)
    if model not in CONFIGS or not all(isinstance(p, str) and re.fullmatch(r"[a-f0-9]{64}", p) for p in (weights_pin, tokenizer_pin)):
        raise ValueError("Explicit model and valid SHA-256 pins required")
    report = json.loads((directory / "report.json").read_text())
    if report.get("schema") != CHECKPOINT_SCHEMAS.get(model, model) or report.get("config") != CONFIGS[model]:
        raise ValueError("Unexpected checkpoint architecture")
    for name, pin, field in (("weights.pt", weights_pin, "weights_sha256"), ("tokenizer.json", tokenizer_pin, "tokenizer_sha256")):
        if report.get(field) != pin or digest(directory / name) != pin:
            raise ValueError("Checkpoint integrity mismatch")
    torch.set_num_threads(2)
    net, tokenizer = restore(directory)
    if net.config != CONFIGS[model] or tokenizer.size != 1024:
        raise ValueError("Unexpected loaded architecture")
    net.eval()
    return lambda prompt: generate_cached(net, tokenizer, prompt, 64)

def make_server(model, weights_pin, tokenizer_pin, generate, port=8766, *, enable_exact_tools=False):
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
        def respond(self, status, data):
            body = json.dumps(data, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        def do_GET(self):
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
                data = json.loads(self.rfile.read(length))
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
                         enable_exact_tools=args.enable_exact_tools)
    try:
        server.serve_forever()
    finally:
        server.server_close()
