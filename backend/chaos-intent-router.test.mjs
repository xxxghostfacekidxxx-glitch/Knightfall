import test from "node:test";
import assert from "node:assert/strict";
import {explicitChaosMemberCall as member,explicitChaosSourceCalls as source,explicitChaosQuickCall as quick,explicitChaosSiteCall as site} from "./chaos-intent-router.mjs";
test("own-data requests map only to read-only account tools",()=>{
 for(const [query,name] of [
  ["Show my unread notifications","user.notifications"],\n  ["Find members interested in tattoo art","user.member_discovery"],\n  ["Search people who like gothic art","user.member_discovery"],
  ["Find my notes about arcade","user.notes"],
  ["Read my private journal entries about arcade","user.journal"],
  ["Show my Die-ary","user.journal"],
  ["Recall my memories about music","user.memories"],
  ["Check our shared handoff board","user.handoff"],
  ["Review my profile","user.profile"],
  ["Show my recent Chaosphere conversations","user.inbox"],
  ["Show my inbox","user.inbox"],
  ["Show my messages","user.inbox"]
 ])assert.equal(member(query)?.name,name,query);
 assert.deepEqual(member("Find my notes about arcade").arguments,{query:"arcade"});
 assert.deepEqual(member("Read my private journal entries about arcade").arguments,{query:"arcade"});\n assert.deepEqual(member("Find members interested in tattoo art").arguments,{query:"tattoo art",limit:6});
});
test("prevent private tool use for non-command text or requests about another member",()=>{
 for(const text of [
  "Do not show my notes", "I wrote my notes yesterday",
  "Show Samantha's private messages","Show her profile","Show Samantha's journal","hello","show the public arcade"
 ])assert.equal(member(text),null,text);
});
test("source-specific research requests use fixed library names and bounded queries",()=>{
 const cases=[
  ["Search Wikidata for woven textiles","resource.wikidata","woven textiles"],
  ["Find historical costumes at The Met","resource.met","historical costumes"],
  ["Search Wikipedia for Gothic architecture","research.wikipedia","Gothic architecture"],
  ["Find CC0 leather textures on Poly Haven","resource.polyhaven","leather"],
  ["Find demon models on Poly Haven","resource.polyhaven","demon"],
 ];
 for(const [message,name,expected] of cases){
   const calls=source(message);
   assert.equal(calls.length,1,message);
   assert.equal(calls[0].name,name,message);
   assert.ok(calls[0].arguments.query.toLowerCase().includes(expected.toLowerCase()),message);
 }
 assert.equal(source("Find CC0 leather textures on Poly Haven")[0].arguments.type,"textures");
});
test("two reference sources allowed, no unbounded multi-library search",()=>{
 const pair=source("Research Wikipedia and Wikidata for dragonflies");
 assert.deepEqual(pair.map(x=>x.name),["resource.wikidata","research.wikipedia"]);
 assert.deepEqual(pair.map(x=>x.arguments.query),["dragonflies","dragonflies"]);
 assert.deepEqual(source("Find articles at the Met and Poly Haven for cosplay"),[]);
 assert.deepEqual(source("I'm reading Wikipedia"),[]);
});

test("quick arithmetic, word counts, moon and timezone use trusted fixed tools",()=>{
 assert.deepEqual(quick("Calculate 2+3*4"),{name:"utility.calculate",arguments:{expression:"2+3*4"}});
 assert.deepEqual(quick("Count words: bad little gremlins"),{name:"utility.word_count",arguments:{text:"bad little gremlins"}});
 assert.deepEqual(quick("What is the moon phase today?"),{name:"radar.moon",arguments:{}});
 assert.deepEqual(quick("What time in America/Chicago?"),{name:"utility.now",arguments:{timezone:"America/Chicago"}});
 for(const request of ["Calculate require('fs')","Word count", "Time in evil.example", "Solve everything"])
  assert.equal(quick(request),null,request);
});
test("site navigation is grounded and does not swallow unrelated research",()=>{
 assert.equal(site("Where is the arcade?").name,"site.search");
 assert.equal(site("Where can I find Chaos Forge?").arguments.query,"Where can I find Chaos Forge?");
 assert.equal(site("How do I find the Creator Foundry?").name,"site.search");
 for(const request of ["Where are ghosts made?","Tell me how to create a sword", "What is love"])
  assert.equal(site(request),null,request);
});

