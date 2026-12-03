import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.ARCADE_TEST_BASE || "http://127.0.0.1:8765";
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
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    const page = await browser.newPage({ viewport });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("https://api.ash-fall.com/api/arcade/leaderboards", route =>
      route.fulfill({ status: 200, headers: apiHeaders, body: JSON.stringify({ viewer_signed_in: true, entries: scores }) }));
    const res = await page.goto(base + "/chaos-cartridge.html", { waitUntil: "domcontentloaded" });
    assert.equal(res?.status(), 200);
    await page.locator("#arcade-leaderboards").scrollIntoViewIfNeeded();
    await page.locator("#arcade-leaderboards.arcade-lb-loaded").waitFor({ timeout: 15000 });
    assert.match(await page.locator("#arcade-lb-status").innerText(), /standings loaded/i);
    assert.match(await page.locator("#arcade-lb-records").innerText(), /14/);
    assert.match(await page.locator("#arcade-lb-yours").innerText(), /2 ranked/);
    assert.match(await page.locator("#arcade-lb-podium").innerText(), /Arcade Queen/);
    assert.match(await page.locator("#arcade-lb-duel").innerText(), /Rank #7 of 8/);
    assert.equal(await page.locator("#arcade-leaderboards img").count(), 0, "Names must never create HTML images");
    await page.locator("#arcade-lb-game").selectOption("cabinet-afterburn-breakout");
    assert.match(await page.locator("#arcade-lb-board-title").innerText(), /Shatterpocalypse/i);
    assert.match(await page.locator("#arcade-lb-duel").innerText(), /Rank #2 of 6/);
    assert.match(await page.locator("#arcade-lb-duel").innerText(), /130 points behind/i);
    const layout = await page.locator("#arcade-leaderboards").evaluate(el => ({
      width: el.getBoundingClientRect().width, right: el.getBoundingClientRect().right, viewport: document.documentElement.clientWidth
    }));
    assert.ok(layout.right <= layout.viewport + 2, "Leaderboard overflows viewport: " + JSON.stringify(layout));
    assert.deepEqual(errors, [], "Browser JavaScript errors: " + errors.join(", "));
    await page.close();
  }
  for (const [kind, payload, check] of [
    ["guest", { viewer_signed_in: false, entries: scores.map(row => ({ ...row, is_mine: 0 })) }, /Sign in to save your scores/i],
    ["no records", { viewer_signed_in: true, entries: [] }, /No community scores yet/i],
    ["error", null, /Leaderboards are unavailable right now/i]
  ]) {
    const page = await browser.newPage();
    await page.route("https://api.ash-fall.com/api/arcade/leaderboards", route =>
      route.fulfill(payload
        ? { status: 200, headers: apiHeaders, body: JSON.stringify(payload) }
        : { status: 503, headers: apiHeaders, body: '{"error":"Offline"}' }));
    await page.goto(base + "/chaos-cartridge.html", { waitUntil: "domcontentloaded" });
    await page.locator("#arcade-leaderboards").scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const label = document.querySelector("#arcade-lb-status")?.textContent || "";
      return /standings loaded|No community scores yet|Leaderboards are unavailable/.test(label);
    }, null, { timeout: 15000 });
    const text = kind === "guest"
      ? await page.locator("#arcade-lb-duel").innerText()
      : await page.locator("#arcade-lb-status").innerText();
    assert.match(text, check, kind + " state");
    if (kind !== "guest") assert.equal(await page.locator("#arcade-lb-podium li").count(), 0);
    await page.close();
  }
  for (const linked of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 650 }, serviceWorkers: "block" });
    let calls = 0;
    await page.route("**/chaos-cartridge.html*", async route => {
      const response = await route.fetch();
      const html = (await response.text()).replace('<section id="arcade-leaderboards"',
        '<div style="height:2200px" aria-hidden="true"></div><section id="arcade-leaderboards"');
      return route.fulfill({ response, body: html });
    });
    await page.route("https://api.ash-fall.com/api/arcade/leaderboards", route => {
      calls++;
      return route.fulfill({ status: 200, headers: apiHeaders, body: JSON.stringify({ viewer_signed_in: true, entries: scores }) });
    });
    await page.goto(base + "/chaos-cartridge.html" + (linked ? "?board=cabinet-afterburn-breakout" : ""), { waitUntil: "load" });
    const board = page.locator("#arcade-leaderboards");
    if (!linked) {
      assert.ok(await board.evaluate(el => el.getBoundingClientRect().top > innerHeight));
      assert.equal(calls, 0, "Below-fold standings should not hit the scores API");
      await board.scrollIntoViewIfNeeded();
    }
    await page.locator("#arcade-leaderboards.arcade-lb-loaded").waitFor();
    assert.equal(calls, 1, "Exactly one load from viewport entry or direct link");
    if (linked) assert.equal(await page.locator("#arcade-lb-game").inputValue(), "cabinet-afterburn-breakout");
    await page.locator("#arcade-lb-refresh").click();
    await page.waitForFunction(() => !document.querySelector("#arcade-lb-refresh").disabled);
    assert.equal(calls, 2, "Manual refresh still works");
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
      const result = await cover.evaluate(async img => {
        await img.decode();
        return { width: img.naturalWidth, height: img.naturalHeight, lazy: img.loading, alt: img.alt };
      });
      assert.deepEqual(result, { width: 352, height: 148, lazy: "lazy", alt: "" });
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
