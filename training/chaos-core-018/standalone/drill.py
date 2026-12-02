"""Run a repeatable real-weight outage drill; private checkpoints are never modified."""
import argparse
from contextlib import ExitStack
import json
from http.client import HTTPConnection
import os
from pathlib import Path
from selectors import DefaultSelector, EVENT_READ
import shutil
import signal
from socket import socket
import subprocess
import sys
import tempfile
import time

from gateway import LOOPBACK
from start import ARTIFACTS


def fetch(port,path,payload=None,ctype="application/json"):
    conn=HTTPConnection(LOOPBACK,port,timeout=5)
    try:
        conn.request("GET" if payload is None else "POST",path,
                     json.dumps(payload).encode() if payload is not None else None,
                     {"Content-Type":ctype} if payload is not None else {})
        r=conn.getresponse()
        return r.status,json.load(r)
    finally:
        conn.close()


def ports():
    with ExitStack() as stack:
        sockets=[stack.enter_context(socket()) for _ in range(3)]
        for s in sockets:
            s.bind((LOOPBACK,0))
        return tuple(s.getsockname()[1] for s in sockets)


def launch(primary, standby, weights, tokenizer, endpoints, auto_restart=True):
    port,p,s=endpoints
    command=[sys.executable,str(Path(__file__).with_name("start.py")),
            str(primary),str(standby),"--weights-sha256",weights,
            "--tokenizer-sha256",tokenizer,"--port",str(port),
            "--primary-port",str(p),"--standby-port",str(s)]
    return command if auto_restart else command+["--no-auto-restart"]


def wait_health(port,expected):
    until=time.monotonic()+8
    while time.monotonic()<until:
        try:
            status,data=fetch(port,"/health")
        except OSError:
            time.sleep(.05)
            continue
        if data.get("status")==expected:
            assert status==(503 if expected=="unavailable" else 200)
            assert data.get("externalInference") is False
            return data
        time.sleep(.05)
    raise RuntimeError("expected health state did not arrive: "+expected)


def ready(process):
    with DefaultSelector() as selector:
        selector.register(process.stdout,EVENT_READ)
        if not selector.select(timeout=35):
            raise RuntimeError("launcher readiness timeout")
    row=process.stdout.readline()
    if not row:
        raise RuntimeError("launcher exited before readiness")
    data=json.loads(row)
    assert data["status"]=="ready" and data["externalInference"] is False
    return data["workers"]


def shutdown(child):
    if child.poll() is None:
        child.terminate()
    try:
        child.wait(timeout=12)
    except subprocess.TimeoutExpired:
        child.kill()
        child.wait(timeout=4)


def verify_pair(primary,standby,weights,tokenizer):
    endpoints=ports()
    port=endpoints[0]
    child=subprocess.Popen(launch(primary,standby,weights,tokenizer,endpoints,auto_restart=False),
                           stdout=subprocess.PIPE,text=True)
    try:
        pids=ready(child)
        assert wait_health(port,"ready")["replicas"]=={"primary":True,"standby":True}
        assert fetch(endpoints[1],"/health")[0]==403
        assert fetch(endpoints[2],"/health")[0]==403

        def exact(prompt,response,replica):
            status,row=fetch(port,"/answer",dict(prompt=prompt))
            assert status==200 and row["response"]==response
            assert row["checkpoint"]==weights and row["tokenizer"]==tokenizer
            assert row["replica"]==replica and row["answerSource"]=="exact-tools"
            assert row["externalInference"] is False

        exact("Take 8 away from 6","-2","primary")
        status,row=fetch(port,"/answer",dict(prompt="Tell me a story."))
        assert status==422 and row["replica"]=="primary"
        os.kill(pids["primary"],signal.SIGTERM)
        assert wait_health(port,"degraded")["replicas"]=={"primary":False,"standby":True}
        exact("Count all but the starting item in sand, clay, frost, dew.","3","standby")
        status,row=fetch(port,"/answer",dict(prompt="How many items are listed: red, blue?",mode="neural"))
        assert status==200 and row["replica"]=="standby" and row["answerSource"]=="experimental-neural"
        assert row["externalInference"] is False  # Response transport, not correctness.
        os.kill(pids["standby"],signal.SIGTERM)
        wait_health(port,"unavailable")
        for data in (dict(prompt="Add 2 and 3"),dict(prompt="Talk",mode="neural")):
            status,row=fetch(port,"/answer",data)
            assert status==503 and "response" not in row and row["externalInference"] is False
    finally:
        shutdown(child)
        child.stdout.close()
    assert child.returncode==0
    return {"unsigned_worker_requests_rejected":True,"primary_answer_verified":True,"unsupported_declined":True,
            "standby_exact_verified":True,"standby_neural_transport_verified":True,
            "dual_outage_closed":True,"launcher_exit_code":child.returncode}


