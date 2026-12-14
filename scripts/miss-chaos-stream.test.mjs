import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const api=readFileSync(new URL("../backend/src/index.js",import.meta.url),"utf8");
const ui=readFileSync(new URL("../public/miss-chaos.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../public/miss-chaos.html",import.meta.url),"utf8");
test("streaming uses authenticated chat endpoint and persists after completion",()=>{
 assert.match(api,/if\(body\.stream===true\)/);
 assert.match(api,/stream:true/);
 assert.match(api,/text\/event-stream/);
 // Inspect the actual streaming inference block, not earlier independent or vision routes.
 const start=api.indexOf("const inferenceStarted=Date.now();");
 const end=api.indexOf('    let reply="";',start);
 assert.ok(start>=0&&end>start,"streaming inference route exists");
 const stream=api.slice(start,end);
 assert.match(stream,/send\("done",\{conversation_id:conversationId,mood,inference:inference\.metadata\(\)\}\)/);
 const validated=stream.indexOf('if(!reply.trim())'),persisted=stream.indexOf('await env.DB.batch('),done=stream.indexOf('send("done"');
 assert.ok(validated>=0&&persisted>validated&&done>persisted,"nonempty output must be persisted before done");
 assert.match(stream,/logChatLatency\(generatedAt,firstDeltaAt\)/);
});
test("client consumes deltas, requires done, and safely falls back when stream cannot start",()=>{
 assert.match(ui,/streamChaosReply\(/);
 assert.match(ui,/type==="delta"/);
 assert.match(ui,/if\(!done\)throw Error/);
 assert.match(ui,/Streaming is temporarily unavailable/);
 assert.match(ui,/streamedArticle\.remove\(\)/);
 assert.match(ui,/onDelta\(delta\)/,"stream consumer receives only the new text delta");
 assert.match(ui,/pendingPartial\+=partial/,"UI batches only newly received text");
 assert.match(ui,/streamedTextNode\.data\+=pendingPartial/,"streamed output appends to one text node instead of replacing the full transcript each frame");
 assert.doesNotMatch(ui,/onDelta\(reply\)/,"full accumulated response is not resent to the renderer on every delta");
});
test("dictation has stop control and memory search is private client-side filtering",()=>{
 assert.match(ui,/if\(activeRecognition\)\{activeRecognition.stop\(\);return;\}/);
 assert.match(ui,/recognition.interimResults = true/);
 assert.match(html,/id="memory-search"/);
 assert.match(ui,/filteredMemories=search\?memories.filter/);
});

test("copy and voice playback always use current streamed message content",()=>{
 assert.match(ui,/clipboard\.writeText\(text\.textContent\)/);
 assert.match(ui,/new SpeechSynthesisUtterance\(text\.textContent\)/);
 assert.match(ui,/renderReplyText\(streamedArticle\.querySelector\("\.message-content"\),result\.reply\)/);
});
test("dictation rebuilds from complete recognition results rather than duplicating partial text",()=>{
 assert.match(ui,/for\(let i=0;i<event\.results\.length;i\+\+\)/);
 assert.doesNotMatch(ui,/finalText\+=text\+" ";[\s\S]{0,300}for\(let i=event\.resultIndex/);
});
