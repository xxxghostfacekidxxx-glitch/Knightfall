# Knightfall Scribe: ownership, provenance, and licenses

## Product identity

**Knightfall Scribe** is Knightfall's document-reading workbench, integration, and user experience. The legacy internal module and route identifiers retain `textract` for compatibility; that is not the public product name. The public product name is Knightfall Scribe, distinct from the existing Amazon Textract document-analysis service; Knightfall Scribe does not use that AWS service and is not affiliated with Amazon. It is designed and maintained as part of the Knightfall project. Miss Chaos is its assistant persona.

The Knightfall-authored portions include the workbench UI, file intake and safety limits, document dispatch, local processing orchestration, PDF/Office extraction workflow, output review and handoff, tests, build automation, and Knightfall-specific documentation. Those portions are distinct from the upstream engines listed below. Copyright in original Knightfall contributions remains with their respective authors; this notice does not invent a new owner or silently place the whole Knightfall repository under a license.

## Third-party engines and bundled data

Knightfall Scribe redistributes these separately licensed components. Their names are used only to identify the software actually included; Knightfall is not affiliated with or endorsed by their maintainers.

| Component | Pinned version | License | Upstream |
|---|---:|---|---|
| Tesseract.js | 6.0.1 | Apache-2.0 | https://github.com/naptha/tesseract.js |
| tesseract.js-core | 6.0.0 | Apache-2.0 for its source package; see compiled-core notes below | https://github.com/naptha/tesseract.js-core |
| Tesseract English `tessdata_fast` model | commit `87416418657359cb625c412a48b6e1d6d41c29bd` | Apache-2.0 | https://github.com/tesseract-ocr/tessdata_fast |
| PDF.js (`pdfjs-dist`) | 4.10.38 | Apache-2.0 | https://github.com/mozilla/pdf.js |
| JSZip | 3.10.1 | MIT OR GPL-3.0-or-later; Scribe relies on the MIT option | https://github.com/Stuk/jszip |
| Emscripten generated runtime glue | 3.1.38 | MIT OR University of Illinois/NCSA | https://github.com/emscripten-core/emscripten/tree/3.1.38 |

The JavaScript packages, the `tessdata_fast` model, and the Tesseract.js Core source tag are pinned. The vendor build records the exact model commit and SHA-256 in `public/vendor/textract/lang/MODEL-PROVENANCE.txt`.

## Compiled WebAssembly notices

The Tesseract.js Core v6.0.0 source declares these build dependencies in `.gitmodules` and says they are included in the core build: Tesseract fork (Apache-2.0), Leptonica (BSD-2-Clause), IJG libjpeg (Independent JPEG Group license), giflib (MIT), libpng (PNG Reference Library License), libtiff (Sam Leffler / Silicon Graphics permissive license), libwebp (BSD-3-Clause), zlib (zlib license), and OpenLibm (mixed MIT / ISC / BSD-derived notices). The vendor workflow checks out the exact v6.0.0 source tree and its pinned submodule gitlinks recursively, then copies the legal/notice files found in each component into `public/vendor/textract/licenses/tesseract-core/`. The generated `INDEX.txt` records the legal files included; `PROVENANCE.txt` records the exact Core commit and every recursive submodule SHA. The upstream core README documents modifications to its Tesseract fork; Knightfall redistributes the published core package unchanged and does not claim those upstream modifications.

## PDF.js fonts and CMaps

The PDF.js distribution's `standard_fonts/` directory contains separate `LICENSE_LIBERATION` (SIL Open Font License 1.1) and `LICENSE_FOXIT` (BSD-style) notices. Its `cmaps/` directory contains Adobe's separate CMap license. The vendor build copies these directories intact, including their license files. The Emscripten 3.1.38 dual-license text is also copied because the Tesseract.js Core v6.0.0 build scripts identify that Emscripten release.

## What Knightfall may claim

Knightfall may identify Scribe as its own product/workbench and may own and license its original integration, interface, orchestration, tests, documentation, and original features, subject to any applicable contributor agreements and repository terms.

Knightfall must not claim authorship or exclusive ownership of Tesseract, Tesseract.js, tesseract.js-core, PDF.js, JSZip, their bundled dependencies, or the English OCR model. Their project names, copyright notices, license texts, and applicable attribution must remain intact. Apache-2.0 redistribution also requires preserving notices and marking modified upstream files when modifications are made. The current vendor build copies upstream distribution assets without patching their contents.

## User-facing disclosure

The Scribe workbench should link to the generated third-party notice and make clear that OCR and PDF support are powered by the named upstream projects. This attribution does not need to dominate the product branding; it does need to be accessible.

## License scope

This document is a provenance summary, not legal advice and not a substitute for the complete license texts shipped with the vendor assets. No blanket open-source or proprietary license for the entire Knightfall repository is declared here. Do not add a repository-wide license without an explicit project decision.
