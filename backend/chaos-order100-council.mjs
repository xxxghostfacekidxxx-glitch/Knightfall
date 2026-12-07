import {nativeReasoningReply} from "./chaos-native-reasoning.mjs";
import {specialistKnowledge} from "./src/order150-shared-knowledge.mjs";
import {foundationFor,searchFoundation,foundationStatus} from "./src/order150-foundation.mjs";
import {supportStatus} from "./src/order150-support.mjs";
import {activeLearningPrior,learningCheckpointStatus} from "./src/order100-learning-checkpoint.mjs";
import {synthesizeControl,benchmark as controlBenchmark} from "./chaos-core-control-synthesis.mjs";
import {synthesizeText,benchmark as textBenchmark} from "./chaos-core-text-synthesis.mjs";
import {synthesizeScalar,peerBenchmark} from "./chaos-core-scalar-synthesis.mjs";
import {coreEvidence} from "./chaos-core-evidence.mjs";
import {recallAnswer} from "./chaos-core-recall.mjs";
import {tableCoverage} from "./chaos-forge-table-course.mjs";
import {controlSourceCoverage} from "./chaos-forge-control-source-course.mjs";
import {javascriptCoverage} from "./chaos-forge-javascript-course.mjs";
import {dataCoverage,findDataLessons} from "./chaos-forge-data-course.mjs";
import {logicCoverage} from "./chaos-forge-logic-course.mjs";
import {forgeCommand} from "./chaos-independent-forge.mjs";
import {parseProgram,emitProgram,synthesize,emptyPrior} from "./order100-code-synthesis.mjs";
import {codingKnowledge} from "./src/order100-coding-practice.mjs";
import {localModelReply,chaosModelCatalog,CHAOS_MODEL_CANDIDATE} from "./miss-chaos-local-model.mjs";
// Shared original curriculum and evidence-based specialist assessment. No model API or privileged actions.
import {curriculum} from "../training/miss-chaos-context-corpus.mjs";
import {sharedScienceReferences} from "./src/mind-of-madness.mjs";
import {RESEARCH_FLEET,assignments,RESEARCH_SLOT_MS,RESEARCH_BATCH_SIZE} from "./src/chaos-knowledge-fleet.mjs";
import {originalTutor} from "./miss-chaos-original-tutor.mjs";
import {traceExpression,decodeData} from "../public/order66-code-lab.mjs";
import {order66Format} from "./chaos-order66-format.mjs";
const topics=["Language","Mathematics","Engineering","Neural","Verification","Creative"];
const keyPattern=/^mc-(?:0[1-9]|[1-9][0-9]|100)$/;
const roster=RESEARCH_FLEET.map((a,i)=>({...a,index:i,mission:assignments(Math.floor(i/RESEARCH_BATCH_SIZE)*RESEARCH_SLOT_MS)[i%RESEARCH_BATCH_SIZE].query}));
const words=s=>new Set((String(s||"").toLowerCase().match(/[a-z0-9]{3,}/g)||[]).filter(w=>!["the","and","for","with","from","this","that","what","how","should","would","could","use"].includes(w)));
const overlap=(a,b)=>{let count=0;for(const x of a)if(b.has(x))count++;return count;};
const missionWords=new Map(roster.map(a=>[a.key,words(a.mission)]));
const lessons=curriculum.flatMap((group,d)=>group.map((text,i)=>({id:"curriculum-"+(d+1)+"-"+(i+1),topic:topics[d],text,teacher:roster[(d*20+i)%roster.length].key})));
export function peerCurriculum(key,livePapers=[]){
 const index=roster.findIndex(a=>a.key===key);if(index<0)throw Error("Unknown specialist");
 // Six assigned cross-topic references plus three source-backed AI research studies.
 const received=curriculum.map((group,d)=>{let pos=(index*7+d*3)%group.length;let row=lessons[d*20+pos];if(row.teacher===key)row=lessons[d*20+(pos+1)%group.length];return row;});
 const aiStudies=sharedScienceReferences.filter(r=>r.category==="Artificial Intelligence Research");
 const research=Array.from({length:Math.min(3,aiStudies.length)},(_,offset)=>{
  const item=aiStudies[(index*3+offset)%aiStudies.length];
  return {id:item.id,title:item.title,source:item.source,url:item.url,type:item.type,summary:item.description,tags:item.tags,role:"reference-only",freshness:"curated"};
 });
 // Fresh arXiv citations are retrieval references only, not papers the specialist has read or lessons it has verified.
 const fresh=Array.isArray(livePapers)?livePapers.slice(0,3).flatMap(item=>{
  if(!item||typeof item.id!=="string"||!/^intel-arxiv-\\d{4}\\.\\d{4,5}$/.test(item.id)||typeof item.url!=="string"||!item.url.startsWith("https://arxiv.org/abs/"))return [];
  if(research.some(x=>x.id===item.id))return [];
  return [{id:item.id,title:String(item.title||"").slice(0,240),source:"arXiv cs.CL",url:item.url,type:"Preprint feed entry",summary:"Citation metadata only. Read and evaluate the paper before reuse; preprints are not necessarily peer-reviewed.",tags:["continual-learning","agent-research"],role:"reference-only",freshness:"live-metadata",publicationDate:item.publicationDate??null,retrievedAt:item.retrievedAt??null}];
 }):[];
 const combined=[...research,...fresh];
 return {agent:key,mission:roster[index].mission,teaches:lessons.filter(x=>x.teacher===key),receives:received,sharedLessonCount:lessons.length,foundation:foundationFor(key),research:combined,researchCount:combined.length,curatedResearchCount:research.length,liveResearchCount:fresh.length,researchMethod:"three curated source-backed references plus up to three persisted arXiv citation records; retrieval context only, not autonomous reading, verified lessons or neural weight updates",kind:"authored-curriculum-routing",externalInference:false};
}
const permitted=new Set(["MIT","Apache-2.0","BSD-2-Clause","BSD-3-Clause","ISC","0BSD","MPL-2.0","CC0-1.0","Unlicense"]);
export function assessTool(tool,goal){
 if(!tool||typeof goal!=="string"||goal.length>300||!goal.trim())throw Error("A tool and research goal are required");
 const title=String(tool.title||"").slice(0,200),source=String(tool.source||""),id=String(tool.tool_id||""),license=String(tool.declared_license||"unknown").slice(0,100),version=String(tool.version_hint||"").slice(0,100);
 const safePath=title.split("/").every(x=>x!=="."&&x!=="..");
 const identity=safePath&&(source==="github"&&/^[-\w.]+\/[-\w.]+$/.test(title)&&id==="github:"+title||source==="gitlab"&&/^[-\w.]+(?:\/[-\w.]+)+$/.test(title)&&/^gitlab:[1-9][0-9]*$/.test(id)||source==="npm"&&/^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+$/.test(title)&&id==="npm:"+title);
 const sourceUrl=identity?(source==="github"?"https://github.com/":source==="gitlab"?"https://gitlab.com/":"https://www.npmjs.com/package/")+title:null;
 const evidence={identity:!!identity,licenseDeclared:permitted.has(license),versionReported:!!version&&version!=="unknown",relevance:overlap(words(goal),words(title+" "+tool.query)),reviewed:tool.review_status==="approved"};
 const combinedWords=words(goal+" "+title+" "+tool.query);
 const ranked=roster.map(a=>({key:a.key,name:a.name,mission:a.mission,score:overlap(missionWords.get(a.key),combinedWords),division:a.division})).sort((a,b)=>b.score-a.score||a.key.localeCompare(b.key));
 const verdict=!identity||tool.review_status==="rejected"?"reject-reference":!evidence.licenseDeclared||!evidence.versionReported?"needs-evidence":evidence.relevance===0?"insufficient-relevance":evidence.reviewed?"candidate-for-isolated-evaluation":"candidate-for-owner-review";
 // One assessment per discipline: rule outputs are not independent corroborating sources.
 const perspectives=[["provenance",evidence.identity,"Canonical identity only; publisher metadata is not independent verification."],["license",evidence.licenseDeclared,"Declared license only; inspect the exact license file and dependencies."],["version",evidence.versionReported,"Reported version is not an immutable source pin."],["relevance",evidence.relevance>0,"Lexical relevance, not compatibility or correctness."],["review",evidence.reviewed,"Human review of the reference, not authorization to run it."],["validation",false,"No isolated build or test has been recorded."]];
 const used=new Set();const reviews=perspectives.map(([criterion,passed,note],i)=>{const a=ranked.find(x=>!used.has(x.key)&&x.division===ranked[i]?.division)||ranked.find(x=>!used.has(x.key));used.add(a.key);return {agent:a.key,criterion,passed,note};});
 return {tool:id,title,sourceUrl,license,version,verdict,evidence,reviews,relevantSpecialists:ranked.filter(x=>x.score>0).slice(0,8),method:"local deterministic assessment; no automatic approval, installation or execution",externalInference:false};
}
export async function councilResearch(env,goal){
 if(typeof goal!=="string"||!goal.trim()||goal.length>300)throw Error("Research goal up to 300 characters required");
 const rows=(await env.DB.prepare("SELECT tool_id,source,title,declared_license,version_hint,query,review_status FROM chaos_knowledge_tools WHERE review_status<>'rejected' ORDER BY retrieved_at DESC LIMIT 200").all()).results||[];
 const matches=rows.map(x=>assessTool(x,goal)).filter(x=>x.evidence.relevance>0&&x.sourceUrl).sort((a,b)=>Number(b.evidence.reviewed)-Number(a.evidence.reviewed)||b.evidence.relevance-a.evidence.relevance||a.tool.localeCompare(b.tool)).slice(0,5);
 return {goal,assessed:rows.length,results:matches,roster:roster.length,externalInference:false,notice:"Shared catalog metadata; assessments are advisory and not evidence of code execution."};
}
export async function independentAnswer(env,question,owner=null){
 if(typeof question!=="string"||!question.trim()||question.length>3000)throw Error("Question up to 3000 characters required");
 const text=question.trim(),reply=(answer,method,extra={})=>({answer,method,externalInference:false,...extra});
 const computed=nativeReasoningReply(text);if(computed)return computed;
 if(owner!==null){try{const forged=await forgeCommand(env,owner,text);if(forged)return forged;}catch(error){return reply("Forge: "+String(error.message||"Request failed.").slice(0,240),"independent-forge-error");}}
 const fence=String.fromCharCode(96).repeat(3);
 const controlScript=text.match(/^synthesize control\s*:\s*([\s\S]+)$/i);
 if(controlScript){try{const r=synthesizeControl(JSON.parse(controlScript[1]));return reply((r.source?fence+r.language+"\n"+r.source+fence+"\n":"No matching control program.\n")+"Status: "+r.status+". "+r.notice,"chaos-core-control-synthesis",{evidence:r});}catch(error){return reply("Control input invalid: "+String(error.message).slice(0,180),"chaos-core-control-synthesis");}}
 if(/^control training status$/i.test(text)){const {reports,...r}=controlBenchmark();return reply("Simulated control benchmark: "+r.passed+"/"+r.cases+" oracle cases passed; "+r.verified+"/100 learners. Not live agent activity.","chaos-core-control-benchmark",{evidence:r});}
 const textScript=text.match(/^synthesize text\s*:\s*([\s\S]+)$/i);
 if(textScript){try{const r=synthesizeText(JSON.parse(textScript[1]));return reply((r.source?fence+r.language+"\n"+r.source+fence+"\n":"No matching text pipeline.\n")+"Status: "+r.status+". "+r.notice+(r.counterexample?"\nDisambiguating input: "+JSON.stringify(r.counterexample):""),"chaos-core-text-synthesis",{evidence:r});}catch(error){return reply("Text input invalid: "+String(error.message).slice(0,180),"chaos-core-text-synthesis");}}
 if(/^text training status$/i.test(text)){const {receipts,...r}=textBenchmark(0);return reply("Simulated text peer benchmark: "+r.verified+"/100 learners; "+r.passed+"/"+r.cases+" oracle cases passed. Not live agent activity.","chaos-core-text-benchmark",{evidence:r});}
 const scalar=text.match(/^synthesize scalar\s*:\s*([\s\S]+)$/i);
 if(scalar){try{const r=synthesizeScalar(JSON.parse(scalar[1]));return reply((r.source?fence+r.language+"\n"+r.source+fence+"\n":"No matching scalar script.\n")+"Status: "+r.status+". "+r.notice+(r.counterexample?"\nDisambiguating input: "+JSON.stringify(r.counterexample):""),"chaos-core-scalar-synthesis",{evidence:r});}catch(error){return reply("Scalar input invalid: "+String(error.message).slice(0,180),"chaos-core-scalar-synthesis");}}
 if(/^scalar training status$/i.test(text)){const {reports,...r}=peerBenchmark(0);return reply("Simulated scalar peer benchmark: "+r.verified+"/100 learners; "+r.passed+"/"+r.cases+" oracle cases passed. "+r.ambiguous+" ambiguous candidate sets. Not live agent activity.","chaos-core-scalar-benchmark",{evidence:r});}
 const recallRequest=text.match(/^ask chaos core\s*:\s*([\s\S]{1,300})$/i);
 if(recallRequest){const r=recallAnswer(recallRequest[1]);if(r.answer)return reply(r.answer,"chaos-core-recall",{evidence:r.evidence,model:r.model,neuralAccepted:r.neuralAccepted??false,retrievalMethod:r.method});const composed=coreEvidence(recallRequest[1]);return reply(composed.answer||"No verified concept match in the local recall catalog.",composed.answer?"chaos-core-evidence":"chaos-core-recall",{evidence:composed.evidence,retrievalMethod:composed.method??"abstained"});}
 const dataLessons=text.match(/^data lessons\s*:\s*(.{1,180})$/i);
 if(dataLessons){try{const r=await findDataLessons(env,dataLessons[1]);return reply(r.matches.length?JSON.stringify(r.matches,null,2)+"\n"+r.notice:"No matching verified data lessons.","order100-data-lesson-retrieval",{evidence:r});}catch(error){return reply(String(error.message).slice(0,180),"order100-data-lesson-retrieval");}}
 if(/^table status$/i.test(text)){const r=await tableCoverage(env);return reply("Record-table learners: "+r.learners+"/100. Teachers: "+r.teachers+". Verified exchanges: "+r.exchanges+". Passed cases: "+r.passed+".","order100-record-table-course",{evidence:r});}
 if(/^control source status$/i.test(text)){const r=await controlSourceCoverage(env);return reply("Cross-language learners: "+r.learners+"/100. Teachers: "+r.teachers+". Verified exchanges: "+r.exchanges+". Passed cases: "+r.passed+".","order100-control-source-course",{evidence:r});}
 if(/^javascript status$/i.test(text)){const r=await javascriptCoverage(env);return reply("JavaScript learners: "+r.learners+"/100. Teachers: "+r.teachers+". Verified exchanges: "+r.exchanges+". Passed cases: "+r.passed+".","order100-javascript-course",{evidence:r});}
 if(/^data status$/i.test(text)){const r=await dataCoverage(env);return reply("Typed data learners: "+r.learners+"/100. Teachers: "+r.teachers+". Verified exchanges: "+r.exchanges+". Passed cases: "+r.passed+".","order100-data-course",{evidence:r});}
 if(/^logic status$/i.test(text)){const r=await logicCoverage(env);return reply("Structured coding learners: "+r.learners+"/100. Teachers: "+r.teachers+". Verified exchanges: "+r.exchanges+". Passed oracle cases: "+r.passed+".","order100-logic-course",{evidence:r});}
 if(/^(?:collective priorities|arcade fleet status)$/i.test(text)&&owner!==null){const s=await supportStatus(env).catch(()=>null);if(!s)return reply("Collective evidence unavailable.","collective-local-planner");if(/^arcade/i.test(text)){const a=s.arcade,r=a?.report;return reply(r?"Arcade fleet: 10 browser jobs; local "+r.targets.local.coveredRoutes+"/"+r.catalogRoutes+", live "+r.targets.live.coveredRoutes+"/"+r.catalogRoutes+". "+(a.stale?"Evidence is stale. ":"")+"Run "+r.sourceRunId+".":"Arcade evidence unavailable.","collective-arcade-evidence",{evidence:a});}return reply(s.tasks.length?s.tasks.map(t=>t.priority+" · "+t.division+": "+t.title+" — "+t.action).join("\n"):"No current proposals or awaiting support evidence.","collective-local-planner",{evidence:s.tasks});}
 const specialist=text.match(/^specialist knowledge\s*:\s*(mc-(?:0[1-9]|[1-9][0-9]|100))$/i);
 if(specialist&&owner!==null){const key=specialist[1].toLowerCase(),refs=await specialistKnowledge(env,key),curriculum=peerCurriculum(key);return reply(refs.length?refs.map(r=>r.id+" | "+r.title+": "+r.description).join("\n"):"No shared archive references recorded yet.","order150-specialist-knowledge",{evidence:refs,foundation:foundationFor(key),research:curriculum.research,researchMethod:curriculum.researchMethod});}
 const shared=text.match(/^shared knowledge\s*:\s*([\s\S]+)$/i);
 if(shared&&owner!==null){const matches=searchFoundation(shared[1]),status=await foundationStatus(env).catch(()=>null);return reply(matches.length?matches.map(l=>l.id+" | "+l.topic+": "+l.body).join("\n"):"No matching foundation lesson.","order150-shared-foundation",{evidence:matches,status});}
 if(/^learning status$/i.test(text)&&owner!==null){const s=await learningCheckpointStatus(env).catch(()=>null);return reply(s?"Active coding checkpoint: "+s.active.solved+"/"+s.active.tasks+" held-out tasks; "+s.active.passed+"/"+s.active.cases+" validation cases; "+s.activeSamples+" verified training samples. Generation "+s.generation+". "+(s.transfer?"Transfer: "+s.transfer.passed+"/"+s.transfer.cases+" cases. ":"Transfer evaluation pending. ")+"Last evaluation: "+s.decision+".":"No validated coding checkpoint has been recorded yet.","order100-learning-checkpoint",{evidence:s});}
 if(/^coding status$/i.test(text)){const knowledge=await codingKnowledge(env);return reply("Verified coding learners: "+knowledge.verifiedLearners+"/100. Distinct teachers: "+knowledge.distinctTeachers+". Verified peer exchanges: "+knowledge.verifiedExchanges+". Distinct learner programs: "+knowledge.distinctLearnerPrograms+". Learned program samples: "+knowledge.prior.samples+".","order100-coding-knowledge",{evidence:knowledge});}
 const code=text.match(/^code\s*:\s*(.{1,180})$/i);
 if(code){try{const p=parseProgram(code[1]);return reply(fence+"javascript\n"+emitProgram(p)+fence+"\nGenerated by the independent typed program compiler. No generated source was executed or deployed.","independent-code-compiler",{program:p});}catch(error){return reply(error.message,"independent-code-compiler");}}
 const synthesis=text.match(/^synthesize\s*:\s*([\s\S]+)$/i);
 if(synthesis){try{const input=JSON.parse(synthesis[1]);const k=await activeLearningPrior(env).catch(()=>({prior:emptyPrior(),verifiedLearners:0,distinctTeachers:0,checkpointSlot:null}));const r=synthesize(input.examples,{maxSteps:input.maxSteps??3,budget:Math.min(512,input.budget??512),prior:k.prior});const details="Checked "+r.checked+" of "+r.total+" candidates; "+r.matchingPrograms+" matched. Validated checkpoint samples: "+k.prior.samples+". "+r.note;const counter=r.counterexample?"\nAmbiguity probe: "+JSON.stringify(r.counterexample):"";return reply((r.source?fence+"javascript\n"+r.source+fence+"\n":"No matching candidate in this search budget.\n")+details+counter,"independent-program-synthesis",{evidence:r,verifiedLearners:k.verifiedLearners});}catch(error){return reply("Synthesis input invalid: "+String(error.message).slice(0,180),"independent-program-synthesis");}}
 if(/^model status$/i.test(text)){const catalog=chaosModelCatalog();return reply("Chaos Core 003 remains the default independent candidate. 004 is the causal-attention experiment; 005 is the prompt-conditioned byte-pair experiment (132,130 parameters). Original weights; no external inference in this mode. No checkpoint qualifies for general production replacement.","chaos-core-catalog",{evidence:catalog});}
 const generate=text.match(/^generate (local|chaos core(?: 00[1-5])?)\s*:\s*([\s\S]{1,200})$/i);
 if(generate){const edition=generate[1].match(/00[1-5]$/)?.[0];const r=localModelReply(generate[2],66,edition?"chaos-core-"+edition:CHAOS_MODEL_CANDIDATE);return reply("Experimental original neural output (not a verified answer): "+(r.text||"[end of sequence]"),r.model,{architecture:r.architecture,modelId:r.modelId,modelTitle:r.modelTitle,productionReady:false,experimental:true});}
 const calc=text.match(/^(?:calculate|solve|compile|what is)\s+([0-9][0-9a-z.()+*/%^,\s-]*)\??$/i);
 if(calc&&calc[1].length<=200){try{const r=traceExpression(calc[1]);return reply(String(r.result),"original-arithmetic-compiler",{evidence:r.ops});}catch{return reply("The local compiler could not validate that expression.","original-arithmetic-compiler");}}
 const format=text.match(/^(?:classify format|identify format)\s*:\s*([\s\S]{1,1000})$/i);if(format){const r=order66Format(format[1]);return reply(JSON.stringify(r,null,2),"original-trained-format-classifier");}
 const decode=text.match(/^decode\s+(json|hex|base64)\s*:\s*([\s\S]+)$/i);if(decode){try{return reply(decodeData(decode[1].toLowerCase(),decode[2]),"original-data-decoder");}catch{return reply("The input is not valid for the requested decoder.","original-data-decoder");}}
 const research=text.match(/^(?:research|compare tools|find tools)\s*:\s*(.{1,300})$/i);if(research){const r=await councilResearch(env,research[1]);return reply(r.results.length?r.results.map(x=>x.title+" — "+x.verdict+" ("+x.sourceUrl+")").join("\n")+"\nThese are metadata assessments, not verified installations.":"No matching catalog evidence yet.","shared-research-assessment",{evidence:r});}
 if(text.length<=300){const recalled=recallAnswer(text);if(recalled.answer)return reply(recalled.answer,"chaos-core-recall",{evidence:recalled.evidence,model:recalled.model,neuralAccepted:recalled.neuralAccepted,retrievalMethod:recalled.method});const composed=coreEvidence(text);if(composed.answer)return reply(composed.answer,"chaos-core-evidence",{evidence:composed.evidence,retrievalMethod:composed.method});if(/^(?:compare\b|(?:what is|what\x27s) the difference between\b)|\s(?:vs\.?|versus)\s/i.test(text))return reply("No verified pair of distinct concepts matched. Use two known concept names.","chaos-core-evidence",{evidence:[]});const own=originalTutor(text);if(own.answer)return reply(own.answer,"original-curriculum",{evidence:own.evidence});
 const term=text.toLowerCase().replace(/^(?:what is|what are|define|explain)\s+(?:an?\s+|the\s+)?/,"").replace(/[?!.]+$/,"").trim();
 if(/^[a-z][a-z0-9 -]{2,89}$/.test(term)){const rows=(await env.DB.prepare("SELECT entity_id,title,description FROM chaos_knowledge_candidates WHERE review_status='approved' AND license='CC0-1.0' AND lower(title)=? ORDER BY entity_id LIMIT 2").bind(term).all()).results||[];if(rows.length===1&&/^Q[1-9][0-9]{0,14}$/.test(rows[0].entity_id)&&rows[0].description)return reply(String(rows[0].description).slice(0,300),"reviewed-shared-archive",{evidence:[{url:"https://www.wikidata.org/wiki/"+rows[0].entity_id,title:rows[0].title}]});}}
 return reply("I don't have enough verified local knowledge to answer that yet. Independent mode did not contact an external model.","insufficient-evidence");
}
