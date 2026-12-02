"""Start two local Core 018 processes and one pinned failover gateway."""
import argparse
import json
import os
from pathlib import Path
import signal
import secrets
from socket import SOL_SOCKET, SO_REUSEADDR, socket
import subprocess
import sys
import time

from gateway import LOOPBACK, MODEL, Replicas, make_gateway
from recovery import Recovery, Watchdog
from worker_auth import KEY_ENV

ARTIFACTS=("report.json","weights.pt","tokenizer.json")


def verify_layout(primary,standby):
    a,b=Path(primary).resolve(strict=True),Path(standby).resolve(strict=True)
    if not a.is_dir() or not b.is_dir() or a==b:
        raise ValueError("primary and standby require separate checkpoint directories")
    for file in ARTIFACTS:
        x,y=a/file,b/file
        if not x.is_file() or not y.is_file() or x.samefile(y):
            raise ValueError(f"primary and standby need separate copies of {file}")
    return a,b


def check_ports(ports):
    if len(set(ports))!=3 or any(not 1<=n<=65535 for n in ports):
        raise ValueError("gateway, primary and standby require three distinct nonzero ports")
    for port in ports:
        with socket() as probe:
            probe.setsockopt(SOL_SOCKET,SO_REUSEADDR,1)
            probe.bind((LOOPBACK,port))


def worker_command(directory,port,replicas):
    server=Path(__file__).resolve().parents[2]/"chaos-core-009"/"local_service.py"
    return [sys.executable,str(server),str(directory),"--model",MODEL,
            "--weights-sha256",replicas.checkpoint,"--tokenizer-sha256",replicas.tokenizer,
            "--enable-exact-tools","--port",str(port)]


def stop(workers):
    for p in workers.values():
        if p.poll() is None:
            p.terminate()
    for p in workers.values():
        try:
            p.wait(timeout=4)
        except subprocess.TimeoutExpired:
            p.kill()
            p.wait(timeout=4)


def serve(args):
    checkpoints=verify_layout(args.primary,args.standby)
    replicas=Replicas(args.primary_port,args.standby_port,args.weights_sha256,args.tokenizer_sha256,args.replica_timeout,
                      worker_key=secrets.token_hex(32))
    check_ports((args.port,replicas.primary,replicas.standby))
    definitions={role:(folder,port) for (role,port),folder
                 in zip(replicas.members,checkpoints,strict=True)}

    def spawn(role):
        folder,port=definitions[role]
        return subprocess.Popen(worker_command(folder,port,replicas),
                                env={**os.environ,KEY_ENV:replicas.worker_key})

    workers={}
    server=make_gateway(replicas,args.port)
    watchdog=None
    startup=time.monotonic()+30
    try:
        for role in definitions:
            workers[role]=spawn(role)
        while time.monotonic()<startup:
            if any(p.poll() is not None for p in workers.values()):
                raise RuntimeError("a replica exited before readiness")
            status,_=replicas.health()
            if status=="ready" and all(p.poll() is None for p in workers.values()):
                break
            time.sleep(.1)
        else:
            raise RuntimeError("both pinned replicas did not become ready")
        print(json.dumps(dict(status="ready",port=args.port,externalInference=False,
                              workers={k:v.pid for k,v in workers.items()})),flush=True)
        if not args.no_auto_restart:
            recovery=Recovery(workers,spawn,time.monotonic(),
                              probe=lambda role: replicas.probe(definitions[role][1]),
                              retire=lambda worker: worker.kill())
            watchdog=Watchdog(recovery)
            watchdog.start()
        server.serve_forever()
    finally:
        if watchdog is not None:
            watchdog.close()
        server.server_close()
        stop(workers)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("primary",type=Path)
    p.add_argument("standby",type=Path)
    p.add_argument("--weights-sha256",required=True)
    p.add_argument("--tokenizer-sha256",required=True)
    p.add_argument("--port",type=int,default=8866)
    p.add_argument("--primary-port",type=int,default=8867)
    p.add_argument("--standby-port",type=int,default=8868)
    p.add_argument("--replica-timeout",type=float,default=2.5)
    p.add_argument("--no-auto-restart",action="store_true")
    args=p.parse_args()
    def exit_on_term(*_):
        raise SystemExit(0)
    signal.signal(signal.SIGTERM,exit_on_term)
    try:
        serve(args)
    except KeyboardInterrupt:
        pass
    except (ValueError,OSError,RuntimeError) as error:
        p.exit(1,f"Standalone gateway could not start: {error}\n")


if __name__=="__main__":
    main()
