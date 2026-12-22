import test from "node:test";
import assert from "node:assert/strict";
import {PUBLIC_PAGES,searchPublicPages,mapPublicSite} from "../backend/chaos-public-tools.mjs";
import {readFileSync,existsSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("Miss Chaos site index parses and contains nonduplicate working destinations",()=>{
 assert.ok(PUBLIC_PAGES.length>=15);
 const paths=PUBLIC_PAGES.map(x=>x.url);
 assert.equal(new Set(paths).size,paths.length);
 for(const page of PUBLIC_PAGES){
  assert.match(page.url,/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/);
  assert.ok(existsSync(new URL("../public"+page.url,import.meta.url)),page.url);
  assert.ok(page.title&&page.terms);
 }
 const find=term=>searchPublicPages({query:term}).map(x=>x.url);
 assert.ok(find("creator foundry").includes("/devil-tools.html"));
 assert.ok(find("miss chaos crucible").includes("/chaos-crucible.html"));
 assert.ok(find("game arcade").includes("/chaos-cartridge.html"));
 assert.ok(find("memo notes").includes("/memo-pad.html"));
 assert.ok(!paths.includes("/creator-foundry.html"));
 assert.ok(!paths.includes("/miss-chaos.html"),"private Miss Chaos must not appear in the public site index");
 for(const path of ["/social.html","/friends.html","/messages.html"])assert.ok(paths.includes(path),path);
 const siteMap=mapPublicSite({});
 const mapUrls=siteMap.groups.flatMap(group=>group.items.map(item=>item.url));
 assert.ok(mapUrls.includes("/social.html"));
 assert.ok(mapUrls.includes("/friends.html"));
 assert.ok(mapUrls.includes("/messages.html"));
 assert.ok(mapUrls.every(path=>paths.includes(path)), "site map must use only catalogued destinations");
});
test("site index must remain source-parseable for the deployed Worker",()=>{
 const raw=read("backend/chaos-public-tools.mjs");
 assert.match(raw,/export const PUBLIC_PAGES/);
 const chat=read("public/miss-chaos.js");
 assert.match(chat,/const pagePath=location\.pathname/);
 assert.match(chat,/page_path:pagePath/);
 const backend=read("backend/src/index.js");
 assert.match(backend,/describePublicPage\(\{path:typeof body\.page_path/);
 assert.match(backend,/UNTRUSTED CURRENT PAGE HINT/);
 assert.doesNotMatch(backend,/page_path.*(?:requireUser|isAdmin|role=)/);
 assert.doesNotMatch(raw,/\}\s*\n\s*\{title:/,"site catalog objects require commas to avoid Worker syntax failures");
});

test("new knowledge sections are discoverable through Miss Chaos",()=>{for(const [query,path] of [["nietzsche","/nietzsche.html"],["hieroglyphs","/languages.html"],["kemet","/egyptian-civilization.html"],["goetia","/grimoire-archives.html"],["theban cipher","/theban-translator.html"]])assert.ok(searchPublicPages({query}).some(x=>x.url===path),query);});
