"""Experimental single-process loopback-only inference; no outbound network or provider fallback."""
import argparse, json, hashlib, sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import torch
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'chaos-core-006'))
from chaos_core_006 import restore, generate

def handler(model,pin):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args): pass
        def respond(self,status,obj):
            data=json.dumps(obj).encode('utf-8'); self.send_response(status); self.send_header('Content-Type','application/json'); self.send_header('Content-Length',str(len(data))); self.end_headers(); self.wfile.write(data)
        def do_POST(self):
            if self.path!='/generate': return self.respond(404,{'error':'unknown route'})
            try:
                length=int(self.headers.get('Content-Length','0'))
                if not 0<length<=2048: return self.respond(413,{'error':'request too large'})
                data=json.loads(self.rfile.read(length)); prompt=data.get('prompt')
                if data.get('checkpoint')!=pin: return self.respond(409,{'error':'checkpoint mismatch'})
                if not isinstance(prompt,str) or not prompt.strip() or len(prompt.encode('utf-8'))>140: return self.respond(400,{'error':'invalid prompt'})
                response=generate(model,prompt,96)
                if not response.strip(): return self.respond(503,{'error':'empty local generation'})
                self.respond(200,{'response':response,'checkpoint':pin,'externalInference':False,'experimental':True})
            except (ValueError,UnicodeError,TypeError,AttributeError): self.respond(400,{'error':'invalid request'})
            except Exception: self.respond(503,{'error':'local generation failed; no fallback'})
    return Handler

def load_server(path,port=8766):
    torch.set_num_threads(2); model=restore(path); pin=hashlib.sha256((Path(path)/'weights.pt').read_bytes()).hexdigest()
    return HTTPServer(('127.0.0.1',port),handler(model,pin)),pin

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('checkpoint');p.add_argument('--port',type=int,default=8766);a=p.parse_args();s,pin=load_server(a.checkpoint,a.port);print('Research-only local checkpoint '+pin,flush=True);s.serve_forever()
