import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.SCRIBE_TEST_BASE || "http://127.0.0.1:8765";
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const pageErrors = [];
  const remoteOcrRequests = [];
  const localOcrAssets = new Set();
  const localLanguageAssets = new Set();
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("request", request => {
    const url = new URL(request.url());
    if (url.pathname.includes("/vendor/textract/")) localOcrAssets.add(url.pathname);
    if (["eng", "spa", "fra", "deu"].some(language => url.pathname.endsWith("/lang/" + language + ".traineddata"))) localLanguageAssets.add(url.pathname);
    if (url.origin !== new URL(base).origin && /(tesseract|pdfjs|textract|ocr)/i.test(url.href)) remoteOcrRequests.push(request.url());
  });

  const response = await page.goto(base + "/chaos-textract.html", { waitUntil: "domcontentloaded" });
  assert.equal(response?.status(), 200, "Knightfall Scribe page should load");
  assert.equal(await page.locator("#textract-extract").isDisabled(), true, "Extract starts disabled until a valid file is selected");
  assert.equal(await page.locator("#textract-self-test").isVisible(), true, "Scribe self-test must be visible");

  await page.locator("#textract-self-test").click();
  await page.waitForFunction(() =>
    document.querySelector("#textract-status")?.textContent.includes("Scribe self-test passed"),
    null,
    { timeout: 120000 }
  );
  const selfTest = await page.locator("#textract-output").inputValue();
  for (const marker of [
    "Knightfall Scribe self-test passed",
    "LEFT COLUMN TOP",
    "RIGHT COLUMN BOTTOM",
    "KNIGHTFALL OCR TEST",
    "KNIGHTFALL SCANNED OCR TEST",
    "DIGITAL MIXED PDF HEADING",
    "KNIGHTFALL MIXED OCR TEST"
  ]) assert.ok(selfTest.includes(marker), "Scribe self-test output should include " + marker);
  assert.equal(await page.locator("#textract-copy").isEnabled(), true);
  assert.equal(await page.locator("#textract-download").isEnabled(), true);
  assert.equal(await page.locator("#textract-handoff").isEnabled(), true);

  await page.locator("#textract-file").setInputFiles({
    name: "scribe-button-smoke.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Knightfall Scribe extract button works.")
  });
  assert.equal(await page.locator("#textract-extract").isEnabled(), true, "Selecting a valid file must enable Extract");
  await page.locator("#textract-extract").click();
  await page.waitForFunction(() =>
    document.querySelector("#textract-output")?.value === "Knightfall Scribe extract button works."
  );
  assert.match(await page.locator("#textract-status").textContent(), /Extracted by Knightfall original code/);
  assert.equal(await page.locator("#textract-copy").isEnabled(), true);
  assert.equal(await page.locator("#textract-download").isEnabled(), true);

  await page.locator("#textract-clear").click();
  assert.equal(await page.locator("#textract-extract").isDisabled(), true, "Clear must disable Extract again");
  const languageOptions = await page.locator("#textract-ocr-language option").evaluateAll(options => options.map(option => option.value));
  assert.deepEqual(languageOptions, ["eng", "spa", "fra", "deu"], "Scribe should expose only bundled OCR languages");
  await page.locator("#textract-ocr-language").selectOption("spa");
  const spanishImage = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 560; canvas.height = 120;
    const context = canvas.getContext("2d");
    context.fillStyle = "#fff"; context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#000"; context.font = "bold 54px Arial"; context.fillText("HOLA MUNDO", 18, 82);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await page.locator("#textract-file").setInputFiles({
    name: "scribe-spanish-ocr.png",
    mimeType: "image/png",
    buffer: Buffer.from(spanishImage, "base64")
  });
  await page.locator("#textract-extract").click();
  await page.waitForFunction(() => /HOLA|MUNDO/i.test(document.querySelector("#textract-output")?.value || ""), null, { timeout: 120000 });
  assert.ok([...localLanguageAssets].some(path => path.endsWith("/spa.traineddata")), "Spanish OCR model must load from Knightfall's own origin");

  assert.match(await page.locator("#textract-output").inputValue(), /HOLA|MUNDO/i, "Spanish OCR should produce the expected text");
  for (const [language,phrase,expected] of [
    ["fra","BONJOUR MONDE",/BONJOUR|MONDE/i],
    ["deu","GUTEN TAG",/GUTEN|TAG/i]
  ]) {
    await page.locator("#textract-clear").click();
    await page.locator("#textract-ocr-language").selectOption(language);
    const image = await page.evaluate(phrase => {
      const canvas = document.createElement("canvas");
      canvas.width = 620; canvas.height = 140;
      const context = canvas.getContext("2d");
      context.fillStyle = "#fff"; context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "#000"; context.font = "bold 58px Arial"; context.fillText(phrase, 18, 92);
      return canvas.toDataURL("image/png").split(",")[1];
    }, phrase);
    await page.locator("#textract-file").setInputFiles({
      name: "scribe-" + language + "-ocr.png",
      mimeType: "image/png",
      buffer: Buffer.from(image, "base64")
    });
    await page.locator("#textract-extract").click();
    await page.waitForFunction(expectedSource => {
      const value = document.querySelector("#textract-output")?.value || "";
      return new RegExp(expectedSource, "i").test(value);
    }, expected.source, { timeout: 120000 });
    assert.ok([...localLanguageAssets].some(asset => asset.endsWith("/lang/" + language + ".traineddata")),
      language + " OCR model must load from Knightfall's own origin");
    assert.match(await page.locator("#textract-output").inputValue(), expected,
      language + " OCR should produce recognizable text");
  }
  assert.deepEqual(pageErrors, [], "Scribe must not throw browser-side errors");
  assert.deepEqual(remoteOcrRequests, [], "Scribe must not call remote OCR/PDF services");
  assert.ok([...localOcrAssets].some(path => path.includes("tesseract")), "Tesseract runtime must load from Knightfall's own vendor assets");
  assert.ok([...localOcrAssets].some(path => path.includes("pdfjs")), "PDF.js runtime must load from Knightfall's own vendor assets");

  console.log("Knightfall Scribe browser smoke passed: local OCR self-test, searchable/scanned/mixed PDFs, multi-column order, Extract button, copy/download readiness, Clear, and same-origin asset loading.");
} finally {
  await browser.close();
}
