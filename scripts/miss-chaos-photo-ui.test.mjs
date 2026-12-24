import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const html=readFileSync(new URL("../public/miss-chaos.html",import.meta.url),"utf8");
test("legacy Knightfall Miss Chaos route safely redirects to the standalone private workspace",()=>{
 assert.match(html,/<meta name="robots" content="noindex,nofollow,noarchive">/);
 assert.match(html,/<meta http-equiv="refresh" content="0;url=https:\/\/miss-chaos\.ash-fall\.com\/">/);
 assert.match(html,/location\.replace\("https:\/\/miss-chaos\.ash-fall\.com\/"\)/);
 assert.match(html,/href="https:\/\/miss-chaos\.ash-fall\.com\/">Continue to the private workspace/);
 assert.doesNotMatch(html,/id="chaos-reference-photo"|id="chaos-reference-input"/,"The retired embedded chat UI must not return to Knightfall.");
});
