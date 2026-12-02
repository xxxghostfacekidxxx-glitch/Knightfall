import {openSync,readSync,closeSync} from "node:fs";
import {codingTasks,scoreCodingCandidates} from "../backend/chaos-coding-acceptance.mjs";
const [mode,path,...extra]=process.argv.slice(2);
if(mode==="tasks"&&!path)console.log(JSON.stringify(codingTasks(),null,2));
else if(mode==="score"&&path&&!extra.length){
 const max=200000;
 const bytes=Buffer.alloc(max+1);
 const file=openSync(path,"r");
 let count=0;
 try{
  while(count<=max){
   const n=readSync(file,bytes,count,max+1-count,null);
   if(n===0)break;
   count+=n;
  }
 }finally{closeSync(file);}
 if(count>max)throw Error("Candidate JSON exceeds 200 KB");
 const result=scoreCodingCandidates(JSON.parse(bytes.subarray(0,count).toString("utf8")));
 console.log(JSON.stringify(result,null,2));
 if(result.tasksPassed!==result.tasks)process.exitCode=1;
}else{
 console.error("Use: node scripts/score-miss-chaos-scripts.mjs tasks | score CANDIDATES.json");
 process.exitCode=2;
}
