# Fire Blind Spots: build plan

An open, citizen-annotated observatory of Greek wildfires that shows how the same fire is measured differently by different sources, and lets people who lived it add what the records missed.

## What you will get

### 1. Map (home page)
- Full-width map of Greece on OpenStreetMap, with a fire selector: Evros 2023 and North Evia 2021. Choosing a fire moves the map to it.
- Always-visible banner: "Demo data: shapes are illustrative placeholders, not official perimeters. Real Copernicus/EFFIS data coming."
- Sources panel with one checkbox per source, each with its own colour and legend:
  - Copernicus EMS (rapid mapping): shape
  - EFFIS (burned area): shape
  - FireHub / BEYOND (hotspots): points
  - Fire Service report: shape
  Every shape and point is tagged "illustrative" in its popup and legend.
  OECD has no map layer and no checkbox, because it is a report with no perimeter.
- "Sources compared" panel on the right (a bottom sheet on phones). Per source: name, area in hectares, measurement date, spatial resolution, method, uncertainty note.
  - Evros 2023 uses only the numbers you gave: Copernicus EMS "over 81,000 ha (28 Aug 2023, during the fire)", OECD 93,880 ha, EFFIS 96,610 ha.
  - OECD appears as a report-only source in this panel and in the bar chart (Evros 2023 only), labelled "report, no perimeter".
  - Anything you did not supply (North Evia areas, FireHub and Fire Service areas, dates, resolutions) shows "to be added".
- Horizontal bar comparison of hectares per source, with the note: "These differences are different views, not necessarily errors: timing, resolution and definitions vary." Sources without a number show a "to be added" row instead of a bar.
- "Blind spots" toggle showing community pins, colour-coded by knowledge type, with a legend.
- "How to read this map" intro on first visit: three lines at most, dismissible, and reopened any time from a "?" button.

### 2. Adding an annotation
- "Add annotation" switch; while on, clicking the map drops a pin and opens the form.
- Fields: title, description (500 characters, with counter), knowledge type (required: Measurement, Lived / situated knowledge, Interpretation, Speculation), optional date and time of observation, optional name or "Anonymous", and the required CC BY 4.0 agreement checkbox.
- New annotations are saved as pending and the contributor sees a "waiting for review" confirmation. Only approved ones appear on the public map.
- Three example pins flagged "Example" so the map is not empty: "Spot fire not visible in satellite data", "Vulture roost area (Dadia) lost", "Evacuation road blocked".

### 3. Review page (/review)
- Protected by a review passcode. The passcode is checked on the server and kept as a secret; it never appears in the code that runs in the browser.
- Queue of pending annotations with Approve and Reject buttons and a reason field.
- Note: "Admin-only in production; review rules will be co-written with contributors".

### 4. About page (/about)
- What the project is, the problem (one fire, many sizes), how it works, and the principles.
- "Planned co-design" section: groups will be invited; no partnership is claimed.
- Privacy line: "No accounts, no emails, no cookies or analytics. The name field is optional."
- Licences: code under MIT, annotations under CC BY 4.0.
- Mozilla Foundation Fellowship credit line and the data sources list.

### Across the app
- Header with navigation and an EN / EL switch; all labels translated into Greek, choice remembered on the device.
- Footer: "Open source prototype. Code: MIT · Annotations: CC BY 4.0"
- Look: dark charcoal with ember orange and amber accents, muted blue-grey for neutral controls, serif headings and clean sans-serif UI text, high contrast, fully keyboard-usable.
- LICENSE file (MIT) for the code; annotations stay CC BY 4.0.
- README with the concept, the data-source plan and the roadmap (Go backend with real GeoJSON ingestion, co-designed review rules, bilingual docs).

## One thing you will do
When the review page is built, a secure form will ask you to choose the review passcode. You type it there, not in the chat, and you can change it later.

## Build order
The first three steps come first so a working demo exists early.
1. Set up the web app, the visual theme and the EN / EL text.
2. Seed data for fires and sources, including OECD as report-only, plus the example annotations.
3. Map page: map, fire selector, source toggles, comparison panel, bar chart, banner, and the "How to read this map" intro. This is the early demo, with example pins only.
4. Turn on Lovable Cloud and create the annotations storage.
5. Annotation form and community pins.
6. Review page with the passcode.
7. About page, footer, LICENSE, README.
8. Check on desktop and phone sizes, in both languages, and test the submit, approve and reject path, including a wrong passcode.

## Technical details
- Stack: React + TypeScript + Tailwind on TanStack Start (the web app framework used here), react-leaflet for the map, OpenStreetMap raster tiles with attribution. The map loads in the browser only.
- Routes: `/`, `/review`, `/about`, each with its own title and description.
- Data layer: `src/data/fires.ts` exports the types and an async `getFires()` returning GeoJSON-shaped features per source, so swapping in the Go backend means changing only that function. `src/data/exampleAnnotations.ts` holds the flagged examples. Each source has a `hasMapLayer` flag (false for OECD, which is listed only for Evros 2023). Hectares are stored as `number | null` plus a display label (for "over 81,000 ha"), with `null` rendered as "to be added".
- Storage: Lovable Cloud (it runs on Supabase, as you asked) with one table, `annotations`: id, fire_id, lat, lng, title, description (max 500 enforced), knowledge_type, observed_at, contributor_name, license_accepted, status (pending / approved / rejected, default pending), review_reason, reviewed_at, created_at.
- Access rules: visitors can read only approved rows and can insert only pending rows with the licence accepted. The review queue and the approve / reject actions run on the server, so pending rows are never readable straight from the browser.
- Review passcode: stored as a server secret (`REVIEW_PASSCODE`) that you enter in a secure form. Every review server function (list, approve, reject) receives the passcode and compares it on the server in constant time before doing anything; a wrong passcode returns nothing. The browser keeps the typed passcode only in memory for the open tab.
- Intro: "seen" state remembered on the device; no cookies or analytics anywhere in the app.
- Translations: a small typed dictionary (`en`, `el`) with a context hook; no heavy library.
- Tests: small checks for the rules that matter: unknown areas show "to be added", new annotations are pending, only approved ones are public, review actions are refused without the right passcode.
