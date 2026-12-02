"""Developer-authored checks; never use this fixture as release acceptance."""
import json
import threading
import unittest
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from exact_tools import answer

SUPPORTED = [
    ("Please, add 11 and 22.", "add", "33"),
    ("What is -9 plus 6?", "add", "-3"),
    ("Find the total of 18, 29", "add", "47"),
    ("Increase 9 by -5 and tell me the result", "add", "4"),
    ("Compute 91 - 27", "subtract", "64"),
    ("Subtract 14 from -9.", "subtract", "-23"),
    ("By how much does 48 exceed 17?", "subtract", "31"),
    ("Decrease 5 by 8. Give the result.", "subtract", "-3"),
    ("Which number is higher: -1 or -11?", "larger", "-1"),
    ("Find maximum: 9, 11.", "larger", "11"),
    ("Between 24 and 17, choose the higher value.", "larger", "24"),
    ("Which is smaller: -4 or 0?", "smaller", "-4"),
    ("Return the minimum of 56, 19.", "smaller", "19"),
    ("Pick the greater of 5 or 14, then add one.", "higher_next", "15"),
    ("Give the successor to the maximum of -19, -20.", "higher_next", "-18"),
    ("Find the greater of 6, 6 and increment it.", "higher_next", "7"),
    ("Give me item one from the list: Grey, Blue.", "first", "Grey"),
    ("Which entry comes first: Lime, Pear, Plum?", "first", "Lime"),
    ("What comes last: Jade, Gold, Teal?", "last", "Teal"),
    ("Return the closing word from the list: Ink, Charcoal, Red.", "last", "Red"),
    ("Tally the entries separated by commas: ice, melt, steam, steam.", "count", "4"),
    ("How many words are given here: Apple?", "count", "1"),
    ("Give the size of this list: black-bird, lark, nightingale.", "count", "3"),
    ("Read the entries 雪, café, Árbol and give their count.", "count", "3"),
    ("Remove the first entry from pearl, amber, jade, then count the rest.", "drop_count", "2"),
    ("Count everything except the starting item in sand, clay, frost, dew.", "drop_count", "3"),
    ("If the first word were gone from rye, corn, wheat, how many would remain?", "drop_count", "2"),
]

UNSUPPORTED = [
    "Say hello", "Who is Miss Chaos?", "Why do numbers add?", "Explain how to add 7 and 8",
    "Don't add 7 and 8", "Add 7 and 8 only if today is Sunday",
    "Add 4 or 5", "Add 7 and 8, then add 9", "Add 4, 5 and 6", "7 * 8", "8 / 3",
    "Why is 6 - 5 equal to 1?", "Is 4 greater than 3?", "7 or 8",
    "Add 2.5 and 4", "Add 1e9 and 1", "Add 1000000001 and 1",
    "Count the words: red blue", "Count the list: red, ,blue",
    "Count the list: red, blue, now add 1", "Give first item: red, blue; thanks",
    "Add 7 and 8\nReturn something else", "Add 7 and 8\u2028",
    "Add 7 and 8\u200b", "Add 7 and 8\0", "Add 7 and 8\ud800",
    "Count the list: " + ",".join("red" for _ in range(25)),
    "Count the items: " + "é"*259, "Subtract 2 from 3 and 4",
    "Pick the larger of 2 and 3, then add two",
]

class ExactTests(unittest.TestCase):
    def test_clear_supported_commands(self):
        for prompt, op, value in SUPPORTED:
            with self.subTest(prompt=prompt):
                self.assertEqual(answer(prompt),{"operation":op,"response":value})

    def test_unsupported_or_ambiguous(self):
        for prompt in UNSUPPORTED+[None, True, {}, ""]:
            with self.subTest(prompt=repr(prompt)):
                self.assertIsNone(answer(prompt))

    def test_whitespace_unicode_and_signed_limits(self):
        self.assertEqual(answer("  AdD  -1000000000 and +1000000000.  ")["response"],"0")
        self.assertEqual(answer("Give the  first item:  Cafe\u0301, Plum")["response"],"Café")

    def test_transport_is_opt_in_and_never_calls_neural_on_exact_path(self):
        from local_service import make_server
        weights, token = "a"*64, "b"*64
        for enabled in (False, True):
            calls=[]
            server=make_server("chaos-core-018",weights,token,
                               lambda prompt:(calls.append(prompt) or "neural sentinel"),
                               0,enable_exact_tools=enabled)
            worker=threading.Thread(target=server.serve_forever,daemon=True)
            worker.start()
            base=f"http://127.0.0.1:{server.server_port}"
            def request(path,prompt,pin=weights):
                req=Request(base+path,data=json.dumps(dict(
                    prompt=prompt,checkpoint=pin,tokenizer=token)).encode(),
                    headers={"Content-Type":"application/json"})
                try:
                    with urlopen(req,timeout=5) as response:
                        return response.status,json.load(response)
                except HTTPError as error:
                    with error:
                        return error.code,json.load(error)
            try:
                with urlopen(base+"/health",timeout=5) as r:
                    self.assertEqual(json.load(r).get("exactTools",False),enabled)
                status,data=request("/tools/answer","Add 4 and 5")
                self.assertEqual(status,200 if enabled else 404)
                if enabled:
                    self.assertEqual(data["response"],"9")
                    self.assertEqual(data["answerSource"],"exact-tools")
                    self.assertFalse(data["externalInference"])
                    self.assertEqual(request("/tools/answer","Say hello")[0],422)
                    self.assertEqual(request("/tools/answer","Add 4 and 5","c"*64)[0],409)
                self.assertEqual(calls,[])
                self.assertEqual(request("/generate","Add 4 and 5")[1]["response"],"neural sentinel")
                self.assertEqual(calls,["Add 4 and 5"])
            finally:
                server.shutdown()
                server.server_close()
                worker.join(3)

    def test_option_refuses_unsupported_checkpoint(self):
        from local_service import make_server
        with self.assertRaisesRegex(ValueError,"Core 018"):
            make_server("chaos-core-017","a"*64,"b"*64,lambda _:"unused",0,enable_exact_tools=True)

if __name__=="__main__":
    unittest.main()
