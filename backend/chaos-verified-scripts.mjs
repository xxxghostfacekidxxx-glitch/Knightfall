// Authored, test-covered templates. At chat time we only render source text;
// no interpreter, tool call, project write, or hosted inference runs here.
const KEY=/^[A-Za-z_][A-Za-z0-9 _-]{0,39}$/;
const MAX_OPTIONS=256;

const jsPrelude=String.raw`function keyOf(row, key, index) {
  if (row === null || typeof row !== "object" || Array.isArray(row) ||
      !Object.hasOwn(row, key)) {
    throw new TypeError("Missing own key at row " + (index + 1));
  }
  const value = row[key];
  if (value !== null && typeof value !== "string" && typeof value !== "boolean" &&
      !(typeof value === "number" && Number.isFinite(value))) {
    throw new TypeError("Expected a JSON scalar key at row " + (index + 1));
  }
  return value;
}`;

const recipes = Object.freeze({
 "js-dedupe":{
  language:"javascript",option:"key",defaultValue:"id",entry:"dedupe(records)",
  summary:"Keep the first record for each key. Missing or non-scalar keys raise an error.",
  source:key=>jsPrelude+"\n\n"+`export function dedupe(records) {
  if (!Array.isArray(records)) throw new TypeError("Expected an array of records");
  const seen = new Set();
  const result = [];
  for (let index = 0; index < records.length; index++) {
    const value = keyOf(records[index], `+JSON.stringify(key)+`, index);
    if (!seen.has(value)) {
      seen.add(value);
      result.push(records[index]);
    }
  }
  return result;
}`},
 "js-group-count":{
  language:"javascript",option:"key",defaultValue:"category",entry:"groupCount(records)",
  summary:"Count records by key and return {value, count} groups in first-seen order. Numeric and string keys stay distinct.",
  source:key=>jsPrelude+"\n\n"+`export function groupCount(records) {
  if (!Array.isArray(records)) throw new TypeError("Expected an array of records");
  const counts = new Map();
  for (let index = 0; index < records.length; index++) {
    const value = keyOf(records[index], `+JSON.stringify(key)+`, index);
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return Array.from(counts, ([value, count]) => ({value, count}));
}`},
 "python-csv-total":{
  language:"python",option:"column",defaultValue:"amount",entry:"sum_cents(csv_text)",
  summary:"Total a CSV money column exactly in integer cents. Reject extra/missing fields, duplicate headers and invalid amounts.",
  source:column=>String.raw`import csv
import io
import re

def sum_cents(csv_text):
    reader = csv.reader(io.StringIO(csv_text, newline=""), strict=True)
    try:
        header = next(reader, [])
        column = `+JSON.stringify(column)+String.raw`
        if column not in header or len(set(header)) != len(header):
            raise ValueError("Missing target column or duplicate CSV headers")
        index = header.index(column)
        total = 0
        for row in reader:
            line = reader.line_num
            if len(row) != len(header):
                raise ValueError(f"Wrong field count ending at line {line}")
            value = row[index].strip()
            match = re.fullmatch(r"([+-]?)([0-9]{1,12})(?:\.([0-9]{1,2}))?", value)
            if not match:
                raise ValueError(f"Invalid amount ending at line {line}")
            sign, units, fraction = match.groups()
            cents = int(units) * 100 + int((fraction or "").ljust(2, "0"))
            total += -cents if sign == "-" else cents
        return total
    except csv.Error as error:
        raise ValueError(f"Malformed CSV near line {reader.line_num}") from error
`},
 "python-jsonl-check":{
  language:"python",option:"key",defaultValue:"id",entry:"invalid_lines(jsonl_text)",
  summary:"Return 1-based line numbers for malformed JSON or records missing the required key. Blank lines are ignored.",
  source:key=>String.raw`import json

def _reject_constant(token):
    raise ValueError("Non-JSON constant: " + token)

def _unique_object(pairs):
    row = {}
    for name, value in pairs:
        if name in row:
            raise ValueError("Duplicate JSON object key")
        row[name] = value
    return row

def invalid_lines(jsonl_text):
    key = `+JSON.stringify(key)+String.raw`
    bad = []
    for number, line in enumerate(jsonl_text.split("\n"), 1):
        if not line.strip():
            continue
        try:
            obj = json.loads(line, parse_constant=_reject_constant,
                             object_pairs_hook=_unique_object)
            if not isinstance(obj, dict) or key not in obj:
                bad.append(number)
        except (ValueError, RecursionError):
            bad.append(number)
    return bad
`},
 "js-left-join":{
  language:"javascript",option:"key",defaultValue:"id",entry:"leftJoin(left, right)",
  summary:"Join records by key, preserving left order and returning null for unmatched right rows. Duplicate right keys raise an error.",
  source:key=>jsPrelude+"\n\n"+`export function leftJoin(left, right) {
  if (!Array.isArray(left) || !Array.isArray(right)) {
    throw new TypeError("Expected left and right arrays");
  }
  const key = `+JSON.stringify(key)+`;
  const index = new Map();
  for (let i = 0; i < right.length; i++) {
    const value = keyOf(right[i], key, i);
    if (index.has(value)) throw new TypeError("Duplicate right key at row " + (i + 1));
    index.set(value, right[i]);
  }
  const result = [];
  for (let i = 0; i < left.length; i++) {
    const value = keyOf(left[i], key, i);
    result.push({left: left[i], right: index.get(value) ?? null});
  }
  return result;
}`},
 "python-csv-to-jsonl":{
  language:"python",entry:"csv_to_jsonl(csv_stream)",
  summary:"Read CSV from a text stream and yield one JSON line per row. Reject empty or duplicate headers and rows with the wrong number of fields.",
  source:()=>String.raw`import csv
import json

def csv_to_jsonl(csv_stream):
    reader = csv.reader(csv_stream, strict=True)
    try:
        header = next(reader, [])
        if not header or any(not field.strip() for field in header):
            raise ValueError("CSV headers must be nonempty")
        if len(header) != len(set(header)):
            raise ValueError("Duplicate CSV headers")
        for row in reader:
            if len(row) != len(header):
                raise ValueError(f"Wrong field count ending at line {reader.line_num}")
            yield json.dumps(dict(zip(header, row)), ensure_ascii=True) + "\n"
    except csv.Error as error:
        raise ValueError(f"Malformed CSV near line {reader.line_num}") from error
`},
});

