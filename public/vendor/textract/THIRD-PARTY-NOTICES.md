# Third-party notices

**Knightfall Scribe** is Knightfall's document workbench and integration. The components below remain separately licensed by their respective authors; inclusion does not imply endorsement or affiliation.

## Direct browser packages and model

- Tesseract.js 6.0.1 — Apache-2.0 — https://github.com/naptha/tesseract.js
- tesseract.js-core 6.0.0 — Apache-2.0 for its source package — https://github.com/naptha/tesseract.js-core
- English `tessdata_fast` model — Apache-2.0 — https://github.com/tesseract-ocr/tessdata_fast
- PDF.js 4.10.38 — Apache-2.0 — https://github.com/mozilla/pdf.js
- JSZip 3.10.1 — MIT OR GPL-3.0-or-later; Knightfall relies on and preserves the package's MIT license option — https://github.com/Stuk/jszip
- Emscripten 3.1.38 generated WebAssembly glue — MIT or University of Illinois/NCSA; full dual-license text is included at `licenses/emscripten-LICENSE`.

The exact English model commit and SHA-256 are recorded in `lang/MODEL-PROVENANCE.txt`. Production npm dependency license metadata and available license texts are inventoried in `licenses/NPM-DEPENDENCIES.md`.

## Compiled WebAssembly core: embedded upstream projects

The pinned tesseract.js-core v6.0.0 source tree declares these build dependencies in its `.gitmodules` file. Its README says these dependencies are included in the core build and are unmodified except for the Tesseract fork. License/notice files found in the exact recursively checked-out submodule revisions are copied under `licenses/tesseract-core/`; see `licenses/tesseract-core/INDEX.txt`. The exact Core commit and every recursive submodule SHA are recorded in `licenses/tesseract-core/PROVENANCE.txt`.

- Tesseract fork — Apache-2.0
- Leptonica — BSD-2-Clause
- IJG libjpeg — Independent JPEG Group license; required executable attribution: “This software is based in part on the work of the Independent JPEG Group.”
- giflib — MIT
- libpng — PNG Reference Library License
- libtiff — Sam Leffler / Silicon Graphics permissive license
- libwebp — BSD-3-Clause
- zlib — zlib license
- OpenLibm — mixed MIT / ISC / BSD-derived notices

Do not assume the core's Apache license replaces these embedded components' notices. Preserve every copied file when redistributing the WebAssembly artifacts. The core source also documents modifications made by its upstream maintainers to their Tesseract fork; Knightfall does not claim those changes.

## PDF.js bundled fonts and CMaps

The copied PDF.js `standard_fonts/` folder includes `LICENSE_LIBERATION` (SIL Open Font License 1.1) and `LICENSE_FOXIT` (BSD-style). The copied `cmaps/` folder includes Adobe's CMap license. These files remain beside the assets. Any license files shipped in the copied PDF.js `wasm/` directory are also retained.

## License texts

This distribution includes the package license files, Emscripten's dual-license text, PDF.js font/CMap notices, the npm dependency inventory, and the submodule legal files listed in `licenses/tesseract-core/INDEX.txt`. Keep this notice and the complete license files with the vendor assets. This summary is not a substitute for the actual license texts.

Knightfall's original interface, orchestration, extraction workflow, tests, and documentation are separate from these upstream engines. No upstream project name, copyright, or exclusive ownership is claimed by Knightfall.
