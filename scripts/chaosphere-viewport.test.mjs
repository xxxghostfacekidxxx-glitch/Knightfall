import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";

const html=readFileSync(new URL("../public/messages.html",import.meta.url),"utf8");
const inline=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)]
 .map(x=>x[1]).find(source=>source.includes("function syncMessagesViewport(){"))||"";
const start=inline.indexOf("function syncMessagesViewport(){");
const end=inline.indexOf("\nsyncMessagesViewport();",start);
assert.ok(start>=0&&end>start,"Message viewport function exists");
const fn=inline.slice(start,end);
function viewportFixture(headerBottom,{innerHeight}){
 const vars={},attrs=new Set();
 const root={
  style:{setProperty(key,value){vars[key]=value}},
  toggleAttribute(name,force){
   if(force)attrs.add(name);
   else attrs.delete(name);
   return attrs.has(name);
  }
 };
 const ctx=vm.createContext({
  window:{innerHeight},
  document:{querySelector:()=>({getBoundingClientRect:()=>({bottom:headerBottom})}),documentElement:root}
 });
 const run=new vm.Script(fn+"\\nglobalThis.measureMessagesViewport=syncMessagesViewport;");
 run.runInContext(ctx);
 return ({height,offsetTop=0,scale=1}={})=>{
  ctx.window.visualViewport=height===undefined?undefined:{height,offsetTop,scale};
  ctx.measureMessagesViewport();
  return {...vars,keyboard:attrs.has("data-messages-keyboard")};
 };
}
function viewport(headerBottom,visibleHeight,offsetTop=0){
 return viewportFixture(headerBottom,{innerHeight:visibleHeight})({height:visibleHeight,offsetTop});
}
test("mobile chat starts below Knightfall's full tall sticky header",()=>{
 const result=viewport(159,844);
 assert.equal(result["--messages-chat-top"],"159px");
 assert.equal(result["--messages-chat-height"],"685px");
});
test("keyboard viewports cap header allowance so the composer remains visible",()=>{
 const result=viewportFixture(159,{innerHeight:844})({height:400});
 assert.equal(result["--messages-chat-top"],"128px");
 assert.equal(result["--messages-chat-height"],"272px");
 assert.equal(result.keyboard,true);
});
test("scrolled-away header does not leave a phantom conversation offset",()=>{
 const result=viewport(-10,740);
 assert.equal(result["--messages-chat-top"],"0px");
 assert.equal(result["--messages-chat-height"],"740px");
});
test("visualViewport offsets are handled without overlapping top safe area",()=>{
 const result=viewport(110,600,35);
 assert.equal(result["--messages-chat-top"],"110px");
 assert.equal(result["--messages-chat-height"],"525px");
});


test("dismissing the keyboard restores the noncompact composer",()=>{
 const measure=viewportFixture(159,{innerHeight:844});
 assert.equal(measure({height:204,offsetTop:24}).keyboard,true);
 assert.equal(measure({height:844}).keyboard,false);
 assert.equal(measure().keyboard,false);
});

test("a pinch-zoomed viewport is not mistaken for a keyboard",()=>{
 const measure=viewportFixture(62,{innerHeight:844});
 assert.equal(measure({height:390,offsetTop:35,scale:2}).keyboard,false);
});

test("a short panned visual viewport never stretches the chat behind its bottom edge",()=>{
 const result=viewportFixture(159,{innerHeight:390})({height:170,offsetTop:22});
 const top=parseFloat(result["--messages-chat-top"]),height=parseFloat(result["--messages-chat-height"]);
 assert.equal(top+height,192);
 assert.equal(result.keyboard,true);
});
