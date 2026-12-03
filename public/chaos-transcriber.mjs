const form = document.querySelector("#transcribe-form");
const input = document.querySelector("#transcribe-file");
const status = document.querySelector("#transcribe-status");
const start = document.querySelector("#transcribe-start");
const cancel = document.querySelector("#transcribe-cancel");
const result = document.querySelector("#transcribe-result");
const output = document.querySelector("#transcribe-text");
let worker, generation = 0, active = false, filename = "transcript";
const limit = 300, bytes = 20 * 1024 * 1024;

function controls(state) {
 active = state;
 start.disabled = input.disabled = state;
 cancel.hidden = !state;
 form.setAttribute("aria-busy",String(state));
}
function stop() {
 generation++;
 worker?.terminate();
 worker = undefined;
 controls(false);
}
async function fileDuration(file) {
 const url = URL.createObjectURL(file), probe = new Audio();
 probe.preload = "metadata";
 try {
  return await new Promise(resolve => {
   const end = value => {clearTimeout(deadline);resolve(value);};
   const deadline = setTimeout(() => end(NaN),3500);
   probe.onloadedmetadata = () => end(probe.duration);
   probe.onerror = () => end(NaN);
   probe.src = url;
  });
 } finally {
  probe.onloadedmetadata = probe.onerror = null;
  probe.removeAttribute("src");
  probe.load();
  URL.revokeObjectURL(url);
 }
}
async function decode(file) {
 const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
 if (!Offline) throw Error("This browser cannot decode audio. Try Chrome, Firefox or Safari.");
 const duration = await fileDuration(file);
 if (Number.isFinite(duration) && duration > limit)
  throw Error("Choose a recording no longer than 5 minutes.");
 const audio = new Offline(1,1,16000);
 let buffer;
 try {buffer = await audio.decodeAudioData(await file.arrayBuffer());}
 catch {throw Error("This recording could not be decoded. Try MP3, M4A or WAV.");}
 if (buffer.duration > limit || buffer.length > limit * 16000)
  throw Error("Choose a recording no longer than 5 minutes.");
 if (!buffer.length || buffer.duration < .12) throw Error("The recording is too short.");
 const pcm = new Float32Array(buffer.length);
 for (let c = 0; c < buffer.numberOfChannels; c++) {
  const channel = buffer.getChannelData(c);
  for (let i = 0; i < pcm.length; i++) pcm[i] += channel[i]/buffer.numberOfChannels;
 }
 return pcm;
}
function errorFor(event) {
 if (event.stage === "load") return "The speech model didn’t load. Check your connection, then try again.";
 return "Transcription stopped. Try a shorter clip or close other tabs.";
}
function getWorker() {
 if (worker) return worker;
 const instance = new Worker("/chaos-transcriber-worker.mjs?v=1",{type:"module"});
 instance.addEventListener("message", ({data}) => {
  if (!active || worker !== instance || data?.id !== generation) return;
  if (data.type === "loading") status.textContent = "Loading the speech model. The first run can take a few minutes.";
  if (data.type === "working") status.textContent = "Listening to the recording on this device…";
  if (data.type === "done") {
   controls(false);
   output.value = data.text || "";
   result.hidden = !output.value;
   status.textContent = output.value ? "Transcript ready." : "No clear speech was found.";
  }
  if (data.type === "error") {
   controls(false);
   status.textContent = errorFor(data);
  }
 });
 instance.addEventListener("error", () => {
  if (worker !== instance) return;
  stop();
  status.textContent = "The transcriber could not start. Try a current browser or reopen this page.";
 });
 return (worker = instance);
}
form.addEventListener("submit",async event => {
 event.preventDefault();
 if (active) return;
 const file = input.files?.[0];
 if (!file) return;
 if (!file.size || file.size > bytes) {
  status.textContent = "Choose an audio file under 20 MB.";
  return;
 }
 if (typeof Worker !== "function") {
  status.textContent = "This browser does not support local transcription.";
  return;
 }
 const id = ++generation;
 filename = file.name.replace(/\.[^.]+$/,"").replace(/[^a-z0-9 _-]/gi,"_").trim().slice(0,100) || "transcript";
 result.hidden = true;
 output.value = "";
 controls(true);
 status.textContent = "Preparing the recording…";
 try {
  const pcm = await decode(file);
  if (id !== generation) return;
  status.textContent = "Starting local transcription…";
  getWorker().postMessage({id,pcm},[pcm.buffer]);
 } catch (error) {
  if (id !== generation) return;
  controls(false);
  status.textContent = error.message || "This recording could not be opened.";
 }
});
cancel.addEventListener("click", () => {
 stop();
 status.textContent = "Cancelled. Choose another file or try again.";
 start.focus();
});
document.querySelector("#transcribe-copy").addEventListener("click",async () => {
 try {await navigator.clipboard.writeText(output.value);status.textContent = "Transcript copied.";}
 catch {output.focus();output.select();status.textContent = "Text selected. Use your browser’s Copy command.";}
});
document.querySelector("#transcribe-download").addEventListener("click", () => {
 if (!output.value.trim()) return;
 const url = URL.createObjectURL(new Blob([output.value],{type:"text/plain;charset=utf-8"}));
 const a = document.createElement("a");
 a.href = url;
 a.download = filename + "-transcript.txt";
 document.body.append(a);
 a.click();
 a.remove();
 setTimeout(() => URL.revokeObjectURL(url),10000);
 status.textContent = "Transcript download started.";
});
window.addEventListener("pagehide",stop);
