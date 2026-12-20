# Car Garage

A UK vehicle lookup and shortlisting app built with React + Vite. Enter a
registration to see DVLA vehicle details, full DVSA MOT history, mileage and
pass/fail graphs, download the report as a PDF, and shortlist candidates with
Auto Trader links, notes and checklists.

[**View Project Live**](https://car-garage-bay.vercel.app/)

## Features

- DVLA vehicle details: fuel, engine, weight, CO2, colour, tax, V5C dates.
- Full DVSA MOT history: every test, result, mileage and recorded defect.
- Estimated BMW model info: series/badge, chassis, engine code, powertrain and
  common engine/chassis issues for BMWs, with single or possible-match
  confidence. Derived from DVLA/MOT data, not a VIN.
- Garage shortlist: save vehicles locally, attach an Auto Trader listing link,
  add comparison notes and toggle checkable markers (full service history,
  2 keys, clean MOT history and more), then compare saved cars side by side.
- Graphical report:
  - Mileage over time (green pass / red fail markers, mileage drops flagged).
  - Pass/fail results by year.
  - Defects grouped by severity, plus the most recurring defects.
  - Colour-coded test timeline (green = pass, red = fail).
- One-click PDF download of the report.
  - Real, selectable text (not a screenshot), with clean page breaks.
  - Manufacturer logo from the car-logos-dataset, with a safe fallback.
  - Charts are embedded as images; all labels, values and test rows are text.
  - Includes the estimated BMW model info section when applicable.
- Mobile-friendly, with loading and error states for each API.

## The Task

**Integrate the project with the DVLA API** to display detailed information about
cars saved in your garage.

## APIs used

| API | Used for | Credentials |
| --- | --- | --- |
| [DVLA Vehicle Enquiry API](https://developer-portal.driver-vehicle-licensing.api.gov.uk/) | Vehicle details, tax status, basic MOT status | API key |
| [DVSA MOT History API](https://documentation.history.mot.api.gov.uk/) | Full MOT test history, mileage and defects | OAuth2 client ID/secret + API key |

The two APIs are run by different agencies, so they need separate credentials.

## Setup

```bash
# copy the example env file
cp .env.example .env

# fill in the DVLA and DVSA credentials in .env

# install
npm i

# run dev
npm run dev
```

### Local report preview (no credentials needed)

In development, a sample report is available at `/preview` and is also linked
from the Garage page. It uses realistic fixtures so you can inspect the charts,
colour coding and PDF download without DVLA or DVSA credentials. Use the toggle
in the header to switch between the Ford and BMW samples (or open
`/preview?sample=bmw` directly); the BMW sample shows the estimated model info
section. The route is gated by `import.meta.env.DEV` and is excluded from
production builds.

```bash
npm run dev
# open http://localhost:5173/preview
# BMW sample: http://localhost:5173/preview?sample=bmw
```

### PDF report

The download is built with `@react-pdf/renderer`, which is loaded on demand.
Only the three chart plots are rasterised; every label, value, defect and test
row is real PDF text. Test entries and defect lines are kept whole across page
breaks. Brand logos are fetched from the pinned
[car-logos-dataset](https://github.com/filippofilip95/car-logos-dataset) CDN and
cached; an unknown make or a failed request falls back to a neutral car icon.

### Environment variables

```bash
# DVLA Vehicle Enquiry API
VITE_API_URL=https://driver-vehicle-licensing.api.gov.uk/vehicle-enquiry/v1/vehicles
VITE_API_KEY=

# DVSA MOT History API (server-side only)
MOT_TOKEN_URL=https://login.microsoftonline.com/<tenantId>/oauth2/v2.0/token
MOT_CLIENT_ID=
MOT_CLIENT_SECRET=
MOT_SCOPE=https://tapi.dvsa.gov.uk/.default
MOT_API_KEY=
```

`MOT_*` variables are used only by the server-side function and the Vite dev
middleware, so they are never exposed in the browser bundle. Register for the
MOT History API [here](https://documentation.history.mot.api.gov.uk/mot-history-api/register);
approval usually takes about 5 working days.

If the MOT credentials are missing, the MOT section shows a clear
"MOT API not configured" message and the rest of the vehicle report still works.

## How it works

- `api/vehicle-enquiry/v1/vehicles.js` proxies the DVLA Vehicle Enquiry API.
- `api/mot-history.js` proxies the DVSA MOT History API.
- `server/motHistory.js` handles the OAuth2 client-credentials flow and caches
  the access token for reuse.
- `vite.config.mjs` mirrors the MOT endpoint for local development, so
  `npm run dev` works without `vercel dev`.
- `src/utils/mot.js` normalises the response and computes the report statistics.
- `src/utils/bmwSpec.js` matches BMW model descriptions against the reference
  data in `src/data/bmwModels.js`, filters by fuel/year/capacity and aggregates
  engine/chassis issues. It also handles bare numeric DVSA models (`420` →
  `420i`, `318` → `318i`) and falls back to MOT engine size when DVLA capacity
  is missing. `src/components/BmwModelSection.jsx` renders the estimate on
  screen and `src/pdf/ReportDocument.jsx` includes it in the PDF.
- `src/utils/shortlist.js` normalises and persists per-vehicle shortlist
  metadata (Auto Trader link, notes and checkable markers) in `localStorage`
  under `garage-vehicles`, with URL validation and upsert helpers.
  `src/components/ShortlistEditor.jsx` hydrates the saved shortlist by
  registration so editing notes/markers never overwrites the listing link, and
  `src/components/ShortlistCompare.jsx` renders the side-by-side comparison.
- `src/utils/downloadPdf.js` captures the three chart plots and builds the PDF
  with `src/pdf/ReportDocument.jsx`. The renderer is loaded on demand.

## Documentation

- [MOT history report and PDF verification](open-code-docs/mot-history-report-and-pdf.md)
  — how the report and PDF are built, the decisions behind them, and the checks
  used to verify pagination, selectable text and layout.
- [BMW model information](open-code-docs/bmw-model-info.md) — how the estimated
  BMW model/chassis/engine info is derived, matched and surfaced on screen and
  in the PDF.
- [Auto Trader shortlist](open-code-docs/auto-trader-shortlist.md) — how listing
  links, notes, markers and the garage comparison view are stored and
  implemented.

## Fixes done and Updates

1. Installation: removed `react-scripts`, kept and updated Vite.
2. Created a route for `CarDetails.jsx`.
3. Fixed `Garage.jsx` and `CarDetails.jsx`.
4. Styled neatly and mobile friendly.
5. CI/CD with Vercel and GitHub (preview on pull request, automatic deployments
   from `main`).
6. Save valid and verified cars to `localStorage`.
7. Error displaying and error handling.
8. Proxy on local dev; the Vercel deployment uses serverless functions for DVLA
   data.
9. Custom hook to get DVLA data.
10. Integrated the DVSA MOT History API with graphs and defects.
11. Added one-click PDF report download.
12. Removed the inaccurate placeholder car image.
13. Added estimated BMW model info, including bare numeric DVSA badge matching
    and the PDF section.
14. Added Auto Trader shortlist links, comparison notes, checkable markers and
    the garage compare view.
