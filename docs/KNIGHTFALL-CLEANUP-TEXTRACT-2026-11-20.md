# Knightfall code cleanup and Textract v2 audit

> **Status superseded on 2026-12-07:** The native v2 OCR/PDF path was replaced in the active Textract dispatcher by pinned, self-hosted Tesseract.js 6.0.1, PDF.js 4.10.38, JSZip 3.10.1, and the official English tessdata_fast model. See [MISS-CHAOS-TEXTRACT.md](MISS-CHAOS-TEXTRACT.md) for the active architecture. The native parsers below are retained as legacy regression/reference code, not the active OCR engine.

Date: 2026-11-20

## Release facts verified
- Cloudflare Pages release gate passed for Textract native v2 after implementing PDF byte-exact decoding, common filter pipelines, Office XML preservation and bounded extraction.
- The latest confirmed Textract test group passed (48 pass, 0 fail), including new PDF Unicode/page-tree/Flate/ASCII85/ASCIIHex/run-length and multi-entry DOCX/XLSX/PPTX regressions.
- Live browser checks successfully extracted text from a synthetic PDF, and the on-page **Run reader self-test** passed through the same public workbench UI.
- Existing site audit: 172 CSS files, 90 top-level HTML pages, 505 local links; no broken or duplicate static links or missing shared-theme assets in the verified release.
- Header list contained 94 unique route rules; offline-cache app shell had 88 entries without duplicate paths in the previous audit.
- Branch discipline: edits committed to `main`, no extra branches or pull requests.

## Textract bug fixes
- PDF: repaired array token loop that skipped `TJ`, and preserved exact source bytes before decompression (Windows-1252 altered certain binary bytes).
- PDF: accepts common `BT/ET`, `Tj/TJ`, `T*`, `Td/TD`, `Tm`, escaped literals, hex strings, Unicode maps, page-tree ordering, and compressed object streams.
- PDF: added bounded `FlateDecode`, `ASCII85Decode`, `ASCIIHexDecode`, `RunLengthDecode` filter chains; honors direct stream byte lengths.
- Office: Word runs, paragraphs, tables, notes; Excel shared and inline strings, cached cells, explicit uncomputed-formula labels; PowerPoint slide text.
- Office: embedded photographs no longer spend the text extraction memory quota unless their bytes are actually read.
- OCR: prefer browser-provided on-device `TextDetector` where available. The original glyph matcher remains an explicitly experimental fallback and rejects highly uncertain results.
- UI: clears stale previews after invalid selections/failures, resets comparisons, reports method/warnings, provides an offline synthetic PDF self-test and displays local OCR capabilities.
- Mobile: Textract hero uses isolated Egyptian dark-gold styling instead of colliding with shared gothic hero selectors. Floating-dock placement now honors intentionally protected page areas.

## Important limitations, not hidden
1. **General scanned PDF rendering remains incomplete**. JPEG-backed pages that explicitly draw DCTDecode image XObjects can now run through local OCR, and bounded Flate grayscale/RGB rasters can now run through local OCR, but JBIG2, CCITT, JPX/JPEG2000, arbitrary color spaces, and nested form rendering remain unsupported. Unreadable pages must be disclosed, never invented.
2. **Image OCR is not production-grade on all devices**. `TextDetector` is browser-dependent. The fallback is appropriate only for clear printed Latin text; handwritten, skewed, tiny and complex images can fail or produce inaccuracies.
3. **PDF coverage is deliberately bounded**. Encryption, some font CMaps, unusual filters/predictors, rich forms and complex rendering may require a fuller PDF engine.
4. Excel builtin and recognizably date-formatted cells now include readable ISO dates alongside original serials, and booleans are shown as TRUE/FALSE. Unknown date styles remain raw; calculated formulas are not executed, and table reconstruction is best effort.
5. No untrusted text is sent to Miss Chaos without explicit draft staging and a user Send action.

## Remaining maintenance inventory
- `knightfall-unified-theme.css`: about 103 KB and 482 `!important` rules; `knightfall-requiem.css`: about 20 KB and 133 `!important` rules. These are CSS audit **warnings**, not proof rules can be deleted. Continue audited, route-by-route consolidation with visual regression snapshots; do not blanket-remove selectors that style live games, messaging or member themes.
- Public engine PDF/Office tests are deterministic. A collection of sanitized representative PDFs, phone photos and OOXML files is still needed to validate diverse production inputs. Never use members' private documents as fixtures.
- Retain `profile-custom-theme`, `#profile[data-theme]`, gameplay, and admin-authorized theme switching exclusions.

## How to verify
```bash
node scripts/pages-release-guard.mjs
node --test scripts/chaos-textract.test.mjs scripts/chaos-textract-native.test.mjs scripts/chaos-textract-lab.test.mjs scripts/chaos-textract-regression.test.mjs
node --check public/chaos-textract-core.mjs
node --check public/chaos-textract-native-pdf.mjs
node --check public/chaos-textract-native-zip.mjs
node --check public/chaos-textract-native-ocr.mjs
node --check public/chaos-textract.mjs
```

