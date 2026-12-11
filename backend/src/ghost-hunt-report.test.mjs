import test from "node:test";
import assert from "node:assert/strict";
import {buildGhostHuntReportHtml} from "../../public/ghost-hunt-report.mjs";

test("report renders entered fields and source provenance with clear limitations",()=>{
 const html=buildGhostHuntReportHtml({title:"Pickup briefing",caseReference:"REF-42",preparedFor:"County unit",preparedBy:"Analyst",reportDate:"2026-12-09",summary:"Observed public notice.",observations:"Reviewed on date shown.",sources:[{sourceType:"court-record",sourceUrl:"https://iowacourts.gov/public",sourceHost:"iowacourts.gov",observedAt:"2026-12-09T12:00:00.000Z",verification:"unverified",integrity:{digest:"a".repeat(64)}}]});
 assert.match(html,/Pickup briefing/);assert.match(html,/iowacourts\.gov/);assert.match(html,/not a digital signature/);assert.match(html,/unverified/);
});

test("report escapes user-provided markup",()=>{
 const html=buildGhostHuntReportHtml({title:"<script>alert(1)</script>",summary:"<img src=x onerror=alert(1)>",reportDate:"2026-12-09"});
 assert.doesNotMatch(html,/<script>alert/);assert.doesNotMatch(html,/<img src=x/);assert.match(html,/&lt;script&gt;/);assert.match(html,/&lt;img/);
});

test("report preserves search excerpts as unverified and escapes markup",()=>{
 const html=buildGhostHuntReportHtml({title:"Public-source brief",reportDate:"2026-12-11",sources:[{sourceType:"public-web-search lead · DuckDuckGo",sourceUrl:"https://example.org/about",sourceHost:"example.org",observedAt:"2026-12-11T10:00:00.000Z",verification:"unverified · search lead",searchExcerpt:"Official page says <script>alert(1)</script>"}]});
 assert.match(html,/Search-engine excerpt \(unverified, not the original source\)/);
 assert.match(html,/Official page says &lt;script&gt;/);
 assert.doesNotMatch(html,/<script>alert/);
});

test("report builds a timestamp-ordered chronology with distinct publication and observation events",()=>{
 const html=buildGhostHuntReportHtml({title:"Chronology",reportDate:"2026-12-11",sources:[
  {sourceType:"public-web-search lead",sourceHost:"later.example",observedAt:"2026-12-11T12:00:00.000Z",publishedAt:"2026-12-10T08:00:00.000Z"},
  {sourceType:"official record",sourceHost:"earlier.example",observedAt:"2026-12-09T12:00:00.000Z",publishedAt:null}
 ]});
 const published=html.indexOf("Published · Source 1");
 const observedEarlier=html.indexOf("Observed · Source 2");
 const observedLater=html.indexOf("Observed · Source 1");
 assert.ok(observedEarlier>=0&&published>observedEarlier&&observedLater>published);
 assert.match(html,/Publication dates are publisher-provided/);
});
