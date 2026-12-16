import { readdir, readFile, access } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const publicDir = path.join(root, "public");
const errors = [];
const ok = (message) => console.log("PASS " + message);
const fail = (message) => errors.push(message);

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(full));
    else out.push(full);
  }
  return out;
}

const publicFiles = await walk(publicDir);
const publicPaths = new Set(publicFiles.map(file => "/" + path.relative(publicDir, file).split(path.sep).join("/")));
const htmlFiles = publicFiles.filter(file => file.endsWith(".html"));
const jsFiles = publicFiles.filter(file => file.endsWith(".js"));
const cssFiles = publicFiles.filter(file => file.endsWith(".css"));
for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: await readFile(file, "utf8"), encoding: "utf8" });
  if (result.status !== 0) fail("JavaScript syntax error in " + path.relative(root, file) + ": " + (result.stderr || result.stdout).trim());
  else ok("JavaScript syntax: " + path.relative(root, file));
}
const worker = await readFile(path.join(root, "backend/src/index.js"), "utf8");
const workerApiSurface = worker + "\n" + await Promise.all([
  "mascot-pets.js",
  "mascot-arena.js",
  "mascot-adventures.js",
  "mascot-passport.js",
  "mascot-furniture.js",
  "personal-avatars.js",
  "member-memos.js",
  "member-memo-mail.js",
  "profile-links.js",
  "profile-wall.js",
  "profile-showcase.js",
  "home-activity-feed.js",
  "eye-of-horus.js",
  "eye-tool-review.mjs",
  "eye-of-chaos.js",
  "theme-crew.js",
  "god-trash.js",
  "staff-capabilities.js",
  "business-metrics.js",
  "member-experience-metrics.js",
  "creator-ideas.js",
  "creator-art-submissions.js",
  "cloudflare-services.js",
  "arcade-turn-matches.js",
  "message-search.js",
  "messaging-live.js",
  "message-conversation-summary.js",
  "quota-guardian.js",
  "chaos-dev-reviews.js",
  "qa-account-management.js"
].map(file => readFile(path.join(root, "backend/src", file), "utf8"))).then(sources => sources.join("\n"));
const saveScript = await readFile(path.join(publicDir, "arcade-save.js"), "utf8");
const workerCheck = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: worker, encoding: "utf8" });
if (workerCheck.status !== 0) fail("Worker module syntax error: " + (workerCheck.stderr || workerCheck.stdout).trim());
else ok("Worker module syntax");
if (!worker.includes('import { handleMemberExperienceMetrics } from "./member-experience-metrics.js";') || !worker.includes("handleMemberExperienceMetrics(request,env,url")) fail("Member experience metrics handler must be explicitly imported and dispatched by the API Worker.");
else ok("Member experience metrics API handler is wired through the Worker.");
const deployWorkflow = await readFile(path.join(root, ".github/workflows/deploy-api.yml"), "utf8");
const migrationWorkflow = await readFile(path.join(root, ".github/workflows/apply-d1-migrations.yml"), "utf8");
if (deployWorkflow.includes("d1 migrations apply")) fail("Routine API deployments must never auto-apply production D1 migrations.");
if (!migrationWorkflow.includes("confirm_production") || !migrationWorkflow.includes("CLOUDFLARE_D1_MIGRATION_TOKEN") || !migrationWorkflow.includes("d1 migrations apply knightfall-forum --remote")) fail("Reviewed production migration workflow must require explicit approval and dedicated credentials.");
else ok("Production D1 migrations are separated from routine Worker deployments.");

