# Third-party notices

**Knightfall Textract** is Knightfall's document workbench and integration. The components below remain separately licensed by their respective authors; inclusion does not imply endorsement or affiliation.

## Direct browser packages and model

- Tesseract.js 6.0.1 — Apache-2.0 — https://github.com/naptha/tesseract.js
- tesseract.js-core 6.0.0 — Apache-2.0 for its source package — https://github.com/naptha/tesseract.js-core
- English `tessdata_fast` model — Apache-2.0 — https://github.com/tesseract-ocr/tessdata_fast
- PDF.js 4.10.38 — Apache-2.0 — https://github.com/mozilla/pdf.js
- JSZip 3.10.1 — MIT — https://github.com/Stuk/jszip

The exact English model commit and SHA-256 are recorded in `lang/MODEL-PROVENANCE.txt`.

## Compiled WebAssembly core: embedded upstream projects

The pinned tesseract.js-core v6.0.0 source tree declares these build dependencies in its `.gitmodules` file. Its README says these dependencies are included in the core build and are unmodified except for the Tesseract fork. License/notice files found in the exact recursively checked-out submodule revisions are copied under `licenses/tesseract-core/`; see `licenses/tesseract-core/INDEX.txt`.

- Tesseract fork — Apache-2.0
- Leptonica — BSD-2-Clause
- IJG libjpeg — Independent JPEG Group license (permissive; preserve the upstream legal notice)
- giflib — MIT
- libpng — PNG Reference Library License
- libtiff — Sam Leffler / Silicon Graphics permissive license
- libwebp — BSD-3-Clause
- zlib — zlib license
- OpenLibm — mixed MIT / ISC / BSD-derived notices

Do not assume the core's Apache license replaces these embedded components' notices. Preserve every copied file when redistributing the WebAssembly artifacts. The core source also documents modifications made by its upstream maintainers to their Tesseract fork; Knightfall does not claim those changes.

## License texts

This distribution includes the package license files and the submodule legal files listed in `licenses/tesseract-core/INDEX.txt`. Keep this notice and the complete license files with the vendor assets. This summary is not a substitute for the actual license texts.

Knightfall's original interface, orchestration, extraction workflow, tests, and documentation are separate from these upstream engines. No upstream project name, copyright, or exclusive ownership is claimed by Knightfall.
