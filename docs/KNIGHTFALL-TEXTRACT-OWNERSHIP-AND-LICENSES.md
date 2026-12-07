# Knightfall Textract: ownership, provenance, and licenses

## Product identity

**Knightfall Textract** is Knightfall's document-reading workbench, integration, and user experience. It is designed and maintained as part of the Knightfall project. Miss Chaos is its assistant persona.

The Knightfall-authored portions include the workbench UI, file intake and safety limits, document dispatch, local processing orchestration, PDF/Office extraction workflow, output review and handoff, tests, build automation, and Knightfall-specific documentation. Those portions are distinct from the upstream engines listed below. Copyright in original Knightfall contributions remains with their respective authors; this notice does not invent a new owner or silently place the whole Knightfall repository under a license.

## Third-party engines and bundled data

Textract redistributes these separately licensed components. Their names are used only to identify the software actually included; Knightfall is not affiliated with or endorsed by their maintainers.

| Component | Pinned version | License | Upstream |
|---|---:|---|---|
| Tesseract.js | 6.0.1 | Apache-2.0 | https://github.com/naptha/tesseract.js |
| tesseract.js-core | 6.0.0 | Apache-2.0 for its source package; see compiled-core notes below | https://github.com/naptha/tesseract.js-core |
| Tesseract English `tessdata_fast` model | fetched from upstream `main` by the vendor workflow | Apache-2.0 | https://github.com/tesseract-ocr/tessdata_fast |
| PDF.js (`pdfjs-dist`) | 4.10.38 | Apache-2.0 | https://github.com/mozilla/pdf.js |
| JSZip | 3.10.1 | MIT | https://github.com/Stuk/jszip |

The versions above describe the pinned JavaScript packages. The English traineddata workflow currently fetches the upstream `main` model rather than a commit-pinned model snapshot. The model's source and license are identified in the generated vendor notice; for a fully reproducible model supply chain, the next hardening step is to pin the exact upstream model commit and record its checksum.

## Compiled WebAssembly notices

The Tesseract.js Core WebAssembly builds contain compiled upstream components in addition to the JavaScript package's own source. Upstream maintainers have identified components including Tesseract (Apache-2.0), Leptonica (BSD-2-Clause), libwebp (BSD-3-Clause), giflib (MIT), and zlib (zlib license). These are not Knightfall-authored libraries. Preserve their notices when redistributing the compiled core and review the upstream core package's current attribution before changing core versions.

## What Knightfall may claim

Knightfall may identify Textract as its own product/workbench and may own and license its original integration, interface, orchestration, tests, documentation, and original features, subject to any applicable contributor agreements and repository terms.

Knightfall must not claim authorship or exclusive ownership of Tesseract, Tesseract.js, tesseract.js-core, PDF.js, JSZip, their bundled dependencies, or the English OCR model. Their project names, copyright notices, license texts, and applicable attribution must remain intact. Apache-2.0 redistribution also requires preserving notices and marking modified upstream files when modifications are made. The current vendor build copies upstream distribution assets without patching their contents.

## User-facing disclosure

The Textract workbench should link to the generated third-party notice and make clear that OCR and PDF support are powered by the named upstream projects. This attribution does not need to dominate the product branding; it does need to be accessible.

## License scope

This document is a provenance summary, not legal advice and not a substitute for the complete license texts shipped with the vendor assets. No blanket open-source or proprietary license for the entire Knightfall repository is declared here. Do not add a repository-wide license without an explicit project decision.
