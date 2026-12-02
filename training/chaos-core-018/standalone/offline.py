"""Check, start, or use the extracted Miss Chaos Core 018 offline release."""
import argparse
import hashlib
from http.client import HTTPConnection, HTTPException
import json
import os
from pathlib import Path
import platform
import shutil
import sys

HERE = Path(__file__).resolve().parent
BUNDLE = HERE.parents[2]
HOST = "127.0.0.1"
PINS = {
    "weights.pt": "5aecb8d210f97fe0c9e157da2a07561e9159b0b705ce972060eee32711072172",
    "tokenizer.json": "5d1249efb19352cb96ba9213a1ffc08dd11669648c50afa7cdaf7e5b7e7b0456",
}
LIMITS = {"report.json": 1 << 20, "weights.pt": 64 << 20, "tokenizer.json": 512 << 10}


def verify(directory):
    if directory.is_symlink() or not directory.is_dir():
        raise ValueError(f"Expected a real checkpoint directory: {directory}")
    for name, limit in LIMITS.items():
        path = directory / name
        if path.is_symlink() or not path.is_file():
            raise ValueError(f"Missing or not a regular bundle file: {path}")
        with path.open("rb") as f:
            data = f.read(limit + 1)
        if not data or len(data) > limit:
            raise ValueError(f"File size is outside the expected range: {path}")
        if name in PINS and hashlib.sha256(data).hexdigest() != PINS[name]:
            raise ValueError(f"Checksum failed for {path}. Re-extract the original bundle.")


def verify_pair(primary, standby):
    verify(standby)
    if any((primary / name).samefile(standby / name) for name in LIMITS):
        raise ValueError("The standby must contain separate files, not links to the primary.")


def prepare(primary, standby):
    verify(primary)
    try:
        standby.mkdir(mode=0o700)
    except FileExistsError:
        verify_pair(primary, standby)
        return False
    created = []
    try:
        for name in LIMITS:
            source, target = primary / name, standby / name
            with source.open("rb") as src, target.open("xb") as dst:
                created.append(target)
                shutil.copyfileobj(src, dst)
        verify_pair(primary, standby)
    except BaseException:
        # Never remove or replace a pre-existing standby.
        for file in created:
            file.unlink(missing_ok=True)
        standby.rmdir()
        raise
    return True


def check_runtime():
    if sys.version_info < (3, 11):
        raise ValueError("Core 018 needs Python 3.11 or later.")
    if platform.system() != "Linux":
        raise ValueError("This bundle targets Linux. On Chromebook, use the Linux terminal.")
    try:
        import torch
        if torch.ones(1, device="cpu").item() != 1:
            raise RuntimeError("CPU tensor smoke test returned an unexpected result")
    except (ImportError, OSError, RuntimeError) as error:
        raise ValueError(f"CPU PyTorch is not working in this Python environment: {error}") from error
    return torch.__version__


def request(port, prompt=None, neural=False):
    conn = HTTPConnection(HOST, port, timeout=8)
    try:
        if prompt is None:
            conn.request("GET", "/health")
        else:
            body = json.dumps({"prompt": prompt, "mode": "neural" if neural else "exact"})
            conn.request("POST", "/answer", body, {"Content-Type": "application/json"})
        res = conn.getresponse()
        raw = res.read(8193)
        if len(raw) > 8192:
            raise ValueError("Oversized response from local gateway.")
        row = json.loads(raw)
        if not isinstance(row, dict) or row.get("externalInference") is not False:
            raise ValueError("Unexpected response from local gateway.")
        return res.status, row
    except (OSError, HTTPException) as error:
        raise ValueError(f"Local gateway did not respond on {HOST}:{port}. Start it with 'run'.") from error
    finally:
        conn.close()


def main(argv=None, root=BUNDLE):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8866, help="local gateway port")
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("check", help="verify local runtime and bundled model files without starting a server")
    run = sub.add_parser("run", help="prepare a standby and start the loopback service")
    run.add_argument("--primary-port", type=int, default=8867)
    run.add_argument("--standby-port", type=int, default=8868)
    sub.add_parser("status", help="show primary and standby health for a running instance")
    ask = sub.add_parser("ask", help="send a prompt to the running local gateway")
    ask.add_argument("prompt")
    ask.add_argument("--neural", action="store_true", help="opt in to experimental neural output")
    lite = sub.add_parser("lite", help="exact tools only; no server, model weights, or PyTorch")
    lite.add_argument("prompt")
    args = parser.parse_args(argv)
    if not 1 <= args.port <= 65535:
        parser.error("gateway port must be in 1..65535")
    primary, standby = root / "checkpoint", root / "standby-checkpoint"
    try:
        if args.command == "lite":
            sys.path.insert(0, str(HERE.parents[1] / "chaos-core-009"))
            from exact_tools import answer
            result = answer(args.prompt)
            if result is None:
                print("Unsupported or ambiguous exact instruction. Lite has no neural model.", file=sys.stderr)
                return 2
            print(result["response"])
            return 0
        if args.command in {"check", "run"}:
            verify(primary)
            version = check_runtime()
            if args.command == "check":
                present = standby.exists() or standby.is_symlink()
                if present:
                    verify_pair(primary, standby)
                print(f"Preflight passed: Linux {platform.machine()}, Python {platform.python_version()}, PyTorch {version}.")
                print("Standby verified." if present else "First run will create a separate standby copy.")
                return 0
            ports = (args.port, args.primary_port, args.standby_port)
            if len(set(ports)) != 3 or any(not 1 <= port <= 65535 for port in ports):
                raise ValueError("Gateway and both workers need three distinct ports in 1..65535.")
            prepare(primary, standby)
            os.execv(sys.executable, [
                sys.executable, str(HERE / "start.py"), str(primary), str(standby),
                "--weights-sha256", PINS["weights.pt"], "--tokenizer-sha256", PINS["tokenizer.json"],
                "--port", str(args.port), "--primary-port", str(args.primary_port),
                "--standby-port", str(args.standby_port),
            ])
        if args.command == "status":
            status, row = request(args.port)
            print(json.dumps(row, indent=2))
            return 0 if status == 200 else 1
        status, row = request(args.port, args.prompt, args.neural)
        if status == 200 and isinstance(row.get("response"), str):
            print(row["response"])
            if args.neural:
                print("Experimental neural output; verify the answer.", file=sys.stderr)
            return 0
        print(row.get("error", f"Unexpected local response: HTTP {status}"), file=sys.stderr)
        return 2 if status == 422 else 1
    except (OSError, ValueError, RecursionError) as error:
        print(f"Miss Chaos: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
