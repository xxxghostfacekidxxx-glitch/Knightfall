"""Immutable first-party checkpoint backup and restore. No network or inference."""
import argparse
import hashlib
import json
import os
import shutil
import tempfile
from pathlib import Path

FILES = ("weights.pt", "tokenizer.json", "report.json")
MAX_BYTES = {"weights.pt": 256*1024*1024, "tokenizer.json": 8*1024*1024, "report.json": 8*1024*1024}
def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024*1024), b""):
            h.update(chunk)
    return h.hexdigest()

def verify(directory, expected):
    directory = Path(directory)
    result = {}
    for name in FILES:
        p = directory / name
        if p.is_symlink() or not p.is_file() or not 0 < p.stat().st_size <= MAX_BYTES[name]:
            raise ValueError("invalid checkpoint file: "+name)
        result[name] = digest(p)
    report = json.loads((directory/"report.json").read_text())
    for key, name in (("weights_sha256","weights.pt"), ("tokenizer_sha256","tokenizer.json")):
        if expected.get(key) != result[name] or report.get(key) != result[name]:
            raise ValueError("checkpoint pin mismatch: "+name)
    if report.get("schema") != expected.get("schema", expected.get("model")) or report.get("config") != expected.get("config"):
        raise ValueError("architecture mismatch")
    if report.get("parameters") != expected.get("parameters"):
        raise ValueError("parameter count mismatch")
    return result

def snapshot(source, vault, expected):
    source, vault = Path(source), Path(vault)
    hashes = verify(source, expected)
    vault.mkdir(parents=True, exist_ok=True)
    identity = hashlib.sha256(json.dumps(hashes,sort_keys=True).encode()).hexdigest()
    final = vault/identity
    if final.exists():
        if verify(final,expected) != hashes:
            raise ValueError("existing backup mismatch")
        return final
    with tempfile.TemporaryDirectory(prefix=".staging-",dir=vault) as tmp:
        stage = Path(tmp)/"checkpoint"
        stage.mkdir()
        for name in FILES:
            shutil.copyfile(source/name,stage/name)
        if verify(stage,expected) != hashes:
            raise ValueError("source changed during backup")
        (stage/"manifest.json").write_text(json.dumps({"schema":"chaos-checkpoint-backup-v1","files":hashes},indent=2)+"\n")
        stage.rename(final)
    return final

def restore(backup, destination, expected):
    backup,destination=Path(backup),Path(destination)
    hashes=verify(backup,expected)
    manifest=json.loads((backup/"manifest.json").read_text())
    if manifest != {"schema":"chaos-checkpoint-backup-v1","files":hashes}:
        raise ValueError("backup manifest mismatch")
    identity=hashlib.sha256(json.dumps(hashes,sort_keys=True).encode()).hexdigest()
    if backup.name != identity:
        raise ValueError("backup identity mismatch")
    if destination.exists() or destination.is_symlink():
        raise FileExistsError("restore destination already exists")
    destination.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".restore-",dir=destination.parent) as tmp:
        stage=Path(tmp)/"checkpoint"
        stage.mkdir()
        for name in FILES:
            shutil.copyfile(backup/name,stage/name)
        if verify(stage,expected)!=hashes:
            raise ValueError("restore verification failed")
        stage.rename(destination)
    return destination

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("action",choices=["backup","restore","verify"])
    p.add_argument("source")
    p.add_argument("--pins",required=True,help="trusted evaluation JSON, not the checkpoint's own report")
    p.add_argument("--destination")
    a=p.parse_args()
    expected=json.loads(Path(a.pins).read_text())
    if a.action=="verify":
        print(json.dumps(verify(a.source,expected),indent=2))
    elif not a.destination:
        p.error("--destination required")
    else:
        print((snapshot if a.action=="backup" else restore)(a.source,a.destination,expected))
