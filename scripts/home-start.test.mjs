import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
const html=readFileSync("public/index.html","utf8");
const css=readFileSync("public/home-start.css","utf8");
test("Knightfall homepage has direct signup and a safe free first step",()=>{
  assert.match(html,/<title>Knightfall/);
  assert.match(html,/data-home-sign-in href="\/auth\.html\?mode=register&amp;next=%2Fwelcome\.html"/);
  assert.match(html,/id="start-here"/);
  assert.match(html,/href="#start-here"/);
  assert.match(html,/href="\/chaos-cartridge\.html"/);
  assert.match(html,/href="\/community\.html"/);
  assert.match(html,/href="\/mascot-pets\.html"/);
  assert.match(html,/Explore for free/);
  assert.match(html,/class="kf-skip-link" href="#start-here"/);
  assert.match(html,/Community Marketplace \(coming soon\)/);
  // Guard against repeating the same visible route in multiple homepage sections.
  for(const target of ["/chaos-cartridge.html","/community.html","/mascot-pets.html"])
    assert.equal(html.split('href="'+target+'"').length-1,1,target);
  assert.doesNotMatch(html,/free premium|guaranteed earnings|buy now|checkout now/i);
});
test("all first-step destinations exist in Pages and are usable on mobile",()=>{
  for(const file of ["chaos-cartridge.html","community.html","mascot-pets.html","auth.html","welcome.html","home-start.css"])
    assert.ok(existsSync("public/"+file),file);
  assert.match(css,/@media\(max-width:740px\)/);
  assert.match(css,/focus-visible/);
});

test("first stops precede decorative galleries and the signup destination is a usable guide",()=>{
 const page=readFileSync("public/welcome.html","utf8");
 assert.ok(html.indexOf('id="start-here"')<html.indexOf('class="kf-egyptian-pavilion"'));
 assert.ok(html.indexOf('class="kf-realm-atlas"')<html.indexOf('class="kf-chaos-categories"'));
 assert.match(html,/id="start-here"[^>]*tabindex="-1"/);
 assert.match(page,/data-home-sign-in/);
 assert.match(page,/data-kf-access="member" hidden/);
 for(const route of ['/chaos-cartridge.html','/community.html','/mascot-pets.html#adoption-gallery','/profile.html','/messages.html','/miss-chaos-realm.html'])
  assert.ok(page.includes('href="'+route+'"'),route);
 assert.doesNotMatch(page,/\/ai-handoff\.html|\/eye-of-horus\.html|\/devil-tools\.html/);
});
