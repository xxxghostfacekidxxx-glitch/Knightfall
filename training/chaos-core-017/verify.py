"""Verify a pinned Core 017 candidate through the actual local HTTP protocol."""
import argparse
from collections import defaultdict
import json
from pathlib import Path
from threading import Thread
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from curriculum import balanced_subset, canonical, make_examples
from local_service import load_engine, make_server


def verify(checkpoint, weights, tokenizer, seed=17017, per_family=4):
    if not 1 <= per_family <= 12:
        raise ValueError("verification requires 1–12 probes per family")
    model = "chaos-core-017"
    generate = load_engine(checkpoint, model, weights, tokenizer)
    probes = balanced_subset(make_examples(seed)["test"], per_family, seed+31)
    server = make_server(model, weights, tokenizer, generate, 0)
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base = "http://127.0.0.1:" + str(server.server_port)
    receipt = defaultdict(lambda: {"correct":0, "total":0, "empty_or_failed":0})
    try:
        with urlopen(base+"/health", timeout=6) as response:
            health = json.load(response)
        invariant = {"model":model, "checkpoint":weights, "tokenizer":tokenizer,
                     "experimental":True, "externalInference":False}
        if any(health.get(key) != value for key,value in invariant.items()):
            raise RuntimeError("local service identity mismatch")
        try:
            req = Request(base+"/generate", data=json.dumps({
                "prompt":"Health probe", "checkpoint":"0"*64, "tokenizer":tokenizer,
            }).encode(), headers={"Content-Type":"application/json"})
            with urlopen(req, timeout=6):
                raise RuntimeError("local service accepted mismatched checkpoint pin")
        except HTTPError as error:
            if error.code != 409:
                raise
        for probe in probes:
            stats = receipt[probe.family]
            stats["total"] += 1
            request = Request(base+"/generate", data=json.dumps({
                "prompt":probe.prompt, "checkpoint":weights, "tokenizer":tokenizer
            }).encode(), headers={"Content-Type":"application/json"})
            try:
                with urlopen(request, timeout=12) as response:
                    payload = json.load(response)
            except HTTPError as error:
                if error.code != 503:
                    raise
                stats["empty_or_failed"] += 1
                continue
            if any(payload.get(key) != value for key,value in invariant.items()):
                raise RuntimeError("response identity mismatch")
            stats["correct"] += int(canonical(payload["response"]) == canonical(probe.answer))
        return {"model":model, "checkpoint":weights, "externalInference":False,
                "pin_mismatch_rejected":True, "families":dict(receipt),
                "correct":sum(x["correct"] for x in receipt.values()),
                "total":len(probes), "production_ready":False}
    finally:
        server.shutdown()
        server.server_close()
        thread.join(3)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("checkpoint", type=Path)
    p.add_argument("weights")
    p.add_argument("tokenizer")
    p.add_argument("--seed",type=int,default=17017)
    p.add_argument("--per-family",type=int,default=4)
    print(json.dumps(verify(**vars(p.parse_args())), indent=2))
