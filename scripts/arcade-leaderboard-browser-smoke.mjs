import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const base = process.env.ARCADE_TEST_BASE || "http://127.0.0.1:8765";
// Temporary recovery: rebuild the original canvas-rendered cover set in the CI
// workspace, then emit the one damaged asset so it can be restored in git.
execFileSync(process.execPath, ["scripts/export-arcade-covers.mjs"], {
  stdio: "inherit", env: { ...process.env, ARCADE_COVER_BASE: base }
});
const localCover = readFileSync("public/assets/knightfall/cabinet-covers/cinder-archer.webp");
console.log("CINDER_ARCHER_WEBP_BASE64=" + localCover.toString("base64"));
const servedCover = await fetch(base + "/assets/knightfall/cabinet-covers/cinder-archer.webp");
const servedCoverBytes = Buffer.from(await servedCover.arrayBuffer());
console.log("CINDER_ARCHER_HTTP=" + JSON.stringify({status:servedCover.status,type:servedCover.headers.get("content-type"),bytes:servedCoverBytes.length,matchesDisk:servedCoverBytes.equals(localCover)}));
const now = "2026-11-01T15:00:00.000Z";
const apiHeaders = { "access-control-allow-origin": new URL(base).origin, "access-control-allow-credentials": "true", "content-type": "application/json" };
const scores = [
  { game_key: "cursed-circuit", place: 1, player_count: 8, best_score: 95, username: "champ", display_name: "Arcade Queen", is_mine: 0, achieved_at: now },
  { game_key: "cursed-circuit", place: 2, player_count: 8, best_score: 70, username: "two", display_name: "Second Place", is_mine: 0, achieved_at: now },
  { game_key: "cursed-circuit", place: 3, player_count: 8, best_score: 65, username: "three", display_name: "Third Place", is_mine: 0, achieved_at: now },
  { game_key: "cursed-circuit", place: 7, player_count: 8, best_score: 22, username: "viewer", display_name: "You", is_mine: 1, achieved_at: now },
  { game_key: "cabinet-afterburn-breakout", place: 1, player_count: 6, best_score: 980, username: "win", display_name: "<img src=x onerror=alert(1)>", is_mine: 0, achieved_at: now },
  { game_key: "cabinet-afterburn-breakout", place: 2, player_count: 6, best_score: 850, username: "viewer", display_name: "You", is_mine: 1, achieved_at: now },
  { game_key: "cabinet-afterburn-breakout", place: 3, player_count: 6, best_score: 730, username: "third", display_name: "Third", is_mine: 0, achieved_at: now }
];
const browser = await chromium.launch({
  headless: true,
  ...(process.env.ARCADE_CHROMIUM_PATH ? { executablePath: process.env.ARCADE_CHROMIUM_PATH, args: ["--no-sandbox"] } : {})
});
try {
  const headings = "#arcade-leaderboards :is(h1,h2,h3,h4,select)";
  const cursed = '[data-game-id="cursed-circuit"]';
  const afterburn = '[data-game-id="afterburn-breakout"]';
  const fetchUrl = "https://api.ash-fall.com/api/arcade/leaderboards";
  const reply = (route, entries = scores, signedIn = true) => route.fulfill({
    status: 200, headers: apiHeaders, body: JSON.stringify({ viewer_signed_in: signedIn, entries })
  });
  const noExternal = page => page.route(/^https?:\/\//, req =>
    new URL(req.request().url()).origin === new URL(base).origin ? req.fallback() : req.abort());
  for (const viewport of [{ width: 360, height: 800 }, { width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    const page = await browser.newPage({ viewport, isMobile: viewport.width < 800, hasTouch: viewport.width < 800,
      serviceWorkers: "block" });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await noExternal(page);
    let calls = 0;
    await page.route(fetchUrl, route => { calls++; return reply(route); });
    const res = await page.goto(base + "/chaos-cartridge.html?collection=all", { waitUntil: "load" });
    assert.equal(res?.status(), 200);
    await page.locator("#arcade-leaderboards").scrollIntoViewIfNeeded();
    await page.locator("#arcade-leaderboards.arcade-lb-loaded").waitFor({ timeout: 15000 });
    assert.match(await page.locator("#arcade-lb-summary").innerText(), /Most #1s: 2 tied with 1/);
    assert.equal(await page.locator(headings).count(), 0, "No dedicated leaderboard headers or picker");
    assert.equal(await page.locator(".arcade-card-scores").count(), 2, "Only cards with actual records get scores");
    assert.match(await page.locator(cursed + " .arcade-card-scores > summary").innerText(), /Arcade Queen · 95/);
    assert.match(await page.locator(cursed + " .arcade-card-scores > summary").innerText(), /You #7 of 8 · 22/);
    assert.match(await page.locator(afterburn + " .arcade-card-scores > summary").innerText(), /You #2 of 6 · 850/);
    assert.equal(await page.locator(".arcade-card-scores img").count(), 0, "Names must never create HTML images");
    const layout = await page.locator("#arcade-leaderboards").evaluate(el => ({
      height: el.getBoundingClientRect().height, right: el.getBoundingClientRect().right,
      viewport: document.documentElement.clientWidth, next: el.nextElementSibling?.id
    }));
    assert.equal(layout.next, "game-shelf", "The game shelf follows the single strip");
    assert.ok(layout.height <= 77, "Standings strip exceeds 77 pixels: " + JSON.stringify(layout));
    assert.ok(layout.right <= layout.viewport + 2, "Standings strip overflows: " + JSON.stringify(layout));
    console.log("Standings strip", viewport.width + "px:", layout.height + "px high");
    await page.locator(cursed + " .arcade-card-scores > summary").click();
    assert.equal(await page.locator(cursed + " details.arcade-card-scores").getAttribute("open"), "");
    const ranking = page.locator(cursed + " .arcade-card-ranking li");
    assert.equal(await ranking.count(), 4, "Three leaders and out-of-top-three viewer rank");
    assert.match(await ranking.last().innerText(), /#7[\s\S]*22/);
    assert.equal(new URL(page.url()).searchParams.get("board"), "cursed-circuit");
    await page.locator(afterburn + " .arcade-card-scores > summary").click();
    assert.equal(new URL(page.url()).searchParams.get("board"), "cabinet-afterburn-breakout");
    assert.match(await page.locator(afterburn+" .arcade-card-ranking li").first().innerText(), /<img src=x/);
    assert.equal(calls, 1, "Opening cards must not fan out more requests");
    assert.deepEqual(errors, [], "Browser JavaScript errors: " + errors.join(", "));
    await page.close();
  }
  for (const [kind, entries, check] of [
    ["guest", scores, /8 ranked players/i],
    ["no records", [], /No community scores yet/i],
    ["error", null, /Standings unavailable right now/i]
  ]) {
    const page = await browser.newPage({ serviceWorkers: "block" });
    await noExternal(page);
    await page.route(fetchUrl, route => entries ? reply(route, entries, false)
      : route.fulfill({ status: 503, headers: apiHeaders, body: '{"error":"Offline"}' }));
    await page.goto(base + "/chaos-cartridge.html", { waitUntil: "load" });
    await page.locator("#arcade-leaderboards").scrollIntoViewIfNeeded();
    if (kind === "guest") {
      await page.locator("#arcade-leaderboards.arcade-lb-loaded").waitFor();
      assert.match(await page.locator(cursed + " .arcade-card-scores > summary").textContent(), check);
      assert.doesNotMatch(await page.locator("#arcade-lb-summary").textContent(), /You:/);
      assert.equal(await page.locator(cursed + " .arcade-card-ranking li").count(), 3);
      assert.equal(await page.locator(".arcade-card-ranking .is-you").count(), 0);
    } else {
      await page.locator("#arcade-lb-status").waitFor();
      assert.match(await page.locator("#arcade-lb-status").innerText(), check);
      assert.equal(await page.locator(".arcade-card-scores").count(), 0);
    }
    await page.close();
  }
  for (const linked of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 650 }, isMobile:true, hasTouch:true, serviceWorkers: "block" });
    await noExternal(page);
    let calls = 0;
    await page.route("**/chaos-cartridge.html*", async route => {
      const response = await route.fetch();
      const html = (await response.text()).replace('<section id="arcade-leaderboards"',
        '<div style="height:2200px" aria-hidden="true"></div><section id="arcade-leaderboards"');
      return route.fulfill({ response, body: html });
    });
    await page.route(fetchUrl, route => { calls++; return reply(route); });
    await page.goto(base + "/chaos-cartridge.html" + (linked ? "?board=cabinet-afterburn-breakout&q=not-a-game" : ""), { waitUntil: "load" });
    const strip = page.locator("#arcade-leaderboards");
    if (!linked) {
      assert.ok(await strip.evaluate(el => el.getBoundingClientRect().top > innerHeight));
      assert.equal(calls, 0, "Below-fold standings should not hit the scores API");
      await strip.scrollIntoViewIfNeeded();
    }
    await page.locator("#arcade-leaderboards.arcade-lb-loaded").waitFor();
    assert.equal(calls, 1, "Exactly one load from viewport entry or direct link");
    if (linked) {
      await page.locator(afterburn + " details.arcade-card-scores[open]").waitFor({state:"visible"});
      assert.equal(new URL(page.url()).searchParams.get("board"), "cabinet-afterburn-breakout");
    }
    await page.locator("#arcade-lb-refresh").click();
    await page.waitForFunction(() => !document.querySelector("#arcade-lb-refresh").disabled);
    assert.equal(calls, 2, "Manual refresh still works");
    if (linked) await page.locator(afterburn + " details.arcade-card-scores[open]").waitFor({state:"visible"});
    await page.close();
  }
  for (const width of [390, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, serviceWorkers: "block" });
    const fetched = new Set();
    page.on("request", req => fetched.add(new URL(req.url()).pathname));
    await page.route(/^https?:\/\//, req => new URL(req.request().url()).origin === new URL(base).origin ? req.fallback() : req.abort());
    // A missing cover should drop only its decoration and retain the Play link.
    await page.route("**/cabinet-covers/ash-serpent.webp", route => route.fulfill({ status: 404 }));
    await page.goto(base + "/chaos-cartridge.html?collection=all", { waitUntil: "load" });
    await page.waitForFunction(() => document.querySelectorAll("#game-shelf img.kf-arcade-cover").length >= 15);
    const covers = page.locator("#game-shelf img.kf-arcade-cover");
    const failure = page.locator('[data-game-id="ash-serpent"].cartridge-cabinet');
    assert.ok(await failure.locator('a[href]').count() > 0, "Card keeps Play link");
    await failure.scrollIntoViewIfNeeded();
    await failure.locator(".kf-arcade-cover-frame").waitFor({ state: "detached" });
    assert.ok(await failure.locator("h2,h3").isVisible());
    assert.equal(await covers.count(), 15);
    for (const cover of await covers.all()) {
      await cover.scrollIntoViewIfNeeded();
      const source = await cover.getAttribute("src");
      try {
        const result = await cover.evaluate(async img => {
          if (!img.complete) {
            await new Promise((resolve, reject) => {
              img.addEventListener("load", resolve, { once: true });
              img.addEventListener("error", () => reject(new Error("image load event failed")), { once: true });
            });
          }
          if (img.naturalWidth === 0) throw new Error("image completed without decoded pixels");
          await img.decode();
          return { width: img.naturalWidth, height: img.naturalHeight, lazy: img.loading, alt: img.alt };
        });
        assert.deepEqual(result, { width: 352, height: 148, lazy: "lazy", alt: "" });
      } catch (error) {
        throw new Error("Arcade cover failed browser decode: " + source + " :: " + error.message);
      }
    }
    assert.ok(![...fetched].some(path => /(?:horror-space-characters|relics-and-icons)\.png$|knightfall-art-runtime\.js$/.test(path)));
    assert.equal([...fetched].filter(path => path.includes("/cabinet-covers/")).length, 16);
    assert.equal(await page.locator("#game-shelf canvas.kf-arcade-cover").count(), 0);
    await page.close();
  }
  console.log("Chaos Cartridge leaderboard smoke passed: desktop/mobile, score ranking, XSS escaping, guest, empty and error states, lazy WebP covers and failed-image fallback.");
} finally {
  await browser.close();
}
