import test from "node:test";
import assert from "node:assert/strict";
import {dispatchChaosTool,describeChaosTools} from "./chaos-tool-dispatch.mjs";

test("anonymous users only see public capabilities",()=>{
  assert.deepEqual(describeChaosTools(null),["site.help","site.games","site.search","utility.calculate","utility.word_count","utility.convert","utility.now","forge.pattern_draft","forge.material_estimate","design.color_contrast","design.palette_build","research.dictionary","research.wikipedia","research.github_repos","research.books","research.papers","research.openalex","resource.met","resource.polyhaven","resource.wikidata","forge.scale_pattern","dev.code_inspect","dev.code_format","dev.diagram_flow","dev.code_diff","dev.json_shape"]);
});
test("signed-in users do not see God Mode capabilities",()=>{
  const names=describeChaosTools({id:"member",role:"user"});
  assert.ok(names.includes("user.memories"));
  assert.ok(names.includes("user.member_discovery"));
  assert.ok(!describeChaosTools(null).includes("user.member_discovery"));
  assert.ok(!names.includes("god.diagnostics"));
  assert.ok(names.includes("research.dictionary"));
  assert.ok(names.includes("design.palette_build"));
  assert.ok(!names.includes("staff.repo_file"));
});
test("God Mode visibility is explicitly gated",()=>{
  assert.ok(describeChaosTools({id:"owner",role:"god",status:"active",is_lord_vader:1}).includes("god.propose_change"));
  assert.ok(describeChaosTools({id:"owner",role:"god",status:"active",is_lord_vader:1}).includes("god.github_health"));
});
test("public tool dispatch works without identity",async()=>{
  const result=await dispatchChaosTool({name:"site.search",input:{query:"offline bots"}});
  assert.ok(result.results.some(page=>page.url==="/personal-bots-offline.html"));
});
test("member discovery tool requires a verified signed-in principal",async()=>{
  await assert.rejects(dispatchChaosTool({name:"user.member_discovery",input:{query:"ember"},principal:null}),/Sign-in required/);
});
test("private tools without handlers fail closed",async()=>{
  await assert.rejects(dispatchChaosTool({name:"user.memories",input:{},principal:{id:"member"}}),/not configured/);
});
test("normal users cannot execute God Mode tools",async()=>{
  await assert.rejects(dispatchChaosTool({name:"god.diagnostics",input:{},principal:{id:"member",role:"user"},handlers:{"god.diagnostics":async()=>({ok:true})}}),/Not authorized/);
});