test("explicit teaching requests route to grounded site help",()=>{
 assert.equal(site("Teach me to use Textract")?.name,"site.help");
 assert.equal(site("Walk me through Visual Lab")?.name,"site.help");
 assert.equal(site("Where is the Legendary Families gallery?")?.name,"site.search");
 assert.equal(site("Teach me how to make a bomb"),null);
});


test("clear personal inbox requests bypass the optional planner and stay session-scoped",async()=>{
 const {inferWithChaosTools}=await import("./chaos-model-tools.mjs");
 const routes=[
  ["Show my unread notifications","user.notifications"],
  ["Show my messages","user.inbox"],
  ["Review my profile","user.profile"],
  ["Show my bots","user.bot_fleet"],
  ["Check our shared handoff board","user.handoff"],
  ["Read my journal entries about archive","user.journal"]
 ];
 for(const [message,name] of routes){
  const calls=[],seen=[];
  const handlers={[name]:async({principal,input})=>{
   seen.push({id:principal.id,input});
   return {marker:name,owner:principal.id};
  }};
  const ai={run:async(_model,options)=>{
   calls.push(options);
   return {response:"verified reply"};
  }};
  const principal={id:731,role:"member"};
  const result=await inferWithChaosTools({
   ai,model:"test-model",
   messages:[{role:"system",content:"Base instructions"},{role:"user",content:message}],
   principal,handlers
  });
  assert.equal(result.response,"verified reply",message);
  assert.equal(calls.length,1, message+" must not invoke a second planning call");
  assert.equal(seen.length,1,message+" must execute exactly one scoped handler");
  assert.equal(seen[0].id,principal.id,message+" must use the verified session identity");
  assert.match(calls[0].messages[0].content,new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")),message);
  assert.match(calls[0].messages[0].content,/"owner":731/,message);
 }
});


test("site map and social navigation requests are routed to grounded read-only tools",()=>{
 assert.deepEqual(site("Show me the Knightfall site map"),{
  name:"site.search",arguments:{query:"Knightfall site map"}
 });
 for(const [message,name] of [
  ["Help me meet other members","site.help"],
  ["How do I make friends on Knightfall?","site.help"],
  ["How can I join an interest group?","site.help"],
  ["Help me write a post for the activity feed","site.help"],
  ["How do I send a direct message?","site.help"],
  ["Where can I find friends?","site.search"],
  ["Take me to the Activity & Groups page","site.search"]
 ])assert.equal(site(message)?.name,name,message);
 for(const message of ["What is friendship?","Tell me about social psychology","Show another member's private messages"])
  assert.equal(site(message),null,message);
});


test("public member discovery runs deterministically through the verified member tool",async()=>{
 const {inferWithChaosTools}=await import("./chaos-model-tools.mjs");
 const calls=[];
 const ai={run:async(_model,options)=>{calls.push(options);return {response:"I found public member profiles."};}};
 const result=await inferWithChaosTools({
  ai,model:"test-model",
  messages:[{role:"system",content:"Base instructions"},{role:"user",content:"Find members interested in tattoo art"}],
  principal:{id:42,role:"member"},
  handlers:{"user.member_discovery":async({principal,input})=>({owner:principal.id,query:input.query,results:[{username:"inkwitch",profile_url:"/profile.html?username=inkwitch"}]})}
 });
 assert.equal(result.response,"I found public member profiles.");
 assert.equal(calls.length,1);
 assert.match(calls[0].messages[0].content,/inkwitch/);
 assert.match(calls[0].messages[0].content,/"owner":42/);
});
