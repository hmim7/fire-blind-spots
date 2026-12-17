import type { Lang } from "@/i18n/translations";

const LOCALES: Record<Lang, string> = { en: "en-GB", el: "el-GR" };

export function formatNumber(value: number, lang: Lang): string {
  return new Intl.NumberFormat(LOCALES[lang]).format(value);
}

interface AreaLabels {
  toBeAdded: string;
  over: string;
}

/**
 * A burned area as text. An unknown area is never guessed: it reads "to be added".
 */
export function formatArea(
  areaHa: number | null,
  qualifier: "over" | null,
  lang: Lang,
  labels: AreaLabels,
): string {
  if (areaHa === null) return labels.toBeAdded;
  const figure = `${formatNumber(areaHa, lang)} ha`;
  return qualifier === "over" ? `${labels.over} ${figure}` : figure;
}

/** A date as text; an unknown date reads "to be added". */
export function formatDate(iso: string | null, lang: Lang, toBeAdded: string): string {
  if (iso === null) return toBeAdded;
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(date.getTime())) return toBeAdded;
  return new Intl.DateTimeFormat(LOCALES[lang], {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDateTime(iso: string, lang: Lang): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(LOCALES[lang], {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/** Bar length as a percentage of the largest known value; unknown values get no bar. */
export function barPercent(value: number | null, max: number): number {
  if (value === null || max <= 0) return 0;
  return Math.max(0, Math.min(100, (value / max) * 100));
}
