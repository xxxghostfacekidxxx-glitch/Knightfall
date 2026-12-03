import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const read = file => readFileSync(new URL("../" + file,import.meta.url),"utf8");
const worker = read("public/chaos-transcriber-worker.mjs");
const ui = read("public/chaos-transcriber.mjs");
const html = read("public/chaos-transcriber.html");

function harness({broken=false}={}) {
 const messages=[],calls=[];
 let listener;
 const env={backends:{onnx:{wasm:{}}}};
 vm.runInNewContext(worker.replace("await import(LIBRARY)","await getLibrary()"),{
  self:{addEventListener:(_,fn)=>{listener=fn;},postMessage:data=>messages.push({...data})},
  Float32Array,
  getLibrary:async()=>({env,pipeline:async(...options)=>{
   calls.push(options);
   if(broken)throw Error("not available");
   return async audio=>({text:audio.length ? "  Locally transcribed audio.  " : ""});
  }})
 });
 return {call:(id,pcm)=>listener({data:{id,pcm}}),env,calls,messages};
}

test("Miss Chaos realm makes the local transcriber discoverable",()=>{
 const realm=read("public/miss-chaos-realm.html");
 assert.match(realm,/href="\/chaos-transcriber\.html"[\s\S]*?<strong>Transcriber<\/strong>/);
 for(const id of ["file","start","cancel","status","result","text","copy","download"])
  assert.match(html,new RegExp('id="transcribe-'+id+'"'));
 assert.match(ui,/URL\.createObjectURL\(new Blob\(\[output\.value\]/);
 assert.match(ui,/navigator\.clipboard\.writeText\(output\.value\)/);
 assert.doesNotMatch(ui+worker,/\bfetch\s*\(|FormData|XMLHttpRequest|localStorage|indexedDB|sendBeacon/);
 assert.match(ui,/postMessage\(\{id,pcm\},\[pcm\.buffer\]\)/);
 assert.match(ui,/worker\?\.terminate\(\)/);
});

test("the local worker caches one pinned ASR pipeline and rejects PCM beyond the duration limit",async()=>{
 const h=harness();
 await h.call(1,new Float32Array(0));
 await h.call(2,new Float32Array(4800001));
 await h.call(3,new Float32Array(16000));
 await h.call(4,new Float32Array(16000));
 assert.equal(h.calls.length,1);
 assert.equal(h.calls[0][0],"automatic-speech-recognition");
 assert.match(h.calls[0][2].revision,/^[0-9a-f]{40}$/);
 assert.equal(h.calls[0][2].device,"wasm");
 assert.equal(h.env.backends.onnx.wasm.numThreads,1);
 assert.equal(h.env.useBrowserCache,true);
 assert.deepEqual(h.messages.map(m=>[m.id,m.type]),[[3,"loading"],[3,"working"],[3,"done"],[4,"working"],[4,"done"]]);
 assert.equal(h.messages.at(-1).text,"Locally transcribed audio.");
});
test("an unavailable model fails cleanly and the next request can retry",async()=>{
 const h=harness({broken:true});
 await h.call(1,new Float32Array(16000));
 await h.call(2,new Float32Array(16000));
 assert.equal(h.calls.length,2);
 assert.equal(h.messages.at(-1).stage,"load");
 assert.equal(h.messages.at(-1).type,"error");
});
