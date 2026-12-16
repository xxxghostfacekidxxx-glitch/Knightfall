import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const backend=read("backend/src/index.js");
const editor=read("public/profile-edit.html");
const profile=read("public/profile.js");
const highlights=read("public/profile-highlights.js");

test("profile layout saves keep legacy compatibility and accept the two new optional showcase sections",()=>{
 const start=backend.indexOf('if(url.pathname==="/api/profile/layout"');
 const end=backend.indexOf('if(url.pathname==="/api/profile"&&request.method==="PUT")',start);
 assert.ok(start>=0&&end>start,"profile layout route exists");
 const route=backend.slice(start,end);
 assert.match(route,/required=\["favorites","activity","updates","photos"\]/);
 assert.match(route,/allowed=\[\.\.\.required,"featured","achievements"\]/);
 assert.match(route,/layout\.length<required\.length\|\|layout\.length>allowed\.length/);
 assert.match(route,/required\.some\(id=>!ids\.includes\(id\)\)/);
 assert.match(route,/new Set\(ids\)\.size!==ids\.length/);
 assert.match(route,/typeof x\?\.visible!=="boolean"/);
});

test("profile editor defaults both showcase sections off but offers a one-click showcase preset",()=>{
 assert.match(editor,/featured:"Featured creations"/);
 assert.match(editor,/achievements:"Milestones and achievements"/);
 assert.match(editor,/\{id:"featured",visible:false\}/);
 assert.match(editor,/\{id:"achievements",visible:false\}/);
 assert.match(editor,/showcase:\[\["photos",true\],\["featured",true\],\["achievements",true\]/);
 assert.match(editor,/d\.layout\.length>=4&&d\.layout\.length<=6/);
 assert.match(editor,/layoutDefaults\.filter\(x=>!present\.has\(x\.id\)\)/);
 assert.match(editor,/Featured creations and milestone badges start hidden/);
});

test("public profiles honor saved showcase preferences and hide new sections by default",()=>{
 assert.match(profile,/featured:"#profile-featured"/);
 assert.match(profile,/achievements:"#profile-achievements"/);
 assert.match(profile,/else if\(id==="featured"\|\|id==="achievements"\)\{section\.hidden=true;\}/);
 assert.match(profile,/await window\.KnightfallProfileHighlights\?\.mount\(root,d\.user,ownProfile\)[\s\S]*?applyProfileLayout\(d\.profile_layout\)/);
 assert.match(highlights,/showcase\.id="profile-featured"/);
 assert.match(highlights,/achievements\.id="profile-achievements"/);
});

test("profile layout remains display-only and does not replace underlying privacy checks",()=>{
 assert.match(editor,/not the privacy of the underlying content/);
 assert.match(backend,/const owner=await requireUser\(request,env\)/);
 assert.match(backend,/Sign in to customize your layout/);
});