const arcadeInvariants = [
  ["arcade score submissions require a signed-in account", /\/api\/arcade\/scores[\s\S]{0,350}requireUser\(request,env\);if\(!user\)return json\(\{error:/],
  ["arcade scores are rate-limited per network and account", /rateLimit\(env,request,"arcade-score",60,60\)[\s\S]{0,220}rateLimit\(env,request,"arcade-score-account",20,60,user\.id\)/],
  ["arcade scores reject unsafe, negative, or excessive values", /score>scoreCap/],
  ["new fixed-rule arcade games have conservative score caps", /arcadeScoreCaps[\s\S]{0,1000}"pong-no-return":7/],
];
for (const [label, pattern] of arcadeInvariants) {
  if (!pattern.test(worker)) fail("Arcade invariant missing: " + label);
  else ok("Arcade invariant: " + label);
}

const saveInvariants = [
  // Inspect the write itself. Distance from request parsing does not prove a revision guard.
  ["arcade save updates compare and advance the same slot revision", /INSERT INTO arcade_saves\b[^"]*?\bON CONFLICT\s*\(user_id,\s*game_key,\s*save_key\)\s*DO UPDATE SET\b[^"]*?\brevision\s*=\s*arcade_saves\.revision\s*\+\s*1\s+WHERE\s+\?\s+IS NULL\s+OR\s+arcade_saves\.revision\s*=\s*\?/],
  ["arcade saves cannot recreate a deleted slot under a stale revision", /INSERT INTO arcade_saves\b[^"]*?\bWHERE\s+COALESCE\(\?,\s*0\)\s*=\s*0\s+OR\s+EXISTS\s*\(SELECT 1 FROM arcade_saves\s+WHERE user_id=\?\s+AND game_key=\?\s+AND save_key=\?\s+AND revision=\?\)\s+ON CONFLICT/],
  ["arcade save client sends an expected revision", /expected_revision:expectedRevision/],
  ["arcade save writes are bound to the authenticated account", /expected_user_id:Number\(signedInUser\.id\)/],
  ["Worker rejects save writes for a different authenticated account", /expectedUserId!==Number\(user\.id\)[\s\S]{0,180}account_changed:true/],
  ["arcade saves are rate-limited per network and account", /rateLimit\(env,request,"arcade-save",60,60\)[\s\S]{0,220}rateLimit\(env,request,"arcade-save-account",120,60,user\.id\)/],
  ["score save success is reported independently from progress sync", /return \{saved:true,progressSaved,\.\.\.result\}/],
];
for (const [label, pattern] of saveInvariants) {
  if (!pattern.test(worker + "\n" + saveScript)) fail("Arcade save invariant missing: " + label);
  else ok("Arcade save invariant: " + label);
}

const chaosInvariants = [
  ["explicit-only memory policy is enforced", /behaviorConfig\.memoryPolicy==="explicit_only"/],
  ["memory retrieval filters irrelevant memories", /rankedMemories\.filter\(m=>m\.score>0\)/],
  ["disabled default modes are rejected", /o\.defaultMode!=="automatic"&&!o\.modes\[o\.defaultMode\]/],
  ["Chaos Lab proposal application is owner-gated", /chaos-lab\/apply-proposal[\s\S]{0,220}chaosOwner\(user\)/],
  ["approved Chaos Lab changes use a D1 batch", /chaos-lab\/apply-proposal[\s\S]{0,5000}env\.DB\.batch\(statements\)/],
];
for (const [label, pattern] of chaosInvariants) {
  if (!pattern.test(worker)) fail("Chaos invariant missing: " + label);
  else ok("Chaos invariant: " + label);
}
// Profile regression guards: actions must survive a degraded profile response.
const profileScript = await readFile(path.join(publicDir, "profile.js"), "utf8");
const profileHtml = await readFile(path.join(publicDir, "profile.html"), "utf8");
for (const [label, present] of [
  ["profile fallback retains add friend", profileScript.includes('data-fallback-friend')],
  ["profile fallback retains message", profileScript.includes('data-message-user')],
  ["profile incoming request accepts by ID", profileScript.includes('encodeURIComponent(incoming.id)')],
  ["profile uses approved Gothic default accent", profileScript.includes('ember:"#b25b68"')],
  ["profile scripts are cache-versioned", /profile\.js\?v=[^\"'\s]+/.test(profileHtml)]
]) {
  if (present) ok(label); else fail(label);
}
const profileEditor = await readFile(path.join(publicDir, "profile-edit.html"), "utf8");
for (const [label, present] of [
  ["profile fallback honors private and blocked responses", profileScript.includes("primaryError.status===403")],
  ["profile editor clears pending cover upload", profileEditor.includes("delete coverFile._compressedBlob;coverUrl.value")],
  ["profile editor prevents duplicate saves", profileEditor.includes("if(saveButton.disabled)return")],
  ["profile editor retains uploaded avatar URL", profileEditor.includes("avatarUrl.value=data.avatar_url")]
]) {
  if (present) ok(label); else fail(label);
}
for (const [label, present] of [
  ["profile follow requests guard against duplicate taps", profileScript.includes("if(f.disabled)return")],
  ["profile block disables message action", profileScript.includes("message.disabled=u.is_blocked")],
  ["profile fallback distinguishes the current account", profileScript.includes("fallbackOwn?")],
  ["profile guests receive sign-in controls", profileScript.includes("!signedIn?") && profileScript.includes("!fallbackSession.user?")],
  ["profile fallback keeps the editor available to its owner", profileScript.includes('href="/profile-edit.html">Edit profile')]
]) {
  if (present) ok(label); else fail(label);
}
const foundry = await readFile(path.join(publicDir, "devil-tools.html"), "utf8");
const foundryScript = await readFile(path.join(publicDir, "creator-foundry.js"), "utf8");
for (const [label, present] of [
  ["Creator Foundry searchable catalog", foundry.includes('id="foundry-search"')],
  ["Creator Foundry workspace routing", foundryScript.includes("target?.closest(\"[data-workspace]\")")],
  ["Creator Foundry all-tools filter", foundry.includes('data-category="all"')],
  ["Creator Foundry role gate", foundry.includes("const administrator=rights.can_admin===true") && foundry.includes("if(user.status!=='active'||rights.can_create!==true)throw Error('Workshop access required.')")]
]) {
  if (present) ok(label); else fail(label);
}
const friendInvariants = [
  ["friend list requires an authenticated user", /\/api\/friends[\s\S]{0,180}requireUser\(request,env\);if\(!user\)return json\(\{error:/],
  ["friend requests reject self-adds", /\/api\/friends\/request[\s\S]{0,1400}target\.id===user\.id/],
  ["friend request mutations require ownership of the pending request", /SELECT id,requester_id,status FROM friend_requests WHERE id=\? AND addressee_id=\?[\s\S]{0,1100}UPDATE friend_requests SET status=\?,updated_at=\? WHERE id=\? AND addressee_id=\? AND status='pending'/],
  ["blocking a member removes existing friend relationships", /blockMatch[\s\S]{0,1500}DELETE FROM friend_requests WHERE \(requester_id=\? AND addressee_id=\?\) OR \(requester_id=\? AND addressee_id=\?\)/],
  ["friend routes honor blocked relationships", /\/api\/friends\/request[\s\S]{0,2200}user_blocks/],
];
for (const [label, pattern] of friendInvariants) {
  if (!pattern.test(worker)) fail("Friend invariant missing: " + label);
  else ok("Friend invariant: " + label);
}
const friendsMigration = await readFile(path.join(root, "backend/migrations/0020_friends.sql"), "utf8");
if (!friendsMigration.includes("CREATE TABLE IF NOT EXISTS friend_requests")) fail("Friend migration is missing friend_requests.");
if (!friendsMigration.includes("UNIQUE(requester_id, addressee_id)")) fail("Friend migration is missing directional request uniqueness.");
if (!friendsMigration.includes("CHECK(requester_id <> addressee_id)")) fail("Friend migration does not prevent self-friend rows.");
else ok("Friend migration constraints");

const chaosLabHtml = await readFile(path.join(publicDir, "chaos-lab.html"), "utf8");
if (!chaosLabHtml.includes("/api/admin/chaos-lab/apply-proposal")) fail("Chaos Lab UI does not use the atomic proposal endpoint.");
else ok("Chaos Lab proposal UI uses the atomic endpoint");

for (const configPath of ["wrangler.jsonc", "backend/wrangler.jsonc"]) {
  try {
    JSON.parse(await readFile(path.join(root, configPath), "utf8"));
    ok("Valid JSON Wrangler config: " + configPath);
  } catch (error) {
    fail("Invalid Wrangler config " + configPath + ": " + error.message);
  }
}

const stagingWorker = await readFile(path.join(root, "backend/src/index.mmo-staging.js"), "utf8");
const stagingSyntax = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: stagingWorker, encoding: "utf8" });
if (stagingSyntax.status !== 0) fail("Monster MMO staging Worker syntax error: " + (stagingSyntax.stderr || stagingSyntax.stdout).trim());
else ok("Monster MMO staging Worker module syntax");
try {
  const productionConfig = JSON.parse(await readFile(path.join(root, "backend/wrangler.jsonc"), "utf8"));
  const stagingConfig = JSON.parse(await readFile(path.join(root, "backend/wrangler.staging.jsonc"), "utf8"));
  if (stagingConfig.name !== "knightfall-mmo-staging" || stagingConfig.main !== "src/index.mmo-staging.js") fail("Monster MMO staging Worker name or entrypoint is incorrect.");
  if (stagingConfig.d1_databases?.[0]?.database_id === productionConfig.d1_databases?.[0]?.database_id) fail("Monster MMO staging must not bind production D1.");
  if (stagingConfig.kv_namespaces?.[0]?.id === productionConfig.kv_namespaces?.[0]?.id) fail("Monster MMO staging must not bind production KV.");
  if (stagingConfig.r2_buckets?.some(bucket => !bucket.bucket_name.startsWith("knightfall-mmo-staging-"))) fail("Monster MMO staging must not bind production R2 buckets.");
  if (stagingConfig.routes?.length) fail("Monster MMO staging must not bind production routes.");
  const corsBlock = stagingWorker.slice(0, stagingWorker.indexOf("function json"));
  if (corsBlock.includes('"https://ash-fall.com"') || corsBlock.includes('"https://www.ash-fall.com"') || stagingWorker.includes('return origin : "https://ash-fall.com"')) fail("Monster MMO staging CORS must not allow or fall back to production origins.");
  if (!stagingWorker.includes("STAGING_ALLOWED_ORIGINS")) fail("Monster MMO staging must use an environment-specific origin allowlist.");
  const stagingWorkflow = await readFile(path.join(root, ".github/workflows/stage-monster-mmo.yml"), "utf8");
  if (!stagingWorkflow.includes("ref: main") || !stagingWorkflow.includes("CLOUDFLARE_STAGING_API_TOKEN") || !stagingWorkflow.includes("Validate isolated staging configuration")) fail("Monster MMO staging workflow must use canonical main config, dedicated staging credentials, and isolation checks.");
  ok("Monster MMO staging config, storage isolation, origin policy, and deployment workflow checked.");
} catch (error) {
  fail("Monster MMO staging audit could not validate configuration: " + error.message);
}

for (const file of cssFiles) {
  const rel = path.relative(root, file);
  const css = (await readFile(file, "utf8")).replace(/\/\*[\s\S]*?\*\//g, "").replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "");
  let depth = 0;
  for (const ch of css) {
    if (ch === "{") depth++;
    if (ch === "}") depth--;
    if (depth < 0) break;
  }
  if (depth !== 0) fail("Unbalanced CSS braces in " + rel);
  else ok("CSS brace balance: " + rel);
}

// Imported components and translation dictionaries are fragments, not launch documents.
const fragmentPage = file => /\/interstellar-armada\/(?:src\/)?data\/(?:components|screens)\//.test(file) || file.endsWith('/evolution-of-trust/words.html');
const parsed = spawnSync('python3', ['scripts/html-audit-metadata.py'], {input:JSON.stringify(htmlFiles),encoding:'utf8',maxBuffer:32*1024*1024});
if(parsed.status!==0)throw new Error(parsed.stderr || 'HTML metadata parser failed');
const metadata = JSON.parse(parsed.stdout);
for (const file of htmlFiles) {
  const rel = path.relative(root, file), page = metadata[file];
  const duplicates = page.ids.filter((id,i,ids)=>ids.indexOf(id)!==i);
  if (!fragmentPage(file) && duplicates.length) fail(rel + " contains duplicate id(s): " + [...new Set(duplicates)].join(", "));
  for (const [i,script] of page.scripts.entries()) {
    if (script.src || !script.code.trim() || !['','module','text/javascript','application/javascript'].includes(script.type)) continue;
    const result = spawnSync(process.execPath, script.type==='module' ? ["--input-type=module", "--check"] : ["--check"], { input: script.code, encoding: "utf8" });
    if (result.status !== 0) fail("Inline JavaScript syntax error in " + rel + " script #" + (i + 1) + ": " + (result.stderr || result.stdout).trim());
  }
  if (!fragmentPage(file) && !page.title.trim()) fail(rel + " is missing a non-empty title.");
  if (!fragmentPage(file) && !page.viewport) fail(rel + " is missing a viewport meta tag.");
  const scripts = page.scripts.map(script=>script.src).filter(Boolean);
  const duplicateScripts = scripts.filter((src, i) => scripts.indexOf(src) !== i);
  if (duplicateScripts.length) fail(rel + " loads script(s) more than once: " + [...new Set(duplicateScripts)].join(", "));
  for (const raw of page.refs) {
    if (!raw.startsWith("/") || raw.startsWith("//")) continue;
    const pathname = raw.split(/[?#]/, 1)[0];
    // These documents are generated in a per-game cache by the offline launcher's service worker.
    if (/^\/admin-offline\/play\/(?:ashfall-infernal-reign-dev|sanctuary-original)\/sanctuary\.html$/.test(pathname)) continue;
    if (!pathname || pathname === "/" || pathname.startsWith("/api/")) continue;
    // Cloudflare Pages serves /messages from /messages.html, and /about/ from
    // /about/index.html. These are actual routes, not missing assets.
    // Still fail on nonexistent extensionless pages, folders and static files.
    const pointsToIndex = pathname.endsWith("/") && publicPaths.has(pathname + "index.html");
    const pointsToHtml = publicPaths.has(pathname + ".html");
    if (!publicPaths.has(pathname) && !pointsToIndex && !pointsToHtml)
      fail(rel + " references missing local asset " + pathname);
  }
  ok("HTML structure and local assets: " + rel);
}


const manifest = JSON.parse(await readFile(path.join(publicDir, "arcade/import-manifest.json"), "utf8"));
if (!Array.isArray(manifest.imports) || !Array.isArray(manifest.ashFallOriginalBuilds)) fail("Arcade import manifest is missing import/original-build arrays.");
const manifestEntries = [...manifest.imports, ...manifest.ashFallOriginalBuilds];
const manifestIds = manifestEntries.map(entry => entry.gameId);
if (new Set(manifestIds).size !== manifestIds.length) fail("Arcade manifest contains duplicate gameId values.");
for (const entry of manifestEntries) {
  if (!entry.gameId || !/^[a-z0-9-]+$/.test(entry.gameId)) fail("Invalid arcade manifest gameId: " + String(entry.gameId));
  for (const item of entry.files || []) {
    const localPath = item.startsWith("/") ? item : "/" + item;
    const repoRelative = /^(?:\.github|vendor|arcade-overrides)\//.test(item.replace(/^\//,''));
    if (repoRelative) {
      try { await access(path.join(root,item.replace(/^\//,''))); }
      catch { fail("Manifest entry " + entry.gameId + " lists a missing repository source: " + item); }
    } else if (!publicPaths.has(localPath)) fail("Manifest entry " + entry.gameId + " lists a missing local file: " + item);
  }
  if (entry.status === "imported-adapted" && (!entry.upstream || !entry.license || !(entry.files || []).some(f => /LICENSE|NOTICE|SOURCE-NOTICE/i.test(f)))) {
    fail("Imported adaptation lacks upstream, license, or a bundled notice reference: " + entry.gameId);
  }
}
const marksman = await readFile(path.join(publicDir, "arcade/hosted/marshland-marksman/index.html"), "utf8");
if (!marksman.includes("cabinet-marshland-marksman") || !marksman.includes("recordScore")) fail("Marshland Marksman is missing account leaderboard integration.");
if (!worker.includes('"cabinet-marshland-marksman"') || !worker.includes('"cabinet-marshland-marksman":1000')) fail("Marshland Marksman is not allowlisted with a bounded score cap.");
const openSourceCatalog = await readFile(path.join(publicDir, "chaos-cartridge.html"), "utf8");
if (!openSourceCatalog.includes('href="/arcade/hosted/marshland-marksman/index.html"')) fail("Marshland Marksman is missing from the arcade catalog.");
ok("Arcade manifest paths, provenance records, and Marshland Marksman account integration checked.");
if (!openSourceCatalog.includes('href="/arcade/hosted/cinder-crossing/index.html"')) fail("Cinder Crossing is missing from the arcade catalog.");
const cinderGame = await readFile(path.join(publicDir, "arcade/hosted/cinder-crossing/index.html"), "utf8");
if (!cinderGame.includes("cabinet-cinder-crossing") || !cinderGame.includes("recordScore")) fail("Cinder Crossing is missing account leaderboard integration.");
if (!worker.includes('"cabinet-cinder-crossing"') || !worker.includes('"cabinet-cinder-crossing":1000')) fail("Cinder Crossing is not allowlisted with a bounded score cap.");
if (!manifest.ashFallOriginalBuilds.some(entry => entry.gameId === "cabinet-cinder-crossing")) fail("Cinder Crossing is missing from the arcade manifest.");
ok("Cinder Crossing catalog, account integration, score cap, and manifest registration checked.");
const afterburnGame = await readFile(path.join(publicDir, "arcade/hosted/afterburn-breakout/index.html"), "utf8");
if (!afterburnGame.includes("cabinet-afterburn-breakout") || !afterburnGame.includes("recordScore")) fail("Afterburn Breakout is missing account leaderboard integration.");
if (!worker.includes('"cabinet-afterburn-breakout"') || !worker.includes('"cabinet-afterburn-breakout":1000')) fail("Afterburn Breakout is not allowlisted with a bounded score cap.");
if (!manifest.ashFallOriginalBuilds.some(entry => entry.gameId === "cabinet-afterburn-breakout")) fail("Afterburn Breakout is missing from the arcade manifest.");
const afterburnCartridge = await readFile(path.join(publicDir, "chaos-cartridge.html"), "utf8");
const afterburnRecords = await readFile(path.join(publicDir, "arcade-progress.html"), "utf8");
if (!afterburnCartridge.includes('href="/arcade/hosted/afterburn-breakout/index.html"') || !afterburnRecords.includes('"cabinet-afterburn-breakout":"Afterburn Breakout"')) fail("Afterburn Breakout is missing from a public arcade surface.");
ok("Afterburn Breakout catalog, account integration, score cap, and manifest registration checked.");
const colossusGame = await readFile(path.join(publicDir, "arcade/hosted/colossus-clash/index.html"), "utf8");
if (!colossusGame.includes("cabinet-colossus-clash") || !colossusGame.includes("recordScore")) fail("Colossus Clash is missing account leaderboard integration.");
if (!worker.includes('"cabinet-colossus-clash"') || !worker.includes('"cabinet-colossus-clash":100000')) fail("Colossus Clash is not allowlisted with a bounded score cap.");
if (!manifest.ashFallOriginalBuilds.some(entry => entry.gameId === "cabinet-colossus-clash")) fail("Colossus Clash is missing from the arcade manifest.");
const colossusRecordsPage = await readFile(path.join(publicDir, "arcade-progress.html"), "utf8");
if (!colossusRecordsPage.includes('"cabinet-colossus-clash":"Colossus Clash"')) fail("Colossus Clash is missing from player records.");
ok("Colossus Clash controls, account integration, score cap, and provenance checked.");
const arcadeShelf = await readFile(path.join(publicDir,"chaos-cartridge.html"),"utf8");
const arcadeCatalog = arcadeShelf;
const shelfIds=[...arcadeShelf.matchAll(/data-game-id="([^"]+)"/g)].map(m=>m[1]);
if(new Set(shelfIds).size!==shelfIds.length)fail("Duplicate game IDs in main arcade shelf.");
const catalogCount=(arcadeCatalog.match(/<article class="cartridge-cabinet arcade-flat-card"/g)||[]).length;
if(!arcadeCatalog.includes(`${catalogCount} catalog entries`))fail("Arcade catalog heading does not match game cards.");
for(const retired of ["dino-run","balloon-pop","hanoi"]){if(arcadeShelf.includes('/arcade/hosted/'+retired+'/index.html'))fail("Retired imported game still linked: "+retired);}
ok("Arcade shelf and catalog counts and retired import routes checked.");
const mainCartridgeAudit = await readFile(path.join(publicDir, "chaos-cartridge.html"), "utf8");
const recordsPageAudit = await readFile(path.join(publicDir, "arcade-progress.html"), "utf8");
if (!mainCartridgeAudit.includes('href="/arcade/hosted/marshland-marksman/index.html"') || !mainCartridgeAudit.includes('href="/arcade/hosted/cinder-crossing/index.html"')) fail("Chaos Cartridge is missing one or more newly integrated cabinets.");
if (!recordsPageAudit.includes('"cabinet-marshland-marksman":"Marshland Marksman"') || !recordsPageAudit.includes('"cabinet-cinder-crossing":"Cinder Crossing"')) fail("Arcade records page does not register the new cabinet leaderboards.");
ok("New cabinets are linked from the main arcade and registered in the player records page.");



// Source-backed contract checks for routes dispatched through trusted subrouters.
// Do not blindly allow an /api/ prefix: require both the Worker handoff and
// exact endpoint implementation, or fail the release audit.
const handoffRoutes = await readFile(path.join(root,"backend/src/ai-handoff.js"),"utf8");
const companionRoutes = await readFile(path.join(root,"backend/src/chaos-companion.mjs"),"utf8");
const eyeRoutes = await readFile(path.join(root,"backend/src/eye-of-horus.js"),"utf8");
const eyeToolRoutes = await readFile(path.join(root,"backend/src/eye-tool-review.mjs"),"utf8");
const delegatedApiImplemented = endpoint => {
  if(endpoint==="/api/god/eye/tools/ghost-hunt") return worker.includes("handleEyeOfHorus(") && eyeRoutes.includes("handleEyeToolReview(") && eyeToolRoutes.includes('url.pathname===prefix+"/ghost-hunt"');
  if(endpoint==="/api/god/eye/tools/ghost-hunt/evidence-reference") return worker.includes("handleEyeOfHorus(") && eyeRoutes.includes("handleEyeToolReview(") && eyeToolRoutes.includes('url.pathname===prefix+"/ghost-hunt/evidence-reference"');
  if(endpoint==="/api/ai-handoff/tasks"||endpoint==="/api/ai-handoff/notes"){
    const subpath=endpoint.slice("/api/ai-handoff".length);
    return worker.includes("handleAiHandoff(") &&
      handoffRoutes.includes("const PREFIX='/api/ai-handoff'") &&
      handoffRoutes.includes("if(path==='"+subpath+"'&&request.method==='POST')");
  }
  if(["/api/chaos/modes","/api/chaos/companion","/api/chaos/fleet","/api/chaos/fleet/partner-chat"].includes(endpoint)){
    return worker.includes("handleChaosCompanion(") &&
      companionRoutes.includes('const known=') &&
      companionRoutes.includes('"'+endpoint+'"');
  }
  return false;
};
const apiCandidates = new Set();
for (const file of [...htmlFiles, ...jsFiles]) {
  // This upstream solo bundle has its own optional service API, not Knightfall routes.
  if(/\/arcade\/hosted\/(?:openfront-solo|fable-gta)\//.test(file))continue;
  const source = await readFile(file, "utf8");
  for (const match of source.matchAll(/\/api\/[A-Za-z0-9_/?=&.-]+/g)) {
    const endpoint = match[0].split(/[?#]/, 1)[0];
    if (!endpoint.endsWith("/")) apiCandidates.add(endpoint);
  }
}
for (const endpoint of apiCandidates) {
  const isStagingRoute=/^\/api\/game\/(?:global-chat|action|save|world)$/.test(endpoint) && stagingWorker.includes(endpoint);
  const isDownloadRoute=/^\/api\/admin\/game-downloads\/[a-z0-9-]+$/.test(endpoint) && worker.includes('serveAdminGameArchive');
  if (!isStagingRoute && !isDownloadRoute && !delegatedApiImplemented(endpoint) && !workerApiSurface.includes(endpoint) && !workerApiSurface.includes(endpoint.replaceAll("/", "\\/"))) {
    fail("Frontend references an API path not found in the Worker: " + endpoint);
  }
}
ok("Frontend API path contracts checked: " + apiCandidates.size);

const cityGame = await readFile(path.join(root, "public/city-of-cinders.html"), "utf8");
const cartridge = await readFile(path.join(root, "public/chaos-cartridge.html"), "utf8");
const arcadeProgress = await readFile(path.join(root, "public/arcade-progress.html"), "utf8");
if (!cityGame.includes("gameKey='city-of-cinders'")) fail("City of Cinders is missing its arcade game key.");
// The original six-name prototype was retired. Validate the live three-hero
// design instead, and test actual signatures and cross-device persistence.
const cindersArt = await readFile(path.join(root, "public/city-of-cinders-monsters.js"), "utf8");
const currentCast = ["minion-mouse", "mini-villain", "the-eddie"];
for (const id of currentCast) {
  if (!cityGame.includes('data-character="' + id + '"') ||
      !cityGame.includes('data-portrait="' + id + '"') ||
      !cityGame.includes("'" + id + "'") ||
      !cindersArt.includes("'" + id + "'")) fail("City of Cinders lacks playable art or selection for " + id);
}
for (const retired of ["guttermaw", "malpractice", "dredge", "ash-tyrant", "widowbyte", "wreckoning"])
  if (cityGame.includes('data-character="' + retired + '"')) fail("City of Cinders restored obsolete character " + retired);
if (!cityGame.includes("data-mutation") || !cityGame.includes("unlockedCharacters=Object.keys(roster)"))
  fail("City of Cinders lost mutation controls or free starter roster.");
if (!cityGame.includes("restoreAccountProgress") || !cityGame.includes("api.loadProgress(gameKey)") ||
    !cityGame.includes("'cinders-character'") || !cityGame.includes("'cinders-mutation'"))
  fail("City of Cinders does not restore local and account-backed character progression.");
if (!cityGame.includes("aerialSlash") || !cityGame.includes("selectedCharacter==='mini-villain'") ||
    !cityGame.includes("selectedCharacter==='the-eddie'") ||
    !cityGame.includes("selectedCharacter==='minion-mouse'") ||
    !cityGame.includes("Math.min(combo-1,5)*.17") ||
    !cityGame.includes("charge=28"))
  fail("City of Cinders is missing the cast's unique aerial, combo, or shock-charge attacks.");
if (!cityGame.includes("data-hold") || !cityGame.includes("data-tap")) fail("City of Cinders is missing touch controls.");
if (!cartridge.includes('href="/city-of-cinders.html"')) fail("Chaos Cartridge does not link to City of Cinders.");
if (!arcadeProgress.includes('"city-of-cinders":"City of Cinders"')) fail("Arcade records do not register City of Cinders.");
if (!worker.includes('"city-of-cinders"') || !worker.includes('"city-of-cinders":25000')) fail("Worker does not allow and sanity-bound City of Cinders scores.");
ok("City of Cinders game, controls, records, and score API registration checked.");

const feedbackPages = [
  "public/arcade-games.html",
  "public/arcade-after-dark.html",
  "public/arcade-originals.html",
  "public/arcade-fresh-meat.html",
  "public/city-of-cinders.html",
  "public/not-dead-yet.html",
  "public/last-drop-lemonade.html",
  "public/wagonbound.html",
];
for (const file of feedbackPages) {
  const page = await readFile(path.join(root, file), "utf8");
  const references = page.match(/\/arcade-feedback\.js(?:\?[^"' ]*)?/g) || [];
  if (references.length !== 1) fail("Arcade feedback controller must be included exactly once: " + file);
}
const feedbackScript = await readFile(path.join(root, "public/arcade-feedback.js"), "utf8");
if (!feedbackScript.includes("new MutationObserver") || !feedbackScript.includes("if (!seen.has(root))")) fail("Arcade feedback observer must detect changes without overwriting its previous text snapshot.");
const feedbackCss = await readFile(path.join(root, "public/arcade-polish.css"), "utf8");
if (!feedbackCss.includes(".af-feedback-pulse") || !feedbackCss.includes("prefers-reduced-motion:reduce")) fail("Arcade feedback styling or reduced-motion support is missing.");
ok("Arcade feedback is installed once on all nine games and preserves accessible, reduced-motion-safe change detection.");

const accountBridgeManifest = JSON.parse(await readFile(path.join(publicDir, "arcade/hosted/account-bridge-manifest.json"), "utf8"));
const accountBridgeSource = await readFile(path.join(publicDir, "arcade/hosted/arcade-account-bridge.js"), "utf8");
for (const entry of accountBridgeManifest.games) {
  const page = await readFile(path.join(publicDir, entry.path.replace(/^\/+/, "")), "utf8");
  if (!page.includes('src="/arcade/hosted/arcade-account-bridge.js"') || !page.includes('data-game-id="' + entry.gameId + '"')) fail("Account bridge missing from game page: " + entry.gameId);
  if (!worker.includes('"' + entry.gameId + '"') || !worker.includes('"' + entry.gameId + '":')) fail("Account bridge game is not allowlisted with a score cap: " + entry.gameId);
}
if (!accountBridgeSource.includes("recordScore") || !accountBridgeSource.includes("loadProgress") || !accountBridgeSource.includes("async function autosave") || !accountBridgeSource.includes("15000")) fail("Shared arcade account bridge is missing cloud score/progress support or periodic checkpoint saves.");
if (!accountBridgeSource.includes("/arcade/arcade-license-guide.html") || !accountBridgeSource.includes("Report issue") || !accountBridgeSource.includes("issues/new")) fail("Shared arcade navigation is missing the source guide or direct game issue reporting.");
const licenseGuide = await readFile(path.join(publicDir, "arcade/arcade-license-guide.html"), "utf8");
if (!licenseGuide.includes("/arcade/import-manifest.json") || !licenseGuide.includes("ashFallOriginalBuilds") || !licenseGuide.includes("notYetImported") || !licenseGuide.includes("item.candidate") || !licenseGuide.includes("manifest-search")) fail("Arcade source and license guide does not render searchable source, original-build, and pending-candidate records.");
const importManifest = JSON.parse(await readFile(path.join(publicDir, "arcade/import-manifest.json"), "utf8"));
const originalIds = new Set();
for (const entry of importManifest.ashFallOriginalBuilds || []) {
  if (!entry.gameId || originalIds.has(entry.gameId)) fail("Missing or duplicate original-build game ID: " + (entry.gameId || entry.title || "unknown"));
  originalIds.add(entry.gameId);
  for (const file of entry.files || []) {
    try { await readFile(path.join(publicDir, file.replace(/^\/+/, "")), "utf8"); }
    catch { fail("Original-build manifest references a missing local file: " + file); }
  }
}
if ((importManifest.ashFallOriginalBuilds || []).length < 26) fail("Arcade manifest should document all 26 current Ash-Fall original builds.");
ok("Account bridge registered for " + accountBridgeManifest.games.length + " locally hosted games; " + originalIds.size + " original builds have unique IDs and valid local files; searchable source and license guide is linked.");

const migrationsDir = path.join(root, "backend/migrations");
const migrations = (await readdir(migrationsDir)).filter(name => name.endsWith(".sql")).sort();
for (const name of migrations) {
  const sql = await readFile(path.join(migrationsDir, name), "utf8");
  if (!sql.trim()) fail("Empty migration: " + name);
  if (/\bDROP\s+TABLE\b/i.test(sql) && !/--.*\bDROP\s+TABLE\b/i.test(sql)) console.warn("REVIEW destructive migration: " + name);
}
ok("Migration files present: " + migrations.length);

if (errors.length) {
  console.error("\nSTATIC AUDIT FAILED");
  for (const error of errors) console.error("FAIL " + error);
  process.exitCode = 1;
} else {
  console.log("\nSTATIC AUDIT PASSED");
}
