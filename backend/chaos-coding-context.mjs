// Small, authored coding patterns. These describe implementation and tests,
// not commands to execute, tool permissions, or proof that generated code ran.
const PLAYBOOK = [
  {topic:"JavaScript deduplication",match:/\b(?:javascript|typescript|node(?:\.js)?|js|ts|array)\b/i,
   detail:/\b(?:dedup\w*|duplicates?|unique)\b/i,
   pattern:"For primitives, Set preserves first occurrence. For objects, key a Map by the requested identity and explicitly choose first or last wins.",
   check:"Include duplicate keys with differing values, empty input, and expected order."},
  {topic:"Bounded asynchronous work",match:/\b(?:javascript|typescript|node(?:\.js)?|promises?|async)\b/i,
   detail:/\b(?:concurren\w*|rate limit\w*|in parallel|batch(?:es|ing)?)\b/i,
   pattern:"For a large or unbounded input, use a fixed number of workers, not one Promise.all per input item. Decide whether errors fail fast or produce per-item outcomes.",
   check:"Verify peak in-flight work, order, empty input, and rejected tasks."},
  {topic:"CSV parsing in Python",match:/\bpython\b/i,detail:/\bcsv\b/i,
   pattern:"Use the csv standard library and open files with newline=''. Stream rows unless the job actually needs all rows in memory.",
   check:"Use fixtures with quoted delimiters, a quoted newline, missing fields, and a header-only file."},
  {topic:"Bound SQL parameters",match:/\b(?:sql|sqlite|d1|database)\b/i,
   detail:/\b(?:query|queries|filter\w*|insert\w*|updat\w*|delet\w*|parameter\w*|join\w*)\b/i,
   pattern:"Bind values rather than interpolate them. Pick dynamic column names or sort directions from an explicit allowlist; value parameters are not identifiers.",
   check:"Verify null and empty inputs, quote-containing values, sort order, and account scoping when applicable."},
  {topic:"Targeted regression tests",match:/\b(?:test|tests|testing|regression|mock)\b/i,
   detail:/\b(?:javascript|typescript|python|node(?:\.js)?|pytest|unit|integration|function|handler|failing)\b/i,
   pattern:"Use the project test runner. Drive the public function or route with a minimal realistic fixture; mock only external boundaries.",
   check:"Include the failing case, a neighboring success case, and a negative case. Do not claim they ran unless an actual result was returned."},
];

const TECHNICAL=/\b(?:code|coding|programming|compilers?|compilation|algorithm|lexical|tokenization|tokenizers?|unit testing|integration testing|parsers?|software|debug(?:ging)?|syntax|pyright|tree.sitter|wasmtime|webassembly|wasm|gguf|llama\.cpp|evaluation harness|javascript|typescript|python|rust|node\.js|sql|sqlite|database|html|css|api|websocket|react|dependency|refactor(?:ing)?|build error|stack trace)\b|\b(?:write|draft|fix|build|review|test|create)\b.{0,45}\b(?:script|function|module|test suite|patch)\b/i;
const CATALOG_TOPIC=/\b(?:tree.sitter|parsers?|syntax tree|pyright|python type|type.check|tokeniz\w*|subword|llama\.cpp|gguf|local inference|lm.eval|evaluation harness|benchmark|wasmtime|webassembly|wasm)\b/i;

export function codingProfile(message) {
 const text=String(message||"").slice(0,3000);
 if(!TECHNICAL.test(text))return null;
 // Whole-word phrase matching for reviewed concept titles. Common punctuation is
 // normalized and a few well-scoped inflections are expanded without a search model.
 const normalized=text.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
 const aliases=[];
 for(const [pattern,alias] of [
  [/\bcompilers\b/,"compiler"],[/\bparsers\b/,"parser"],[/\btokenizers\b/,"tokenizer"],
  [/\b(?:unit tests?|unit testing)\b/,"unit testing"],[/\b(?:js|node js)\b/,"javascript"],
  [/\b(?:syntax trees?|asts?)\b/,"abstract syntax tree"],[/\b(?:sqlite|d1)\b/,"sql"],
 ])if(pattern.test(normalized))aliases.push(alias);
 return {text,terms:" "+[normalized,...aliases].join(" . ")+" ",catalog:CATALOG_TOPIC.test(text),
  patterns:PLAYBOOK.filter(row=>row.match.test(text)&&row.detail.test(text)).slice(0,2)
    .map(({topic,pattern,check})=>({topic,pattern,check}))};
}

export function codingGuidance(patterns) {
 return "\n\nCODING RESPONSE GUIDE: Read the latest request and relevant saved project context. "+
  "For a scripting request, provide runnable code or a minimal patch, name version assumptions, "+
  "and show how to verify success. If exact repo context or a dependency version is missing, "+
  "mark the assumption rather than make up a path, tool result, or library API. "+
  "Do not claim code ran or was deployed unless verified. Cite only source links that actually support the answer."+
  (patterns.length?"\nAUTHORED CODING PATTERNS (use only if relevant): "+JSON.stringify(patterns):"");
}

// Cap time spent waiting for optional sources without losing the ones that
// already finished or creating unhandled late rejections.
export async function boundedCodingSources(sources, timeout=800) {
 const results=sources.map(()=>[]);
 let timeoutId;
 const timer=new Promise(resolve=>{timeoutId=setTimeout(resolve,timeout);});
 try{
  await Promise.race([timer,Promise.all(sources.map(async (source,i)=>{
   try{results[i]=await source();}catch{}
  }))]);
  return results.slice();
 }finally{clearTimeout(timeoutId);}
}
