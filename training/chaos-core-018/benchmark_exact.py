"""Compare Core 018's known suite with the opt-in exact HTTP endpoint."""
import argparse
from collections import Counter, defaultdict
import json
from pathlib import Path
from threading import Thread
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from local_service import load_engine, make_server
from phrasing import generate, versioned_sample
from test_exact_tools import SUPPORTED, UNSUPPORTED


def benchmark(checkpoint, weights, tokenizer):
    generate_neural = load_engine(checkpoint, "chaos-core-018", weights, tokenizer)
    calls = 0

    def counted(prompt):
        nonlocal calls
        calls += 1
        return generate_neural(prompt)

    server = make_server("chaos-core-018", weights, tokenizer, counted, 0, enable_exact_tools=True)
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base = f"http://127.0.0.1:{server.server_port}"

    def ask(prompt, pin=weights, path="/tools/answer"):
        req=Request(base+path,data=json.dumps(dict(prompt=prompt,checkpoint=pin,tokenizer=tokenizer)).encode(),
                    headers={"Content-Type":"application/json"})
        try:
            with urlopen(req,timeout=10) as response:
                return response.status,json.load(response)
        except HTTPError as error:
            with error:
                return error.code,json.load(error)

    def classify(prompt, expected_operation, expected_answer):
        status,payload = ask(prompt)
        if status == 422:
            if payload.get("externalInference") is not False:
                raise RuntimeError("invalid abstention receipt")
            return "abstained"
        if status != 200 or payload.get("answerSource") != "exact-tools":
            raise RuntimeError(f"unexpected routing status: {status}")
        expected = dict(model="chaos-core-018", checkpoint=weights, tokenizer=tokenizer,
                        externalInference=False, experimental=True)
        if any(payload.get(k) != v for k,v in expected.items()):
            raise RuntimeError("invalid tool identity")
        return "correct" if (payload["operation"],payload["response"]) == (expected_operation,expected_answer) else "incorrect"

    try:
        known=defaultdict(Counter)
        for p in versioned_sample(generate()["test"],8,18020):
            known[p.family][classify(p.prompt,p.family,p.answer)]+=1
        authored=Counter(classify(*x) for x in SUPPORTED)
        negative_status=Counter(ask(p)[0] for p in UNSUPPORTED)
        rejected=negative_status[400]+negative_status[422]
        totals=sum(known.values(),Counter())
        result = dict(schema="chaos-core-018-exact-tools-eval",weights_sha256=weights,
                      tokenizer_sha256=tokenizer,known_suite={k:totals[k] for k in ("correct","incorrect","abstained")},
                      by_family={k:dict(v) for k,v in known.items()},authored_positive=dict(authored),
                      unsupported_rejected=rejected,unsupported_total=len(UNSUPPORTED),
                      unsupported_by_status=dict(negative_status),
                      bad_pin_rejected=ask("Add 4 and 5","0"*64)[0]==409,
                      exact_route_neural_calls=calls,external_inference=False,
                      production_ready=False,
                      limitations="Known Core 018 synthetic suite and developer-authored fixtures; not a blind general-language evaluation.")
        if calls:
            raise RuntimeError("exact endpoint invoked neural generator")
        status,payload=ask("How many items are listed: red, blue?",path="/generate")
        if status != 200 or calls != 1 or "answerSource" in payload:
            raise RuntimeError("neural route changed or did not run")
        result["neural_route_preserved"]=True
        return result
    finally:
        server.shutdown()
        server.server_close()
        thread.join(3)


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for k in ("checkpoint","weights","tokenizer"):p.add_argument(k)
    p.add_argument("--output",type=Path)
    args=p.parse_args()
    data=benchmark(args.checkpoint,args.weights,args.tokenizer)
    report=json.dumps(data,indent=2)+"\n"
    if args.output:
        with args.output.open("x") as f:
            f.write(report)
    print(report,end="")
