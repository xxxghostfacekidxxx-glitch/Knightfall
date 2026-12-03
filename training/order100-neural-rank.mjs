// CPU-only research ranker: predicts the next bounded numeric operator, never executes text.
import {OP_NAMES,validateProgram} from "../backend/order100-code-synthesis.mjs";
const N=OP_NAMES.length,H=16,D=(N+1)*2+7;
const FORMAT="miss-chaos-neural-code-ranker-v1";
const OPS=new Map(OP_NAMES.map((x,i)=>[x,i]));
const scalar=new Set(["sum","count","min","max"]);
const roundValue=x=>Number(x.toFixed(9));
function random(seed){
 let s=seed>>>0;
 return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
}
const zeros=n=>Array(n).fill(0);
function active(program,i,kind){
 const p=i?OPS.get(program[i-1]):N, q=i>1?OPS.get(program[i-2]):N;
 const k=(N+1)*2;
 return [p,N+1+q,k+i,k+3+(program.length-i-1),k+6].slice(0,kind==="scalar"?5:4);
}
function predict(W,V,indices){
 const h=W.map(row=>Math.tanh(indices.reduce((a,i)=>a+row[i],0)));
 const z=V.map(row=>h.reduce((a,x,j)=>a+x*row[j],row[H]));
 const head=Math.max(...z),p=z.map(v=>Math.exp(v-head)), den=p.reduce((a,b)=>a+b,0);
 return [h,p.map(x=>x/den)];
}
export function trainRanker(programs,{seed=19100,epochs=100}={}){
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||!Number.isInteger(epochs)||epochs<1||epochs>200||
    !Array.isArray(programs)||programs.length<1||programs.length>200)throw Error("Invalid bounded training input.");
 const rng=random(seed);
 const weight=()=>rng()*.18-.09;
 const W=Array.from({length:H},()=>Array.from({length:D},weight));
 const V=Array.from({length:N},()=>Array.from({length:H+1},weight));
 const rows=[];
 const seen=new Set();
 for(const raw of programs){
  const p=validateProgram(raw),key=p.join("|");if(seen.has(key))continue;seen.add(key);
  const kind=scalar.has(p.at(-1))?"scalar":"array";
  p.forEach((op,i)=>rows.push([active(p,i,kind),OPS.get(op)]));
 }
 if(rows.length>600)throw Error("Training example cap exceeded.");
 let firstLoss,lastLoss;
 for(let epoch=0;epoch<epochs;epoch++){
  let loss=0;
  const eta=.045*(1-.6*epoch/epochs);
  for(let i=rows.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]];}
  for(const [features,y] of rows){
   const [h,p]=predict(W,V,features),dz=p.map((v,j)=>v-Number(j===y)),dh=zeros(H);
   loss-=Math.log(p[y]);
   for(let j=0;j<N;j++){
    for(let k=0;k<H;k++){dh[k]+=V[j][k]*dz[j];V[j][k]-=eta*dz[j]*h[k];}
    V[j][H]-=eta*dz[j];
   }
   for(let k=0;k<H;k++)for(const f of features)W[k][f]-=eta*dh[k]*(1-h[k]*h[k]);
  }
  lastLoss=loss/rows.length;
  if(!epoch)firstLoss=lastLoss;
 }
 return {schema:FORMAT,ops:[...OP_NAMES],W:W.map(row=>row.map(roundValue)),V:V.map(row=>row.map(roundValue)),
  training:{programs:seen.size,examples:rows.length,seed,epochs,initialLoss:roundValue(firstLoss),finalLoss:roundValue(lastLoss)}};
}
function matrix(a,rows,cols){
 if(!Array.isArray(a)||a.length!==rows||a.some(r=>!Array.isArray(r)||r.length!==cols||r.some(v=>!Number.isFinite(v)||Math.abs(v)>16)))throw Error("Invalid ranker weights.");
 return a.map(row=>row.slice());
}
export function neuralOrder(model){
 if(model?.schema!==FORMAT||!Array.isArray(model.ops)||model.ops.length!==N||!model.ops.every((x,i)=>x===OP_NAMES[i]))throw Error("Invalid ranker version.");
 const W=matrix(model.W,H,D),V=matrix(model.V,N,H+1);
 return (space,kind)=>{
  const memo=new Map();
  function score(p){
   let total=0;
   for(let i=0;i<p.length;i++){
    const features=active(p,i,kind),key=features.join(",");
    if(!memo.has(key))memo.set(key,predict(W,V,features)[1]);
    total+=Math.log(memo.get(key)[OPS.get(p[i])]);
   }
   return total/p.length;
  }
  return space.map((p,i)=>({p,i,s:score(p)})).sort((a,b)=>a.p.length-b.p.length||b.s-a.s||a.i-b.i).map(x=>x.p);
 };
}