Manual browser QA:
1. Open `/chaos-textract.html` on mobile. Press **Run reader self-test**. Expect `Page 1\nKnightfall Textract self-test passed`.
2. Upload a real selectable-text PDF, DOCX, XLSX, PPTX, TXT and one clear printed image. Check the preview against the source, not just nonempty output.
3. Check JPEG-backed and Flate grayscale/RGB scanned PDFs produce labeled OCR and a caveat. Verify unsupported scan formats and heavily blurred images produce candid errors instead of invented content.
4. Repeat on Android Chrome and a desktop browser. Verify no network requests send original file bytes.
5. Confirm Cloudflare release, main branch and source tests before claiming any follow-up change is live.

## November 20 continuation: first-party scanned JPEG support and format fidelity

- JPEG page images explicitly drawn by PDF content streams are now routed to the same on-device OCR routine used for standalone pictures, with no external uploads. Hidden or unreferenced PDF resources are not OCRed.
- Browser smoke test: an entirely image-only PDF containing KNIGHTFALL 123 was correctly recognized in production; output carried an explicit OCR source and verification warning.
- Regression tests exercise inherited page resources, ignoring unrelated images, and OCR failure behavior. Other compressed PDF image formats remain unsupported and must be described as such.
- Excel style metadata is now used to interpret supported date formats and TRUE/FALSE cells while preserving original serials. Both 1900 and 1904 date systems are covered by regressions; Excel's fictitious 1900 leap day is not fabricated.
- Default sheet headings are deduplicated.
- Canonical Knightfall section palette tokens now replace scattered copies of identical foundation colors; the CSS import version and PWA shell cache are incremented together.

**Release interpretation:** A successful Cloudflare build and public browser checks validate the tested cases, not all arbitrary files. Cross-browser OCR, sensitive document workflows and exceptional PDF formats require continued testing.

## November 20: Additional scanned-PDF image decoding
- Bounded 8-bit grayscale and RGB FlateDecode images explicitly drawn by a PDF page can now be locally decoded to PNG for OCR, including common TIFF and PNG row predictors.
- Unit tests check pixel channels, row reconstruction, malformed inputs, and truthful failure handling. A production-browser synthetic Flate scanned page yielded `KNIGHTFALL 123` without uploading the file to a service.
- This is not a general PDF renderer and does not cover JBIG2/CCITT, JPEG2000, nested forms or every type of scan.

## November 20 follow-up: integrity-first Office extraction and theme specificity

### Issues fixed
- **Excel workbook relationships:** When workbook metadata refers to nonexistent, unsupported, or duplicate worksheet parts, Textract keeps safely resolved sheets and explicitly lists every omitted tab (up to eight names). It does not relabel an unrelated worksheet with the missing tab's name.
- **Excel relationship-free files:** Text is still recovered from known worksheet parts, but displayed names and ordering are marked *unverified*; declared workbook tab names appear in a warning, not as fabricated sheet headings.
- **Correct diagnostics:** The engine distinguishes workbook relationship errors from worksheet/slides/row-size limits. A missing relationship is not misreported as a size cap.
- **ZIP integrity:** Each opened Office entry with a specified CRC32 checksum is verified against the decompressed bytes. A mismatch causes a clear error instead of accepting corrupted document text.
- **Large Office media:** Oversized embedded images do not count against text extraction and need not be read. Oversized *referenced XML* no longer silently disappears; attempting to read it produces an explicit per-section size error.
- **Black Sun CSS:** Removed the redundant mobile `min-height:0` rule within the 520px breakpoint and consolidated duplicated forced-colors accessibility rules. The 780px rule continues to own the mobile height and all accessibility behavior remains.

### Verified evidence and release caution
- In the live production browser, a fabricated Excel workbook with one valid tab and one broken relationship produced the valid sheet and an omission notice. It did not invent values for the missing tab.
- In the live production browser, an Office file with a valid ZIP CRC was accepted while a modified checksum was rejected.
- The scoped Black Sun CSS refactor deployed successfully and has a focused regression test.
- New and tightened regression tests cover the relationship mapping, uncertain fallback names, CRC32, oversize XML and large unused media. Cloudflare Pages builds for the *latest test-only changes* may be queued independently of successful source deployments. Check the actual deployment and gate logs before claiming those latest tests passed.

### Remaining work
- Scanned PDF and difficult photographic OCR still have unsupported encodings/layouts and require representative real-device testing.
- The large unified theme sheet remains a separate careful consolidation task. Do not delete rules solely because they use `!important`; test profile styling, messages, arcade, high contrast and staff Theme Forge on each change.
