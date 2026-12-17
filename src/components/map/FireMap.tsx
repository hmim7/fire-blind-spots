import { useEffect, useMemo } from "react";
import L, { type Map as LeafletMap } from "leaflet";
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";

import type { Fire, SourceDef, SourceId } from "@/data/fires";
import { useLanguage } from "@/i18n/LanguageProvider";
import { KNOWLEDGE_COLORS, type KnowledgeType, type MapAnnotation } from "@/lib/annotations";
import { formatDateTime } from "@/lib/format";

export interface FireMapProps {
  fire: Fire;
  sources: SourceDef[];
  visibleSources: Partial<Record<SourceId, boolean>>;
  annotations: MapAnnotation[];
  showBlindSpots: boolean;
  addMode: boolean;
  draft: { lat: number; lng: number } | null;
  onPick: (lat: number, lng: number) => void;
  onMapReady: (map: LeafletMap) => void;
}

function MapBridge({
  center,
  zoom,
  addMode,
  onPick,
  onMapReady,
}: {
  center: [number, number];
  zoom: number;
  addMode: boolean;
  onPick: (lat: number, lng: number) => void;
  onMapReady: (map: LeafletMap) => void;
}) {
  const map = useMap();

  useEffect(() => {
    onMapReady(map);
  }, [map, onMapReady]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) map.setView(center, zoom);
    else map.flyTo(center, zoom, { duration: 0.8 });
  }, [map, center, zoom]);

  useMapEvents({
    click(event) {
      if (addMode) onPick(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function pinIcon(color: string, letter: string, extraClass: string): L.DivIcon {
  return L.divIcon({
    className: "fbs-pin-wrap",
    html: `<span class="fbs-pin ${extraClass}" style="--pin:${color}"><span>${escapeHtml(letter)}</span></span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -26],
  });
}

export default function FireMap({
  fire,
  sources,
  visibleSources,
  annotations,
  showBlindSpots,
  addMode,
  draft,
  onPick,
  onMapReady,
}: FireMapProps) {
  const { t, lang, loc } = useLanguage();

  const icons = useMemo(() => {
    const make = (type: KnowledgeType, example: boolean) =>
      pinIcon(KNOWLEDGE_COLORS[type], t.knowledge[type].letter, example ? "fbs-pin-example" : "");
    return {
      measurement: { normal: make("measurement", false), example: make("measurement", true) },
      lived: { normal: make("lived", false), example: make("lived", true) },
      interpretation: {
        normal: make("interpretation", false),
        example: make("interpretation", true),
      },
      speculation: { normal: make("speculation", false), example: make("speculation", true) },
    };
  }, [t]);

  const draftIcon = useMemo(() => pinIcon("#ffffff", "+", "fbs-pin-draft"), []);

  return (
    <MapContainer
      center={fire.center}
      zoom={fire.zoom}
      minZoom={5}
      scrollWheelZoom
      className="h-full w-full"
      aria-label={t.map.mapLabel}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapBridge
        center={fire.center}
        zoom={fire.zoom}
        addMode={addMode}
        onPick={onPick}
        onMapReady={onMapReady}
      />

      {fire.measurements.map((m) => {
        const source = sources.find((s) => s.id === m.sourceId);
        if (!source || !m.geometry || visibleSources[m.sourceId] === false) return null;
        const key = `${fire.id}-${m.sourceId}`;
        const popup = (
          <Popup>
            <p className="font-semibold">{loc(source.name)}</p>
            <p className="mt-1 text-xs uppercase tracking-wide text-amber">
              {t.common.illustrative}
            </p>
            <p className="mt-1 text-muted-foreground">
              {m.geometry.geometry.type === "Polygon"
                ? t.map.illustrativeShape
                : t.map.illustrativePoints}
            </p>
          </Popup>
        );

        if (m.geometry.geometry.type === "Polygon") {
          return (
            <GeoJSON
              key={key}
              data={m.geometry}
              style={{
                color: source.color,
                weight: 2,
                dashArray: "7 6",
                fillColor: source.color,
                fillOpacity: 0.14,
              }}
            >
              {popup}
            </GeoJSON>
          );
        }

        return m.geometry.geometry.coordinates.map((point, i) => {
          const lng = point[0];
          const lat = point[1];
          if (lng === undefined || lat === undefined) return null;
          return (
            <CircleMarker
              key={`${key}-${i}`}
              center={[lat, lng]}
              radius={5}
              pathOptions={{
                color: "#1b1917",
                weight: 1,
                fillColor: source.color,
                fillOpacity: 0.95,
              }}
            >
              {popup}
            </CircleMarker>
          );
        });
      })}

      {showBlindSpots &&
        annotations.map((a) => (
          <Marker
            key={a.id}
            position={[a.lat, a.lng]}
            icon={icons[a.knowledgeType][a.isExample ? "example" : "normal"]}
            title={a.title}
            alt={`${t.knowledge[a.knowledgeType].label}: ${a.title}`}
          >
            <Popup>
              <div className="flex flex-wrap items-center gap-1.5">
                {a.isExample && (
                  <span className="rounded-sm bg-amber px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-primary-foreground">
                    {t.common.example}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className="inline-block size-2.5 rounded-full"
                    style={{ backgroundColor: KNOWLEDGE_COLORS[a.knowledgeType] }}
                  />
                  {t.knowledge[a.knowledgeType].label}
                </span>
              </div>
              <p className="mt-1.5 font-serif text-base font-semibold leading-snug">{a.title}</p>
              <p className="mt-1 whitespace-pre-line text-muted-foreground">{a.description}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {t.map.by}: {a.contributor ?? t.common.anonymous}
                {a.observedAt ? ` · ${t.map.observed}: ${formatDateTime(a.observedAt, lang)}` : ""}
              </p>
            </Popup>
          </Marker>
        ))}

      {draft && (
        <Marker
          position={[draft.lat, draft.lng]}
          icon={draftIcon}
          title={t.map.newPin}
          alt={t.map.newPin}
        />
      )}
    </MapContainer>
  );
}
