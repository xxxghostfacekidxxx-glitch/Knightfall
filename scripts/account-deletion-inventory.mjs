import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const wrangler=JSON.parse(read("backend/wrangler.jsonc"));
const index=read("backend/src/index.js");
const matrix=read("docs/ACCOUNT-DELETION-ERASURE-MATRIX-2026-11-15.md");
const api=read("backend/src/index.js");
const revocation=read("backend/src/account-access-revocation.js");

for(const bucket of wrangler.r2_buckets||[]){
 assert.ok(matrix.includes("R2 `"+bucket.binding+"`"),"erasure matrix must document R2 binding "+bucket.binding);
 assert.ok(index.includes("env."+bucket.binding),"R2 binding "+bucket.binding+" has no indexed source reference");
}
for(const namespace of wrangler.kv_namespaces||[]){
 assert.ok(matrix.includes("KV `"+namespace.binding+"`"),"erasure matrix must document KV namespace "+namespace.binding);
}
for(const binding of wrangler.durable_objects?.bindings||[]){
 assert.ok(matrix.includes("Durable Object `"+binding.name+"`"),"erasure matrix must document Durable Object "+binding.name);
}
assert.match(api,/status==="in_progress"[\s\S]*?revokeAccountAccess\(env\.DB,env\.SESSIONS,row\.user_id\)/);
assert.match(revocation,/DELETE FROM push_subscriptions WHERE user_id=\?/);
assert.match(revocation,/UPDATE ai_handoff_bridge_keys SET revoked_at=CURRENT_TIMESTAMP/);
assert.match(matrix,/This is \*\*access revocation only\*\*, not data erasure\./);
assert.match(matrix,/release status remains \\*\\*NOT COMPLETE\\*\\*/i);
assert.match(api,/Only in-progress or rejected statuses can be set here\. Completion requires verified data deletion\./);
console.log("Account-deletion storage inventory contract passed; full data erasure remains blocked pending approved retention and staging proof.");
