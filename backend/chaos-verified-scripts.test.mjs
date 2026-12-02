import test from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {ownerNativeChatReply} from "./chaos-owner-native-chat.mjs";

const request=(message,extra={})=>ownerNativeChatReply({companionMode:"owner",message,...extra});
const source=message=>{
 const result=request(message);
 assert.equal(result.status,"ready");
 assert.equal(result.route,"verified-script");
 assert.equal(result.neuralGeneration,false);
 assert.equal(result.externalInference,false);
 assert.match(result.answer,/didn.t run it on your data/);
 return result.answer.split("\n").slice(
  result.answer.split("\n").findIndex(line=>line.startsWith("```"))+1,
  result.answer.split("\n").lastIndexOf("```")).join("\n");
};
const load=async text=>import("data:text/javascript;base64,"+Buffer.from(text).toString("base64"));
function python(text,checks){
 // Only fixed, authored templates with fixed test options are executed in CI.
 const r=spawnSync("python3",["-I","-c",text+"\n"+checks],{encoding:"utf8",timeout:5000});
 assert.ifError(r.error);
 assert.equal(r.status,0,r.stderr);
}

test("only ordinary owner text chat reaches the explicit scripting commands",()=>{
 const message="verified script: js-dedupe";
 for(const changes of [
  {companionMode:"standard"},{companionMode:"partner"},{hasImage:true},
  {standalone:true},{engine:"hosted"},{forgeIntent:true},{explicitIndependent:true}
 ])assert.equal(request(message,changes),null);
 assert.equal(request("Please write me a new JavaScript tool"),null);
 assert.equal(request("verified scripts").status,"catalog");
 assert.match(request("verified scripts").answer,/python-jsonl-check/);
 assert.equal(request("verified script: unknown").status,"unsupported");
 assert.equal(request("verified script: constructor").status,"unsupported");
});

test("script options reject unexpected input and are never echoed as executable text",()=>{
 for(const o of [
  '{"key":"close ` fence"}','{"key":false}','{"key":"id","other":"id"}',
  '{"__proto__":{"key":"id"}}','[]','{"key":"'+("A".repeat(300))+'"}'
 ]){
  const r=request("verified script: js-dedupe "+o);
  assert.equal(r.status,"invalid-input");
  assert.doesNotMatch(r.answer,/Expected an array|close ` fence/);
 }
 assert.equal(request('verified script: python-csv-total {"key":"amount"}').status,"invalid-input");
});

test("JavaScript dedupe preserves first records, order and typed keys",async()=>{
 const {dedupe}=await load(source('verified script: js-dedupe {"key":"sku"}'));
 const rows=[{sku:1,v:"first"},{sku:"1"},{sku:1,v:"second"},{sku:null},{sku:null},{sku:"__proto__"}];
 assert.deepEqual(dedupe(rows),[rows[0],rows[1],rows[3],rows[5]]);
 assert.equal(rows.length,6);
 assert.deepEqual(dedupe([]),[]);
 assert.throws(()=>dedupe([Object.create({sku:"inherited"})]),/Missing own key/);
 assert.throws(()=>dedupe([{sku:Infinity}]),/JSON scalar/);
});

test("JavaScript group counts treat values as plain keys, not object properties",async()=>{
 const {groupCount}=await load(source("verified script: js-group-count"));
 assert.deepEqual(groupCount([{category:"__proto__"},{category:1},{category:"1"},{category:"__proto__"}]),
  [{value:"__proto__",count:2},{value:1,count:1},{value:"1",count:1}]);
 assert.deepEqual(groupCount([]),[]);
 assert.throws(()=>groupCount([{category:{}}]),/JSON scalar/);
});

test("Python CSV totals handle quotes, refunds, field counts and exact cents",()=>{
 python(source('verified script: python-csv-total {"column":"Sale amount"}'),String.raw`
assert sum_cents('name,Sale amount\n"label, extended",1.50\n"multi\nline",-0.05\nthird,+2\n') == 345
assert sum_cents("Sale amount\n") == 0
for text in ["other\n50.00\n", "Sale amount,Sale amount\n1,2\n",
             "Sale amount\n1.234\n", "Sale amount\n1,2\n", 'Sale amount\n"1']:
    try:
        sum_cents(text)
    except ValueError:
        continue
    raise AssertionError("bad CSV accepted")
`);
});

test("Python JSONL reports bad line numbers without rewriting records",()=>{
 python(source('verified script: python-jsonl-check {"key":"sku"}'),String.raw`
payload = '{"sku":1}\n\n{"sku":2,"data":NaN}\n[]\n{"other":3}\n{"sku":4,"sku":5}\n{\n{"sku":null}\n'
assert invalid_lines(payload) == [3, 4, 5, 6, 7]
assert invalid_lines('  \n{"sku":"é"}\n') == []
`);
});

test("JavaScript left join keeps order and rejects ambiguous right keys",async()=>{
 const {leftJoin}=await load(source('verified script: js-left-join {"key":"sku"}'));
 const a=[{sku:2},{sku:"2"},{sku:2},{sku:null},{sku:9}];
 const b=[{sku:"2",v:"string"},{sku:2,v:"number"},{sku:null,v:"null"}];
 assert.deepEqual(leftJoin(a,b),[
  {left:a[0],right:b[1]},{left:a[1],right:b[0]},{left:a[2],right:b[1]},
  {left:a[3],right:b[2]},{left:a[4],right:null}
 ]);
 assert.deepEqual(leftJoin([],[]),[]);
 assert.throws(()=>leftJoin(a,[b[1],b[1]]),/Duplicate right key/);
 assert.throws(()=>leftJoin([{}],b),/Missing own key/);
});

test("Python CSV-to-JSONL streams quoted rows and preserves string values",()=>{
 python(source('verified script: python-csv-to-jsonl'),String.raw`
import io
items = csv_to_jsonl(io.StringIO('id,label\n007,"two\nlines"\n1,"a,b"\n', newline=""))
assert json.loads(next(items)) == {"id": "007", "label": "two\nlines"}
assert json.loads(next(items)) == {"id": "1", "label": "a,b"}
assert list(items) == []
assert list(csv_to_jsonl(io.StringIO('id,label\n'))) == []
for invalid in ["id,id\n1,2\n", "id, \n1,2\n", "id,label\n1\n"]:
    try:
        list(csv_to_jsonl(io.StringIO(invalid)))
    except ValueError:
        continue
    raise AssertionError("bad CSV accepted")
`);
 assert.equal(request('verified script: python-csv-to-jsonl {"key":"name"}').status,"invalid-input");
});
