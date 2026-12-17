import { useMutation, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { ClientOnly, createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { ChevronDown, ChevronUp, CircleHelp } from "lucide-react";
import { toast } from "sonner";
import type { Map as LeafletMap } from "leaflet";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { AnnotationForm } from "@/components/map/AnnotationForm";
import { ComparePanel } from "@/components/map/ComparePanel";
import { IntroDialog } from "@/components/map/IntroDialog";
import { LayersPanel } from "@/components/map/LayersPanel";
import { exampleAnnotations } from "@/data/exampleAnnotations";
import type { SourceId } from "@/data/fires";
import { useLanguage } from "@/i18n/LanguageProvider";
import type { MapAnnotation } from "@/lib/annotations";
import { fetchApprovedAnnotations, submitAnnotation } from "@/lib/annotations-api";
import { firesQueryOptions } from "@/lib/fire-queries";
import { cn } from "@/lib/utils";

// Leaflet needs the browser, so the map module loads only on the client.
const FireMap = lazy(() => import("@/components/map/FireMap"));

const INTRO_KEY = "fbs-intro-seen";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { fire?: string } => {
    const fire = search["fire"];
    return typeof fire === "string" ? { fire } : {};
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(firesQueryOptions),
  head: () => ({
    meta: [
      { title: "Fire Blind Spots: one wildfire, many sizes" },
      {
        name: "description",
        content:
          "Compare how Copernicus EMS, EFFIS, the OECD and others sized the same Greek wildfire, and read what people on the ground saw.",
      },
      { property: "og:title", content: "Fire Blind Spots: one wildfire, many sizes" },
      {
        property: "og:description",
        content:
          "An open, citizen-annotated observatory of Greek wildfires. Overlay the sources and see where they disagree.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MapPage,
  errorComponent: MapError,
  notFoundComponent: MapNotFound,
});

function MapError({ reset }: ErrorComponentProps) {
  const { t } = useLanguage();
  return (
    <div className="grid h-full place-items-center p-6 text-center">
      <div>
        <p className="text-muted-foreground">{t.common.loadError}</p>
        <button
          type="button"
          onClick={reset}
          className="mt-3 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          {t.common.retry}
        </button>
      </div>
    </div>
  );
}

function MapNotFound() {
  const { t } = useLanguage();
  return <p className="p-6 text-center text-muted-foreground">{t.common.notFound}</p>;
}

type SheetTab = "layers" | "compare";

function MapPage() {
  const { data } = useSuspenseQuery(firesQueryOptions);
  const { fires, sources } = data;
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { t, loc } = useLanguage();

  const fire = fires.find((f) => f.id === search.fire) ?? fires[0];

  const [visibleSources, setVisibleSources] = useState<Partial<Record<SourceId, boolean>>>({});
  const [showBlindSpots, setShowBlindSpots] = useState(true);
  const [sheetTab, setSheetTab] = useState<SheetTab>("compare");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [introOpen, setIntroOpen] = useState(false);
  const mapRef = useRef<LeafletMap | null>(null);

  // First visit: show the short intro once. Storage is read after hydration.
  useEffect(() => {
    try {
      if (!window.localStorage.getItem(INTRO_KEY)) setIntroOpen(true);
    } catch {
      setIntroOpen(true);
    }
  }, []);

  const handleIntroChange = useCallback((open: boolean) => {
    setIntroOpen(open);
    if (!open) {
      try {
        window.localStorage.setItem(INTRO_KEY, "1");
      } catch {
        // Ignore: the intro then shows again next visit.
      }
    }
  }, []);

  const handleMapReady = useCallback((map: LeafletMap) => {
    mapRef.current = map;
  }, []);

  const [addMode, setAddMode] = useState(false);
  const [draft, setDraft] = useState<{ lat: number; lng: number } | null>(null);
  const [formKey, setFormKey] = useState(0);

  const handlePick = useCallback((lat: number, lng: number) => {
    setDraft({ lat, lng });
    setFormKey((k) => k + 1);
  }, []);

  const fireId = fire?.id ?? "";

  // Community annotations load in the browser; access rules return approved ones only.
  const approved = useQuery({
    queryKey: ["annotations", "approved", fireId],
    queryFn: () => fetchApprovedAnnotations(fireId),
    enabled: fireId !== "",
  });

  const submit = useMutation({
    mutationFn: submitAnnotation,
    onSuccess: () => {
      setDraft(null);
      setAddMode(false);
      toast.success(t.form.success, { duration: 8000 });
    },
  });

  const handleAddModeChange = (value: boolean) => {
    setAddMode(value);
    if (value) {
      setShowBlindSpots(true);
      setSheetOpen(false);
    } else {
      setDraft(null);
    }
  };

  const annotations = useMemo<MapAnnotation[]>(() => {
    if (!fire) return [];
    const examples: MapAnnotation[] = exampleAnnotations
      .filter((a) => a.fireId === fire.id)
      .map((a) => ({
        id: a.id,
        fireId: a.fireId,
        lat: a.lat,
        lng: a.lng,
        title: loc(a.title),
        description: loc(a.description),
        knowledgeType: a.knowledgeType,
        observedAt: null,
        contributor: null,
        isExample: true,
      }));
    return [...examples, ...(approved.data ?? [])];
  }, [fire, loc, approved.data]);

  if (!fire) return null;

  const openTab = (tab: SheetTab) => {
    setSheetOpen(tab !== sheetTab || !sheetOpen);
    setSheetTab(tab);
  };

  const tabButton = (tab: SheetTab, label: string) => (
    <button
      type="button"
      aria-expanded={sheetOpen && sheetTab === tab}
      aria-controls={`panel-${tab}`}
      onClick={() => openTab(tab)}
      className={cn(
        "flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        sheetOpen && sheetTab === tab
          ? "bg-accent text-foreground"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
    </button>
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <IntroDialog open={introOpen} onOpenChange={handleIntroChange} />
      <AnnotationForm
        key={formKey}
        open={draft !== null}
        fireId={fire.id}
        position={draft}
        submitting={submit.isPending}
        failed={submit.isError}
        onCancel={() => {
          setDraft(null);
          submit.reset();
        }}
        onSubmit={(input) => submit.mutate(input)}
      />
      <p
        role="note"
        className="border-b border-amber/40 bg-amber/15 px-4 py-2 text-center text-sm font-medium text-amber"
      >
        {t.banner}
      </p>

      <div className="relative flex min-h-0 flex-1">
        <div
          className={cn(
            "relative isolate z-0 min-w-0 flex-1 lg:order-2",
            addMode && "fbs-add-mode",
          )}
        >
          <ClientOnly
            fallback={
              <div className="grid h-full place-items-center text-sm text-muted-foreground">
                {t.map.loadingMap}
              </div>
            }
          >
            <Suspense
              fallback={
                <div className="grid h-full place-items-center text-sm text-muted-foreground">
                  {t.map.loadingMap}
                </div>
              }
            >
              <FireMap
                fire={fire}
                sources={sources}
                visibleSources={visibleSources}
                annotations={annotations}
                showBlindSpots={showBlindSpots}
                addMode={addMode}
                draft={draft}
                onPick={handlePick}
                onMapReady={handleMapReady}
              />
            </Suspense>
          </ClientOnly>

          {addMode && (
            <div
              role="status"
              className="absolute left-1/2 top-3 z-[1001] flex w-max max-w-[calc(100%-7.5rem)] -translate-x-1/2 flex-col items-center gap-2 rounded-lg border border-ember bg-card px-3 py-2 text-center text-sm shadow-lg"
            >
              <span>{t.map.addHint}</span>
              <button
                type="button"
                onClick={() => {
                  const center = mapRef.current?.getCenter();
                  if (center) handlePick(center.lat, center.lng);
                }}
                className="rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground hover:bg-secondary/80"
              >
                {t.map.placeAtCentre}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIntroOpen(true)}
            aria-label={t.map.help}
            title={t.map.help}
            className="absolute right-3 top-3 z-[1001] grid size-10 place-items-center rounded-full border border-border bg-card text-foreground shadow-lg transition-colors hover:bg-accent"
          >
            <CircleHelp className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* One set of panels: side columns on wide screens, a bottom sheet on phones. */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex max-h-[70%] flex-col rounded-t-xl border-t border-border bg-surface shadow-[0_-8px_24px_oklch(0_0_0/45%)] lg:contents">
          <div className="flex items-center gap-1 p-1.5 lg:hidden">
            {tabButton("layers", t.map.layersTab)}
            {tabButton("compare", t.map.compareTab)}
            <button
              type="button"
              onClick={() => setSheetOpen((v) => !v)}
              aria-label={sheetOpen ? t.map.collapsePanel : t.map.expandPanel}
              className="grid size-9 shrink-0 place-items-center rounded-md text-muted-foreground hover:text-foreground"
            >
              {sheetOpen ? (
                <ChevronDown className="size-5" aria-hidden="true" />
              ) : (
                <ChevronUp className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>

          <aside
            id="panel-layers"
            aria-label={t.map.layersTab}
            className={cn(
              "min-h-0 overflow-y-auto lg:order-1 lg:block lg:w-72 lg:shrink-0 lg:border-r lg:border-border lg:bg-surface xl:w-80",
              sheetOpen && sheetTab === "layers" ? "block" : "hidden",
            )}
          >
            <LayersPanel
              fires={fires}
              fire={fire}
              sources={sources}
              visibleSources={visibleSources}
              onFireChange={(id) =>
                void navigate({ to: ".", search: (prev) => ({ ...prev, fire: id }) })
              }
              onSourceToggle={(id, visible) =>
                setVisibleSources((prev) => ({ ...prev, [id]: visible }))
              }
              showBlindSpots={showBlindSpots}
              onBlindSpotsChange={setShowBlindSpots}
              addMode={addMode}
              onAddModeChange={handleAddModeChange}
            />
          </aside>

          <aside
            id="panel-compare"
            aria-label={t.map.compareTab}
            className={cn(
              "min-h-0 overflow-y-auto lg:order-3 lg:block lg:w-[22rem] lg:shrink-0 lg:border-l lg:border-border lg:bg-surface xl:w-[26rem]",
              sheetOpen && sheetTab === "compare" ? "block" : "hidden",
            )}
          >
            <ComparePanel fire={fire} sources={sources} />
          </aside>
        </div>
      </div>
    </div>
  );
}
