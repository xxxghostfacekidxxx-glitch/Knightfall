import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const source=readFileSync(new URL("../backend/src/index.js",import.meta.url),"utf8");
const start=source.indexOf('if(url.pathname==="/api/arcade/progress"');
const end=source.indexOf('if(request.method==="DELETE")',start);
const route=source.slice(start,end);

test("exact-slot cloud progress reads use the save primary key",()=>{
 assert.match(route,/const slot=url\.searchParams\.get\("save_key"\)/);
 assert.match(route,/slot!==null&&\(!game\|\|!\/\^\[a-z0-9_-\]\{1,40\}\$\/\.test\(slot\)\)/);
 assert.match(route,/WHERE user_id=\? AND game_key=\? AND save_key=\?/);
 assert.match(readFileSync(new URL("../public/arcade-save.js",import.meta.url),"utf8"),/&save_key=\+"\+encodeURIComponent\(saveKey\)/);
});

test("legacy game-wide and account-wide reads remain available when no slot is requested",()=>{
 assert.match(route,/WHERE user_id=\? AND game_key=\? ORDER BY updated_at DESC/);
 assert.match(route,/WHERE user_id=\? ORDER BY updated_at DESC LIMIT 200/);
});
