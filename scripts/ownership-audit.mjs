import { getQaFixtureCookies, cleanupQaAuditFixtures } from "./qa-oidc-session.mjs";
const QA_HOST = "knightfall-api-qa.knightfall-450.workers.dev";
const configuredApi = new URL(process.env.KNIGHTFALL_QA_API_BASE_URL || "https://" + QA_HOST);
if (configuredApi.protocol !== "https:" || configuredApi.hostname !== QA_HOST || configuredApi.pathname !== "/" || configuredApi.search || configuredApi.hash) {
  throw new Error("Ownership audit is restricted to the isolated Knightfall QA Worker.");
}
const API = configuredApi.origin;
async function call(path, cookie, method="GET", body) {
  const h = {Cookie:cookie};
  if (body !== undefined) h["content-type"]="application/json";
  const r = await fetch(API+path,{method,redirect:"error",signal:AbortSignal.timeout(15000),headers:{Origin:"https://ash-fall.com",...h},body:body===undefined?undefined:JSON.stringify(body)});
  return {status:r.status,text:await r.text()};
}
function ok(r, codes, label) {
  if (!codes.includes(r.status)) throw new Error(label+" expected "+codes.join("/")+" got "+r.status+" "+r.text.slice(0,160));
  console.log("PASS",label,r.status);
}

const fixtureCookies = await getQaFixtureCookies();
for (const username of ["rogue_leader","night_stalker","shadow_command"]) {
  if (!fixtureCookies[username]) throw new Error("Missing ephemeral QA session for " + username + ".");
}
const member = fixtureCookies.rogue_leader;
const moderator = fixtureCookies.night_stalker;
const admin = fixtureCookies.shadow_command;

// QA databases may start without forum categories. Create a uniquely named, temporary
// category through the isolated admin route and always remove it after the thread test.
const cats = JSON.parse((await call("/api/categories",member)).text);
const existingAuditCategories = (cats.categories||[]).filter(category=>String(category.name||"").startsWith("Ownership Audit "));
let category_id = Number(existingAuditCategories[0]?.id || cats.categories?.[0]?.id);
let createdCategory = false;
if (!Number.isInteger(category_id)) {
  const categoryName = "Ownership Audit " + Date.now();
  const madeCategory = await call("/api/admin/categories",admin,"POST",{name:categoryName,description:"Temporary isolated ownership audit category",sort_order:9999});
  if (madeCategory.status !== 201) throw new Error("QA category setup failed: "+madeCategory.status+" "+madeCategory.text.slice(0,160));
  category_id = Number(JSON.parse(madeCategory.text).id);
  if (!Number.isInteger(category_id)) throw new Error("QA category creation returned no valid ID.");
  createdCategory = true;
}

let thread_id = null;
try {
  const made = await call("/api/threads",member,"POST",{title:"Ownership audit",body:"Automated test record.",category_id});
  if (made.status !== 201) throw new Error("thread create failed: "+made.status+" "+made.text.slice(0,160));
  thread_id = Number(JSON.parse(made.text).id);
  if (!Number.isInteger(thread_id) || thread_id < 1) throw new Error("thread create returned no valid ID.");

  ok(await call("/api/threads/"+thread_id,moderator,"PATCH",{title:"Changed"}),[403],"thread boundary");
  const post = await call("/api/threads/"+thread_id,member,"POST",{body:"Automated test post."});
  if (post.status !== 201) throw new Error("post create failed: "+post.status+" "+post.text.slice(0,160));
  const post_id = Number(JSON.parse(post.text).id);
  if (!Number.isInteger(post_id) || post_id < 1) throw new Error("post create returned no valid ID.");
  ok(await call("/api/posts/"+post_id,moderator,"PATCH",{body:"Changed"}),[403],"post boundary");
  ok(await call("/api/posts/"+post_id,moderator,"DELETE"),[403],"post delete boundary");
} finally {
  if (thread_id) ok(await call("/api/threads/"+thread_id,admin,"PATCH",{deleted:true}),[200],"cleanup soft-delete");
  const cleanupCategoryIds = [...new Set([...existingAuditCategories.map(category=>Number(category.id)),...(createdCategory?[category_id]:[])])].filter(id=>Number.isSafeInteger(id)&&id>0);
  const cleaned = await cleanupQaAuditFixtures({thread_id:thread_id||0,category_id:cleanupCategoryIds[0]||0});
  if (thread_id && cleaned.threads !== 1) throw new Error("QA cleanup did not permanently remove the audit thread.");
  if (cleanupCategoryIds.length && cleaned.categories !== 1) throw new Error("QA cleanup did not remove the temporary audit category.");
  for (const extraCategoryId of cleanupCategoryIds.slice(1)) {
    const extra = await cleanupQaAuditFixtures({category_id:extraCategoryId});
    if (extra.categories !== 1) throw new Error("QA cleanup did not remove a leftover audit category.");
  }
  console.log("PASS OIDC QA cleanup",JSON.stringify(cleaned));
}

// Verify the Die-ary is isolated by account and clean up the test entry even if an assertion fails.
const diaryTitle = "Ownership audit " + Date.now();
let diaryId = null;
try {
  const createdDiary = await call("/api/die-ary/entries", member, "POST", {title:diaryTitle, body:"Temporary automated privacy test entry."});
  if (createdDiary.status !== 201) throw new Error("Die-ary entry creation failed: " + createdDiary.status + " " + createdDiary.text.slice(0,160));
  diaryId = Number(JSON.parse(createdDiary.text).entry?.id);
  if (!Number.isInteger(diaryId) || diaryId < 1) throw new Error("Die-ary entry ID missing.");
  const memberEntries = await call("/api/die-ary/entries", member);
  if (memberEntries.status !== 200 || !JSON.parse(memberEntries.text).entries?.some(entry => Number(entry.id) === diaryId)) throw new Error("Owner cannot read their own Die-ary entry.");
  const moderatorEntries = await call("/api/die-ary/entries", moderator);
  if (moderatorEntries.status !== 200 || JSON.parse(moderatorEntries.text).entries?.some(entry => Number(entry.id) === diaryId)) throw new Error("Die-ary privacy failure: another account can see the entry.");
  ok(await call("/api/die-ary/entries/" + diaryId, moderator, "PATCH", {body:"Unauthorized edit attempt."}), [404], "other account denied Die-ary edit");
  ok(await call("/api/die-ary/entries/" + diaryId, moderator, "DELETE"), [404], "other account denied Die-ary delete");
  console.log("PASS Die-ary entries are isolated by account.");
} finally {
  if (diaryId) {
    ok(await call("/api/die-ary/entries/" + diaryId, member, "DELETE"), [200,404], "Die-ary privacy test soft-delete");
    const cleaned = await cleanupQaAuditFixtures({diary_id:diaryId});
    if (cleaned.diary_entries !== 1) throw new Error("QA cleanup did not permanently remove the audit Die-ary entry.");
    console.log("PASS OIDC Die-ary cleanup",JSON.stringify(cleaned));
  }
}

console.log("Isolated QA ownership audit completed; temporary thread, category and diary fixtures were removed from QA only.");
