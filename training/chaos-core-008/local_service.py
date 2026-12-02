"""Research-only local server. Loopback, fixed checkpoint and tokenizer; no outbound inference."""
import argparse,json,socket,sys
from http.server import BaseHTTPRequestHandler,HTTPServer
from pathlib import Path
import torch
from core import restore,generate,sha

def load_server(path,port=8766):
 torch.set_num_threads(2);m,tok=restore(path);pin=sha(Path(path)/'weights.pt');tokenpin=sha(Path(path)/'tokenizer.json')
 class Handler(BaseHTTPRequestHandler):
  def setup(self):
   self.request.settimeout(10);super().setup()
  def log_message(self,*args):pass
  def respond(self,status,data):
   b=json.dumps(data).encode();self.send_response(status);self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
  def do_POST(self):
   if self.path!='/generate':return self.respond(404,{'error':'unknown route'})
   try:
    length=int(self.headers.get('Content-Length','0'))
    if not 0<length<=2048:return self.respond(413,{'error':'body limit'})
    d=json.loads(self.rfile.read(length));p=d.get('prompt')
    if d.get('checkpoint')!=pin or d.get('tokenizer')!=tokenpin:return self.respond(409,{'error':'checkpoint or tokenizer mismatch'})
    if not isinstance(p,str) or not p.strip() or len(p.encode())>140:return self.respond(400,{'error':'prompt limit'})
    if len(tok.encode(p))+2>=m.config['context']:return self.respond(400,{'error':'context limit'})
    answer=generate(m,tok,p,64)
    if not answer.strip():return self.respond(503,{'error':'empty local generation'})
    self.respond(200,{'response':answer,'model':'chaos-core-008','checkpoint':pin,'tokenizer':tokenpin,'externalInference':False,'experimental':True})
   except (ValueError,TypeError,AttributeError,UnicodeError,socket.timeout):self.respond(400,{'error':'invalid request'})
   except Exception:self.respond(503,{'error':'local generation failed; no fallback'})
 return HTTPServer(('127.0.0.1',port),Handler),pin,tokenpin
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('checkpoint');p.add_argument('--port',type=int,default=8766);a=p.parse_args();server,pin,tokenpin=load_server(a.checkpoint,a.port);print('local model',pin,tokenpin,flush=True);server.serve_forever()
