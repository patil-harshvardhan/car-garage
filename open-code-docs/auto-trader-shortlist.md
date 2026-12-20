# Auto Trader Shortlist

How shortlist listing links, comparison notes and checkable markers are stored
and shown on the garage and vehicle report pages.

- **Branch:** `feat/auto-trader-shortlist`
- **Merged:** PR #5 (`1b367be`)
- **Commits:**
  - `69aac50` — add Auto Trader shortlist links, notes and markers
  - `fcc4492` — load saved links and notes on report page

## 1. What it does

Each vehicle saved in the garage can carry shortlist metadata:

- An **Auto Trader listing link**
- Free-text **notes** for comparing candidates
- Eight checkable **markers** (ticked/unticked after reading the report)

The garage shows a summary per vehicle (listing link, notes preview and marker
count) and, once two or more vehicles are saved, a side-by-side comparison
table of links, notes and every marker. The data is stored locally in the
browser — there is no backend or account sync.

## 2. Stored data shape

Everything lives under the existing `localStorage` key `garage-vehicles`. Each
garage entry is the DVLA vehicle object plus a `shortlist` object:

```json
{
  "registrationNumber": "YK67NTN",
  "make": "BMW",
  "model": "420",
  "shortlist": {
    "listingUrl": "https://www.autotrader.co.uk/car-details/...",
    "notes": "FSH, 2 keys, viewing Saturday",
    "checks": {
      "fullServiceHistory": true,
      "twoKeys": true
    }
  }
}
```

Only known marker ids are kept, and only truthy checks are stored. Older
garage entries without a `shortlist` field are normalised to an empty shortlist
when loaded.

### Markers

Defined in `SHORTLIST_MARKERS` (`src/utils/shortlist.js`):

- `fullServiceHistory` — Full service history
- `twoKeys` — 2 keys
- `motSixMonths` — MOT 6+ months
- `noAdvisories` — No MOT advisories
- `timingChainDone` — Cambelt / chain done
- `noRecall` — No outstanding recall
- `hpiClear` — HPI clear
- `tyresBrakesGood` — Tyres & brakes good

## 3. Implementation

### `src/utils/shortlist.js`

- `normaliseShortlist(value)` — coerces any value into
  `{ listingUrl, notes, checks }`, filtering checks to known markers.
- `normaliseListingUrl(value)` — trims and prepends `https://` when no scheme
  is present.
- `listingUrlHref(value)` — returns a valid `http(s)` URL or `null`; non-http
  schemes are rejected.
- `checkedMarkerCount(shortlist)` — count of ticked markers.
- `loadGarageVehicles()` / `saveGarageVehicles(vehicles)` — safe localStorage
  read/write with normalisation and error handling.
- `loadVehicleShortlist(registrationNumber, fallback)` — reads the stored
  shortlist for a vehicle, falling back to the supplied value.
- `saveVehicleShortlist(vehicle, shortlist)` — upserts the vehicle and writes
  its normalised shortlist back to storage.

### Adding a vehicle (`src/components/Garage.jsx`)

- The add form has an optional **Auto Trader listing link** field next to the
  registration input.
- `addCar` normalises the registration, fetches DVLA details, attaches an
  initial shortlist with the normalised link, and calls `saveGarageVehicles`
  immediately before updating state.
- Garage rows display the listing link (opens in a new tab), the notes preview
  and a checked-marker badge.
- The `useEffect` on `vehicles` keeps localStorage in sync for removals and
  other changes.

### Report page (`src/components/ShortlistEditor.jsx`)

`CarDetails.jsx` fetches a fresh vehicle from the DVLA API, which has no
`shortlist` field. Therefore the editor hydrates from localStorage by
registration using `loadVehicleShortlist(vehicle.registrationNumber,
vehicle.shortlist)` instead of trusting the API object. It re-syncs when the
registration changes.

The section lets the user:

- edit the Auto Trader link (normalised on blur; "Open listing" opens in a new
  tab with `noopener noreferrer`; invalid links show a warning)
- edit multi-line notes
- toggle markers with visible checked styling and a marker count badge

Every change persists through `saveVehicleShortlist`. Because the editor loads
the saved shortlist first, editing notes or markers no longer overwrites the
saved listing link.

### Comparison (`src/components/ShortlistCompare.jsx`)

Shown in the garage when at least two vehicles are saved. The table has one
column per vehicle and rows for:

- Auto Trader listing link
- Notes (preserving line breaks)
- Each marker, with a tick or dash

The first column is sticky so criteria stay visible when scrolling
horizontally on narrower screens.

## 4. Bug fix: link disappearing on the report page

The first version initialised the editor from `vehicle.shortlist`, but the
report page fetches a fresh vehicle object without shortlist data. That made
the link field appear empty, and the next edit (`{ ...shortlist, notes }`)
wrote that empty shortlist back over the stored entry, wiping the link.

`fcc4492` fixed this by:

1. Adding `loadVehicleShortlist` to read stored shortlist data by registration.
2. Hydrating `ShortlistEditor` from localStorage instead of the API object.
3. Saving the garage immediately on add in `Garage.jsx` to remove any
   persistence race before navigating to the report.

Verified with `npm run build` and a localStorage simulation that loads a linked
vehicle with a fresh API object, edits notes, and confirms the link remains.

## 5. Relevant files

| Area | Files |
| --- | --- |
| Storage and helpers | `src/utils/shortlist.js` |
| Report editor | `src/components/ShortlistEditor.jsx`, `src/components/CarDetails.jsx` |
| Garage add/summary | `src/components/Garage.jsx` |
| Compare table | `src/components/ShortlistCompare.jsx` |

## 6. Known limitations

- **Device-local only:** shortlists live in `localStorage`; they do not sync
  between browsers/devices and are lost if site data is cleared.
- **Preset markers:** the eight markers are fixed in code; there is no custom
  marker or per-car weighting yet.
- **Not in the PDF:** shortlist links, notes and markers are workspace data and
  are not included in the downloadable vehicle report.
- **External links:** Auto Trader listings can be removed or expire; the app
  only stores and opens the URL.
