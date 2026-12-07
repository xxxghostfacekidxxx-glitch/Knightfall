import test from "node:test";
import assert from "node:assert/strict";
import {executeChaosCapability} from "./chaos-capabilities.mjs";
import {publicChaosHandlers, searchPublicPages} from "./chaos-public-tools.mjs";

test("search only returns curated public URLs", () => {
  const results = searchPublicPages({query:"offline personal bots"});
  assert.ok(results.some(result=>result.url==="/personal-bots-offline.html"));
  assert.ok(results.every(result=>result.url.startsWith("/") && !result.url.startsWith("//")));
});
test("public capability dispatches to actual search handler", async () => {
  const result = await executeChaosCapability({name:"site.search",input:{query:"Miss Chaos"},handlers:publicChaosHandlers,usedCalls:0});
  assert.ok(result.results.some(page=>page.url==="/miss-chaos.html"));
});
test("Miss Chaos finds the original game rules and asynchronous card tables",()=>{
 assert.equal(searchPublicPages({query:"Cinder Sequences rules"})[0]?.url,"/arcade/cinder-sequence.html");
 assert.equal(searchPublicPages({query:"Cards Against Chaos invite friends"})[0]?.url,"/arcade/hosted/cards-against-chaos/index.html");
 assert.equal(searchPublicPages({query:"take a turn later"})[0]?.url,"/arcade/async-play.html");
});
test("no matches returns empty results", () => {
  assert.deepEqual(searchPublicPages({query:"zzzz-no-matches"}),[]);
});
test("missing query returns empty results", () => {
  assert.deepEqual(searchPublicPages({}),[]);
});

test("legendary family and tool workspace requests return their real pages", () => {
  assert.equal(searchPublicPages({query:"where is Boogie and Specter"})[0]?.url,"/legendary-families.html");
  assert.ok(searchPublicPages({query:"how to use creator foundry tools"}).some(page=>page.url==="/devil-tools.html"));
  assert.deepEqual(searchPublicPages({query:"where is the page please"}),[]);
});

test("Foundry help gives a grounded lesson and workspace link",async()=>{
 const answer=await publicChaosHandlers["site.help"]({input:{topic:"teach me to use Textract"}});
 assert.equal(answer.lesson?.name,"Knightfall Scribe");
 assert.equal(answer.lesson?.url,"/chaos-textract.html");
 assert.equal(answer.lesson?.steps.length,3);
 assert.equal((await publicChaosHandlers["site.help"]({input:{topic:"unrelated nonsense"}})).lesson,null);
});

test("guided lessons return the requested step without claiming screen access",async()=>{
 const first=(await publicChaosHandlers["site.help"]({input:{topic:"teach me Textract"}})).lesson;
 const second=(await publicChaosHandlers["site.help"]({input:{topic:"teach me Textract step 2"}})).lesson;
 assert.equal(first.currentStep,1);
 assert.equal(second.currentStep,2);
 assert.equal(second.instruction,second.steps[1]);
 assert.equal(second.nextStep,3);
 assert.match(second.guidance,/cannot see or click your screen/);
});

test("Foundry lessons avoid guessing for generic or ambiguous requests",async()=>{
 const help=async topic=>(await publicChaosHandlers["site.help"]({input:{topic}})).lesson;
 assert.equal(await help("teach me creator foundry"),null);
 assert.equal(await help("help with Visual Lab and Code Studio"),null);
 assert.equal((await help("teach me pixel studio")).name,"Production Lab");
 assert.equal((await help("help with OCR" )).name,"Knightfall Scribe");
 assert.match((await help("Textract step 2 is stuck")).guidance,/exact error message/);
});

test("hands-on exercise appears at final lesson step and never claims verified",async()=>{
 const lesson=async topic=>(await publicChaosHandlers["site.help"]({input:{topic}})).lesson;
 assert.equal((await lesson("Textract step 1")).exercise,null);
 const end=await lesson("Textract step 3");
 assert.match(end.exercise.task,/Extract text/);
 assert.match(end.exercise.check,/Compare/);
 assert.equal(end.verified,false);
 assert.equal(end.nextStep,null);
 const visual=await lesson("Visual Lab step 3");
 assert.match(visual.exercise.check,/64 by 64/);
});
