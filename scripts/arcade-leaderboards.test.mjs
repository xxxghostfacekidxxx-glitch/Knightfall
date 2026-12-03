import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderPage } from "./build-arcade-catalog.mjs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const html = read("public/chaos-cartridge.html");
const js = read("public/arcade-leaderboards.js");
const css = read("public/arcade-leaderboards.css");
const server = read("backend/src/index.js");

test("live main arcade and regenerated catalog both preserve the hall of fame", () => {
  const expected = /<section id="arcade-leaderboards"[\s\S]*?<\/section>/;
  assert.match(html, expected);
  assert.match(renderPage(false), expected);
  assert.equal(html.match(expected)[0], renderPage(false).match(expected)[0]);
  assert.doesNotMatch(renderPage(true), /id="arcade-leaderboards"/);
  assert.match(html, /\/arcade-leaderboards\.css\?v=[a-z0-9-]+/i, "current leaderboard stylesheet must be loaded with a cache key");
  assert.match(html, /\/arcade-leaderboards\.js\?v=20261203-cardrank2/);
});
test("leaderboard API ranks within each game, filters inactive players and respects auth", () => {
  assert.match(server, /\/api\/arcade\/leaderboards/);
  assert.match(server, /ROW_NUMBER\(\) OVER \([\s\S]*?PARTITION BY s\.game_key/);
  assert.match(server, /ORDER BY s\.best_score DESC,s\.achieved_at ASC,s\.user_id ASC/);
  assert.match(server, /u\.status='active'/);
  assert.match(server, /CASE WHEN user_id=\? THEN 1 ELSE 0 END AS is_mine/);
  const route = server.split('if(url.pathname==="/api/arcade/leaderboards"')[1].split('if(url.pathname==="/api/arcade/scores"')[0];
  assert.doesNotMatch(route, /LIMIT 24|WITH featured/);
  assert.match(server, /viewer_signed_in:Boolean\(viewer\)/);
  assert.match(server, /"cache-control":"no-store"/);
});
test("one compact overall strip renders per-card real scores without network fanout", () => {
  const section = html.match(/<section id="arcade-leaderboards"[\s\S]*?<\/section>/)[0];
  for (const id of ["arcade-lb-summary", "arcade-lb-status", "arcade-lb-refresh"])
    assert.ok(section.includes('id="' + id + '"'));
  assert.doesNotMatch(section, /<h[1-6]|<select|arcade-lb-podium|arcade-lb-hall/);
  assert.ok(html.indexOf(section) < html.indexOf('id="game-shelf"'));
  assert.equal((js.match(/fetch\("https:\/\/api\.ash-fall\.com\/api\/arcade\/leaderboards"/g) || []).length, 1);
  assert.doesNotMatch(js, /innerHTML|insertAdjacentHTML/);
  assert.match(js, /signedIn = payload\.viewer_signed_in === true/);
  assert.match(js, /node\("details", "arcade-card-scores"\)/);
  assert.match(js, /new IntersectionObserver/);
  assert.match(css, /#game-shelf \.arcade-card-scores/);
});
