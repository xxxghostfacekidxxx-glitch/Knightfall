import {parse} from "acorn";
import {translatePython} from "../chaos-forge-python.mjs";
import {localModelReply,chaosModelCatalog} from "../miss-chaos-local-model.mjs";
import {evaluateSynthesis} from "../chaos-forge-synthesis-benchmark.mjs";
import checkpoint from "../../training/checkpoints/chaos-core-005.json" with {type:"json"};
import {encode,decode} from "../../training/chaos-core-bpe-model.mjs";
const names=Object.freeze({"tree-sitter":"Acorn syntax analysis","pyright":"Forge numeric Python frontend","tokenizers":"Chaos Core byte-pair tokenizer","llama-cpp":"Chaos Core local inference","lm-evaluation-harness":"Forge authored synthesis benchmark","wasmtime":"WebAssembly binary validation"});
export const nativeCapabilities=Object.freeze(Object.entries(names).map(([id,engine])=>Object.freeze({id,engine,available:true,upstreamInstalled:false})));
export function runNativeTool(id,input){
 if(!Object.hasOwn(names,id)||typeof input!=="string"||input.length>16000||!input.trim())throw Error("Select a tool and provide bounded input.");
 let result;
 if(id==="tree-sitter"){
  const ast=parse(input,{ecmaVersion:"latest",sourceType:"module",locations:true});
  const counts=Object.create(null),nodes=[],stack=[ast];let total=0;
  while(stack.length){const n=stack.pop();if(!n||typeof n!=="object")continue;if(Array.isArray(n)){for(const item of n)stack.push(item);continue;}if(typeof n.type==="string"){total++;counts[n.type]=(counts[n.type]||0)+1;if(nodes.length<180)nodes.push({type:n.type,start:n.start,end:n.end,line:n.loc?.start.line});}for(const [k,v] of Object.entries(n))if(k!=="loc"&&v&&typeof v==="object")stack.push(v);}
  result={valid:true,totalNodes:total,counts,nodes,truncated:total>nodes.length,notice:"Acorn syntax analysis; no submitted code execution."};
 }else if(id==="pyright"){
  const spec=JSON.parse(input);result={translated:translatePython(spec),notice:"Restricted numeric Python syntax analysis. Not full Python type checking or Pyright."};
 }else if(id==="tokenizers"){
  if(input.length>2000)throw Error("Tokenizer input limited to 2,000 characters.");
  const ids=encode(checkpoint.tokenizer,input),decoded=decode(checkpoint.tokenizer,ids);result={ids,tokenCount:ids.length,utf8Bytes:new TextEncoder().encode(input).length,decoded,roundTrip:decoded===input,vocabulary:checkpoint.tokenizer.vocabulary};
 }else if(id==="llama-cpp"){
  const spec=JSON.parse(input);result=localModelReply(spec.prompt,spec.seed??66,spec.model??chaosModelCatalog().recommendedCandidate);
 }else if(id==="lm-evaluation-harness"){
  const spec=JSON.parse(input);if(!Number.isInteger(spec.index)||spec.index<0||spec.index>99)throw Error("Choose a benchmark case from 0 through 99.");result=evaluateSynthesis(spec.index);
 }else{
  const text=input.replace(/\s+/g,"");if(!/^(?:[0-9a-fA-F]{2}){8,8000}$/.test(text))throw Error("Enter 8–8,000 bytes of hexadecimal WebAssembly.");
  const bytes=Uint8Array.from(text.match(/../g),v=>parseInt(v,16));result={bytes:bytes.length,valid:WebAssembly.validate(bytes),notice:"Binary validation only. No instantiation or execution."};
 }
 return {id,engine:names[id],upstreamInstalled:false,externalInference:false,result};
}
