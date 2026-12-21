import test from "node:test";
import assert from "node:assert/strict";
import {GHOST_HUNT_CAPABILITIES,validateGhostHuntEvidenceReference,fingerprintGhostHuntEvidenceReference,verifyGhostHuntEvidenceFingerprint} from "./ghost-hunt-policy.mjs";

test("Ghost Hunt is owner-only, source-provenance focused, and has no covert tracking capability",()=>{
 assert.equal(GHOST_HUNT_CAPABILITIES.visibility,"Lord-Vader-only");
 assert.equal(GHOST_HUNT_CAPABILITIES.externalDisclosure,true);
 assert.match(GHOST_HUNT_CAPABILITIES.externalDisclosureDetails,/DuckDuckGo/);
 assert.equal(GHOST_HUNT_CAPABILITIES.integrations.agencyLocationFeed.available,false);
 assert.ok(GHOST_HUNT_CAPABILITIES.prohibited.includes("covert personal-device tracking"));
 assert.equal(GHOST_HUNT_CAPABILITIES.persistence,"disabled until a separately reviewed encrypted-storage and retention design is approved");
});

test("accepts a timestamped reference from an approved official source without claiming verification",()=>{
 const result=validateGhostHuntEvidenceReference({sourceUrl:"https://www.iowacourts.gov/court-records?ref=123",sourceType:"court-record",observedAt:"2026-12-09T09:00:00-06:00",publishedAt:"2026-12-08T12:00:00Z"});
 assert.equal(result.sourceHost,"iowacourts.gov");
 assert.equal(result.sourceUrl,"https://www.iowacourts.gov/court-records");
 assert.equal(result.observedAt,"2026-12-09T15:00:00.000Z");
 assert.equal(result.verification,"unverified");
 assert.equal(result.reviewRequired,true);
 const iowaDps=validateGhostHuntEvidenceReference({sourceUrl:"https://dps.iowa.gov/licensing",sourceType:"official-public-notice",observedAt:"2026-12-09"});
 assert.equal(iowaDps.sourceHost,"dps.iowa.gov");
});

test("accepts the exact official Iowa and Polk County domains linked in the Ghost Hunt source desk",()=>{
 const hosts=["iowacourts.state.ia.us","polkcountyiowa.gov","co.polk.ia.us","sos.iowa.gov","iowacriminalhistory.iowa.gov"];
 for(const host of hosts){
  const result=validateGhostHuntEvidenceReference({sourceUrl:`https://${host}/public-records`,sourceType:"other-public-record",observedAt:"2026-12-10"});
  assert.equal(result.sourceHost,host);
 }
 for(const host of ["records.iowacourts.state.ia.us","polkcountyiowa.gov.example.com","fake-co.polk.ia.us"]){
  assert.throws(()=>validateGhostHuntEvidenceReference({sourceUrl:`https://${host}/public-records`,sourceType:"other-public-record",observedAt:"2026-12-10"}));
 }
});

test("rejects nonofficial sources, insecure URLs, embedded credentials and unsupported source types",()=>{
 for(const input of [
  {sourceUrl:"http://iowacourts.gov/x",sourceType:"court-record",observedAt:"2026-12-09"},
  {sourceUrl:"https://example.com/x",sourceType:"court-record",observedAt:"2026-12-09"},
  {sourceUrl:"https://sub.iowacourts.gov/x",sourceType:"court-record",observedAt:"2026-12-09"},
  {sourceUrl:"https://user:pass@iowacourts.gov/x",sourceType:"court-record",observedAt:"2026-12-09"},
  {sourceUrl:"https://iowacourts.gov:8443/x",sourceType:"court-record",observedAt:"2026-12-09"},
  {sourceUrl:"https://iowacourts.gov/x",sourceType:"person-tracking",observedAt:"2026-12-09"},
  {sourceUrl:"https://iowacourts.gov/x",sourceType:"court-record",observedAt:"not-a-date"}
 ])assert.throws(()=>validateGhostHuntEvidenceReference(input));
});

test("rejects subject identifiers, coordinates, and narrative fields rather than accepting them",()=>{
 const input={sourceUrl:"https://iowacourts.gov/x",sourceType:"court-record",observedAt:"2026-12-09",name:"Example",phone:"5551234",latitude:41.5,longitude:-93.6,note:"private details"};
 assert.throws(()=>validateGhostHuntEvidenceReference(input),/Unexpected fields/);
});


test("creates a reproducible SHA-256 fingerprint and detects changed evidence metadata",async()=>{
 const input={sourceUrl:"https://iowacourts.gov/public-records?tracking=discarded",sourceType:"court-record",observedAt:"2026-12-09T09:00:00-06:00",publishedAt:"2026-12-08T12:00:00Z"};
 const result=await fingerprintGhostHuntEvidenceReference(input);
 assert.equal(result.integrity.algorithm,"SHA-256");
 assert.match(result.integrity.digest,/^[a-f0-9]{64}$/);
 assert.equal(result.integrity.stored,false);
 assert.equal(await verifyGhostHuntEvidenceFingerprint(input,result.integrity.digest),true);
 assert.equal(await verifyGhostHuntEvidenceFingerprint({...input,sourceType:"official-public-notice"},result.integrity.digest),false);
 assert.equal(await verifyGhostHuntEvidenceFingerprint(input,"not-a-digest"),false);
});
