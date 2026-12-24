// Audit site-wide CSS and legacy arcade paths before removing public assets.
// Source files that import a CSS file dynamically still count as active users.
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative, dirname, extname, basename, posix } from "node:path";

const publicDir = new URL("../public/", import.meta.url).pathname;
const sources = [];
const publicPaths = new Set();
const css = [];
const pageLinks = [];
const textExtensions = new Set([".html", ".js", ".mjs", ".css", ".json", ".jsonc", ".webmanifest", ".svg", ".xml"]);
const walk = async dir => {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const absolute = join(dir, entry.name);
    if (entry.isDirectory()) await walk(absolute);
    else if (entry.isFile()) {
      const path = relative(publicDir, absolute).replaceAll("\\", "/");
      publicPaths.add(path);
      const ext = extname(entry.name).toLowerCase();
      if (!textExtensions.has(ext)) continue;
      const info = await stat(absolute);
      if (info.size > 4 * 1024 * 1024) continue;
      const body = await readFile(absolute, "utf8");
      sources.push({ path, body });
      if (ext === ".css" && dirname(path) === ".") css.push(path);
      if (ext === ".html") {
        for (const [,href] of body.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi)) {
          if (/\/(?:arcade-vault|arcade-30-games|arcade-card-board)\.html(?:[?#]|$)/.test(href))
            pageLinks.push({path,href});
        }
      }
    }
  }
};
await walk(publicDir);

const cssReferences = css.sort().map(path => {
  const filename = basename(path);
  const dependents = sources.filter(source => source.path !== path &&
    (source.body.includes("/" + filename) ||
     source.body.includes('"' + filename) ||
     source.body.includes("'" + filename) ||
     source.body.includes("`" + filename)))
    .map(source => source.path);
  return { css: path, references: dependents.length, users: dependents.slice(0, 8) };
});
// The old Gravewave overlay is kept as a dormant, opt-in compatibility asset.
 // Do not globally import it: that would override the approved Gothic theme.
 // All other zero-reference CSS files remain release blockers.
const intentionallyRetainedCss = new Set([
  // Keep embedded Miss Chaos CSS only as rollback material until owner
  // acceptance, encrypted backup/restore, and public-source review close.
  "miss-chaos.css",
  "miss-chaos-guide.css",
  "miss-chaos-radar.css"
]);
const retainedCss = cssReferences.filter(entry => entry.references === 0 && intentionallyRetainedCss.has(entry.css)).map(entry=>entry.css);
const orphanCandidates = cssReferences.filter(entry => entry.references === 0 && !intentionallyRetainedCss.has(entry.css)).map(entry => entry.css);

// Resolve literal references relative to their owner instead of matching any
// basename. Otherwise one game's style.css masks unrelated orphan files.
const nestedCss = [...publicPaths].filter(path => path.includes("/") && path.endsWith(".css")).sort();
const nestedOwners=new Set();
for(const {path,body} of sources){
 for(const [token] of body.matchAll(/(?<![\w./-])(?:\.{1,2}\/|\/)?(?:[\w.-]+\/)*[\w.-]+\.css(?![\w.-])/g)){
  const target=posix.normalize(token.startsWith("/")?token.slice(1):posix.join(posix.dirname(path),token));
  if(target!==path)nestedOwners.add(target);
 }
}
// The cabinet writes lang/<locale>/main.css dynamically at boot. Count only
// translated CSS backed by a real strings file and the actual loader.
const darkRoom="arcade/hosted/a-dark-room/";
const darkRoomIndex=sources.find(source=>source.path===darkRoom+"index.html")?.body||"";
const darkRoomLocales=darkRoomIndex.includes("'/main.css")&&darkRoomIndex.includes("lang/'+lang");
const isLocale=path=>darkRoomLocales&&/^arcade\/hosted\/a-dark-room\/lang\/[A-Za-z_]+\/main\.css$/.test(path)&&
 publicPaths.has(path.replace(/main\.css$/,"strings.js"));
// This script injects a link relative to the game document, not to script/.
const darkRoomEngine=sources.find(source=>source.path===darkRoom+"script/engine.js")?.body||"";
if(darkRoomEngine.includes('href="css/dark.css"'))nestedOwners.add(darkRoom+"css/dark.css");
const nestedUnused=nestedCss.filter(path=>!nestedOwners.has(path)&&!isLocale(path));
console.log("NESTED CSS FILES: " + nestedCss.length);
console.log("NESTED CSS ZERO-REFERENCE CANDIDATES (MANUAL REVIEW): " + JSON.stringify(nestedUnused));

console.log("ROOT CSS FILES: " + css.length);
console.log("APP SOURCE FILES SCANNED: " + sources.length);
console.log("CSS FILES WITH ZERO APP REFERENCES (REVIEW BEFORE DELETE): " + JSON.stringify(orphanCandidates));
console.log("INTENTIONALLY RETAINED OPT-IN CSS (NOT LOADED GLOBALLY): " + JSON.stringify(retainedCss));
console.log("HTML LINKS TO RETIRED ARCADE DIRECTORIES: " + JSON.stringify(pageLinks));
for (const record of cssReferences.filter(entry => entry.references <= 1)) {
  console.log("LOW-REFERENCE CSS: " + JSON.stringify(record));
}


const topLevelDuplicates = [], invalidTopLevelLinks = [];
const redirectFile = await readFile(join(publicDir, "_redirects"), "utf8");
const redirectAliases = new Set(redirectFile.split(/\r?\n/).map(x=>x.split(/\s+/)[0].replace(/^\//,"")));
for (const {path,body} of sources.filter(x=>/^[^/]+\.html$/.test(x.path))) {
  // Inline scripts can contain mutually exclusive templates; hidden anchors are not visible duplicates.
  const staticHtml=body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"");
  const links=[...staticHtml.matchAll(/<a\b([^>]*)>/gi)]
    .filter(m=>!/\bhidden(?:\s|=|$)/i.test(m[1]))
    .map(m=>m[1].match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1])
    .filter(Boolean);
  const counts = new Map();
  for (const link of links) {
    if (!link.startsWith("/") || link.startsWith("//")) continue;
    counts.set(link,(counts.get(link)||0)+1);
    const destination = link.split(/[?#]/)[0].replace(/^\//,"");
    if(!destination || destination.includes("$") || destination.startsWith("api/"))continue;
    if(!publicPaths.has(destination) && !publicPaths.has(destination+".html") &&
       !publicPaths.has(destination.replace(/\/$/,"")+"/index.html") && !redirectAliases.has(destination))
      invalidTopLevelLinks.push({page:path,href:link});
  }
  for(const [href,count] of counts){
    const categoriesStart=path==="index.html"?staticHtml.indexOf('<div class="kf-chaos-categories"'):-1;
    const atlasStart=path==="index.html"?staticHtml.indexOf('<section class="kf-realm-atlas"'):-1;
    const categoriesEnd=categoriesStart>=0?staticHtml.indexOf("</div>",categoriesStart):-1;
    const atlasEnd=atlasStart>=0?staticHtml.indexOf("</section>",atlasStart):-1;
    const categories=categoriesStart>=0&&categoriesEnd>categoriesStart?staticHtml.slice(categoriesStart,categoriesEnd):"";
    const atlas=atlasStart>=0&&atlasEnd>atlasStart?staticHtml.slice(atlasStart,atlasEnd):"";
    // Homepage category shortcuts and Realm Atlas cards are separate discovery
    // surfaces. Preserve both entry points, but only allow exactly one link in
    // each section so accidental copies inside either surface still fail CI.
    const intentionalHomeCrossNavigation=path==="index.html"&&count===2&&
      categories.includes(`href="${href}"`)&&atlas.includes(`href="${href}"`);
    const roleSplit=path==="devil-tools.html"&&href==="/mascot-pets.html"&&count===2&&
      body.includes('id="foundry-public-preview"')&&body.includes('id="workshop" class="hidden"');
    // These exact repeats serve distinct, named navigation surfaces rather
    // than accidental duplicated menus: breadcrumb + admin card, two board
    // entry cards, and the member-home hero + first-session checklist.
    const intentionalCrossSurface=
      path==="inquisitor-dashboard.html"&&count===2&&
        ((href==="/admin.html"&&body.includes('aria-label="Breadcrumb"')&&body.includes("Admin & delegated operations"))||
         (href==="/ai-handoff.html"&&body.includes("Between the Flames")&&body.includes("Celestial Sanctum")))||
      path==="member-home.html"&&href==="/account.html"&&count===2&&
        body.includes("member-home-hero-actions")&&body.includes("member-home-checklist");
    if(count>1&&!roleSplit&&!intentionalHomeCrossNavigation&&!intentionalCrossSurface)topLevelDuplicates.push({page:path,href,count});
  }
}
console.log("TOP-LEVEL REPEATED LOCAL LINKS (REVIEW): " + JSON.stringify(topLevelDuplicates));
console.log("TOP-LEVEL MISSING LOCAL TARGETS (REVIEW): " + JSON.stringify(invalidTopLevelLinks));

if (orphanCandidates.length || nestedUnused.length || pageLinks.length || invalidTopLevelLinks.length || topLevelDuplicates.length) {
  console.error("Navigation/CSS release guard failed: unused stylesheets, invalid destinations, duplicate visible links, or retired arcade links remain.");
  process.exitCode = 1;
}
