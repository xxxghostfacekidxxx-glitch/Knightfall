import test from "node:test";import assert from "node:assert/strict";import {assignments,RESEARCH_FLEET,SPECIALIST_TOPIC_START_SLOT,normalizeCandidates,discover,toolCandidates,discoverTools,searchReviewedKnowledge,collectAssignment,failureCode,sharePeerEvidence,runKnowledgeResearch} from "./chaos-knowledge-fleet.mjs";
import {codingKnowledge} from "./order100-coding-practice.mjs";
test("transport failures retain safe allowlisted diagnostics",()=>{
 assert.equal(failureCode(Object.assign(new TypeError("fetch failed"),{cause:{code:"ECONNRESET"}})),"econnreset");
 assert.equal(failureCode(Object.assign(new TypeError("fetch failed"),{cause:{code:"UND_ERR_CONNECT_TIMEOUT"}})),"und_err_connect_timeout");
 assert.equal(failureCode(Object.assign(new Error("upstream unavailable"),{sourceStatus:503})),"http_503");
 assert.equal(failureCode(Object.assign(new Error("aborted"),{name:"AbortError"})),"timeout");
 assert.equal(failureCode(new TypeError("fetch failed")),"type_error_fetch_failed");
 assert.equal(failureCode(new TypeError("Failed to parse URL from https://api.github.com/search?q=x&token=SECRET")),"type_error_failed_to_parse_url_from_url");
 assert.equal(failureCode(new Error("unexpected")), "request_or_storage_error");
});
test("Wikidata source ids validated",()=>{assert.deepEqual(normalizeCandidates({search:[{id:"Q42",label:"Topic",description:"Public metadata",url:"https://evil.invalid"},{id:"bad",label:"bad",description:"bad"}]}),[{id:"Q42",title:"Topic",description:"Public metadata",url:"https://www.wikidata.org/wiki/Q42",license:"CC0-1.0"}]);assert.throws(()=>normalizeCandidates({error:{code:"maxlag"}}));});
test("malformed/null source rows are skipped without crashing the entire research assignment",()=>{assert.deepEqual(normalizeCandidates({search:[{id:"Q42",label:"Topic",description:"Public metadata"},null,7,{}]}),[{id:"Q42",title:"Topic",description:"Public metadata",url:"https://www.wikidata.org/wiki/Q42",license:"CC0-1.0"}]);assert.deepEqual(toolCandidates("github",{items:[null,7,{full_name:"owner/project",private:false,license:{spdx_id:"MIT"}}]}).map(x=>x.id),["github:owner/project"]);assert.deepEqual(toolCandidates("npm",{objects:[null,{package:null},{package:{name:"safe-package",version:"1.0.0"}}]}).map(x=>x.id),["npm:safe-package"]);});

test("tools are metadata only with canonical source URLs and explicit unknown licenses",()=>{const a=toolCandidates("github",{items:[{full_name:"owner/project",private:false,license:{spdx_id:"MIT"},html_url:"https://evil.invalid"},{full_name:"owner/private",private:true},{full_name:"../evil",private:false}]});assert.equal(a.length,1);assert.equal(a[0].url,"https://github.com/owner/project");assert.equal(a[0].license,"MIT");assert.equal(toolCandidates("gitlab",[{id:3,visibility:"public",path_with_namespace:"group/tool"}])[0].license,"unknown");assert.equal(toolCandidates("npm",{objects:[{package:{name:"@scope/tool",version:"1.0.0"}}]})[0].source,"npm");});
test("fixed source hosts, bounded payload and unknown providers rejected",async()=>{for(const [source,host,payload] of [["github","api.github.com",{items:[]}],["gitlab","gitlab.com",[]],["npm","registry.npmjs.org",{objects:[]}]])await discoverTools(source,"test",async(url,opts)=>{assert.equal(new URL(url).hostname,host);assert.equal(opts.redirect,"manual");return new Response(JSON.stringify(payload));});await assert.rejects(discoverTools("https://evil.invalid","test"),/unknown source/);await assert.rejects(discover("test",async()=>new Response("x".repeat(32001))),/too large/);});

test("reviewed retrieval is parameterized, approved-only and source-bound",async()=>{let sql,params;const env={DB:{prepare(s){sql=s;return{bind(...p){params=p;return this;},async all(){return{results:[{entity_id:"Q1",title:"Universe",description:"totality"},{entity_id:"bad",title:"bad"}]};}};}}};const r=await searchReviewedKnowledge(env,"universe");assert.match(sql,/review_status='approved'/);assert.deepEqual(params,["%universe%","%universe%","universe"]);assert.equal(r.results.length,1);assert.equal(r.results[0].url,"https://www.wikidata.org/wiki/Q1");assert.equal((await searchReviewedKnowledge(env,"a%b")).results.length,0);});

