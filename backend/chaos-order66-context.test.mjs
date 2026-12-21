import test from "node:test";import assert from "node:assert/strict";import {agentEvidence,ownerLearningContext,sharedKnowledgeToActionContext,publicKnowledgeToActionContext,sharedReviewedKnowledge,reviewedTutorAnswer,reviewedSoftwareContext} from "./chaos-order66-context.mjs";
function fixture(){const calls=[];const env={DB:{prepare(sql){return{bind(...args){calls.push({sql,args});return this},async all(){return{results:[{entity_id:"Q47506",title:"compiler",description:"Translates source code",license:"CC0-1.0",teacher_key:"manual-curation",received_at:"2026-11-28"},{entity_id:"bad",title:"untrusted",license:"CC0-1.0"},{entity_id:"Q42",title:"private",license:"unknown"}]}}}}}};return {env,calls};}
test("only approved source-bound evidence enters agent retrieval",async()=>{const {env,calls}=fixture();const result=await agentEvidence(env,"mc-01");assert.equal(result.length,1);assert.equal(result[0].url,"https://www.wikidata.org/wiki/Q47506");assert.equal(result[0].teacher,"manual-curation");assert.match(calls[0].sql,/review_status='approved'/);assert.deepEqual(calls[0].args,["mc-01"]);await assert.rejects(agentEvidence(env,"mc-101"));});
test("private context only queries relevant programming evidence; no external calls",async()=>{const {env,calls}=fixture();assert.equal(await ownerLearningContext(env,"Hello",7),"");assert.equal(calls.length,0);const result=await ownerLearningContext(env,"Explain a compiler",7);assert.match(result,/Q47506/);assert.doesNotMatch(result,/Q42/);assert.match(calls[0].sql,/review_status='approved'/);const callsBeforeFormat=calls.length;assert.match(await ownerLearningContext(env,'classify format: {"name":"ember","count":20}',7),/"label":"json"/);assert.equal(calls.length,callsBeforeFormat);});

test("relevant software report is read from the private cached catalog",async()=>{const env={DB:{prepare(sql){return{bind(){return this;},async first(){return null;},async all(){return{results:sql.includes("alien_software_report")?[{value:JSON.stringify({project:"tree-sitter/tree-sitter",source:"https://github.com/tree-sitter/tree-sitter",description:"Incremental parser",license:"MIT"})}]:[]};}}}}};const result=await ownerLearningContext(env,"Which parser should I use?",7);assert.match(result,/ALIEN EYES RELEVANT SOFTWARE REFERENCES/);assert.match(result,/tree-sitter/);});

test("reviewed evidence immediately available without learner-specific writes",async()=>{const {env}=fixture();assert.equal((await sharedReviewedKnowledge(env)).length,1);const r=await reviewedTutorAnswer(env,"What is a compiler?");assert.equal(r.status,"reviewed-source-match");assert.equal(r.externalInference,false);assert.equal(await reviewedTutorAnswer(env,"unrelated topic"),null);});

test("owner coding context uses approved canonical software references only",async()=>{const calls=[];const env={DB:{prepare(sql){return{bind(...args){calls.push({sql,args});return this;},async all(){return {results:sql.includes("chaos_knowledge_tools")?[{tool_id:"github:tree-sitter/tree-sitter",source:"github",title:"tree-sitter/tree-sitter",declared_license:"MIT",query:"parser",source_url:"https://evil.invalid"},{tool_id:"npm:../bad",source:"npm",title:"../bad"},{tool_id:"github:wrong/id",source:"github",title:"other/project"}]:[]};}};}}};const refs=await reviewedSoftwareContext(env,"parser");assert.equal(refs.length,1);assert.equal(refs[0].url,"https://github.com/tree-sitter/tree-sitter");assert.match(calls[0].sql,/review_status='approved'/);assert.deepEqual(calls[0].args,["parser","parser","parser"]);const context=await ownerLearningContext(env,"Explain a parser",7);assert.match(context,/ORDER 66 APPROVED SOFTWARE REFERENCES/);assert.doesNotMatch(context,/evil.invalid/);});

