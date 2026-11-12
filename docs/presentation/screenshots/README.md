# Actual application screenshots

These PNG files are browser screenshots of the current application, not drawn interface mockups.

- `public-desktop.png`: public homepage at 1440 × 1000.
- `public-mobile.png`: public homepage at 390 × 844.
- `student-dashboard.png`: student overview at 1440 × 1000, using an isolated synthetic student.
- `cms-overview.png`: native Statamic overview at 1440 × 1000, using an isolated synthetic administrator.

The capture uses the repository’s actual React, Blade, native CMS and CSS, with its local CMS settings. Protected records are isolated demo fixtures; no real student profile or financial record is included. The screenshots are embedded byte-for-byte in PowerPoint slides 11–13 and scaled proportionally. Capture provenance is in `capture-manifest.json`.

The earlier UI schematic slide was replaced with three screenshot slides, increasing the deck from 16 to 18 slides. The local PowerPoint and its PDF export are updated. The previously shared Canva design is a separate, unchanged copy.

To refresh the screenshots, run the existing isolated browser setup with:

```powershell
npx.cmd playwright test tests/Browser/presentation-capture.spec.ts --project=desktop
```

Then regenerate the deck and export its PDF:

```powershell
npm.cmd install --prefix storage/framework/testing/presentation-tools --no-save --no-package-lock pptxgenjs
node docs/presentation/create-sia-presentation.cjs
& docs/presentation/render-sia-presentation.ps1
```

The exporter uses installed Microsoft PowerPoint with the deck opened read-only and without a presentation window. Normal project PHP/Playwright prerequisites apply to capture. No production account or database is modified.
