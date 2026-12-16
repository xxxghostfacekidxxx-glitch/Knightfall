import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const page=read("public/admin.html");
const client=read("public/member-experience-metrics.js");
const css=read("public/admin.css");

test("member experience report is inside the admin Business Metrics workspace",()=>{
 assert.match(page,/<section id="member-experience-metrics" class="member-experience-metrics"/);
 assert.match(page,/id="member-experience-metrics-summary"/);
 assert.match(page,/id="member-experience-cohorts"/);
 assert.match(page,/id="refresh-member-experience-metrics"/);
 assert.match(page,/member-experience-metrics\.js/);
 assert.match(page,/KnightfallMemberExperienceMetrics\?\.load\(\)/);
});

test("member experience client renders only aggregates using safe text nodes",()=>{
 assert.match(client,/\/api\/admin\/member-experience-metrics/);
 assert.match(client,/credentials:"include"/);
 assert.match(client,/cache:"no-store"/);
 assert.match(client,/document\.createElement/);
 assert.match(client,/\.textContent=/);
 assert.match(client,/Suppressed \(<5\)/);
 assert.match(client,/members_seen_7d/);
 assert.match(client,/members_seen_30d/);
 assert.match(client,/public_community_contributors_7d/);
 assert.match(client,/seven_plus_day_return/);
 assert.match(client,/thirty_plus_day_return/);
 assert.match(client,/function suppressReturnBucket\(bucket\)/);
 assert.match(client,/notReturned=eligible-returned/);
 assert.match(client,/return returned<5\|\|notReturned<5/);
 assert.match(client,/Suppressed \(<5 in a cell\)/);
 assert.doesNotMatch(client,/\.innerHTML\s*=/);
 assert.doesNotMatch(client,/insertAdjacentHTML/);
 assert.doesNotMatch(client,/email|username|user_id|display_name/i);
});

test("responsive report layout supports small screens and reduced information density",()=>{
 assert.match(css,/\.member-retention-grid/);
 assert.match(css,/@media\(max-width:620px\)/);
 assert.match(css,/\.member-retention-cohorts/);
});
