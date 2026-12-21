import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runScriptLab,scriptLabIntent} from "./chaos-script-lab.mjs";
import {createChaosInference,ENGINES} from "./chaos-independent-runtime.mjs";

const intent=scriptLabIntent("script lab: stock-reorder-js");
const passing="function solve(stock,target){let need=target-stock;if(need<0){need=0;}return need;}";

test("one configured economy draft; only a fixed public prompt goes to AI",async()=>{
 const seen=[];
 const engine=createChaosInference({mode:"economy",ai:{async run(model,options){
  seen.push({model,options});
  return {response:"```javascript\n"+passing+"\n```"};
 }}});
 const r=await runScriptLab({ai:engine.ai,model:engine.model,intent});
 assert.equal(seen.length,1);
 const [{model,options}]=seen;
 assert.equal(model,ENGINES.fast);
 assert.equal(options.messages.length,2);
 assert.equal(options.max_tokens,450);
 assert.equal(options.tools,undefined);
 assert.equal(options.stream,undefined);
 assert.match(options.messages[1].content,/Return the number of units/);
 assert.equal(r.scriptCheck.status,"pass");
 assert.match(r.response,/5\/5/);
 assert.ok(r.response.includes(passing));
 assert.equal(engine.metadata().model,ENGINES.fast);
});

test("wrong and out-of-subset drafts are withheld, not retried or normalized into passing",async()=>{
 for(const [source,status] of [
  ["function solve(stock,target){return target-stock;}","wrong"],
  ["function solve(stock,target){return Number(target-stock);}","outside-subset"],
  ["not one script\n```\n"+passing+"\n```","invalid-source"],
 ]){
  let calls=0;
  const r=await runScriptLab({ai:{async run(){calls++;return {response:source};}},intent});
  assert.equal(calls,1);
  assert.equal(r.scriptCheck.status,status);
  assert.ok(!r.response.includes(source));
  assert.doesNotMatch(r.response,/```/);
 }
});

test("unknown drills do not call AI; model failures get no second call",async()=>{
 let calls=0;
 const ai={async run(){calls++;throw Error("quota");}};
 assert.equal((await runScriptLab({ai,intent:scriptLabIntent("script lab: nope")})).scriptCheck.status,"invalid-input");
 assert.equal(calls,0);
 assert.equal((await runScriptLab({ai,intent})).scriptCheck.status,"unavailable");
 assert.equal(calls,1);
 assert.equal(scriptLabIntent("You should try script lab: stock-reorder-js"),null);
});

test("streaming emits only the final gated reply in the existing chat packet format",async()=>{
 const ai={async run(){return {response:passing};}};
 const result=await runScriptLab({ai,intent,stream:true});
 const text=await new Response(result).text();
 const [first,done]=text.trim().split("\n\n");
 assert.match(JSON.parse(first.slice(6)).response,/5\/5/);
 assert.equal(done,"data: [DONE]");
});

test("Worker keeps the script lab behind server-verified owner mode and keeps ordinary routing",()=>{
 const code=readFileSync(new URL("./src/index.js",import.meta.url),"utf8");
 const start=code.indexOf('url.pathname==="/api/chaos/chat"');
 const route=code.slice(start,code.indexOf("// Arcade persistence:",start));
 assert.match(route,/const workspace=await chaosWorkspaceStatus\(env,user,body\.companion\|\|"standard"\)/);\n assert.match(route,/if\(!workspace\.ok\)return json\(\{error:workspace\.error,migration_required:workspace\.migration_required===true\},workspace\.status,origin\)/);\n assert.match(route,/const companionMode=workspace\.mode,workspaceScoped=workspace\.scope_filter/);\n assert.match(route,/if\(scriptLab&&companionMode!=="owner"\)return json\([^\n]+,403,origin\)/);
 assert.match(route,/mode:scriptLab\?"economy":env.CHAOS_INFERENCE_MODE/);
 assert.equal((route.match(/scriptLab\?runScriptLab/g)||[]).length,2);
});
