import test from "node:test";
import assert from "node:assert/strict";
import {independentAnswer} from "./chaos-order100-council.mjs";
import {forgeDownload} from "./chaos-independent-forge.mjs";
import {ownerNativeChatReply} from "./chaos-owner-native-chat.mjs";

function storage({full=false}={}){
 const rows=new Map(),calls=[];
 const env={DB:{prepare(sql){return {bind(...args){return {
  async run(){
   calls.push({sql,args});
   if(sql.startsWith("INSERT")){
    if(full)return {meta:{changes:0}};
    const [id,owner,filename,data_base64,sha256,byte_count,,expires]=args;
    assert.equal(args.at(-1),owner);
    rows.set(id,{owner,filename,data_base64,sha256,byte_count,expires});
   }
   return {meta:{changes:1}};
  },
  async first(){
   calls.push({sql,args});
   const [id,owner,now]=args,row=rows.get(id);
   return row?.owner===owner&&row.expires>now?row:null;
  }
 };}};}}};
 return {env,rows,calls};
}

test("Osiris independent chat saves exactly the previewed bytes and downloads only to the file owner",async()=>{
 const {env,rows}=storage();
 const option='js-left-join {"key":"sku"}';
 const preview=ownerNativeChatReply({companionMode:"owner",message:"verified script: "+option}).answer;
 const source=preview.split("```javascript\n")[1].split("```")[0];
 const result=await independentAnswer(env,"build verified script: "+option,73);
 assert.equal(result.status,"ready");
 assert.equal(result.externalInference,false);
 assert.equal(result.neuralGeneration,false);
 assert.match(result.answer,/expires in seven days/);
 assert.equal(result.artifact.filename,"miss-chaos-js-left-join.mjs");
 const id=result.artifact.id,file=await forgeDownload(env,73,id);
 assert.equal(await file.text(),source);
 assert.equal(file.headers.get("cache-control"),"private, no-store");
 assert.match(file.headers.get("content-disposition"),/^attachment;/);
 assert.equal(await forgeDownload(env,74,id),null);
 rows.get(id).expires="2000-01-01";
 assert.equal(await forgeDownload(env,73,id),null);
});

test("unsupported and invalid requests have no storage side effects",async()=>{
 const {env,calls}=storage();
 for(const input of ["unknown",'js-dedupe {"key":33}','python-csv-to-jsonl {"key":"value"}']){
  const r=await independentAnswer(env,"build verified script: "+input,73);
  assert.equal(r.artifact,undefined);
  assert.notEqual(r.status,"ready");
 }
 assert.equal(calls.length,0);
});

test("quota failure is honest and does not issue a phantom link",async()=>{
 const {env,rows}=storage({full:true});
 const r=await independentAnswer(env,"build verified script: python-csv-total",73);
 assert.equal(r.artifact,undefined);
 assert.match(r.answer,/40 active artifacts/);
 assert.doesNotMatch(r.answer,/\/forge-download\//);
 assert.equal(rows.size,0);
});
