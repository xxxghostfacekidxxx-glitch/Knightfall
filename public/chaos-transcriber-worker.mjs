/* Local-only inference. Network access is for the pinned runtime and model files, never for recordings. */
const LIBRARY = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js";
const MODEL = "onnx-community/whisper-tiny";
const REVISION = "ff4177021cc41f7db950912b73ea4fdf7d01d8e7";
let engine;
let busy = false;
async function loadEngine(id) {
 if (!engine) {
  engine = (async () => {
   const { pipeline, env } = await import(LIBRARY);
   env.allowLocalModels = false;
   env.useBrowserCache = true;
   env.backends.onnx.wasm.numThreads = 1;
   self.postMessage({id,type:"loading"});
   return pipeline("automatic-speech-recognition", MODEL, {revision:REVISION,device:"wasm",dtype:"q8"});
  })().catch(error => {engine = null;throw error;});
 }
 return engine;
}
self.addEventListener("message", async ({data}) => {
 const {id, pcm} = data || {};
 if (busy || !Number.isSafeInteger(id) || !(pcm instanceof Float32Array) || !pcm.length || pcm.length > 4800000) return;
 busy = true;
 let stage = "load";
 try {
  const transcribe = await loadEngine(id);
  stage = "run";
  self.postMessage({id,type:"working"});
  const result = await transcribe(pcm, {chunk_length_s:24,stride_length_s:4,task:"transcribe",language:"english"});
  const text = typeof result?.text === "string" ? result.text.trim().slice(0,100000) : "";
  self.postMessage({id,type:"done",text});
 } catch {
  self.postMessage({id,type:"error",stage});
 } finally {busy = false;}
});
