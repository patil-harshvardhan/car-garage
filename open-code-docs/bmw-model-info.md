# Estimated BMW Model Information

How the BMW model, chassis, engine and common-issue estimate is produced and
where it appears on screen and in the PDF.

- **Branch:** `feat/bmw-model-info`
- **Merged:** PR #4 (`037b0cf`)
- **Commits:**
  - `ae74f72` — add estimated BMW model info section and PDF support
  - `edf4f8e` — match bare numeric DVSA models and fall back to MOT engine size

## 1. What it does

For vehicles whose make is BMW, the report adds an **estimated** model info
section showing:

- Series and badge (e.g. `4 Series 420i`)
- Chassis codes and body style where known (e.g. `F32 / F33 / F36`)
- Engine code, capacity and cylinder count (e.g. `B48B20 · 2.0L · 4-cyl`)
- Fuel/powertrain and drivetrain detection (`xDrive` / `sDrive`)
- Engine and chassis common issues from the knowledge base
- Confidence: `single` when one candidate and one chassis match, otherwise
  `possible` with the list of candidate variants and production year ranges

It is **not a VIN build record**. It cannot identify factory options, paint or
trim codes, and does not claim an exact build date.

## 2. Inputs and data flow

1. The DVLA vehicle response supplies `make`, `model`, `yearOfManufacture`,
   `fuelType` and `engineCapacity`.
2. The normalised MOT history supplies `model`, `manufactureDate`, `fuelType`
   and `engineSize`.
3. `src/components/VehicleReport.jsx` builds `bmwInput` only when
   `vehicle.make` is BMW:
   - `model` combines the DVLA and MOT model strings (deduplicated).
   - `year` uses DVLA `yearOfManufacture`; `manufactureDate` is a fallback when
     parsing the model year.
   - `fuelType` prefers DVLA data, falling back to MOT data.
   - `engineCapacity` falls back to MOT `engineSize` if DVLA capacity is
     missing.
4. `getBmwInfo(bmwInput)` is loaded lazily from `src/utils/bmwSpec.js` so the
   reference table stays out of the initial browser bundle.
5. The result is rendered by `src/components/BmwModelSection.jsx`. On download,
   the same inputs are used to resolve `bmwInfo` if it has not loaded yet, and
   `src/pdf/ReportDocument.jsx` renders `BmwInfoSection`.

A null result (non-BMW, no matching badge, or no candidate after filtering)
simply omits the section from both the page and the PDF.

## 3. Knowledge base

`src/data/bmwModels.js` contains a curated UK-market BMW reference table for
roughly 2011 onward (F/G/I generations):

- `BMW_MODELS` — rows built by the `model()` helper:
  `series`, `badge`, `chassis`, `fromYear`, `toYear` (`null` means current),
  `fuel`, `engine`, `capacityCc`, plus optional `electrified` and
  `bodyStyleChassis`.
- `BMW_ENGINES` — engine code, family, capacity, cylinders, common issues.
- `BMW_CHASSIS` — chassis code, series, body style, production years and
  common issues.
- `getBmwModelIssues({ engine, chassis })` — collects and deduplicates engine
  and chassis issues, tagging each with its `source` (`engine` or `chassis`)
  and source code.

Year windows intentionally overlap around facelifts and engine changeovers
(e.g. N20 → B48) so the matcher returns every plausible candidate instead of
guessing.

## 4. Matching rules (`src/utils/bmwSpec.js`)

1. **Make check:** `isBmwMake` accepts `BMW` and strings starting with `BMW `.
2. **Text normalisation:** uppercase, strip non-alphanumeric characters to
   spaces, and split `XDRIVE`/`SDRIVE` from following digits.
3. **Badge matching:** `badgeMatches` accepts either the full badge phrase or a
   bare numeric token for numeric badges. This handles DVSA data that returns
   `420` instead of `420i` or `318` instead of `318i`. The longest matching
   badge wins (`M2 COMPETITION` beats `M2`).
4. **Series narrowing:** if the model text names a series, rows from other
   series sharing a badge are removed.
5. **Compatibility filters:**
   - **Fuel:** Diesel requires `DIESEL`; Electric excludes hybrid/petrol/diesel;
     regular Petrol rows require exactly `PETROL`; electrified Petrol rows
     require a hybrid/plug-in/electric fuel string and reject diesel.
   - **Capacity:** when both row and vehicle capacities are present, they must
     be within 60 cc.
   - **Year:** row production window must include the parsed model year (open
     `toYear` defaults to the current year + 1).
6. **Body style / drivetrain:** body style phrases (`Gran Coupe`, `Touring`,
   `Convertible`, `Saloon`, etc.) select `bodyStyleChassis` when available;
   `XDRIVE`/`SDRIVE` are detected for display.
7. **Candidate aggregation:** candidates are keyed by series, badge, fuel,
   engine, electrification and sorted chassis list. Year ranges are merged.
8. **Confidence & issues:** `single` only when there is one candidate and one
   chassis code; otherwise `possible`. Issues are deduplicated by title and
   sorted with `major` first.

## 5. Verified examples

Run `getBmwInfo` directly in Node:

```bash
node --input-type=module <<'EOF'
import { getBmwInfo } from "./src/utils/bmwSpec.js";

console.log(
  getBmwInfo({
    make: "BMW",
    model: "420",
    year: 2017,
    fuelType: "Petrol",
    engineCapacity: 1998,
  })
);
EOF
```

Expected results:

| Input | Result |
| --- | --- |
| `YK67NTN`: model `420`, 2017, Petrol, 1998 cc | `420i`, `B48B20`, chassis `F32 / F33 / F36`, years `2016-2020`, confidence `possible` |
| `YA18UEV`: model `318`, 2018, Petrol, 1499 cc | `318i`, `B38B15`, chassis `F30 / F31`, years `2015-2019`, confidence `possible` |
| `440I M SPORT GRAN COUPE`, 2018, Petrol, 2998 cc | `440i`, `B58B30`, chassis `F36`, confidence `single` |
| `M2 COMPETITION`, 2020, Petrol, 2998 cc | `M2 Competition`, `S55B30`, chassis `F87`, confidence `single` |
| `420D`, 2017, Petrol, 1998 cc | `null` (diesel badge filtered out by fuel) |

`npm run build` should emit `bmwSpec` as a separate lazy chunk and pass.

## 6. Relevant files

| Area | Files |
| --- | --- |
| Matcher | `src/utils/bmwSpec.js` |
| Reference data | `src/data/bmwModels.js` |
| Screen UI | `src/components/BmwModelSection.jsx`, `src/components/VehicleReport.jsx` |
| PDF | `src/pdf/ReportDocument.jsx`, `src/utils/downloadPdf.js`, `src/pdf/renderReportPdf.js` |
| Dev preview | `src/data/sampleReport.js`, `src/components/ReportPreview.jsx` |

## 7. Known limitations

- **Estimate only:** based on badge/model text, year, fuel and capacity — not a
  VIN decode or factory build sheet.
- **UK-market table:** coverage is curated for common UK BMW generations from
  roughly 2011 onward; older or rare variants may return no match.
- **Ambiguous body styles:** when DVSA omits the body style, multiple chassis
  are shown as possible matches rather than guessing one.
- **Issue lists are guidance:** they reflect common reported problems, not a
  prediction that a specific car has or will have them.
