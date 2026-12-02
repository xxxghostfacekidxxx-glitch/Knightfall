import json
import tempfile
from contextlib import ExitStack, contextmanager
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from threading import Thread
import unittest

from gateway import LOOPBACK, MODEL, Replicas, make_gateway
from start import verify_layout
from drill import fetch

W,T="a"*64,"b"*64
IDENTITY=dict(model=MODEL,checkpoint=W,tokenizer=T,externalInference=False,experimental=True)


@contextmanager
def running(server):
    thread=Thread(target=server.serve_forever,kwargs={"poll_interval":.04},daemon=True)
    thread.start()
    try:
        yield server.server_port
    finally:
        server.shutdown()
        server.server_close()
        thread.join(2)


def stub(answer=None, health=None, code=200):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*_): pass

        def send(self,status,payload):
            raw=json.dumps(payload).encode()
            self.send_response(status)
            self.send_header("Content-Type","application/json")
            self.send_header("Content-Length",str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def do_GET(self):
            self.send(200,health if health is not None else dict(**IDENTITY,exactTools=True))

        def do_POST(self):
            self.server.calls.append(self.path)
            received=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            if received.get("checkpoint")!=W or received.get("tokenizer")!=T:
                return self.send(409,{"error":"bad pin"})
            payload=answer
            if payload is None:
                payload=(dict(**IDENTITY,response="3",operation="add",answerSource="exact-tools")
                         if self.path=="/tools/answer" else dict(**IDENTITY,response="experimental output"))
            self.send(code,payload)

    server=HTTPServer((LOOPBACK,0),Handler)
    server.calls=[]
    return server


class GatewayTests(unittest.TestCase):
    def open(self,primary,standby,stack):
        p=stack.enter_context(running(primary))
        s=stack.enter_context(running(standby))
        return stack.enter_context(running(make_gateway(Replicas(p,s,W,T),0)))

    def test_primary_and_explicit_modes(self):
        with ExitStack() as stack:
            one,two=stub(),stub()
            port=self.open(one,two,stack)
            self.assertEqual(fetch(port,"/health")[1]["status"],"ready")
            status,r=fetch(port,"/answer",{"prompt":"Add 1 and 2"})
            self.assertEqual((status,r["response"],r["replica"],r["answerSource"]),(200,"3","primary","exact-tools"))
            status,r=fetch(port,"/answer",{"prompt":"Talk","mode":"neural"})
            self.assertEqual((status,r["answerSource"],r["externalInference"]),(200,"experimental-neural",False))
            self.assertEqual(one.calls,["/tools/answer","/generate"])
            self.assertEqual(two.calls,[])

    def test_unsupported_is_not_retried(self):
        with ExitStack() as stack:
            decline=dict(**IDENTITY,answerSource="exact-tools",error="unsupported")
            one,two=stub(decline,code=422),stub()
            port=self.open(one,two,stack)
            status,r=fetch(port,"/answer",{"prompt":"Talk"})
            self.assertEqual((status,r["replica"]),(422,"primary"))
            self.assertEqual(two.calls,[])

    def test_identity_mismatch_and_primary_error_take_standby(self):
        invalid={**IDENTITY,"checkpoint":"c"*64,"response":"99","operation":"add","answerSource":"exact-tools"}
        for primary in (stub(invalid,health=invalid),stub(code=503)):
            with ExitStack() as stack:
                port=self.open(primary,stub(),stack)
                status,r=fetch(port,"/answer",{"prompt":"Add 1 and 2"})
                self.assertEqual((status,r["response"],r["replica"]),(200,"3","standby"))

    def test_no_verified_replica_is_503(self):
        with ExitStack() as stack:
            forged={**IDENTITY,"externalInference":True,"response":"33"}
            port=self.open(stub(forged,health=forged),stub(forged,health=forged),stack)
            self.assertEqual(fetch(port,"/health")[0],503)
            status,r=fetch(port,"/answer",{"prompt":"Test","mode":"neural"})
            self.assertEqual(status,503)
            self.assertFalse(r["externalInference"])
            self.assertNotIn("response",r)

    def test_managed_gateway_rejects_unverified_worker_replies(self):
        with ExitStack() as stack:
            p=stack.enter_context(running(stub()))
            s=stack.enter_context(running(stub()))
            gateway=make_gateway(Replicas(p,s,W,T,worker_key="d"*64),0)
            port=stack.enter_context(running(gateway))
            self.assertEqual(fetch(port,"/health")[0],503)
            self.assertEqual(fetch(port,"/answer",{"prompt":"Add 1 and 2"})[0],503)

    def test_bad_requests_do_not_reach_replicas(self):
        with ExitStack() as stack:
            first,second=stub(),stub()
            port=self.open(first,second,stack)
            for data,status in [({"prompt":"test","mode":"auto"},400),
                                ({"prompt":"test","url":"http://example.invalid"},400),
                                ({"prompt":""},400),({"prompt":"x"*897},413),
                                ({"prompt":"x"*5000},413),({"prompt":"x","mode":[]},400)]:
                self.assertEqual(fetch(port,"/answer",data)[0],status)
            self.assertEqual(fetch(port,"/answer",{"prompt":"x"},"text/plain")[0],415)
            self.assertEqual(fetch(port,"/generate",{"prompt":"x"})[0],404)
            self.assertFalse(first.calls or second.calls)

    def test_replicas_only_accept_numeric_distinct_ports_and_pins(self):
        for args in [(1,1,W,T),("remote",9,W,T),(0,9,W,T),(1,9,"bad",T)]:
            with self.assertRaises(ValueError):
                Replicas(*args)

    def test_same_checkpoint_file_is_not_a_backup(self):
        with tempfile.TemporaryDirectory() as folder:
            p,s=Path(folder)/"p",Path(folder)/"s"
            p.mkdir();s.mkdir()
            for name in ("report.json","weights.pt","tokenizer.json"):
                (p/name).write_bytes(b"one")
                (s/name).write_bytes(b"two")
            self.assertEqual(verify_layout(p,s),(p.resolve(),s.resolve()))
            (s/"weights.pt").unlink()
            (s/"weights.pt").hardlink_to(p/"weights.pt")
            with self.assertRaisesRegex(ValueError,"separate copies"):
                verify_layout(p,s)


if __name__=="__main__":
    unittest.main()
