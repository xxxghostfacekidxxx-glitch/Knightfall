import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const ui=readFileSync(new URL("../public/miss-chaos-presence.js",import.meta.url),"utf8");
const css=readFileSync(new URL("../public/miss-chaos-presence.css",import.meta.url),"utf8");

test("floating composer keeps synchronous storage and layout reads out of keystrokes",()=>{
 const start=ui.indexOf('input.addEventListener("input",()=>{');
 const end=ui.indexOf('\n  input.addEventListener("blur"',start);
 assert.ok(start>=0&&end>start,"composer input listener exists");
 const handler=ui.slice(start,end);
 assert.match(handler,/scheduleDraftPersistence\(\)/);
 assert.match(handler,/scheduleComposerResize\(\)/);
 assert.doesNotMatch(handler,/sessionStorage\.setItem/);
 assert.doesNotMatch(handler,/scrollHeight/);
 assert.match(ui,/setTimeout\(persistDraftNow,350\)/);
 assert.match(ui,/input\.addEventListener\("blur",persistDraftNow\)/);
 assert.match(ui,/requestAnimationFrame\(\(\)=>\{/);
});

test("native content sizing is progressive enhancement with a measured fallback",()=>{
 assert.match(ui,/CSS\?\.supports\?\.\("field-sizing","content"\)/);
 assert.match(ui,/if\(nativeComposerSizing\|\|composerResizeFrame\)return/);
 assert.match(ui,/Math\.min\(input\.scrollHeight,110\)/);
 assert.ok(/field-sizing:\s*content/.test(css)||/knightfallthemeengine@[a-f0-9]+\/src\/compat\/knightfall-public\/miss-chaos-presence\.css/.test(css),"composer sizing must be in Theme Engine source or its generated bridge");
});
