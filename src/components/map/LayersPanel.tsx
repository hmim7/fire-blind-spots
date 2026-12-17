import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { Fire, SourceDef, SourceId } from "@/data/fires";
import { useLanguage } from "@/i18n/LanguageProvider";
import { KNOWLEDGE_COLORS, KNOWLEDGE_TYPES } from "@/lib/annotations";

interface LayersPanelProps {
  fires: Fire[];
  fire: Fire;
  sources: SourceDef[];
  visibleSources: Partial<Record<SourceId, boolean>>;
  onFireChange: (id: string) => void;
  onSourceToggle: (id: SourceId, visible: boolean) => void;
  showBlindSpots: boolean;
  onBlindSpotsChange: (value: boolean) => void;
  addMode: boolean;
  onAddModeChange: (value: boolean) => void;
}

const sectionTitle = "text-xs font-semibold uppercase tracking-[0.14em] text-slate-foreground";

export function LayersPanel({
  fires,
  fire,
  sources,
  visibleSources,
  onFireChange,
  onSourceToggle,
  showBlindSpots,
  onBlindSpotsChange,
  addMode,
  onAddModeChange,
}: LayersPanelProps) {
  const { t, loc } = useLanguage();
  const inFire = (id: SourceId) => fire.measurements.some((m) => m.sourceId === id);
  const layerSources = sources.filter((s) => s.hasMapLayer && inFire(s.id));
  const reportSources = sources.filter((s) => !s.hasMapLayer && inFire(s.id));

  return (
    <div className="space-y-6 p-4">
      <div className="space-y-1.5">
        <Label htmlFor="fire-select" className={sectionTitle}>
          {t.map.fire}
        </Label>
        <select
          id="fire-select"
          value={fire.id}
          onChange={(e) => onFireChange(e.target.value)}
          className="h-10 w-full rounded-md border border-input bg-background px-3 font-serif text-base text-foreground"
        >
          {fires.map((f) => (
            <option key={f.id} value={f.id}>
              {loc(f.name)}
            </option>
          ))}
        </select>
      </div>

      <fieldset className="space-y-2.5">
        <legend className={sectionTitle}>{t.map.sources}</legend>
        <p className="text-xs text-muted-foreground">{t.map.sourcesHint}</p>
        <ul className="space-y-2">
          {layerSources.map((s) => {
            const id = `source-${s.id}`;
            return (
              <li key={s.id} className="flex items-start gap-2.5">
                <Checkbox
                  id={id}
                  checked={visibleSources[s.id] !== false}
                  onCheckedChange={(v) => onSourceToggle(s.id, v === true)}
                  className="mt-0.5 size-5"
                />
                <label htmlFor={id} className="min-w-0 cursor-pointer text-sm leading-snug">
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={
                        s.layerKind === "points"
                          ? "inline-block size-3 shrink-0 rounded-full"
                          : "inline-block h-3 w-4 shrink-0 rounded-[2px] border-2 border-dashed"
                      }
                      style={
                        s.layerKind === "points"
                          ? { backgroundColor: s.color }
                          : { borderColor: s.color, backgroundColor: `${s.color}33` }
                      }
                    />
                    <span className="font-medium text-foreground">{loc(s.name)}</span>
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {loc(s.descriptor)} · {t.common.illustrative}{" "}
                    {s.layerKind === "points" ? t.map.points : t.map.shape}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        {reportSources.map((s) => (
          <p
            key={s.id}
            className="flex items-start gap-2.5 border-t border-border pt-2.5 text-sm leading-snug"
          >
            <span
              aria-hidden="true"
              className="mt-1 inline-block size-3 shrink-0 rounded-[2px]"
              style={{ backgroundColor: s.color }}
            />
            <span>
              <span className="font-medium text-foreground">{loc(s.name)}</span>
              <span className="block text-xs text-muted-foreground">
                {t.map.reportOnly}. {t.map.reportOnlyHint}
              </span>
            </span>
          </p>
        ))}
      </fieldset>

      <div className="space-y-3">
        <h2 className={`${sectionTitle} font-sans`}>{t.map.blindSpots}</h2>
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="blind-spots" className="text-sm font-normal">
            {t.map.blindSpotsToggle}
          </Label>
          <Switch id="blind-spots" checked={showBlindSpots} onCheckedChange={onBlindSpotsChange} />
        </div>
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="add-mode" className="text-sm font-normal">
            {t.map.addAnnotation}
          </Label>
          <Switch id="add-mode" checked={addMode} onCheckedChange={onAddModeChange} />
        </div>
        <div>
          <p className="mb-1.5 text-xs text-muted-foreground">{t.map.knowledgeLegend}</p>
          <ul className="space-y-1.5">
            {KNOWLEDGE_TYPES.map((type) => (
              <li key={type} className="flex items-center gap-2 text-sm">
                <span
                  aria-hidden="true"
                  className="grid size-5 shrink-0 place-items-center rounded-full border border-foreground text-[11px] font-semibold text-primary-foreground"
                  style={{ backgroundColor: KNOWLEDGE_COLORS[type] }}
                >
                  {t.knowledge[type].letter}
                </span>
                {t.knowledge[type].label}
              </li>
            ))}
            <li className="flex items-center gap-2 text-sm text-muted-foreground">
              <span
                aria-hidden="true"
                className="inline-block size-5 shrink-0 rounded-full border-2 border-dashed border-foreground"
              />
              {t.common.example}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
