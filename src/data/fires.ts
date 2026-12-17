/**
 * Fire and source data for Fire Blind Spots.
 *
 * Everything the app knows about fires and sources comes through getFires().
 * It is async and returns GeoJSON-shaped geometry on purpose: a Go backend
 * serving GeoJSON will replace the body of getFires() later, and nothing else
 * in the app should need to change.
 *
 * HONESTY RULES for this file:
 * - Geometry here is ILLUSTRATIVE placeholder data, never an official perimeter.
 * - A number appears only when it was reported by the named source.
 * - Anything unknown is null, which the interface shows as "to be added".
 */
import type { Feature, MultiPoint, Polygon } from "geojson";

import type { Localized } from "@/i18n/translations";

export type SourceId = "copernicus-ems" | "effis" | "firehub" | "fire-service" | "oecd";
export type SourceMethod = "satellite" | "hotspots" | "ground" | "report";
export type SourceLayerKind = "polygon" | "points" | "none";

export interface SourceDef {
  id: SourceId;
  name: Localized;
  /** Short descriptor shown next to the name, e.g. "rapid mapping". */
  descriptor: Localized;
  color: string;
  layerKind: SourceLayerKind;
  /** False for report-only sources, which have no perimeter to draw. */
  hasMapLayer: boolean;
}

export interface SourceMeasurement {
  sourceId: SourceId;
  /** Reported burned area in hectares; null means "to be added". */
  areaHa: number | null;
  /** "over" when the source reported a lower bound rather than a final figure. */
  areaQualifier: "over" | null;
  /** ISO date of the measurement; null means "to be added". */
  measuredOn: string | null;
  dateNote: Localized | null;
  /** Spatial resolution; null means "to be added". */
  resolution: Localized | null;
  method: SourceMethod;
  uncertainty: Localized;
  /** Illustrative placeholder geometry; null for report-only sources. */
  geometry: Feature<Polygon | MultiPoint> | null;
  /** True while the geometry is a placeholder and not the source's own data. */
  illustrative: boolean;
}

export interface Fire {
  id: string;
  name: Localized;
  /** [latitude, longitude] */
  center: [number, number];
  zoom: number;
  measurements: SourceMeasurement[];
}

export interface FireData {
  sources: SourceDef[];
  fires: Fire[];
}

const SOURCES: SourceDef[] = [
  {
    id: "copernicus-ems",
    name: { en: "Copernicus EMS", el: "Copernicus EMS" },
    descriptor: { en: "rapid mapping", el: "ταχεία χαρτογράφηση" },
    color: "#ff7a1a",
    layerKind: "polygon",
    hasMapLayer: true,
  },
  {
    id: "effis",
    name: { en: "EFFIS", el: "EFFIS" },
    descriptor: { en: "burned area", el: "καμένη έκταση" },
    color: "#ffc533",
    layerKind: "polygon",
    hasMapLayer: true,
  },
  {
    id: "firehub",
    name: { en: "FireHub / BEYOND", el: "FireHub / BEYOND" },
    descriptor: { en: "hotspots", el: "θερμά σημεία" },
    color: "#ff5c7a",
    layerKind: "points",
    hasMapLayer: true,
  },
  {
    id: "fire-service",
    name: { en: "Fire Service report", el: "Αναφορά Πυροσβεστικού Σώματος" },
    descriptor: { en: "ground report", el: "επίγεια αναφορά" },
    color: "#63c7ff",
    layerKind: "polygon",
    hasMapLayer: true,
  },
  {
    id: "oecd",
    name: { en: "OECD", el: "ΟΟΣΑ" },
    descriptor: { en: "report", el: "έκθεση" },
    color: "#c3b2ff",
    layerKind: "none",
    hasMapLayer: false,
  },
];

/** Deterministic wobbly ellipse: an obviously hand-made placeholder shape. */
function placeholderPolygon(
  center: [number, number],
  radiusLat: number,
  radiusLng: number,
  seed: number,
  label: string,
): Feature<Polygon> {
  const [lat, lng] = center;
  const steps = 36;
  const ring: [number, number][] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const wobble =
      1 +
      0.17 * Math.sin(a * 3 + seed) +
      0.09 * Math.sin(a * 5 + seed * 2.3) +
      0.05 * Math.cos(a * 7 + seed * 0.7);
    ring.push([lng + Math.cos(a) * radiusLng * wobble, lat + Math.sin(a) * radiusLat * wobble]);
  }
  const first = ring[0];
  if (first) ring.push(first);
  return {
    type: "Feature",
    properties: { illustrative: true, label },
    geometry: { type: "Polygon", coordinates: [ring] },
  };
}

/** Deterministic scatter of placeholder points inside an ellipse. */
function placeholderPoints(
  center: [number, number],
  radiusLat: number,
  radiusLng: number,
  count: number,
  label: string,
): Feature<MultiPoint> {
  const [lat, lng] = center;
  const coordinates: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const a = i * 2.399963;
    const r = Math.sqrt((i + 0.5) / count);
    coordinates.push([lng + Math.cos(a) * radiusLng * r, lat + Math.sin(a) * radiusLat * r]);
  }
  return {
    type: "Feature",
    properties: { illustrative: true, label },
    geometry: { type: "MultiPoint", coordinates },
  };
}

const DATE_AND_RESOLUTION_PENDING: Localized = {
  en: "Measurement date and resolution for this figure are to be added.",
  el: "Η ημερομηνία μέτρησης και η ανάλυση για αυτόν τον αριθμό θα προστεθούν.",
};

