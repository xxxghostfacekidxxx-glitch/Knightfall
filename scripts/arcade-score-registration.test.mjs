import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const backend=readFileSync('backend/src/index.js','utf8');
const allowed=new Set(JSON.parse('['+backend.match(/const arcadeGames = new Set\(\[([^\]]+)/)[1]+']'));
const caps=JSON.parse('{'+backend.match(/const arcadeScoreCaps = \{([^}]+)/)[1]+'}');
const catalog=JSON.parse(readFileSync('public/arcade/catalog.json','utf8'));
const bridge=JSON.parse(readFileSync('public/arcade/hosted/account-bridge-manifest.json','utf8'));
test('every declared catalog score identity is registered with a bounded backend score',()=>{
 const ids=new Set(bridge.games.map(g=>g.gameId));
 for(const g of catalog.games){if(!g.route.startsWith('/'))continue;const html=readFileSync('public'+g.route.split(/[?#]/)[0],'utf8');for(const m of html.matchAll(/(?:recordScore\(|recordScore\?\.\(|data-game-id=)["']([^"']+)/g))ids.add(m[1]);}
 assert.ok(bridge.games.length>0);
 assert.ok(ids.has('cinder-archer'));
 for(const id of ['trench-bounty','neon-kelp-reef','magma-trench','cinder-clicker','cinder-clicker-pocket','cabinet-archer','ash-cannon'])assert.ok(!allowed.has(id),id+' is retired');
 for(const id of ids){assert.ok(allowed.has(id),'unregistered score identity: '+id);assert.ok(Number.isFinite(caps[id])&&caps[id]>0,'missing score cap: '+id);}
});

test('account score sync skips the public leaderboard query',()=>{
 const route=backend.slice(backend.indexOf('if(url.pathname==="/api/arcade/scores"&&request.method==="GET")'),backend.indexOf('if(url.pathname==="/api/arcade/scores"&&request.method==="POST")'));
 assert.match(route,/mine_only/);
 assert.match(route,/if\(!mineOnly\)\s*\{/);
 assert.match(route,/if\(mineOnly&&!user\)/);
 const save=readFileSync('public/arcade-save.js','utf8');
 assert.match(save,/api\/arcade\/scores\?mine_only=1/);
});