function result(answer,status){
 return {answer,status,method:"authored-script-template-v1",route:"verified-script",
         externalInference:false,neuralGeneration:false};
}
function help(){
 return "Verified script templates:\n"+Object.entries(recipes)
  .map(([id,r])=>"- `verified script: "+id+"` — "+r.summary)
  .join("\n")+"\nExample option: `verified script: js-dedupe {\"key\":\"slug\"}`.";
}
export function prepareVerifiedScript(message){
 if(typeof message!=="string")return null;
 const text=message.trim();
 if(/^verified scripts[?!.]?$/i.test(text))return result(help(),"catalog");
 const prefix=/^verified script\s*:\s*/i.exec(text);
 if(!prefix)return null;
 const rest=text.slice(prefix[0].length);
 if(rest.length>MAX_OPTIONS+32)return result("Script options are too long.","invalid-input");
 const match=/^([a-z0-9-]{1,32})(?:\s+([\s\S]+))?$/.exec(rest);
 if(!match||!Object.hasOwn(recipes,match[1]))return result(help(),"unsupported");
 const recipe=recipes[match[1]];
 let setting=recipe.defaultValue;
 if(match[2]){
  if(!recipe.option)return result("This script takes no options.","invalid-input");
  try{
   if(match[2].length>MAX_OPTIONS)throw Error();
   const obj=JSON.parse(match[2]);
   if(!obj||Array.isArray(obj)||typeof obj!=="object"||
      Object.keys(obj).length!==1||!Object.hasOwn(obj,recipe.option)||
      typeof obj[recipe.option]!=="string"||!KEY.test(obj[recipe.option]))throw Error();
   setting=obj[recipe.option];
  }catch{return result("Use one JSON string option, `"+recipe.option+
    "`, containing 1–40 ASCII letters, digits, spaces, underscores or hyphens; start with a letter or underscore.","invalid-input");}
 }
 const extension=recipe.language==="python"?"py":"mjs";
 return {...result(recipe.summary+" Call `"+recipe.entry+"`.","ready"),
         language:recipe.language,filename:"miss-chaos-"+match[1]+"."+extension,
         content:recipe.source(setting).trimEnd()+"\n"};
}
export function verifiedScriptReply(message){
 const script=prepareVerifiedScript(message);
 if(!script||script.status!=="ready")return script;
 const fence="```";
 return result(script.answer+"\n\n"+fence+script.language+"\n"+
  script.content+fence+
  "\n\nThis is a tested template. I didn’t run it on your data.","ready");
}
