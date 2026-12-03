import {createHash} from "node:crypto";
import {writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {codingBenchmark,peerRound,verifiedCompositionLessons} from "../backend/order100-code-curriculum.mjs";
import {freshCodingBenchmark} from "../backend/order100-code-transfer-benchmark.mjs";
import {emptyPrior,learnPrograms} from "../backend/order100-code-synthesis.mjs";
import {trainRanker,neuralOrder} from "../training/order100-neural-rank.mjs";
import {rankerHoldout} from "../training/order100-neural-holdout.mjs";

export function researchLessons(rotation){
 const peer=peerRound(rotation),extra=verifiedCompositionLessons();
 const accepted=[...peer.lessons,...peer.receipts,...extra].filter(r=>r.verified&&r.tests>0&&r.tests===r.passed);
 const distinct=[...new Map(accepted.map(({program})=>[program.join("|"),program])).values()];
 return {distinct,coverage:{verifiedPeerExchanges:peer.accepted,verifiedTeacherLessons:peer.lessons.filter(x=>x.verified).length,
  verifiedAuthoredCompositions:extra.filter(x=>x.verified).length,distinctPrograms:distinct.length}};
}
function grade(prior,rank=null){
 const fitted=codingBenchmark(prior,{rank}), transfer=freshCodingBenchmark(prior,512,{rank});
 return [...fitted.rows.map(r=>({name:"composition-"+r.task,supported:true,passed:r.validationPassed,total:r.validationTests,abstained:!r.selected})),
  ...transfer.rows.map(r=>({name:r.name,supported:r.inGrammar,passed:r.passed,total:r.tests,abstained:r.abstained})),
  ...rankerHoldout(prior,{rank})];
}
const point=r=>r.supported?r.passed:Number(r.abstained);
export function compareRankers(baseline,candidate){
 if(baseline.length!==candidate.length||!baseline.length||
  baseline.some((r,i)=>r.name!==candidate[i]?.name||r.total!==candidate[i]?.total||r.supported!==candidate[i]?.supported))
  throw Error("Evaluation suites differ.");
 const improved=[],regressed=[];
 for(let i=0;i<baseline.length;i++){
  if(point(candidate[i])>point(baseline[i]))improved.push(candidate[i].name);
  if(point(candidate[i])<point(baseline[i]))regressed.push(candidate[i].name);
 }
 return {status:regressed.length?"regression-rejected":improved.length?"improved-candidate":"no-gain",
  improved,regressed,livePromotion:false};
}
export function runResearch(rotation=0){
 const {distinct,coverage}=researchLessons(rotation),prior=learnPrograms(distinct,emptyPrior());
 const weights=trainRanker(distinct);
 const baseline=grade(prior),candidate=grade(prior,neuralOrder(weights));
 const gate=compareRankers(baseline,candidate);
 const dataSha256=createHash("sha256").update(JSON.stringify(distinct)).digest("hex");
 return {schema:"miss-chaos-coding-research-v1",rotation,methods:["verified structural prior","CPU neural ranker"],coverage,
  searchBudget:512,dataSha256,weightsSha256:createHash("sha256").update(JSON.stringify(weights)).digest("hex"),
  metrics:weights.training,baseline,candidate,gate,externalInference:false};
}
if(import.meta.url===pathToFileURL(process.argv[1]||"").href){
 const [output,cycle]=process.argv.slice(2);
 const rotation=cycle===undefined?0:Number(cycle);
 if(!Number.isSafeInteger(rotation)||rotation<0)throw Error("Invalid rotation.");
 const data=JSON.stringify(runResearch(rotation),null,2)+"\n";
 if(output)writeFileSync(output,data,{flag:"wx"});
 else process.stdout.write(data);
}
