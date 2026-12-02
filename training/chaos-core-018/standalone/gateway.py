"""One loopback entry point for pinned Core 018 replicas. No external targets."""
from dataclasses import dataclass, field
from http.client import HTTPConnection, HTTPException
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import re
from pathlib import Path
import secrets
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "chaos-core-009"))
from worker_auth import check_key, matches, sign

MODEL = "chaos-core-018"
LOOPBACK = "127.0.0.1"
MAX_REQUEST = 4096
MAX_REPLY = 8192
MAX_PROMPT = 896
OPERATIONS = frozenset(("add", "subtract", "larger", "smaller", "higher_next",
                        "first", "last", "count", "drop_count"))
ROUTES = {"exact": "/tools/answer", "neural": "/generate"}


@dataclass(frozen=True)
class Replicas:
    primary: int
    standby: int
    checkpoint: str
    tokenizer: str
    timeout: float = 2.5
    worker_key: str | None = field(default=None, repr=False)

    def __post_init__(self):
        check_key(self.worker_key)
        if any(type(p) is not int or not 1<=p<=65535 for p in (self.primary,self.standby)):
            raise ValueError("replica ports must be in 1..65535")
        if self.primary == self.standby or not .05 <= self.timeout <= 15:
            raise ValueError("replica ports must differ and timeout must be bounded")
        if any(not isinstance(v,str) or not re.fullmatch(r"[a-f0-9]{64}",v)
               for v in (self.checkpoint,self.tokenizer)):
            raise ValueError("checkpoint and tokenizer pins must be lowercase SHA-256")

    @property
    def members(self):
        return (("primary",self.primary),("standby",self.standby))

    def identity_ok(self, data):
        return (data.get("model")==MODEL and data.get("checkpoint")==self.checkpoint
                and data.get("tokenizer")==self.tokenizer
                and data.get("externalInference") is False and data.get("experimental") is True)

    def call(self, port, path, body=None, *, timeout=None):
        conn=HTTPConnection(LOOPBACK,port,timeout=self.timeout if timeout is None else timeout)
        try:
            method = "GET" if body is None else "POST"
            headers = {"Content-Type":"application/json"} if body is not None else {}
            nonce = None
            if self.worker_key is not None:
                nonce = secrets.token_hex(16)
                headers["X-Chaos-Nonce"] = nonce
                headers["X-Chaos-Signature"] = sign(self.worker_key, "request", nonce,
                                                   method.encode(), path.encode(), body or b"")
            conn.request(method, path, body=body, headers=headers)
            response=conn.getresponse()
            if response.status not in (200,422):
                return None
            content_type=response.getheader("Content-Type","").partition(";")[0].strip().lower()
            if content_type!="application/json":
                return None
            raw=response.read(MAX_REPLY+1)
            if len(raw)>MAX_REPLY:
                return None
            if nonce is not None and not matches(response.getheader("X-Chaos-Signature"), sign(
                    self.worker_key, "response", nonce, str(response.status).encode(), raw)):
                return None
            result=json.loads(raw)
            if not isinstance(result,dict) or not self.identity_ok(result):
                return None
            return response.status,result
        except (OSError, HTTPException, ValueError, RecursionError):
            return None
        finally:
            conn.close()

    def probe(self, port):
        result=self.call(port,"/health",timeout=min(self.timeout,1))
        return bool(result and result[0]==200 and result[1].get("exactTools") is True)

    def health(self):
        states={role:self.probe(port) for role,port in self.members}
        status="ready" if all(states.values()) else "degraded" if any(states.values()) else "unavailable"
        return status,states

    def answer(self, prompt, mode):
        body=json.dumps(dict(prompt=prompt,checkpoint=self.checkpoint,tokenizer=self.tokenizer)).encode()
        for role,port in self.members:
            result=self.call(port,ROUTES[mode],body)
            if result is None:
                continue
            status,data=result
            if mode=="exact" and status==422 and data.get("answerSource")=="exact-tools":
                return 422,dict(error="unsupported or ambiguous local instruction",replica=role,
                                mode=mode,externalInference=False)
            answer=data.get("response")
            if status!=200 or not isinstance(answer,str) or not answer.strip() or len(answer)>2000:
                continue
            operation=data.get("operation")
            if mode=="exact" and (data.get("answerSource")!="exact-tools" or
                                  not isinstance(operation,str) or operation not in OPERATIONS):
                continue
            if mode=="neural" and "answerSource" in data:
                continue
            payload=dict(response=answer,replica=role,mode=mode,model=MODEL,
                         checkpoint=self.checkpoint,tokenizer=self.tokenizer,
                         answerSource="exact-tools" if mode=="exact" else "experimental-neural",
                         externalInference=False,experimental=True)
            if mode=="exact":
                payload["operation"]=operation
            return 200,payload
        return 503,dict(error="no verified local replica available",mode=mode,externalInference=False)


def make_gateway(replicas, port):
    class Handler(BaseHTTPRequestHandler):
        def setup(self):
            super().setup()
            self.connection.settimeout(5)

        def log_message(self,*args):
            pass

        def send_json(self,status,result):
            raw=json.dumps(result).encode()
            self.send_response(status)
            self.send_header("Content-Type","application/json")
            self.send_header("Cache-Control","no-store")
            self.send_header("Content-Length",str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def do_GET(self):
            if self.path!="/health":
                return self.send_json(404,{"error":"unknown route"})
            status,states=replicas.health()
            self.send_json(503 if status=="unavailable" else 200,
                           dict(status=status,replicas=states,model=MODEL,externalInference=False))

        def do_POST(self):
            if self.path!="/answer":
                return self.send_json(404,{"error":"unknown route"})
            if self.headers.get_content_type()!="application/json":
                return self.send_json(415,{"error":"JSON required"})
            if self.headers.get("Transfer-Encoding") or len(self.headers.get_all("Content-Length",[]))!=1:
                return self.send_json(400,{"error":"invalid framing"})
            try:
                length=int(self.headers["Content-Length"])
                if not 0<length<=MAX_REQUEST:
                    return self.send_json(413,{"error":"request limit"})
                data=json.loads(self.rfile.read(length))
                if not isinstance(data,dict) or not {"prompt"}<=set(data)<={"prompt","mode"}:
                    raise ValueError("invalid fields")
                prompt,mode=data["prompt"],data.get("mode","exact")
                if not isinstance(mode,str) or mode not in ROUTES or not isinstance(prompt,str) or not prompt.strip():
                    raise ValueError("invalid request")
                if len(prompt.encode())>MAX_PROMPT:
                    return self.send_json(413,{"error":"prompt limit"})
            except (OSError,ValueError,RecursionError):
                return self.send_json(400,{"error":"invalid request"})
            self.send_json(*replicas.answer(prompt,mode))
    return HTTPServer((LOOPBACK,port),Handler)
