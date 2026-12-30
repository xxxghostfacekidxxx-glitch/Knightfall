# Knightfall Scribe benchmark

This harness measures extraction quality against human-verified reference text. It reports character error rate (CER), word error rate (WER), exact-match count, and elapsed time. Lower CER/WER is better.

## Run

From the repository root:

```sh
node scripts/textract-benchmark.mjs path/to/manifest.json --json benchmark-results.json
```

The manifest is a JSON array. Each source and reference path is relative to the manifest file:

```json
[
  {
    "id": "invoice-pdf-01",
    "file": "samples/invoice.pdf",
    "truth": "gold/invoice.txt"
  },
  {
    "id": "contract-docx-01",
    "file": "samples/contract.docx",
    "truth": "gold/contract.txt",
    "competitors": {
      "Apache Tika": "outputs/tika-contract.txt",
      "Unstructured": "outputs/unstructured-contract.txt"
    }
  }
]
```

Use real, representative documents and manually verified reference text. Keep the original files and gold text in a private local corpus; do not commit sensitive documents or personal information. The harness refuses paths that escape the manifest directory.

## Interpretation

- CER = character edit distance / reference character count.
- WER = word edit distance / reference word count.
- Exact match compares normalized, case-insensitive text with whitespace normalized.
- Per-sample results include extraction mode, elapsed time, truncation/incompleteness warnings, and failures.
- Failed extractions remain visible and cause a nonzero process exit code.

The Node runner benchmarks text, PDF, DOCX, XLSX, and PPTX paths that can run in Node. Add optional `competitors` objects to each sample to score output files produced by Apache Tika, Unstructured, OCRmyPDF, or another engine against the exact same gold text. Competitor outputs must be generated separately with documented versions and settings. The report includes per-engine aggregate CER/WER and per-sample scores.

Browser image OCR is intentionally not simulated: it depends on browser APIs and the self-hosted Tesseract assets. Image OCR needs a separate browser benchmark with fixed image fixtures and the same gold-text scoring.

## Fair comparisons

Compare Scribe with other tools using the exact same source files and reference text. Record tool version, hardware, settings, and whether OCR was enabled. Do not compare OCR output against native text extraction as though those were identical test conditions. Report per-format results as well as the aggregate; a strong PDF score must not hide a weak spreadsheet score.
