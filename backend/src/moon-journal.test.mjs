import test from "node:test";
import assert from "node:assert/strict";
import {handleMoonJournal} from "./moon-journal.js";

const day = "2026-12-08";
const phaseAt = "2026-12-08T18:00:00.000Z";
const zone = "America/Chicago";
const version = "11111111-1111-4111-8111-111111111111";
const json = (body, status=200) => new Response(JSON.stringify(body), {
  status, headers: {"content-type":"application/json"}
});

function harness({user={id:17,role:"member"}, rateAllowed=true}={}) {
  const statements = [];
  const env = {DB:{prepare(sql) {
    return {bind(...args) {
      statements.push({sql,args});
      return {
        async all() { return {results:[]}; },
        async first() { return null; },
        async run() { return {meta:{changes:0}}; }
      };
    }};
  }}};
  async function request(path, method="GET", payload) {
    const init={method};
    if(payload!==undefined) {
      init.headers={"content-type":"application/json"};
      init.body=JSON.stringify(payload);
    }
    const req=new Request("https://api.ash-fall.com"+path,init);
    const response=await handleMoonJournal(req,env,new URL(req.url),{
      getUser:async()=>user,json,rateLimit:async()=>rateAllowed,origin:"https://ash-fall.com"
    });
    return {status:response.status,body:await response.json()};
  }
  return {request,statements};
}
const entryPayload = prompt_text => ({
  title:"December reflection",body:"A private thought for this date.",
  phase_at:phaseAt,time_zone:zone,prompt_text,version:null
});

test("Moon Journal inserts an optional question with the account-owned entry",async()=>{
  const h=harness();
  const result=await h.request("/api/moon-journal/"+day,"PUT",entryPayload("What possibility do I want to explore?"));
  assert.equal(result.status,409,"the harness intentionally returns no inserted row");
  const insert=h.statements.at(-1);
  assert.match(insert.sql,/INSERT INTO moon_journal \(user_id, entry_date, phase_index, phase_at, time_zone, prompt_text, title, body/);
  assert.equal(insert.args[0],17);
  assert.equal(insert.args[5],"What possibility do I want to explore?");
  assert.equal(insert.args.includes(undefined),false);
});

test("Moon Journal edits can replace or clear the saved question",async()=>{
  for(const prompt of ["A different question",null]) {
    const h=harness();
    const result=await h.request("/api/moon-journal/"+day,"PUT",{...entryPayload(prompt),version});
    assert.equal(result.status,409);
    const update=h.statements.at(-1);
    assert.match(update.sql,/UPDATE moon_journal SET phase_index = \?, phase_at = \?, time_zone = \?, prompt_text = \?, title =/);
    assert.equal(update.args[3],prompt);
    assert.deepEqual(update.args.slice(-3),[17,day,version]);
  }
});

test("Moon Journal preserves saved questions when an older client omits prompt_text",async()=>{
  const h=harness();
  const {prompt_text:omitted,...legacy}=entryPayload("unused");
  const result=await h.request("/api/moon-journal/"+day,"PUT",{...legacy,version});
  assert.equal(result.status,409);
  const update=h.statements.at(-1);
  assert.match(update.sql,/UPDATE moon_journal SET phase_index = \?, phase_at = \?, time_zone = \?, title =/);
  assert.doesNotMatch(update.sql,/prompt_text = \?/);
});

test("Moon Journal detail reads include the stored prompt field",async()=>{
  const h=harness();
  const result=await h.request("/api/moon-journal/"+day);
  assert.equal(result.status,200);
  assert.equal(result.body.entry,null);
  assert.match(h.statements.at(-1).sql,/SELECT entry_date, phase_index, phase_at, time_zone, prompt_text, title, body/);
});

test("Moon Journal rejects malformed or oversized prompts before querying D1",async()=>{
  const h=harness();
  const long=await h.request("/api/moon-journal/"+day,"PUT",entryPayload("x".repeat(501)));
  assert.equal(long.status,400);
  assert.match(long.body.error,/500 characters/);
  const invalid=await h.request("/api/moon-journal/"+day,"PUT",entryPayload(42));
  assert.equal(invalid.status,400);
  assert.equal(h.statements.length,0);
});

test("Moon Journal requires a verified account before touching D1",async()=>{
  const h=harness({user:null});
  assert.equal((await h.request("/api/moon-journal/"+day)).status,401);
  assert.equal(h.statements.length,0);
});

test("Moon Journal accepts legacy updates that omit the newer metadata fields",async()=>{
  const h=harness();
  const result=await h.request("/api/moon-journal/"+day,"PUT",{
    title:"Updated by an already-open page",
    body:"The earlier page does not know about the new question field or phase metadata.",
    version
  });
  assert.equal(result.status,409);
  const update=h.statements.at(-1);
  assert.match(update.sql,/UPDATE moon_journal SET title = \?, body = \?, updated_at = \?, version = \?/);
  assert.doesNotMatch(update.sql.split(" RETURNING ")[0],/phase_index|phase_at|time_zone|prompt_text/);
  assert.deepEqual(update.args.slice(-3),[17,day,version]);
});

test("Moon Journal can save a question from a client without resending phase metadata",async()=>{
  const h=harness();
  const result=await h.request("/api/moon-journal/"+day,"PUT",{
    title:"December reflection",
    body:"A private thought for this date.",
    prompt_text:"A new question for this entry.",
    version
  });
  assert.equal(result.status,409);
  const update=h.statements.at(-1);
  assert.match(update.sql,/UPDATE moon_journal SET prompt_text = \?, title = \?, body =/);
  assert.equal(update.args[0],"A new question for this entry.");
});
