import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {directoryTopics,knownTopicRows,parseTopicRequest,resolveTopic,topicQuery} from "../public/madhouse-topics.mjs";
const rows=[
 {id:1,slug:"general",name:"General Discussion"},
 {id:61,slug:"general-discussions",name:"General Discussions"},
 {id:6,slug:"community",name:"Community"},
 {id:23,slug:"sanctum-infernum",name:"The Sanctum Infernum"},
 {id:30,slug:"star-wars",name:"Star Wars"},
 {id:33,slug:"jedi-temple",name:"Jedi Temple"},
 {id:32,slug:"anime",name:"Anime"},
 {id:31,slug:"diy-survival",name:"DIY Survival"},
 {id:21,slug:"astrology",name:"Astrology"},
 {id:88,slug:"adults-only",name:"Adults Only"}
];
const request=q=>parseTopicRequest(new URLSearchParams(q));
test("directory lists one General category and all five previously omitted public categories",()=>{
  const visible=directoryTopics(rows);
  assert.deepEqual(visible.slice(0,2).map(row=>row.key),["community","general"]);
  assert.equal(visible.filter(row=>row.key==="general").length,1);
  for(const key of ["anime","diy-survival","astrology","sanctum-of-inferno","community"])
    assert.ok(visible.some(row=>row.key===key),key);
  assert.ok(!visible.some(row=>row.key==="jedi-temple"));
  assert.ok(!knownTopicRows(rows).some(row=>row.id==="88"));
  assert.equal(resolveTopic(rows,request("category_id=61")).id,"61","old IDs retain their own archive");
  assert.equal(resolveTopic(rows,request("category_slug=jedi-temple")).id,"33");
});
test("both names for the Sanctum forum and old ID resolve to the same current discussion archive",()=>{
  for(const q of ["category_slug=sanctum-infernum","category_slug=sanctum-of-inferno","category_slug=sanctum-inferno","category_id=23"]){
    const topic=resolveTopic(rows,request(q));
    assert.equal(topic.label,"Sanctum of Inferno");
    assert.equal(topic.id,"23");
  }
  const newer=[...rows,{id:62,slug:"sanctum-of-inferno",name:"Sanctum of Inferno"}];
  assert.equal(resolveTopic(newer,request("category_slug=sanctum-of-inferno")).id,"62");
  assert.equal(resolveTopic(newer,request("category_id=23")).id,"23");
  assert.equal(resolveTopic(rows,request("category_slug=adults-only")),null);
  assert.equal(request("category_id=../x"),null);
  assert.equal(topicQuery(request("category_slug=community")),"?category_slug=community");
});
test("forum onramp and realm CTA point to complete, safe routes",()=>{
  const read=file=>readFileSync(new URL("../public/"+file,import.meta.url),"utf8");
  assert.match(read("community.html"),/\/community-topic\.html\?category_slug=community/);
  assert.match(read("sanctum-of-inferno.html"),/\/community-topic\.html\?category_slug=sanctum-of-inferno/);
  assert.match(read("create-thread.html"),/const next = "\/create-thread\.html" \+ topicQuery\(request\)/);
  assert.doesNotMatch(read("madhouse-directory.mjs"),/\/api\/threads\?category_id=|innerHTML|credentials:"include"/);
});