def verify_restart(primary,standby,weights,tokenizer):
    endpoints=ports()
    process=subprocess.Popen(launch(primary,standby,weights,tokenizer,endpoints),
                             stdout=subprocess.PIPE,text=True)
    try:
        ready(process)
        status,result=fetch(endpoints[0],"/answer",dict(prompt="Add 7 and 5"))
        assert (status,result["response"],result["replica"])==(200,"12","primary")
    finally:
        shutdown(process)
        process.stdout.close()
    assert process.returncode==0
    return True


def verify_auto_recovery(primary,standby,weights,tokenizer):
    endpoints=ports()
    port=endpoints[0]
    process=subprocess.Popen(launch(primary,standby,weights,tokenizer,endpoints),
                             stdout=subprocess.PIPE,text=True)
    try:
        pids=ready(process)
        os.kill(pids["primary"],signal.SIGTERM)
        assert wait_health(port,"degraded")["replicas"]=={"primary":False,"standby":True}
        status,data=fetch(port,"/answer",dict(prompt="Add 7 and 5"))
        assert (status,data["response"],data["replica"])==(200,"12","standby")
        assert wait_health(port,"ready")["replicas"]=={"primary":True,"standby":True}
        status,data=fetch(port,"/answer",dict(prompt="Add 7 and 5"))
        assert (status,data["response"],data["replica"])==(200,"12","primary")
        assert data["externalInference"] is False and data["checkpoint"]==weights
        assert process.poll() is None
    finally:
        shutdown(process)
        process.stdout.close()
    assert process.returncode==0
    return True


def verify_frozen_worker(primary,standby,weights,tokenizer):
    endpoints=ports()
    port=endpoints[0]
    process=subprocess.Popen(launch(primary,standby,weights,tokenizer,endpoints),
                             stdout=subprocess.PIPE,text=True)
    try:
        pids=ready(process)
        frozen=pids["primary"]
        # Freeze a launcher-owned child without terminating it. The watcher must act
        # without gateway traffic and replace the child with the same pinned weights.
        os.kill(frozen,signal.SIGSTOP)
        started=time.monotonic()
        status,data=fetch(port,"/answer",dict(prompt="Add 7 and 5"))
        elapsed=time.monotonic()-started
        assert (status,data["response"],data["replica"])==(200,"12","standby")
        assert data["checkpoint"]==weights and data["externalInference"] is False
        assert elapsed<4.5
        # Observe the stopped child disappear without asking the gateway to probe it.
        deadline=started+35
        while time.monotonic()<deadline:
            try:
                os.kill(frozen,0)
            except ProcessLookupError:
                break
            time.sleep(.1)
        else:
            raise RuntimeError("watchdog did not reap the frozen child")
        assert wait_health(port,"ready")["replicas"]=={"primary":True,"standby":True}
        status,data=fetch(port,"/answer",dict(prompt="Add 7 and 5"))
        assert (status,data["response"],data["replica"])==(200,"12","primary")
        assert data["checkpoint"]==weights
        recovery_elapsed=time.monotonic()-started
    finally:
        shutdown(process)
        process.stdout.close()
    assert process.returncode==0
    return {"standby_answer_seconds":round(elapsed,2),"primary_restored_seconds":round(recovery_elapsed,2)}


def verify_corruption(primary,standby,weights,tokenizer):
    with tempfile.TemporaryDirectory() as folder:
        path=Path(folder)
        for name in ARTIFACTS:
            shutil.copyfile(Path(standby)/name,path/name)
        with (path/"weights.pt").open("ab") as f:
            f.write(b"corruption test")
        child=subprocess.run(launch(primary,path,weights,tokenizer,ports()),
                             stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,timeout=35)
        assert child.returncode==1 and "Checkpoint integrity mismatch" in child.stderr
        assert not child.stdout
        return True


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for item in ("primary","standby","weights","tokenizer"):p.add_argument(item)
    args=p.parse_args()
    if not __debug__:
        p.error("run the drill without Python optimization")
    params=vars(args)
    data=verify_pair(**params)
    data["restart_from_verified_copies"]=verify_restart(**params)
    data["automatic_primary_recovery_verified"]=verify_auto_recovery(**params)
    data["frozen_primary_recovery"]=verify_frozen_worker(**params)
    data["corrupt_standby_startup_rejected"]=verify_corruption(**params)
    data.update(schema="chaos-core-018-local-integrity-drill-v4",external_inference=False,
                checkpoint=args.weights,tokenizer=args.tokenizer,
                scope="two processes and one gateway on one host; no live canary or host failover")
    print(json.dumps(data,indent=2))
