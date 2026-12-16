import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const backend=read("backend/src/index.js");
const page=read("public/member-home.html");
const client=read("public/member-home.js");
const css=read("public/member-home.css");
const migration=read("backend/migrations/20261216_member_achievement_awards.sql");
const achievementRoute=backend.slice(backend.indexOf("// Member achievements are earned"),backend.indexOf("// Elgg-inspired activity stream"));

test("member achievements are authenticated and never accept client-supplied award or progress data",()=>{
 assert.match(backend,/url\.pathname==="\/api\/member\/achievements"&&request\.method==="GET"/);
 assert.match(backend,/url\.pathname==="\/api\/member\/achievements\/sync"&&request\.method==="POST"/);
 assert.match(backend,/const viewer=await requireUser\(request,env\)/);
 assert.match(backend,/member-achievement-sync/);
 assert.match(backend,/SELECT CASE WHEN length\(trim\(u\.bio\)\)/);
 assert.match(backend,/FROM friend_requests fr WHERE fr\.status='accepted'/);
 assert.match(backend,/FROM social_activity sa WHERE sa\.user_id=u\.id AND sa\.activity_type='status'/);
 assert.match(backend,/FROM social_group_members gm JOIN social_groups g/);
 assert.match(backend,/FROM threads t WHERE t\.user_id=u\.id/);
 assert.match(backend,/INSERT OR IGNORE INTO member_achievement_awards/);
 assert.match(backend,/await audit\(env,viewer,"member\.achievements\.awarded"/);
 assert.doesNotMatch(achievementRoute,/body\.(achievement|progress|count|user_id)/);
});

test("achievement ledger is additive, unique per member and cascades on account deletion",()=>{
 assert.match(migration,/CREATE TABLE IF NOT EXISTS member_achievement_awards/);
 assert.match(migration,/UNIQUE\(user_id, achievement_key\)/);
 assert.match(migration,/REFERENCES users\(id\) ON DELETE CASCADE/);
 assert.match(migration,/idx_member_achievement_awards_user/);
 assert.match(migration,/'circle_builder'/);
 assert.match(migration,/'madhouse_voice'/);
});

test("member home renders achievement data as text with bounded progress",()=>{
 assert.match(page,/id="member-home-achievements"/);
 assert.match(page,/id="member-home-achievement-grid"/);
 assert.match(page,/id="member-home-achievements-refresh"/);
 assert.match(client,/function renderAchievements\(payload\)/);
 assert.match(client,/textContent=String\(value\)/);
 assert.match(client,/Math\.max\(0,Math\.min\(100,Number\(achievement\.progress_percent\)\|\|0\)\)/);
 assert.match(client,/achievement\.earned_at/);
 assert.ok(client.includes('addEventListener("click",()=>refreshAchievements(true))'));
 assert.ok(client.includes("error.status===429"));
 assert.match(client,/Showing saved milestones/);
 assert.match(client,/request\(shouldSync\?"\/api\/member\/achievements\/sync":"\/api\/member\/achievements"/);
 assert.doesNotMatch(client,/\.innerHTML\s*=/);
 assert.doesNotMatch(client,/insertAdjacentHTML/);
 assert.match(css,/\.member-home-achievement-grid/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.doesNotThrow(()=>new vm.Script(client,{filename:"member-home.js"}));
});