const HOTSPOT_NOTE: Localized = {
  en: "Hotspots mark detected heat, not burned area, so there is no area figure to compare yet.",
  el: "Τα θερμά σημεία δείχνουν ανιχνευμένη θερμότητα, όχι καμένη έκταση, οπότε δεν υπάρχει ακόμη έκταση για σύγκριση.",
};

const GROUND_NOTE: Localized = {
  en: "Figure from the Fire Service records is to be added.",
  el: "Ο αριθμός από τα αρχεία του Πυροσβεστικού Σώματος θα προστεθεί.",
};

const ALL_PENDING: Localized = {
  en: "Figures for this fire are to be added.",
  el: "Οι αριθμοί για αυτή την πυρκαγιά θα προστεθούν.",
};

const EVROS_CENTER: [number, number] = [41.03, 26.03];
const EVIA_CENTER: [number, number] = [38.88, 23.27];

const FIRES: Fire[] = [
  {
    id: "evros-2023",
    name: { en: "Evros 2023", el: "Έβρος 2023" },
    center: EVROS_CENTER,
    zoom: 10,
    measurements: [
      {
        sourceId: "copernicus-ems",
        areaHa: 81000,
        areaQualifier: "over",
        measuredOn: "2023-08-28",
        dateNote: { en: "during the fire", el: "κατά τη διάρκεια της πυρκαγιάς" },
        resolution: null,
        method: "satellite",
        uncertainty: {
          en: "Reported while the fire was still burning, as a lower bound. Resolution is to be added.",
          el: "Αναφέρθηκε ενώ η πυρκαγιά ήταν ακόμη ενεργή, ως κατώτατο όριο. Η ανάλυση θα προστεθεί.",
        },
        geometry: placeholderPolygon(EVROS_CENTER, 0.13, 0.21, 0.4, "Copernicus EMS"),
        illustrative: true,
      },
      {
        sourceId: "oecd",
        areaHa: 93880,
        areaQualifier: null,
        measuredOn: null,
        dateNote: null,
        resolution: null,
        method: "report",
        uncertainty: {
          en: "Figure taken from a report, with no perimeter to draw. Report date is to be added.",
          el: "Αριθμός από έκθεση, χωρίς περίμετρο προς σχεδίαση. Η ημερομηνία της έκθεσης θα προστεθεί.",
        },
        geometry: null,
        illustrative: false,
      },
      {
        sourceId: "effis",
        areaHa: 96610,
        areaQualifier: null,
        measuredOn: null,
        dateNote: null,
        resolution: null,
        method: "satellite",
        uncertainty: DATE_AND_RESOLUTION_PENDING,
        geometry: placeholderPolygon([41.035, 26.02], 0.145, 0.225, 1.9, "EFFIS"),
        illustrative: true,
      },
      {
        sourceId: "firehub",
        areaHa: null,
        areaQualifier: null,
        measuredOn: null,
        dateNote: null,
        resolution: null,
        method: "hotspots",
        uncertainty: HOTSPOT_NOTE,
        geometry: placeholderPoints([41.03, 26.04], 0.12, 0.2, 24, "FireHub / BEYOND"),
        illustrative: true,
      },
      {
        sourceId: "fire-service",
        areaHa: null,
        areaQualifier: null,
        measuredOn: null,
        dateNote: null,
        resolution: null,
        method: "ground",
        uncertainty: GROUND_NOTE,
        geometry: placeholderPolygon([41.015, 26.05], 0.115, 0.185, 3.1, "Fire Service"),
        illustrative: true,
      },
    ],
  },
  {
    id: "north-evia-2021",
    name: { en: "North Evia 2021", el: "Βόρεια Εύβοια 2021" },
    center: EVIA_CENTER,
    zoom: 10,
    measurements: [
      {
        sourceId: "copernicus-ems",
        areaHa: null,
        areaQualifier: null,
        measuredOn: null,
        dateNote: null,
        resolution: null,
        method: "satellite",
        uncertainty: ALL_PENDING,
        geometry: placeholderPolygon(EVIA_CENTER, 0.105, 0.135, 2.2, "Copernicus EMS"),
        illustrative: true,
      },
      {
        sourceId: "effis",
        areaHa: null,
        areaQualifier: null,
        measuredOn: null,
        dateNote: null,
        resolution: null,
        method: "satellite",
        uncertainty: ALL_PENDING,
        geometry: placeholderPolygon([38.885, 23.26], 0.118, 0.15, 0.9, "EFFIS"),
        illustrative: true,
      },
      {
        sourceId: "firehub",
        areaHa: null,
        areaQualifier: null,
        measuredOn: null,
        dateNote: null,
        resolution: null,
        method: "hotspots",
        uncertainty: HOTSPOT_NOTE,
        geometry: placeholderPoints([38.88, 23.275], 0.095, 0.125, 20, "FireHub / BEYOND"),
        illustrative: true,
      },
      {
        sourceId: "fire-service",
        areaHa: null,
        areaQualifier: null,
        measuredOn: null,
        dateNote: null,
        resolution: null,
        method: "ground",
        uncertainty: ALL_PENDING,
        geometry: placeholderPolygon([38.872, 23.285], 0.092, 0.12, 4.0, "Fire Service"),
        illustrative: true,
      },
    ],
  },
];

/**
 * The single entry point for fire and source data.
 * Replace the body with a fetch to the Go backend when it exists.
 */
export async function getFires(): Promise<FireData> {
  return { sources: SOURCES, fires: FIRES };
}
