import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const worker=readFileSync("backend/src/index.js","utf8");
const client=readFileSync("public/members.js","utf8");

 assert.ok(worker.includes('q.replace(/[%_]/g,"\\$&")'));
 assert.match(worker,/q\.replace\(\/\[%_\]\/g,"\\\\\$&"\)/);
 assert.equal((worker.match(/ESCAPE '\\\\'/g)||[]).length,4,"all four searchable fields must use the same one-character escape");
 assert.doesNotMatch(worker,/ESCAPE '\\\\\\\\'/,"SQLite ESCAPE must not receive a two-character backslash literal");
});

 assert.ok(client.includes('+"&relationship=" + relationship'));
 assert.match(worker,/url\.searchParams\.get\("relationship"\)\|\|"all"/);
 assert.match(worker,/\["all","friends","following","not_connected"\]/);
 assert.match(client,/\/api\/discover\?q=/);
 assert.match(client,/relationship=\" \+ relationship/);
});

test("directory SQL binds the four search terms and pagination values",()=>{
 assert.match(worker,/\[like,like,like,like,limit,offset\]/);
 assert.match(worker,/u\.status='active'/);
 assert.match(worker,/AS is_grand_inquisitor/);
});
