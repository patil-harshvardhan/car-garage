# MOT History Report and PDF Verification

How the MOT history report and its PDF export were built, and how they were
verified. This document exists so the checks can be repeated after a change to
the report, the charts or the PDF layout.

- **Branch:** `feat/mot-history-report`
- **Last updated:** 11 December 2026
- **PDF engine:** [`@react-pdf/renderer`](https://react-pdf.org/) v4.9.2
- **Charts:** Recharts (on screen), captured to PNG for the PDF

## Commits on this branch

| Commit | Summary |
| --- | --- |
| `dc3ee70` | Add MOT history report with charts and PDF export |
| `4ed20a2` | Add dev-only sample report preview |
| `c3690aa` | Replace the screenshot PDF with a selectable-text report |
| `f3551c4` | Fix accent-bar seams and centre status labels |
| `d668a27` | Add car favicon and touch icon |

## 1. What was built

### Data flow

1. The DVLA Vehicle Enquiry API supplies the vehicle details and basic tax/MOT
   status.
2. The DVSA MOT History API supplies every test, mileage reading and defect.
   It is called server-side (`api/mot-history.js` in production,
   `vite.config.mjs` in dev) so OAuth credentials never reach the browser.
3. `src/utils/mot.js` (`normaliseMotHistory`) converts the API response into a
   stable shape:
   - `vehicle` (make, model, first used, engine size, recall, …)
   - `tests` (newest first, with parsed dates and miles)
   - `mileageSeries`, `yearly`, `defectTypes`, `topDefects`
   - summary values: `totalTests`, `passRate`, `passes`, `fails`,
     `latestMileage`, `averageAnnualMileage`, `firstTestDate`, `anomalies`

The report UI and the PDF both consume the normalised object, so the two views
cannot disagree about mileage, dates or defect counts.

### On-screen report

- `src/components/VehicleReport.jsx` — header, detail cards, tax card, MOT
  section, PDF button.
- `src/components/mot/MotSection.jsx` — loading/error/empty states.
- `src/components/mot/MotSummary.jsx` — MOT status banner and summary cards.
- `src/components/mot/MileageChart.jsx` — mileage over time with pass/fail
  markers and mileage-drop flags.
- `src/components/mot/PassFailChart.jsx` — pass/fail results by year.
- `src/components/mot/DefectBreakdown.jsx` — defects by severity and the most
  recurring defects.
- `src/components/mot/MotHistoryList.jsx` — colour-coded test timeline.
- `src/components/BrandLogo.jsx` — manufacturer logo with fallback.

### Dev-only preview

`src/components/ReportPreview.jsx` renders the full report from
`src/data/sampleReport.js` at `/preview`. The route is gated by
`import.meta.env.DEV` in `src/App.jsx`, so it is not part of a production build.
This is the fastest way to test the report and the download without credentials.

### PDF export

- `src/utils/downloadPdf.js` — finds `[data-pdf-chart]` nodes, captures them,
  resolves the logo, builds the document and saves the blob.
- `src/pdf/ReportDocument.jsx` — the entire A4 document: header, detail cards,
  tax card, additional info, MOT status, stats, charts, recurring defects, test
  history and a fixed footer.
- `src/pdf/renderReportPdf.js` — lazily imports the renderer and the document.
- `src/utils/brandLogo.js` — logo slug/alias resolution, jsDelivr fetch,
  module-level cache (including misses), 4-second timeout.
- `public/favicon.svg`, `public/favicon-32x32.png`,
  `public/apple-touch-icon.png` — browser tab / home-screen icons.

## 2. PDF architecture and decisions

### Why `@react-pdf/renderer`

The first implementation captured the page with `html2canvas-pro` and sliced the
result into A4 pages with `jsPDF`. It looked like the screen, but:

- the text was a raster image — not selectable, searchable or accessible;
- a tall test list was cut at arbitrary pixel rows, splitting entries in half.

`@react-pdf/renderer` produces a real PDF content stream: text is text, cards
are vector rectangles and page breaks are structural. The trade-off is that the
PDF is a designed report rather than a pixel copy of the web page.

### What is rasterised

Only the three chart plots are images:

| Chart | `data-pdf-chart` |
| --- | --- |
| Mileage over time | `mileage` |
| Test results by year | `passfail` |
| Defects by severity | `defects` |

Everything else — headings, labels, values, defect text, PASS/FAIL pills, test
rows, page numbers — is real text. Recharts has no PDF renderer, so a PNG of
the plot is embedded while the title, subtitle and notes around it stay text.

### Pagination rules

- Test cards are non-wrapping (`wrap={false}`) unless a test has more than six
  defects, in which case the card may flow but individual defect rows stay
  whole (`wrap={false}` on each row).
- `minPresenceAhead` keeps a test header with at least part of its content.
- Summary cards are grouped into two fixed rows so one card cannot be orphaned
  on the next page.
- The footer uses `fixed` and an absolute `top: 805` on A4, so it repeats on
  every page with `Page X of Y`.

### Fonts and text

The built-in Helvetica font covers WinAnsi only. `text()` in
`ReportDocument.jsx`:

- replaces characters outside that range (`·` → `|`, `—` → `-`, `…` → `...`,
  `×` → `x`, etc.);
- collapses all whitespace (`\s+` → one space) and trims, so API line breaks and
  double spaces do not become visible gaps.

### Brand logo

- Source: pinned `car-logos-dataset@v2.8.0` on jsDelivr.
- The CDN sends `access-control-allow-origin: *`, so the image can be fetched
  and converted to a data URL.
- Lookups are cached by make (including negative results), with a 4-second
  timeout.
- On-screen and in the PDF, a missing logo falls back to a neutral car icon /
  initial tile.

### Loading strategy

The renderer and document are dynamically imported, so they are separate chunks
and do not affect first load. Approximate production sizes at the time of
writing:

| Chunk | Raw | Gzip |
| --- | --- | --- |
| `react-pdf.browser` | 1,311 kB | 481 kB |
| `index` (main app) | 632 kB | 185 kB |
| `html2canvas-pro` | 284 kB | 74 kB |
| `ReportDocument` | 17 kB | 5 kB |

## 3. Verification strategy

The rule for this work was: **do not trust a screenshot alone, and do not trust
"it renders" alone.** The PDF was checked at four levels: build, structure,
text and pixels.

### 3.1 Build and bundle checks

```bash
npm run build
```

Checks performed:

- The build completes with no errors.
- `react-pdf.browser`, `ReportDocument` and `html2canvas-pro` are emitted as
  lazy chunks, not merged into the main bundle.
- Sample fixtures are absent from `dist`:
  ```bash
  grep -rl "Bristol MOT Centre" dist   # empty
  grep -rl "201805010011" dist         # empty
  ```
- MOT credentials are absent from the browser bundle:
  ```bash
  grep -rlo "MOT_CLIENT_SECRET\|MOT_CLIENT_ID\|MOT_API_KEY" dist   # empty
  ```

`AB12CDE` does appear in `dist`, but only as the example placeholder in
`Garage.jsx` — not as fixture data.

### 3.2 Fixture render in Node

`ReportDocument` is a pure React component, so it can be rendered without a
browser. This is the fastest structural check and the one used for layout
iteration.

Create a temporary entry file (not committed):

```js
// .tmp-verify/render.mjs
import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import ReportDocument from "../src/pdf/ReportDocument.jsx";
import { normaliseMotHistory } from "../src/utils/mot.js";
import { sampleVehicle, sampleMot } from "../src/data/sampleReport.js";
import fs from "node:fs";

const buffer = await renderToBuffer(
  React.createElement(ReportDocument, {
    vehicle: sampleVehicle,
    mot: normaliseMotHistory(sampleMot),
    logo: null,
    charts: {},
  })
);

fs.writeFileSync(".tmp-verify/report.pdf", buffer);
```

Bundle and run it:

```bash
node_modules/.bin/esbuild .tmp-verify/render.mjs \
  --bundle --platform=node --format=esm --packages=external \
  --outfile=.tmp-verify/render.built.mjs \
  --loader:.jsx=jsx --jsx=automatic

node .tmp-verify/render.built.mjs
```

`--packages=external` is deliberate: bundling `react-pdf` pulls in fontkit's
`data.trie` and fails at runtime.

Result with the sample fixtures: a 3-page, ~19.5 kB PDF.

### 3.3 Content-stream inspection

A PDF is a set of Flate-compressed content streams. Node's `zlib` can inflate
them without any PDF library:

```js
const fs = require("fs");
const zlib = require("zlib");

const buf = fs.readFileSync("report.pdf");
const raw = buf.toString("latin1");
const re = /stream\r?\n/g;
let match;

while ((match = re.exec(raw))) {
  const start = match.index + match[0].length;
  const end = raw.indexOf("endstream", start);
  try {
    const stream = zlib.inflateSync(buf.subarray(start, end)).toString("latin1");
    if (/\bBT\b/.test(stream)) {
      // This is a page content stream with text.
      console.log(stream.slice(0, 500));
    }
  } catch {
    // Not a Flate stream (images, fonts); ignore.
  }
}
```

Text is emitted as arrays of hex glyphs before `TJ`, for example:

```
[<464f5244> 0 <20464f435553>] TJ
```

Decoding those arrays confirms the strings, and tracking the `q`/`Q` (graphics
state), `cm` (transform) and `Tm` (text matrix) operations gives absolute text
positions. That is how the following measurements were taken:

| Measurement | Before | After |
| --- | --- | --- |
| Title → registration baseline | 6.7 pt (overlap) | 22.9 pt |
| Footer Y position | `-517,534,208` (off-page) | `23.59` (visible) |
| Pages (sample report) | 4 | 3 |
| Literal double spaces | `"  \|  "`, `"  (Due: "` | none |

The same script counted page content streams (one per page) and confirmed that
`Page 1 of 3`, `Page 2 of 3` and `Page 3 of 3` are present.

### 3.4 Text extraction

`pdftotext` (Poppler) was used once to verify that the text layer is genuinely
selectable, not just hex glyphs in a stream. It found the registration, make and
model, MOT history, test history, `PASS`/`FAIL`, `DANGEROUS`/`MAJOR`/`ADVISORY`,
mileages and page numbers. Poppler was a temporary local tool and has since been
uninstalled; the content-stream method above is the permanent, dependency-free
check.

### 3.5 Visual rendering

macOS ships PDFKit, which can render pages without third-party tools. A small
JXA script renders any page to PNG:

```js
ObjC.import("Cocoa");
ObjC.import("Quartz");

function run(argv) {
  const [pdfPath, indexArg, outPath, scaleArg] = argv;
  const index = Number(indexArg);
  const scale = Number(scaleArg || 2);

  const doc = $.PDFDocument.alloc.initWithURL(
    $.NSURL.fileURLWithPath(pdfPath)
  );
  const page = doc.pageAtIndex(index);
  const box = $.kPDFDisplayBoxMediaBox;
  const bounds = page.boundsForBox(box);
  const w = Math.ceil(bounds.size.width * scale);
  const h = Math.ceil(bounds.size.height * scale);

  const rep = $.NSBitmapImageRep.alloc
    .initWithBitmapDataPlanesPixelsWidePixelsHighBitsPerSampleSamplesPerPixelHasAlphaIsPlanarColorSpaceNameBytesPerRowBitsPerPixel(
      $(), w, h, 8, 4, true, false, $.NSCalibratedRGBColorSpace, 0, 0
    );

  const ctx = $.NSGraphicsContext.graphicsContextWithBitmapImageRep(rep);
  $.NSGraphicsContext.saveGraphicsState;
  $.NSGraphicsContext.setCurrentContext(ctx);
  $.NSColor.whiteColor.set;
  $.NSBezierPath.fillRect($.NSMakeRect(0, 0, w, h));
  const cg = ctx.CGContext;
  $.CGContextScaleCTM(cg, scale, scale);
  page.drawWithBoxToContext(box, cg);
  $.NSGraphicsContext.restoreGraphicsState;

  const png = rep.representationUsingTypeProperties(
    $.NSBitmapImageFileTypePNG,
    $()
  );
  png.writeToFileAtomically(outPath, true);
  return "ok";
}
```

Run it with:

```bash
osascript -l JavaScript render.jxa report.pdf 0 page1.png 2
```

Every page was inspected at 2× (whole page) and 6× (zoomed crops of the header,
status banner, pills and accents). `sips --cropOffset` was used to cut the
zoomed regions. Note that macOS `sips` renders transparent regions of a PDF
poorly at low scale; PDFKit is the reliable renderer.

### 3.6 Pixel-level measurements

For spacing problems, "looks about right" is not enough. `NSBitmapImageRep`
exposes `colorAtX:y:`, so a JXA script can find the bounding boxes of a pill
background and its text, then report the gap above and below:

```
PASS pill (6× pixels)     top 23 px / bottom 26 px
ADVISORY badge (6×)       top 22 px / bottom 23 px
```

Converted to PDF points, the labels are now within ~0.5 pt of optically centred.

### 3.7 Browser end-to-end

The Node render cannot exercise the two browser-only parts:

- chart capture with `html2canvas-pro`, and
- logo fetch from jsDelivr.

Those require a real browser. The real download was produced from
`http://localhost:5173/preview` and its PDF was inspected with the same
content-stream and PDFKit methods. Its page count, layout and text drove several
of the fixes in section 4.

A headless-Chrome E2E run was started but stopped; it is not part of the
committed workflow. To repeat the browser check manually:

```bash
npm run dev
# open http://localhost:5173/preview
# click "Download PDF", then inspect the file
```

## 4. Bugs found by these checks

| Issue | Evidence | Fix |
| --- | --- | --- |
| Title and registration overlapped | Baselines only 6.7 pt apart in the content stream | Fixed-height header rows (`eyebrowRow`, `titleRow`, `registrationRow`) |
| Footer never appeared | `1 0 0 1 38 -517534208 cm` — a huge negative offset from `bottom` + `fixed` | Absolute `top: 805` instead of `bottom` |
| Visible double spaces | `"  \|  "`, `"  (Due: "` in the PDF | Collapse whitespace in `text()`; single-spaced source strings |
| Green bar looked "doubled"/distorted | Two clipped 10pt strokes per side with rounded corners | Solid accent `<View>` instead of one-sided borders |
| PASS/FAIL/severity labels sat high | Inherited line box was computed from the 9.5pt page font, leaving descender space below 6–7pt text | Explicit `lineHeight` on the label plus 2.75/1.25 padding |
| One summary card fell onto page 2 | Six cards wrapping independently | Grouped into two non-wrapping rows |
| Near-empty fourth page | Final test spilled over | Tightened card padding and defect spacing |

## 5. Reproducing the checks

```bash
# 1. Install and run
npm install
npm run dev            # http://localhost:5173/preview

# 2. Production build and bundle checks
npm run build
ls dist/*.js dist/*.css
grep -rl "Bristol MOT Centre" dist          # expect nothing
grep -rl "201805010011" dist                # expect nothing
grep -rlo "MOT_CLIENT_SECRET" dist          # expect nothing

# 3. Node fixture render (see 3.2 for the entry file)
node_modules/.bin/esbuild .tmp-verify/render.mjs \
  --bundle --platform=node --format=esm --packages=external \
  --outfile=.tmp-verify/render.built.mjs \
  --loader:.jsx=jsx --jsx=automatic
node .tmp-verify/render.built.mjs

# 4. Render pages for visual review (see 3.5)
osascript -l JavaScript .tmp-verify/render.jxa "$(pwd)/.tmp-verify/report.pdf" 0 "$(pwd)/.tmp-verify/page1.png" 2
```

Delete `.tmp-verify/` when finished; none of it is committed.

## 6. Checklist for future PDF changes

- [ ] `npm run build` passes and `react-pdf` is still a lazy chunk.
- [ ] Sample fixtures and `MOT_*` secrets are absent from `dist`.
- [ ] The Node fixture render produces the expected page count.
- [ ] Every section heading and summary value is present in the content stream.
- [ ] No test card or defect row is split across a page.
- [ ] The footer reads `Page X of Y` on every page.
- [ ] Charts are present as images; their titles and notes are text.
- [ ] PASS/FAIL pills and severity badges are optically centred at 6× zoom.
- [ ] The green/red accent bars have a single, clean edge with no seam.
- [ ] Whitespace in API-provided defect text collapses to single spaces.
- [ ] A missing logo falls back cleanly (test an unknown make).
- [ ] Real download from `/preview` still works with charts and logo.

## 7. Known limitations

- **Live APIs are untested locally.** There is no `.env` in the repo and the
  DVSA credentials are pending approval. All visual and PDF verification used
  the fixtures. API integration is exercised through the same server-side
  functions, but it should be checked once credentials are available.
- **Charts and logo are browser-only.** The Node render leaves them out, so
  their final appearance is confirmed through the real download, not the
  fixture render.
- **PDF chart plots are raster.** That is intentional; the surrounding text
  remains selectable. If selectable charts are ever required, the plots would
  need to be rebuilt as vector primitives in `ReportDocument.jsx`.
- **Logo CDN dependency.** Logos come from jsDelivr at runtime. The cache and
  timeout keep failures cheap, and the fallback keeps the report usable
  offline, but the CDN is still an external dependency.

## 8. Related files

| Area | Files |
| --- | --- |
| Normalisation | `src/utils/mot.js` |
| Report UI | `src/components/VehicleReport.jsx`, `src/components/mot/*` |
| PDF document | `src/pdf/ReportDocument.jsx`, `src/pdf/renderReportPdf.js` |
| PDF orchestration | `src/utils/downloadPdf.js` |
| Logos | `src/utils/brandLogo.js`, `src/components/BrandLogo.jsx` |
| Preview | `src/components/ReportPreview.jsx`, `src/data/sampleReport.js` |
| Icons | `public/favicon.svg`, `public/favicon-32x32.png`, `public/apple-touch-icon.png` |