test("source failure codes are bounded and do not leak response contents",()=>{assert.equal(failureCode({sourceStatus:503}),"http_503");assert.equal(failureCode(new Error("secret")),"request_or_storage_error");});
test("temporary knowledge outage may use separate public software catalog; denials never retry",async()=>{let calls=0;const a={source:"wikidata",query:"compiler"};const d=await collectAssignment(a,async url=>{calls++;if(new URL(url).hostname==="www.wikidata.org")return new Response("",{status:503});return new Response(JSON.stringify({objects:[{package:{name:"compiler",version:"1.0.0",license:"MIT"}}]}));});assert.equal(d.source,"npm");assert.equal(d.primaryFailure,"http_503");assert.equal(d.records.length,1);assert.equal(calls,3);calls=0;const blocked=await collectAssignment(a,async()=>{calls++;return new Response("",{status:429});});assert.equal(calls,1);assert.equal(blocked.error,"http_429");});

test("peer exchange continues when discovery archive is full",async()=>{let lessons=0;const env={DB:{prepare(sql){return{bind(){return this;},async first(){if(sql.includes("JOIN eye_chaos_controls"))return{enabled:1,paused:0};if(sql.includes("chaos_knowledge_counts"))return{candidates:25000,tools:25000};if(sql.includes("SELECT c.entity_id"))return{entity_id:"Q42",agent_key:"mc-66"};throw Error(sql);},async run(){if(!sql.includes("INSERT OR IGNORE INTO chaos_knowledge_lessons"))throw Error(sql);lessons+=2;return{meta:{changes:2}};}};}}};const result=await runKnowledgeResearch(env,0,{fetcher:async()=>{throw Error("network should not run");}});assert.equal(result.peerLessons,10);assert.equal(lessons,10);assert.equal(result.completed,0);});

test("portable timeout signal and bounded network failure diagnostics",async()=>{await discover("compiler",async(url,opts)=>{assert.ok(opts.signal instanceof AbortSignal);assert.equal(opts.signal.aborted,false);assert.equal(opts.redirect,"manual");return new Response(JSON.stringify({search:[]}));});assert.equal(failureCode(new TypeError("private detail")),"type_error_private_detail");
 assert.doesNotMatch(failureCode(new TypeError("Failed to parse URL from https://api.github.com/search?q=x&token=SECRET")),/secret|github|token/i);});
test("research follows only HTTPS redirects to trusted source hosts",async()=>{
 const seen=[];
 const result=await discover("compiler",async(url,opts)=>{
  seen.push({url,redirect:opts.redirect});
  if(seen.length===1)return new Response(null,{status:302,headers:{location:"https://www.wikidata.org/w/api.php?redirected=1"}});
  return new Response(JSON.stringify({search:[]}));
 });
 assert.deepEqual(result,[]);
 assert.equal(seen.length,2);
 assert.equal(seen[0].redirect,"manual");
 assert.equal(seen[1].url,"https://www.wikidata.org/w/api.php?redirected=1");
});
test("research rejects redirects outside the trusted HTTPS host allowlist",async()=>{
 await assert.rejects(discover("compiler",async()=>new Response(null,{status:302,headers:{location:"https://evil.example/redirect"}})),/source redirect host denied/);
});


