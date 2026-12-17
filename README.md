# Fire Blind Spots

An open, citizen-annotated observatory of Greek wildfires. A civic-tech and
art-science prototype, not a commercial product.

**Live demo:** [evros-fireline-atlas.lovable.app](https://evros-fireline-atlas.lovable.app)  
**Status:** early prototype with illustrative placeholder data  
**Map view:** Evros 2023 with sources compared

![Evros 2023 map with illustrative source layers and reported-area comparison](docs/screenshots/map.png)

## Concept

The same wildfire has different sizes depending on who measured it. The August
2023 Evros wildfire was reported as:

| Source         | Reported area  | When                                                                                              |
| -------------- | -------------- | ------------------------------------------------------------------------------------------------- |
| Copernicus EMS | over 81,000 ha | 28 Aug 2023, during the fire                                                                      |
| OECD           | 93,880 ha      | 2024 report _Taming Wildfires in the Context of Climate Change: The Case of Greece_; no perimeter |
| EFFIS          | 96,610 ha      | date to be added                                                                                  |

Fire Blind Spots makes this disagreement visible instead of hiding it, and lets
people who lived the fire (residents, volunteer firefighters, ecologists,
shepherds) annotate what satellites and official records missed.

These differences are different views, not necessarily errors: timing,
resolution and definitions (provisional or final perimeter, forest or total
area) vary between sources.

## What the prototype does

- **Map**: pick a fire (Evros 2023, North Evia 2021), switch sources on and off
  and overlay them.
- **Sources compared**: per source, the area, measurement date, spatial
  resolution, method and an uncertainty note, plus a bar comparison.
- **Blind spots**: community annotations, each labelled as Measurement, Lived /
  situated knowledge, Interpretation or Speculation.
- **Review** (`/review`): a passcode-protected moderation queue. New annotations
  are pending and only approved ones are public.
- **About** (`/about`): the project, its principles and credits.
- **How to read this map**: a short first-visit intro, reopened from the "?"
  button.
- English and Greek interface.

## How review works

1. A contributor drops a pin and submits an annotation. It is saved as pending
   and the contributor sees "waiting for review".
2. A reviewer opens `/review` and enters the passcode. The passcode is checked
   on the server; it never reaches the browser code.
3. **Approve**: the annotation appears on the public map.
4. **Reject (with a reason)**: the annotation is never shown publicly. It stays
   stored with its status, reason and review time, and leaves the queue.
   Contributors are not notified, because the app collects no emails or
   accounts.

### Review queue (passcode-protected)

![Passcode-protected review queue with no pending annotations](docs/screenshots/review.png)

## Honesty rules

- Shapes on the map are **illustrative placeholders**, not official perimeters,
  and are labelled as such everywhere.
- Every number has a source and a date. Unknown values read "to be added";
  nothing is estimated or invented.
- Example annotations are flagged "Example" and are not real reports.
- No partnership is claimed. Co-design with volunteer forest-protection groups
  and ecologists is planned, not agreed.
- No accounts, no emails, no cookies or analytics. The name field is optional.

## Data-source plan

| Source                           | What it will provide                 | Status                |
| -------------------------------- | ------------------------------------ | --------------------- |
| Copernicus EMS (rapid mapping)   | Perimeters mapped during activations | Placeholder shape     |
| EFFIS                            | Burned-area perimeters               | Placeholder shape     |
| FireHub / BEYOND (NOA)           | Hotspot detections                   | Placeholder points    |
| data.gov.gr Fire Service records | Ground reports                       | Placeholder shape     |
| OECD                             | Reported figure only, no perimeter   | Figure for Evros 2023 |
| Sentinel-2 (Copernicus)          | Burn-scar imagery for validation     | Planned               |

All fire and source data sits behind one function, `getFires()` in
`src/data/fires.ts`, which returns GeoJSON-shaped geometry. Replacing its body
with a request to a backend is the only change the interface needs.

## Roadmap

1. **Go backend with real GeoJSON ingestion**: fetch and normalise perimeters
   and hotspots from Copernicus EMS, EFFIS, FireHub / BEYOND and data.gov.gr,
   serve them as GeoJSON, and replace the placeholder data behind `getFires()`.
2. **Review rules co-designed with communities**: invite volunteer
   forest-protection groups and ecologists to shape the annotation schema and
   the moderation rules, and replace the prototype passcode with real reviewer
   accounts.
3. **Transparent moderation**: a public rejection log (reasons only, no
   content), a way to correct and resubmit an annotation, and a data-retention
   rule for rejected annotations, all co-designed with contributors.
4. **Bilingual docs**: documentation and contribution guides in Greek and
   English.
5. **Replication guide**: so other Mediterranean regions can run their own
   instance for fires, floods or heatwaves.

## Project layout

- `src/data/fires.ts`: sources, fires and `getFires()`
- `src/data/exampleAnnotations.ts`: flagged example annotations
- `src/i18n/translations.ts`: English and Greek interface text
- `src/routes/`: the Map (`index.tsx`), Review and About pages
- `src/components/map/`: map, layer panel, comparison panel, annotation form
- `src/lib/review.functions.ts`: server-side review actions, each checking the
  review passcode (`REVIEW_PASSCODE`, kept as a server secret)

## Development

```sh
bun install
bun run dev
bun run test
```

Built with React, TypeScript, Tailwind CSS, TanStack Start and Leaflet, with
OpenStreetMap tiles. Annotations are stored in Lovable Cloud.

Built with AI-assisted tools (Lovable for the prototype, Claude Code for further development).

## Sources

- Copernicus Emergency Management Service, rapid mapping of the Evros wildfire
  (August 2023)
- European Forest Fire Information System (EFFIS)
- OECD (2024), _Taming Wildfires in the Context of Climate Change: The Case of
  Greece_
- FireHub, BEYOND Centre, National Observatory of Athens
- Hellenic Fire Service records on data.gov.gr

## Author

Eleni Mimarou (@hmim), full-stack developer in training at Zone01 Athens (Go,
JavaScript).

## Licences

- Code: MIT (see `LICENSE`)
- Annotations: CC BY 4.0

## Credit

Prototype built for the Mozilla Foundation Fellowship application (LAS Art
Foundation challenge: planetary observatory).
