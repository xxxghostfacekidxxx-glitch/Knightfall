# Knightfall Scribe · Product and self-hosted engines (December 2026)

**Product ownership boundary:** Knightfall owns the Scribe workbench, interface, document workflow, local integration, extraction orchestration, tests, and Knightfall-specific features. Tesseract.js, tesseract.js-core, PDF.js, Emscripten-generated glue, the PDF.js fonts/CMaps, and all four OCR language models remain upstream components under their own licenses. See [Knightfall Scribe ownership and licenses](KNIGHTFALL-TEXTRACT-OWNERSHIP-AND-LICENSES.md), the public [Scribe ownership page](/textract-ownership.html), and the generated [third-party notices](/vendor/textract/THIRD-PARTY-NOTICES.md). The vendor build pins the selected language model, records its SHA-256, recursively checks out the exact Tesseract.js Core v6.0.0 submodule revisions, and includes the discovered upstream legal files, exact recursive Core/submodule revision provenance, and an npm production-dependency license inventory. Do not remove upstream copyright/license notices or present those engines as Knightfall-authored.

## Active engine

The production Scribe dispatch uses pinned, self-hosted upstream browser engines:
- **Tesseract.js 6.0.1** and its WebAssembly core for local image OCR.
- **tessdata_fast English, Spanish, French, and German traineddata** from the official tesseract-ocr project, stored locally.
- **PDF.js 4.10.38** for PDF text extraction and rendering scanned pages before OCR.
- **Knightfall's bounded ZIP/OOXML reader** for Word/Excel/PowerPoint extraction, including entry bounds, decompression caps, length checks and CRC verification only for entries actually read.

Runtime files are built into `public/vendor/textract/` by `scripts/build-textract-vendor.mjs`. The `.github/workflows/textract-vendor.yml` workflow runs on changes to the pinned manifest or builder, fetches the open-source language model, builds the runtime assets, and commits the generated files directly to `main`. Cloudflare Pages then sees the generated asset commit through the existing Git integration.

All runtime URLs are same-origin. No external CDN, paid OCR API, remote processing endpoint, or automatic upload of a user's document is used. OCR runs in the browser using a Web Worker and WebAssembly. English, Spanish, French, and German `tessdata_fast` models are bundled from one pinned upstream commit. The user selects one language per extraction; the worker reinitializes instead of loading every model into memory simultaneously. Additional languages require explicit licensing, provenance, bundle-size, and device-memory review.

## Active modules

- `public/chaos-textract-core.mjs`: validation, dispatch, limits, warnings, and private Miss Chaos handoff.
- `public/chaos-textract-upstream.mjs`: local Tesseract.js and PDF.js integration, with bounded image/PDF rendering and the first-party ZIP reader.
- `public/chaos-textract-native-zip.mjs`: bounded OOXML Word/Excel/PowerPoint semantic reader.
- `public/chaos-textract-native-pdf.mjs`: retained legacy parser for regression/reference tests; no longer the production PDF rendering path.
- `public/chaos-textract-native-ocr.mjs`: retained experimental Glyph Forge implementation for historical regression/reference tests; no longer the production image OCR path.
- `public/chaos-textract-lab-core.mjs`: search, word/page counts, line/table/key-value extraction, CSV/JSON exports and text comparison.
- `public/chaos-textract.mjs` + `public/chaos-textract.html`: responsive workbench, file handling and explicit Miss Chaos draft handoff.
- `scripts/build-textract-vendor.mjs`: reproducible vendor asset assembly from pinned package versions and the official English, Spanish, French, and German models.

## Privacy and data flow

Original documents are read from the browser's local File object. PDF.js, Tesseract.js, the worker, WASM, and language data are served from Knightfall's own origin. Office files use the bounded first-party ZIP reader; no second whole-archive decompression pass is performed. OCR and parsing happen locally. Only the explicit Miss Chaos draft action stages a text excerpt in session storage; the user must review it and press Send before it reaches the chat backend.

## Accuracy and limitations

Tesseract is a real trained OCR engine, not the former homemade glyph-template matcher. Accuracy still depends on image quality, font, language, layout, rotation, and device resources. English, Spanish, French, and German are supported; other languages and unusual scripts are not yet bundled. Handwriting, severe blur, perspective distortion, dense tables, unusual scripts, and low contrast can remain inaccurate. PDF.js renders general PDF pages. Mixed pages containing both a native text layer and embedded raster images are now OCRed as well; likely duplicate OCR lines are filtered against native text. Image OCR is capped at 24 megapixels and PDF page renders at 8 megapixels to bound decoded memory. Very large or malformed documents may still fail. Up to 24 pages and 18 MB are processed per file; output is capped at 180,000 characters. Verify all names, dates, amounts, identifiers, and other important values against the source.

Knightfall's bounded ZIP reader validates only the Office entries needed for extraction, enforcing per-entry and total expanded-size limits plus CRC checks. It avoids a second whole-archive decompression pass, which previously duplicated CPU and memory use before the bounded reader ran. Word reading order, Excel shared strings/relationships, and PowerPoint slide structure remain first-party semantic extraction responsibilities.

## Build and verification

The vendor workflow is triggered by changes to `package.json`, `package-lock.json`, the vendor builder, or its workflow. It runs `npm install`, fetches the official English, Spanish, French, and German `tessdata_fast` models, builds local assets, preserves upstream license texts, generates a third-party notice, and commits them to `main`. All four models are pinned to commit `87416418657359cb625c412a48b6e1d6d41c29bd`; the builder records its SHA-256 in `lang/MODEL-PROVENANCE.txt`. The Pages release guard checks the Textract dispatch, module syntax, and regression tests.

Required device acceptance remains:
1. Open Knightfall Scribe on Android Chrome and confirm all vendor requests resolve from `ash-fall.com/vendor/textract/`, with no third-party requests.
2. Extract a sharp photographed English page and verify line order, punctuation, and amounts.
3. Extract a scanned multi-page PDF and a selectable-text PDF; confirm page order and that each scanned page is OCRed locally.
4. Test DOCX, XLSX, and PPTX and compare the extracted sections with the originals.
5. Confirm cancellation, the 18 MB limit, 24-page limit, and Miss Chaos handoff still behave correctly.
6. Test airplane mode after the page and runtime assets have loaded; no document processing should require a remote OCR service.

Do not claim the rollout is production-verified until the generated vendor commit, release checks, Pages deployment, and Android device tests have all passed.