test("background research runs once per eight hours, not every five-minute scheduler tick",async()=>{
 const {isResearchWindow,RESEARCH_INTERVAL_SLOTS}=await import("./chaos-knowledge-fleet.mjs");
 assert.equal(RESEARCH_INTERVAL_SLOTS,96);
 assert.equal(isResearchWindow(0),true);
 assert.equal(isResearchWindow(11*300000),false);
 assert.equal(isResearchWindow(12*300000),true);
 assert.equal(isResearchWindow(13*300000),false);
 assert.equal(isResearchWindow(-1),false);
 assert.equal(isResearchWindow(Number.NaN),false);
});
test("100 distinct specialists rotate every 100 minutes with five assignments per slot",()=>{const slots=Array.from({length:20},(_,i)=>assignments(i*300000)).flat();assert.equal(RESEARCH_FLEET.length,100);assert.equal(new Set(slots.map(x=>x.key)).size,100);assert.equal(new Set(slots.map(x=>x.query)).size,100);assert.equal(new Set(slots.map(x=>x.division)).size,6);assert.ok(slots.some(x=>x.key==="mc-100"));assert.ok(Array.from({length:20},(_,i)=>assignments(i*300000)).every(a=>a.length===5));});
test("new research missions follow each specialist's declared expertise while preserving legacy replay queries",()=>{
 const legacy=assignments(5987851*300000).find(a=>a.key==="mc-56");
 assert.equal(legacy.query,"ancient history");
 const firstSlot=Array.from({length:20},(_,i)=>SPECIALIST_TOPIC_START_SLOT+i).find(slot=>assignments(slot*300000).some(a=>a.key==="mc-56"));
 assert.ok(firstSlot>=SPECIALIST_TOPIC_START_SLOT);
 const first=assignments(firstSlot*300000).find(a=>a.key==="mc-56");
 const second=assignments((firstSlot+20)*300000).find(a=>a.key==="mc-56");
 assert.equal(first.query,"source criticism");
 assert.equal(second.query,"fact checking");
 assert.equal(first.division,"verification");
 assert.equal(first.source,"wikidata");
});
test("four rotations use fixed public providers and alternate queries",()=>{assert.deepEqual(new Set(Array.from({length:80},(_,i)=>assignments(i*300000)).flat().map(x=>x.source)),new Set(["wikidata","github","gitlab","npm"]));assert.notEqual(assignments(0)[0].query,assignments(80*300000)[0].query);});

 test("every coding specialist rotates through each public source",()=>{const byAgent=new Map();for(let i=0;i<80;i++)for(const a of assignments(i*300000)){if(!byAgent.has(a.key))byAgent.set(a.key,new Set());byAgent.get(a.key).add(a.source);}assert.equal(byAgent.size,100);for(const sources of byAgent.values())assert.deepEqual(sources,new Set(["wikidata","github","gitlab","npm"]));});

test("peer lesson transfer is bounded, approved-only and atomically pause-guarded",async()=>{let calls=0;const env={DB:{prepare(sql){calls++;assert.match(sql,/INSERT OR IGNORE INTO chaos_knowledge_lessons/);assert.match(sql,/c.review_status='approved'/);assert.match(sql,/e.paused=0/);return {bind(...params){assert.deepEqual(params,["mc-01","now","mc-01","mc-01","archive",2]);return this;},async run(){return {meta:{changes:2}};}}}}};assert.equal(await sharePeerEvidence(env,{key:"mc-01",division:"archive"},"now"),2);assert.equal(calls,1);});

test("Wikidata structured errors distinguish overload, rate limits and malformed replies",async()=>{for(const [payload,expected] of [[{error:{code:"maxlag",info:"private text"}},"http_503"],[{error:{code:"ratelimited"}},"http_429"],[{unexpected:true},"invalid_source"]]){let calls=0;const r=await collectAssignment({source:"wikidata",query:"history",allowToolFallback:false},async()=>{calls++;return new Response(JSON.stringify(payload));});assert.equal(r.error,expected);assert.equal(calls,1);assert.deepEqual(r.records,[]);}let calls=0;const blocked=await collectAssignment({source:"wikidata",query:"compiler"},async()=>{calls++;return new Response(JSON.stringify({error:{code:"ratelimited"}}));});assert.equal(blocked.error,"http_429");assert.equal(calls,1);});

import {broadcastKnowledge,sharedKnowledgeCoverage,specialistKnowledge} from "./order150-shared-knowledge.mjs";
test("archive broadcast is capped and uses a bounded recent approved window",async()=>{let batch;const env={DB:{prepare(sql){return{sql,bind(...args){this.args=args;return this;}}},async batch(stmts){batch=stmts;return stmts.map(()=>({meta:{changes:2}}));}}};const a=[{key:"mc-01",division:"archive"},{key:"mc-02",division:"science"}];assert.equal((await broadcastKnowledge(env,a,"now")).added,4);assert.equal(batch.length,2);assert.ok(batch.every(x=>x.sql.includes("c.review_status='approved'")&&x.sql.includes("e.paused=0")&&x.sql.includes("LIMIT 32")&&x.sql.includes("c.reviewed_at DESC")&&x.args.at(-1)===2));await assert.rejects(broadcastKnowledge(env,[a[0],a[0]]));await assert.rejects(broadcastKnowledge(env,Array.from({length:11},(_,i)=>({key:"mc-"+String(i+1).padStart(2,"0"),division:"x"}))));});
test("shared reference coverage includes missing learners and excludes invalid identities",async()=>{const env={DB:{prepare(){return{async first(){return{approved:220}},async all(){return{results:[{learner_key:"mc-01",n:7},{learner_key:"mc-02",n:9},{learner_key:"unknown",n:100}]}}}}}};const r=await sharedKnowledgeCoverage(env);assert.equal(r.learners,2);assert.equal(r.links,16);assert.equal(r.min,0);assert.equal(r.max,9);});
test("specialist memory retrieval is approved-only and canonical",async()=>{const env={DB:{prepare(sql){assert.match(sql,/c.review_status='approved'/);assert.match(sql,/LIMIT 8/);return{bind(key){assert.equal(key,"mc-01");return this;},async all(){return{results:[{entity_id:"Q42",title:"Compiler",description:"A reference"},{entity_id:"bad"}]}}}}}};const r=await specialistKnowledge(env,"mc-01");assert.equal(r.length,1);assert.equal(r[0].url,"https://www.wikidata.org/wiki/Q42");await assert.rejects(specialistKnowledge(env,"bad"));});


