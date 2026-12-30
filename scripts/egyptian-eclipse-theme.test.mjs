import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
import {resolve} from "node:path";
import {THEME_CREW_PRESETS,themePlan} from "../backend/src/theme-crew.js";

const root=fileURLToPath(new URL("../",import.meta.url));
const read=path=>readFileSync(resolve(root,path),"utf8");
const base="/assets/knightfall/theme-collections/egyptian-eclipse/";
const pngs=JSON.parse(read("public/assets/knightfall/theme-collections/manifest.json")).assets.filter(a=>a.collection==="egyptian-eclipse");
const svg=JSON.parse(read("public/assets/knightfall/theme-collections/ornaments.json")).assets.filter(a=>a.collection==="egyptian-eclipse");
const sheet=read("theme-engine/src/compat/knightfall-public/egyptian-eclipse-theme.css"),forge=read("public/theme-crew-ui.js"),foundry=read("public/devil-tools.html");

test("Egyptian Eclipse exists as approved switchable, published and reversible realm preset",()=>{
 assert.ok(Object.hasOwn(THEME_CREW_PRESETS,"egyptian_eclipse"));
 assert.equal(THEME_CREW_PRESETS.egyptian_eclipse.name,"Egyptian Eclipse");
 assert.equal(themePlan("egyptian temple with turquoise and anubis").preset,"egyptian_eclipse");
 const known=read("public/theme-crew-runtime.js");
 assert.ok(known.includes('"egyptian_eclipse"'));
 assert.match(known,/kf_theme_preview/);
 const ui=read("public/theme-crew-ui.js");
 assert.match(ui,/egyptian_eclipse:"\/assets\/knightfall\/theme-collections\/egyptian-eclipse\/egyptian-eclipse-temple-gateway.ui-768.webp"/);
 assert.match(read("backend/src/theme-crew.js"),/expectedRevision!==state.revision/);
 assert.match(read("backend/src/theme-crew.js"),/acceptedAdminPartner\(env,user\)/);
});

test("canonical cascade has exactly one Egyptian module last, isolated from obsolete important selectors",()=>{
 const rootCss=read("theme-engine/src/compat/knightfall-public/theme.css");
 const imports=[...rootCss.matchAll(/@import\s+url\(["']?\.\/([^"'?)]+)(?:\?[^)"']*)?["']?\);/g)].map(m=>m[1]);
 assert.ok(imports.includes("egyptian-eclipse-theme.css"),"Original Egyptian theme CSS retained");
 assert.deepEqual(imports.slice(-4),["egyptian-eclipse-theme.css","knightfall-art-theme-variables.css","knightfall-art-theme-template.css","celestial-theme-presets.css"],
 "Original Egyptian palette must remain separate from the additional art-kit template");
 assert.equal(imports.filter(x=>x==="egyptian-eclipse-theme.css").length,1);
 assert.doesNotMatch(sheet,/!important\b/);
 assert.match(sheet,/data-kf-theme="egyptian_eclipse"/);
 assert.match(sheet,/:not\(\.profile-custom-theme\)/);
 assert.match(sheet,/:not\(\.kf-gameplay-page\)/);
 assert.doesNotMatch(sheet,/\bcanvas\s*\{/);
 assert.doesNotMatch(sheet,/\.message-bubble\s*\{/);
 const historic=read("public/theme-crew.css");
 assert.ok(!historic.includes('[data-kf-theme="egyptian_eclipse"]'),"Only named color recipes belong to Theme Crew");
 assert.ok(historic.includes(':is([data-kf-theme="blood_moon"],[data-kf-theme="verdant_crypt"],[data-kf-theme="iron_eclipse"],[data-kf-theme="royal_abyss"])'));
 assert.match(read("public/sw.js"),/THEME_ENGINE_PREFIX/);
 assert.match(read("public/sw.js"),/themeEngineAsset/);
 // The 4 full-resolution paintings should NOT be preloaded to every PWA installation.
 assert.doesNotMatch(read("public/sw.js"),/\/theme-collections\/egyptian-eclipse\/.*\.png/);
});

test("all four art scenes have lean display copies and unchanged archive originals",()=>{
 assert.equal(pngs.length,4);
 const roles=new Set(pngs.map(a=>a.role));
 assert.ok(roles.has("hero")&&roles.has("concept"));
 for(const entry of pngs){
  const path="public"+entry.path,bytes=readFileSync(resolve(root,path));
  assert.ok(existsSync(resolve(root,path)),path);
  assert.equal(bytes.length,entry.bytes);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),entry.sha256);
  const display=entry.path.replace(/\.png$/,".ui-768.webp");
  if(entry.path.includes("egyptian-eclipse-theme-preview")||entry.path.includes("egyptian-eclipse-temple-gateway"))
   assert.ok(sheet.includes(display)||forge.includes(display),"Selected Theme Forge artwork is not connected: "+display);
  assert.ok(existsSync(resolve(root,"public"+display)));
 }
 assert.ok(foundry.includes('id="theme-art-collection"'),"Creator Foundry exposes the original Theme Artwork Vault");
 assert.ok(foundry.includes('id="kf-theme-art-gallery"'),"Creator Foundry renders the original artwork gallery");
 assert.ok(forge.includes("egyptian_eclipse"),"Theme Forge offers the Egyptian Eclipse preset");
 assert.ok(sheet.includes('body.home-page[data-kf-theme="egyptian_eclipse"]'));
});

test("all eight original SVG roles appear in live Egyptian chrome, not just the Foundry gallery",()=>{
 assert.equal(svg.length,8);
 const expected=["header","frame","divider","corner","emblem","panel","button","side-rail"];
 assert.deepEqual(svg.map(x=>x.role).sort(),expected.sort());
 for(const a of svg){
  assert.ok(existsSync(resolve(root,"public"+a.path)),"Missing vector "+a.role);
  assert.ok(sheet.includes(a.path)||home.includes(a.path),"Unused live theme SVG: "+a.role);
  const raw=read("public"+a.path);
  assert.match(raw,/<svg\b/);assert.match(raw,/<title\b/);assert.match(raw,/<\/svg>/);
  assert.doesNotMatch(raw,/<script\b|<foreignObject\b|onload\s*=/i);
 }
 assert.match(sheet,/pointer-events:none/);
 assert.match(sheet,/@media\(max-width:580px\)/);
 assert.match(sheet,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(sheet,/@media\(forced-colors:active\)/);
});
