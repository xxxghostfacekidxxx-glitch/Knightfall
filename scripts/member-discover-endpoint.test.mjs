import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const worker=readFileSync("backend/src/index.js","utf8");
const client=readFileSync("public/members.js","utf8");

test("public member discovery uses a single-character SQLite LIKE escape",()=>{
 assert.ok(worker.includes('q.replace(/[%_]/g,"\\\\$&")'),"LIKE wildcard escaping must prefix each wildcard with one backslash");
 assert.equal((worker.match(/ESCAPE '\\\\'/g)||[]).length,4,"all four searchable fields must use the same one-character escape");
 assert.doesNotMatch(worker,/ESCAPE '\\\\\\\\'/,"SQLite ESCAPE must not receive a two-character backslash literal");
});

test("signed-out directory requests use the public all-members filter",()=>{
 assert.match(worker,/url\.searchParams\.get\("relationship"\)\|\|"all"/);
 assert.match(worker,/\["all","friends","following","not_connected"\]/);
 assert.ok(client.includes('/api/discover?q='));
 assert.ok(client.includes('+"&relationship=" + relationship'));
});

test("directory SQL binds the four search terms and pagination values",()=>{
 assert.match(worker,/\[like,like,like,like,limit,offset\]/);
 assert.match(worker,/u\.status='active'/);
 assert.match(worker,/AS is_grand_inquisitor/);
});
