import type { Fire, SourceDef } from "@/data/fires";
import { useLanguage } from "@/i18n/LanguageProvider";
import { barPercent, formatArea, formatDate } from "@/lib/format";

interface ComparePanelProps {
  fire: Fire;
  sources: SourceDef[];
}

export function ComparePanel({ fire, sources }: ComparePanelProps) {
  const { t, lang, loc } = useLanguage();
  const labels = { toBeAdded: t.common.toBeAdded, over: t.common.over };

  const rows = fire.measurements.flatMap((m) => {
    const source = sources.find((s) => s.id === m.sourceId);
    return source ? [{ m, source }] : [];
  });
  const max = Math.max(0, ...rows.map((r) => r.m.areaHa ?? 0));

  return (
    <div className="space-y-6 p-4">
      <div>
        <h2 className="text-xl font-semibold">{t.compare.title}</h2>
        <p className="mt-0.5 font-serif text-base text-amber">{loc(fire.name)}</p>
        <p className="mt-1.5 text-sm text-muted-foreground">{t.compare.intro}</p>
      </div>

      <section aria-labelledby="chart-title" className="space-y-3">
        <h3 id="chart-title" className="text-base font-semibold">
          {t.compare.chartTitle}
        </h3>
        <ul className="space-y-2.5">
          {rows.map(({ m, source }) => {
            const pct = barPercent(m.areaHa, max);
            return (
              <li key={m.sourceId} data-testid={`bar-${m.sourceId}`}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-medium">{loc(source.name)}</span>
                  <span
                    className={
                      m.areaHa === null
                        ? "shrink-0 italic text-muted-foreground"
                        : "shrink-0 tabular-nums"
                    }
                  >
                    {formatArea(m.areaHa, m.areaQualifier, lang, labels)}
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className={
                    m.areaHa === null
                      ? "mt-1 h-3 rounded-sm border border-dashed border-input"
                      : "mt-1 flex h-3 rounded-sm bg-muted"
                  }
                >
                  {m.areaHa !== null && (
                    <>
                      <div
                        className="h-full rounded-sm"
                        style={{ width: `${pct}%`, backgroundColor: source.color }}
                      />
                      {m.areaQualifier === "over" && (
                        <div
                          className="h-full w-[6%] rounded-r-sm border-y-2 border-r-2 border-dashed"
                          style={{ borderColor: source.color }}
                        />
                      )}
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="border-l-2 border-amber pl-3 text-sm text-muted-foreground">
          {t.compare.chartNote}
        </p>
      </section>

      <ul className="space-y-3">
        {rows.map(({ m, source }) => (
          <li
            key={m.sourceId}
            data-testid={`source-card-${m.sourceId}`}
            className="rounded-lg border border-border bg-card p-3.5"
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span
                aria-hidden="true"
                className="inline-block size-3 shrink-0 rounded-[2px]"
                style={{ backgroundColor: source.color }}
              />
              <h3 className="text-base font-semibold">{loc(source.name)}</h3>
              {!source.hasMapLayer && (
                <span className="rounded-sm bg-slate px-1.5 py-0.5 text-[11px] font-medium text-slate-foreground">
                  {t.map.reportOnly}
                </span>
              )}
            </div>
            <dl className="mt-2.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
              <dt className="text-muted-foreground">{t.compare.area}</dt>
              <dd className={m.areaHa === null ? "italic text-muted-foreground" : "font-medium"}>
                {formatArea(m.areaHa, m.areaQualifier, lang, labels)}
              </dd>
              <dt className="text-muted-foreground">{t.compare.date}</dt>
              <dd className={m.measuredOn === null ? "italic text-muted-foreground" : ""}>
                {formatDate(m.measuredOn, lang, t.common.toBeAdded)}
                {m.measuredOn !== null && m.dateNote ? ` (${loc(m.dateNote)})` : ""}
              </dd>
              <dt className="text-muted-foreground">{t.compare.resolution}</dt>
              <dd className={m.resolution === null ? "italic text-muted-foreground" : ""}>
                {m.resolution ? loc(m.resolution) : t.common.toBeAdded}
              </dd>
              <dt className="text-muted-foreground">{t.compare.method}</dt>
              <dd>{t.methods[m.method]}</dd>
              <dt className="text-muted-foreground">{t.compare.uncertainty}</dt>
              <dd className="text-muted-foreground">{loc(m.uncertainty)}</dd>
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
