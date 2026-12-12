import test from "node:test";
import assert from "node:assert/strict";
import {searchGhostHuntPublicSources,validateGhostHuntSearchInput} from "./ghost-hunt-search.mjs";

const fixture=`<html><div class="result results_links"><a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fexample.org%2Fabout">Example Organization</a><a class="result__snippet">Official public organization information.</a></div><div class="result results_links"><a class="result__a" href="https://docs.example.net/">Project Documentation</a><a class="result__snippet">Public documentation and release notes.</a></div></html>`;

test("public search accepts bounded self-search, organization, business, agency, and project scopes",()=>{
 assert.deepEqual(validateGhostHuntSearchInput({query:"Example Org",scope:"organization"}),{query:"Example Org",scope:"organization"});
 assert.deepEqual(validateGhostHuntSearchInput({query:"Ronnie",scope:"self-search"}),{query:"Ronnie",scope:"self-search"});
 for(const scope of ["person","private-person","location",""])assert.throws(()=>validateGhostHuntSearchInput({query:"Jane Doe",scope}));
 assert.throws(()=>validateGhostHuntSearchInput({query:"x",scope:"organization"}));
 assert.throws(()=>validateGhostHuntSearchInput({query:"Example Org",scope:"organization",extra:true}));
});

test("public search parses and labels results as unverified leads",async()=>{
 let requested="";
 const result=await searchGhostHuntPublicSources({query:"Example Org",scope:"organization"},{fetcher:async(url)=>{requested=url;return new Response(fixture,{status:200});}});
 assert.match(requested,/html\.duckduckgo\.com/);
 assert.equal(result.total,2);
 assert.equal(result.results[0].url,"https://example.org/about");
 assert.equal(result.results[0].verification,"unverified");
 assert.equal(result.results[1].domain,"docs.example.net");
 assert.match(result.notice,/does not access private accounts/);
});

test("public search fails closed when provider is unavailable",async()=>{
 await assert.rejects(()=>searchGhostHuntPublicSources({query:"Example Org",scope:"organization"},{fetcher:async()=>new Response("",{status:503})}),/temporarily unavailable/);
});

test("public search rejects oversized provider responses",async()=>{
 await assert.rejects(()=>searchGhostHuntPublicSources({query:"Example Org",scope:"organization"},{fetcher:async()=>new Response("x".repeat(1_000_001))}),/size limit/);
});
test("public search reports provider timeouts instead of treating them as empty results",async()=>{
 await assert.rejects(()=>searchGhostHuntPublicSources({query:"Example Org",scope:"organization"},{fetcher:async()=>{const error=new Error("aborted");error.name="TimeoutError";throw error;}}),/longer than 25 seconds and timed out/);
});

test("public search falls back to Bing RSS when DuckDuckGo serves a challenge page",async()=>{
 let calls=0;
 const rss=`<rss><channel><item><title>Public reference</title><link>https://example.org/public</link><description>Published public information.</description></item></channel></rss>`;
 const result=await searchGhostHuntPublicSources({query:"Example Org",scope:"self-search"},{fetcher:async(url)=>{calls++;return calls===1?new Response("<html><title>DuckDuckGo</title><form>challenge captcha</form></html>",{status:200}):new Response(rss,{status:200});}});
 assert.equal(calls,2);
 assert.equal(result.provider,"Bing RSS fallback");
 assert.equal(result.total,1);
 assert.equal(result.results[0].url,"https://example.org/public");
});
test("public search reports an explicit error when the Bing fallback times out",async()=>{
 let calls=0;
 await assert.rejects(()=>searchGhostHuntPublicSources({query:"Example Org",scope:"organization"},{fetcher:async()=>{calls++;if(calls===1)return new Response("<html><title>DuckDuckGo</title><form>challenge captcha</form></html>",{status:200});const error=new Error("aborted");error.name="TimeoutError";throw error;}}),/primary search provider challenged the request and the fallback timed out/);
 assert.equal(calls,2);
});

test("public search does not turn an invalid Bing fallback response into zero matches",async()=>{
 let calls=0;
 await assert.rejects(()=>searchGhostHuntPublicSources({query:"Example Org",scope:"organization"},{fetcher:async()=>{calls++;return calls===1?new Response("<html><form>challenge captcha</form></html>",{status:200}):new Response("<rss><channel><item><title>Incomplete item</title></item></channel></rss>",{status:200});}}),/fallback search was unavailable/);
 assert.equal(calls,2);
});
