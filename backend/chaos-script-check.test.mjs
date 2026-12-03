import test from "node:test";
import assert from "node:assert/strict";
import {ownerNativeChatReply} from "./chaos-owner-native-chat.mjs";

const ask=(message,extra={})=>ownerNativeChatReply({companionMode:"owner",message,...extra});
const fields=["x"];
const examples=[{values:[-2],expected:4},{values:[0],expected:0},{values:[3],expected:9}];
const js={language:"javascript",source:"function square(x){ return x*x; }",fields,examples};
const py={language:"python",source:"def square(x):\n    return x*x",fields,examples};
const check=spec=>ask("check numeric script: "+JSON.stringify(spec));

test("the live owner routing returns a drill and grades its exact source without a model",()=>{
 assert.match(ask("script drills").answer,/stock-reorder-js/);
 assert.match(ask("script drill: stock-reorder-js").answer,/function named solve/);
 const result=ask("grade script: stock-reorder-js\n```javascript\nfunction solve(stock,target){let n=target-stock;if(n<0){n=0;}return n;}\n```");
 assert.match(result.answer,/5\/5 checks passed/);
 assert.equal(result.externalInference,false);
 assert.equal(result.neuralGeneration,false);
 assert.equal(result.route,"script-check");
 assert.match(ask("grade script: stock-reorder-js\nfunction solve(stock,target){return target-stock;}").answer,/3\/5/);
});

test("custom JavaScript and Python assertions use the same bounded verification path",()=>{
 for(const spec of [js,py]){
  const good=check(spec);
  assert.equal(good.status,"pass");
  assert.match(good.answer,/3\/3/);
  const bad=check({...spec,examples:[...examples.slice(0,2),{values:[3],expected:8}]});
  assert.equal(bad.status,"wrong");
  assert.match(bad.answer,/example 3: expected 8, got 9/);
 }
});

test("missing expectations, duplicates and excessive inputs fail closed",()=>{
 for(const spec of [{...js,examples:examples.slice(1)},{...js,examples:[examples[0],examples[0],examples[2]]},
                     {...js,fields:["x","y"]},{...js,source:"x".repeat(2900)},{...js,extra:"unexpected"}]){
  assert.equal(check(spec).status,"invalid-input");
 }
 assert.equal(ask("grade script: fake\nreturn 0").status,"invalid-input");
});

test("unrepresentable source and nonfinite execution are reported without native execution",()=>{
 assert.equal(check({...js,source:"function square(x){ return Number(x); }"}).status,"outside-subset");
 const r=check({...js,source:"function square(x){ return x/x; }",examples:examples.map(e=>({...e,expected:1}))});
 assert.equal(r.status,"runtime-limit");
 assert.match(r.answer,/2\/3/);
});

test("script checking doesn't replace non-owner, photo, explicit engine or normal chat",()=>{
 for(const changes of [{companionMode:"standard"},{companionMode:"partner"},{hasImage:true},
                       {engine:"hosted"},{explicitIndependent:true},{standalone:true}]){
  assert.equal(ask("script drills",changes),null);
 }
 assert.equal(ask("Can you explain JavaScript?"),null);
});
