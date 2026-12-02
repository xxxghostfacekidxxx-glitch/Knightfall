import json,sys,threading,urllib.request,urllib.error
from local_service import load_server
s,pin=load_server(sys.argv[1],0);t=threading.Thread(target=s.serve_forever,daemon=True);t.start();url='http://127.0.0.1:'+str(s.server_port)+'/generate'
def call(payload):
    req=urllib.request.Request(url,data=json.dumps(payload).encode(),headers={'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(req,timeout=15) as r:return r.status,json.load(r)
    except urllib.error.HTTPError as e:return e.code,json.load(e)
try:
    status,d=call({'prompt':'Explain gravity.','checkpoint':pin});assert status==200 and d['externalInference'] is False and d['checkpoint']==pin and d['response'].strip()
    assert call({'prompt':'hello','checkpoint':'0'*64})[0]==409
    assert call({'prompt':'😀'*36,'checkpoint':pin})[0]==400
    assert call({'prompt':'','checkpoint':pin})[0]==400
    assert call({'prompt':'a'*3000,'checkpoint':pin})[0]==413
    print('5/5 HTTP checks passed: local generation, pin mismatch, UTF-8 limit, empty prompt, oversized body')
finally:s.shutdown();s.server_close();t.join()