test("stale research leases are reclaimed atomically while fresh workers remain protected",async()=>{const {claimResearchAssignment,RESEARCH_LEASE_TIMEOUT_MS}=await import("./chaos-knowledge-fleet.mjs");let startedAt="2026-12-04T03:35:49.000Z",updates=0;const env={DB:{prepare(sql){return{bind(...args){this.args=args;return this;},async run(){if(sql.startsWith("INSERT OR IGNORE"))return{meta:{changes:0}};if(sql.startsWith("UPDATE chaos_knowledge_runs")){updates++;assert.match(sql,/status=\x27running\x27 AND started_at=\?/);assert.equal(this.args[3],startedAt);startedAt=this.args[0];return{meta:{changes:1}};}throw Error(sql);},async first(){return{status:"running",started_at:startedAt};}};}}};const a={hour:1,key:"mc-01",division:"archive",query:"history"};const now="2026-12-05T03:00:00.000Z";const result=await claimResearchAssignment(env,a,now,{retryFailed:true});assert.equal(result.meta.changes,1);assert.equal(updates,1);assert.equal(Date.parse(now)-Date.parse("2026-12-04T03:35:49.000Z")>RESEARCH_LEASE_TIMEOUT_MS,true);startedAt="2026-12-05T02:55:00.000Z";const fresh=await claimResearchAssignment(env,a,"2026-12-05T03:00:00.000Z",{retryFailed:true});assert.equal(fresh.meta.changes,0);assert.equal(updates,1);});


test("research retries one transient network or 5xx failure but never retries denials",async()=>{let calls=0;const result=await discover("compiler",async()=>{calls++;if(calls===1)throw new TypeError("transient transport failure");return new Response(JSON.stringify({search:[]}));});assert.deepEqual(result,[]);assert.equal(calls,2);for(const status of [502,503,504]){calls=0;const recovered=await discover("compiler",async()=>{calls++;return calls===1?new Response("",{status}):new Response(JSON.stringify({search:[]}));});assert.deepEqual(recovered,[]);assert.equal(calls,2);}calls=0;await assert.rejects(discover("compiler",async()=>{calls++;return new Response("",{status:429});}));assert.equal(calls,1);});
test("coding knowledge reads a bounded recent sample per learner instead of ranking the full history",async()=>{
 let historySql="";
 const env={DB:{prepare(sql){return{bind(){return this;},async all(){if(sql.includes("history_json")){historySql=sql;return{results:[{agent_key:"mc-01",history_json:"[]"}]};}return{results:[]};},async first(){return{exchanges:0,teachers:0};}};}}};
 const result=await codingKnowledge(env);
 assert.match(historySql,/SELECT p\.agent_key/);
 assert.match(historySql,/LIMIT 10/);
 assert.match(historySql,/WHERE p\.course=\?/);
 assert.doesNotMatch(historySql,/ROW_NUMBER\(\) OVER/);
 assert.equal(result.verifiedExchanges,0);
});

test("coding knowledge aggregates coalesce concurrent reads and cache for five minutes",async()=>{
 let reads=0;
 const db={prepare(){reads++;return{bind(){return this;},async all(){return{results:[]};},async first(){return{exchanges:0,teachers:0};}}}};
 const env={DB:db};
 const [first,second]=await Promise.all([codingKnowledge(env),codingKnowledge(env)]);
 assert.equal(first,second);
 const after=reads;
 await codingKnowledge(env);
 assert.equal(reads,after);
});
