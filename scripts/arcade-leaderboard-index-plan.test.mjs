import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=readFileSync(new URL("../backend/src/index.js",import.meta.url),"utf8");
test("community leaderboard drives ranking from the existing ordered score index",()=>{
 assert.ok(source.includes("FROM arcade_high_scores s INDEXED BY idx_arcade_scores_leaderboard"));
 assert.ok(source.includes("CROSS JOIN users u ON u.id=s.user_id"));
 assert.ok(source.includes("ROW_NUMBER() OVER ("));
 assert.ok(source.includes("PARTITION BY s.game_key"));
});
