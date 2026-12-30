import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {escapeMemberSearchTerm,normalizeMemberRelationship} from "../backend/src/member-discovery.js";

const worker=readFileSync("backend/src/index.js","utf8");
const client=readFileSync("public/members.js","utf8");

test("member discovery safely escapes backslash, percent and underscore search characters",()=>{
 assert.equal(escapeMemberSearchTerm("100%_\\test"),String.raw`100\%\_\\test`);
 assert.equal(escapeMemberSearchTerm(null),"");
 assert.equal(escapeMemberSearchTerm("plain text"),"plain text");
});

test("member discovery accepts only the four supported relationship filters",()=>{
 assert.equal(normalizeMemberRelationship(undefined),"all");
 assert.equal(normalizeMemberRelationship("ALL"),"all");
 assert.equal(normalizeMemberRelationship("friends"),"friends");
 assert.equal(normalizeMemberRelationship("following"),"following");
 assert.equal(normalizeMemberRelationship("not_connected"),"not_connected");
 assert.equal(normalizeMemberRelationship("everyone"),null);
 assert.equal(normalizeMemberRelationship("bogus"),null);
});

test("public directory route uses the tested helper and returns the Grand Inquisitor projection",()=>{
 assert.match(worker,/normalizeMemberRelationship\(url\.searchParams\.get\("relationship"\)\)/);
 assert.match(worker,/escapeMemberSearchTerm\(q\)/);
 assert.match(worker,/AS is_grand_inquisitor/);
 assert.ok(client.includes('/api/discover?q='));
 assert.ok(client.includes('+"&relationship=" + relationship'));
});
