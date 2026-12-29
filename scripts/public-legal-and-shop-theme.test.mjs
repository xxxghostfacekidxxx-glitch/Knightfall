// Release guard: protect legal/account surfaces and disabled-shop UI from the
// retired warm/brown theme while keeping deletion and payment notices intact.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const sources = {
  account: { html: new URL("../public/account.html", import.meta.url), style: new URL("../theme-engine/src/compat/knightfall-public/inline/account-inline-01.css", import.meta.url) },
  deletion: { html: new URL("../public/account-deletion.html", import.meta.url), style: new URL("../theme-engine/src/compat/knightfall-public/inline/account-deletion-inline-01.css", import.meta.url) },
  privacy: { html: new URL("../public/privacy.html", import.meta.url), style: new URL("../theme-engine/src/compat/knightfall-public/inline/privacy-inline-01.css", import.meta.url) },
  shop: { html: new URL("../public/cinder-shop.html", import.meta.url), style: null }
};
const legacy = /#(?:5b3028|15100f|ff9b81|49413d|56306b|553b2b|4b382b|15110e|57433a|e8d4c8|ffb0ed|ff80e5|e8b5f5|c6ff45|ff55d8)\b/i;
for (const [name, url] of Object.entries(sources)) {
  test(`${name} retains the Gothic Creator palette without legacy orange/brown or neon`, () => {
    const visual = url.style ? readFileSync(url.style, "utf8") : readFileSync(url.html, "utf8");
    assert.doesNotMatch(visual, legacy);
    assert.match(visual, /#(?:b25b68|c7a77c|ece1d3)/i);
  });
}
test("account deletion still requires confirmation and warns about manual processing", () => {
  const account = readFileSync(sources.account.html, "utf8");
  const deletion = readFileSync(sources.deletion.html, "utf8");
  assert.match(account, /delete-confirm/);
  assert.match(deletion, /does not immediately erase your account/i);
  assert.match(deletion, /operator processing/i);
});
test("shop previews never expose enabled checkout while payment setup is pending", () => {
  const html = readFileSync(sources.shop.html, "utf8");
  assert.match(html, /purchases are not available yet/i);
  assert.match(html, /support\.html/);
  const buttons = [...html.matchAll(/<button\b[^>]*>/gi)].map(x=>x[0]);
  assert.ok(buttons.length >= 1);
  // Order-status lookup is an account action, not a purchase; keep it usable.
  assert.ok(buttons.some(button => /id="check-orders"/.test(button)));
  for (const button of buttons.filter(button => !/id="check-orders"/.test(button))) {
    assert.match(button, /\bdisabled\b/i);
  }
});

test("public community shop directory cannot imply live payment processing",()=>{
 const directory=readFileSync(new URL("../public/shops.html",import.meta.url),"utf8");
 const workspace=readFileSync(new URL("../public/my-shop.html",import.meta.url),"utf8");
 const api=readFileSync(new URL("../backend/src/shop-commerce.js",import.meta.url),"utf8");
 assert.match(directory,/Browse-only preview:/);
 assert.match(directory,/do not accept customer checkout or online payments yet/i);
 assert.doesNotMatch(directory,/LIVE COMMUNITY CATALOGS/);
 assert.match(workspace,/Live checkout and automatic supplier fulfillment are not enabled yet/i);
 assert.match(api,/checkout_enabled:false/);
});

test("public legal and deletion help links remain discoverable across shared footers",()=>{
 const nav=readFileSync(new URL("../public/nav.js",import.meta.url),"utf8");
 const terms=readFileSync(new URL("../public/terms.html",import.meta.url),"utf8");
 const deletion=readFileSync(sources.deletion.html,"utf8");
 const privacy=readFileSync(sources.privacy.html,"utf8");
 assert.match(nav,/\["\/privacy\.html","Privacy"\]/);
 assert.match(nav,/\["\/account-deletion\.html","Delete account"\]/);
 assert.match(nav,/<a href="\/privacy\.html">Privacy<\/a>/);
 assert.match(nav,/<a href="\/account-deletion\.html">Delete account<\/a>/);
 assert.match(terms,/href="\/account-deletion\.html"/);
 assert.match(deletion,/id="privacy-help-form"/);
 assert.match(privacy,/does not itself erase the account/i);
});
