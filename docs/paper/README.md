# MinSU CCS final project paper

Prepared against the seven-page `docs/FINAL PROJECT REQUIREMENTS.pdf` and the reviewed repository working copy dated 12 November 2026.

## Deliverables

- `MinSU_CCS_Final_Project_Paper.docx` — editable Word manuscript.
- `MinSU_CCS_Final_Project_Paper.pdf` — fixed 35-page reading/printing copy.
- `MinSU_CCS_Final_Project_Paper.md` — editable text/source copy.
- `MinSU_CCS_Final_Project_Paper.html` — self-contained print source with embedded figure images.
- `figures/` — ten design figures, with editable SVG and print PNG versions, plus the approved CCS logo converted from the existing identity asset.
- `paper-manifest.json` — source revision, page map, figure captions and review items.
- `layout-validation.json` — page layout measurements and overflow checks for the PDF print source.

The manuscript contains a business proposal, SRS, context/use case/architecture/ER diagrams, an eleven-table active schema dictionary, five interface wireframes, implementation and verification discussion, references, a guide-coverage matrix and a submission checklist.

## Review before submission

1. Confirm the three author names and class sections taken from `README.md`.
2. Fill the instructor name and submission date in `title-page.json` or directly in the DOCX. These were not supplied in the guide.
3. Confirm the instructor accepts a departmental service platform and the proposed institutional subscription model for the startup-oriented assignment.
4. Keep the business price/cost figures labeled as illustrative assumptions. Subscription billing, online payments, multi-tenancy, customer uptake, live delivery and performance targets are not reported as implemented or proven.
5. Apply any additional institutional style rules that were not included in the supplied guide. The chosen layout is A4, one-inch margins, 12-point Times New Roman and 1.5 body spacing, with smaller table/caption/reference text.

The paper uses the current five authenticated roles and explicitly identifies the grade interface as retired. It separates historical/focused test evidence from a new full-suite result and from institutional acceptance. It contains no passwords, OTPs, private keys, signatures, fabricated survey data or real student records.

## Regenerate

The project application dependencies are unchanged. Document-generation packages are isolated in an ignored tools folder:

```powershell
npm.cmd install --prefix storage/framework/testing/paper-tools --no-save --no-package-lock pdfjs-dist docx @napi-rs/canvas
node scripts/create-project-paper.mjs
```

The existing Playwright Chromium installation is used for PDF printing. The manuscript text is in `scripts/project-paper-content.mjs`; diagrams and wireframes are in `scripts/project-paper-figures.mjs`; layout/export logic is in `scripts/create-project-paper.mjs`. Metadata is in `title-page.json`.

The PDF has a blank cover number, Roman-numbered front matter and Arabic-numbered main pages. The DOCX uses corresponding sections and explicit page breaks. Word can repaginate after edits; review its contents/page numbering before submission. No application or database tests are required to regenerate this document-only deliverable.
