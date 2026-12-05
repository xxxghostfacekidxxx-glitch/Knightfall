import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=readFileSync(new URL("../backend/src/index.js",import.meta.url),"utf8");
const start=source.indexOf('if(url.pathname==="/api/arcade/scores"&&request.method==="GET")');
const end=source.indexOf('if(url.pathname==="/api/arcade/scores"&&request.method==="POST")',start);
const route=source.slice(start,end);
test("personal score history is scoped to the selected game when provided",()=>{
 assert.ok(route.includes("WHERE user_id=? AND game_key=?"));
 assert.ok(route.includes(".bind(user.id,game).all()"));
 assert.ok(route.includes("WHERE user_id=? ORDER BY updated_at DESC"));
});
test("public score query and mine-only authentication remain unchanged",()=>{
 assert.ok(route.includes('if(mineOnly&&!user)return json({error:"Sign in to load your saved scores."},401'));
 assert.ok(route.includes("if(!mineOnly)"));
 assert.ok(route.includes("return json({scores:rows.results||[],mine}"));
});