test("coding context recognizes language-specific prompts and isolates a failed archive",async()=>{const env={DB:{prepare(sql){return {bind(){return this;},async first(){throw Error("catalog unavailable");},async all(){if(sql.includes("chaos_knowledge_candidates"))throw Error("archive unavailable");return {results:[{tool_id:"npm:typescript",source:"npm",title:"typescript",query:"typescript",declared_license:"Apache-2.0"}]};}};}}};const result=await ownerLearningContext(env,"TypeScript generics",7);assert.match(result,/ORDER 66 APPROVED SOFTWARE REFERENCES/);assert.match(result,/https:\/\/www\.npmjs\.com\/package\/typescript/);assert.doesNotMatch(result,/archive unavailable/);});

test("AI intelligence requests require owner context and do not consume database operations",async()=>{
 const {env,calls}=fixture();
 for(const q of ["AI news","AI repositories: tokenizer","There's An AI For That: coding","AI papers: tokenizer"])assert.equal(await ownerLearningContext(env,q),"");
 const r=await ownerLearningContext(env,"There's An AI For That: coding",7);assert.match(r,/LORD VADER AI INTELLIGENCE/);assert.match(r,/https:\/\/theresanaiforthat.com\//);
 const repo=await ownerLearningContext(env,"AI repositories: tokenizer",7);assert.match(repo,/intel-tokenizers/);assert.match(repo,/not installed/);
 assert.equal(calls.length,0);
});

test("normal owner scripting asks for verification and skips broad archive scans",async()=>{
 const calls=[];
 const env={DB:{prepare(sql){
  calls.push(sql);return {bind(){return this},async all(){return {results:[]}}};
 }}};
 const prompt="Write a script in Python that reads a quoted CSV file";
 assert.equal(await ownerLearningContext(env,prompt),"");
 assert.equal(calls.length,0);
 const result=await ownerLearningContext(env,prompt,7);
 assert.match(result,/runnable code or a minimal patch/);
 assert.match(result,/quoted delimiters/);
 assert.match(result,/Do not claim code ran/);
 assert.equal(calls.length,2);
 assert.ok(calls.every(sql=>sql.includes("review_status='approved'")));
});

test("a slow optional source does not hold the entire coding prompt",async()=>{
 const {boundedCodingSources}=await import("./chaos-coding-context.mjs");
 let rejectLate;
 const late=new Promise((_,reject)=>{rejectLate=reject;});
 const results=await boundedCodingSources([()=>Promise.resolve(["local"]),()=>late],15);
 assert.deepEqual(results,[["local"],[]]);
 rejectLate(Error("late failure"));
 await new Promise(resolve=>setTimeout(resolve,0));
 assert.deepEqual(results,[["local"],[]]);
});

test("coding recall normalizes punctuation and plural terms without changing the input",async()=>{
 const {codingProfile}=await import("./chaos-coding-context.mjs");
 const r=codingProfile("Explain compilers, parsers, and SQLite.");
 assert.equal(r.text,"Explain compilers, parsers, and SQLite.");
 for(const term of ["compiler","parser","sql"])assert.ok(r.terms.includes(" "+term+" "));
 assert.equal(codingProfile("Tell me about your favorite album"),null);
});

test("oversized source strings are not allowed to inflate coding prompt",async()=>{
 const env={DB:{prepare(sql){return {bind(){return this},async all(){
  return {results:sql.includes("chaos_knowledge_candidates")?
   Array.from({length:5},(_,i)=>({entity_id:"Q"+(i+1),title:"compiler",description:"\u0000".repeat(300),license:"CC0-1.0"})):[]};
 }};}}};
 const result=await ownerLearningContext(env,"Explain compilers",7);
 const encoded=result.split("): ").at(-1);
 assert.ok(encoded.length<=2400);
 assert.ok(JSON.parse(encoded).length<5);
});


test("Miss Chaos can retrieve Lord Vader-private research only through the explicit owner command",async()=>{
 const {env}=fixture();
 assert.equal(await ownerLearningContext(env,"mind of madness: lord vader mafia pentiti witness protection",null),"");
 const result=await ownerLearningContext(env,"mind of madness: lord vader mafia pentiti witness protection",7);
 assert.match(result,/LORD VADER PRIVATE MIND OF MADNESS RESEARCH/);
 assert.match(result,/human-mafia-pentitismo-social-life/);
 assert.match(result,/owner-only/);
 assert.match(result,/not shared with specialist learning and not model training/);
 assert.match(result,/never claim a source was opened, read, verified or corroborated/);
 assert.match(result,/Retrieval is not model training/);
 const legacy=await ownerLearningContext(env,"mind of madness: osiris mafia pentiti witness protection",7);
 assert.match(legacy,/LORD VADER PRIVATE MIND OF MADNESS RESEARCH/);
});

test("owner coding requests automatically receive an evidence-aware knowledge-to-action brief",async()=>{const {env}=fixture();const result=await ownerLearningContext(env,"Explain a compiler and how compiler design works",7);assert.match(result,/KNOWLEDGE-TO-ACTION BRIEF/);assert.match(result,/verified past outcomes/);assert.match(result,/model weights/);});


test("standard Miss Chaos receives bundled public research without database access or private archive material",()=>{
 const result=publicKnowledgeToActionContext("Explain prompt injection, tool authorization and agent reliability");
 assert.match(result,/PUBLIC RESEARCH-TO-ACTION BRIEF/);
 assert.match(result,/prompt injection|tool authorization|agent reliability/i);
 assert.doesNotMatch(result,/LORD VADER PRIVATE|Lord Vader Personal Archive|owner-only archive/i);
 assert.match(result,/zero database reads/);
});

test("Administrator and Inquisitor shared briefs exclude Lord Vader private archive material",async()=>{const {env}=fixture();const result=await sharedKnowledgeToActionContext(env,"Explain compiler design and compiler optimization");assert.match(result,/SHARED PRIVATE-COMPANION KNOWLEDGE-TO-ACTION BRIEF/);assert.doesNotMatch(result,/LORD VADER PRIVATE MIND OF MADNESS/);assert.doesNotMatch(result,/LORD VADER PRIVATE KNOWLEDGE/);});

test("live Miss Chaos chat route enforces server-resolved companion boundaries before context routing",async()=>{
 const {readFileSync}=await import("node:fs");
 const route=readFileSync(new URL("./src/index.js",import.meta.url),"utf8");
 // A client-selected mode is only a request. Unknown modes fail closed.
 assert.match(route,/body\.companion!==undefined&&!\["standard","owner","partner","admin"\]\.includes\(body\.companion\)/);
 // Each elevated mode is tied to the role and fresh database-backed companion scope.
 assert.match(route,/const workspace=await chaosWorkspaceStatus\(env,user,body\.companion\|\|"standard"\)/);
 assert.match(route,/if\(!workspace\.ok\)return json\(\{error:workspace\.error,migration_required:workspace\.migration_required===true\},workspace\.status,origin\)/);
 assert.match(route,/const companionMode=workspace\.mode,workspaceScoped=workspace\.scope_filter/);
 // Only Lord Vader gets owner context; Inquisitor and Admin receive the shared evidence brief.
 assert.match(route,/if\(companionMode==="owner"\)\{try\{utilityContext\+=await ownerLearningContext\(env,message,user\.id\)/);
 assert.match(route,/else if\(companionMode==="admin"\|\|companionMode==="partner"\)\{try\{utilityContext\+=await sharedKnowledgeToActionContext\(env,message\)/);
 assert.match(route,/else if\(companionMode==="standard"\)\{try\{utilityContext\+=publicKnowledgeToActionContext\(message\)/);
 // Prompt-level restrictions are explicit as well as tool/backend permissions.
 assert.match(route,/PRIVATE ADMINISTRATOR COMPANION:[\s\S]*?You do NOT have access to Between the Flames, Inquisitor's private workspace/);
 assert.match(route,/PRIVATE PARTNER COMPANION:[\s\S]*?The Inquisitor is not Lord Vader and does not hold GOD mode/);
 assert.match(route,/PRIVATE OWNER COMPANION:[\s\S]*?Never reveal Samantha's private account conversations/);
});
