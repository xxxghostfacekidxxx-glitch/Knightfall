"""Test Core 018 with real weights through its offline HTTP entry point."""
import argparse
import json
from threading import Thread
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from curriculum import canonical
from local_service import load_engine, make_server
from phrasing import generate, versioned_sample


def probe(checkpoint, weights, tokenizer, seed=18018):
    model="chaos-core-018"
    run=load_engine(checkpoint,model,weights,tokenizer)
    server=make_server(model,weights,tokenizer,run,0)
    thread=Thread(target=server.serve_forever,daemon=True)
    thread.start()
    base=f"http://127.0.0.1:{server.server_port}"
    identity=dict(model=model,checkpoint=weights,tokenizer=tokenizer,
                  experimental=True,externalInference=False)

    def check_identity(payload):
        if any(payload.get(key)!=value for key,value in identity.items()):
            raise RuntimeError("offline model identity mismatch")

    def ask(prompt,pin):
        request=Request(base+"/generate",data=json.dumps(
            dict(prompt=prompt,checkpoint=pin,tokenizer=tokenizer)).encode(),
            headers={"Content-Type":"application/json"})
        with urlopen(request,timeout=12) as response:
            return json.load(response)

    try:
        with urlopen(base+"/health",timeout=5) as response:
            check_identity(json.load(response))
        try:
            ask("Test invalid pin","0"*64)
        except HTTPError as error:
            if error.code!=409:
                raise
        else:
            raise RuntimeError("bad checkpoint pin was accepted")

        probes=versioned_sample(generate()["test"],2,seed+29)
        correct=responses=0
        for p in probes:
            try:
                answer=ask(p.prompt,weights)
            except HTTPError as error:
                if error.code!=503:
                    raise
                continue
            check_identity(answer)
            responses+=1
            correct+=int(canonical(answer["response"])==canonical(p.answer))
        return {**identity,"requests":len(probes),"responses":responses,
                "correct":correct,"bad_pin_rejected":True}
    finally:
        server.shutdown()
        server.server_close()
        thread.join(3)


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for key in ("checkpoint","weights","tokenizer"):p.add_argument(key)
    p.add_argument("--seed",type=int,default=18018)
    print(json.dumps(probe(**vars(p.parse_args())),indent=2))
